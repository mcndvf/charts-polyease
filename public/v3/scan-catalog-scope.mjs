import {isSpotMarket} from '../market.mjs';
export function scanCatalogScope({full,marketType,coins=[]}){
 if(full)return {includeSpot:marketType==='spot'||marketType==='all',includeHIP3:marketType==='perp'||marketType==='all'};
 return {includeSpot:coins.some(isSpotMarket),dexes:[...new Set(coins.filter(c=>/^[A-Za-z0-9_-]{1,32}:/.test(c)).map(c=>c.split(':')[0]))].sort()};
}
