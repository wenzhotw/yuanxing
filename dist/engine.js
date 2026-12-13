// Pure, deterministic functions. All amounts use NT$10,000. D1 is the first planning day.
(function (global) {
  'use strict';
  const example = '我錄取了密西根大學 Ross MBA，讀書大約需要 700 萬。爸媽存了 200 萬，我自己有 30 萬，還差 470 萬，而且只剩 21 天要備齊財力證明。銀行說學貸最多 100 萬、要保證人、8 週才核貸。我爸有股票，那是他的退休金，家裡也有保單。我該怎麼安排？';
  const defaults = Object.freeze({
    school:'密西根大學 Ross MBA', target:700, self:30, deposit:200, days:21,
    loan:100, approval:56, accepts:false, paid:false, budget:null, stocks:600, policy:200,
    preference:'protect', floor:40
  });
  const rules = Object.freeze({loan:.02, policy:.04, sale:.05, fee:.0044, pledge:.035,
    advance:.6, ltv:.75, margin:1.3, buffer:5, review:6, decision:3});
  const roles = {loan:'銀行',policy:'保險',sale:'證券',pledge:'證券'};
  const names = {loan:'留學貸款',policy:'保單借款',sale:'賣出持股',pledge:'股票質押'};
  const round = (n, places=2) => Math.round((n + Number.EPSILON) * 10 ** places) / 10 ** places;
  const units = n => n.toLocaleString('zh-TW',{maximumFractionDigits:2});
  const gap = (target, available) => round(Math.max(0,target-available));
  function understand(text) {
    // This parser only recognises the case vocabulary. Unknown fields must be confirmed manually.
    const s = text.normalize('NFKC').replace(/(\d),(?=\d{3})/g,'$1').replace(/\s+/g,' ');
    const found = {};
    const school = s.match(/(?:錄取(?:了)?|就讀|申請到|要去|考上|我要去)\s*([^,。!！?？、\n]{2,46}?)(?:[,.。!！?？、]|$)/);
    if(school) found.school = school[1].trim().replace('Ross 的 MBA','Ross MBA').replace('密西根 Ross','密西根大學 Ross');
    function amount(key, label) {
      const match = s.match(new RegExp('(?:'+label+')' + '[^0-9,。;、]{0,12}?([0-9]+(?:\\.[0-9]+)?)\\s*(萬|元)'));
      if(match) found[key] = round(Number(match[1])/(match[2]==='元'?10000:1));
    }
    amount('target','需要|所需|預算|目標|費用|學費|總共要|總額|財力證明(?:金額)?(?:要|為|是|約)');
    amount('self','我自己|本人|自己|我的存款|我有|我存|個人存款');
    amount('deposit','爸媽|父母|家長|定存|家裡存');
    amount('loan','學貸|留學貸款');
    amount('statedGap','還差|缺口|差額');
    const days = s.match(/(?:剩下?|期限|還有|限時|必須在|要在|倒數|只有|距離)\D{0,5}?(\d+)\s*(天|日|週)/) || s.match(/(\d+)\s*(天|日|週)(?:內|要|後要)/);
    const approval = s.match(/(\d+)\s*(週|周|天|日)[^，,。]{0,5}?(?:核貸|核准)/) || s.match(/(?:核貸|核准)[^\d,。]{0,6}(\d+)\s*(週|周|日|天)/);
    if(days) found.days = +days[1]*(days[2]==='週'?7:1);
    if(approval) found.approval = +approval[1]*(/[週周]/.test(approval[2])?7:1);
    if(/不接受核貸|只(?:收|計|接受)(?:已入帳)?存款/.test(s)) found.accepts = false;
    else if(/(?:可用|接受|承認)核貸證明/.test(s)) found.accepts = true;
    if(/不想質押|不質押|不要追繳|避免追繳/.test(s)) found.preference='avoid';
    else if(/退休|少賣|保留持股/.test(s)) found.preference='protect';
    else if(/成本最低|費用最低/.test(s)) found.preference='cost';
    found.sources = [/(學貸|留學貸款)/, /定存|爸媽存|父母存/, /保單|保險/, /持股|股票|台股/]
      .flatMap((re,i)=>re.test(s)?[['學貸','定存','保單','持股'][i]]:[]);
    return found;
  }
  function milestones(days) {
    return {decision:rules.decision, funds:days-rules.buffer-rules.review, proof:days-rules.buffer, due:days};
  }
  // Each worker receives a scoped payload. Never give another subsidiary's raw balances to a worker.
  function dispatch(input, consent) {
    if(!consent.share||!consent.reviewed) return {};
    return {
      bank:{loan:input.loan,approval:input.approval,paid:input.paid,
        ...(consent.deposit?{deposit:input.deposit}:{})},
      ...(consent.policy?{insurance:{policy:input.policy}}:{}),
      ...(consent.stocks?{securities:{stocks:input.stocks}}:{})
    };
  }
  function bank({loan,approval,paid,deposit=0}) {
    return {deposit, cards:[{id:'loan',limit:loan,rate:rules.loan,days:approval,
      timing:paid?'模擬核貸當日撥款':'核貸時間，撥款日未定',condition:'小安提出申請，需保證人',
      risk:paid?'仍須確認學貸用途與還款條件。':'核貸與撥款時間可能不同，須確認學校採認方式。',
      source:'提案第 11、18 頁 · 學貸條件與撥款假設'}]};
  }
  function insurance({policy}) {
    return [{id:'policy',limit:round(policy*rules.ltv),rate:rules.policy,days:7,
      timing:'約 3 至 5 個營業日',condition:'要保人本人申請，額度按保價金 75% 估算',
      risk:'未繳利息可能侵蝕保障，借款本息超出保價金有停效風險。',source:'提案第 11、18 頁 · 保單借款試算'}];
  }
  function securities({stocks}) {
    return [{id:'sale',limit:stocks,rate:rules.sale,fee:rules.fee,days:4,
      timing:'含下單及 T+2 交割',condition:'持有人本人決定，試算假設另備交易費用',
      risk:'可能在低點賣出，退休持股與未來收益會減少。',source:'提案第 11、18 頁 · 交割與成本假設'},
    {id:'pledge',limit:round(stocks*rules.advance),rate:rules.pledge,days:7,
      timing:'約 3 至 5 個營業日',condition:'持有人本人申請，額度按市值 60% 估算',
      risk:'示意維持率低於 130% 時可能被追繳，未補足有遭處分風險。',source:'提案第 11、18 頁 · 質押成數與維持率假設'}];
  }
  function recordCards(result) {
    return result.map(c=>({...c,owner:roles[c.id],name:names[c.id]}));
  }
  function funding(input, deposit, cards) {
    const available=round(input.self+deposit), missing=gap(input.target,available);
    const limits=Object.fromEntries(cards.map(c=>[c.id,c.limit]));
    if(!missing) return {available,missing,combos:[['S',{}]]};
    const loan=Math.min(limits.loan||0,missing), p=Math.min(limits.policy||0,missing);
    // An absent authorisation never becomes permission to fall back to the same asset.
    const combos = [
      ['A',{loan,sale:round(missing-loan)}],
      ['B',{sale:missing}],
      ['C',{policy:p,sale:round(missing-p)}],
      ['D',{policy:p,pledge:round(missing-p)}]
    ];
    return {available,missing,combos};
  }
  function inspect(cards,consent,actions=[]) {
    const allowed = {loan:consent.share,policy:consent.policy,sale:consent.stocks,pledge:consent.stocks};
    return [
      ['跨公司資料共享',!!consent.share,'學生同意本次目的與最小必要資料範圍。'],
      ['家長資產授權',!!consent.share && !!consent.reviewed && cards.every(c=>allowed[c.id]),'家長已回覆，未授權項目不派工。'],
      ['費用、來源與風險',!!cards.length && cards.every(c=>c.source&&c.risk&&c.condition&&Number.isFinite(c.rate)&&c.days>0&&c.limit>=0),'逐卡檢查來源、費用、依賴條件、時程和風險。'],
      ['責任歸屬',!!cards.length && cards.every(c=>c.owner&&c.owner===roles[c.id]) && actions.every(t=>t.owner&&t.source),'每張建議卡與行動均有明確負責單位。'],
      ['人工決策',actions.every(t=>!t.execute),'不串接下單、借貸、核保或付款，僅記錄模擬進度。']
    ];
  }

  function coordinate(input, cards, amounts, id, dates) {
    const byId=Object.fromEntries(cards.map(c=>[c.id,c]));
    const lines=Object.entries(amounts).filter(([,n])=>n>0);
    const issues=[];
    // Prevent duplicate plans when one source alone would cover the whole gap.
    if(id==='A'&&!amounts.loan) issues.push('沒有可用的學貸額度。');
    if((id==='C'||id==='D')&&!amounts.policy) issues.push(byId.policy?'保單無可借額度。':'保單未授權。');
    if(id==='D'&&amounts.policy&&!amounts.pledge) issues.push('保單已足額，與 C 案相同。');
    let annual=0,fee=0,arrival=0;
    for(const [key,n] of lines) {
      const c=byId[key];
      if(!c) { issues.push(names[key]+'未授權。'); continue; }
      if(n>c.limit) issues.push(c.name+'超出額度 '+units(round(n-c.limit))+' 萬。');
      const when=key==='loan'?c.days:dates.decision+c.days;
      arrival=Math.max(arrival,when);
      if(key==='loan') {
        const limit=input.accepts?dates.proof:dates.funds;
        if(when>limit) issues.push('核貸要到 D'+when+'，超過 D'+limit+' 的'+(input.accepts?'備件':'到帳')+'期限。');
        else if(!input.accepts&&!input.paid) issues.push('只計已入帳存款，學貸撥款日尚未確定。');
      } else if(when>dates.funds) issues.push(c.name+'最快 D'+when+'，超過 D'+dates.funds+' 的到帳期限。');
      annual+=n*c.rate;
      fee+=n*(c.fee||0);
    }
    const total=round(annual+fee,4);
    const retained=byId.sale?round(byId.sale.limit-(amounts.sale||0)):null;
    const pct=byId.sale?.limit?round(100*retained/byId.sale.limit,1):null;
    const preferenceIssue=input.preference==='protect'&&amounts.sale&&pct<input.floor?
      '僅保留 '+Math.round(pct)+'% 持股，低於家長設定的 '+input.floor+'%。':
      input.preference==='avoid'&&amounts.pledge?'質押有追繳風險，與家長偏好不同。':'';
    const over=input.budget!==null && total>input.budget;
    const status=issues.length?'blocked':over?'budget':preferenceIssue?'reserve':'ready';
    const reason=issues.length?issues.join(' '):over?'超出首年預算 '+units(input.budget)+' 萬。':preferenceIssue;
    const maintenance=amounts.pledge&&byId.sale?byId.sale.limit/amounts.pledge:0;
    const risk=lines.map(([k])=>byId[k]?.risk).filter(Boolean).join(' ');
    return {id,amounts,lines,annual:round(annual,4),fee:round(fee,4),total,retained,pct,arrival,
      title:lines.map(([k])=>names[k]).join('＋')||'現有存款',
      risk: risk||'核對存款證明上的戶名、金額與提交日期。',maintenance,status,reason,
      selectable:status==='ready'||status==='reserve'};
  }
  function analyze(input, consent) {
    const tasks=dispatch(input,consent);
    const dates=milestones(input.days);
    const b=tasks.bank?bank(tasks.bank):{deposit:0,cards:[]};
    const cards=recordCards([...b.cards,...(tasks.insurance?insurance(tasks.insurance):[]),
      ...(tasks.securities?securities(tasks.securities):[])]);
    const checks=inspect(cards,consent);
    const passed=checks.every(c=>c[1]);
    const {available,missing,combos}=funding(input,b.deposit,cards);
    const plans=passed?combos.map(([id,amounts])=>coordinate(input,cards,amounts,id,dates)):[];
    const ranked=plans.filter(p=>p.selectable).sort((a,b)=>
      Number(a.status==='reserve')-Number(b.status==='reserve')||a.total-b.total);
    return {cards,dates,checks,passed,available,missing,plans,ranked,scopes:Object.keys(tasks)};
  }
  function roadmap(input, consent, confirmedId) {
    const a=analyze(input,consent);
    const plan=a.ranked.find(p=>p.id===confirmedId);
    if(!plan) return [];
    const d=a.dates,tasks=[];
    const letter=Boolean(plan.amounts.loan&&input.accepts&&(!input.paid||input.approval>d.funds));
    const add=(id,start,end,title,owner,person,source,extra={})=>tasks.push({id,start,end,title,owner,person,source,...extra});
    add('consent',1,2,'確認授權範圍與偏好','平台','小安與家長','本次授權紀錄',{fixed:true});
    add('decision',2,d.decision,'確認資金缺口與方案 '+plan.id,'財務規劃','家長','方案比較與家長確認紀錄',{fixed:true});
    for(const [key,n] of plan.lines) {
      const card=a.cards.find(c=>c.id===key);
      const loan=key==='loan';
      const end=loan?card.days:d.funds;
      const label=loan?(letter?'取得學貸核貸證明':'核對學貸入帳'):card.name;
      add(key,loan?1:4,end,label+' '+units(n)+' 萬',card.owner,
        loan?'小安、保證人':key==='policy'?'要保人（家長）':'持股家長',card.source,{amount:n});
    }
    if(!plan.amounts.loan&&input.loan>0&&a.missing>0)
      add('later',1,Math.min(7,d.funds),'另送學貸申請 '+units(input.loan)+' 萬','銀行','小安、保證人','提案第 13 頁 · 後續繳費備用，不計入本次缺口',{optional:true});
    // The letter can arrive independently of the deposit check. Only submission requires both.
    const cash=plan.lines.map(([k])=>k).filter(k=>k!=='loan'||!letter);
    add('verify',d.funds+1,d.funds+2,letter?'確認存款部分已入帳':'確認入帳及證明文件','監控','小安與家長','各資金來源回報與核貸文件',{requires:cash});
    add('proof',d.funds+3,d.proof,'集中資金並開立存款證明','銀行','存款人','情境設定中的學校採認條件',{requires:['verify']});
    add('submit',d.proof+1,d.due,letter?'提交存款與核貸證明':'提交財力證明','平台提醒','小安','情境設定中的校方期限',{requires:letter?['proof','loan']:['proof']});
    return inspect(a.cards,consent,tasks).every(c=>c[1])?tasks:[];
  }
  function taskStatus(task, progress, event) {
    if(task.fixed) return '完成';
    if(event?.hold && (task.requires || task.id===event.lateId)) return '待核對';
    if(task.requires?.some(key=>!progress.has(key))) return '待前項';
    if(progress.has(task.id)) return '完成';
    return task.optional?'選做':'待辦';
  }
  function clearDependents(tasks, progress, key){
    progress.delete(key);
    for(const task of tasks){
      if(task.requires?.includes(key) && progress.has(task.id))clearDependents(tasks,progress,task.id);
    }
  }
  function monitor(input, plan, event) {
    if(event==='late') {
      const late=plan.lines.find(([k])=>k!=='loan')||plan.lines[0];
      return late?{lateId:late[0],title:names[late[0]]+'延誤',message:'待核對 '+units(late[1])+' 萬。暫停開立存款證明，先由'+roles[late[0]]+'確認到帳時間，再由家長重新比較可行來源。',hold:true}:null;
    }
    if(event==='paid' && input.loan && !plan.amounts.loan && plan.id!=='S') return {title:'後續學貸已撥款',message:'另列 '+units(input.loan)+' 萬作為後續學年費用。本次財力證明不重複計入，提前還款須先確認用途限制。'};
    if(event==='market' && plan.maintenance) {
      const ratio=plan.maintenance*.65;
      const need=round(Math.max(0,rules.margin-ratio)*plan.amounts.pledge);
      return {title:'模擬股價下跌 35%',message:'維持率變為 '+round(100*ratio,1)+'%。'+(need?'低於示意門檻，擔保品市值距 130% 還差 '+units(need)+' 萬。請持有人向券商確認並重評方案。':'仍在示意門檻之上，持續追蹤。'),hold:need>0};
    }
    return null;
  }
  const api = {example,defaults,rules,names,roles,units,round,gap,understand,dispatch,analyze,inspect,roadmap,monitor,taskStatus,clearDependents};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else global.FinPath=api;
})(globalThis);
