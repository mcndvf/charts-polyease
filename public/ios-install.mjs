import {baseLocale,translateEnglish} from './i18n/runtime.mjs'
// A website cannot invoke the native iOS Add to Home Screen sheet.
// Show the actual steps, and hide prompts in an installed standalone instance.
export function isIOSDevice(nav){
 return /iPhone|iPad|iPod/i.test(nav.userAgent??'')||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1)
}
export function isStandalone(nav,media){return nav.standalone===true||media.matches}
export function installBrowserKind(ua){
 if(/MicroMessenger|FBAN|FBAV|Instagram|Line\/|Telegram|TikTok|Bytedance|Twitter|\bWebView\b/i.test(ua))return 'embedded'
 if(/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua))return 'other'
 return /Safari\//i.test(ua)?'safari':'embedded'
}
const copy={
 'zh-Hans':['Charts 图表','添加到主屏幕','像 App 一样打开，无需输入网址','安装到主屏幕','添加后，直接点击主屏幕图标进入 Charts。','点击浏览器的分享按钮','如果没有显示，先点浏览器的「…」菜单。','选择「添加到主屏幕」','找不到时，向下滚动或展开更多选项。','点击「添加」','如显示「作为网页 App 打开」，保持开启。','知道了，去添加','无需 App Store 下载，仍需联网查看实时行情。','请先通过当前浏览器菜单选择「在 Safari 中打开」，然后按下方步骤操作。','如果当前浏览器没有添加选项，请在 Safari 中打开后操作。','复制网址','网址已复制，请在 Safari 地址栏粘贴打开。','无法自动复制，请手动复制地址栏的网址。','关闭'],
 'zh-Hant':['Charts 圖表','加入主畫面','像 App 一樣開啟，無須輸入網址','安裝到主畫面','加入後，直接點擊主畫面圖示進入 Charts。','點擊瀏覽器的分享按鈕','如果沒有顯示，先點瀏覽器的「…」選單。','選擇「加入主畫面」','找不到時，向下捲動或展開更多選項。','點擊「加入」','如顯示「以網頁 App 開啟」，請保持開啟。','知道了，去加入','無須 App Store 下載，仍需連線查看即時行情。','請先透過目前瀏覽器選單選擇「在 Safari 中開啟」，然後依下方步驟操作。','如果目前瀏覽器沒有加入選項，請在 Safari 中開啟後操作。','複製網址','網址已複製，請在 Safari 網址列貼上開啟。','無法自動複製，請手動複製網址列的網址。','關閉'],
 en:['Charts','Add to Home Screen','Open like an app, without typing a URL','Install Charts','Tap the icon on your Home Screen to open Charts.','Tap the browser’s Share button','If it is not visible, open the browser’s … menu first.','Choose Add to Home Screen','Scroll down or expand more options if needed.','Tap Add','Keep Open as Web App enabled if shown.','Got it, add to Home Screen','No App Store download. Internet is still required for live charts.','First open this page in Safari from the browser menu, then follow the steps below.','If your browser has no Add to Home Screen option, open this page in Safari.','Copy website address','Address copied. Paste it into Safari to open.','Could not copy automatically. Copy the address from your browser.','Close']
}
export function mountIOSInstall(language){
 const $=id=>document.getElementById(id),media=matchMedia('(display-mode: standalone)'),d=$('ios-install-dialog'),entries=[$('ios-install-welcome'),$('ios-install-menu')];
 const c=(copy[language]??copy.en.map(v=>translateEnglish(v,language))),kind=installBrowserKind(navigator.userAgent);
 for(const [id,i] of [['name',0],['welcome-label',1],['menu-label',1],['benefit',2],['title',3],['intro',4],['step1',5],['step1-note',6],['step2',7],['step2-note',8],['step3',9],['step3-note',10],['done',11],['footer',12],['copy',15]])$('ios-install-'+id).textContent=c[i];
 $('ios-install-close').setAttribute('aria-label',c[18]);
 const tip=$('ios-install-browser-tip');tip.hidden=kind==='safari';tip.textContent=kind==='embedded'?c[13]:c[14];$('ios-install-copy').hidden=kind==='safari';
 const update=()=>{const visible=isIOSDevice(navigator)&&!isStandalone(navigator,media);for(const el of entries)el.hidden=!visible;if(!visible&&d.open)d.close()};
 for(const el of entries)el.addEventListener('click',()=>{if(!el.hidden&&!d.open){if(el.id==='ios-install-menu')$('mobile-tools-close').click();$('ios-install-copy-status').hidden=true;d.showModal()}});
 d.addEventListener('close',()=>{if(!$('chart-welcome').hidden&&!entries[0].hidden)entries[0].focus();else if(!entries[1].hidden)$('mobile-more').focus()});
 $('ios-install-close').onclick=$('ios-install-done').onclick=()=>d.close();
 $('ios-install-copy').onclick=async()=>{const status=$('ios-install-copy-status');try{await navigator.clipboard.writeText(location.origin+'/?app-lang='+encodeURIComponent(language));status.textContent=c[16]}catch{status.textContent=c[17]}status.hidden=false};
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
 media.addEventListener?.('change',update);addEventListener('pageshow',update);update()
}
