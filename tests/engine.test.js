'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../dist/engine.js');
const all = Object.freeze({share:true,reviewed:true,deposit:true,policy:true,stocks:true});
const none = {share:true,reviewed:true};
const analyze = (p={},c=all) => E.analyze({...E.defaults,...p},c);
const map = (id,p={},c=all) => E.roadmap({...E.defaults,...p},c,id);

test('示範原文能辨識金額、期限、偏好與候選來源',()=>{
  const f=E.understand(E.example);
  for(const k of ['school','target','deposit','self','days','loan','approval','preference'])assert.equal(f[k],E.defaults[k]);
  assert.equal(f.statedGap,470);
  assert.deepEqual(f.sources,['學貸','定存','保單','持股']);
});
test('全形字元、千分位、元和週數可以轉換，不自行捏造未提供的存款',()=>{
  const f=E.understand('需要５,５００,０００元，只有 5 週，學校接受核貸證明，學貸 3 週核准。');
  assert.equal(f.target,550);assert.equal(f.days,35);assert.equal(f.accepts,true);assert.equal(f.approval,21);
  assert.equal(f.deposit,undefined);
  assert.equal(E.understand('校方不接受核貸證明').accepts,false);
});
test('學生未同意或家長未回覆時，不派工也不排程',()=>{
  for(const c of [{},{...all,reviewed:false},{...all,share:false}]){
    assert.deepEqual(E.dispatch(E.defaults,c),{});
    assert.deepEqual(analyze({},c).cards,[]);assert.deepEqual(map('C',{},c),[]);
  }
});
test('子公司只收到授權範圍內的欄位',()=>{
  const scope=E.dispatch(E.defaults,all);
  assert.deepEqual(scope.bank,{loan:100,approval:56,paid:false,deposit:200});
  assert.deepEqual(scope.insurance,{policy:200});assert.deepEqual(scope.securities,{stocks:600});
  assert.deepEqual(E.dispatch(E.defaults,none),{bank:{loan:100,approval:56,paid:false}});
});
test('拒絕或撤回授權就排除相關資產，局部授權仍可計算',()=>{
  const a=analyze({},none);
  assert.equal(a.available,30);assert.equal(a.missing,670);assert.equal(a.ranked.length,0);
  assert.deepEqual(a.cards.map(c=>c.id),['loan']);
  assert.deepEqual(analyze({},{...all,stocks:false}).ranked,[]);
  assert.deepEqual(analyze({},{...all,policy:false}).ranked.map(p=>p.id),['B']);
  assert.deepEqual(analyze({},{...all,deposit:false}).ranked.map(p=>p.id),['C']);
  assert.deepEqual(map('D',{},{...all,policy:false}),[]);
});
test('第 12 頁四案比較與首年總成本',()=>{
  const a=analyze(),[A,B,C,D]=a.plans;
  assert.equal(a.available,230);assert.equal(a.missing,470);assert.equal(a.checks.length,5);
  assert.deepEqual(a.cards.map(c=>[c.limit,c.days]),[[100,56],[150,7],[600,4],[360,7]]);
  assert.deepEqual(A.amounts,{loan:100,sale:370});assert.match(A.reason,/D56/);
  assert.deepEqual(C.amounts,{policy:150,sale:320});assert.deepEqual(D.amounts,{policy:150,pledge:320});
  assert.deepEqual(a.plans.map(p=>p.status),['blocked','reserve','ready','ready']);
  assert.deepEqual([B,C,D].map(p=>[p.annual,p.total.toFixed(1),p.retained]),[[23.5,'25.6',130],[22,'23.4',280],[17.2,'17.2',600]]);
  assert.equal(C.fee,1.408);assert.equal(D.maintenance,1.875);
});
test('接受核貸證明、核貸時間及實際入帳分開判斷',()=>{
  for(const [approval,accepts,paid,ok] of [[56,true,false,false],[7,false,false,false],[7,true,false,true],[10,false,true,true],[11,false,true,false],[16,true,false,true],[17,true,false,false]]){
    assert.equal(analyze({approval,accepts,paid}).plans[0].selectable,ok);
  }
});
test('避免追繳時 C 優先，超出首年預算的組合不能確認',()=>{
  assert.equal(analyze({preference:'avoid'}).ranked[0].id,'C');
  assert.deepEqual(analyze({budget:20}).ranked.map(p=>p.id),['D']);
  assert.deepEqual(map('C',{budget:20}),[]);
  assert.equal(analyze({budget:0}).ranked.length,0);
});
test('未由家長確認、被排除、超額或期限太短時不產生時程',()=>{
  assert.deepEqual(map(null),[]);assert.deepEqual(map('A'),[]);
  assert.deepEqual(map('D',{stocks:500}),[]);assert.deepEqual(map('C',{days:20}),[]);
  assert.deepEqual(analyze({days:18}).ranked.map(p=>p.id),['B']);
});
test('第 13 頁時程節點和每項工作的來源、負責單位',()=>{
  const list=map('D');
  assert.deepEqual(list.map(t=>[t.id,t.start,t.end]),[
    ['consent',1,2],['decision',2,3],['policy',4,10],['pledge',4,10],['later',1,7],
    ['verify',11,12],['proof',13,16],['submit',17,21]]);
  assert.ok(list.every(t=>t.owner&&t.source&&t.person&&!t.execute));
  assert.ok(map('C').some(t=>t.id==='sale'&&t.amount===320));
  assert.equal(map('C',{days:35}).find(t=>t.id==='proof').end,30);
});
test('財力已足夠時不多借或賣股，單一來源足夠時排除重複案',()=>{
  assert.deepEqual(analyze({target:200}).ranked.map(p=>p.id),['S']);
  assert.equal(map('S',{target:230}).length,5);
  assert.equal(analyze({target:350}).plans[3].selectable,false);
  assert.ok(map('C',{target:350},{...all,stocks:false}).length);
});
test('校方接受 D16 的核貸文件時可平行核對存款，提交前須兩種文件齊全',()=>{
  const list=map('A',{accepts:true,approval:16});
  const completed=new Set(['sale','verify','proof']);
  const status=id=>E.taskStatus(list.find(t=>t.id===id),completed);
  assert.equal(status('verify'),'完成');assert.equal(status('submit'),'待前項');
  completed.add('loan');assert.equal(status('submit'),'待辦');
  completed.add('submit');E.clearDependents(list,completed,'sale');
  assert.deepEqual([...completed],['loan']);
});
test('授權、依據與費用皆須完整，禁止自動執行',()=>{
  const cards=analyze().cards;
  assert.ok(E.inspect(cards,all).every(c=>c[1]));
  for(const patch of [{source:''},{risk:''},{owner:''},{rate:NaN}]){
    assert.ok(!E.inspect([{...cards[0],...patch}],all).every(c=>c[1]));
  }
  assert.equal(E.inspect(cards,all,[{execute:true}])[4][1],false);
  assert.equal(E.inspect(cards,none)[1][1],false);
});
test('股價壓力、延誤和學貸撥款事件不重複計入資金',()=>{
  const a=analyze(),d=a.plans[3];
  const market=E.monitor(E.defaults,d,'market');assert.ok(market.hold);assert.match(market.message,/121.9%/);assert.match(market.message,/26 萬/);
  const delayed=E.monitor(E.defaults,d,'late');
  assert.equal(delayed.lateId,'policy');
  assert.equal(E.taskStatus(map('D').find(t=>t.id==='verify'),new Set(['policy','pledge']),delayed),'待核對');
  assert.match(E.monitor(E.defaults,d,'paid').message,/不重複/);
  assert.equal(E.monitor(E.defaults,a.plans[0],'paid'),null);assert.equal(a.missing,470);
});
test('多組授權、期間和金額交叉檢查，任何可選方案都須足額且在授權上限內',()=>{
  for(let mask=0;mask<8;mask++)for(const days of [15,18,21,35,90])for(const target of [25,110,230,280,500,700,880,1500]){
    const c={...none,stocks:!!(mask&1),policy:!!(mask&2),deposit:!!(mask&4)};
    const p={target,days,accepts:true},a=analyze(p,c);
    for(const opt of a.ranked){
      assert.equal(E.round(opt.lines.reduce((s,[,n])=>s+n,0)),a.missing);
      for(const [id,n] of opt.lines)assert.ok(a.cards.some(card=>card.id===id&&n<=card.limit));
      const list=map(opt.id,p,c);assert.equal(list.at(-1).end,days);
      assert.ok(list.every(t=>t.start<=t.end&&t.start>0&&t.end<=days));
    }
  }
});
