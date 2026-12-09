import {translate} from './i18n/runtime.mjs'

// A page opts in individual read-only regions through resolve(). Bind to a stable
// ancestor so replacing the rows does not replace the gesture listeners.
const controls = 'input,textarea,select,button,a,form:not([method="dialog" i]),label,summary,canvas,[contenteditable]:not([contenteditable="false"]),[role="slider"],[draggable="true"],[data-no-pull-refresh]'
const threshold = 64

function atStart(target, surface, y, doc) {
  const scroll = doc.scrollingElement
  for (let el = target; el && el !== scroll && el !== doc.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /^(auto|scroll|overlay)$/.test(doc.defaultView.getComputedStyle(el).overflowY)) return el.scrollTop <= 1
  }
  return !scroll || scroll.scrollTop <= 1
}

export function installPullRefresh(root, {resolve, locale, timeoutMs = 15000}) {
  const doc = root.ownerDocument || root
  const pending = new Map()
  let drag, badge, hideTimer, lastStart = -Infinity, feedback = 0

  function show(target, symbol, text, temporary = false) {
    clearTimeout(hideTimer)
    if (!badge) {
      badge = doc.createElement('div')
      badge.className = 'pull-refresh-status'
      badge.setAttribute('role', 'status')
      badge.style.cssText = 'position:fixed;z-index:2147483647;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);padding:7px 14px;border-radius:20px;background:var(--panel,#202938);color:var(--text,#fff);box-shadow:0 2px 12px #0005;font:500 14px/1.4 system-ui;text-align:center;pointer-events:none'
    }
    const host = target.closest('dialog[open]') || doc.body
    if (badge.parentNode !== host) host.append(badge)
    const message = symbol + ' ' + translate(text, locale?.())
    if (badge.textContent !== message) badge.textContent = message
    if (temporary) hideTimer = setTimeout(hide, 1800)
  }
  function hide() { clearTimeout(hideTimer); badge?.remove() }

  async function run(action, target) {
    if (pending.has(action.key) || Date.now() - lastStart < 1500) return
    lastStart = Date.now()
    const sequence = ++feedback
    const controller = new AbortController()
    pending.set(action.key, controller)
    show(target, '↻', '同步中…')
    const report = (symbol, message) => {
      if (sequence === feedback) show(target, symbol, message, true)
    }
    const timer = setTimeout(() => {
      controller.abort()
      report('⌛', '操作失败，请重试。')
    }, timeoutMs)
    try {
      const result = await action.refresh(controller.signal)
      if (!controller.signal.aborted) {
        if (result === false) report('!', '操作失败，请重试。')
        else if (result === 'pending') report('↻', '待更新')
        else report('✓', '完成')
      }
    } catch {
      if (!controller.signal.aborted) report('!', '操作失败，请重试。')
    } finally {
      clearTimeout(timer)
      pending.delete(action.key)
    }
  }

  function cancel() {
    if (!drag) return
    if (drag.claimed) hide()
    const target = drag.target
    drag = null
    target.removeEventListener('touchmove', move)
    target.removeEventListener('touchend', end)
    target.removeEventListener('touchcancel', cancel)
  }
  function start(event) {
    cancel()
    const target = event.target
    if (event.defaultPrevented || event.touches.length !== 1 || !target.closest ||
        !doc.defaultView.matchMedia('(any-pointer: coarse)').matches || target.closest(controls)) return
    const action = resolve(target)
    const touch = event.touches[0]
    if (!action || !atStart(target, action.surface, touch.clientY, doc)) return
    drag = {target, surface: action.surface, key: action.key, id: touch.identifier, x: touch.clientX, y: touch.clientY, claimed: false, armed: false}
    // The original touch target can be detached by a live list redraw. Touch
    // events keep their original target; do not depend on bubbling to root.
    target.addEventListener('touchmove', move, {passive: false})
    target.addEventListener('touchend', end, {passive: true})
    target.addEventListener('touchcancel', cancel, {passive: true})
  }
  function move(event) {
    const touch = event.touches[0]
    if (!drag || event.touches.length !== 1 || touch.identifier !== drag.id || !event.cancelable) return cancel()
    const dx = Math.abs(touch.clientX - drag.x), dy = touch.clientY - drag.y
    if (!drag.claimed && Math.max(dx, Math.abs(dy)) < 5) return
    if (dy <= 0 || dx > dy * 0.75) return cancel()
    event.preventDefault()
    // Consume duplicates too, so native overscroll cannot reload the page.
    if (pending.has(drag.key) || Date.now() - lastStart < 1500) return
    drag.claimed = true
    drag.armed = dy >= threshold
    show(drag.target, drag.armed ? '↻' : '↓', '刷新')
  }
  function end(event) {
    if (!drag) return
    const {armed, target, surface, key, id} = drag
    cancel()
    if (!armed || event.touches.length || event.changedTouches[0]?.identifier !== id) return
    const anchor = target.isConnected ? target : surface
    if (!anchor?.isConnected) return
    const action = resolve(anchor)
    if (action && action.key === key) void run(action, anchor)
  }

  root.addEventListener('touchstart', start, {passive: true})
  return () => {
    ++feedback
    cancel()
    hide()
    for (const controller of pending.values()) controller.abort()
    root.removeEventListener('touchstart', start)
  }
}
