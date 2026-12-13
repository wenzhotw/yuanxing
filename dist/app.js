
'use strict';
const E=window.FinPath;
const {round,units}=E;
const $=s=>document.querySelector(s);
const main=$('#main'),dialog=$('#dialog');
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
  home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  plan:'M4 19v-7h5v7zm11 0V5h5v14zM2 22h20M2 7h8M6 3v8',
  compare:'M3 20V9h6v11zm12 0V4h6v16z',
  calendar:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3zm1-3v6m10-6v6M3 11h18m-12 5 2 2 4-4',
  pulse:'M2 12h5l3-9 4 18 3-9h5',
  history:'M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v6l4 2',
  adjust:'M3 6h5m4 0h9M3 18h10m4 0h4M3 12h12m4 0h2M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-2 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  edit:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zm10-10 4 4M13 21h8',
  grad:'m1 9 11-5 11 5-11 5zm5 3v5q6 5 12 0v-5m4-2v7',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0m-9-5v5l4 2.5',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  bank:'M2 9h20L12 3Zm2 9h16M2 21h20M5 9v9m5-9v9m4-9v9m5-9v9',
  policy:'M12 2c3 2 6 3 9 3 0 10-2 13-9 17C5 18 3 15 3 5c3 0 6-1 9-3ZM8 12l3 3 5-6',
  stock:'M3 3v18h18M6 15l5-6 4 3 6-8m-6 0h6v6',
  check:'m5 12 4.5 4.5L19 7',
  lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 0 1 10 0v3m-5 4v3',
  close:'M5 5l14 14M5 19 19 5',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.4',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-1a8 6 0 0 1 16 0v1',
  users:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20a8 5 0 0 1 16 0M17 5a3 3 0 0 1 0 6m2 4q3 1 3 5',
  doc:'M5 2h10l5 5v15H5zM14 2v6h6M9 12h7m-7 5h7',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3m-12-3h12v7H6zm11-2h1',
  spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6',
  pie:'M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9.5 9.5 0 0 0-8-8Z',
  layers:'m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5',
  undo:'M3 10h11a6 6 0 0 1 0 12H9M3 10 9 4M3 10l6 6',
  down:'m6 9 6 6 6-6',
  alert:'M12 3 2 21h20zM12 10v4m0 3v.5',
  fly:'m2 10 20-8-8 20-3-9zM11 13 22 2'
};
const I=(id,size=19)=>`<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
const btn=(id,txt,icon='',cl='secondary',extra='')=>`<button type="button" class="${cl}" data-act="${id}" ${extra}>${icon?I(icon,18):''}${txt}</button>`;
const tag=(txt,kind='')=>`<span class="tag ${kind}">${txt}</span>`;
const tabs=[['home','規劃總覽','home'],['compare','方案比較','compare'],['schedule','行動時程','calendar'],['log','協作紀錄','history']];
const agencies=[['bank','銀行','留學貸款與核貸時程','bank'],['policy','保險','保單借款與家庭保障','policy'],['stocks','證券','持股變現與質押風險','stock']];
const prefs={protect:'優先保留退休持股',avoid:'避免質押追繳風險',cost:'優先比較首年成本'};
const rate=n=>units(round(n*100))+'%';
const money=n=>`${units(n)} 萬`;
const cost=n=>n.toFixed(1);
let model,toastTimer,editingText;
function start(){
  model={view:'home',input:{...E.defaults},story:E.example,consent:{},confirmed:null,choice:null,progress:new Set(),event:null,log:[]};
  record('情境理解','建立留學情境檔，家長資產待本人確認。');
}
const m=()=>model.input;
const approved=()=>Boolean(model.consent.share&&model.consent.reviewed);
const analysis=()=>E.analyze(m(),model.consent);
const roadmap=()=>E.roadmap(m(),model.consent,model.confirmed);
const selected=()=>analysis().ranked.find(p=>p.id===model.confirmed);
const flag=(key)=>model.consent[key]?'已授權':'未授權';
function record(agent,detail){
  model.log.unshift({agent,detail,time:new Date().toLocaleTimeString('zh-TW',{hour12:false})});
}
function notify(text){
  if(dialog.open){
    let target=$('#dialogNotice');
    if(!target){
      target=document.createElement('div');
      target.id='dialogNotice';target.setAttribute('role','alert');
      dialog.insertBefore(target,$('.dialog-actions'));
    }
    target.textContent=text;return;
  }
  $('#toast').textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{$('#toast').textContent='';},3600);
}
function clearDecision(){
  model.confirmed=model.choice=model.event=null;
  model.progress.clear();
}
function removeAccess(){
  clearDecision();
  model.consent={};
  record('合規守門','已撤回授權並移除分析結果，僅保留事件紀錄。');
}
function evaluate(){
  const a=analysis();
  record('派工協調',`本次定存${flag('deposit')}、保單${flag('policy')}、持股${flag('stocks')}。`);
  for(const [,name] of agencies){
    const cards=a.cards.filter(c=>c.owner===name);
    if(cards.length) record(name,cards.map(c=>c.name).join('、')+'完成試算，回傳建議卡。');
  }
  record('財務規劃','依本次授權範圍計算缺口及資金組合。');
  record('整合協調',`已核對到位期限、偏好、首年成本及風險。可選 ${a.ranked.length} 案。`);
  record('合規守門',a.passed?'五項原型檢查通過，等待家長決定。':'檢查未通過，停止顯示方案。');
}
function render(view=model.view,top=true){
  model.view=view;
  $('#nav').innerHTML=tabs.map(([id,title,icon])=>btn(id,title,icon,'navlink',view===id?'aria-current="page"':'')).join('');
  $('#tools').innerHTML=btn('settings','<span>模擬設定</span>','adjust','secondary small','aria-label="模擬設定"')+
    `<span class="divider"></span><button class="persona" data-act="about" aria-label="小安的案例說明"><span>安</span><b>小安</b>${I('down',16)}</button>`;
  main.innerHTML=({home,compare,schedule,log:activity}[view])();
  if(top){window.scrollTo(0,0);main.focus({preventScroll:true});}
}
function modal(title,body,actions='',cls=''){
  dialog.className=cls;
  dialog.innerHTML=`<div class="dialog-title"><h2 id="dialogTitle">${title}</h2>${btn('close','','close','icon-btn','aria-label="關閉"')}</div>
    <div class="dialog-body">${body}</div>${actions?`<div class="dialog-actions">${actions}</div>`:''}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('.dialog-body').scrollTop=0;
}
function note(text,warning=false){return `<div class="note${warning?' warning':''}">${I(warning?'alert':'info',18)}<div>${text}</div></div>`;}
function hero(){
  return `<section class="hero">
    <div class="scene" aria-hidden="true"></div>
    <div class="hero-text">
      <div class="eyebrow">${I('grad',21)} 出國準備期</div>
      <h1>小安的留學計畫</h1>
      <div class="facts"><span>${I('bank',18)}${escapeHTML(m().school)}</span><i></i><span>${I('clock',18)}財力證明倒數 <strong>${m().days} 天</strong></span></div>
      ${btn('edit','編輯情境','edit','secondary edit')}
    </div></section>`;
}
function ring(a,b,total){
  const pct=Math.min(100,Math.round((a+b)*100/total)), x=Math.min(a,total)/total*100,y=Math.min(b/total*100,100-x);
  const arc=(part,start,color)=>part>0?`<circle cx="104" cy="104" r="86" pathLength="100" stroke="${color}" stroke-dasharray="${Math.max(part*.9,part-.55)} 100" stroke-dashoffset="${-start}" />`:'';
  return `<div class="donut"><svg viewBox="0 0 208 208" aria-hidden="true">
    <g fill="none" stroke-width="28" transform="rotate(-90 104 104)">${arc(x,0,'#3265f4')}${arc(y,x,'#23bca4')}${arc(100-x-y,x+y,'#e6ebf5')}</g></svg>
    <div><strong>${pct}<small>%</small></strong><span>${approved()?'已確認':'預計備妥'}</span></div></div>`;
}
function overview(){
  const p=m(), on=approved(), deposit=on&&!model.consent.deposit?0:p.deposit;
  const missing=E.gap(p.target,p.self+deposit);
  return `<section class="panel overview">
    <div class="title-row"><h2>資金概況</h2><span class="muted meta">單位為新台幣萬元</span></div>
    <div class="balance">
      ${ring(deposit,p.self,p.target)}
      <div class="figures">
        <div class="goal"><span>財力證明目標</span><strong>${units(p.target)} <small>萬</small></strong></div>
        <div><span><i class="dot blue"></i>家長定存</span>${on&&!model.consent.deposit?'<small>未授權</small>':`<b>${money(deposit)}</b>`}</div>
        <div><span><i class="dot green"></i>個人存款</span><b>${money(p.self)}</b></div>
        <div class="gap"><span><i class="dot"></i>${on?'待補資金':'預估資金缺口'}</span><strong>${units(missing)} <small>萬</small></strong></div>
      </div>
    </div>
    <div class="hint">${I(on?'policy':'info',17)}${on?'僅計入本次已授權的家長定存與個人存款。':'依小安自述估算，家長資產需本人授權後才能納入方案。'}</div>
  </section>`;
}
function steps(){
  const on=approved(), chosen=!!model.confirmed, done=chosen&&roadmap().every(t=>t.fixed||t.optional||model.progress.has(t.id));
  const step=done?4:chosen?3:on?2:1;
  const list=['確認留學情境','家長授權與偏好','比較資金方案','執行行動時程'];
  const action=step===1?['consent','模擬家長授權','users']:step===2?['compare','查看方案比較','compare']:['schedule','查看行動時程','calendar'];
  return `<section class="panel progress">
    <div class="title-row"><h2>規劃進度</h2><span class="count">${step} <span>/ 4</span></span></div>
    <ol>${list.map((title,i)=>`<li class="${step>i?'past':step===i?'now':''}"><span class="stepno">${step>i?I('check',16):i+1}</span>${title}${step===i?tag(i===1?'待授權':i===2?'待選擇':'進行中','blue'):step>i?`<span class="complete">已完成</span>`:''}</li>`).join('')}</ol>
    ${btn(...action,'primary wide')}</section>`;
}
function agentCards(){
  const on=approved(),a=analysis();
  return `<section class="agents"><div class="title-row"><h2>跨公司協作</h2>${btn('log','協作紀錄','pulse','link')}</div>
    <div class="grid3">${agencies.map(([key,name,desc,icon])=>{
      const active=on&&(key==='bank'||model.consent[key]);
      const cards=active?a.cards.filter(c=>c.owner===name):[];
      return `<button class="panel agency ${key}" data-act="agency-${key}"><span class="tile">${I(icon,26)}</span>
      <span class="agency-main"><span><b>${name} Agent</b>${tag(active?'已回傳':on?'未授權':'待授權',active?'success':'quiet')}</span>
      <span class="desc">${active?cards.map(c=>c.name+' '+money(c.limit)).join('、'):desc}</span></span></button>`;
    }).join('')}</div></section>`;
}
function home(){
  return hero()+`<div class="grid2">${overview()}${steps()}</div>`+agentCards()+
    `<section class="footline">${btn('story','查看情境檔','doc','link')}${btn(approved()?'consent':'settings',approved()?'管理授權':'調整試算條件',approved()?'policy':'adjust','link')}</section>`;
}


