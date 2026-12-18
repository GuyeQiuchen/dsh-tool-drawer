import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { loadState, sanitizeNames, saveState, stateFile } from '../lib/state.js'

test('sanitizeNames 去重、排序、去空并排除保留的 run_code', () => {
  assert.deepEqual(sanitizeNames([' b ', 'a', 'a', 'run_code', '', 42, null]), ['a', 'b'])
  assert.deepEqual(sanitizeNames(undefined), [])
})

test('stateFile 跟随 DSH_HOME', () => {
  const result = stateFile({ DSH_HOME: 'C:\\temp\\dsh-home' })
  assert.equal(result, path.join('C:\\temp\\dsh-home', 'state', 'dsh-tool-drawer', 'state.json'))
})

test('缺失的状态文件按空状态处理', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-drawer-state-'))
  try {
    const file = path.join(dir, 'missing.json')
    const loaded = loadState(file)
    assert.equal(loaded.error, undefined)
    assert.deepEqual(loaded.state.desiredHidden, [])
    assert.deepEqual(loaded.state.appliedBySession, {})
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('损坏的状态文件报错但返回可用空状态', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-drawer-state-'))
  try {
    const file = path.join(dir, 'state.json')
    fs.writeFileSync(file, '{ not json', 'utf8')
    const loaded = loadState(file)
    assert.notEqual(loaded.error, undefined)
    assert.deepEqual(loaded.state.desiredHidden, [])
    assert.deepEqual(loaded.state.appliedBySession, {})
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('saveState 后可以读回规范化的状态', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-drawer-state-'))
  try {
    const file = path.join(dir, 'nested', 'state.json')
    await saveState(file, {
      desiredHidden: ['z', 'a', 'a'],
      appliedBySession: { s1: ['z'], s2: ['run_code'] },
    })
    const loaded = loadState(file)
    assert.equal(loaded.error, undefined)
    assert.deepEqual(loaded.state.desiredHidden, ['a', 'z'])
    assert.deepEqual(loaded.state.appliedBySession.s1, ['z'])
    assert.deepEqual(loaded.state.appliedBySession.s2, [])
    assert.equal(fs.existsSync(file), true)
    assert.equal(fs.readdirSync(path.dirname(file)).some((name) => name.endsWith('.tmp')), false)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
