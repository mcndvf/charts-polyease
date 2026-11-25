import {t as uiText,tr as uiFormat,initLocaleUI,configureChartLocale} from "/i18n/runtime.mjs"
import { workspaceJSON, workspaceKey, workspaceLimit } from '/workspace.mjs'

initLocaleUI()
const $ = id => document.getElementById(id)
const form = $('credentials')
const workspace = $('workspace')
let session
let revision = 0
let conflict
let busy = false

const messages = {
  invalid_credentials: uiText('用户名或密码无效。'),
  username_unavailable: uiText('该用户名已被使用。'),
  sign_in_required: uiText('请登录后重试。'),
  session_changed: uiText('此页面的会话已变更，请刷新页面。'),
  invalid_workspace: uiText('工作区格式无效。'),
  payload_too_large: uiText('工作区超过大小上限。'),
  workspace_too_large: uiText('工作区超过大小上限。'),
  rate_limited: uiText('操作过于频繁，请稍后重试。'),
}

function status(text) {
  $('status').textContent = text
}

function setSession(next) {
  session = next
  revision = 0
  conflict = undefined
  $('save').textContent = uiText('保存浏览器工作区到账户')
  form.hidden = Boolean(session)
  workspace.hidden = !session
  $('reference-panel').hidden=true
  if(session) void refreshReference(session)
  $('identity').textContent = session ? uiFormat`当前账户 ${session.username}` : ''
}

async function request(path, method = 'GET', body) {
  const headers = {}
  if (session) headers['X-Charts-Session'] = session.binding
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const response = await fetch('/account/api/' + path, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  })
  const result = await response.json()
  if (!response.ok) {
    throw Object.assign(new Error(result.error), { currentRevision: result.currentRevision })
  }
  return result
}

async function run(action) {
  if (busy) return
  busy = true
  const buttons = [...document.querySelectorAll('button')]
  buttons.forEach(button => { button.disabled = true })
  try {
    await action()
  } catch (error) {
    if (error.message === 'sign_in_required') setSession(null)
    if (error.message === 'revision_conflict') {
      conflict = error.currentRevision
      $('save').textContent = uiText('替换账户工作区')
      status(uiFormat`账户工作区已有版本 ${conflict}。可加载该版本，或确认替换。`)
    } else {
      status(messages[error.message] ?? uiText('操作失败，请检查本地服务和浏览器存储后重试。'))
    }
  } finally {
    busy = false
    buttons.forEach(button => { button.disabled = false })
  }
}

form.addEventListener('submit', event => {
  event.preventDefault()
  const { username, password } = Object.fromEntries(new FormData(form))
  form.elements.password.value = ''
  run(async () => {
    setSession(await request(event.submitter?.value ?? 'login', 'POST', { username, password }))
    status(uiText('已登录。'))
  })
})

$('logout').onclick = () => run(async () => {
  await request('logout', 'POST')
  setSession(null)
  status(uiText('已退出。'))
})

$('save').onclick = () => run(async () => {
  const raw = localStorage.getItem(workspaceKey)
  if (raw === null) return status(uiText('请先打开图表以建立浏览器工作区。'))
  if (new TextEncoder().encode(raw).length > workspaceLimit) throw new Error('workspace_too_large')
  let value
  try { value = JSON.parse(raw) } catch { throw new Error('invalid_workspace') }
  workspaceJSON(value)
  if (conflict !== undefined && !confirm(uiFormat`用浏览器工作区替换 ${session.username} 的版本 ${conflict}？`)) return
  const saved = await request('workspace', 'PUT', { revision: conflict ?? revision, workspace: value })
  revision = saved.revision
  conflict = undefined
  $('save').textContent = uiText('保存浏览器工作区到账户')
  status(uiFormat`已保存版本 ${revision}。`)
})

$('load').onclick = () => run(async () => {
  if (!confirm(uiFormat`用 ${session.username} 的账户工作区替换此浏览器的图表工作区？`)) return
  const before = localStorage.getItem(workspaceKey)
  const saved = await request('workspace')
  if (saved.workspace === null) return status(uiText('此账户还没有保存工作区。'))
  if (localStorage.getItem(workspaceKey) !== before) return status(uiText('浏览器工作区已在其他页面变更，请重新加载。'))
  localStorage.setItem(workspaceKey, workspaceJSON(saved.workspace))
  revision = saved.revision
  conflict = undefined
  $('save').textContent = uiText('保存浏览器工作区到账户')
  status(uiFormat`已加载版本 ${revision}。返回图表查看。`)
})

run(async () => {
  setSession(await request('session'))
  status(uiText('已登录。'))
})

async function refreshReference(expected=session) {
  if(!expected)return
  try{
    const r=await request('reference-alerts')
    if(session!==expected)return
    $('reference-panel').hidden=false
    $('reference-status').textContent=uiText('后台检查中，数据源 ECB statistics')
    $('reference-rules').replaceChildren(...r.rules.map(x=>{
      const row=document.createElement('p')
      row.textContent=x.currency+' '+x.op+' '+x.threshold+' · '+(x.enabled?uiText('等待触发'):uiText('已停止'))+' · '+x.after_date+uiText(' 后 ')
      if(x.enabled){const b=document.createElement('button');b.textContent=uiText('停止');b.onclick=()=>run(async()=>{await request('reference-cancel','POST',{id:x.id});await refreshReference()});row.append(b)}
      return row
    }))
    $('reference-events').replaceChildren(...r.events.map(x=>{const row=document.createElement('p');row.textContent=x.evidence.identity+' · '+x.evidence.observationDate+' · '+x.evidence.rawValue+uiText(' · 检测 ')+new Date(x.created_ms).toISOString()+' · SHA-256 '+x.evidence.sourceSha256;return row}))
  }catch(e){if(session===expected)$('reference-panel').hidden=true}
}
$('reference-form').onsubmit=e=>{e.preventDefault();run(async()=>{const d=Object.fromEntries(new FormData(e.target));await request('reference-alerts','POST',{...d,threshold:Number(d.threshold)});await refreshReference()})}
$('reference-refresh').onclick=()=>run(async()=>refreshReference())