const fields={
  school:['留學目標',0,0],target:['財力證明目標（萬）',1,100000],days:['提交期限（天）',15,120],
  self:['個人存款（萬）',0,100000],deposit:['家長定存（萬）',0,100000],loan:['學貸上限（萬）',0,10000],
  approval:['核貸時間（天）',1,365],budget:['首年總成本上限（萬）',0,100000],
  stocks:['退休持股市值（萬）',0,100000],policy:['保單價值準備金（萬）',0,100000],floor:['最低保留持股（%）',0,100]
};
function field(key,value=m()[key]){
  const [name,min,max]=fields[key];
  const attr=key==='school'?'type="text" maxlength="46"':`type="number" min="${min}" max="${max}" step="${['days','approval','floor'].includes(key)?1:.01}"`;
  return `<label class="field ${key==='school'?'span2':''}">${name}<input name="${key}" ${attr} value="${escapeHTML(value??'')}" ${key==='budget'?'placeholder="不限"':'required'}></label>`;
}
const prefSelect=(pref=m().preference)=>`<label class="field">家長偏好<select name="preference">${Object.entries(prefs).map(([k,v])=>`<option value="${k}" ${k===pref?'selected':''}>${v}</option>`).join('')}</select></label>`;
function formData(){
  const f=$('#form');
  if(!f.reportValidity())return null;
  const result={};
  for(const [key,raw] of new FormData(f)){
    if(key==='school'&&!raw.trim()){ notify('請填寫留學目標');return null; }
    result[key]=key==='school'||key==='preference'?raw.trim():raw===''?null:Number(raw);
  }
  return result;
}
function edit(){
  editingText=model.story;
  modal('編輯留學情境',`<div class="title-row"><label for="story">用一段話說明需求</label>${btn('sample','載入小安案例','','link')}</div>
    <textarea id="story" rows="5" maxlength="800" placeholder="例如，我錄取了密西根大學 Ross MBA，需要 700 萬⋯⋯">${escapeHTML(model.story)}</textarea>
    <div class="title-row"><span class="muted meta">使用虛構資料。解析原文會覆蓋下方對應欄位。</span>${btn('parse','重新解析','spark','secondary small')}</div>
    <div id="parsed" aria-live="polite"></div>
    <form id="form" class="fields">${['school','target','days','self','deposit','loan','approval'].map(k=>field(k)).join('')}${prefSelect()}
    <label class="span2 inline-check"><input name="accepts" type="checkbox" ${m().accepts?'checked':''}>學校接受核貸證明</label></form>
    <p class="muted meta">此原型支援 15 至 120 天的準備期。更改情境後需重新授權，原方案與進度會清除。</p>
    <div class="note">${I('spark',18)}<div><b>其他待確認需求</b><br>學校保險要求、換匯時機、保單借款對家庭保障的影響。</div></div>`,
    btn('close','取消','','ghost')+btn('applyEdit','確認情境','','primary'),'roomy');
}
function parse(){
  const text=$('#story').value, f=$('#form'),data=E.understand(text);
  const missing=[];
  for(const el of f.elements){
    if(!el.name)continue;
    if(el.name==='accepts'){
      if(data.accepts!==undefined)el.checked=data.accepts;
      continue;
    }
    if(data[el.name]!==undefined)el.value=data[el.name];
    else missing.push(el.name==='preference'?'家長偏好':fields[el.name][0].split('（')[0]);
  }
  const delta=E.gap(+f.elements.target.value,+f.elements.self.value + +f.elements.deposit.value);
  const diff=data.statedGap!==undefined&&data.statedGap!==delta;
  $('#parsed').innerHTML=note(`預估缺口 ${money(delta)}。${diff?'與文字所述的 '+money(data.statedGap)+' 不符，以欄位計算為準。':''}辨識到的來源為${data.sources.join('、')||'未指定'}。${missing.length?'下列欄位沿用表單，請核對「'+missing.join('、')+'」。':'請核對下方欄位。'}`,diff);
  editingText=text;
}
function settings(){
  modal('模擬設定',`<p class="muted">用同一個案例，測試校方規定、核貸速度和家庭預算的影響。</p>
    <div class="presets">${btn('usual','提案條件','','secondary small')}${btn('fast','7 天核貸，接受證明','','secondary small')}${btn('cap','首年限 20 萬','','secondary small')}</div>
    <form id="form">
      <div class="fields">${['days','approval','loan','budget'].map(k=>field(k)).join('')}</div>
      ${toggle('accepts','學校接受核貸證明','必須在備妥文件前取得核貸證明。',m().accepts)}
      ${toggle('paid','模擬核貸當日已撥款','關閉時，核貸日與實際撥款日分開判斷。',m().paid)}
    </form>
    <div class="muted meta">設定改變後會重新比較方案，清除已選方案和進度。資產授權範圍保持不變。</div>
    ${btn('assumptions','查看費率和排程假設','info','link')}`,
    btn('reset','重設案例','undo','ghost')+btn('applySettings','套用設定','','primary'));
}
function toggle(key,title,explanation,checked,icon=''){
  return `<label class="permission">${icon?`<span class="tile">${I(icon,22)}</span>`:''}<span><b>${title}</b><small>${explanation}</small></span><input type="checkbox" name="${key}" ${checked?'checked':''}></label>`;
}
function consent(){
  const c=model.consent;
  modal('家長授權與偏好',`<p class="muted">同一台裝置模擬小安與家長操作。只用於這次留學試算，隨時可以撤回。</p>
    <form id="form">
      <div class="section-label">學生同意</div>
      ${toggle('share','小安同意跨公司分析','只傳遞必要的試算條件，不會發送真實資料。',c.share,'user')}
      <div class="section-label title-row">家長可授權的項目${btn('selectAll','全選家長項目','','link')}</div>
      ${toggle('deposit','銀行 · 定存','將家長定存計入可用資金。',c.deposit,'bank')}
      ${toggle('policy','保險 · 保單','用保單價值準備金估算借款上限。',c.policy,'policy')}
      ${toggle('stocks','證券 · 持股','用退休持股市值試算變現和質押。',c.stocks,'stock')}
      <div class="fields" id="preference">${prefSelect()}${field('floor')}</div>
      <details><summary>調整家長的模擬資產</summary><div class="fields">${['deposit','policy','stocks'].map(k=>field(k).replace('name="'+k+'"','name="value-'+k+'"')).join('')}</div>
      <p class="muted meta">只有勾選授權的資產才會派給對應的公司。沒有勾選也可以查看限制。</p></details>
    </form>
    <div id="consentHint" role="alert"></div>`,
    (approved()?btn('revoke','撤回全部授權','','danger'):btn('deny','家長不同意','','ghost'))+btn('analyze','確認並分析','policy','primary'),'roomy');
  preferenceChanged();
  updateSelectionLabel();
}
function updateSelectionLabel(){
  const all=[...$('#form').querySelectorAll('input[type=checkbox]:not([name=share])')].every(el=>el.checked);
  $('[data-act=selectAll]').textContent=all?'取消全選':'全選家長項目';
}
function preferenceChanged(){
  const f=$('#form');
  const off=f.elements.preference.value!=='protect';
  f.elements.floor.disabled=off;
  f.elements.floor.parentElement.hidden=off;
}
function authorize(denied=false){
  const f=$('#form');
  if(!f.elements.share.checked){
    $('#consentHint').innerHTML=note('請先由小安確認是否同意分析。未同意前，系統不會派工。',true);
    f.elements.share.focus();return;
  }
  if(!f.reportValidity())return;
  const c={share:true,reviewed:true};
  const changed={preference:f.elements.preference.value,floor:Number(f.elements.floor.value)};
  for(const k of ['deposit','stocks','policy']){
    c[k]=!denied&&f.elements[k].checked;
    if(c[k]) changed[k]=Number(f.elements['value-'+k].value);
  }
  if(!approved()||Object.keys(c).some(k=>model.consent[k]!==c[k])||Object.keys(changed).some(k=>m()[k]!==changed[k])){
    clearDecision();
    model.input={...m(),...changed};
    model.consent=c;evaluate();
  }
  dialog.close();render('compare');
}
function saveForm(editing){
  if(editing&&editingText!==$('#story').value){
    parse();notify('已解析新文字，請核對後再次確認。');return;
  }
  const updates=formData();
  if(!updates)return;
  updates.accepts=$('#form').elements.accepts.checked;
  if(!editing){
    updates.paid=$('#form').elements.paid.checked;
  }
  const changed=Object.entries(updates).some(([k,v])=>m()[k]!==v)||(editing&&model.story!==editingText);
  if(changed){
    if(editing){
      if(approved())removeAccess();
      model.story=editingText;
    } else clearDecision();
    model.input={...m(),...updates};record('情境理解',editing?'已更新情境檔，等待授權。':'已更新模擬設定。');
    if(approved())evaluate();
  }
  dialog.close();
  render(editing?'home':approved()?'compare':model.view);
  if(changed)notify(approved()?'已依新條件重新比較方案':'情境設定已更新');
}
function infoList(pairs){
  return `<dl>${pairs.map(([title,val])=>`<div><dt>${title}</dt><dd>${val}</dd></div>`).join('')}</dl>`;
}
function story(){
  const p=m(),on=approved();
  modal('共享情境檔',`<p class="muted">情境理解 Agent 依示範關鍵字辨識，以下欄位以手動確認和模擬設定為準。</p>`+infoList([
    ['留學目標',`${escapeHTML(p.school)}，目標 ${money(p.target)}`],
    ['可用資金',`個人存款 ${money(p.self)}，家長定存${on&&!model.consent.deposit?'未授權':money(p.deposit)+(on?'':'（自述）')}`],
    ['提交期限',`在 D${p.days} 前備齊財力證明，${p.accepts?'接受核貸證明':'僅計入已到帳存款'}。`],
    ['候選來源',`學貸上限 ${money(p.loan)}，核貸約 ${p.approval} 天。其他候選為家長保單與退休持股。`],
    ['家長偏好',prefs[p.preference]+(p.preference==='protect'?`，至少 ${p.floor}%`:'')+(on?'':'（待確認）')],
    ['潛在需求','校方保險條件、學費換匯安排、借款對保障的影響。']
  ]),btn('edit','編輯情境','edit','primary'));
}
function assumptions(){
  modal('模擬假設與計算方法',note('數字取自 2026 年 11 月課堂提案第 11 至 14、18 頁與本次模擬設定。未查核真實校規、費率或貸款資格。')+
    infoList([['首年總成本','借款利息、賣股的預期報酬損失，加上交易費用。借款均按完整一年單利估算。'],
      ['銀行','學貸年利率 2%。核貸不代表入帳，預設需 56 天。'],
      ['保險','借款上限為保價金 75%，年利率 4%，約 7 天。'],
      ['證券','賣股約 4 天，年機會成本 5%，另備 0.44% 交易費用。質押上限為市值 60%，年利率 3.5%，約 7 天。維持率門檻設為 130%。'],
      ['倒推時程','家長在 D3 前決定，D4 起處理資產。到帳後預留 2 天核對、4 天開證明、5 天提交。學貸可自 D1 先行送件。'],
      ['偏好門檻','原型將保留至少 40% 退休持股設為示範值。低於門檻列為備案，家長仍可選。首年預算上限屬硬性限制。'],
      ['使用邊界','僅供討論集團內案例，未連接模型、金融帳戶或外部資料。所有實際決策須另由合格專業人員確認。']]),
    btn('settings','模擬設定','adjust')+btn('close','了解','','primary'));
}


