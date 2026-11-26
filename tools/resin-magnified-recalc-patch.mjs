// Use the pinned broker's existing fill-driven path walk for each fully
// reconciled sub-bar, rather than processing the whole chart bar before
// calling the script. The chart's final ordinary execution still commits.
export function patchMagnifiedStrategy(source){
 const a='    this.coofWalk = this.calcOnOrderFills && !magnified;'
 if(source.split(a).length!==2)throw Error('Pinned magnifier recalc mismatch')
 source=source.replace(a,`    if(magnified&&this.calcOnOrderFills){
      this.peMagnified=sub;
      this.coofPending=true;
      return;
    }
`+a)
 // Resting pure limit entries use the same bounded end-of-leg COOF
 // walk as stop entries. Do not restart a completed leg or allow a
 // second price-based limit entry placed during a recalculation pass.
 // The independent subbar path fixture tests the existing causal model;
 // external TradingView equivalence is not claimed.
 const due='      const leg = price === openPrice ? 0 : price > openPrice === this.pathUpFirst ? 1 : 2;'
 if(source.split(due).length!==2)throw Error('Pinned limit entry trigger mismatch')
 source=source.replace(due,due+'\n      if(this.peWalkingMagnified&&!Number.isNaN(e.limit)&&(cursor!==-1||!Number.isNaN(e.stop)))throw Error("Magnified limit entry during fill recalculation or stop-limit is unverified");')
 const anchor='  // A calc_on_order_fills pass (Context.recalcOnOrderFills):'
 if(source.split(anchor).length!==2)throw Error('Pinned magnifier walk mismatch')
 return source.replace(anchor,`  peMagnified:SubBarWindow|undefined;
  private peWalkingMagnified=false;
  peWalkMagnified(barIndex:number,barTimeMs:number,trial:(subIndex:number,node:number,price:number)=>void):void{
    const sub=this.peMagnified;
    if(!sub)throw Error("Missing magnifier window");
    this.peMagnified=undefined;
    this.coofPending=false;
    this.coofWalk=true;this.peWalkingMagnified=true;
    try{
      for(let k=sub.from;k<sub.to;k++){
        let cursor=-1;
        for(let pass=0;pass<5;pass++){
          const before=this.fillCount;
          this.coofCursor=cursor;
          this.fillOnPath(sub.open[k]!,sub.high[k]!,sub.low[k]!,sub.close[k]!,barIndex,barTimeMs,k===sub.from&&cursor===-1);
          if(this.fillCount===before)break;
          const node=Math.max(cursor+1,this.lastFillNode);
          if(node>=3){
            if(k+1<sub.to)trial(k,3,sub.close[k]!);
            break;
          }
          trial(k,node,this.pathPrice(node));
          cursor=node;
          if(pass===4)throw Error("Magnified fill re-execution limit");
        }
      }
    }finally{
      this.coofCursor=-1;this.coofWalk=false;this.peWalkingMagnified=false;this.openGate=null;
    }
    let high=-Infinity,low=Infinity;for(let k=sub.from;k<sub.to;k++){high=Math.max(high,sub.high[k]!);low=Math.min(low,sub.low[k]!);}
    this.updateTradeExcursion(high,low);
  }

`+anchor)
}
export function patchMagnifiedContext(source){
 const a='this.subWindow = { open: feed.open, high: feed.high, low: feed.low, close: feed.close, from: 0, to: 0 };'
 if(source.split(a).length!==2)throw Error('Pinned magnifier volume mismatch')
 source=source.replace(a,a+'\n    (this as any).peSubVolume=feed.volume;')
 const b='    const s = this.strategy;\n    s.coofPending = false;'
 if(source.split(b).length!==2)throw Error('Pinned magnifier recalc context mismatch')
 source=source.replace(b,`    const s = this.strategy;
    if(s.peMagnified){
      const sub=s.peMagnified,o=this.open.get(0),h=this.high.get(0),l=this.low.get(0),c=this.close.get(0),v=this.volume.get(0),state=new BarState(this);
      const vol=(this as any).peSubVolume;
      try{
        s.peWalkMagnified(this.idx,this.barTimeMs,(k,node,price)=>{
          checkDeadline(this.limits,this.idx);
          state.restore();
          let hi=o,lo=o,volume=0;
          for(let j=sub.from;j<k;j++){hi=Math.max(hi,sub.high[j]!);lo=Math.min(lo,sub.low[j]!);volume+=vol[j]!;}
          for(let j=0;j<=node;j++){const p=s.pathPrice(j);hi=Math.max(hi,p);lo=Math.min(lo,p);}
          // Sub-bar volume is only observed at its close. Never assign it
          // to a particular earlier path point as though it were tick data.
          if(node===3)volume+=vol[k]!;
          this.high.setCurrent(hi);this.low.setCurrent(lo);this.close.setCurrent(price);this.volume.setCurrent(volume);
          s.beginRecalc(price);
          for(const p of this.plots)p.setCurrent(NaN);
          for(const col of this.plotColors)col[this.idx]=null;
          for(const values of this.vizSeries)values[this.idx]=NaN;
          body();
        });
      }finally{
        this.high.setCurrent(h);this.low.setCurrent(l);this.close.setCurrent(c);this.volume.setCurrent(v);
        s.endRecalc(c);state.close();
        for(const p of this.plots)p.setCurrent(NaN);
        for(const col of this.plotColors)col[this.idx]=null;
        for(const values of this.vizSeries)values[this.idx]=NaN;
      }
      s.updateDrawdown(c);s.updateStatistics(h,l);
      return;
    }
    s.coofPending = false;`)
 const c='    this.strategy.barClose = this.close.get(0);'
 if(source.split(c).length!==2)throw Error('Pinned magnifier mark mismatch')
 source=source.replace(c,'    if(this.strategy.peMagnified)return;\n'+c)
 const from='    ctx.checkData(data, result.calendar.chartTf);'
 if(source.split(from).length!==2)throw Error('Pinned native close clock mismatch')
 source=source.replace(from,from+'\n    (ctx as any).peIntervalMs=1000*in_seconds(result.calendar.chartTf);')
 const hist='    const i = this.idx - t;\n    const n = this.time.length;'
 if(source.split(hist).length!==2)throw Error('Pinned historical close clock mismatch')
 source=source.replace(hist,'    const i = this.idx - t;\n    if((this as any).peIntervalMs>0)return this.time[i]!+(this as any).peIntervalMs;\n    const n = this.time.length;')
 const getter='    const n = this.time.length;\n    if (this.idx + 1 < n)'
 if(source.split(getter).length!==2)throw Error('Pinned current close clock mismatch')
 source=source.replace(getter,'    if((this as any).peIntervalMs>0)return this.time[this.idx]!+(this as any).peIntervalMs;\n    const n = this.time.length;\n    if (this.idx + 1 < n)')
 const count='    return this.close.length;'
 if(source.split(count).length!==2)throw Error('Pinned logical bar count mismatch')
 source=source.replace(count,'    return (this as any).peLogicalCount ?? this.close.length;')
 return source
}
