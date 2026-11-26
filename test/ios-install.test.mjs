import test from 'node:test'
import assert from 'node:assert/strict'
import {LOCALES} from '../public/i18n/locales.mjs'
import {readFile} from 'node:fs/promises'
import {isIOSDevice,isStandalone,installBrowserKind} from '../public/ios-install.mjs'
test('only iOS devices receive the guidance, including iPad desktop UA',()=>{
 assert.equal(isIOSDevice({userAgent:'iPhone'}),true)
 assert.equal(isIOSDevice({userAgent:'iPad'}),true)
 assert.equal(isIOSDevice({userAgent:'Mozilla Macintosh',platform:'MacIntel',maxTouchPoints:5}),true)
 assert.equal(isIOSDevice({userAgent:'Mozilla Macintosh',platform:'MacIntel',maxTouchPoints:0}),false)
 assert.equal(isIOSDevice({userAgent:'Android'}),false)
 assert.equal(isStandalone({standalone:true},{matches:false}),true)
 assert.equal(isStandalone({},{matches:true}),true)
 assert.equal(isStandalone({standalone:false},{matches:false}),false)
 assert.equal(installBrowserKind('iPhone Safari/604.1'),'safari')
 assert.equal(installBrowserKind('iPhone CriOS/123 Safari/604.1'),'other')
 assert.equal(installBrowserKind('iPhone MicroMessenger Safari/604.1'),'embedded')
})
test('localized manifests keep one app identity, correct icon and standalone launch',async()=>{
 for(const lang of LOCALES){
  const name=lang==='zh-Hans'?'Charts 图表':lang==='zh-Hant'?'Charts 圖表':'Charts';
  const m=JSON.parse(await readFile(new URL('../public/manifest-'+lang+'.json',import.meta.url),'utf8'))
  assert.equal(m.id,'/');assert.equal(m.name,name);assert.equal(m.short_name,name);assert.equal(m.lang,lang)
  assert.equal(m.start_url,'/?app-lang='+lang);assert.equal(m.scope,'/');assert.equal(m.display,'standalone')
  for(const i of m.icons){const png=await readFile(new URL('../public'+i.src.split('?')[0],import.meta.url));const [w,h]=i.sizes.split('x').map(Number);assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h)}
 }
})
