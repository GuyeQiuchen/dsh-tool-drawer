import test from 'node:test'
import assert from 'node:assert/strict'
import { groupTools } from '../lib/groups.js'

test('按插件分组，未知工具落到其他，run_code 不列出', () => {
  const groups = groupTools([
    { name: 'bash', description: 'shell' },
    { name: 'team_task_list', description: 'team' },
    { name: 'mem_recall', description: 'memory' },
    { name: 'raw_rebuild', description: 'raw index' },
    { name: 'rule_status', description: 'rule' },
    { name: 'jiyu_inspect', description: 'jiyu' },
    { name: 'screen_shot', description: 'eye' },
    { name: 'bili_search', description: 'bili' },
    { name: 'web_search', description: 'search' },
    { name: 'local_worker', description: 'worker' },
    { name: 'weird_tool', description: 'unknown' },
    { name: 'run_code', description: 'reserved' },
    { name: 'bash', description: 'duplicate' },
  ])
  const names = Object.fromEntries(groups.map((group) => [group.name, group.tools.map((tool) => tool.name)]))
  assert.deepEqual(names['DSH 内置'], ['bash', 'team_task_list'])
  assert.deepEqual(names['dsh-jiyiti-memory'], ['mem_recall', 'raw_rebuild', 'rule_status'])
  assert.deepEqual(names['dsh-compack-carp'], ['jiyu_inspect'])
  assert.deepEqual(names['dsh-whale-eye'], ['screen_shot'])
  assert.deepEqual(names['dsh-bili-subagent'], ['bili_search'])
  assert.deepEqual(names['dsh-free-search'], ['web_search'])
  assert.deepEqual(names['dsh-local-worker'], ['local_worker'])
  assert.deepEqual(names['其他'], ['weird_tool'])
  assert.equal(names['DSH 内置'].length, 2)
})

test('空输入返回空分组', () => {
  assert.deepEqual(groupTools([]), [])
  assert.deepEqual(groupTools(undefined), [])
})
