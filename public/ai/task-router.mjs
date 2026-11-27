// Shared deterministic operation selection; no network or model required.
export function explicitStudyOperation(question){
 const back=/回测|walk[ -]?forward|back[ -]?test|out.of.sample/i.test(question);
 const screen=/筛选|排名|\bscreen(?:ing)?\b|\brank(?:ing)?\b/i.test(question);
 if(back&&screen)return 'unknown';
 return back?'backtest':screen?'screen':null;
}
