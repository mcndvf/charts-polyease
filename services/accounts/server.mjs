import {binanceIcons} from '../../public/asset-icon-binance.mjs'
import {officialPerpIcons,officialSpotIcons} from '../../public/asset-icon-official.mjs'
import {nativeIcons,dexIcons,spotIcons} from '../../public/asset-icon-registry.mjs'
import {LOCALES,LEGACY_LOCALES,isLocale} from '../../public/i18n/locales.mjs'
import {validUsage} from './indicator-usage.mjs'
import {validHlRateLimit} from './hl-rate-limit.mjs'
import {validFollowOrder,verifyFollowAccount,reconcileFollowOrders,officialFollowInfo} from './follow-orders.mjs'
import {createFollowPush} from './follow-notifications.mjs'
import {growthContext,browserEvents,accountEvents} from './growth.mjs'
import {createRelatedMarkets,SLUG as MARKET_SLUG,RELATED_QUERIES} from './related-market.mjs'
import {polyEaseWalletConnectProjectId} from './walletconnect-config.mjs'
import {getAddress,isAddress,recoverMessageAddress} from 'viem'
import {createSiweMessage,parseSiweMessage,generateSiweNonce} from 'viem/siwe'
import {pineWorkerAsset} from '../pine/server.mjs'
import {createLocalCacheAlertSource} from '../v3/local-cache-source.mjs'
import {verifyPrivatePineImport} from '../v3/pine-alert.mjs'
import {isPineAlert} from '../../public/v3/pine-alert-expression.mjs'
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { readdirSync } from 'node:fs'
import { createServer as httpServer } from 'node:http'
import { createServer as httpsServer } from 'node:https'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { isIP } from 'node:net'
import {isSpotMarket,binanceMarket} from '../../public/market.mjs'
import {validateExpression,requiresPerpetual} from '../../public/v3/rules.mjs'
import { workspaceJSON, workspaceLimit } from '../../public/workspace.mjs'
import {validMigrationPlan,validMigrationIssues} from './migration-report.mjs'
import { openStore } from './store.mjs'
import {createGoogleLogin} from './google.mjs'
import { startNotificationBridge } from '../v3/notification-bridge.mjs'
import {readWalletOpenings,readWalletActivity} from '../v3/wallet-openings.mjs'
import { startV3Poll } from '../v3/alerts.mjs'
import { startReferencePoll } from './reference-alerts.mjs'

const bind = '127.0.0.1'
const apiPath = '/account/api/'
const defaultTTL = 12 * 60 * 60 * 1000
const derive = promisify(scrypt)
const hashPassword = (password, salt) => derive(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 })
const hash = value => createHash('sha256').update(value).digest('base64url')
const bindingFor = token => hash('session-binding:' + token)
const tokenPattern = /^[A-Za-z0-9_-]{43}$/
const dummySalt = randomBytes(16)
const dummyPassword = randomBytes(64)

