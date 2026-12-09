// Shared semantic SVG symbols. The label and click handler remain owned by the feature.
export const actionPaths=Object.freeze({
 deposit:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 withdraw:'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5',
 share:'M12 15V3m-5 5 5-5 5 5 M5 12v9h14v-9',
 copy:'M8 8h12v12H8z M16 8V4H4v12h4',
 check:'M5 12l4 4L19 6',
 chevron:'M9 6l6 6-6 6',
 shield:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6',
 logout:'M10 4H4v16h6 M14 8l4 4-4 4 M8 12h12',
 wallet:'M3 6h17v15H3z M3 6V4h15 M16 12h5v5h-5z M18 14.5h.01',
 account:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
 trade:'M3 7h17m-4-4 4 4-4 4 M21 17H4m4-4-4 4 4 4',
 eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
 eyeOff:'M3 3l18 18 M10 5h2c6 0 10 7 10 7a17 17 0 0 1-3 4 M6 6a17 17 0 0 0-4 6s4 7 10 7c2 0 4-.8 5-1.5',
 layout:'M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z',
 search:'M15.5 15.5 21 21 M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0',
 drawing:'M4 20l1-5L16 4l4 4L9 19z M14 6l4 4',
 chart:'M6 3v4m0 7v7m-2-14h4v7H4z M12 2v9m0 6v5m-2-11h4v6h-4z M18 3v5m0 7v6m-2-13h4v7h-4z',
 indicator:'M3 18l5-7 4 4 7-10 M16 5h3v3',
 settings:'M12 8v8 M8 12h8 M4 6h5m6 0h5M4 18h5m6 0h5 M9 4v4m6 8v4',
 collapse:'M5 12h14',
 expand:'M5 12h14M12 5v14',
 restore:'M3 8h13v13H3z M8 3h13v13',
 fullscreen:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
 focus:'M4 4h16v16H4z M8 8h8v8H8z',
 more:'M5 12h.01 M12 12h.01 M19 12h.01',
 alert:'M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9 M10 21h4',
 watch:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',
 add:'M12 5v14M5 12h14',
 save:'M5 3h12l4 4v14H3V3z M7 3v6h10V3 M7 21v-7h10v7',
 undo:'M9 4 4 9l5 5 M4 9h10a6 6 0 0 1 0 12',
 redo:'m15 4 5 5-5 5 M20 9H10a6 6 0 0 0 0 12',
 latest:'M4 5l7 7-7 7 M13 5l7 7-7 7'
})
export function actionIcon(name){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');svg.setAttribute('class','ui-action-icon');svg.setAttribute('data-ui-icon',name);svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','18');svg.setAttribute('height','18');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width',name==='more'?'3':'1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');p.setAttribute('d',actionPaths[name]??actionPaths.more);svg.append(p);return svg}
export function setActionIcon(button,name,label){if(!button)return;const icon=actionIcon(name);if(label===undefined){button.replaceChildren(icon);return}const span=document.createElement('span');span.className='ui-action-label';span.textContent=label;button.replaceChildren(icon,span)}
// Preserve the caller's disabled state, event handler and destination.
export function setShareControl(control,label,{compact=false,description=label}={}){
 if(!control)return control
 control.classList.add('share-trigger')
 control.classList.toggle('share-trigger-compact',compact)
 control.title=description
 control.setAttribute('aria-label',description)
 setActionIcon(control,'share',compact?undefined:label)
 return control
}
export const actionForControl=Object.freeze({'symbol-search':'search','quick-search':'search','chart-visual-picker':'chart','mobile-chart-picker':'chart','chart-settings':'settings','settings':'settings','indicator-catalog':'indicator','mobile-indicator-picker':'indicator','layout-designer':'layout','mobile-layout-entry':'layout','focus-restore':'layout','mobile-multi-back':'layout','drawing-picker':'drawing','mobile-draw':'drawing','mobile-drawing-picker':'drawing','chart-fullscreen':'fullscreen','mobile-landscape-expand':'fullscreen','mobile-more':'more','mobile-multi-tools':'more','mobile-landscape-more':'more','desktop-alerts':'alert','mobile-alerts':'alert','mobile-watch':'watch','mobile-wallet-research':'wallet','compare-market':'add','save':'save','undo-draw':'undo','redo-draw':'redo','resetView':'latest','latest-all':'latest'})
export function mountActionIcons(){
 const $=id=>document.getElementById(id)
 for(const id of ['chart-visual-picker','mobile-draw','mobile-landscape-expand','mobile-landscape-more','mobile-multi-tools','mobile-multi-back','compare-market','undo-draw','redo-draw','resetView'])setActionIcon($(id),actionForControl[id])
 for(const id of ['layout-designer','focus-restore','chart-settings','settings','indicator-catalog','mobile-chart-picker','mobile-drawing-picker','mobile-indicator-picker','chart-fullscreen','save','latest-all']){const b=$(id);if(b)setActionIcon(b,actionForControl[id],b.textContent.trim())}
 for(const id of ['quick-search','mobile-chart-nav','mobile-watch','mobile-wallet-research','mobile-alerts','mobile-more']){const b=$(id),old=b?.querySelector('span[aria-hidden=true]');if(old)old.replaceWith(actionIcon(actionForControl[id]??'chart'))}
 const alerts=$('desktop-alerts');if(alerts)setActionIcon(alerts,'alert',alerts.querySelector('span')?.textContent??alerts.textContent.trim())
 const draw=$('drawing-picker');if(draw){const small=draw.querySelector('small');draw.replaceChildren(actionIcon('drawing'));if(small)draw.append(small)}
 const nav=$('mobile-workspace-nav')?.querySelector('summary span[aria-hidden=true]');if(nav)nav.replaceWith(actionIcon('layout'))
 const settings=document.querySelector('[data-mobile-destination=settings]');if(settings)setActionIcon(settings,'settings',settings.textContent.trim())
}
