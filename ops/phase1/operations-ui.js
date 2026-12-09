"use strict";
(function(){
  let days = 7;
  const format = new Intl.NumberFormat("zh-Hans",{maximumFractionDigits:1});
  const preciseMoney = new Intl.NumberFormat("zh-Hans",{minimumFractionDigits:2,maximumFractionDigits:6});
  function field(data, path) {
    return path.split(".").reduce((value, key)=> value == null ? null : value[key], data);
  }
  function label(value, element) {
    if (value === null || value === undefined) {
      const field = element.getAttribute("data-value") || "";
      if (field === "valueMetrics.meaningfulDiscoveryRatePct" || field === "valueMetrics.portfolioTaskCompletionRatePct") return "暂无样本";
      return "未接入";
    }
    if (typeof value !== "number" || !Number.isFinite(value)) return "未知";
    const prefix = element.hasAttribute("data-money") ? "$" : "";
    const suffix = element.hasAttribute("data-percent") ? "%" : "";
    return prefix + (element.hasAttribute("data-money-precise") ? preciseMoney.format(value) : format.format(value)) + suffix;
  }
  function seoGrowth(data) {
    const root=document.getElementById("seo-growth-rows");if(!root)return;root.replaceChildren();
    const d=data.seoGrowth??{},g=d.google??{},o=d.origin??{},a=d.api??{};
    const row=(name,current,previous,status)=>{const tr=document.createElement("tr");for(const v of [name,current,previous,status]){const td=document.createElement("td");td.textContent=String(v??"未接入");tr.append(td)}root.append(tr)};
    const gStatus=g.status==="UNAVAILABLE"||!g.status?"未接入":g.start+" – "+g.end+"（日历日，可能补录）"+(g.status==="STALE_SNAPSHOT"?" · 已过期":"");
    row("Google 搜索曝光",g.impressions,g.previous?.impressions,gStatus);row("Google 点击",g.clicks,g.previous?.clicks,gStatus);
    const state=s=>s.status==="UNAVAILABLE"||!s.status?"未接入":(s.observedSpanCoversStart?"日志覆盖起点，未证明连续":"覆盖不完整，仅观察值")+(s.status==="STALE_SNAPSHOT"?" · 已过期":"")+" "+s.from+" — "+s.to;
    for(const [name,key] of [["源站总请求","requests"],["功能页爬虫 HTTP 200","feature_bot_200"],["搜索爬虫声明 HTTP 200","search_bot_claimed_200"],["训练爬虫声明 HTTP 200","training_bot_claimed_200"],["用户触发 Agent 声明 HTTP 200","agent_user_claimed_200"],["llms.txt HTTP 200","llms_200"],["公开接口 GET HTTP 200（总量）","public_api_200"]])row(name,o.current?.[key],o.previousSpanCoversStart?o.previous?.[key]:null,state(o));
    row("爬虫访问不同功能页",o.featureUrls,null,state(o));
    for(const [name,key] of [["接口同源浏览器特征","website_hint_200"],["接口 Agent 用户标识（未验证）","agent_user_claimed_200"],["接口未知客户端","unknown_api_200"],["接口自报测试","internal_test_claimed_200"]])row(name,a.current?.[key],a.previousSpanCoversStart?a.previous?.[key]:null,state(a));
    const daily=document.getElementById('seo-daily-rows');
    if(daily){daily.replaceChildren();const add=(...values)=>{const tr=document.createElement('tr');for(const v of values){const td=document.createElement('td');td.textContent=String(v??'未接入');tr.append(td)}daily.append(tr)};
      for(const x of (g.daily??[]).slice(-2))for(const [name,key] of [['搜索曝光','impressions'],['搜索点击','clicks']])add('PolyEase Google · PT',x.date,name,x[key],'最新可用日，可能补录');
      for(const x of o.daily??[])for(const [name,key] of [['功能页爬虫 HTTP 200','feature_bot_200'],['搜索爬虫 HTTP 200','search_bot_claimed_200'],['用户 Agent 声明 HTTP 200','agent_user_claimed_200'],['公开 API HTTP 200','public_api_200']])add('PolyEase 源站 · UTC',x.date,name,x.covered?x.counts[key]:null,x.covered?'日志覆盖端点，未证明连续':'覆盖不足');
      for(const x of data.growth?.dailyTraffic??[]){const names=['ai_chatgpt','ai_perplexity','ai_gemini','ai_claude','ai_copilot','ai_grok','ai_deepseek','ai_poe'];for(const name of names)add('PolyEase AI 引荐 · UTC',x.date,name,x.covered?Number(x.rows.find(r=>r.channel===name)?.count??0):null,x.covered?'浏览器日，可能包含匿名测试':'覆盖不足');}
      const m=d.chartsMcp??{};
      for(const x of m.days??[]){const seen=x.observedRequests>0,status=seen?(m.status==='STALE_SNAPSHOT'?'日志观察 · 已过期':'日志观察，不含全部入口拒绝'):'暂无日志证据';const metrics=[['初始化 HTTP 200',x.requests?.['initialize:200']??0],['工具列表 HTTP 200',x.requests?.['tools/list:200']??0],['工具执行成功',x.tools?.ok??0],['工具执行失败',x.tools?.error??0]];for(const [method,n] of Object.entries(x.http400??{}))metrics.push(['HTTP 400 · '+method,n]);for(const [code,n] of Object.entries(x.toolErrors??{}))metrics.push(['工具错误 · '+code,n]);for(const [k,v] of metrics)add('CHATS MCP · UTC',x.date,k,seen?v:null,status);}
      if(!daily.children.length)add('暂无可用快照',null,null,null,'未接入');
    }
    row("已验证外部 Agent 接口调用",null,null,"缺少可信身份来源");row("Cloudflare 边缘流量",null,null,"未接入");row("GA4 会话/AI 推荐点击",null,null,"未接入");row("AI 答案推荐与引用",null,null,"未导入真实平台检测");
  }
  function aiGrowth(data) {
    const root = document.getElementById("ai-growth-rows");
    root.replaceChildren();
    const sources = {ai_chatgpt:"ChatGPT",ai_perplexity:"Perplexity",ai_gemini:"Gemini",ai_claude:"Claude",ai_copilot:"Copilot",ai_grok:"Grok",ai_deepseek:"DeepSeek",ai_poe:"Poe"};
    const g = data.growth, b = data.builder;
    const basis = document.getElementById("ai-growth-window");
    if (basis) basis.textContent = g?.hourly?.observedFrom ? "匿名计数："+(g.hourly.covered?"完整窗口":"部分覆盖")+" UTC "+g.hourly.observedFrom+" — "+g.hourly.to+"；可能包含匿名测试，非用户数" : "小时级覆盖不足，匿名数据暂不可核验；旧日计数不混入";
    for (const [channel, name] of Object.entries(sources)) {
      const count = step => g?.complete && Array.isArray(g.hourly?.rows) ? Number(g.hourly.rows.find(r=>r.channel===channel && r.step===step)?.count ?? 0) : null;
      const signed = g?.complete && Array.isArray(g.signedIn) ? g.signedIn.find(r=>r.channel===channel)?.users ?? 0 : null;
      const wallets = g?.complete && Array.isArray(g.verifiedWallets) ? g.verifiedWallets.find(r=>r.channel===channel)?.newly_verified_wallets ?? 0 : null;
      const available = b?.complete && Array.isArray(b.productionByChannel);
      const fills = available ? b.productionByChannel.find(r=>r.channel===channel) : null;
      const amount = n => typeof n === "number" && Number.isFinite(n) ? "$"+preciseMoney.format(n) : "未核实";
      const row = document.createElement("tr");
      for (const val of [name,count("EXTERNAL_LANDING"),count("CONNECT_START"),signed,wallets,available ? (fills ? fills.uniqueWallets ?? null : 0) : null,amount(available ? fills ? fills.sideNotionalUsd : 0 : null),amount(available ? fills ? fills.reportedBuilderFeeUsd : 0 : null)]) {
        const td = document.createElement("td"); td.textContent = String(val ?? "未核实"); row.append(td);
      }
      root.append(row);
    }
  }
  function builderDaily(builder) {
    const root = document.getElementById("builder-daily-rows");
    const evidence = document.getElementById("builder-evidence");
    root.replaceChildren();
    if (!builder?.complete || !Array.isArray(builder.dailyFees)) {
      const tr=document.createElement("tr"), td=document.createElement("td");
      td.colSpan=5;td.textContent="官方数据当前不可用，不能视为零";tr.append(td);root.append(tr);
      evidence.textContent="Builder 官方归因数据暂不可用；已结算与已到账也缺少独立凭证。";
      return;
    }
    const exact=builder.productionExact, test=builder.testClassified, pending=builder.unverifiedOrigin;
    evidence.textContent=`归因记录 ${builder.attributedAll.fills} 笔；精确匹配正式站 ${exact.fills} 笔；测试 ${test.fills} 笔；来源未核实 ${pending.fills} 笔。这部分是应计费用，不代表结算或到账。`;
    if (!builder.dailyFees.length) {
      const tr=document.createElement("tr"), td=document.createElement("td");
      td.colSpan=5;td.textContent="所选时间内无官方 Builder 归因记录";tr.append(td);root.append(tr);return;
    }
    for (const day of builder.dailyFees) {
      const tr=document.createElement("tr");
      for (const val of [day.date,day.attributedAll?.reportedBuilderFeeUsd,day.productionExact?.reportedBuilderFeeUsd,day.testClassified?.reportedBuilderFeeUsd,day.unverifiedOrigin?.reportedBuilderFeeUsd]) {
        const td=document.createElement("td");
        td.textContent=typeof val==="number" && Number.isFinite(val) ? "$"+preciseMoney.format(val) : (val ?? "未接入");
        tr.append(td);
      }
      root.append(tr);
    }
  }
  function builderPayoutEvidence(evidence) {
    const root = document.getElementById("builder-payout-evidence");
    const messages = {
      SOURCE_NOT_CONFIGURED: "尚未导入 Builder Profile 官方付款清单；EOA 对应的 Deposit Wallet 可自动核对，但不能仅凭钱包关系认定已结算或到账。",
      SOURCE_INVALID: "付款凭证格式或访问权限不符合要求；结算及到账金额保持未知。",
      DEPOSIT_WALLET_UNVERIFIED: "无法核实 EOA 对应的 Deposit Wallet，暂不确认 Builder 结算或到账。",
      RECEIVER_MISMATCH: "官方付款记录指定的接收钱包与 EOA 对应的 Deposit Wallet 不一致，不能确认收入。",
      COVERAGE_INCOMPLETE: "官方付款记录尚未覆盖所选时间范围；不把缺失记录当成零。",
      WRONG_CHAIN: "付款交易未通过 Polygon 主网验证。",
      WRONG_TOKEN_DECIMALS: "付款代币精度与声明不符，金额不能核验。",
      RECEIPT_UNVERIFIED: "付款交易未完成链上核验；已结算采用导入的官方账单，到账金额暂不可核实。",
      PAYOUT_RECEIPTS_INCOMPLETE: "已导入官方结算记录，但部分付款缺少交易哈希；已到账保持未知。",
      VERIFICATION_UNAVAILABLE: "链上付款验证暂时不可用；仅可显示已导入的结算记录，到账金额保持未知。",
      NO_VERIFIED_RECEIPTS_IN_WINDOW: "已验证的收款不在所选时间段；当前没有完整付款流水，不能当作零收入。"
    };
    if (evidence?.status === "VERIFIED_OBSERVED_RECEIPTS") {
      root.textContent="已核实 "+evidence.verifiedPayouts+" 笔已知付款方的 pUSD 链上收款（经营者确认 "+(evidence.ownerConfirmedPayouts??evidence.verifiedPayouts)+" 笔，独立扫描 "+(evidence.independentlyScannedPayouts??0)+" 笔）。结算下界仅采用经营者确认付款；独立扫描不等于官方结算清单。";
      if(evidence.scanCoverage?.through){const c=evidence.scanCoverage;root.append(" · 自动链上扫描截至 UTC "+c.through.slice(0,19).replace("T"," ")+(c.caughtUp?"":" · 尚在追赶历史区块")+(Date.now()-Date.parse(c.updatedAt)>2*60*60*1000?" · 扫描更新滞后":""));}
      for (const proof of evidence.proofs ?? []) {
        const link=document.createElement("a");
        link.href="https://polygonscan.com/tx/"+proof.txHash;
        link.target="_blank";
        link.rel="noopener noreferrer";
        link.textContent=(proof.provenance==="MATCHED_CHAIN_SCAN"?"链上匹配 ":"核对 ")+proof.receivedAt.slice(0,10)+" · $"+preciseMoney.format(proof.amountUsd);
        root.append(" ",link);
      }
      return;
    }
    root.textContent=evidence?.status === "VERIFIED_AS_OF_STATEMENT"
      ? "已将经营者导入的 Builder 结算单与 Polygon 收款交易匹配："+evidence.verifiedPayouts+" 笔。凭证覆盖至 "+evidence.statementThrough+"；当前 UTC 日收款记录可能尚不完整。结算按官方记录时间、到账按链上时间分别计入。"
      : "结算／到账核验："+(messages[evidence?.status] ?? "付款数据尚未核实。");
  }
  function bars(id, values) {
    const container = document.getElementById(id);
    container.replaceChildren();
    if (!values.length) {
      const none = document.createElement("span"); none.className = "empty";
      none.textContent = "所选窗口内无记录"; container.append(none); return;
    }
    const max = Math.max(1, ...values.map(v=>v.count));
    values.forEach(v=>{
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.height = String(Math.max(2, v.count / max * 100)) + "%";
      bar.title = v.day + " · " + v.count;
      bar.setAttribute("aria-label",bar.title);
      container.append(bar);
    });
  }
  function findings(items) {
    const root = document.getElementById("findings"); root.replaceChildren();
    if(!items.length) { root.textContent="本窗口内未触发内建异常规则（不代表已经完成所有数据审核）。"; return; }
    for (const item of items) {
      const block=document.createElement("div"); block.className="finding "+(item.level==="attention"?"attention":"");
      const head=document.createElement("div");head.className="finding-title";
      head.textContent=(item.level==="attention"?"需要关注":"数据缺口")+" · "+item.topic+" · "+item.evidence;
      const detail=document.createElement("p");detail.textContent=item.detail;
      block.append(head,detail);root.append(block);
    }
  }
  const testForm = document.getElementById("test-wallet-form");
  const testKind = document.getElementById("test-wallet-kind");
  const testAddress = document.getElementById("test-wallet-address");
  const testResult = document.getElementById("test-wallet-result");
  function kindHelp() {
    document.getElementById("test-wallet-help").textContent = testKind.value === "DEPOSIT_WALLET"
      ? "Deposit Wallet：输入 Polymarket 实际交易、持仓的 Deposit Wallet 地址；不是登录钱包 EOA。"
      : "登录钱包地址（EOA）：输入签名或登录钱包地址；会按其绑定的交易账户识别测试数据，不要误填 Deposit Wallet 地址。";
  }
  testKind.addEventListener("change", kindHelp);
  function showTestWallets(wallets) {
    const root = document.getElementById("test-wallet-list");
    root.replaceChildren();
    if (!wallets.length) { root.textContent = "尚无测试钱包"; return; }
    const kindLabel = {DEPOSIT_WALLET:"Deposit Wallet · 交易／持仓地址",SIGNER_EOA:"登录钱包地址 · EOA 签名者"};
    for (const w of wallets) {
      const row = document.createElement("div"); row.className = "wallet-test-row";
      const left = document.createElement("div");
      const address = document.createElement("code"); address.textContent=w.address;
      const type = document.createElement("p"); type.className="wallet-kind";
      type.textContent = (kindLabel[w.kind]||"未知地址类型") + " · TEST_WALLET" + (w.owner ? " · 关联登录钱包：" + w.owner : "");
      left.append(address,type);
      row.append(left);
      if (w.removable) {
        const remove = document.createElement("button");
        remove.type = "button"; remove.className = "wallet-remove";
        remove.textContent = "删除";
        remove.addEventListener("click", async()=>{
          if (!window.confirm("从测试分类中删除此地址？相关历史数据将重新计入正式统计（不改变交易权限）。")) return;
          remove.disabled = true;
          await changeWallet({action:"remove",address:w.address});
          remove.disabled = false;
        });
        row.append(remove);
      } else {
        const fixed=document.createElement("span"); fixed.className="wallet-fixed";
        fixed.textContent="Session Key 内测固定项";
        row.append(fixed);
      }
      root.append(row);
    }
  }
  async function loadTestWallets() {
    const r = await fetch("/api/test-wallets",{cache:"no-store"});
    if (!r.ok) throw new Error("测试钱包清单读取失败（HTTP "+r.status+"）");
    const data=await r.json();
    if (!Array.isArray(data.wallets)) throw new Error("测试钱包清单格式错误");
    showTestWallets(data.wallets);
  }
  async function changeWallet(payload) {
    testResult.textContent="正在保存测试分类……";
    const addButton=document.getElementById("test-wallet-add");
    addButton.disabled=true;
    try {
      const r=await fetch("/api/test-wallets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await r.json();
      if(!r.ok) throw new Error(({
        IMMUTABLE_ACCEPTANCE_WALLET:"固定内测白名单地址不可删除",
        ALREADY_CLASSIFIED:"此地址已经在测试列表中",
        ADDRESS_KIND_REQUIRED:"请选择正确的地址类型",
        INVALID_REQUEST:"钱包地址格式不正确",
        NOT_FOUND:"要删除的地址不存在",
        REGISTRY_UNAVAILABLE:"测试钱包配置不可写"
      })[data.error] || "修改失败（HTTP "+r.status+"）");
      testResult.textContent=payload.action==="add"?"测试钱包已添加":"测试钱包已删除";
      if(payload.action==="add") testAddress.value="";
      showTestWallets(data.wallets);
      await load();
    }catch(e){testResult.textContent=String(e?.message || e);}
    finally{addButton.disabled=false;}
  }
  testForm.addEventListener("submit",e=>{
    e.preventDefault();
    const address=testAddress.value.trim();
    if(!/^0x[0-9a-fA-F]{40}$/.test(address)){ testResult.textContent="请输入有效的 0x 开头的 42 位钱包地址";return; }
    changeWallet({action:"add",address,kind:testKind.value});
  });
  let chartsRequest=0;
  async function loadCharts(){
    const request=++chartsRequest, chosen=days, status=document.getElementById("charts-growth-status");
    status.textContent="正在读取";
    const fields=document.querySelectorAll("[data-charts]");
    fields.forEach(el=>{el.textContent="—";el.removeAttribute("title");});
    const daily=document.getElementById("charts-growth-daily");daily.replaceChildren();
    try{
      const response=await fetch("/api/charts-growth?days="+chosen,{cache:"no-store"});
      if(!response.ok)throw Error("HTTP "+response.status);
      const data=await response.json();if(request!==chartsRequest)return;
      fields.forEach(el=>{const value=field(data,el.dataset.charts);el.textContent=value==null?(el.hasAttribute("data-percent")?"暂无样本":"暂不可核验"):label(value,el);if(value==null)el.title="无可靠数据或分母为零";});
      for(const row of data.daily){const tr=document.createElement("tr");for(const value of [row.date,row.registrations,row.firstHandoffs,row.linkedAccounts]){const td=document.createElement("td");td.textContent=String(value);tr.append(td);}daily.append(tr);}
      if(!data.daily.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=4;td.textContent="所选时间暂无已知新增事件";tr.append(td);daily.append(tr);}
      status.textContent=data.window.fillStatus==="UNAVAILABLE"?"账户数据已更新 · 官方成交暂不可核验":"数据已更新 · UTC "+data.to.slice(0,19).replace("T"," ");
    }catch(e){if(request===chartsRequest)status.textContent="Charts 数据暂不可用（"+String(e?.message||e)+"）";}
  }
  let walletGrowthRequest=0;
  async function loadWalletGrowth(){
    const request=++walletGrowthRequest,status=document.getElementById("wallet-growth-status"),root=document.getElementById("wallet-growth-funnel");if(!status||!root)return;
    const fields=document.querySelectorAll("[data-wg]");fields.forEach(el=>el.textContent="—");root.replaceChildren();status.textContent="正在读取";const diagnosticRoot=document.getElementById("wallet-diagnostic-rows"),diagnosticStatus=document.getElementById("wallet-diagnostic-status");diagnosticRoot?.replaceChildren();const referralStatus=document.getElementById("wallet-referral-status"),referralRows=document.getElementById("wallet-referral-status-rows");referralRows?.replaceChildren();if(referralStatus)referralStatus.textContent="正在读取";if(diagnosticStatus)diagnosticStatus.textContent="正在读取";
    try{const response=await fetch("/api/charts-wallet-growth?days="+days,{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);const d=await response.json();if(request!==walletGrowthRequest)return;if(d.schema!=="polyease.charts-wallet-growth.v1")throw Error("Invalid data");
      fields.forEach(el=>{const v=field(d,el.dataset.wg);el.textContent=v==null?"暂无可核验样本":label(v,el)});
      for(const [key,title] of [["visitors","独立浏览器访问"],["exposed","钱包入口曝光"],["clicked","点击钱包入口"],["connected","连接成功"],["signed","服务端签名通过"],["activated","个人成交同步账户"],["referralChecked","优惠检查账户"],["referralCandidates","优惠预筛候选账户"],["referralClaims","主动领取账户"],["confirmedCandidateBindings","候选中官方确认绑定"],["walletVisitors","钱包身份访问账户"]]){const row=document.createElement("tr");for(const value of [title,...["all","mobile","desktop"].map(g=>d.funnel?.[g]?.[key]??"暂无数据")]){const td=document.createElement("td");td.textContent=String(value);row.append(td)}root.append(row)}
      if(diagnosticStatus){diagnosticStatus.textContent=(d.diagnosticsByDevice?.mobile||d.diagnosticsByDevice?.desktop||d.diagnostics)?"本窗口已采集；每阶段按独立浏览器去重，开始未结束不推断为失败。":"尚无新采集样本；历史不回填。";const names={provider:"选择钱包",sdk:"WalletConnect SDK 初始化",pairing:"钱包配对",accounts:"读取账户",challenge:"获取登录挑战",signature:"用户签名",verify:"服务端验证"},reasons={rejected:"用户取消",timeout:"超时",unavailable:"钱包不可用",rate_limited:"限流",network:"网络/服务错误",invalid:"账户或认证无效",error:"其他错误"};for(const [device,diag] of Object.entries(d.diagnosticsByDevice??{mobile:d.diagnostics}))for(const stage of diag?.stages??[]){const row=document.createElement("tr");for(const value of [(device==="mobile"?"手机":"电脑")+" · "+(names[stage.stage]??stage.stage),stage.started,stage.succeeded,Object.entries(stage.failures??{}).filter(([,n])=>n>0).map(([k,n])=>(reasons[k]??k)+" "+n).join(" · ")||"—"]){const td=document.createElement("td");td.textContent=String(value);row.append(td)}diagnosticRoot?.append(row)}}
      if(referralStatus){const data=d.referralStatus;referralStatus.textContent=data?"已观测 "+data.accounts+" 个账户；各状态独立去重，同一账户可出现多个状态。":"尚无新采集样本；历史不回填。";const names={eligible:"可尝试领取",bound:"已绑定 CHATS",existing:"已有其他推荐人",inactive:"未激活",uncertain:"需官方确认",ineligible:"不符合条件",unknown:"暂不可核实"};for(const [key,value] of Object.entries(data?.states??{})){const tr=document.createElement("tr");for(const item of [names[key]??key,value]){const td=document.createElement("td");td.textContent=String(item);tr.append(td)}referralRows?.append(tr)}}
      status.textContent=d.telemetry!=="AVAILABLE"?"采集尚未上线；历史行为不回填":d.firstObservedAt?"观测起始 UTC "+d.firstObservedAt.slice(0,19).replace("T"," "):"采集已启用，暂无行为样本";
    }catch(e){if(request!==walletGrowthRequest)return;fields.forEach(el=>el.textContent="暂不可核验");status.textContent="钱包转化数据暂不可用";if(diagnosticStatus)diagnosticStatus.textContent="诊断数据暂不可用";if(referralStatus)referralStatus.textContent="资格状态暂不可用"}
  }

  let hlRateRequest=0;
  async function loadHlRateLimits(){
    const request=++hlRateRequest,status=document.getElementById("hl-rate-status");if(!status)return;
    const fields=document.querySelectorAll("[data-hlr]"),types=document.getElementById("hl-rate-types"),daily=document.getElementById("hl-rate-daily"),details=document.getElementById("hl-rate-details");
    types.replaceChildren();daily.replaceChildren();details?.replaceChildren();fields.forEach(e=>e.textContent="—");status.textContent="正在读取";
    const pick=(o,p)=>p.split(".").reduce((x,k)=>x==null?x:x[k],o);
    function row(root,values){const tr=document.createElement("tr");for(const v of values){const td=document.createElement("td");td.textContent=String(v??"—");tr.append(td)}root.append(tr)}
    try{const res=await fetch("/api/charts-hl-rate-limits?days="+days,{cache:"no-store"});if(!res.ok)throw Error("HTTP "+res.status);const d=await res.json();if(request!==hlRateRequest)return;if(d.schema!=="polyease.charts-hl-rate-limits.v1")throw Error("Invalid data");if(d.telemetry!=="AVAILABLE"){status.textContent="采集尚未上线";return}
      fields.forEach(el=>{const v=pick(d,el.dataset.hlr);el.textContent=v==null?"0":Number(v).toLocaleString("zh-CN")});
      for(const r of d.types)row(types,[r.key==="other"?"其他":r.key,r.upstream.events,r.upstream.visitors,r.cooldown.events,r.browser_budget.events,r.lastAt.slice(0,19).replace("T"," ")]);
      for(const r of d.daily)row(daily,[r.key,r.upstream.events,r.upstream.visitors,r.cooldown.events,r.browser_budget.events,r.visitors]);
      const utc=t=>t?new Date(t).toISOString().slice(0,19).replace("T"," "):"—";
      if(details){for(const r of d.details??[])row(details,[r.type,r.source,r.module,r.version,r.count,[r.weight,r.used,r.remaining].map(v=>v??"—").join(" / "),utc(r.lastEventAt),utc(r.lastReportAt)]);if(!d.details?.length)row(details,["暂无详细记录","","","","","","",""])}
      if(details&&d.server?.telemetry==='AVAILABLE'){row(details,["服务器（独立统计）","HL上游429 / 账户API 429","","",d.server.hl_upstream+" / "+d.server.account_http,"","",""]);for(const r of d.server.details)row(details,[r.type,r.source,r.module,"server",r.count,"—",utc(r.lastEventAt),"—"])}
      if(details){const r=d.research;row(details,["钱包研究任务（独立统计）","HL上游429","research","server",r?.telemetry==='AVAILABLE'?r.events:"暂不可完整核验","—","—","—"]);for(const x of r?.details??[])row(details,[x.type,"research_upstream","research","server",x.count,"—",x.day,"—"])}
      if(!d.types.length)row(types,["所选时间内无记录","","","","",""]);
      status.textContent=(d.resetAt?"重置基线 UTC "+utc(d.resetAt)+" · ":"")+(d.firstObservedAt?"观测起始 UTC "+d.firstObservedAt.slice(0,19).replace("T"," "):"采集已启用，暂无限流记录");
    }catch(e){if(request!==hlRateRequest)return;fields.forEach(el=>el.textContent="暂不可核验");status.textContent="限流数据暂不可用"}
  }
  let telegramUsageRequest=0;
  async function loadTelegramUsage(){
    const request=++telegramUsageRequest,status=document.getElementById("telegram-usage-status");if(!status)return;
    const fields=document.querySelectorAll("[data-tu]"),breakdown=document.getElementById("telegram-usage-breakdown"),daily=document.getElementById("telegram-usage-daily");
    breakdown.replaceChildren();daily.replaceChildren();fields.forEach(e=>e.textContent="—");status.textContent="正在读取";
    function row(root,values){const tr=document.createElement("tr");for(const v of values){const td=document.createElement("td");td.textContent=String(v??"暂无数据");tr.append(td)}root.append(tr)}
    const types={price:"价格",drawing:"绘图线",indicator:"指标",combined:"组合",pine:"Pine",volume:"成交量",funding:"资金费率",openInterest:"持仓量",basis:"基差",other:"其他",unknown:"未知"};
    try{const res=await fetch("/api/charts-telegram-usage?days="+days,{cache:"no-store"});if(!res.ok)throw Error("HTTP "+res.status);const d=await res.json();if(request!==telegramUsageRequest)return;if(d.schema!=="polyease.charts-telegram-usage.v1")throw Error("Invalid data");if(d.telemetry!=="AVAILABLE"){status.textContent="采集尚未上线";return}
      fields.forEach(el=>{const v=field(d,el.dataset.tu);el.textContent=v==null?"暂无样本":label(v,el)});
      for(const [name,items] of [["提醒类型",d.types],["发送语言",d.languages]])for(const r of items)row(breakdown,[name,name==="提醒类型"?(types[r.key]??r.key):r.key==="unknown"?"历史未知":r.key,r.queued,r.sent,r.failed+" / "+r.unknown,r.recipients,r.repeatRecipients]);
      for(const r of d.daily)row(daily,[r.day,r.queued,r.sent,r.failed+" / "+r.unknown,r.recipients]);
      status.textContent="发送记录已读取 · 测试单独统计"+(d.errorBaselineAt?" · 投递结果自 UTC "+d.errorFrom.slice(0,19).replace("T"," "):"");
    }catch(e){if(request!==telegramUsageRequest)return;fields.forEach(el=>el.textContent="暂不可核验");status.textContent="Telegram 提醒数据暂不可用"}
  }
  let indicatorUsageRequest=0;
  async function loadIndicatorUsage(){
    const request=++indicatorUsageRequest,status=document.getElementById("indicator-usage-status");if(!status)return;
    const fields=document.querySelectorAll("[data-iu]"),root=k=>document.getElementById("indicator-usage-"+k);
    const names=["types","funnel","rank","details","daily","languages","migration","diagnostics"];names.forEach(k=>root(k).replaceChildren());fields.forEach(el=>el.textContent="—");status.textContent="正在读取";
    function row(k,values){const tr=document.createElement("tr");for(const value of values){const td=document.createElement("td");td.textContent=String(value??"暂无数据");tr.append(td)}root(k).append(tr)}
    const pair=(a,b)=>a+" / "+b;
    try{
      const response=await fetch("/api/charts-indicator-usage?days="+days,{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);const d=await response.json();if(request!==indicatorUsageRequest)return;if(d.schema!=="polyease.charts-indicator-usage.v1")throw Error("Invalid data");
      fields.forEach(el=>{const v=field(d,el.dataset.iu);el.textContent=v==null?"暂无样本":label(v,el)});
      const tried=r=>pair(r.attemptUsers??"暂无数据",r.successUsers??"暂无数据");
      // Categories from charts-accounts. Before the cause split, unmatched errors were all "runtime".
      const errorNames={version:"缺少或无效版本声明",mode:"运行方式与脚本类型不符",syntax:"语法或解析错误",unsupported:"该模式不支持的语法",no_output:"没有可显示输出",data:"行情或数据条件",timeout:"计算超时",timeout_load:"计算模块载入超时",worker:"隔离计算不可用",runtime:"计算过程错误（拆分前含多种原因）"};
      for(const [title,r] of [["内置指标",d.builtin],["内置 Pine 示例",d.example],["自定义 Pine",d.custom]])row("types",[title,tried(r),r.added,r.imports,r.saved,r.removed,pair(r.manualSuccess,r.manualFailure),pair(r.automaticSuccess,r.automaticFailure),pair(r.device.mobile,r.device.desktop),r.reuseUsers]);
      for(const [key,title] of [["editorUsers","打开 Pine 编辑器（含示例）"],["importUsers","提交自定义脚本"],["attemptUsers","尝试执行"],["successUsers","执行成功"],["renderedUsers","图表挂载成功"],["reuseUsers","多日复用"]])row("funnel",[title,d.funnel[key]]);
      const migrationNames={entry_open:"打开迁移入口",login_gate_open:"需要先登录",login_ready_success:"已登录进入迁移",input_watchlist_import:"导入自选文件",input_manual_import:"粘贴或手工输入品种",input_package_import:"导入组合 JSON",preview_attempt:"预检尝试",preview_success:"预检有可迁移内容",confirm_full_open:"完整迁移确认",confirm_partial_open:"部分迁移确认",outcome_cancelled_save:"取消确认（保留草稿）",submit_attempt:"确认后提交",cloud_ack_success:"浏览器收到云端提交确认",apply_success:"本地工作区替换成功",restore_full_success:"页面恢复完整",restore_partial_success:"页面恢复部分",restore_failed_failure:"页面恢复失败（云端可能已保存）",reopen_success:"账户迁移配置自动加载",started_open:"进入迁移向导",pine_attempt:"Pine 检查次数",pine_success:"Pine 历史执行通过",pine_failure:"Pine 检查失败"};
      const m=d.migration?.current;
      const table=root("migration").closest("table");if(table?.tHead?.rows[0]?.cells[1])table.tHead.rows[0].cells[1].textContent="独立浏览器 / 账户（注明）";
      if(m){
        const c=m.committed;
        row("migration",["云端真实提交（去重账户 / 事务）",m.commitAvailable?c.accounts:"未上线",m.commitAvailable?c.commits:"未上线"]);
        row("migration",["测试钱包真实提交（单独统计）",m.testCommitted.accounts,m.testCommitted.commits]);
        for(const [title,k] of [["已迁移图表","panes"],["自选品种","symbols"],["内置指标","indicators"],["Pine 脚本","pine"],["提醒规则","alerts"],["已明确启用提醒","enabledAlerts"]])row("migration",[title+"（云端累计项目）","—",m.commitAvailable?c[k]:"未上线"]);
        for(const r of m.stages)row("migration",[migrationNames[r.key]??r.key,r.browsers+" / "+r.accounts+"（账户）",r.count]);
        row("migration",["页面完整恢复率（仅有恢复结果的事件）","—",m.restored.fullPct==null?"暂无样本":m.restored.fullPct+"%"]);
        const stages={entry:"入口",input_file:"文件导入",preview:"兼容性预检",catalog_load:"目录加载失败（按预检）",market_check:"市场映射检查",pane_check:"图表配置",indicator_check:"指标配置",alert_check:"提醒配置",pine_draft:"Pine 草稿",pine:"Pine 历史执行",submit:"云端提交",apply:"工作区应用",render_market:"行情渲染",render_pine:"Pine 渲染",restore_failed:"页面恢复",reopen:"账户自动加载",omitted_market:"迁移省略：市场",omitted_pine:"迁移省略：Pine",omitted_indicator:"迁移省略：指标",omitted_alert:"迁移省略：提醒",omitted_chart:"迁移省略：其他配置"};
        const reasons={...errorNames,missing_library:"缺少函数库",missing_export:"缺少库函数",missing_market:"缺少市场",missing_history:"历史数据不足",missing_metadata:"缺少市场元数据",missing_data_source:"特殊数据源缺失",unsupported_function:"不支持的函数",unsupported_parameter:"不支持的参数",dataset_limit:"数据容量限制",sign_in_required:"需要登录",session_changed:"登录会话变化",rate_limited:"请求限额",revision_conflict:"账户版本冲突",workspace_capacity:"工作区容量不足",storage_failed:"浏览器存储失败",monitoring_unavailable:"监控不可用",invalid_config:"配置无效或未通过检查",network:"网络或服务异常",invalid_file:"文件格式或读取失败",unsupported_market:"市场项未恢复",workspace_changed:"工作区已变更",render_missing:"未检测到渲染输出"};
        for(const r of m.problems)row("migration",["问题 · "+(stages[r.stage]??r.stage)+" · "+(reasons[r.error]??r.error),r.browsers,r.count]);
        for(const r of m.daily)row("migration",[r.day+" UTC · 云端提交 / 页面完整 / 部分 / 失败",r.opened,[r.commits,r.full,r.partial,r.failed].join(" / ")]);
      }
      for(const r of d.migration?.steps??[]){if(["pine_attempt","pine_success","pine_failure"].includes(r.key))row("migration",[migrationNames[r.key],r.browsers,r.count]);}
      const o=d.migration?.outcomes;if(o)row("migration",["历史兼容统计：旧版保存 / 完整 / 部分 / 失败（不用于当前成功率）","—",o.legacy+" / "+o.full+" / "+o.partial+" / "+o.failed]);
      for(const r of d.rank)row("rank",[r.key,r.users,r.added,r.saved,r.removed,pair(r.automaticSuccess+r.manualSuccess,r.automaticFailure+r.manualFailure),r.activeDays,r.reuseUsers]);
      for(const [name,items] of [["执行模式",d.modes],["Pine 版本",d.versions]])for(const r of items)row("details",[name,r.key,tried(r),pair(r.manualSuccess,r.manualFailure),pair(r.automaticSuccess,r.automaticFailure)]);
      if(d.pineRepairs){const r=d.pineRepairs;row("details",["兼容修复","转换后实际执行",r.attempts+" 次 / "+r.attemptBrowsers+" 浏览器",pair(r.successes,r.failures),"—"])}
      for(const r of d.errors)row("details",["失败分类",(errorNames[r.key]??r.key)+" · "+r.key,r.users==null?"—":r.users+"（失败）",pair("—",r.manual),pair("—",r.auto)]);
      const diag=d.failureDiagnostics,diagStatus=document.getElementById("indicator-usage-diagnostics-status");
      const stageNames={preflight:"运行前校验",data:"行情/数据准备",load:"模块加载",run:"执行",render:"图表渲染",unknown:"未知阶段"};
      const reasonNames={unclassified:"未识别具体原因（仅有分类）",history_invalid:"历史行情校验失败（如周线对齐）",history_shared_unavailable:"共享历史行情暂不可用",chart_context_changed:"运行期间图表已切换",worker_load_timeout:"计算模块加载超时",worker_run_timeout:"脚本执行超时",worker_transport:"隔离计算进程通讯失败",library_source_missing:"缺少库源码",library_export_missing:"库导出函数不可用",library_compatibility:"库超出当前兼容范围",library_pack_invalid:"库源码包无效",library_pack_limit:"库源码包超限",tick_size_required:"缺少最小报价单位",tick_grid_invalid:"报价单位网格无效",symbol_grid_unsupported:"报价网格内建函数不支持",context_market_missing:"外部行情市场缺失",context_feed_disconnected:"行情连接未就绪",context_bars_unaligned:"外部周期 K 线未对齐",context_observed_missing:"缺少真实观察数据",context_limit:"外部上下文数量或嵌套超限",context_selector_dynamic:"动态市场选择器无法解析",context_selector_limit:"选择器复杂度超限",context_closed_candles_required:"需要已收盘 K 线",history_gap:"历史行情不连续",history_missing:"历史行情缺失",dataset_16mib:"工作区数据超过 16 MiB",dataset_512kib:"导入数据超过 512 KiB",dataset_row_count:"周期或 K 线数量无效",dataset_identity:"数据标识无效",dataset_encoding:"文件编码无效",dataset_weekly_alignment:"周线未对齐 UTC 周一",dataset_fixture_load:"示例数据加载失败",source_size:"脚本大小超限",request_argument_missing:"缺少请求参数",request_argument_duplicate:"重复请求参数",request_option_unsupported:"请求选项不支持",special_financial:"财务数据接口不可用",special_economic:"经济数据接口不可用",special_currency_rate:"汇率数据接口不可用",special_corporate_actions:"公司事件数据不可用",special_seed:"Seed 数据不可用",special_footprint:"足迹数据接口不可用",plot_option_invalid:"绘图参数无效",strategy_order_unsupported:"策略订单语句不支持",strategy_config_unsupported:"策略配置不支持或重复",strategy_pyramiding:"加仓模式限制",integer_length_required:"长度需要整数",advanced_mode_required:"需要高级执行模式",no_plots:"没有可显示的绘图",syntax_unexpected_token:"解析遇到意外符号",syntax_unknown_identifier:"未定义标识符或参数",unsupported_function:"函数或内建方法不支持",unsupported_parameter:"选项或参数不支持",resin_output_limit:"Resin 输出超限",resin_result_invalid:"Resin 结果无效",retained_cursor_mismatch:"实时计算游标不一致",retained_continuity:"实时行情连续性或容量异常",runtime_type_error:"运行时类型错误",runtime_reference_error:"运行时引用错误",runtime_range_error:"运行时范围错误",runtime_memory_limit:"运行时内存超限",preflight_version:"Pine 版本校验失败",preflight_mode:"脚本与执行模式不匹配",preflight_other:"运行前校验失败",preflight_folded_copy:"代码折叠未完整复制",preflight_legacy_study:"旧版 study 脚本未转换",preflight_no_declaration:"缺少 indicator/strategy 声明（复制不完整或非 Pine 内容）",preflight_library:"库脚本不能单独运行",preflight_legacy_version:"Pine v1–v4 版本未转换",preflight_missing_version:"缺少 //@version 声明",preflight_strategy_mode:"策略脚本选择了指标模式",preflight_indicator_mode:"指标脚本选择了策略模式",syntax_unexpected_character:"脚本含无法识别的字符",version_header:"版本行不在代码开头或重复（标准引擎）",standard_literal_required:"标准引擎只接受字面量参数",standard_program_limit:"脚本语句数超出标准引擎上限",standard_declaration:"声明参数超出标准引擎支持范围",standard_subset:"语法超出标准引擎子集",standard_strategy_parse:"策略结构超出标准引擎支持范围",syntax_indentation:"缩进或代码块结构错误",syntax_unknown_argument:"未知的命名参数",resin_semantics_unsupported:"Resin 尚不支持的语义",runtime_script_error:"脚本自身运行时报错"};
      if(diagStatus)diagStatus.textContent=!diag?.installed?"诊断采集尚未上线":("已采集 "+diag.observed+" 次失败；仅展示新增诊断，历史分类无法回填。时间为服务端接收时间；测试浏览器已排除。");
      for(const r of diag?.groups??[])row("diagnostics",[new Date(r.lastAt).toISOString().slice(0,19).replace("T"," "), (reasonNames[r.reason]??(r.message?"引擎消息："+r.message:r.reason))+" · "+r.reason+" / "+r.error,(r.surface==="workspace"?"图表工作区":"Pine 实验页")+" / "+(stageNames[r.stage]??r.stage),r.mode+" / v"+r.version,r.trigger==="auto"?"自动":"主动",r.device+" / "+r.locale,r.count]);

      for(const r of d.languages)row("languages",[r.name+" · "+r.key,r.visitors,r.accounts,pair(r.mobileVisitors,r.desktopVisitors),r.indicatorUsers,pair(r.customAttemptUsers??"暂无数据",r.customSuccessUsers??"暂无数据"),pair(r.customSuccess,r.customFailure),r.customSuccessPct==null?"暂无样本":r.customSuccessPct+"%"]);
      for(const r of d.daily)row("daily",[r.day,r.users,r.customUsers]);
      status.textContent=d.errorBaselineAt?"指标与迁移统计自 UTC "+d.errorFrom.slice(0,19).replace("T"," ")+" · 网站访问与历史留存按原窗口":d.telemetry!=="AVAILABLE"?"采集尚未上线":d.firstObservedAt?"观测起始 UTC "+d.firstObservedAt.slice(0,19).replace("T"," ")+" · 排除测试浏览器 "+d.excludedTestBrowsers:"采集已启用，暂无生产行为样本 · 排除测试浏览器 "+d.excludedTestBrowsers;if(d.pineErrorBaselineAt)status.textContent+=" · Pine 执行结果自 UTC "+d.pineErrorFrom.slice(0,19).replace("T"," ");
    }catch(e){if(request!==indicatorUsageRequest)return;fields.forEach(el=>el.textContent="暂不可核验");status.textContent="指标使用数据暂不可用"}
  }
  let hlReferralRequest=0;
  async function loadHLReferral(){
    const request=++hlReferralRequest,status=document.getElementById("hl-referral-status");if(!status)return;
    const keys=["owner","count","active","volume","commission","claimed","unclaimed","builder","combined"],el=k=>document.getElementById("hl-referral-"+k),rows=el("rows"),tokens=el("tokens");
    const number=v=>typeof v==="string"&&/^\d+(?:\.\d+)?$/.test(v)?v.replace(/^\d+/,n=>n.replace(/\B(?=(\d{3})+(?!\d))/g,",")):"暂不可核验";
    function row(root,values){const tr=document.createElement("tr");for(const value of values){const td=document.createElement("td");td.textContent=value??"暂不可核验";tr.append(td);}root.append(tr);}
    function empty(root,span,message){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=span;td.textContent=message;tr.append(td);root.append(tr);}
    status.textContent="正在读取官方数据";keys.forEach(k=>el(k).textContent="—");rows.replaceChildren();tokens.replaceChildren();
    try{
      const response=await fetch("/api/charts-hl-referrals",{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);
      const d=await response.json();if(request!==hlReferralRequest)return;if(d.code!=="CHATS"||!Array.isArray(d.rows)||!Array.isArray(d.tokens))throw Error("Invalid data");
      const lower=d.complete?"":"≥ ";el("owner").textContent=d.owner;const f=d.formal,split=(all,formal)=>all==null?"暂不可核验":f&&f.testListed?`${all}（正式 ${formal??"暂不可核验"} · 测试 ${f.testListed}）`:String(all);
      el("count").textContent=split(d.count,f?.count);
      el("active").textContent=d.active==null?"暂不可核验":lower+split(d.active,f?.active);
      for(const k of ["volume","commission"])el(k).textContent=d[k]==null?"暂不可核验":lower+number(d[k]);
      for(const k of ["claimed","unclaimed","builder","combined"])el(k).textContent=number(d[k]);
      for(const r of d.rows)row(rows,[r.test?r.wallet+" · TEST_WALLET":r.wallet,r.joinedAt?.slice(0,19).replace("T"," "),number(r.volume),number(r.rewardedFees),number(r.commission),r.tokens.map(t=>`ID ${t.token}: 量 ${number(t.volume)} / 佣 ${number(t.commission)}`).join("；")||"—"]);
      if(!d.rows.length)empty(rows,6,d.complete?"官方确认当前尚无下级钱包":"官方未返回下级明细");
      for(const t of d.tokens)row(tokens,[String(t.token),t.volume==null?null:lower+number(t.volume),t.commission==null?null:lower+number(t.commission)]);
      if(!d.tokens.length)empty(tokens,3,"官方返回名单内暂无其他计价资产记录");
      status.textContent=(d.complete?"官方数据已核验":"官方名单不完整 · 已列 "+d.listed+" 个")+" · UTC "+d.asOf.slice(0,19).replace("T"," ");
    }catch(e){if(request!==hlReferralRequest)return;status.textContent="官方推荐数据暂不可用";keys.forEach(k=>el(k).textContent="暂不可核验");empty(rows,6,"无法读取官方数据，不代表没有下级");empty(tokens,3,"暂不可核验");}
  }
  let acquisitionRequest=0;
  async function loadAcquisition(){
    const request=++acquisitionRequest,chosen=days,status=document.getElementById("acquisition-status");if(!status)return;
    const fields=document.querySelectorAll("[data-acq]"),googleStatus=document.getElementById("acquisition-google-status");
    const ids=["sources","landings","questions","content","shares","publications","pages","queries","ai-visibility","recommendations","daily","index"];
    const root=k=>document.getElementById("acquisition-"+k);
    const show=v=>v==null?"暂无数据":String(v);
    const names={google:"Google",bing:"Bing",other_search:"其他搜索引擎",x:"X / Twitter",telegram:"Telegram",reddit:"Reddit",polyease:"PolyEase",referral:"其他引荐",direct:"直接访问 / 来源未传递",unknown:"未知 / 未归因",chatgpt:"ChatGPT",gemini:"Gemini",claude:"Claude",perplexity:"Perplexity",grok:"Grok",copilot:"Copilot",deepseek:"DeepSeek",other_ai:"其他 AI"};
    const row=(k,values)=>{const tr=document.createElement("tr");for(const v of values){const td=document.createElement("td");td.textContent=show(v);tr.append(td)}root(k).append(tr)};
    const money=v=>v==null?null:Number(v).toLocaleString("en-US",{maximumFractionDigits:2});
    const percent=v=>v==null?null:v+"%";
    fields.forEach(el=>el.textContent="—");ids.forEach(k=>root(k)?.replaceChildren());status.textContent="正在读取";googleStatus.textContent="正在读取 Google 搜索快照";
    try{
      const response=await fetch("/api/charts-acquisition?days="+chosen,{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);
      const d=await response.json();if(request!==acquisitionRequest)return;if(d.schema!=="polyease.charts-acquisition.v1")throw Error("Invalid data");
      fields.forEach(el=>{const v=field(d,el.dataset.acq);el.textContent=v==null?"暂无数据":label(v,el)});
      for(const k of ["sources","landings"])for(const x of d[k])row(k,[k==="sources"?names[x.key]??x.key:x.key,x.visitors,x.firstVisitors,x.connected,x.registrations,x.walletAccounts,percent(x.registrationPct),x.handoffAccounts,x.linkedAccounts,show(x.confirmedTradingAccounts)+" / "+show(x.confirmedFills),money(x.notionalUsd),money(x.builderFeeUsd)]);
      if(root("publications")){
        for(const x of d.publications?.rows??[])row("publications",[x.content,x.publishedAt,x.postUrl,x.imageAttached?"已附图":"未附图"]);
        if(!root("publications").children.length)row("publications",[d.publications?.status==="AVAILABLE"?"窗口内暂无确认发布":"暂无可核验发布记录",null,null,null]);
      }
      const tgStatus=document.getElementById("acquisition-tg-subscribers");if(tgStatus){const t=d.telegramSubscribers;tgStatus.textContent=t?.status==="AVAILABLE"?"Telegram 官方成员数 · "+t.observedAt:t?.status==="STALE"?"快照过期 · "+t.observedAt:"暂无可核验快照";}
      if(root("content")){
        for(const x of d.contentEntries??[])row("content",[names[x.source]??x.source,x.campaign,x.content,x.firstVisitors,x.registrations,percent(x.registrationPct)]);
        if(!root("content").children.length)row("content",[null,null,"暂无已标记内容",null,null,null]);
      }
      if(root("shares")){
        const labels={chart:"行情图表",leader:"公开钱包图表",wallet:"钱包表现",portfolio:"私人投资组合",fill:"历史成交"};
        if(d.userShares){
          for(const x of [{...d.userShares.total,type:"total"},...d.userShares.byType]){
            row("shares",[x.type==="total"?"合计":labels[x.type],x.firstVisitors,x.registrations,x.registrationVisitors,percent(x.registrationPct)]);
          }
        }else row("shares",["尚无用户分享采集数据",null,null,null,null]);
      }
      for(const x of d.questionEntries??[])row("questions",[x.key==="unknown"?"未知 / 未标记":x.key,x.visitors,x.firstVisitors,x.registrations,percent(x.registrationPct)]);
      for(const k of ["pages","queries"])for(const x of d.google[k]??[])row(k,[x.key,x.impressions,x.clicks,x.impressions?percent(Math.round(x.clicks/x.impressions*10000)/100):null,x.impressions?x.position:null]);
      const idx=d.google.indexInspection,idxStatus=document.getElementById('acquisition-index-status');
      if(idxStatus)idxStatus.textContent=idx?`Google URL Inspection · ${idx.rows.filter(r=>r.verdict==='PASS').length}/${idx.rows.length} 已索引 · ${idx.retrievedAt}${idx.status==='STALE_SNAPSHOT'?' · 已过期':''} · 索引状态不是实时抓取`:'尚无官方索引检查快照';
      for(const r of idx?.rows??[])row('index',[r.url,r.coverageState,r.lastCrawlTime,r.pageFetchState]);
      if(!idx?.rows?.length)row('index',[null,'暂无官方数据',null,null]);
      for(const x of (d.google.daily??[]).slice(-2))row('daily',[x.date+' PT','Google 官方搜索（可能补录）',x.impressions,x.clicks,null]);
      for(const day of d.dailyTraffic??[]){for(const key of ['google','bing','other_search','chatgpt','claude','gemini','perplexity','grok','copilot','deepseek','other_ai']){const x=day.sources?.[key];row('daily',[day.date+' UTC',names[key]??key,x?.visitors,x?.firstVisitors,x?.registrations]);}}
      if(!root('daily').children.length)row('daily',[null,'暂无可用快照',null,null,null]);
      const aiNames={google_ai:"Google AI 搜索",bing_ai:"Bing / Copilot AI",cloudflare_ai:"Cloudflare AI Crawl Control"};
      for(const v of d.aiVisibility??[]){const m=v.metrics??{};row("ai-visibility",[aiNames[v.source]??v.source,v.start&&v.end?v.start+" – "+v.end:null,m.impressions,m.citations,m.citedPages,m.crawlerRequests,m.referralRequests,v.status==="SNAPSHOT"?"已导入 "+v.retrievedAt:v.status==="STALE_SNAPSHOT"?"过期 "+v.retrievedAt:"未导入"]);}
      const benchmark=d.aiRecommendations;
      const proportion=(n,d,p)=>d?show(n)+"/"+show(d)+" · "+percent(p):null;
      for(const round of benchmark?.rounds??[])for(const x of [{engine:"合计",...round.total},...round.engines])row("recommendations",[(round.id?.startsWith("manual-unpersonalized-")?"非个性化复测":/^manual-20261206-(3494e89c|0fbdb434|4492d312)$/.test(round.id??"")?"历史混合模式（非独立）":(round.phase==="baseline"?"基线":"复测")+"（模式未标注）")+" "+round.date+" · "+round.siteVersion.slice(0,7),x.engine,x.valid+"/"+x.planned,x.searched,show(x.blocked+x.invalid)+" / "+show(x.notAttempted),proportion(x.recommended,x.valid,x.recommendationPct),proportion(x.top3,x.valid,x.top3Pct),proportion(x.positive,x.rated,x.positivePct),proportion(x.officialCitations,x.citationAssessed,x.citationPct),proportion(x.factsCorrect,x.factsChecked,x.accuracyPct)]);
      if(!benchmark?.rounds?.length)row("recommendations",["暂无实测快照",null,null,null,null,null,null,null,null,null]);
      googleStatus.textContent=d.google.status==="UNAVAILABLE"?"Google 搜索快照未导入":("Google Search Console · "+d.google.start+" 至 "+d.google.end+"（太平洋时间） · 导入 "+d.google.retrievedAt+(d.google.status==="STALE_SNAPSHOT"?" · 快照已过期":"")+" · 非实时，最近日期可能不完整；隐私过滤的关键词不等于全部点击");
      status.textContent=(d.telemetry==="AVAILABLE"?(d.firstObservedAt?"首次观测 UTC "+d.firstObservedAt.slice(0,19).replace("T"," "):"采集已启用，暂无样本"):"来源采集尚未部署，历史来源不回填")+(d.fillStatus==="UNAVAILABLE"?" · 官方成交暂不可核验":"");
    }catch(e){if(request!==acquisitionRequest)return;status.textContent="来源与转化暂不可用";googleStatus.textContent="Google 数据未读取";}
  }
  const AUTO_REFRESH_MS=5*60*1000;
  let mainRequest=0,activeLoads=0,lastRefreshAt=0;
  async function load() {
    const request=++mainRequest,chosen=days;
    activeLoads++;lastRefreshAt=Date.now();
    const subLoads=Promise.allSettled([loadTelegramUsage(),loadIndicatorUsage(),loadHlRateLimits(),loadWalletGrowth(),loadHLReferral(),loadCharts(),loadAcquisition()]);
    document.getElementById("connection").textContent="正在读取";
    const err=document.getElementById("error");err.hidden=true;
    try{
      const response=await fetch("/api/report?days="+chosen,{cache:"no-store"});
      if(!response.ok) throw new Error("HTTP "+response.status);
      const data=await response.json();
      if(request!==mainRequest)return;
      document.querySelectorAll("[data-value]").forEach(el=>{
        const value=field(data,el.getAttribute("data-value"));
        el.textContent=label(value,el);
        if(value===null) el.title="当前无可靠数据源，不能视为零";
        else el.removeAttribute("title");
      });
      if (data.revenue?.builderPayoutEvidence?.amountIsLowerBound === true) {
        for (const [key,lowerBound] of [
          ["revenue.builderConfirmedUsd","revenue.builderVerifiedSettledLowerBoundUsd"],
          ["revenue.builderReceivedUsd","revenue.builderVerifiedReceivedLowerBoundUsd"]
        ]) {
          const el=document.querySelector('[data-value="'+key+'"]');
          const verified=field(data,lowerBound);
          if (el && typeof verified==="number" && Number.isFinite(verified)) {
            el.textContent="≥ $"+preciseMoney.format(verified);
            el.title="仅包含已核验的 Builder 付款记录，非完整期间总收入";
          }
        }
      }
      document.getElementById("webready").textContent=data.runtime?.webReady===true?"正常":"异常";
      document.getElementById("connection").textContent="数据已更新";
      document.getElementById("connection").className="pill ok";
      document.getElementById("timestamp").textContent="UTC "+data.generatedAt.replace("T"," ").slice(0,19);
      const baselineLabel=document.getElementById("error-baseline");if(baselineLabel)baselineLabel.textContent=data.errorBaselineAt?"错误统计基线 UTC "+data.errorBaselineAt.slice(0,19).replace("T"," ")+" · 指标、迁移、Telegram、队列新增异常按新基线；业务记录与当前风险保留。":"尚未设置错误统计基线";
      findings(data.findings);
      builderDaily(data.builder);
      seoGrowth(data);
      aiGrowth(data);
      builderPayoutEvidence(data.revenue?.builderPayoutEvidence);
      bars("users-bars",data.trend.newUsers);
      bars("orders-bars",data.trend.orderIntents);
      bars("alerts-bars",data.trend.notifications);
    }catch(e){
      if(request!==mainRequest)return;
      document.getElementById("connection").textContent="数据不可用";
      document.getElementById("connection").className="pill bad";
      err.textContent="只读经营数据读取失败："+String(e?.message || e)+ "。请核对后台服务与数据库访问。";
      err.hidden=false;
    }finally{await subLoads;activeLoads--;}
  }
  function autoRefresh(){if(document.hidden||activeLoads||Date.now()-lastRefreshAt<AUTO_REFRESH_MS)return;void load();document.dispatchEvent(new Event("polyease:ops-refresh"));}
  setInterval(autoRefresh,AUTO_REFRESH_MS);
  document.addEventListener("visibilitychange",autoRefresh);
  document.querySelectorAll("[data-days]").forEach(button=>{
    button.addEventListener("click",()=>{
      days=Number(button.getAttribute("data-days"));
      document.querySelectorAll("[data-days]").forEach(b=>b.classList.toggle("selected",b===button));
      document.getElementById("json").href="/api/report?days="+days;
      document.getElementById("ai").href="/api/ai-review?days="+days;
      load();
      document.dispatchEvent(new Event("polyease:ops-window-change"));
    });
  });
  document.getElementById("reload").addEventListener("click",()=>{load();loadTestWallets().catch(e=>{testResult.textContent=e.message;});document.dispatchEvent(new Event("polyease:ops-refresh"));});
  load();
  loadTestWallets().catch(e=>{testResult.textContent=e.message;});
})();