function pageHeader(title,sub,actions=''){
  return `<div class="page-title title-row"><div><h1>${title}</h1><p class="muted">${sub}</p></div><div class="actions">${actions}</div></div>`;
}
function protectedPage(view){
  const on=approved();
  return pageHeader(view==='compare'?'方案比較':'行動時程','小安的留學計畫')+
    `<section class="panel waiting"><div class="tile">${I(on?'calendar':'lock',30)}</div>
    <h2>${on?'等待家長確認方案':'請先完成授權'}</h2><p class="muted">${on?'家長確認可行的方案後，系統會依期限倒推出行動時程。':'授權後才會進行跨公司分析。家長可以拒絕或只開放部分資產。'}</p>
    ${on?btn('compare','比較方案','compare','primary'):btn('consent','模擬家長授權','users','primary')}</section>`;
}
function agency(key){
  const [,name,desc,icon]=agencies.find(a=>a[0]===key);
  const a=analysis(),on=approved();
  const cards=a.cards.filter(c=>c.owner===name);
  modal(`${name} Agent`,!cards.length?`<div class="tile">${I(icon,26)}</div><h3>${desc}</h3>
    <p>尚未取得${on?'這項資產的':'分析'}授權，目前沒有建議卡。</p>`:
    `${key==='bank'?note(model.consent.deposit?'定存已納入可用資金。':'定存未授權，銀行僅回傳學貸條件。'):''}
    ${cards.map(c=>`<section class="card-detail"><div class="title-row"><h3>${c.name}</h3>${tag('上限 '+money(c.limit),'blue')}</div>
      ${infoList([
        ['成本',c.id==='sale'?`年機會成本 ${rate(c.rate)}，交易費用 ${rate(c.fee)}`:`年利率 ${rate(c.rate)}`],
        [c.id==='loan'?'核貸時間':'到位時間',`約 ${c.days} 天。${c.timing}。`],
        ['前提',c.condition],['風險',c.risk],['依據',c.source],['負責單位',c.owner+'子公司']
      ])}</section>`).join('')}`,
    btn('consent',on?'管理授權':'模擬家長授權','policy')+btn('close','關閉','','primary'));
}
function label(p){
  return {blocked:tag('排除','bad'),budget:tag('超出預算','bad'),reserve:tag('備案','amber'),ready:tag('可選','success')}[p.status];
}
const composition=p=>p.lines.map(([k,n])=>`${E.names[k]} ${units(n)} 萬`).join(' ＋ ')||'無須額外調度';
const keep=p=>p.pct===null?'—':`${money(p.retained)}（${Math.round(p.pct)}%）`;
function riskLine(p){
  if(p.maintenance){
    const fall=round(100*(1-E.rules.margin/p.maintenance),1);
    return `維持率約 ${Math.round(p.maintenance*100)}%，股價跌約 ${fall}% 可能須補繳擔保品。`;
  }
  if(p.amounts.policy)return '保單借款須按期繳息，避免保障受影響。';
  if(p.amounts.loan)return '需要保證人，並確認學貸用途與撥款條件。';
  return p.risk;
}
function why(p){
  if(p.reason)return p.reason;
  if(p.id==='S')return '現有資金已足額，可直接準備存款證明。';
  if(p.id==='D')return p.amounts.pledge?'保留持股，需承擔價格波動。':'不需動用持股。';
  if(p.id==='C')return p.amounts.sale?'出售部分持股，沒有質押追繳風險。':'僅動用保單借款。';
  if(p.id==='A')return m().paid&&m().approval<=analysis().dates.funds?'學貸可準時入帳。':'校方接受期限內取得的核貸證明。';
  return '沒有借款利息，退休部位減少。';
}
function details(id){
  const a=analysis(),p=a.plans.find(row=>row.id===id);
  if(!p)return;
  let parts=p.lines.map(([key,n])=>{
    const c=a.cards.find(card=>card.id===key);
    if(!c)return [E.names[key],'未取得授權，不得納入。'];
    return [c.id==='sale'?'機會成本':c.name+'利息',`${money(n)} × ${rate(c.rate)} ＝ ${money(round(n*c.rate))}`];
  });
  const valid=p.status!=='blocked';
  modal(`方案 ${id} · ${p.title}`,`<div class="title-row">${label(p)}<b>${valid?composition(p):'暫不列入可選方案'}</b></div>
    ${note(why(p),p.status!=='ready')}
    ${valid?infoList([...parts,...(p.fee?[['一次性費用',`${money(p.amounts.sale)} × 0.44% ＝ ${money(round(p.fee))}`]]:[]),
      ['首年現金成本',money(round(p.total-(p.amounts.sale||0)*E.rules.sale))+'（不含本金及機會成本）'],
      ['年度成本',money(round(p.annual))+'（含機會成本）'],
      ['首年總成本','約 '+cost(p.total)+' 萬（含一次性費用）'],
      ['保留持股',keep(p)],['資金或文件',p.arrival?'預計 D'+p.arrival+' 備妥':'現有資金已足額'],
      ['風險',p.risk+(p.maintenance?' '+riskLine(p):'')]
    ]):''}<h3>負責單位與來源</h3>
    <div class="actions">${agencies.filter(([,name])=>a.cards.some(c=>c.owner===name&&p.amounts[c.id])).map(([key,name,,icon])=>btn('agency-'+key,name+'建議卡',icon,'secondary small')).join('')||'<span class="muted meta">本案依據本次情境檔與授權範圍。</span>'}</div>`,
    btn('assumptions','計算假設','info','link')+btn('close','關閉','','primary'));
}
function planRow(p,max){
  const blocked=p.status==='blocked';
  const showParts=blocked&&p.id==='A'&&p.amounts.loan&&(!p.amounts.sale||model.consent.stocks);
  return `<div class="compare-row ${blocked?'blocked':''}">
    <div class="plan-name"><span class="letter">${p.id}</span><div><b>${p.title}</b>${showParts?'<small class="composition">'+composition(p)+'</small>':''}<small>${blocked?p.reason:composition(p)}</small></div></div>
    <div class="data-cell">${label(p)}${p.arrival&&!blocked?`<small>D${p.arrival} 備妥</small>`:''}</div>
    <div class="data-cell"><b>${blocked?'—':cost(p.total)+' 萬'}</b>${blocked?'':`<div class="bar"><div style="width:${100*p.annual/max}%"></div><span style="width:${100*p.fee/max}%"></span></div>`}</div>
    <div class="data-cell"><b>${blocked?'—':keep(p)}</b>${blocked?'':`<small>${why(p)}</small>`}</div>
    ${btn('detail-'+p.id,'明細','','link',`aria-label="方案 ${p.id} 明細"`)}</div>`;
}
function choice(p){
  const current=model.choice===p.id;
  return `<label class="decision ${current?'checked':''}"><div class="title-row"><span><input type="radio" name="choice" value="${p.id}" ${current?'checked':''}>方案 ${p.id}</span>${p.status==='reserve'?tag('備案','amber'):tag(p.amounts.pledge?'可承受波動':p.amounts.sale?'不承擔追繳':'無須賣股','blue')}</div>
    <h3>${p.title}</h3><div class="quote">首年約 <b>${cost(p.total)} 萬</b></div>
    ${p.pct!==null?`<p>退休持股保留 ${keep(p)}</p>`:''}
    <p class="muted">${riskLine(p)}</p></label>`;
}
function compare(){
  if(!approved())return protectedPage('compare');
  const a=analysis(),p=m(),max=Math.max(1,...a.plans.filter(o=>o.status!=='blocked').map(o=>o.total));
  const active=a.plans.filter(o=>o.selectable),missing=['deposit','policy','stocks'].map((key,i)=>model.consent[key]?'':['定存','保單','持股'][i]).filter(Boolean);
  const best=a.ranked[0],runner=a.ranked[1];
  const compareText=!best?'目前沒有符合條件的方案。請核對授權、額度、期限與預算，再重新試算。':
    best.id==='S'?'已授權的資金足額，可以直接安排開立證明。':
    `依家長偏好與首年成本評估，${best.id} 案${best.status==='reserve'?'為可用備案':'優先考慮'}。${runner&&runner.status===best.status&&runner.total>best.total?'比 '+runner.id+' 案少約 '+cost(runner.total-best.total)+' 萬。':''}${riskLine(best)}`;
  return pageHeader('資金方案比較',`${p.days} 天內需備妥 ${money(p.target)}，已確認 ${money(a.available)}，尚缺 ${money(a.missing)}。`,
    btn('consent','管理授權','policy')+btn('settings','調整條件','adjust'))+
    `${missing.length?note(`${missing.join('、')}未授權，已從本次分析排除。`,true):''}
    <section class="panel compare-panel">
      <div class="title-row"><h2>${a.missing?'補足 '+money(a.missing)+'的可行性':'現有資金已足額'}</h2>${btn('assumptions','計算假設','info','link')}</div>
      <p class="mutedline">先看期限，再依家長偏好、首年總成本和風險比較。${prefs[p.preference]}${p.preference==='protect'?`（至少 ${p.floor}%）`:''}。${p.budget!==null?`預算上限 ${money(p.budget)}。`:''}</p>
      <div class="compare-row compare-head"><span>資金組合</span><span>到位狀態</span><span>首年總成本</span><span>保留持股與取捨</span><span>試算</span></div>
      ${a.plans.map(o=>planRow(o,max)).join('')}
      <div class="legend"><span><i class="dot blue"></i>利息與機會成本</span><span><i class="dot purple"></i>一次性費用</span><span>費用另備，單位為萬元</span></div>
      ${note(compareText,!best)}
    </section>
    ${active.length?`<section class="panel decide"><div class="title-row"><h2>家長決策</h2>${tag('最晚 D3 確認','blue')}</div>
      <p class="mutedline">請由家長選擇方案。此操作只產生時程，不會送件或執行交易。</p>
      <div class="decisions">${active.filter(o=>o.status==='ready'||!active.some(x=>x.status==='ready')).map(choice).join('')}</div>
      ${active.some(o=>o.status==='ready')&&active.some(o=>o.status==='reserve')?`<details ${active.some(o=>o.status==='reserve'&&model.choice===o.id)?'open':''}><summary>其他備案</summary><div class="decisions">${active.filter(o=>o.status==='reserve').map(choice).join('')}</div></details>`:''}
      <div class="title-row confirm-row"><span class="muted meta">${model.confirmed?'已確認方案 '+model.confirmed+'，更換會清除原進度。':'家長確認後，才會產生行動時程。'}</span>
      ${btn('confirm','確認方案並產生時程','calendar','primary',model.choice?'':'disabled')}</div></section>`:
      `<div class="actions retry">${btn('consent','重新調整授權','users','primary')}${btn('edit','編輯情境','edit')}</div>`}
    ${agentCards()}`;
}