const routes = new Map([
  ['trade-handoff','GET'], ['related-market','GET'], ['register', 'POST'], ['login', 'POST'], ['logout', 'POST'], ['wallet-challenge','POST'], ['wallet-verify','POST'], ['wallet-config','GET'], ['wallet-link-challenge','POST'], ['wallet-link-verify','POST'], ['growth-event','POST'], ['acquisition','POST'], ['indicator-usage','POST'], ['hl-rate-limit','POST'], ['google-start','GET'], ['google-callback','GET'],
  ['telegram','GET POST'], ['wallet-follows','GET POST'], ['wallet-notifications','GET POST'], ['wallet-push','GET POST'], ['follow-orders','GET POST'], ['v3-lists','GET POST'], ['v3-list-delete','POST'], ['v3-rules','GET POST'], ['v3-pine-check','POST'], ['v3-enable','POST'], ['v3-external','POST'], ['v3-event','POST'], ['v3-revise','POST'], ['v3-note','POST'], ['session', 'GET'], ['workspace', 'GET PUT'], ['migration', 'GET POST'], ['migration-report','POST'], ['reference-alerts','GET POST'], ['reference-cancel','POST'],
])
const publicFiles = [
  'data/registry.mjs', 'hl-capacity-reads.mjs', 'search-match.mjs', 'search-aliases.mjs', 'v3/financial-reference.mjs', 'v3/panel-api.mjs', 'smc.mjs', 'migrate/name-map.mjs',
  'wallet-research/entry.css', 'seo/help-entry.css', 'site-shell.css', 'seo/help-links.js', 'ia-navigation.mjs', 'wallet-research/position-layout.mjs', 'wallet-research/fill-evidence.mjs', 'chart-share-dialog.mjs', 'wallet-research/labels.mjs', 'leader-chart.mjs', 'leader-follow-ui.mjs', 'follow-onboarding.mjs', 'hl-catalog-batch.mjs', 'hl-degraded-mids.mjs', 'market-display-locale.mjs', 'traditional/titles.mjs', 'traditional/search-entry.mjs',
  'seo/acquisition.mjs', 'share-link.mjs', 'i18n/catalog.bundle.js', 'vendor/ta-lib-6435b2ad.bundle.js',
  'i18n/locales.mjs', ...LOCALES.filter(l=>!LEGACY_LOCALES.includes(l)).map(l=>'i18n/locales/'+l+'.mjs'),
  'account-page.bundle.js', 'account-settings.css', 'source/app.bundle.js', 'markets/app.bundle.js', 'pro/app.bundle.js', 'macro/app.bundle.js', 'v3/app.bundle.js', 'alerts/app.bundle.js',
  'public-market-worker.js', 'public-market-ws.mjs', 'wallet-event-ws.mjs', 'ai/task-router.mjs', 'v3/ai-draft.mjs',
  'app.js', 'pull-refresh.mjs', 'wallet-funds.mjs', 'wallet-funds-entry.mjs', 'wallet-funds-core.mjs', 'wallet-identity-popup.mjs', 'secondary-wallet-popup.mjs', 'follow-notifications.mjs', 'wallet-diagnostics.mjs', 'modal-policy.mjs', 'modal-ui.css', 'ui-action-icons.mjs', 'asset-details.mjs', 'asset-events.mjs', 'asset-news.mjs', 'asset-news-locale.mjs', 'asset-sidebar-locale.mjs', 'asset-protocol.mjs', 'asset-watch-view.mjs', 'asset-issuer.mjs', 'asset-research.mjs', 'asset-sec-identities.mjs', 'asset-detail-locale.mjs', 'xyz-reference.mjs', 'xyz-contract-specs.mjs', 'chart-vertical-pan.mjs', 'idle-session.mjs', 'deeplink.mjs', 'trade-setup.mjs', 'position-price-alert.mjs', 'trade-ledger.mjs', 'fill-display.mjs', 'hl-account.mjs', 'startup-reads.mjs', 'trade-journal.mjs', 'hl-exchange.mjs', 'exchange-session.mjs', 'exchange.bundle.mjs', 'fill-archive.mjs', 'account-hub.mjs', 'quick-trade.mjs', 'pm-related.mjs', 'market-transport.mjs', 'binance-market.mjs', 'market-catalog.mjs', 'market-picker.mjs', 'asset-icon.mjs', 'asset-icon-registry.mjs', 'asset-icon-official.mjs', 'asset-icon-binance.mjs', ...[...new Set([...Object.values(officialPerpIcons),...Object.values(officialSpotIcons),...Object.values(binanceIcons)])].map(x=>'assets/asset-icons/'+x), ...[...new Set([...Object.values(nativeIcons),...Object.values(dexIcons),...Object.values(spotIcons)])].map(x=>'assets/asset-icons/'+x+'.svg'), 'ios-install.mjs', 'install-meta.js', 'manifest-en.json', 'manifest-zh-Hans.json', 'manifest-zh-Hant.json', 'apple-touch-icon.png', 'apple-touch-icon-240x240.png', 'workspace-connection.mjs', 'wallet-growth.mjs', 'walletconnect.bundle.mjs', 'hl-referral.mjs', 'referral-signing.bundle.mjs', 'wallet-fills.mjs', 'workspace.bundle.js', 'style.css', 'icon.svg', 'i18n/runtime.mjs', 'i18n/catalog.mjs', 'source/index.html', 'source/app.mjs', 'chart-style-preview.mjs', 'chart-behavior.mjs', 'text-annotation.mjs', 'chart-types.mjs', 'market.mjs', 'financial-symbols.mjs', 'indicators.mjs', 'indicator-extension.mjs', 'indicator-math.mjs', 'indicator-guide.mjs', 'vix-indicator-guide.mjs', 'vix-indicator-ids.mjs', 'indicator-guide-data.mjs', 'indicator-names.mjs', 'indicator-center.mjs', 'indicator-parameters.mjs', 'vendor/QuanTAlib-LICENSE', 'vendor/pandas-ta-classic-LICENSE', 'vendor/ixjb94-indicators.mjs', 'vendor/ta-lib-6435b2ad.mjs',
  'history-archive.mjs', 'history-client.mjs', 'migrate/core.mjs', 'migrate/ui.mjs', 'migrate/pine.mjs', 'migrate/pine-inputs.mjs', 'migrate/alerts.mjs', 'migrate/usage.mjs', 'v3/pine-alert-expression.mjs',
  'indicator-usage.mjs', 'usage-transport.mjs', 'hl-rate-telemetry.mjs', 'hl-rate-types.mjs', 'workspace.mjs', 'workspace-ux.mjs', 'multilayout.mjs', 'mobile-multilayout.mjs', 'mobile-preview-chart.mjs', 'chart-palette.mjs', 'chart-share.mjs', 'workspace-pine.mjs', 'pine/client.mjs', 'pine/import-compat.mjs', 'pine/dependencies.mjs', 'pine/library-registry.mjs', 'pine/builtin-library-metadata.json', 'pine/library-registry/index.json', 'pine/dependency-errors.mjs', 'pine/ux.mjs', 'pine/browser-journal.mjs', 'pine/drawings.mjs', 'pine/contexts.mjs', 'pine/finite-selector.mjs', 'pine/legacy-convert.mjs', 'pine/paste-normalize.mjs', 'pine/failure-diagnostics.mjs', 'pine/engine-messages.mjs', 'pine/message-code.mjs', 'pine/mit-syntax.mjs', 'pine/libraries.mjs', 'pine/resin-visuals.mjs', 'pine/live-observations.mjs', 'pine/runtime-limits.mjs', 'pine/trade-tick-session.mjs', 'chart-compare.mjs', 'market-calendar.mjs', 'projection-history.mjs', 'local-market-store.mjs', 'local-trade-history.mjs', 'markets/engine.mjs', 'markets/index.html', 'markets/app.mjs', 'markets/style.css', 'markets/aggregation.mjs', 'markets/adapters.mjs', 'custom-period.mjs', 'drawing-shapes.mjs', 'drawing-catalog.mjs', 'profile-session.mjs', 'time-renderer.mjs', 'archive/engine.mjs', 'observed-view.mjs', 'supercharts-trades.mjs', 'conditions.mjs', 'condition-form.mjs', 'research-ui.mjs', 'research.mjs', 'vendor/klinecharts.min.js',
  'pro/index.html', 'pro/app.mjs', 'pro/market.mjs', 'pro/style.css',
  'market-map/index.html', 'market-map/app.bundle.js', 'market-map/app.mjs', 'market-map/feed.mjs', 'market-map/layout.mjs', 'market-map/model.mjs', 'market-map/style.css',
  'macro/index.html', 'macro/app.mjs', 'macro/data.mjs', 'macro/macro.css',
  'research/engine.mjs', 'research/style.css', 'research/page-ui.css', 'research/page-ui.mjs', 'research/page-ui.bundle.js',
  'v3/index.html', 'v3/app.mjs', 'v3/style.css', 'v3/event.css', 'v3/event-view.mjs', 'v3/rules.mjs', 'v3/market-data.mjs', 'v3/scanner.mjs', 'v3/research.mjs', 'v3/heatmap.mjs', 'v3/stability.mjs', 'v3/data-session.mjs', 'v3/frozen-view.mjs', 'v3/paper-replay.mjs', 'v3/native-snapshot.mjs', 'v3/workspace-panel.mjs', 'v3/session-reader.mjs', 'v3/sidebar-presets.mjs', 'v3/rule-editor.mjs', 'v3/live-scan.mjs', 'v3/migration.mjs',
  'alerts/index.html', 'alerts/app.mjs', 'alerts/style.css',
  'pine/index.html', 'pine/app.bundle.js', 'pine/style.css', 'pine/fixture.json', 'pine/builtin-libraries.json',
  // Content-hashed workspace chunks emitted by tools/build-workspace.mjs.
  ...(()=>{try{return readdirSync(new URL('../../public/chunks/',import.meta.url)).filter(f=>/^workspace-[A-Za-z0-9]+\.js$/.test(f)).map(f=>'chunks/'+f)}catch{return []}})(),
  // Lazily imported page modules.
  'asset-icon-binance.mjs','first-visit.mjs','first-visit-day.mjs','first-visit-copy.mjs','wallet-lookup.mjs',
]
const files = new Map(publicFiles.map(path => [
  '/' + path.replace(/\/index\.html$/, '/'), new URL('../../public/' + path, import.meta.url),
]))
files.set('/', new URL('../../public/index.html', import.meta.url))
files.set('/migrate/', new URL('../../public/index.html', import.meta.url))
files.set('/account/', new URL('./index.html', import.meta.url))
files.set('/account/app.mjs', new URL('./app.mjs', import.meta.url))
files.set('/account/wallet.mjs', new URL('./wallet.mjs', import.meta.url))

export function limiter(windowMs, cap) {
  const counts = new Map()
  let until
  const check = (key, limit, now) => {
    if (until === undefined || now >= until) {
      counts.clear()
      until = now + windowMs
    }
    const count = counts.get(key) ?? 0
    if (count >= limit || (!count && counts.size >= cap)) return false
    counts.set(key, count + 1)
    return true
  }
  check.retryAfter=now=>String(Math.max(1,Math.ceil(((until??now+windowMs)-now)/1000)))
  return check
}

function respond(res, status, body, headers) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers })
  res.end(JSON.stringify(body))
}

const rateResponses=new WeakMap()
function failure(res, status, error, headers) {
  if(status===429)rateResponses.get(res)?.()
  respond(res, status, { error }, headers)
}

