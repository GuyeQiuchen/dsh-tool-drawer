import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

export const STATE_VERSION = 1

/** 状态文件放在 $DSH_HOME/state 下；可用 DSH_HOME 覆盖默认的 ~/.dsh。 */
export function resolveHome(env = process.env) {
  const configured = String(env.DSH_HOME ?? '').trim()
  return configured === '' ? path.join(os.homedir(), '.dsh') : configured
}

export function stateFile(env = process.env) {
  return path.join(resolveHome(env), 'state', 'dsh-tool-drawer', 'state.json')
}

/** 只接受非空字符串；保留未知名字，由调用方按当前工具集取舍。 */
export function sanitizeNames(value) {
  if (!Array.isArray(value)) return []
  const out = []
  for (const item of value) {
    if (typeof item !== 'string') continue
    const name = item.trim()
    if (name === '' || name === 'run_code' || out.includes(name)) continue
    out.push(name)
  }
  return out.sort()
}

function sanitizeMap(value) {
  const out = {}
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return out
  for (const [id, hidden] of Object.entries(value)) {
    if (typeof id !== 'string' || id === '') continue
    out[id] = sanitizeNames(hidden)
  }
  return out
}

/** 记住见过的工具，隐藏后才有信息把它重新列出来。 */
export function sanitizeCatalog(value) {
  if (!Array.isArray(value)) return []
  const map = new Map()
  for (const item of value) {
    if (item === null || typeof item !== 'object' || typeof item.name !== 'string') continue
    const name = item.name.trim()
    if (name === '' || name === 'run_code' || map.has(name)) continue
    map.set(name, {
      name,
      description: typeof item.description === 'string' ? item.description : '',
    })
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
}

/** 读取失败时返回空状态，不让一个损坏的状态文件把整个插件拖崩。 */
export function loadState(file) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
    return {
      state: {
        version: STATE_VERSION,
        desiredHidden: sanitizeNames(parsed?.desiredHidden),
        appliedBySession: sanitizeMap(parsed?.appliedBySession),
        catalog: sanitizeCatalog(parsed?.catalog),
      },
      error: undefined,
    }
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return { state: { version: STATE_VERSION, desiredHidden: [], appliedBySession: {}, catalog: [] }, error: undefined }
    }
    return { state: { version: STATE_VERSION, desiredHidden: [], appliedBySession: {}, catalog: [] }, error }
  }
}

/** 先写临时文件再改名，避免写到一半留下坏 JSON。 */
export async function saveState(file, state) {
  await fs.promises.mkdir(path.dirname(file), { recursive: true })
  const body = JSON.stringify({
    version: STATE_VERSION,
    desiredHidden: sanitizeNames(state.desiredHidden),
    appliedBySession: sanitizeMap(state.appliedBySession),
    catalog: sanitizeCatalog(state.catalog),
  }, null, 2) + '\n'
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`
  await fs.promises.writeFile(temp, body, 'utf8')
  try {
    await fs.promises.rename(temp, file)
  } catch (error) {
    await fs.promises.rm(temp, { force: true }).catch(() => {})
    throw error
  }
}
