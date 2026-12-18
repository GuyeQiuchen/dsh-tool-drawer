/**
 * 工具抽屉（客户端半）。
 *
 * 左侧导航多一格「工具抽屉」，打开后按插件分组列出工具。
 * 每个开关只改 desiredHidden；现有会话在各自下一次压缩成功后才应用，
 * 新会话创建时直接应用，急用时点“立即生效”。
 */
window.__ModuleLoader__.load({
  id: 'dsh-tool-drawer',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PANEL_ID = 'tool-drawer'
    const API = '/dsh-tool-drawer/api'
    const NS = 'tool-drawer'
    const LANG_KEY = 'dsh-tool-drawer:language'

    function readStoredLanguage() {
      try {
        const value = window.localStorage.getItem(LANG_KEY)
        return value === 'zh' || value === 'en' ? value : ''
      } catch {
        return ''
      }
    }

    function storeLanguage(value) {
      try {
        window.localStorage.setItem(LANG_KEY, value)
      } catch {}
    }

    // 分组名是插件 id，搜索时也认这些常用叫法。
    const GROUP_ALIASES = {
      'dsh-whale-eye': '鲸眼 眼睛 截图 屏幕 电脑',
      'dsh-bili-subagent': 'b站 bilibili 刷b站 视频',
      'dsh-compack-carp': '鲫鱼 压缩 上下文',
      'dsh-jiyiti-memory': '记忆体 记忆 家规 日记',
      'dsh-free-search': '免费搜索 网页 搜索 论文',
      'dsh-local-worker': '本地小模型 qwen',
      'dsh-tool-drawer': '工具抽屉 抽屉',
      'DSH 内置': '内置 核心 系统',
      '其他': '其他 未归类',
    }

    const ZH = {
      panel: '工具抽屉',
      title: '工具抽屉',
      subtitle: '按插件分组，把暂时不用的工具藏起来。默认在各自下一次压缩成功后生效，急用时可以立即生效。',
      hiddenSummary: '已选隐藏 {n} / {total} 个工具',
      pendingCount: '{n} 个已打开的会话还没切换，会在各自下一次压缩后生效',
      pendingZero: '已打开的会话都已采用这份选择；新会话会直接采用',
      refresh: '刷新',
      applyNow: '立即生效',
      searchPlaceholder: '搜索工具名、说明或插件名',
      loading: '读取中…',
      saving: '保存中…',
      applying: '切换中…',
      saved: '已保存',
      applied: '已立即生效',
      loadError: '读取失败：{msg}',
      saveError: '保存失败：{msg}',
      empty: '当前没有可列出的工具',
      noMatch: '没有匹配的工具',
      onlyHidden: '只看已隐藏 ({n})',
      allTools: '显示全部工具',
      noHidden: '还没有隐藏的工具',
      isHidden: '已隐藏',
      isShown: '显示中',
      groupHide: '全部隐藏 {n} 个',
      groupShow: '全部显示 {n} 个',
      applyDisabled: '当前没有等待切换的会话',
      immediateShort: '立即生效会马上改动所有已打开会话的工具定义，并可能打断它们的工具段缓存。',
      switchToEnglish: '切换到英文',
      switchToChinese: '切换到中文',
      groupSummary: '已隐藏 {a}/{b}',
      hideAll: '全部隐藏',
      showAll: '全部显示',
      switchLabel: '隐藏工具 {name}',
      immediateHint: '立即生效会马上改动所有已打开会话的工具定义，可能让它们的前缀缓存从工具段开始重算；不着急时等压缩更好。',
      other: '其他',
    }

    const EN = {
      panel: 'Tool drawer',
      title: 'Tool drawer',
      subtitle: 'Group tools by plugin and hide the ones you do not need. Existing sessions change after their next successful compaction; use Apply now when you cannot wait.',
      hiddenSummary: 'Hidden {n} / {total} tools',
      pendingCount: '{n} open sessions will switch after their next compaction',
      pendingZero: 'Open sessions already use this selection; new sessions adopt it immediately',
      refresh: 'Refresh',
      applyNow: 'Apply now',
      searchPlaceholder: 'Search tool name, description or plugin',
      loading: 'Loading…',
      saving: 'Saving…',
      applying: 'Applying…',
      saved: 'Saved',
      applied: 'Applied immediately',
      loadError: 'Failed to load: {msg}',
      saveError: 'Failed to save: {msg}',
      empty: 'No tools to list',
      noMatch: 'No matching tools',
      onlyHidden: 'Only hidden ({n})',
      allTools: 'Show all tools',
      noHidden: 'Nothing is hidden yet',
      isHidden: 'Hidden',
      isShown: 'Shown',
      groupHide: 'Hide all {n}',
      groupShow: 'Show all {n}',
      applyDisabled: 'No session is waiting for a switch',
      immediateShort: 'Apply now changes tool definitions in every open session and may invalidate their tool-schema cache prefix.',
      switchToEnglish: 'Switch to English',
      switchToChinese: 'Switch to Chinese',
      groupSummary: '{a}/{b} hidden',
      hideAll: 'Hide all',
      showAll: 'Show all',
      switchLabel: 'Hide tool {name}',
      immediateHint: 'Apply now changes tool definitions for every open session and may invalidate their tool-schema cache prefix. Waiting for compaction is cheaper when you can.',
      other: 'Other',
    }

    function tr(t, key, vars) {
      let text = typeof t === 'function' ? t(key) : undefined
      if (typeof text !== 'string') text = ZH[key] ?? key
      if (vars !== undefined) {
        for (const [name, value] of Object.entries(vars)) text = text.split(`{${name}}`).join(String(value))
      }
      return text
    }

    const S = {
      wrap: { height: '100%', overflowY: 'auto', color: 'var(--dsw-alias-label-primary)' },
      inner: { maxWidth: 920, margin: '0 auto', padding: '24px 28px 40px', font: '14px/1.6 "Segoe UI","Microsoft YaHei UI",sans-serif' },
      h1: { margin: '0 0 4px', fontSize: 20, fontWeight: 600, letterSpacing: '.01em' },
      sub: { margin: '0 0 18px', color: 'var(--dsw-alias-label-secondary)', fontSize: 13 },
      bar: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 10 },
      actionBar: { position: 'sticky', top: 0, zIndex: 5, background: 'var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1, transparent))', paddingBottom: 8, marginBottom: 10, borderBottom: '0.5px solid var(--dsw-alias-border-l3)' },
      actionRow: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
      message: { fontSize: 12, margin: '6px 0 0', minHeight: 18 },
      chip: { display: 'inline-flex', alignItems: 'center', padding: '5px 10px', borderRadius: 999, border: '0.5px solid var(--dsw-alias-border-l3)', background: 'var(--dsw-alias-bg-layer-1, transparent)', fontSize: 12, color: 'var(--dsw-alias-label-secondary)', font: 'inherit', cursor: 'pointer' },
      chipActive: { borderColor: 'var(--dsw-alias-state-business-primary)', color: 'var(--dsw-alias-label-primary)', background: 'var(--dsw-alias-bg-layer-3, transparent)' },
      button: { padding: '6px 14px', borderRadius: 'var(--dsw-radius-sm, 6px)', border: '0.5px solid var(--dsw-alias-border-l4)', background: 'transparent', color: 'var(--dsw-alias-label-primary)', font: 'inherit', cursor: 'pointer' },
      primary: { padding: '6px 14px', borderRadius: 'var(--dsw-radius-sm, 6px)', border: '0.5px solid var(--dsw-alias-state-business-primary)', background: 'var(--dsw-alias-button-primary-fill, var(--dsw-alias-state-business-primary))', color: 'var(--dsw-alias-label-primary-foreground, #fff)', font: 'inherit', cursor: 'pointer' },
      textButton: { padding: 0, border: 0, background: 'transparent', color: 'var(--dsw-alias-link, var(--dsw-alias-state-business-primary))', font: 'inherit', fontSize: 12, cursor: 'pointer' },
      status: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', margin: '0 0 14px' },
      search: { boxSizing: 'border-box', width: '100%', height: 34, padding: '0 12px', margin: '0 0 14px', borderRadius: 'var(--dsw-radius-md, 8px)', border: '0.5px solid var(--dsw-alias-border-l4)', background: 'var(--dsw-alias-bg-layer-3, transparent)', color: 'var(--dsw-alias-label-primary)', font: 'inherit' },
      group: { border: '0.5px solid var(--dsw-alias-border-l3)', borderRadius: 'var(--dsw-radius-lg, 12px)', background: 'var(--dsw-alias-bg-layer-1, transparent)', margin: '0 0 12px', overflow: 'hidden' },
      groupHead: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: '10px 14px', borderBottom: '0.5px solid var(--dsw-alias-border-l3)', background: 'var(--dsw-alias-card-fill, transparent)' },
      groupName: { fontSize: 13, fontWeight: 600 },
      groupCount: { fontSize: 12, color: 'var(--dsw-alias-label-tertiary)' },
      spacer: { flex: 1 },
      row: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderTop: '0.5px solid var(--dsw-alias-border-l3)', cursor: 'pointer' },
      rowText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
      rowTitle: { display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 },
      rowName: { fontSize: 13, color: 'var(--dsw-alias-label-primary)' },
      rowAlias: { fontFamily: 'var(--dsw-font-mono, ui-monospace, monospace)', fontSize: 11, color: 'var(--dsw-alias-label-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      rowDesc: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      rowState: { flex: 'none', minWidth: 40, textAlign: 'right', fontSize: 12, color: 'var(--dsw-alias-label-secondary)' },
      switch: { flex: 'none', display: 'inline-flex', alignItems: 'center', width: 36, height: 22, padding: 3, boxSizing: 'border-box', borderRadius: 999, border: 0, cursor: 'pointer' },
      knob: { width: 16, height: 16, borderRadius: 999, background: 'var(--dsw-alias-label-primary-foreground, #fff)', boxShadow: '0 1px 2px rgba(0,0,0,.25)' },
      hint: { fontSize: 12, color: 'var(--dsw-alias-label-tertiary)', margin: '2px 0 0' },
      bottom: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 18 },
    }

    function Switch({ checked, disabled, label, onChange }) {
      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': checked,
        'aria-label': label,
        title: label,
        disabled,
        onClick: (event) => { if (event && typeof event.stopPropagation === 'function') event.stopPropagation(); onChange(!checked) },
        style: {
          ...S.switch,
          background: checked ? 'var(--dsw-alias-state-business-primary)' : 'var(--dsw-alias-bg-skeleton, var(--dsw-alias-border-l3))',
          justifyContent: checked ? 'flex-end' : 'flex-start',
          opacity: disabled ? 0.5 : 1,
        },
      }, h('span', { style: S.knob, 'aria-hidden': true }))
    }

    function DrawerIcon(props) {
      const size = props !== null && props !== undefined && typeof props.size === 'number' ? props.size : 16
      return h('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': true },
        h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 3 }),
        h('path', { d: 'M3 9.4h18M3 14.7h18', strokeLinecap: 'round' }),
        h('circle', { cx: 8, cy: 6.7, r: 1.1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 16, cy: 12, r: 1.1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 8, cy: 17.3, r: 1.1, fill: 'currentColor', stroke: 'none' }),
      )
    }

    function DrawerPanel(props) {
      const hostT = props.t
      const [lang, setLang] = React.useState(() => {
        const saved = readStoredLanguage()
        if (saved === 'zh' || saved === 'en') return saved
        try {
          return hostT('panel') === ZH.panel ? 'zh' : 'en'
        } catch {
          return 'zh'
        }
      })
      const t = React.useCallback((key) => {
        const table = lang === 'en' ? EN : ZH
        return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : key
      }, [lang])
      const [data, setData] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [message, setMessage] = React.useState('')
      const [messageKind, setMessageKind] = React.useState('info')
      const [query, setQuery] = React.useState('')
      const [onlyHidden, setOnlyHidden] = React.useState(false)
      const busyRef = React.useRef(false)
      const mountedRef = React.useRef(true)
      busyRef.current = busy

      React.useEffect(() => () => { mountedRef.current = false }, [])

      const load = React.useCallback(async (quiet) => {
        try {
          const response = await fetch(API, { cache: 'no-store' })
          const json = await response.json()
          if (!mountedRef.current) return
          if (!json || json.ok !== true) throw new Error(json && json.reason ? json.reason : '未知错误')
          setData(json)
          if (quiet !== true) setMessage('')
        } catch (error) {
          if (mountedRef.current && quiet !== true) {
            setMessageKind('error')
            setMessage(tr(t, 'loadError', { msg: String((error && error.message) || error) }))
          }
        }
      }, [t])

      React.useEffect(() => {
        void load(false)
        const timer = setInterval(() => {
          if (!busyRef.current) void load(true)
        }, 5000)
        return () => clearInterval(timer)
      }, [load])

      const post = React.useCallback(async (payload, okKey, busyKey) => {
        setBusy(true)
        setMessageKind('info')
        setMessage(tr(t, busyKey))
        try {
          const response = await fetch(API, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
          })
          const json = await response.json()
          if (!mountedRef.current) return
          if (!json || json.ok !== true) throw new Error(json && json.reason ? json.reason : '未知错误')
          setData(json)
          setMessageKind('ok')
          setMessage(tr(t, okKey))
        } catch (error) {
          if (!mountedRef.current) return
          setMessageKind('error')
          setMessage(tr(t, 'saveError', { msg: String((error && error.message) || error) }))
        } finally {
          if (mountedRef.current) setBusy(false)
        }
      }, [t])

      const saveDesired = React.useCallback((nextHidden) => post({ action: 'desired', hidden: nextHidden }, 'saved', 'saving'), [post])
      const applyNow = React.useCallback(() => post({ action: 'apply' }, 'applied', 'applying'), [post])

      if (data === null) {
        return h('div', { style: S.wrap }, h('div', { style: S.inner },
          h('div', { style: S.h1 }, tr(t, 'title')),
          h('div', { style: S.status }, message || tr(t, 'loading')),
        ))
      }

      const hidden = new Set(data.desiredHidden || [])
      const q = query.trim().toLowerCase()
      const groups = (data.groups || []).map((group) => {
        const groupText = `${group.name || ''} ${group.label || ''} ${group.labelEn || ''} ${GROUP_ALIASES[group.name] || ''}`.toLowerCase()
        const groupMatch = q !== '' && groupText.includes(q)
        return {
          ...group,
          tools: (group.tools || []).filter((tool) => {
            if (onlyHidden && !hidden.has(tool.name)) return false
            if (q === '' || groupMatch) return true
            const toolText = `${tool.name || ''} ${tool.label || ''} ${tool.labelDescription || ''} ${tool.description || ''}`.toLowerCase()
            return toolText.includes(q)
          }),
        }
      }).filter((group) => group.tools.length > 0)

      const toggleTool = (name, next) => {
        const nextHidden = new Set(hidden)
        if (next) nextHidden.add(name)
        else nextHidden.delete(name)
        void saveDesired([...nextHidden])
      }

      const toggleGroup = (group) => {
        const nextHidden = new Set(hidden)
        const allHidden = group.tools.every((tool) => hidden.has(tool.name))
        for (const tool of group.tools) {
          if (allHidden) nextHidden.delete(tool.name)
          else nextHidden.add(tool.name)
        }
        void saveDesired([...nextHidden])
      }

      const pending = typeof data.pending === 'number' ? data.pending : 0
      const selectedCount = Array.isArray(data.desiredHidden) ? data.desiredHidden.length : 0
      const messageColor = messageKind === 'error' ? 'var(--dsw-alias-state-error-primary)' : messageKind === 'ok' ? 'var(--dsw-alias-state-success-primary)' : 'var(--dsw-alias-label-secondary)'

      return h('div', { style: S.wrap }, h('div', { style: S.inner },
        h('div', { style: S.h1 }, tr(t, 'title')),
        h('div', { style: S.sub }, tr(t, 'subtitle')),
        h('div', { style: S.actionBar },
          h('div', { style: S.actionRow },
            h('button', {
              type: 'button',
              'aria-pressed': onlyHidden,
              onClick: () => setOnlyHidden((value) => !value),
              style: onlyHidden ? { ...S.chip, ...S.chipActive } : S.chip,
              title: onlyHidden ? tr(t, 'allTools') : tr(t, 'onlyHidden', { n: selectedCount }),
            }, tr(t, 'onlyHidden', { n: selectedCount })),
            h('span', { style: { ...S.status, margin: 0 } }, pending > 0 ? tr(t, 'pendingCount', { n: pending }) : tr(t, 'pendingZero')),
            h('span', { style: S.spacer }),
            h('button', { type: 'button', onClick: () => { void load(false) }, disabled: busy, style: S.button }, tr(t, 'refresh')),
            h('button', {
              type: 'button',
              onClick: () => { void applyNow() },
              disabled: busy || pending === 0,
              style: {
                ...S.primary,
                opacity: busy || pending === 0 ? 0.45 : 1,
                cursor: busy || pending === 0 ? 'not-allowed' : 'pointer',
              },
              title: pending === 0 ? tr(t, 'applyDisabled') : tr(t, 'immediateShort'),
            }, tr(t, 'applyNow')),
            h('button', {
              type: 'button',
              onClick: () => {
                const next = lang === 'zh' ? 'en' : 'zh'
                storeLanguage(next)
                setLang(next)
              },
              style: S.button,
              title: tr(t, lang === 'zh' ? 'switchToEnglish' : 'switchToChinese'),
              'aria-label': tr(t, lang === 'zh' ? 'switchToEnglish' : 'switchToChinese'),
            }, lang === 'zh' ? 'English' : '中文'),
          ),
          h('div', { style: { ...S.message, color: messageColor }, 'aria-live': 'polite' }, message),
        ),
        h('input', {
          type: 'search',
          value: query,
          placeholder: tr(t, 'searchPlaceholder'),
          'aria-label': tr(t, 'searchPlaceholder'),
          onChange: (event) => setQuery(event.target.value),
          style: S.search,
        }),
        h('p', { style: { ...S.hint, margin: '0 0 12px' } }, tr(t, 'immediateShort')),
        groups.length === 0
          ? h('div', { style: S.status }, onlyHidden && selectedCount === 0 ? tr(t, 'noHidden') : q === '' ? tr(t, 'empty') : tr(t, 'noMatch'))
          : groups.map((group) => {
            const hiddenInGroup = group.tools.filter((tool) => hidden.has(tool.name)).length
            const allHidden = hiddenInGroup === group.tools.length
            return h('section', { key: group.name, style: S.group },
              h('div', { style: S.groupHead },
                h('span', { style: S.groupName }, lang === 'en' ? (group.labelEn || group.name) : (group.label || (group.name === '其他' ? tr(t, 'other') : group.name))),
                h('span', { style: S.groupCount }, tr(t, 'groupSummary', { a: hiddenInGroup, b: group.tools.length })),
                h('span', { style: S.spacer }),
                h('button', {
                  type: 'button',
                  disabled: busy,
                  onClick: () => toggleGroup(group),
                  style: S.textButton,
                }, allHidden ? tr(t, 'groupShow', { n: group.tools.length }) : tr(t, 'groupHide', { n: group.tools.length })),
              ),
              group.tools.map((tool) => {
                const displayName = lang === 'zh' ? (tool.label || tool.name) : tool.name
                const displayDesc = lang === 'zh' ? (tool.labelDescription || tool.description) : tool.description
                const showAlias = lang === 'zh' && tool.label !== undefined && tool.label !== tool.name
                return h('div', {
                  key: tool.name,
                  style: S.row,
                  onClick: () => { if (!busy) toggleTool(tool.name, !hidden.has(tool.name)) },
                },
                  h('div', { style: S.rowText },
                    h('div', { style: S.rowTitle },
                      h('span', { style: S.rowName }, displayName),
                      showAlias ? h('span', { style: S.rowAlias, title: tool.name }, tool.name) : null,
                    ),
                    displayDesc !== ''
                      ? h('span', { style: S.rowDesc, title: tool.description }, displayDesc)
                      : null,
                  ),
                  h('span', { style: S.rowState }, hidden.has(tool.name) ? tr(t, 'isHidden') : tr(t, 'isShown')),
                  h(Switch, {
                    checked: hidden.has(tool.name),
                    disabled: busy,
                    label: tr(t, 'switchLabel', { name: tool.name }),
                    onChange: (next) => toggleTool(tool.name, next),
                  }),
                )
              }),
            )
          }),
      ))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'tool-drawer: locale')
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 62, label: () => t('panel'),
        }, DrawerIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS,
        }, DrawerPanel))
      },
    }
  },
})
