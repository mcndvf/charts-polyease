// Pinned Resin 0.4.0 single net-order slot loses distinct resting IDs.
// Preserve the existing fill-price, fees, netting and path machinery, replacing
// the slot with a bounded ID book integrated into the same ordered path.
export function patchNetOrders(source){
 let s=source
 const replace=(a,b)=>{if(s.split(a).length!==2)throw Error('Pinned net-order patch mismatch: '+a.slice(0,100));s=s.replace(a,b)}
 const range=(a,b,body)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0||s.indexOf(a,i+1)>=0)throw Error('Pinned net-order range mismatch: '+a);s=s.slice(0,i)+body+s.slice(j)}
 range('  orderPending: boolean;','  orderSlotSeq: number;\n', '  netOrders: any[] = [];\n  get orderPending(): boolean { return this.netOrders.length>0; }\n')
 replace('  orderSlotSeq: number;\n','')
 range('    this.orderPending = false;\n    this.orderOrderId = "";','    this.orderSlotSeq = 0;\n','')
 replace('    this.orderSlotSeq = 0;\n','')
 replace('return this.pendingEntry(id) !== undefined || (this.orderPending && this.orderOrderId === id);','return this.pendingEntry(id) !== undefined || this.netOrders.some(o=>o.id===id);')
 range('    if (this.orderPending && this.orderOcaName === name && this.orderOcaType === type) {','    if (type !== "reduce") return;',`    for(const o of [...this.netOrders]) {
      if(o.ocaName!==name||o.ocaType!==type)continue;
      if(type==="cancel")this.netOrders.splice(this.netOrders.indexOf(o),1);
      else if(!o.qtyAuto){o.qty=toUnits(o.qty-filledQty,this.lotsPerContract);if(!(o.qty>0))this.netOrders.splice(this.netOrders.indexOf(o),1);}
    }
`)
 range('    if (this.orderPending) {\n      if (this.orderOrderId === id) {','\n  }\n\n  // strategy.exit(id',`    let o=this.netOrders.find(x=>x.id===id);
    if(!o){if(this.netOrders.length>=128)throw Error("Pending net order limit");o={id,seq:++this.orderSeq};this.netOrders.push(o);}
    else if(!o.placedThisBar&&Number.isNaN(limit??NaN)&&Number.isNaN(stop??NaN))o.seq=++this.orderSeq;
    Object.assign(o,{qty,qtyAuto,direction,limit:limit??NaN,stop:stop??NaN,comment:cmt,ocaName:ocaGroup,ocaType:oca,placedThisBar:true});
`)
 range('    if (\n      this.orderPending &&','\n  }\n\n  // Places (or modifies)',`    for(const o of this.netOrders){
      if(from!==""?o.id!==from:this.posSize!==0&&this.posSize>0!==(o.direction==="long"))continue;
      this.placeLeg(o.id,null,o.qtyAuto?NaN:o.qty,o.direction==="long"?1:-1);
    }
`)
 replace('    if (this.orderPending && this.orderOrderId === id) this.orderPending = false;','    this.netOrders=this.netOrders.filter(o=>o.id!==id);')
 replace('    this.pendingCloses.length = 0;\n    this.orderPending = false;','    this.pendingCloses.length = 0;\n    this.netOrders.length=0;')
 replace('    this.orderPlacedThisBar = false;','    for(const o of this.netOrders)o.placedThisBar=false;')
 range('    let orderFill = NaN;\n    let orderSeg = -1;','    // The margin call at the open',`    const netDue=[];
    for(const o of this.netOrders){
      let fill=this.directionalFillPrice(o.direction,o.limit,o.stop,openPrice,high,low);
      if(Number.isNaN(fill))continue;
      const seg=fill===openPrice?0:fill>openPrice===this.pathUpFirst?1:2;
      if(cursor>=0&&seg===0&&Number.isNaN(o.limit))fill=marketPrice;
      else if(cursor>=1&&seg>=1&&seg<=cursor)continue;
      netDue.push({o,fill,seg,dist:seg===0?0:Math.abs(fill-this.barPath[seg-1]!)});
    }
    netDue.sort((a,b)=>a.seg-b.seg||a.dist-b.dist||a.o.seq-b.o.seq);
    for(const x of netDue)if(x.seg===0&&this.netOrders.includes(x.o))this.fillOrderOnPath(x.o,x.fill,0,0,barIndex,barTimeMs);
`)
 replace('      let orderAt = orderSeg === s ? Math.abs(orderFill - this.barPath[s - 1]!) : NaN;',`      const net=netDue.filter(x=>x.seg===s);let ni=0;
      const fillNetBefore=(dist:number)=>{while(ni<net.length&&net[ni]!.dist<dist){const x=net[ni++]!;if(this.netOrders.includes(x.o))this.fillOrderOnPath(x.o,x.fill,s,x.dist,barIndex,barTimeMs);}};`)
 range('        if (orderAt < e.pathDist) {','        this.runExitLegs(s, barIndex, barTimeMs, false, e.pathDist);','        fillNetBefore(e.pathDist);\n')
 replace('      if (!Number.isNaN(orderAt)) this.fillOrderOnPath(orderFill, s, orderAt, barIndex, barTimeMs);','      fillNetBefore(Infinity);')
 replace('private fillOrderOnPath(orderFill: number,','private fillOrderOnPath(o:any, orderFill: number,')
 replace('    this.fillPendingOrder(orderFill, barIndex, barTimeMs);\n    this.queueExitLegs','    if(this.netOrders.includes(o))this.fillPendingOrder(o,orderFill,barIndex,barTimeMs);\n    this.queueExitLegs')
 range('    if (this.orderPending && this.orderPlacedThisBar) {','    this.freshLegs.length = 0;',`    for(const o of [...this.netOrders].sort((a,b)=>a.seq-b.seq)){
      if(!o.placedThisBar||!this.netOrders.includes(o))continue;
      const fill=this.directionalFillPrice(o.direction,o.limit,o.stop,closePrice,closePrice,closePrice);
      if(!Number.isNaN(fill))this.fillPendingOrder(o,fill,barIndex,barTimeMs);
    }
`)
 range('    let slot = this.orderPending && Number.isNaN(this.orderLimit)','    // pendingEntries and pendingCloses',`    const net=this.netOrders.filter(o=>Number.isNaN(o.limit)&&Number.isNaN(o.stop)&&(!atClose||o.placedThisBar)).sort((a,b)=>a.seq-b.seq);
    let ni=0;
`)
 replace('      const os = slot ? this.orderSlotSeq : Infinity;','      const os = ni<net.length?net[ni]!.seq:Infinity;')
 replace('      } else if (slot) {\n        slot = false;\n        this.fillPendingOrder(price, barIndex, barTimeMs);','      } else if (ni<net.length) {\n        const o=net[ni++]!;if(this.netOrders.includes(o))this.fillPendingOrder(o,price,barIndex,barTimeMs);')
 const a=s.indexOf('  private fillPendingOrder('),b=s.indexOf('  // Judges live exit legs',a)
 if(a<0||b<0)throw Error('Pinned net-fill function mismatch')
 let x=s.slice(a,b).replace('fillPendingOrder(orderFill: number,','fillPendingOrder(o:any,orderFill: number,').replace('this.orderPending = false;','const i=this.netOrders.indexOf(o);if(i<0)return;this.netOrders.splice(i,1);')
 for(const [from,to] of Object.entries({orderDirection:'direction',orderLimit:'limit',orderQtyAuto:'qtyAuto',orderQty:'qty',orderOrderComment:'comment',orderOrderId:'id',orderOcaName:'ocaName',orderOcaType:'ocaType'}))x=x.replaceAll('this.'+from,'o.'+to)
 s=s.slice(0,a)+x+s.slice(b)
 if(/this\.order(?:Pending\s*=|OrderId|Direction|Qty|Limit|Stop|OrderComment|OcaName|OcaType|PlacedThisBar|SlotSeq)/.test(s))throw Error('Unconverted single net-order slot reference')
 return s
}
