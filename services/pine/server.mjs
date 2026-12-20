// SPDX-License-Identifier: AGPL-3.0-only
// Combined with PineTS (AGPL-3.0-only) in the local Pine runner; excluded from MITNC-1.0. See LICENSING.md.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const root = new URL('../../', import.meta.url)
export const workerPolicy = "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'; worker-src 'none'"
const pagePolicy = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"

export async function pineWorkerAsset(){
 const read=path=>readFile(new URL(path,root),'utf8')
 const [bundle,worker,manifest]=await Promise.all([read('node_modules/pinets/dist/pinets.min.browser.js'),read('public/pine/worker.mjs'),read('node_modules/pinets/package.json')])
 if(JSON.parse(manifest).version!=='0.13.1')throw Error('Expected PineTS 0.13.1. Run npm ci.')
 return {body:bundle.replace(/\/\/# sourceMappingURL=.*$/m,'')+'\n'+worker,type:'application/javascript',policy:workerPolicy}
}

export async function createPineServer() {
  const read = path => readFile(new URL(path, root), 'utf8')
  const browserBundle = 'node_modules/pinets/dist/pinets.min.browser.js'
  const assets = [
    ['/', 'public/pine/index.html', 'text/html'],
    ['/pine/', 'public/pine/index.html', 'text/html'],
    ['/pine/index.html', 'public/pine/index.html', 'text/html'],
    ['/pine/app.mjs', 'public/pine/app.mjs', 'application/javascript'],
    ['/pine/client.mjs', 'public/pine/client.mjs', 'application/javascript'],
    ['/pine/verification.mjs', 'public/pine/verification.mjs', 'application/javascript'],
    ['/pine/style.css', 'public/pine/style.css', 'text/css'],
    ['/pine/fixture.json', 'public/pine/fixture.json', 'application/json'],
    ['/i18n/runtime.mjs', 'public/i18n/runtime.mjs', 'application/javascript'],
    ['/i18n/catalog.mjs', 'public/i18n/catalog.mjs', 'application/javascript'],
    ['/indicators.mjs', 'public/indicators.mjs', 'application/javascript'],
    ['/indicator-extension.mjs', 'public/indicator-extension.mjs', 'application/javascript'],
    ['/indicator-math.mjs', 'public/indicator-math.mjs', 'application/javascript'],
    ['/vendor/QuanTAlib-LICENSE', 'public/vendor/QuanTAlib-LICENSE', 'text/plain'],
    ['/vendor/pandas-ta-classic-LICENSE', 'public/vendor/pandas-ta-classic-LICENSE', 'text/plain'],
    ['/vendor/ixjb94-indicators.mjs', 'public/vendor/ixjb94-indicators.mjs', 'application/javascript'],
    ['/vendor/ta-lib-6435b2ad.mjs', 'public/vendor/ta-lib-6435b2ad.mjs', 'application/javascript'],
    ['/pine/PineTS-LICENSE', 'node_modules/pinets/LICENSE', 'text/plain'],
    ['/pine/PineTS.min.browser.js.map', browserBundle + '.map', 'application/json'],
  ]
  const files = new Map(await Promise.all(assets.map(async ([route, path, type]) =>
    [route, { body: await read(path), type, policy: pagePolicy }])))
  files.set('/pine/runner.js', await pineWorkerAsset())


  return createServer((req, res) => {
    const host = `127.0.0.1:${req.socket.localPort}`
    const file = req.headers.host === host && req.method === 'GET' && files.get(req.url)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('Cache-Control', 'no-store')
    if (!file) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, {
      'Content-Type': `${file.type}; charset=utf-8`,
      'Content-Security-Policy': file.policy,
    }).end(file.body)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await createPineServer()
  server.listen(8799, '127.0.0.1', () => console.log('Pine migration runner at http://127.0.0.1:8799/pine/'))
}