function confirmPlan(){
  const items=E.roadmap(m(),model.consent,model.choice);
  if(!items.length){notify('請重新確認方案與授權');return;}
  if(model.confirmed!==model.choice){
    model.confirmed=model.choice;
    model.progress.clear();model.event=null;
    record('家長決策','確認方案 '+model.confirmed+'，未執行任何交易。');
    record('整合協調','排定行動、負責單位、最晚日與核對點。');
  }
  render('schedule');
}
function scheduleState(){
  const plan=selected(),tasks=roadmap();
  if(!plan)return null;
  const event=E.monitor(m(),plan,model.event);
  const required=tasks.filter(t=>!t.optional);
  const done=required.filter(t=>t.fixed||model.progress.has(t.id)).length;
  return {plan,event,tasks,done,total:required.length};
}
function schedule(){
  const state=scheduleState();
  if(!state)return protectedPage('schedule');
  const {plan,event,tasks,done,total}=state,d=analysis().dates,n=m().days;
  const keyDays=[...new Set([1,3,d.funds,d.proof,n])].sort((a,b)=>a-b);
  const next=tasks.find(t=>E.taskStatus(t,model.progress,event)==='待辦');
  const timeline=tasks.map((t,i)=>{
    const status=E.taskStatus(t,model.progress,event),complete=status==='完成';
    const locked=t.fixed||status==='待核對'||status==='待前項';
    const color=t.fixed?'violet':t.optional?'dashed':t.id==='verify'?'mint':t.id==='submit'?'violet':'';
    return `<div class="task ${complete?'done':''}"><label>
      <input type="checkbox" data-task="${t.id}" ${complete?'checked':''} ${locked?'disabled':''}>
      <span><b>${t.title}</b><small>${t.owner} · ${t.person}${t.optional?' · 選做':''}</small></span></label>
      <div class="gantt" style="--n:${n}"><span class="duration ${color}" style="left:${(t.start-1)/n*100}%;width:${(t.end-t.start+1)/n*100}%"></span></div>
      <div class="due">D${t.start}${t.end===t.start?'':' – D'+t.end}</div>
      ${btn('task-'+i,status,'info','link',`aria-label="${t.title}，查看依據與狀態"`)}
      <span class="print-only">${t.source}</span></div>`;
  }).join('');
  return pageHeader(`${n} 天行動時程`,`方案 ${plan.id} · ${composition(plan)}　首年約 ${cost(plan.total)} 萬`,btn('compare','變更方案','compare')+btn('csv','下載 CSV','download')+btn('print','列印','print','primary'))+
  `<section class="panel schedule"><div class="title-row"><h2>${done===total?'必要事項已完成':event?.hold?'需先釐清資金變動':`下一步，${next.title}`}</h2><span class="count">${done} / ${total} 項</span></div>
    <p class="mutedline">D${d.funds} 前存款到位，D${d.proof} 前備妥證明，保留 5 天提交。勾選只記錄模擬進度。</p>
    ${event?note(event.title+'。'+event.message,!!event.hold):''}
    <div class="task taskhead"><span>行動與負責單位</span><div class="axis">${keyDays.filter((v,i)=>!i||(v-keyDays[i-1])*100/n>6).map(v=>`<span style="left:${(v-.5)*100/n}%">${v}</span>`).join('')}</div><span>辦理區間</span><span>狀態與依據</span></div>
    ${timeline}
    <p class="muted meta">點選狀態可查看來源。先完成必要的資金項目，再依序核對、開立與提交文件。選做項目不計入進度。</p>
    </section>
    <section class="panel monitor">
    <div class="title-row"><h2>監控與重新規劃</h2>${tag('模擬事件','violet')}</div>
    <div class="actions">
    ${plan.lines.length?btn('sim-late','模擬資金延誤','clock'):''}
    ${plan.maintenance?btn('sim-market','模擬股價下跌 35%','stock'):''}
    ${plan.id!=='S'&&!plan.amounts.loan&&m().loan?btn('sim-paid','模擬後續學貸撥款','bank'):''}
    ${btn('sim-fx','模擬匯率上升 5%','pulse')}${event?btn('sim-clear','解除事件','undo','ghost'):''}
    </div>
    <p class="mutedline">提交後，仍需在繳費前確認換匯和匯出日期，並比對學校保險要求。模擬事件一次套用一項，逾期或追繳事件會暫停後續任務。</p>
    </section>`;
}
function inspectTask(index){
  const t=roadmap()[index];
  if(!t)return;
  const status=E.taskStatus(t,model.progress,scheduleState().event);
  modal(t.title,infoList([['負責單位',t.owner],['辦理人',t.person],['起始日','D'+t.start],['最晚完成','D'+t.end],['依據',t.source],['狀態',status]])+note('此清單僅供模擬。所有申請或交易都必須另由本人向負責單位確認辦理。'),btn('close','關閉','','primary'));
}
function simulate(key){
  const plan=selected();if(!plan)return;
  if(key==='fx'){
    const value=round(m().target*1.05);
    modal('模擬匯率上升 5%',`<p>假設全部留學費用都受匯率影響，目標從 ${money(m().target)} 增為 <b>${money(value)}</b>，資金缺口變為 ${money(E.gap(value,analysis().available))}。</p>`+
      note('套用後保留授權，清除原方案和進度，重新計算各案金額並交家長決定。',true),
      btn('close','取消','','ghost')+btn('fx','重新比較','','primary'));return;
  }
  model.event=key==='clear'?null:key;
  const event=E.monitor(m(),plan,key);
  if(event?.hold){
    for(const id of ['verify','proof','submit'])model.progress.delete(id);
    if(event.lateId)model.progress.delete(event.lateId);
  }
  record('監控',event?event.title+'，已更新追蹤事項。':'解除模擬事件，恢復行動清單。');
  render('schedule');
}
function exportCSV(){
  const state=scheduleState();if(!state)return;
  const {plan,tasks,event}=state;
  const rows=[['方案','行動','負責單位','辦理人','起始日','最晚完成日','狀態','依據','監控事件（教學模擬）'],
    ...tasks.map(t=>[plan.id,t.title,t.owner,t.person,'D'+t.start,'D'+t.end,E.taskStatus(t,model.progress,event),t.source,event?.message||''])];
  const csv=rows.map(row=>row.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  link.download=`FinPath-${plan.id}-${m().days}days.csv`;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),5000);
}
function activity(){
  const a=analysis(),on=approved();
  const agents=[
    ['情境理解','辨識目標、金額、期限與潛在需求。',true],
    ['派工協調','依授權分送必要欄位，子公司間不互傳資料。',on],
    ['銀行',`核貸時間、額度${model.consent.deposit?'及定存金額':''}。`,on],
    ['保險','僅使用授權的保單價值準備金。',model.consent.policy],
    ['證券','僅使用授權的持股總市值。',model.consent.stocks],
    ['財務規劃','依存款與建議卡額度組合資金。',on],
    ['整合協調','核對期限、家長偏好、費用與風險。',on],
    ['合規守門','檢查授權、來源、風險與責任。',a.passed],
    ['監控','依模擬變化更新時程或重新試算。',model.confirmed]
  ];
  return pageHeader('協作紀錄','九個角色以本機規則模擬分工，可查看本次派工與資料範圍。',
    btn('story','共享情境檔','doc')+btn('consent',on?'管理授權':'模擬家長授權','policy','primary'))+
    `<div class="pair audit">
    <section class="panel"><h2>Agent 分工</h2>${agents.map(([name,desc,active])=>`<div class="audit-row"><div><b>${name}</b><small>${desc}</small></div>${tag(active?name==='監控'?'待命':'已處理':on&&['證券','保險'].includes(name)?'未授權':'待處理',active?'success':'')}</div>`).join('')}</section>
    <div><section class="panel"><div class="title-row"><h2>合規檢查</h2>${tag(on&&a.passed?'5 / 5 通過':'等待授權',on&&a.passed?'success':'')}</div>
    ${a.checks.map(([title,ok,desc])=>`<div class="audit-row"><div><b>${title}</b><small>${desc}</small></div>${ok&&on?I('check',21):I('lock',17)}</div>`).join('')}
    <p class="muted meta">此處只驗證原型流程，未完成真實身分、投資適合度或法遵審查。</p></section>
    <section class="panel"><h2>事件紀錄</h2><ol class="events">${model.log.map(e=>`<li><time>${e.time}</time><b>${e.agent}</b><p>${e.detail}</p></li>`).join('')}</ol><small class="muted">僅存在本頁記憶體，重新整理後將清除。</small></section></div></div>`;
}
function about(){
  modal('小安的留學計畫',`<p>小安錄取了密西根大學 Ross MBA。家中可用的資金分散在銀行、保險與證券，要如何在期限內準備財力證明，同時顧及爸爸的退休持股？</p>`+
    note('FinPath 是跨子公司協作的教學原型。你可以輪流扮演學生與家長，所有金額與偏好均為情境假設。重新整理會清除進度。')+
    `<div class="actions">${btn('story','查看情境檔','doc')}${btn('assumptions','費率與假設','info')}</div>`,btn('reset','重設案例','undo','ghost')+btn('close','關閉','','primary'));
}


