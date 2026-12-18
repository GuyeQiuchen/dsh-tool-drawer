import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import { apply } from '../index.js'

const API = '/dsh-tool-drawer/api'
const TOOLS = [
  { name: 'weather', description: '天气' },
  { name: 'bash', description: 'shell' },
]

function harness() {
  const listeners = new Map()
  const effects = []
  const handlers = new Map()
  const calls = { restrictions: [], disposed: 0 }
  const agent = {
    id: 's-test',
    session: { id: 's-test' },
    ctx: {
      tools: {
        restrict(filter) {
          calls.restrictions.push(filter)
          return () => { calls.disposed += 1 }
        },
      },
    },
  }
  const ctx = {
    logger: { warn() {} },
    tools: { getAll() { return TOOLS } },
    agents: {
      list() { return [agent] },
      get(id) { return id === 's-test' ? agent : undefined },
    },
    webServer: {
      register(route) {
        handlers.set(route.path, route.handler)
        return () => {}
      },
    },
    effect(fn) {
      const dispose = fn()
      if (typeof dispose === 'function') effects.push(dispose)
      return dispose
    },
    on(name, fn) {
      const list = listeners.get(name) ?? []
      list.push(fn)
      listeners.set(name, list)
      return () => {}
    },
  }
  return { ctx, agent, listeners, calls, handlers, effects }
}

async function api(handlers, method, body) {
  const handler = handlers.get(API)
  assert.equal(typeof handler, 'function')
  const req = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body), 'utf8')])
  req.method = method
  return await new Promise((resolve, reject) => {
    const chunks = []
    const res = {
      statusCode: 0,
      writeHead(code) { this.statusCode = code },
      end(data) {
        if (data !== undefined) chunks.push(Buffer.from(data))
        const text = Buffer.concat(chunks).toString('utf8')
        let json
        try { json = JSON.parse(text) } catch (error) { reject(error); return }
        resolve({ status: this.statusCode, json })
      },
    }
    Promise.resolve(handler(req, res)).catch(reject)
  })
}

function withHome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-drawer-host-'))
  const old = process.env.DSH_HOME
  process.env.DSH_HOME = dir
  return {
    dir,
    async close() {
      await new Promise((resolve) => setTimeout(resolve, 80))
      if (old === undefined) delete process.env.DSH_HOME
      else process.env.DSH_HOME = old
      fs.rmSync(dir, { recursive: true, force: true })
    },
  }
}

function fireCompaction(listeners, agent, data) {
  for (const listener of listeners.get('session/event') ?? []) {
    listener(agent.session, { type: 'compaction/end', data })
  }
}

async function setup() {
  const home = withHome()
  const h = harness()
  apply(h.ctx)
  await new Promise((resolve) => setTimeout(resolve, 20))
  return { home, ...h }
}

async function cleanup(home, effects) {
  for (const dispose of effects) {
    try { dispose() } catch {}
  }
  await home.close()
}

test('保存隐藏名单后不立即应用，压缩成功才应用，失败压缩不应用', async () => {
  const { home, ctx, agent, listeners, calls, handlers, effects } = await setup()
  try {
    const initial = await api(handlers, 'GET')
    assert.equal(initial.json.ok, true)
    assert.equal(initial.json.pending, 0)
    assert.equal(calls.restrictions.length, 0)

    const saved = await api(handlers, 'POST', { action: 'desired', hidden: ['weather'] })
    assert.equal(saved.json.ok, true)
    assert.equal(saved.json.pending, 1)
    assert.equal(calls.restrictions.length, 0)

    fireCompaction(listeners, agent, { error: 'summary failed' })
    assert.equal(calls.restrictions.length, 0)

    fireCompaction(listeners, agent, {})
    assert.equal(calls.restrictions.length, 1)
    assert.deepEqual(calls.restrictions[0], { deny: ['weather'] })

    const after = await api(handlers, 'GET')
    assert.equal(after.json.pending, 0)

    await new Promise((resolve) => setTimeout(resolve, 50))
    const file = path.join(home.dir, 'state', 'dsh-tool-drawer', 'state.json')
    const state = JSON.parse(fs.readFileSync(file, 'utf8'))
    assert.deepEqual(state.desiredHidden, ['weather'])
    assert.deepEqual(state.appliedBySession['s-test'], ['weather'])
    assert.equal(state.catalog.length, 2)
  } finally {
    await cleanup(home, effects)
  }
})

test('立即生效马上应用，并能在取消隐藏后释放旧限制', async () => {
  const { home, calls, handlers, effects } = await setup()
  try {
    await api(handlers, 'POST', { action: 'desired', hidden: ['weather'] })
    assert.equal(calls.restrictions.length, 0)

    const applied = await api(handlers, 'POST', { action: 'apply' })
    assert.equal(applied.json.ok, true)
    assert.equal(applied.json.pending, 0)
    assert.deepEqual(calls.restrictions[0], { deny: ['weather'] })

    await api(handlers, 'POST', { action: 'desired', hidden: [] })
    const restored = await api(handlers, 'POST', { action: 'apply' })
    assert.equal(restored.json.pending, 0)
    assert.equal(calls.disposed, 1)
  } finally {
    await cleanup(home, effects)
  }
})
