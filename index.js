/**
 * 工具抽屉：按插件分组列出工具，用户手动隐藏暂时不用的工具。
 *
 * 现有会话只在各自下一次压缩成功后应用新集合；新会话创建时直接应用；
 * “立即生效”会马上应用到所有已打开的会话。隐藏通过
 * agent.ctx.tools.restrict({ deny }) 完成，改的是该 Agent 的可见工具集合，
 * 不是删除全局注册。
 */
import { groupTools } from './lib/groups.js'
import { groupLabel, groupLabelEn, localizeTool } from './lib/zh-labels.js'
import { loadState, sanitizeNames, saveState, STATE_VERSION, stateFile } from './lib/state.js'

export const inject = ['tools', 'webServer', 'agents']

const API_PATH = '/dsh-tool-drawer/api'
const MAX_BODY = 1024 * 1024

function sameNames(a, b) {
  if (a.length !== b.length) return false
  return a.every((name, index) => name === b[index])
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(new Error('请求体过大'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

export function apply(ctx) {
  const file = stateFile()
  const loaded = loadState(file)
  const state = loaded.state
  const masks = new Map()
  let disposed = false
  let writeError
  let writeChain = Promise.resolve()

  const warn = (message, error) => {
    if (ctx.logger !== undefined && typeof ctx.logger.warn === 'function') ctx.logger.warn(message, error)
    else console.warn(message, error)
  }
  if (loaded.error !== undefined) warn(`tool-drawer: 读不到状态文件，已按空状态继续 (${file})`, loaded.error)

  function addTools(target, list) {
    for (const tool of list) {
      if (tool === null || typeof tool !== 'object' || typeof tool.name !== 'string') continue
      const name = tool.name
      if (name === '' || name === 'run_code') continue
      const description = typeof tool.description === 'string' ? tool.description : ''
      const old = target.get(name)
      if (old === undefined || (old.description === '' && description !== '')) {
        target.set(name, { name, description })
      }
    }
  }

  function toolsNow() {
    const current = new Map()
    try {
      addTools(current, ctx.tools.getAll())
    } catch (error) {
      warn('tool-drawer: 读取全局工具清单失败', error)
    }
    for (const agent of ctx.agents.list()) {
      try {
        addTools(current, ctx.tools.getAll(agent))
      } catch (error) {
        warn(`tool-drawer: 读取会话 ${agent.id} 的工具清单失败`, error)
      }
    }

    const keep = new Set(current.keys())
    for (const name of state.desiredHidden) keep.add(name)
    for (const hidden of Object.values(state.appliedBySession)) {
      for (const name of hidden) keep.add(name)
    }
    const merged = new Map()
    for (const tool of state.catalog) {
      if (keep.has(tool.name)) merged.set(tool.name, tool)
    }
    for (const [name, tool] of current) merged.set(name, tool)
    const next = [...merged.values()].sort((a, b) => a.name.localeCompare(b.name))
    if (JSON.stringify(next) !== JSON.stringify(state.catalog)) {
      state.catalog = next
      void persist()
    }
    return next
  }

  function knownNames() {
    return new Set(toolsNow().map((tool) => tool?.name).filter((name) => typeof name === 'string' && name !== '' && name !== 'run_code'))
  }

  function currentDesired(known = knownNames()) {
    return known.size === 0 ? [...state.desiredHidden] : state.desiredHidden.filter((name) => known.has(name))
  }

  function appliedOf(agent) {
    return state.appliedBySession[agent.id] ?? state.desiredHidden
  }

  function pruneApplied() {
    const ids = Object.keys(state.appliedBySession)
    const limit = 500
    if (ids.length <= limit) return
    for (const id of ids.slice(0, ids.length - limit)) delete state.appliedBySession[id]
  }

  function persist() {
    pruneApplied()
    const snapshot = {
      version: STATE_VERSION,
      desiredHidden: [...state.desiredHidden],
      appliedBySession: Object.fromEntries(
        Object.entries(state.appliedBySession).map(([id, hidden]) => [id, [...hidden]]),
      ),
      catalog: state.catalog.map((tool) => ({ ...tool })),
    }
    writeChain = writeChain.then(
      async () => {
        try {
          await saveState(file, snapshot)
          writeError = undefined
        } catch (error) {
          writeError = error
          warn(`tool-drawer: 写入状态文件失败 (${file})`, error)
        }
      },
      (error) => {
        writeError = error
        warn(`tool-drawer: 写入状态文件失败 (${file})`, error)
      },
    )
    return writeChain.then(() => {
      if (writeError !== undefined) throw writeError
    })
  }

  function applyToAgent(agent, names) {
    const hidden = sanitizeNames(names)
    const old = masks.get(agent)
    if (old !== undefined) {
      try {
        old()
      } catch (error) {
        warn('tool-drawer: 释放旧限制失败', error)
      }
      masks.delete(agent)
    }
    state.appliedBySession[agent.id] = hidden
    if (disposed || hidden.length === 0) return
    try {
      masks.set(agent, agent.ctx.tools.restrict({ deny: hidden }))
    } catch (error) {
      warn(`tool-drawer: 给会话 ${agent.id} 应用工具限制失败`, error)
    }
  }

  function applyAll(names) {
    const hidden = sanitizeNames(names)
    for (const agent of ctx.agents.list()) applyToAgent(agent, hidden)
  }

  function statePayload() {
    const tools = toolsNow()
    const groups = groupTools(tools).map((group) => ({
      ...group,
      label: groupLabel(group.name),
      labelEn: groupLabelEn(group.name),
      tools: group.tools.map(localizeTool),
    }))
    const known = new Set(groups.flatMap((group) => group.tools.map((tool) => tool.name)))
    const desired = currentDesired(known)
    const live = ctx.agents.list().map((agent) => ({
      id: agent.id,
      pending: !sameNames(sanitizeNames(appliedOf(agent)), sanitizeNames(desired)),
    }))
    return {
      ok: true,
      desiredHidden: desired,
      total: groups.reduce((sum, group) => sum + group.tools.length, 0),
      groups,
      pending: live.filter((item) => item.pending).length,
      live: live.length,
    }
  }

  function respond(res, code, body) {
    const data = Buffer.from(JSON.stringify(body), 'utf8')
    res.writeHead(code, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'content-length': data.length,
    })
    res.end(data)
  }

  ctx.effect(() => () => {
    disposed = true
    for (const dispose of masks.values()) {
      try {
        dispose()
      } catch (error) {
        warn('tool-drawer: 卸载时释放限制失败', error)
      }
    }
    masks.clear()
  }, 'tool-drawer: masks')

  ctx.on('agent/created', ({ agent }) => {
    applyToAgent(agent, currentDesired())
    void persist()
  }, { global: true })

  ctx.on('agent/disposed', ({ agent }) => {
    const dispose = masks.get(agent)
    masks.delete(agent)
    if (dispose === undefined) return
    try {
      dispose()
    } catch (error) {
      warn('tool-drawer: 释放已销毁会话的限制失败', error)
    }
  }, { global: true })

  ctx.on('session/event', (session, event) => {
    if (event.type !== 'compaction/end') return
    if (event.data !== undefined && event.data !== null && event.data.error !== undefined && event.data.error !== '') return
    const agent = ctx.agents.get(session.id)
    if (agent === undefined) return
    applyToAgent(agent, currentDesired())
    void persist()
  }, { global: true })

  let initialChanged = false
  for (const agent of ctx.agents.list()) {
    if (state.appliedBySession[agent.id] === undefined) {
      applyToAgent(agent, currentDesired())
      initialChanged = true
    } else {
      applyToAgent(agent, state.appliedBySession[agent.id])
    }
  }
  if (initialChanged) void persist()

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: API_PATH,
    handler: async (req, res) => {
      try {
        if (req.method === 'GET' || req.method === 'HEAD') {
          respond(res, 200, statePayload())
          return
        }
        if (req.method !== 'POST') {
          respond(res, 405, { ok: false, reason: '只支持 GET 和 POST' })
          return
        }
        let payload
        try {
          payload = JSON.parse((await readBody(req)) || '{}')
        } catch (error) {
          respond(res, 400, { ok: false, reason: `请求不是有效 JSON：${String(error?.message ?? error)}` })
          return
        }
        const action = payload?.action
        if (action === 'desired') {
          const known = knownNames()
          state.desiredHidden = sanitizeNames(payload.hidden).filter((name) => known.size === 0 || known.has(name))
          await persist()
          respond(res, 200, statePayload())
          return
        }
        if (action === 'apply') {
          const desired = currentDesired()
          applyAll(desired)
          await persist()
          respond(res, 200, statePayload())
          return
        }
        respond(res, 400, { ok: false, reason: 'action 必须是 desired 或 apply' })
      } catch (error) {
        respond(res, 500, { ok: false, reason: String(error?.message ?? error) })
      }
    },
  }), 'tool-drawer: api')
}
