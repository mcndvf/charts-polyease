// Shared dismissal contract; business submissions remain owned by each feature.
const stack=[],policies=new WeakMap()
export function topModal(){return stack.findLast(d=>d.open)??null}
export function dismissModal(dialog){return policies.get(dialog)?.dismiss()??false}
export function installModalPolicy(dialog,{outside=true,escape=true,onCancel=()=>dialog.close('cancel'),canCancel=()=>true}={}){
 policies.get(dialog)?.cleanup()
 const previous=document.activeElement
 dialog.classList?.add('charts-modal')
 let down=null,ready=false,pending=false
 const top=()=>topModal()===dialog
 const allowed=()=>top()&&!pending&&!dialog.hasAttribute('data-modal-busy')&&canCancel()
 const dismiss=()=>{if(!allowed())return false;pending=true
  try{const result=onCancel();if(result&&typeof result.then==='function')Promise.resolve(result).catch(error=>{console.error('Modal cancellation failed',error)}).finally(()=>{pending=false});else pending=false}catch(e){pending=false;throw e}return true}
 const outsideTarget=e=>e.target===dialog&&!inside(dialog,e)
 const pointerDown=e=>{ready=false;down=top()&&outside&&outsideTarget(e)&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null}
 const pointerUp=e=>{ready=!!(down&&top()&&outside&&outsideTarget(e)&&e.pointerId===down.id&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=12);down=null}
 const pointerCancel=()=>{down=null;ready=false}
 const click=e=>{if(!ready)return;ready=false;if(top()&&outside&&outsideTarget(e)){e.preventDefault();e.stopImmediatePropagation();dismiss()}}
 const cancel=e=>{if(!top())return;e.preventDefault();if(escape)dismiss()}
 const keydown=e=>{if(e.key!=='Escape'||e.isComposing||!top())return;e.preventDefault();e.stopImmediatePropagation();if(escape)dismiss()}
 const close=()=>{if(dialog.open)return;cleanup();queueMicrotask(()=>{const active=document.activeElement,remaining=topModal();if(previous?.isConnected&&(!remaining||remaining.contains(previous))&&(!active||active===document.body||!active.isConnected||dialog.contains(active)))previous.focus({preventScroll:true})})}
 const handlers=[['pointerdown',pointerDown],['pointerup',pointerUp],['pointercancel',pointerCancel],['click',click],['cancel',cancel],['keydown',keydown,true],['close',close]]
 const cleanup=()=>{for(const [type,fn,capture] of handlers)dialog.removeEventListener(type,fn,capture);const i=stack.lastIndexOf(dialog);if(i>=0)stack.splice(i,1);policies.delete(dialog)}
 stack.push(dialog);policies.set(dialog,{dismiss,cleanup});for(const [type,fn,capture] of handlers)dialog.addEventListener(type,fn,capture)
 return dismiss
}
function inside(dialog,e){const r=dialog.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}
export function configureDialogActions(dialog,confirm,cancel,{onConfirm,labelConfirm='Confirm',labelClose='Close'}={}){
 const readOnly=typeof onConfirm!=='function'
 dialog.dataset.modalAction=readOnly?'close':'confirm';cancel.hidden=readOnly;confirm.type=readOnly?'button':'submit';confirm.textContent=readOnly?labelClose:labelConfirm;confirm.onclick=readOnly?()=>dismissModal(dialog):null;confirm.disabled=false
 return readOnly
}
export function modalCloseButton(dialog,label='Close',cancel=()=>dismissModal(dialog)){const b=document.createElement('button');b.type='button';b.className='modal-close';b.setAttribute('aria-label',label);b.title=label;b.textContent='×';b.addEventListener('click',cancel);return b}
export function modalHeading(dialog,heading,label){const bar=document.createElement('div');bar.className='modal-head';if(heading.parentNode)heading.replaceWith(bar);bar.append(heading,modalCloseButton(dialog,label));return bar}
export function askModal(message,{title='Confirm',confirm='Confirm',cancel='Cancel',close=cancel,outside=true,notice=false}={}){return new Promise(resolve=>{const d=document.createElement('dialog');d.className='hub-ask modal-question';d.setAttribute('aria-label',title);const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=message;const actions=document.createElement('div');actions.className='modal-actions';const no=document.createElement('button');no.type='button';no.textContent=cancel;no.autofocus=true;no.onclick=()=>dismissModal(d);const yes=document.createElement('button');yes.type='button';yes.className='primary';yes.textContent=confirm;yes.onclick=()=>d.close('default');if(notice){yes.autofocus=true;actions.append(yes)}else actions.append(no,yes);d.append(modalHeading(d,h,close),p,actions);document.body.append(d);installModalPolicy(d,{outside});d.addEventListener('close',()=>{resolve(d.returnValue==='default');d.remove()},{once:true});d.showModal()})}
