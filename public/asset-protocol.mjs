import {cmcIdentity} from './asset-research.mjs'
export const PROTOCOLS=Object.freeze({
 hyperliquid:Object.freeze({name:'Hyperliquid',id:'parent#hyperliquid',cmcId:32196}),
 aave:Object.freeze({name:'Aave',id:'parent#aave',cmcId:7278})
})
export function protocolIdentity(entry){
 const id=entry?cmcIdentity(entry):null
 return Object.keys(PROTOCOLS).find(k=>PROTOCOLS[k].cmcId===id)??null
}
export function validateProtocolMetrics(data,slug,now=Date.now()){
 if(!Object.hasOwn(PROTOCOLS,slug)||data?.slug!==slug||data?.source!=='DefiLlama'||data?.currency!=='USD'||!Number.isSafeInteger(data.retrievedAt)||data.retrievedAt>now+60000||now-data.retrievedAt>86400000)throw Error('Invalid protocol snapshot')
 for(const k of ['tvl','fees7d','fees30d','revenue7d','revenue30d'])if(data[k]!==null&&(!Number.isFinite(data[k])||data[k]<0))throw Error('Invalid protocol metric')
 if(['tvl','fees7d','fees30d','revenue7d','revenue30d'].every(k=>data[k]===null))throw Error('No protocol metrics')
 return data
}
