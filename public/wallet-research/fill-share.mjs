import {buildHistoricalFillLink} from '../deeplink.mjs'
import {setShareControl} from '../ui-action-icons.mjs?v=share-ui-20261209'
import {translate} from '../i18n/runtime.mjs'

export function recentFillSharePath(wallet,row,rows,locale){
 const {coin,time,tid,side}=row
 const price=Number(row.price??row.px),size=Number(row.size??row.sz)
 if(!['A','B'].includes(side)||!Number.isFinite(price)||price<=0||!Number.isFinite(size)||size<=0)return null
 if(tid==null&&rows.filter(r=>r.coin===coin&&r.time===time).length!==1)return null
 if(typeof tid==='number'&&!Number.isSafeInteger(tid))return null
 return buildHistoricalFillLink({wallet,coin,time,tid,locale,compose:true})
}

export function fillShareAction(wallet,row,rows,locale){
 const path=recentFillSharePath(wallet,row,rows,locale)
 const action=document.createElement(path?'a':'button')
 action.className='wr-action'
 setShareControl(action,translate('分享',locale))
 if(path)action.href=path
 else{
  action.type='button';action.disabled=true
  action.title=translate('Unavailable',locale)
 }
 return action
}