const actions={
  home:()=>render('home'),compare:()=>render('compare'),schedule:()=>render('schedule'),log:()=>render('log'),
  about,settings,edit,parse,story,consent,assumptions,confirm:confirmPlan,csv:exportCSV,print:()=>window.print(),
  close:()=>dialog.close(),
  sample:()=>{$('#story').value=E.example;$('#form').elements.accepts.checked=false;parse();},
  applyEdit:()=>saveForm(true),applySettings:()=>saveForm(false),
  analyze:()=>authorize(),deny:()=>authorize(true),
  selectAll:()=>{
    const inputs=[...$('#form').querySelectorAll('input[type=checkbox]:not([name=share])')];
    const on=!inputs.every(el=>el.checked);
    inputs.forEach(el=>el.checked=on);
    $('[data-act=selectAll]').textContent=on?'取消全選':'全選家長項目';
  },
  reset:()=>modal('重設小安案例',`<p>回到提案預設的 700 萬元、21 天情境。這會清除目前的授權、方案和進度。</p>`,
    btn('close','取消','','ghost')+btn('resetNow','確認重設','','danger')),
  resetNow:()=>{dialog.close();start();render();notify('已重設小安案例');},
  revoke:()=>{removeAccess();dialog.close();render('home');notify('已撤回授權並清除方案與進度');},
  fx:()=>{
    const value=round(m().target*1.05);
    if(value>100000){notify('目標超出原型試算範圍');return;}
    model.input={...m(),target:value};clearDecision();
    record('監控','匯率模擬使留學預算上升 5%，已要求重新規劃。');
    evaluate();dialog.close();render('compare');notify('已按新目標重新試算');
  }
};
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');
  if(!button||button.disabled)return;
  const id=button.dataset.act;
  if(actions[id])return actions[id]();
  const [kind,key]=id.split('-');
  if(kind==='agency')agency(key);
  if(kind==='detail')details(key);
  if(kind==='task')inspectTask(Number(key));
  if(kind==='sim')simulate(key);
  if(['usual','fast','cap'].includes(id)){
    const f=$('#form').elements;
    f.approval.value=id==='fast'?7:56;f.accepts.checked=id==='fast';f.paid.checked=false;
    f.budget.value=id==='cap'?20:'';f.days.value=21;f.loan.value=100;
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.name==='preference'&&$('#preference'))preferenceChanged();
  if(el.type==='checkbox'&&$('#preference')&&dialog.open){
    updateSelectionLabel();
    if(el.name==='share'&&el.checked)$('#consentHint').innerHTML='';
  }
  if(el.name==='choice'){
    model.choice=el.value;
    document.querySelectorAll('.decision').forEach(card=>card.classList.toggle('checked',card.querySelector('input').checked));
    $('[data-act=confirm]').disabled=false;
  }
  if(el.dataset.task){
    const id=el.dataset.task, items=roadmap();
    if(el.checked)model.progress.add(id);
    else E.clearDependents(items,model.progress,id);
    record('監控',`已${el.checked?'勾選':'取消'}「${items.find(t=>t.id===id).owner}」的模擬進度。`);
    render('schedule',false);
    document.querySelector('[data-task="'+id+'"]')?.focus({preventScroll:true});
  }
});
document.addEventListener('submit',e=>e.preventDefault());
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
start();
render();

