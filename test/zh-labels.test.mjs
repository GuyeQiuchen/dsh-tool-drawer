import test from 'node:test'
import assert from 'node:assert/strict'
import { GROUPS } from '../lib/groups.js'
import { GROUP_LABELS, GROUP_LABELS_EN, TOOL_LABELS, groupLabel, groupLabelEn, localizeTool } from '../lib/zh-labels.js'

test('每个固定分组都有中英文显示名', () => {
  for (const [name] of GROUPS) {
    assert.equal(typeof GROUP_LABELS[name], 'string', `缺少分组中文显示名：${name}`)
    assert.ok(GROUP_LABELS[name].length > 0)
    assert.equal(typeof GROUP_LABELS_EN[name], 'string', `缺少分组英文显示名：${name}`)
    assert.ok(GROUP_LABELS_EN[name].length > 0)
  }
  assert.ok(GROUP_LABELS['其他'])
  assert.ok(GROUP_LABELS_EN['其他'])
})

test('工具中文名和说明不为空，未收录工具原样回退', () => {
  for (const [name, entry] of Object.entries(TOOL_LABELS)) {
    assert.equal(entry.length, 2, `工具显示项格式不对：${name}`)
    assert.ok(entry[0].length > 0, `缺少工具中文名：${name}`)
    assert.ok(entry[1].length > 0, `缺少工具中文说明：${name}`)
  }

  const weather = localizeTool({ name: 'weather', description: 'Get current weather' })
  assert.equal(weather.label, '查天气')
  assert.match(weather.labelDescription, /天气/)
  assert.equal(weather.description, 'Get current weather')

  const unknown = localizeTool({ name: 'x_new_tool', description: 'Does x' })
  assert.equal(unknown.label, 'x_new_tool')
  assert.equal(unknown.labelDescription, 'Does x')
})

test('分组名按显示表转换', () => {
  assert.equal(groupLabel('dsh-whale-eye'), '鲸眼（屏幕操作）')
  assert.equal(groupLabel('dsh-jiyiti-memory'), '记忆体')
  assert.equal(groupLabelEn('dsh-whale-eye'), 'Whale Eye (screen)')
  assert.equal(groupLabelEn('dsh-jiyiti-memory'), 'Memory')
  assert.equal(groupLabel('没有登记的分组'), '没有登记的分组')
  assert.equal(groupLabelEn('没有登记的分组'), '没有登记的分组')
})
