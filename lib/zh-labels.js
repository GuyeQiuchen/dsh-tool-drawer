/**
 * 工具抽屉的中文显示表。
 *
 * 这里只影响面板里怎么显示和搜索，不修改工具注册、工具定义或模型看到的描述。
 * 没收录的新工具会原样显示英文名和英文说明，之后再往表里补一行即可。
 */
export const GROUP_LABELS = {
  'DSH 内置': 'DSH 内置',
  'dsh-compack-carp': '鲫鱼压缩',
  'dsh-jiyiti-memory': '记忆体',
  'dsh-free-search': '免费搜索',
  'dsh-whale-eye': '鲸眼（屏幕操作）',
  'dsh-bili-subagent': '刷B站',
  'dsh-local-worker': '本地小模型',
  'dsh-tool-drawer': '工具抽屉',
  '其他': '其他',
}

export const GROUP_LABELS_EN = {
  'DSH 内置': 'DSH built-in',
  'dsh-compack-carp': 'Compaction Carp',
  'dsh-jiyiti-memory': 'Memory',
  'dsh-free-search': 'Free Search',
  'dsh-whale-eye': 'Whale Eye (screen)',
  'dsh-bili-subagent': 'Bilibili',
  'dsh-local-worker': 'Local model',
  'dsh-tool-drawer': 'Tool Drawer',
  '其他': 'Other',
}

