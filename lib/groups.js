/**
 * 工具定义本身不带插件来源，所以这里用静态归属表分组。
 * 没认出来的名字统一放进“其他”，不隐藏、不影响用户手动开关。
 */
export const GROUPS = [
  ['DSH 内置', ['ask_user_question', 'bash', 'create_goal', 'edit', 'get_goal', 'glob', 'grep', 'job_kill', 'job_list', 'job_output', 'list_agents', 'list_subagent_models', 'load_workspace_dependencies', 'plugin_manager', 'present', 'pwsh', 'read', 'read_image', 'schedule_create', 'schedule_edit', 'schedule_list', 'schedule_view', 'send_message', 'skill', 'subagent', 'subagent_fork', 'team_task_create', 'team_task_get', 'team_task_list', 'team_task_update', 'timeline_pull', 'timeline_read', 'timeline_reply', 'timeline_tasks', 'timeline_tree', 'update_goal', 'wait_agent', 'workflow', 'write']],
  ['dsh-compack-carp', ['jiyu_*']],
  ['dsh-jiyiti-memory', ['mem_*', 'raw_rebuild', 'rule_*']],
  ['dsh-free-search', ['advanced_search', 'cache_search', 'domain_search', 'free_search_test', 'multi_search', 'platform_search', 'research', 'scholar_citations', 'scholar_fulltext', 'video_search', 'weather', 'web_fetch', 'web_search']],
  ['dsh-whale-eye', ['screen_*']],
  ['dsh-bili-subagent', ['bili_*']],
  ['dsh-local-worker', ['local_worker']],
]

const rules = GROUPS.map(([label, names]) => ({
  label,
  exact: new Set(names.filter((name) => !name.endsWith('*'))),
  prefixes: names.filter((name) => name.endsWith('*')).map((name) => name.slice(0, -1)),
}))

function groupOf(name) {
  for (const rule of rules) {
    if (rule.exact.has(name)) return rule.label
    if (rule.prefixes.some((prefix) => name.startsWith(prefix))) return rule.label
  }
  return '其他'
}

export function groupTools(tools) {
  const seen = new Map()
  for (const tool of tools ?? []) {
    if (tool === null || typeof tool !== 'object' || typeof tool.name !== 'string') continue
    if (tool.name === '' || tool.name === 'run_code' || seen.has(tool.name)) continue
    seen.set(tool.name, {
      name: tool.name,
      description: typeof tool.description === 'string' ? tool.description : '',
    })
  }
  const buckets = new Map()
  for (const tool of seen.values()) {
    const label = groupOf(tool.name)
    const list = buckets.get(label) ?? []
    list.push(tool)
    buckets.set(label, list)
  }
  const order = [...GROUPS.map(([label]) => label), '其他']
  return order
    .filter((label) => buckets.has(label))
    .map((label) => ({
      name: label,
      tools: buckets.get(label).sort((a, b) => a.name.localeCompare(b.name)),
    }))
}
