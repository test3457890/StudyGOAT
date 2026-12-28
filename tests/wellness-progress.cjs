const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
class El{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.value='';this.className='';}
  appendChild(e){this.children.push(e);return e;}
  after(e){this.appendChild(e);}
  replaceChildren(){this.children=[];}
  setAttribute(){}
  remove(){}
  querySelector(s){return s==='.card'?this.children.find(e=>e.className==='card'):null;}
  set textContent(v){this.text=v;}
  get textContent(){return this.text||'';}
}
function find(root,fn){if(fn(root))return root;for(const x of root.children){const y=find(x,fn);if(y)return y;}return null;}
const data=new Map(),view=new El('main'),nav=new El('nav'),head=new El('head');
let now=new Date(2026,11,2,18,0).getTime();
class TestDate extends Date{
  constructor(...args){super(...(args.length?args:[now]));}
  static now(){return now;}
}
const notices=[];
class TestNotification{
  static permission='granted';
  constructor(title,options){notices.push(options.body);}
  close(){}
}
const ctx={document:{head,createElement:t=>new El(t),getElementById:id=>find(view,e=>e.id===id)||find(nav,e=>e.id===id)},
  window:{isSecureContext:false},view,settingsContent:view,settingsCard:()=>view.querySelector('.card'),nav,console,setInterval:()=>0,setTimeout:()=>0,
  Date:TestDate,Notification:TestNotification,
  localStorage:{setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)||null,removeItem:k=>data.delete(k)},
  S:{xp:5,stats:{}},COURSES:{cs315:{code:'CS315',name:'Data structures'}},CC:'cs315',screen:'menu',LS:null,quiz:null,cur:null,activePrep:null,
  drawNav(){},menu(){},settings(){const c=new El('div');c.className='card';view.replaceChildren();view.appendChild(c);},
  save(){data.set('cs315trainer',JSON.stringify(ctx.S));},applySet(){},hud(){}};
vm.createContext(ctx);
for(const name of ['study-wellness','progress-tools'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../courses/'+name+'.js'),'utf8'),ctx);
ctx.window.studyWellness.open();
find(view,x=>x.textContent==='Start focus').onclick();
assert.equal(ctx.S.wellness.phase,'focus');
ctx.S.wellness.endsAt=now-10;ctx.window.studyWellness.check();
assert.equal(ctx.S.wellness.phase,'break');
assert.equal(ctx.S.wellness.completedFocus,1);
ctx.S.wellness.endsAt=now-10;ctx.window.studyWellness.check();
assert.equal(ctx.S.wellness.phase,'idle');
ctx.window.isSecureContext=true;
Object.assign(ctx.S.wellness,{daily:'18:00',onlyIfIdle:true,reminderDelay:15,notify:true});
ctx.window.studyWellness.check();
assert.equal(notices.length,0,'Wait through the selected grace period');
now+=16*60000;
ctx.window.studyWellness.check();
ctx.window.studyWellness.check();
assert.equal(notices.length,1,'Remind once if no study activity followed the scheduled time');
now=new Date(2026,11,3,18,5).getTime();
ctx.window.studyWellness.recordStudy();
now+=11*60000;
ctx.window.studyWellness.check();
assert.equal(notices.length,1,'Skip the reminder after a study action during the scheduled window');
now=new Date(2026,11,4,22,0).getTime();
ctx.window.studyWellness.check();
assert.equal(notices.length,1,'Skip missed inactivity alerts after the study window has passed');
Object.assign(ctx.S.wellness,{reminderDays:['MO','TU','WE','TH','FR']});
now=new Date(2026,11,5,18,16).getTime(); // Saturday
ctx.window.studyWellness.check();
assert.equal(notices.length,1,'Skip a day outside the selected schedule');
now=new Date(2026,11,7,18,16).getTime(); // Monday
ctx.window.studyWellness.check();
assert.equal(notices.length,2,'Send the reminder on a selected weekday');
find(nav,e=>e.textContent==='Snooze 10 minutes').onclick();
now+=9*60000;
ctx.window.studyWellness.check();
assert.equal(notices.length,2,'Wait for the whole snooze period');
now+=60000;
ctx.window.studyWellness.check();
ctx.window.studyWellness.check();
assert.equal(notices.length,3,'Repeat the reminder once after snooze');
find(nav,e=>e.textContent==='Snooze 10 minutes').onclick();
ctx.window.studyWellness.recordStudy();
now+=11*60000;
ctx.window.studyWellness.check();
assert.equal(notices.length,3,'Cancel a snoozed inactivity alert after study activity');
ctx.window.studyWellness.open();
const sentBeforeTest=data.get('studygoat-last-reminder-v1');
find(view,e=>e.textContent==='Test reminder').onclick();
assert.equal(notices.at(-1),'This is a test study reminder.');
assert.equal(data.get('studygoat-last-reminder-v1'),sentBeforeTest,'A test does not consume the scheduled reminder');
assert.ok(find(nav,e=>e.textContent==='Open Today'));
ctx.settings();
assert.equal(ctx.window.progressTools.testStorage(),true);
assert.ok(find(view,e=>e.textContent.includes('Browser save check passed')));
console.log('Saved focus/break transitions and browser storage check passed');
Object.assign(ctx,{crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,btoa,atob});
(async()=>{
  const {encryptBackup,decryptBackup}=ctx.window.progressTools;
  const input={schema:'studygoat-progress-v1',progress:{xp:123,stats:{},set:{aiMemory:'Synthetic private memory'}}};
  const password='synthetic-long-test-password';
  const first=await encryptBackup(input,password),second=await encryptBackup(input,password);
  assert.notEqual(first.salt,second.salt);
  assert.notEqual(first.iv,second.iv);
  assert.notEqual(first.ciphertext,second.ciphertext);
  assert(!JSON.stringify(first).includes('Synthetic private memory'));
  assert.equal(JSON.stringify(await decryptBackup(first,password)),JSON.stringify(input));
  await assert.rejects(decryptBackup(first,'incorrect-password'));
  const bytes=Buffer.from(first.ciphertext,'base64');bytes[0]^=1;
  await assert.rejects(decryptBackup({...first,ciphertext:bytes.toString('base64')},password));
  await assert.rejects(encryptBackup(input,'short'));
  console.log('Authenticated encrypted backup: round trip, randomized salts/IVs, incorrect passphrase and modified ciphertext verified');
})().catch(e=>{console.error(e);process.exitCode=1});