export const TOOL_LABELS = {
  ask_user_question: ['向用户提问', '需要确认、选项或缺少信息时先问你'],
  create_goal: ['新建目标', '为长任务建立会自动续跑的目标'],
  edit: ['修改文件', '用替换文本的方式修改已有文件'],
  get_goal: ['查看当前目标', '读取目标编号、修订号和状态'],
  glob: ['查找文件', '按路径模式查找文件'],
  grep: ['搜索文件内容', '用正则表达式在文件中搜索'],
  job_kill: ['取消后台任务', '请求停止正在运行的后台任务'],
  job_list: ['查看后台任务', '列出运行中和已结束的后台任务'],
  job_output: ['读取后台任务输出', '查看后台任务的新输出或最终结果'],
  list_agents: ['查看子代理', '列出所有子代理及其状态'],
  list_subagent_models: ['查看可用模型', '查看可给子代理选择的模型和推理档位'],
  load_workspace_dependencies: ['加载工作区依赖', '获取内置 Python、Node 和库的路径'],
  plugin_manager: ['管理插件', '列出、启用、停用、安装或移除插件'],
  present: ['交付文件', '把文件作为最终成果给用户预览或打开'],
  pwsh: ['执行 PowerShell', '运行 PowerShell 命令并取回输出'],
  read: ['读取文本文件', '读取 UTF-8 文件并显示行号'],
  read_image: ['查看图片', '读取 PNG、JPEG、WebP 或 GIF 图片'],
  schedule_create: ['新建定时任务', '按重复规则定时触发一条消息'],
  schedule_edit: ['修改定时任务', '更新、暂停、恢复或删除定时任务'],
  schedule_list: ['查看定时任务', '列出定时任务和下次触发时间'],
  schedule_view: ['查看定时任务详情', '读取一个定时任务的具体设置'],
  send_message: ['给子代理发消息', '向子代理发送消息并等待回复'],
  skill: ['加载技能', '读取某项任务的完整操作说明'],
  subagent: ['派生子代理', '让子代理独立完成一项任务'],
  subagent_fork: ['派生带上下文的子代理', '复制当前对话后让子代理继续处理'],
  team_task_create: ['新建团队任务', '在共享任务板上创建待领取的任务'],
  team_task_get: ['查看团队任务', '读取一个共享任务的最新内容'],
  team_task_list: ['查看团队任务列表', '列出共享任务、负责人和阻塞情况'],
  team_task_update: ['更新团队任务', '按最新版本更新共享任务'],
  timeline_pull: ['查看剩余计划', '查看当前目标还有哪些任务待做'],
  timeline_read: ['查看计划详情', '读取计划、讨论和最近报告'],
  timeline_reply: ['回复计划讨论', '在计划讨论下保存回复'],
  timeline_tasks: ['修改计划任务', '在任务树中新增或更新任务'],
  timeline_tree: ['管理计划树', '新建或选择当前目标的计划树'],
  update_goal: ['更新目标', '编辑、暂停、恢复或标记目标完成'],
  wait_agent: ['等待代理消息', '等待子代理或用户的新消息'],
  workflow: ['运行工作流脚本', '用脚本批量指挥多个子代理'],
  write: ['写文件', '创建或完整重写一个 UTF-8 文本文件'],

  jiyu_blocks: ['查看压缩块', '列出最近一次压缩的块和分档'],
  jiyu_find: ['查找压缩块', '在最近一次压缩里找哪块说过某内容'],
  jiyu_hold: ['暂缓压缩', '推迟下一次自动压缩，最多 24 小时'],
  jiyu_inspect: ['查看压缩报告', '查看最近一次压缩的分档和体积变化'],
  jiyu_recall: ['读回原文', '按 seq 区间把被压缩的原文读回来'],
  jiyu_search: ['搜索压缩原文', '按关键词搜索被压缩过的会话原文'],

  mem_audit: ['检查记忆记录', '检查记忆页和记录是否有缺失或对不上'],
  mem_conflicts: ['查找重复记忆', '找出内容高度重叠的记忆节'],
  mem_consolidate: ['生成整理工作单', '列出最近日志和需要整理的记忆页'],
  mem_diary: ['标记日记已写', '记下今天日记写完的时间'],
  mem_drafts: ['处理整理草案', '查看、应用或丢弃记忆整理草案'],
  mem_harvest: ['取主人原话', '从最近会话里抽主人亲手打的字'],
  mem_lifecycle: ['修改记忆状态', '替换、归档或按日期让一条记录过期'],
  mem_live: ['查看别的窗口', '看其他会话最近在聊什么'],
  mem_log: ['写记忆日志', '向 log.md 追加一条经历或决定'],
  mem_migrate: ['修复记忆记录', '给有节没记录的页补记录，清掉旧记录'],
  mem_page: ['写入记忆页', '往指定的记忆页追加一段内容'],
  mem_recall: ['找旧记忆', '搜索知识页和原话页里的旧事'],
  mem_records: ['查看记忆记录', '按页、状态或作用域查看结构化记录'],
  mem_seq: ['读会话原文', '按 seq 区间读回会话原文'],
  mem_status: ['查看记忆库状态', '看 boot 大小、页数、记录数和索引条数'],
  raw_rebuild: ['重建原话索引', '从日记原文件重建 SQLite 全文索引'],
  rule_add: ['添加说话规矩', '把一条规矩写进家规'],
  rule_status: ['查看家规占用', '看家规注入区用了多少字符'],

  advanced_search: ['高级网页搜索', '按时间范围搜索网页，必要时切换引擎'],
  cache_search: ['搜索缓存页面', '在之前抓过的页面里全文搜索'],
  domain_search: ['专门来源查询', '按包、论文、安全、金融等来源查询'],
  free_search_test: ['测试搜索引擎', '检查哪些搜索引擎可用'],
  multi_search: ['多引擎搜索', '同时搜多个引擎并合并结果'],
  platform_search: ['搜指定平台', '搜 GitHub、B站、Reddit、知乎等平台'],
  research: ['综合研究', '自动搜索、抓取多个来源并整理摘要'],
  scholar_citations: ['查论文引用', '查一篇论文的参考文献和引用它的论文'],
  scholar_fulltext: ['取论文全文', '取一篇开放获取论文的全文'],
  video_search: ['搜索视频', '在网上搜索视频链接和信息'],
  weather: ['查天气', '查询当前天气和未来几天预报'],
  web_fetch: ['打开网页', '抓取一个网址的正文'],
  web_search: ['网页搜索', '搜索当前信息，返回来源链接'],

  screen_click: ['点击屏幕', '在屏幕指定位置点击'],
  screen_controls: ['读取前台控件', '读取当前前台窗口的控件名和位置'],
  screen_drag: ['拖动鼠标', '从一点拖到另一点'],
  screen_hotkey: ['按组合键', '给前台窗口按组合键'],
  screen_key: ['按一个键', '给前台窗口按一个键'],
  screen_mode: ['切换截图模式', '查询或切换默认或连续截图模式'],
  screen_move: ['移动鼠标', '把鼠标移到指定位置但不点击'],
  screen_scroll: ['滚动屏幕', '在指定位置滚动鼠标滚轮'],
  screen_sequence: ['执行一串操作', '按顺序执行多步点击、输入或等待'],
  screen_shot: ['截屏', '截取当前屏幕画面'],
  screen_stream_frames: ['取连续截图', '取最近几帧连续画面'],
  screen_stream_start: ['开始连续截图', '开始按帧率连续采集屏幕'],
  screen_stream_stop: ['停止连续截图', '停止连续采集屏幕'],
  screen_type: ['输入文字', '向前台窗口输入文字'],

  bili_comments: ['看视频评论', '取一个视频的热门评论'],
  bili_config: ['刷B站设置', '读取或修改刷B站的设置'],
  bili_login_poll: ['查询扫码结果', '查看 B站扫码登录是否成功'],
  bili_login_start: ['开始 B站扫码登录', '生成登录二维码'],
  bili_reply: ['发评论或回复', '在视频下发评论或回复别人'],
  bili_scan: ['旧扫描入口（已停用）', '已停用，只会返回一句提示'],
  bili_search: ['搜 B站视频', '按关键词搜 B站视频'],
  bili_send_dynamic: ['发 B站动态', '在 B站主页发一条公开动态'],
  bili_send_message: ['发 B站私信', '给某个 B站用户发私信'],
  bili_setup: ['安装刷B站环境', '创建独立 Python 环境并装依赖'],
  bili_status: ['查看刷B站状态', '看今天跑了没有、额度剩多少'],
  bili_subtitle: ['取视频字幕', '取一个 B站视频的字幕全文'],
  bili_triple: ['点赞投币收藏', '给视频点赞、投币、收藏或三连'],
  bili_whoami: ['查看 B站账号', '看当前登录的是谁、凭证是否有效'],

  local_worker: ['本地小模型干活', '把一件独立小活交给本机 Qwen 去做'],
}

export function groupLabel(name) {
  return GROUP_LABELS[name] ?? name
}

export function groupLabelEn(name) {
  return GROUP_LABELS_EN[name] ?? name
}

export function localizeTool(tool) {
  const entry = TOOL_LABELS[tool.name]
  return {
    ...tool,
    label: entry ? entry[0] : tool.name,
    labelDescription: entry ? entry[1] : tool.description,
  }
}