async function readJSON(req, limit) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw { status: 415, code: 'expected_json' }
  }
  if (Number(req.headers['content-length']) > limit) throw { status: 413, code: 'payload_too_large' }
  let size = 0
  const chunks = []
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > limit) throw { status: 413, code: 'payload_too_large' }
    chunks.push(chunk)
  }
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks, size)))
  } catch {
    throw { status: 400, code: 'invalid_json' }
  }
}

function keys(body, expected) {
  return body && typeof body === 'object' && !Array.isArray(body) &&
    Object.keys(body).length === expected.length && expected.every(key => Object.hasOwn(body, key))
}

function sessionToken(req, cookieName) {
  const values = req.headers.cookie?.split(';').map(value => value.trim())
    .filter(value => value.startsWith(cookieName + '=')) ?? []
  const token = values.length === 1 ? values[0].slice(cookieName.length + 1) : ''
  return tokenPattern.test(token) ? token : null
}

export function createAccountsHandler({ origin, database, sessionTTL = defaultTTL, now = Date.now, trustedProxy = false, referenceEnabled = false, v3Enabled = false, localCacheDatabase=null, marketFetcher=null, v3BridgeAvailable = false, exitAlerts = process.env.CHARTS_WALLET_EXIT_ALERTS === '1', legacyRegistration = !trustedProxy, walletChainIds = [137], walletConnectProjectId='', googleConfig={}, growthSecret="", relatedMarkets=createRelatedMarkets() }) {
  const { host, protocol,hostname } = new URL(origin)
  const localPine=!trustedProxy&&['localhost','127.0.0.1','[::1]'].includes(hostname)
  if(localCacheDatabase&&(!localPine||marketFetcher))throw Error('Private local cache is loopback-only and cannot fall back to a market API')
  if(!Array.isArray(walletChainIds)||!walletChainIds.length||walletChainIds.some(x=>!Number.isSafeInteger(x)||x<=0))throw Error('Invalid wallet chain configuration')
  const secure = protocol === 'https:'
  const cookieName = secure ? '__Secure-charts_session' : 'charts_session'
  const google=createGoogleLogin({origin,now,...googleConfig})
  const realtimeAvailable=Boolean(v3Enabled&&localCacheDatabase&&localPine)
  const store = openStore(database,{allowProvisional:realtimeAvailable,allowPine:realtimeAvailable})
  const rateEvent=(source,module,type)=>{try{store.hlRateLimits.recordServer(source,module,type,now())}catch(e){console.error('Server rate telemetry failed',e.name)}}
  const observedHl=module=>async(url,options)=>{const r=await fetch(url,options);if(r.status===429){let type='other';try{type=JSON.parse(options.body).type}catch{}rateEvent('hl_upstream',module,type)}return r}
  const followInfo=module=>body=>officialFollowInfo(body,observedHl(module))
  const walletAlertFetch=observedHl('wallet-alert')
  const walletSnapshot=new URL('../../public/wallet-research/snapshot.json',import.meta.url)
  const liveWalletSnapshot=new URL('../../public/wallet-research/live/snapshot.json',import.meta.url)
  async function readWalletSnapshot(){try{return JSON.parse(await readFile(liveWalletSnapshot,'utf8'))}catch{return JSON.parse(await readFile(walletSnapshot,'utf8'))}}
  let digestBusy=false
  const digestTick=async()=>{if(digestBusy)return;digestBusy=true;try{store.v3Alerts.telegram.enqueueWalletDigests(await readWalletSnapshot(),now())}catch(e){console.error('Wallet digest failed',e.message)}finally{digestBusy=false}}
  const digestTimer=v3BridgeAvailable?setInterval(()=>void digestTick(),15*60000):null;digestTimer?.unref()
  // Hyperliquid allows 1200 /info weight per minute per IP, shared with the research jobs.
  // Each fills read costs 20 plus 1 per 20 fills, so poll a rotating slice per minute.
  const openingPerTick=Math.max(1,Number(process.env.CHARTS_WALLET_OPENINGS_PER_MINUTE)||15)
  const pushPromise=createFollowPush().catch(e=>{console.error('Wallet push configuration failed',e.name);return null})
  let openingBusy=false,openingClosed=false,openingCursor=0,openingCooldownUntil=0,pushBusy=false,followOrderBusy=false
  const followOrderTimer=setInterval(async()=>{if(followOrderBusy||openingClosed)return;followOrderBusy=true;try{await reconcileFollowOrders(store.followOrders,now(),followInfo('follow-reconcile'),()=>!openingClosed)}catch(e){if(!openingClosed)console.error('Follow reconciliation failed',e.name)}finally{followOrderBusy=false}},60000);followOrderTimer.unref()
  const pushTick=async()=>{if(pushBusy||openingClosed)return;pushBusy=true;try{const push=await pushPromise;if(!push||openingClosed)return;for(const job of store.followNotifications.jobs(now())){if(openingClosed)break;const code=await push.send(job);if(!openingClosed)store.followNotifications.finish(job,now(),code)}if(!openingClosed)store.followNotifications.prune(now())}finally{pushBusy=false}}
  const pushTimer=setInterval(()=>void pushTick().catch(e=>console.error('Wallet push tick failed',e.name)),30000);pushTimer.unref()
  const openingTick=async()=>{
    if(openingBusy||openingClosed||now()<openingCooldownUntil)return;openingBusy=true
    try{
      const tg=store.v3Alerts.telegram
      const snapshot=await readWalletSnapshot()
      if(snapshot.schema!=='charts.public-wallet-research.v1'||!Array.isArray(snapshot.wallets))return
      const universe=new Set(snapshot.wallets.map(w=>w.address))
      const followed=tg.openingWallets().filter(address=>universe.has(address))
      if(!followed.length)return
      const count=Math.min(followed.length,openingPerTick),start=openingCursor%followed.length
      openingCursor=(start+count)%followed.length
      for(let i=0;i<count;i++){
        const address=followed[(start+i)%followed.length]
        if(openingClosed)break
        try{
          // Exit alerts need a Telegram bridge that accepts wallet-exit jobs; enable explicitly.
          if(exitAlerts){const {openings,exits}=await readWalletActivity(address,now(),walletAlertFetch);if(!openingClosed){if(v3BridgeAvailable){tg.enqueueWalletOpenings(address,openings,now());tg.enqueueWalletExits(address,exits,now())};store.followNotifications.enqueue(address,[...openings,...exits],now())}}
          else{const events=await readWalletOpenings(address,now(),walletAlertFetch);if(!openingClosed){if(v3BridgeAvailable)tg.enqueueWalletOpenings(address,events,now());store.followNotifications.enqueue(address,events,now())}}
        }catch(e){if(!openingClosed)console.error('Wallet opening observation failed',e.message);if(e.message==='wallet_fills_http_429'){openingCooldownUntil=now()+120000;break}}
        if(!openingClosed)await new Promise(resolve=>setTimeout(resolve,1000))
      }
    }catch(e){if(!openingClosed)console.error('Wallet opening poll failed',e.message)}finally{openingBusy=false}
  }
  const openingTimer=setInterval(()=>void openingTick(),60000);openingTimer.unref()

  const poller=referenceEnabled?startReferencePoll(store.referenceAlerts):null
  const v3Poller=v3Enabled?startV3Poll(store.v3Alerts,localCacheDatabase?{...createLocalCacheAlertSource({database:localCacheDatabase,now}),now,allowPine:realtimeAvailable}:{marketFetcher}):null
  // Separate IP and account budgets: the number of active account keys must not consume IP slots.
  // Bound each map for abuse protection, with capacity above the 10k-user design target.
  const apiIpLimit = limiter(60_000, 65536)
  const apiAccountLimit = limiter(60_000, 65536)
  const authLimit = limiter(15 * 60_000, 65536)
  // Separate bounded preflight from the poller; no writes, no notifications.
  let checkingPine=false
  async function checkPineImport(expression,coins){
    if(!realtimeAvailable)throw Error('private_pine_alert_unavailable')
    if(checkingPine)throw Error('pine_check_busy')
    checkingPine=true
    try{return await verifyPrivatePineImport(expression,coins,{source:createLocalCacheAlertSource({database:localCacheDatabase,now}),now})}
    finally{checkingPine=false}
  }

  let hashing = 0
  const cookie = (value, age) =>
    `${cookieName}=${value}; Path=${apiPath}; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? '; Secure' : ''}`

  function newSession(req,res,accountId,identity,status=200){
    const previous=sessionToken(req,cookieName)
    if(previous)store.endSession(hash(previous))
    const token=randomBytes(32).toString('base64url')
    store.startSession(hash(token),accountId,now(),sessionTTL,identity.authType??null)
    return respond(res,status,{...identity,binding:bindingFor(token),notificationLocale:store.v3Alerts.telegram.locale(accountId)},{'Set-Cookie':cookie(token,Math.ceil(sessionTTL/1000))})
  }
  async function walletAuthenticate(req,res,route,ip){
    if(!authLimit('wallet-ip:'+ip,60,now()))return failure(res,429,'rate_limited')
    const body=await readJSON(req,4096)
    const linking=route.startsWith('wallet-link-'),token=linking?sessionToken(req,cookieName):null,account=token&&store.session(hash(token),now()),linkBinding=linking&&token?bindingFor(token):null
    if(linking&&(!account?.google_subject||req.headers['x-charts-session']!==linkBinding))return failure(res,403,'session_changed')
    if(route.endsWith('challenge')){
      if(!keys(body,['address','chainId'])||typeof body.address!=='string'||!isAddress(body.address,{strict:false})||!walletChainIds.includes(body.chainId))return failure(res,400,'invalid_wallet')
      const address=body.address.toLowerCase(),nonce=generateSiweNonce(),issuedAt=new Date(Math.floor(now()/1000)*1000),expiresAt=new Date(issuedAt.getTime()+300000)
      if(!authLimit('wallet:'+address,20,now()))return failure(res,429,'rate_limited')
      const message=createSiweMessage({address:getAddress(address),chainId:body.chainId,domain:host,uri:origin,nonce,version:'1',statement:(linking?'Link this wallet to your existing Google account in PolyEase Charts.':'Sign in to PolyEase Charts.')+' This signature does not authorize payments, trading or automation.',issuedAt,expirationTime:expiresAt})
      if(!store.issueWalletChallenge(nonce,address,message,expiresAt.getTime(),now(),linkBinding))return failure(res,429,'rate_limited')
      return respond(res,200,{message,nonce,expiresAt:expiresAt.toISOString()})
    }
    if((!keys(body,['message','signature'])&&!keys(body,['message','signature','growth']))||typeof body.message!=='string'||body.message.length>2048||typeof body.signature!=='string'||!/^0x[0-9a-fA-F]{130}$/.test(body.signature))return failure(res,400,'invalid_wallet_signature')
    let parsed;try{parsed=parseSiweMessage(body.message)}catch{return failure(res,401,'wallet_auth_failed')}
    if(!parsed.nonce||parsed.domain!==host||parsed.uri!==origin||parsed.version!=='1'||!walletChainIds.includes(parsed.chainId))return failure(res,401,'wallet_auth_failed')
    const c=store.consumeWalletChallenge(parsed.nonce)
    if(!c||c.expires<=now()||c.message!==body.message||c.link_binding!==linkBinding)return failure(res,401,'wallet_auth_failed')
    let recovered;try{recovered=await recoverMessageAddress({message:body.message,signature:body.signature})}catch{return failure(res,401,'wallet_auth_failed')}
    if(recovered.toLowerCase()!==c.address||c.expires<=now())return failure(res,401,'wallet_auth_failed')
    const context=growthContext(body.growth)
    if(linking){if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required');if(!store.linkWallet(account.id,c.address,now()))return failure(res,409,'wallet_already_linked');try{store.growth.record(context,'google_wallet_link',account.id,now())}catch{};return newSession(req,res,account.id,{username:c.address,address:c.address,authType:'wallet',googleLinked:true})}
    const accountId=store.walletAccount(c.address,randomBytes(16),randomBytes(64))
    try{store.growth.record(context,'wallet_login',accountId,now())}catch{}
    return newSession(req,res,accountId,{username:c.address,address:c.address,authType:'wallet',...(store.hasGoogle(accountId)?{googleLinked:true}:{})})
  }
  async function authenticate(req, res, route, ip) {
    if(route==='register'&&!legacyRegistration)return failure(res,403,'wallet_required')
    if (!authLimit('ip:' + ip, 30, now()) || hashing >= 4) return failure(res, 429, 'rate_limited')
    const body = await readJSON(req, 2048)
    const { username, password } = body ?? {}
    if (!keys(body, ['username', 'password']) ||
        typeof username !== 'string' || !/^[A-Za-z0-9_.-]{3,32}$/.test(username) ||
        typeof password !== 'string' || [...password].length < 12 || Buffer.byteLength(password) > 256) {
      return failure(res, 400, 'invalid_credentials')
    }
    const name = username.toLowerCase()
    if (!authLimit('name:' + name, 8, now()) || hashing >= 4) return failure(res, 429, 'rate_limited')
    const registering = route === 'register'
    const account = registering ? undefined : store.account(name)
    const salt = registering ? randomBytes(16) : account?.salt ?? dummySalt
    hashing++
    let passwordHash
    try {
      passwordHash = await hashPassword(password, salt)
    } finally {
      hashing--
    }
    let accountId
    if (registering) {
      accountId = store.register(name, salt, passwordHash)
      if (accountId === null) return failure(res, 409, 'username_unavailable')
    } else {
      const matches = timingSafeEqual(passwordHash, account?.password ?? dummyPassword)
      if (!account || !matches) return failure(res, 401, 'invalid_credentials')
      accountId = account.id
    }

    return newSession(req,res,accountId,{username:name},registering?201:200)
  }

  async function handle(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('X-Frame-Options', 'DENY')
    if (req.headers.host !== host || req.headersDistinct.host?.length !== 1) {
      return failure(res, 403, 'invalid_host', { Connection: 'close' })
    }
    const path = req.url
    const callback=path.startsWith(apiPath+'google-callback?')
    // google-start may carry one return path; google.begin validates it against an allowlist.
    const googleStart=/^google-start\?return=[A-Za-z0-9_%.\-]{1,400}$/.test(path.startsWith(apiPath)?path.slice(apiPath.length):'')
    let route = callback?'google-callback':googleStart?'google-start':path.startsWith(apiPath) ? path.slice(apiPath.length) : ''
    // Two public GET routes carry one validated query value; every other API path stays exact.
    let routeArg=null
    {const m=/^(trade-handoff)\?market=([a-z0-9-]{3,181})$/.exec(route)??/^(related-market)\?coin=([A-Z]{2,8})$/.exec(route);if(m){route=m[1];routeArg=m[2]}}
    const methods = routes.get(route)
    if (!methods) {
      // Only an explicitly allowlisted static asset can use a cache-version query.
      // Account API routing retains exact paths.
      const staticPath = path==='/apple-touch-icon.png?release=4f1a8e4'?'/apple-touch-icon.png': path.startsWith('/?app-lang=')&&isLocale(path.slice('/?app-lang='.length))?'/': /^\/v3\/\?event=[a-f0-9-]{36}$/.test(path)?'/v3/': /^\/[^?#]+\.(?:js|mjs|css|svg|webp)\?v=[A-Za-z0-9._-]{1,80}$/.test(path) ? path.split('?')[0] : path
      if(req.method==='GET'&&staticPath==='/account/pine-resin-runner.js'){
        const body=await readFile(new URL('../pine/resin-runner.bundle.mjs',import.meta.url))
        res.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'wasm-unsafe-eval'; connect-src 'none'; worker-src 'none'"})
        return res.end(body)
      }
      if(req.method==='GET'&&staticPath==='/account/pine-mit-runner.js'){
        const body=await readFile(new URL('../pine/mit-runner.bundle.js',import.meta.url))
        // Public, account-independent code: retain a browser copy but revalidate
        // on every use so a new deployment never serves a stale Pine engine.
        const etag='"'+hash(body)+'"'
        const headers={'Content-Type':'application/javascript; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'none'; connect-src 'none'; worker-src 'none'",'Cache-Control':'private, no-cache','ETag':etag}
        const validators=String(req.headers['if-none-match']??'').split(',').map(v=>v.trim().replace(/^W\//,''))
        if(validators.includes(etag)||validators.includes('*')){
          res.writeHead(304,headers)
          return res.end()
        }
        res.writeHead(200,headers)
        return res.end(body)
      }
      if(req.method==='GET'&&['/pine/runner.js','/pine/PineTS-LICENSE','/pine/PineTS.min.browser.js.map'].includes(staticPath)){
        if(!localPine)return failure(res,404,'not_found')
        if(staticPath!=='/pine/runner.js'){
          const license=staticPath.endsWith('LICENSE'),asset=license?'../../node_modules/pinets/LICENSE':'../../node_modules/pinets/dist/pinets.min.browser.js.map'
          res.writeHead(200,{'Content-Type':(license?'text/plain':'application/json')+'; charset=utf-8'})
          return res.end(await readFile(new URL(asset,import.meta.url)))
        }
        const worker=await pineWorkerAsset()
        res.writeHead(200,{'Content-Type':worker.type+'; charset=utf-8','Content-Security-Policy':worker.policy})
        return res.end(worker.body)
      }
      const file = req.method === 'GET' && (files.get(staticPath)||(/^\/pine\/library-registry\/packs\/[a-f0-9]{64}\.json$/.test(staticPath)?new URL('../../public'+staticPath,import.meta.url):null))
      if (!file) return failure(res, 404, 'not_found')
      const extension = file.pathname.split('.').at(-1)
      const type = { html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', svg: 'image/svg+xml', json: 'application/json', png: 'image/png', webp: 'image/webp' }[extension]
      let content = await readFile(file)
      // Local development and browser-instrumentation fixtures use the same
      // original modules; public static hosting uses the generated bundle.
      if((staticPath==='/'||staticPath==='/migrate/')&&!trustedProxy)content=content.toString().replace(/src="\/workspace\.bundle\.js\?v=[a-f0-9]+"/,'src="/app.js?v=workspace-source"')
      if (path.startsWith('/account/')) {
        const wc=walletConnectProjectId?" https://*.walletconnect.com https://*.walletconnect.org https://*.reown.com https://*.web3modal.org wss://*.walletconnect.com wss://*.walletconnect.org wss://*.reown.com; img-src 'self' data:; frame-src https://verify.walletconnect.com https://verify.walletconnect.org; worker-src 'self' blob:":''
        res.setHeader('Content-Security-Policy', "default-src 'self'; connect-src 'self' https://api.hyperliquid.xyz https://api-ui.hyperliquid.xyz https://iris-api.circle.com https://arb1.arbitrum.io"+wc+"; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
      }
      res.writeHead(200, { 'Content-Type': (extension==='webp'?type:type + '; charset=utf-8') })
      return res.end(content)
    }
    rateResponses.set(res,()=>rateEvent('account_http','account-api',route))
    if (!methods.split(' ').includes(req.method)) return failure(res, 405, 'method_not_allowed', { Allow: methods.replace(' ', ', ') })
    if ((req.method !== 'GET' || req.headers.origin !== undefined) && req.headers.origin !== origin) {
      return failure(res, 403, 'invalid_origin', { Connection: 'close' })
    }
    let ip = req.socket.remoteAddress
    // Explicit loopback reverse proxy only. Nginx overwrites this header.
    if (trustedProxy) {
      const supplied = req.headers['x-charts-client-ip']
      if (!['127.0.0.1','::ffff:127.0.0.1','::1'].includes(ip) || typeof supplied !== 'string' || !isIP(supplied)) return failure(res,403,'invalid_proxy')
      ip = supplied
    }
    if (!apiIpLimit(ip, 120, now())) return failure(res, 429, 'rate_limited', { Connection: 'close','Retry-After':apiIpLimit.retryAfter(now()) })
    if(route==='wallet-config')return respond(res,200,{chainIds:walletChainIds,legacyRegistration,googleEnabled:google.enabled,walletConnectProjectId:/^[a-f0-9]{32}$/i.test(walletConnectProjectId)?walletConnectProjectId:null})
    if(route==='google-start'||route==='google-callback'){
      res.setHeader('Referrer-Policy','no-referrer')
      if(!google.enabled)return failure(res,503,'google_unavailable')
      if(!authLimit('google-ip:'+ip,30,now()))return failure(res,429,'rate_limited')
      if(route==='google-start'){
        try{const attempt=google.begin(new URL(path,origin).searchParams.get('return'));res.writeHead(302,{'Location':attempt.url,'Set-Cookie':attempt.cookie});return res.end()}catch{return failure(res,429,'rate_limited')}
      }
      const clear=google.clearCookie()
      try{
        const identity=await google.finish(new URL(path,origin).searchParams,req.headers.cookie)
        const id=store.googleAccount(identity.subject,'google:'+hash(identity.subject),identity.email,randomBytes(16),randomBytes(64))
        const previous=sessionToken(req,cookieName);if(previous)store.endSession(hash(previous))
        const token=randomBytes(32).toString('base64url');store.startSession(hash(token),id,now(),sessionTTL,'google')
        res.writeHead(303,{'Location':identity.returnTo??'/','Set-Cookie':[clear,cookie(token,Math.ceil(sessionTTL/1000))]});return res.end()
      }catch{res.writeHead(303,{'Location':'/?google_login=failed','Set-Cookie':clear});return res.end()}
    }
    if(['wallet-challenge','wallet-verify','wallet-link-challenge','wallet-link-verify'].includes(route))return walletAuthenticate(req,res,route,ip)
    if (route === 'register' || route === 'login') return authenticate(req, res, route, ip)

    const token = sessionToken(req, cookieName)
    const account = token && store.session(hash(token), now())
    if(route==='hl-rate-limit'){const body=await readJSON(req,4096);if(!validHlRateLimit(body))return failure(res,400,'invalid_hl_rate_limit');store.hlRateLimits.record(body,account?.id??null,now());return respond(res,200,{ok:true})}
    if(route==='indicator-usage'){const body=await readJSON(req,16384);if(!validUsage(body))return failure(res,400,'invalid_indicator_usage');store.indicatorUsage.record(body,account?.id??null,now());return respond(res,200,{ok:true})}
    if(route==='acquisition'){
      if(!apiAccountLimit('acquisition-ip:'+ip,30,now()))return failure(res,429,'rate_limited',{'Retry-After':apiAccountLimit.retryAfter(now())});
      if(req.headers['x-charts-session']!==undefined&&(!account||req.headers['x-charts-session']!==bindingFor(token)))return failure(res,403,'session_changed');
      const body=await readJSON(req,2048);if(!store.acquisition.record(body,account?.id??null,now()))return failure(res,400,'invalid_acquisition');
      return respond(res,200,{ok:true})
    }
    if(route==='growth-event'){
      if(req.headers['x-charts-session']!==undefined&&(!account||req.headers['x-charts-session']!==bindingFor(token)))return failure(res,403,'session_changed');
      const b=await readJSON(req,4096),ctx=growthContext({visitor:b?.visitor,device:b?.device});
      const events=keys(b,['visitor','device','event'])?[b.event]:keys(b,['visitor','device','events'])?b.events:null;
      if(!ctx||!Array.isArray(events)||!events.length||events.length>32||events.some(event=>!browserEvents.has(event)))return failure(res,400,'invalid_growth_event');
      if(events.some(event=>accountEvents.has(event))&&(!account?.address||req.headers['x-charts-session']!==bindingFor(token)))return failure(res,403,'session_changed');
      const at=now();for(const event of new Set(events))store.growth.record(ctx,event,account?.id??null,at);
      return respond(res,200,{ok:true})
    }
    if (route === 'related-market') {
      if(!routeArg||!Object.hasOwn(RELATED_QUERIES,routeArg))return respond(res,200,{market:null})
      return respond(res,200,{market:await relatedMarkets.get(routeArg)})
    }
    if (route === 'trade-handoff') {
      let destination=routeArg&&MARKET_SLUG.test(routeArg)?'https://polyease.app/markets/'+routeArg+'?utm_source=charts&utm_content=chart_market':'https://polyease.app/?utm_source=charts'
      if (account && req.headers['sec-fetch-mode'] === 'navigate' && req.headers['sec-fetch-site'] === 'same-origin' && !/prefetch/i.test(req.headers['sec-purpose'] ?? req.headers.purpose ?? '')) {
        const handoff=store.recordHandoff(account.id,now(),randomBytes(32).toString('base64url'))
        if(growthSecret){const payload=`${handoff.nonce}.${handoff.first_at}`;const signature=createHmac('sha256',growthSecret).update(payload).digest('base64url');destination+=`#charts_handoff=${payload}.${signature}`}
      }
      res.writeHead(303, {'Location':destination,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});return res.end()
    }
    if (!account && route === 'session' && req.method === 'GET' && req.headers['x-charts-session-probe'] === '1') { res.writeHead(204, {'Cache-Control':'no-store'}); return res.end() }
    if (!account) return failure(res, 401, 'sign_in_required')
    if (!apiAccountLimit(account.id, 60, now())) return failure(res, 429, 'rate_limited',{'Retry-After':apiAccountLimit.retryAfter(now())})
    const binding = bindingFor(token)
    if (route === 'session') return respond(res,200,{username:account.address??(account.google_subject?(account.google_email??'Google'):account.username),...(account.address?{address:account.address,authType:account.auth_method==='google'?'google':'wallet',...(account.google_subject?{googleLinked:true}:{})}:account.google_subject?{authType:'google'}:{}),binding,notificationLocale:store.v3Alerts.telegram.locale(account.id)})
    // Bind an open page to its session, even if another tab changes the cookie.
    if (req.headers['x-charts-session'] !== binding) return failure(res, 403, 'session_changed')
    if(route==='migration-report'){
      const body=await readJSON(req,270*1024)
      if(!keys(body,['id','revision','failures'])||typeof body.id!=='string'||!/^[a-f0-9-]{36}$/.test(body.id)||!Number.isSafeInteger(body.revision)||body.revision<1||!validMigrationIssues(body.failures))return failure(res,400,'invalid_migration_report')
      if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
      try{return respond(res,200,store.finishMigrationReport(account.id,body))}catch(e){return failure(res,409,e.message)}
    }
    if(route==='migration'){
      if(req.method==='GET')return respond(res,200,{...store.migration(account.id),monitoringAvailable:v3Enabled,pineAlertsAvailable:realtimeAvailable,spotMonitoringAvailable:!(localCacheDatabase||marketFetcher)})
      const body=await readJSON(req,270*1024)
      if((!keys(body,['id','revision','workspace','alerts','enableAlerts'])&&!keys(body,['id','revision','workspace','alerts','enableAlerts','report'])&&!keys(body,['id','revision','workspace','alerts','enableAlerts','scanners'])&&!keys(body,['id','revision','workspace','alerts','enableAlerts','report','scanners']))||typeof body.id!=='string'||!/^[a-f0-9-]{36}$/.test(body.id)||!Number.isSafeInteger(body.revision)||body.revision<0||body.revision===Number.MAX_SAFE_INTEGER||typeof body.enableAlerts!=='boolean'||!Array.isArray(body.alerts)||body.alerts.length>20||body.scanners!==undefined&&(!Array.isArray(body.scanners)||body.scanners.length>30))return failure(res,400,'invalid_migration')
      try{
        workspaceJSON(body.workspace)
        if(Object.hasOwn(body,'report')&&!validMigrationPlan(body.report))return failure(res,400,'invalid_migration_report')
        // Only explicit, validated migration alert drafts are allowed; never accept trade actions.
        const validMarkets=(coins,max)=>Array.isArray(coins)&&coins.length>0&&coins.length<=max&&new Set(coins).size===coins.length&&coins.every(c=>typeof c==='string'&&!binanceMarket(c)&&(isSpotMarket(c)||/^[A-Za-z0-9._:-]{1,30}$/.test(c))&&body.workspace.watch.includes(c))
        for(const a of body.alerts)if((!keys(a,['coin','expression','policy'])&&!keys(a,['coins','expression','policy']))||!validMarkets(a.coins??[a.coin],4)||!a.policy||a.policy.mode!=='once-per-bar'||a.policy.expiresAt!==null)throw Error('invalid_migration_alert')
        for(const a of body.scanners??[]){
          if(!keys(a,['name','coins','expression'])||!validMarkets(a.coins,16))throw Error('invalid_migration_scanner')
          validateExpression(a.expression,{localContext:false})
          if(a.coins.some(isSpotMarket)&&requiresPerpetual(a.expression))throw Error('derivatives_not_applicable_to_spot')
        }

        if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
        for(const a of body.alerts)if(isPineAlert(a.expression))a.expression=await checkPineImport(a.expression,a.coins??[a.coin])
        if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
        const result=store.replaceMigration(account.id,body,now(),{monitoringAvailable:v3Enabled,spotUnavailable:!!(localCacheDatabase||marketFetcher),isSpotMarket})
        if(Object.hasOwn(result,'currentRevision'))return respond(res,409,{error:'revision_conflict',...result})
        return respond(res,200,result)
      }catch(e){return failure(res,e.message==='workspace_too_large'?413:409,e.message)}
    }
    if (route === 'logout') {
      store.endSession(hash(token))
      return respond(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) })
    }
    if(route==='wallet-follows'){
      const tg=store.v3Alerts.telegram
      if(req.method==='GET')return respond(res,200,{wallets:tg.walletFollows(account.id),telegram:tg.status(account.id,now())})
      const body=await readJSON(req,1024)
      if(!body||!['address','follow','weekly'].every(k=>Object.hasOwn(body,k))||Object.keys(body).some(k=>!['address','follow','weekly','openings','site'].includes(k))||(['openings','site'].some(k=>Object.hasOwn(body,k)&&typeof body[k]!=='boolean'))||!/^0x[0-9a-f]{40}$/.test(body.address??'')||typeof body.follow!=='boolean'||typeof body.weekly!=='boolean')return failure(res,400,'invalid_wallet_follow')
      const universe=await readWalletSnapshot()
      if(body.follow&&!universe.wallets.some(w=>w.address===body.address))return failure(res,400,'unknown_research_wallet')
      if((body.weekly||body.openings)&&!v3BridgeAvailable)return failure(res,409,'notification_bridge_disabled')
      if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
      try{tg.setWalletFollow(account.id,body.address,body.follow,body.weekly,now(),body.openings,body.site);return respond(res,200,{wallets:tg.walletFollows(account.id),telegram:tg.status(account.id,now())})}catch(e){return failure(res,409,e.message)}
    }
    if(route==='follow-orders'){
      if(req.method==='GET')return respond(res,200,{leaders:store.followOrders.summary(account.id)})
      const body=await readJSON(req,1024)
      if(!keys(body,['leader','wallet','coin','side','kind','protect'])||!validFollowOrder(body)||!account.address)return failure(res,400,'invalid_follow_order')
      try{
       if(!(await readWalletSnapshot()).wallets.some(w=>w.address===body.leader))return failure(res,400,'unknown_research_wallet')
       if(!await verifyFollowAccount(account.address.toLowerCase(),body.wallet,followInfo('follow-verify')))return failure(res,403,'wallet_not_owned')
       if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
       return respond(res,200,store.followOrders.register(account.id,body,now()))
      }catch(e){return failure(res,409,e.message)}
    }
    if(route==='wallet-notifications'){
      const n=store.followNotifications
      if(req.method==='POST'){const body=await readJSON(req,256);if(!keys(body,['action'])||body.action!=='read')return failure(res,400,'invalid_action');n.read(account.id,now())}
      return respond(res,200,{events:n.list(account.id),unread:n.unread(account.id)})
    }
    if(route==='wallet-push'){
      const push=await pushPromise
      if(req.method==='GET')return respond(res,200,{publicKey:push?.publicKey??null})
      const body=await readJSON(req,4096)
      try{if(body?.action==='unsubscribe'&&keys(body,['action','endpoint']))store.followNotifications.unsubscribe(account.id,body.endpoint)
      else if(body?.action==='subscribe'&&keys(body,['action','subscription'])&&push)store.followNotifications.subscribe(account.id,body.subscription,now())
      else return failure(res,400,'invalid_push_action')
      return respond(res,200,{ok:true})}catch(e){return failure(res,400,e.message)}
    }
    if(route==='telegram'){
      const tg=store.v3Alerts.telegram;
      if(req.method==='GET')return respond(res,200,{...tg.status(account.id,now()),canReuse:!!account.address})
      const body=await readJSON(req,1024)
      if(!keys(body,['action'])&&!keys(body,['action','locale']))return failure(res,400,'invalid_action')
      if(Object.hasOwn(body,'locale')&&!isLocale(body.locale)||body.action==='locale'&&!Object.hasOwn(body,'locale'))return failure(res,400,'invalid_locale')
      if(!v3BridgeAvailable&&!['unlink','locale'].includes(body.action))return failure(res,409,'notification_bridge_disabled')
      if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
      try{
       if(!authLimit('telegram:'+account.id,20,now()))return failure(res,429,'rate_limited',{'Retry-After':authLimit.retryAfter(now())})
       if(!['locale','link','unlink','test','reuse','confirm-reuse'].includes(body.action))return failure(res,400,'invalid_action')
       if(Object.hasOwn(body,'locale'))tg.setLocale(account.id,body.locale)
       if(body.action==='locale')return respond(res,200,{...tg.status(account.id,now()),canReuse:!!account.address})
       if(body.action==='link')return respond(res,200,tg.start(account.id,now()))
       if(body.action==='unlink')tg.unlink(account.id)
       else if(body.action==='test')tg.test(account.id,now())
       else if(body.action==='reuse')tg.requestReuse(account.id,account.address,now())
       else if(body.action==='confirm-reuse')tg.confirmReuse(account.id,now())
       else return failure(res,400,'invalid_action')
       return respond(res,200,{...tg.status(account.id,now()),canReuse:!!account.address})
      }catch(e){return failure(res,409,e.message)}
    }
    if (route.startsWith('v3-')) {
      if(req.method==='GET')return respond(res,200,route==='v3-lists'?{lists:store.v3Alerts.lists(account.id)}:{...store.v3Alerts.list(account.id),monitoringAvailable:v3Enabled,realtimeAvailable,pineAlertsAvailable:realtimeAvailable,externalAvailable:v3BridgeAvailable,walletLinked:!!account.address,telegram:store.v3Alerts.telegram.status(account.id,now())})
      const body=await readJSON(req,['v3-rules','v3-revise','v3-pine-check'].includes(route)?270*1024:32768)
      if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
      try{
        if(route==='v3-lists'){const saved=store.v3Alerts.saveList(account.id,body,now());return saved?respond(res,200,saved):failure(res,409,'revision_conflict')}
        if(route==='v3-list-delete'){const deleted=store.v3Alerts.deleteList(account.id,body.id,body.revision);return deleted?respond(res,200,{deleted:true}):failure(res,409,'revision_conflict')}
        if(route==='v3-pine-check')return respond(res,200,{expression:await checkPineImport(body.expression,body.coins)})
        if(route==='v3-rules'){
          if(isPineAlert(body.rule?.expression)){
            if(body.rule.evaluationMode!=='confirmed')throw Error('confirmed_pine_only')
            body.rule.expression=await checkPineImport(body.rule.expression,body.coins)
            if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
          }
          return respond(res,201,store.v3Alerts.add(account.id,body,now()))
        }
        if(route==='v3-external'){
          if(body.enabled&&!v3BridgeAvailable)return failure(res,409,'notification_bridge_disabled')
          if(typeof body.enabled!=='boolean')return failure(res,400,'invalid_consent');
          return respond(res,200,{updated:store.v3Alerts.telegram.consent(account.id,body.id,body.enabled)})
        }
        if(route==='v3-enable'){
          if(body.enabled&&!v3Enabled)return failure(res,409,'crypto_monitoring_disabled')
          if(body.enabled&&(localCacheDatabase||marketFetcher)&&store.v3Alerts.list(account.id).rules.find(r=>r.id===body.id)?.coins.some(isSpotMarket))return failure(res,409,'spot_monitoring_source_unavailable')
          return respond(res,200,{updated:store.v3Alerts.setEnabled(account.id,body.id,body.enabled,now())})
        }
        if(route==='v3-revise'){
          if(isPineAlert(body.expression)){
            const current=store.v3Alerts.list(account.id).rules.find(r=>r.id===body.id&&r.revision===body.revision)
            if(!current)return failure(res,409,'revision_conflict')
            if(current.spec.evaluationMode!=='confirmed')throw Error('confirmed_pine_only')
            body.expression=await checkPineImport(body.expression,current.coins)
            if(!store.session(hash(token),now()))return failure(res,401,'sign_in_required')
          }
          const revised=store.v3Alerts.revise(account.id,body.id,body.revision,body.expression,body.policy,body.view)
          return revised?respond(res,200,revised):failure(res,409,'revision_conflict')
        }
        if(route==='v3-note'){
          const note=store.v3Alerts.note(account.id,body.id,body.revision,body.note,now())
          return note?respond(res,200,note):failure(res,409,'note_conflict_or_not_found')
        }
        const event=store.v3Alerts.event(account.id,body.id)
        return event?respond(res,200,event):failure(res,404,'not_found')
      }catch(e){return failure(res,400,e.message)}
    }
    if (route === 'reference-alerts' || route === 'reference-cancel') {
      if (!referenceEnabled) return failure(res,409,'reference_alerts_disabled')
      if (req.method==='GET') return respond(res,200,store.referenceAlerts.list(account.id))
      const body=await readJSON(req,2048)
      if (!store.session(hash(token), now())) return failure(res,401,'sign_in_required')
      if (route==='reference-cancel') {
        if (!keys(body,['id']) || typeof body.id!=='string') return failure(res,400,'invalid_reference_rule')
        return respond(res,200,{canceled:store.referenceAlerts.cancel(account.id,body.id)})
      }
      try {return respond(res,201,store.referenceAlerts.add(account.id,body,now()))}
      catch(e){return failure(res,400,e.message)}
    }
    if (req.method === 'GET') return respond(res, 200, store.workspace(account.id))

    const body = await readJSON(req, workspaceLimit + 1024)
    if (!keys(body, ['revision', 'workspace']) || !Number.isSafeInteger(body.revision) || body.revision < 0 ||
        body.revision === Number.MAX_SAFE_INTEGER) return failure(res, 400, 'invalid_revision')
    let json
    try {
      json = workspaceJSON(body.workspace)
    } catch (error) {
      return failure(res, error.message === 'workspace_too_large' ? 413 : 400, error.message)
    }
    if (!store.session(hash(token), now())) return failure(res, 401, 'sign_in_required')
    const result = store.save(account.id, body.revision, json)
    if (Object.hasOwn(result, 'currentRevision')) return respond(res, 409, { error: 'revision_conflict', ...result })
    respond(res, 200, result)
  }

  const listener = (req, res) =>
    handle(req, res).catch(error => {
      if (res.destroyed) return
      if (error.status) return failure(res, error.status, error.code, { Connection: 'close' })
      console.error('Account service request failed:', error)
      failure(res, 500, 'server_error', { Connection: 'close' })
    })
  return { listener, v3Alerts:store.v3Alerts, close: () => {openingClosed=true;clearInterval(openingTimer);clearInterval(digestTimer);clearInterval(pushTimer);clearInterval(followOrderTimer);poller?.close();v3Poller?.close();store.close()} }
}

export async function startAccounts({
  port = 8789, database = 'charts-accounts.sqlite', tls, publicOrigin, production = process.env.NODE_ENV === 'production', walletChainIds = [137], walletConnectProjectId=process.env.CHARTS_WALLETCONNECT_PROJECT_ID??(publicOrigin==='https://chats.polyease.app'&&process.env.CHARTS_WALLETCONNECT_ENABLED!=='0'?polyEaseWalletConnectProjectId:''),
} = {}) {
  if (publicOrigin && (!production || tls || new URL(publicOrigin).origin !== publicOrigin || !publicOrigin.startsWith('https://'))) throw new Error('Reverse proxy requires explicit production HTTPS origin.')
  if (production && !tls && !publicOrigin) throw new Error('Production account service requires HTTPS.')
  const options = { maxHeaderSize: 8192, requestTimeout: 15_000, headersTimeout: 10_000 }
  const server = tls ? httpsServer({ ...tls, ...options }) : httpServer(options)
  server.setTimeout(15_000, socket => socket.destroy())
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, bind, resolve)
  })
  const origin = publicOrigin || new URL(`${tls ? 'https' : 'http'}://${bind}:${server.address().port}`).origin
  try {
    const secret=process.env.CHARTS_V3_NOTIFICATION_BRIDGE_SECRET
    const { listener, close, v3Alerts } = createAccountsHandler({ origin, database, trustedProxy: Boolean(publicOrigin), legacyRegistration:!production, walletChainIds,walletConnectProjectId,growthSecret:process.env.CHARTS_GROWTH_SECRET,googleConfig:{clientId:process.env.CHARTS_GOOGLE_CLIENT_ID,clientSecret:process.env.CHARTS_GOOGLE_CLIENT_SECRET}, v3BridgeAvailable:!!secret, localCacheDatabase:process.env.CHARTS_V3_LOCAL_CACHE_DB||null, v3Enabled:process.env.CHARTS_V3_CRYPTO_MONITORING_ENABLED==='1', referenceEnabled: process.env.CHARTS_REFERENCE_ALERTS_ENABLED==='1' })
    server.on('request', listener)
    let bridge
    try{if(secret)bridge=await startNotificationBridge(v3Alerts,{secret,port:Number(process.env.CHARTS_V3_NOTIFICATION_BRIDGE_PORT||8798)})}catch(e){close();throw e}
    server.once('close',()=>{if(bridge)bridge.close(close);else close()})
  } catch (error) {
    server.close()
    throw error
  }
  return { server, origin }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { CHARTS_ACCOUNTS_PORT, CHARTS_ACCOUNTS_DB, CHARTS_ACCOUNTS_TLS_CERT, CHARTS_ACCOUNTS_TLS_KEY, CHARTS_ACCOUNTS_PUBLIC_ORIGIN } = process.env
  if (Boolean(CHARTS_ACCOUNTS_TLS_CERT) !== Boolean(CHARTS_ACCOUNTS_TLS_KEY)) {
    throw new Error('Configure both CHARTS_ACCOUNTS_TLS_CERT and CHARTS_ACCOUNTS_TLS_KEY.')
  }
  const tls = CHARTS_ACCOUNTS_TLS_CERT ? {
    cert: await readFile(CHARTS_ACCOUNTS_TLS_CERT), key: await readFile(CHARTS_ACCOUNTS_TLS_KEY),
  } : undefined
  const { origin } = await startAccounts({
    port: CHARTS_ACCOUNTS_PORT === undefined ? undefined : Number(CHARTS_ACCOUNTS_PORT),
    database: CHARTS_ACCOUNTS_DB, tls, publicOrigin: CHARTS_ACCOUNTS_PUBLIC_ORIGIN,
  })
  console.log(`Charts account service listening at ${origin}`)
}
