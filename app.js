{
'use strict';
const $=s=>document.querySelector(s);
const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const thisMonth=()=>today().slice(0,7);
const D=s=>new Date(s+'T00:00');
const fmt=s=>{const d=D(s);return d.getDate()+' '+MO[d.getMonth()]};
const fmtY=s=>{const d=D(s);return d.getDate()+' '+MO[d.getMonth()]+' '+d.getFullYear()};
const mName=ym=>MO[+ym.slice(5)-1]+' '+ym.slice(0,4);
const mAdd=(ym,k)=>ymd(new Date(+ym.slice(0,4),+ym.slice(5)-1+k,1)).slice(0,7);
const dAdd=(s,k)=>{const d=D(s);d.setDate(d.getDate()+k);return ymd(d)};
const inr=n=>(n<=-0.5?'−':'')+'₹'+Math.round(Math.abs(n)).toLocaleString('en-IN');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>{const n=parseFloat(String(v??'').replace(/[,₹\s]/g,''));return isFinite(n)?n:NaN};
const daysTo=s=>Math.round((D(s)-D(today()))/864e5);
const pct=(a,b)=>b>0?Math.max(0,Math.min(100,a/b*100)):0;
const DEBT='Debt repayment';

/* ---------- starting data: your debt plan from 14 Dec 2026 ---------- */
function seed(){
  const mDate=(m,day)=>ymd(new Date(2027,m,day));
  const L=[
   {id:'sbi',name:'SBI BPCL card',kind:'Card',start:57788,rate:'Up to 3.5%/month + GST while carried'},
   {id:'hdfcc',name:'HDFC Swiggy card (spends)',kind:'Card',start:13621,rate:'No interest if paid in full'},
   {id:'hdfcb',name:'HDFC Biz UPI card',kind:'Card',start:1810,rate:'No interest if paid in full'},
   {id:'idfc',name:'IDFC FIRST card',kind:'Card',start:6885,rate:'No interest if paid in full'},
   {id:'axb',name:'Axis Airtel card (Dec bill)',kind:'Card',start:2337,rate:'No interest if paid in full'},
   {id:'hsm',name:'HDFC SmartEMI',kind:'EMI',start:82612.76,r:.2484/12,emi:5814,gst:1,day:21,off:0,close:6,fee:.03,rate:'24.84% + GST',note:'Paid inside the HDFC card bill'},
   {id:'cred',name:'CRED personal loan',kind:'Loan',start:34544.82,r:.1799/12,emi:4083,gst:0,day:7,off:0,close:5,fee:0,rate:'17.99%, free to prepay',note:'Auto-debit on the 7th'},
   {id:'f345',name:'Axis Flipkart EMI ₹34.5K',kind:'EMI',start:31246,r:.01999,emi:2301,gst:1,day:3,off:1,close:3,fee:.03,rate:'24% + GST',note:'Inside the Axis Flipkart bill'},
   {id:'f249',name:'Axis Flipkart EMI ₹24.9K',kind:'EMI',start:23685,r:.01502,emi:1589,gst:1,day:3,off:1,close:4,fee:.03,rate:'18% + GST',note:'Inside the Axis Flipkart bill'},
   {id:'f31',name:'Axis Flipkart EMI ₹3.1K',kind:'EMI',start:2124,r:.01428,emi:372,gst:1,day:3,off:1,close:3,fee:.03,rate:'17% + GST',note:'Inside the Axis Flipkart bill'},
   {id:'a17',name:'Axis Airtel EMI ₹17K',kind:'EMI',start:11775,r:.02005,emi:1608,gst:1,day:1,off:1,close:2,fee:.03,rate:'24% + GST',note:'Inside the Axis Airtel bill'},
   {id:'a85',name:'Axis Airtel EMI ₹8.5K',kind:'EMI',start:8500,r:.01992,emi:1041,gst:1,day:1,off:1,close:4,fee:.03,rate:'24% + GST',note:'Inside the Axis Airtel bill'},
  ];
  const S=[
   {id:'in-friend',date:'2026-12-20',inc:1,cat:'Other income',amt:23000,label:'Friend pays for the Reliance purchase',sub:'Ask for it by 20 Dec'},
   {id:'hdfcb-dec',date:'2026-12-21',lender:'hdfcb',amt:1810,int:0,label:'HDFC Biz UPI bill',sub:'Pay in full'},
   {id:'sbi-dec',date:'2026-12-25',lender:'sbi',amt:18853,int:0,label:'SBI bill',sub:'Pay ₹18,853 of ₹22,886 (minimum ₹1,120)'},
   {id:'axb-jan',date:'2027-01-01',lender:'axb',amt:2337,int:0,label:'Axis Airtel bill',sub:'Pay in full'},
   {id:'hdfcc-jan',date:'2027-01-21',lender:'hdfcc',amt:13621,int:0,label:'HDFC Swiggy bill (card spends)',sub:'Pay the whole HDFC bill; the SmartEMI is listed separately',est:1},
   {id:'idfc-jan',date:'2027-01-25',lender:'idfc',amt:6885,int:0,label:'IDFC bill',sub:'Pay in full'},
   {id:'sbi-jan',date:'2027-01-25',lender:'sbi',amt:4123,int:2400,label:'SBI bill',sub:'Pay at least this; about ₹37,300 carries to Feb',est:1},
   {id:'sbi-feb',date:'2027-02-25',lender:'sbi',amt:24663,int:1542,label:'SBI bill',sub:'Big catch-up payment',est:1},
   {id:'sbi-mar',date:'2027-03-25',lender:'sbi',amt:14791,int:700,label:'SBI bill',sub:'Clears SBI',est:1},
  ];
  for(let m=0;m<7;m++)S.push({id:'in-sal-'+m,date:mDate(m,5),inc:1,cat:'Salary',amt:50000,label:'Salary',sub:'Keep ₹8,000 for living costs'});
  for(const l of L){
    if(!l.r)continue;
    let P=l.start;
    for(let m=0;m<=l.close&&P>0.5;m++){
      const it=P*l.r,g=l.gst?it*.18:0,prin=Math.min(l.emi-it,P);
      P-=prin;
      S.push({id:l.id+'-'+m,date:mDate(m+l.off,l.day),lender:l.id,amt:Math.round(prin+it+g),int:Math.round(it+g),label:l.name+' EMI',sub:l.note,est:1});
    }
    if(P>0.5){
      const fee=P*l.fee*1.18;
      S.push({id:l.id+'-fc',date:mDate(l.close,28),lender:l.id,amt:Math.round(P+fee),int:Math.round(fee),label:'Close '+l.name,sub:l.fee?'Foreclose: remaining principal + 3% + GST':'Prepay the rest, no charge',fc:1,est:1});
    }
  }
  return {
    v:1,updated:0,
    accounts:[{id:'bank',name:'Salary account',type:'Bank',open:0},{id:'cash',name:'Cash',type:'Cash',open:0}],
    tx:[],
    cats:{exp:['Food & dining','Groceries','Transport','Bills & recharge','Rent','Shopping','Health','Entertainment','Personal care','Family','Other',DEBT],inc:['Salary','Freelance','Refund','Other income']},
    budgets:{},total:8000,goals:[],
    lenders:L.map(l=>({id:l.id,name:l.name,kind:l.kind,start:l.start,rate:l.rate,emi:l.emi||0,gst:!!l.gst,plan:l.r?(l.fee?'Foreclose ':'Prepay ')+MO[l.close]+' 2027':'',note:l.note||''})),
    sched:S,paid:{},extra:[]
  };
}
const sortSched=()=>st.sched.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.inc&&!b.inc?-1:!a.inc&&b.inc?1:0));
function norm(x){
  const s=seed();
  if(!x||typeof x!=='object')return s;
  for(const k of ['accounts','tx','goals','lenders','sched','extra'])if(!Array.isArray(x[k]))x[k]=s[k];
  for(const k of ['paid','budgets'])if(!x[k]||typeof x[k]!=='object')x[k]={};
  if(!x.cats||!Array.isArray(x.cats.exp)||!Array.isArray(x.cats.inc))x.cats=s.cats;
  if(typeof x.total!=='number')x.total=s.total;
  return x;
}

/* ---------- storage & sync ---------- */
const CFG=window.ALMOSTRY||{};
const LS='almostry-data-v1',OWNER='almostry-owner',LOCAL='almostry-local-only';
let st=null;
try{st=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
st=norm(st);sortSched();
let sb=null,user=null,syncS='local',timer=null,dirty=false,pushing=false;
const saveLocal=()=>{try{localStorage.setItem(LS,JSON.stringify(st))}catch(e){}};
function setSync(s){
  syncS=s;
  const t={local:sb?'Not signed in':'On this device only',saving:'Saving…',saved:'Synced',error:'Not synced yet',offline:'Offline, saved here'}[s];
  for(const el of document.querySelectorAll('.sync')){el.dataset.s=s;el.querySelector('span').textContent=t}
}
function save(){
  st.updated=Date.now();saveLocal();
  if(sb&&user){dirty=true;setSync('saving');clearTimeout(timer);timer=setTimeout(push,600)}
}
async function push(){
  if(!sb||!user)return;
  if(pushing){clearTimeout(timer);timer=setTimeout(push,500);return}
  if(!navigator.onLine){setSync('offline');return}
  pushing=true;dirty=false;
  let error=null;
  try{({error}=await sb.from('finance').upsert({user_id:user.id,data:st,updated_at:new Date().toISOString()}))}catch(e){error=e}
  pushing=false;
  if(error){dirty=true;setSync('error');clearTimeout(timer);timer=setTimeout(push,8000)}
  else if(!dirty)setSync('saved');
}
async function pull(){
  if(!sb||!user)return;
  let res;
  try{res=await sb.from('finance').select('data').eq('user_id',user.id).maybeSingle()}catch(e){res={error:e}}
  if(res.error){setSync(navigator.onLine?'error':'offline');return}
  const remote=res.data&&res.data.data;
  const mine=localStorage.getItem(OWNER)===user.id;
  if(remote&&!(mine&&(st.updated||0)>(remote.updated||0))){st=norm(remote);sortSched();saveLocal();setSync('saved');render()}
  else await push();
  try{localStorage.setItem(OWNER,user.id)}catch(e){}
}
window.addEventListener('online',()=>{if(dirty)push();else pull()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&user&&!dirty&&!pushing&&!$('#dlg').open)pull()});

/* ---------- sums ---------- */
const lender=id=>st.lenders.find(l=>l.id===id);
const acct=id=>st.accounts.find(a=>a.id===id);
const prinOf=it=>{const p=st.paid[it.id];return p&&!it.inc?Math.max(0,(+p.amt||0)-(+it.int||0)):0};
function lBal(){
  const b={};for(const l of st.lenders)b[l.id]=+l.start||0;
  for(const it of st.sched)if(it.lender&&b[it.lender]!=null)b[it.lender]-=prinOf(it);
  for(const e of st.extra)if(b[e.lender]!=null)b[e.lender]-=+e.amt||0;
  for(const k in b)b[k]=Math.max(0,b[k]);
  return b;
}
const debtStart=()=>st.lenders.reduce((s,l)=>s+(+l.start||0),0);
const debtLeft=()=>Object.values(lBal()).reduce((s,v)=>s+v,0);
function accBal(id){
  const a=acct(id);let b=a?+a.open||0:0;
  for(const t of st.tx){
    if(t.type==='inc'&&t.acc===id)b+=t.amt;
    else if(t.type==='exp'&&t.acc===id)b-=t.amt;
    else if(t.type==='xfer'){if(t.acc===id)b-=t.amt;if(t.to===id)b+=t.amt}
  }
  return b;
}
const cash=()=>st.accounts.reduce((s,a)=>s+accBal(a.id),0);
function sums(ym){
  let inc=0,exp=0,living=0;const by={};
  for(const t of st.tx){
    if(t.date.slice(0,7)!==ym)continue;
    if(t.type==='inc')inc+=t.amt;
    else if(t.type==='exp'){exp+=t.amt;by[t.cat]=(by[t.cat]||0)+t.amt;if(t.cat!==DEBT)living+=t.amt}
  }
  return {inc,exp,living,by};
}
function debtFree(){
  if(debtLeft()<1)return 'You are debt-free';
  const un=st.sched.filter(i=>!i.inc&&!st.paid[i.id]);
  if(!un.length)return 'No payoff plan left on the schedule';
  const last=un[un.length-1].date;
  return 'Debt-free by '+MO[D(last).getMonth()]+' '+D(last).getFullYear();
}
const sortedTx=list=>list.slice().sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(b.ts||0)-(a.ts||0));

/* ---------- pieces ---------- */
const IP={home:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',tx:'M4 8h15l-4-4M20 16H5l4 4',debts:'M3 6h18v12H3zM3 10h18M7 15h4',budget:'M12 3a9 9 0 1 0 9 9h-9zM15 3.4A9 9 0 0 1 20.6 9H15z',accounts:'M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11M16 13.5h.01',goals:'M5 21V4M5 4h11l-2 4 2 4H5',settings:'M4 6h9M17 6h3M15 4v4M4 12h3M11 12h9M9 10v4M4 18h11M19 18h1M17 16v4',more:'M6 12h.01M12 12h.01M18 12h.01',plus:'M12 5v14M5 12h14',xfer:'M7 7h12l-3-3M17 17H5l3 3',pay:'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM8 12l3 3 5-6',extra:'M13 3 5 14h6l-1 7 8-11h-6z',pen:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',chev:'M9 6l6 6-6 6',sun:'M12 3v2M12 19v2M5 5l1.5 1.5M17.5 17.5 19 19M3 12h2M19 12h2M5 19l1.5-1.5M17.5 6.5 19 5M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z',moon:'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'};
const ic=n=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+IP[n]+'"/></svg>';
const PAL=['#ffa24c','#f2df58','#c8ea72','#8cc63f','#5f9e22','#ffc98f','#b9d8a0','#e9c46a','#9ccf6e','#d6d6cf','#7fb24a','#f6b97c'];
const ini=s=>esc(String(s||'?').trim().replace(/^[^A-Za-z0-9]+/,'').slice(0,1).toUpperCase()||'?');
const short=n=>n>=1e5?'₹'+(n/1e5).toFixed(1).replace(/\.0$/,'')+'L':n>=1e3?'₹'+Math.round(n/1e3)+'K':'₹'+Math.round(n);
const card=(cls,title,sub,right,body)=>'<section class="card '+cls+'"><div class="ch"><div><h3>'+title+'</h3>'+(sub?'<small>'+sub+'</small>':'')+'</div>'+(right||'')+'</div>'+body+'</section>';
const dt=s=>{const d=D(s);return '<div class="dt"><b>'+d.getDate()+'</b>'+MO[d.getMonth()]+'</div>'};
function schedRow(it,full){
  const p=st.paid[it.id],late=!p&&!it.inc&&it.date<today();
  const when=!p&&!full?(()=>{const n=daysTo(it.date);return n<0?' · '+(-n)+' days late':n===0?' · today':n===1?' · tomorrow':' · in '+n+' days'})():'';
  return '<div class="row'+(p?' paid':'')+(late?' late':'')+'">'+dt(it.date)+
   '<div class="t"><b>'+esc(it.label)+(it.fc?'<span class="tag">Foreclosure</span>':'')+'</b><small>'+(full?esc(it.sub||''):(it.inc?'Income':esc(lender(it.lender)?.kind||'Payment')))+when+(it.est&&!p?' · est.':'')+(p?' · '+(it.inc?'received ':'paid ')+inr(p.amt)+' on '+fmt(p.date):'')+'</small></div>'+
   '<div class="amt'+(it.inc?' in':'')+'">'+(it.inc?'+':'')+inr(it.amt)+'</div>'+
   '<div class="act">'+(p?'<button class="btn s" data-act="undo" data-id="'+esc(it.id)+'">Undo</button>':'<button class="btn '+(late?'a':it.inc?'s':'p')+'" data-act="pay" data-id="'+esc(it.id)+'">'+(it.inc?'Mark received':'Mark paid')+'</button>'+(full?'<button class="btn s" data-act="esched" data-id="'+esc(it.id)+'">Edit</button>':''))+'</div></div>';
}
function txRow(t,showDate){
  const a=acct(t.acc),to=acct(t.to);
  const title=t.type==='xfer'?'Transfer':t.cat;
  const where=t.type==='xfer'?(a?.name||'?')+' → '+(to?.name||'?'):a?.name;
  const sub=(showDate?[fmt(t.date),t.note||where]:[t.note,where]).filter(Boolean).map(esc).join(' · ');
  const sign=t.type==='inc'?'+':t.type==='exp'?'−':'';
  return '<div class="row click" data-act="etx" data-id="'+esc(t.id)+'" tabindex="0" role="button"><div class="av av-'+t.type+'">'+ini(title)+'</div>'+
   '<div class="t"><b>'+esc(title)+'</b><small>'+(sub||'&nbsp;')+'</small></div><div class="amt'+(t.type==='inc'?' in':'')+'">'+sign+inr(t.amt)+'</div></div>';
}
const empty=(title,text,btn)=>'<div class="empty"><b>'+title+'</b>'+text+(btn?'<br>'+btn:'')+'</div>';
const monthBar=()=>'<div class="mon"><button type="button" data-act="mon" data-k="-1" aria-label="Previous month">‹</button><span>'+mName(ui.month)+'</span><button type="button" data-act="mon" data-k="1" aria-label="Next month">›</button></div>';
const chg=(a,b,goodUp)=>{if(!b)return '<small>No figures for last month</small>';const d=Math.round((a-b)/b*100);const good=(d>=0)===goodUp;return '<small class="'+(good?'up':'down')+'">'+(d>=0?'↗ ':'↘ ')+Math.abs(d)+'% vs last month</small>'};

/* ---------- cash-flow chart ---------- */
function flow(m){
  const cur=thisMonth();let inc=0,debt=0,liv=0;
  for(const t of st.tx){if(t.date.slice(0,7)!==m)continue;if(t.type==='inc')inc+=t.amt;else if(t.type==='exp'){if(t.cat===DEBT)debt+=t.amt;else liv+=t.amt}}
  if(m>=cur)for(const i of st.sched)if(i.date.slice(0,7)===m&&!st.paid[i.id]){if(i.inc)inc+=i.amt;else debt+=i.amt}
  if(m>cur)liv=Math.max(liv,+st.total||0);
  return {m,inc,debt,liv,plan:m>cur};
}
function chartMonths(){
  const f=[thisMonth()];
  if(st.tx.length)f.push(st.tx.reduce((a,t)=>t.date<a?t.date:a,'9999').slice(0,7));
  if(st.sched.length)f.push(st.sched[0].date.slice(0,7));
  let s=f.sort()[0];const lo=mAdd(thisMonth(),-5);if(s<lo)s=lo;
  return Array.from({length:8},(_,k)=>mAdd(s,k));
}
function chart(){
  const fs=chartMonths().map(flow);
  const M=Math.max(1,...fs.map(f=>Math.max(f.inc,f.debt+f.liv)));
  if(!fs.some(f=>f.m===ui.cm))ui.cm=thisMonth();
  const sel=fs.find(f=>f.m===ui.cm)||fs[0];
  return '<div class="chart"><div class="ax"><span>'+short(M)+'</span><span>0</span><span>−'+short(M)+'</span></div><div class="cols">'+fs.map(f=>
    '<button type="button" class="col'+(f.plan?' plan':'')+(f.m===sel.m?' on':'')+'" data-act="cm" data-k="'+f.m+'" aria-label="'+mName(f.m)+'" aria-pressed="'+(f.m===sel.m)+'"><span class="up"><i class="b-in" style="height:'+pct(f.inc,M)+'%"></i></span><span class="dn"><i class="b-debt" style="height:'+pct(f.debt,M)+'%"></i><i class="b-liv" style="height:'+pct(f.liv,M)+'%"></i></span><em>'+MO[+f.m.slice(5)-1]+'</em></button>').join('')+'</div></div>'+
   '<div class="tipbox"><b>'+mName(sel.m)+(sel.plan?' · planned':sel.m===thisMonth()?' · so far + still due':'')+'</b><span><i class="dot d-in"></i>In '+inr(sel.inc)+'</span><span><i class="dot d-debt"></i>Debt payments '+inr(sel.debt)+'</span><span><i class="dot d-liv"></i>Living '+inr(sel.liv)+'</span><span>Left over <b style="display:inline">'+inr(sel.inc-sel.debt-sel.liv)+'</b></span></div>';
}
function tip(){
  const t=today(),od=st.sched.filter(i=>!i.inc&&!st.paid[i.id]&&i.date<t);
  if(od.length)return ['You have '+od.length+' overdue payment'+(od.length>1?'s':''),inr(od.reduce((s,i)=>s+i.amt,0))+' in total. Pay these first to avoid late fees and more interest.','debts','View schedule'];
  const ni=st.sched.find(i=>i.inc&&!st.paid[i.id]);
  if(ni){const due=st.sched.filter(i=>!i.inc&&!st.paid[i.id]&&i.date<ni.date).reduce((s,i)=>s+i.amt,0);const c=cash();
    return ['Next money in: '+ni.label+' on '+fmt(ni.date),due?inr(due)+' of bills fall due before it arrives. '+(c>=due?'Your accounts can cover them.':'Your accounts hold '+inr(c)+', so decide which bill to pay first. Card bills at high interest come first.'):'No bills fall due before it arrives.','debts','View schedule'];}
  return ['Build an emergency fund','With the debts handled, set aside three months of living costs as a goal.','goals','Set a goal'];
}

/* ---------- views ---------- */
const ui={view:'home',month:thisMonth(),q:'',ft:'all',dtab:'sched',cm:thisMonth()};
const NAV=[['home','Dashboard'],['tx','Transactions'],['debts','Debts'],['budget','Budget'],['accounts','Accounts'],['goals','Goals'],['settings','Settings']];
const TABS=[['home','Home'],['tx','Activity'],['debts','Debts'],['budget','Budget'],['more','More']];
const V={};

V.home=()=>{
  const left=debtLeft(),start=debtStart(),cm=thisMonth(),s=sums(cm),ls=sums(mAdd(cm,-1)),money=cash(),paidPct=pct(start-left,start);
  const b=lBal(),open=Object.values(b).filter(v=>v>=1).length;
  const nx=st.sched.find(i=>!i.inc&&!st.paid[i.id]);
  const fresh=!st.tx.length&&st.accounts.every(a=>!+a.open);
  let h='<div class="dash">';
  if(fresh)h+='<div class="banner"><div class="grow"><b>Start with today\'s balances.</b> Enter what is in your bank and wallet now so every figure here is real.</div><button class="btn" data-go="accounts">Set balances</button></div>';
  h+=card('c-bal','<span class="big">'+inr(money)+'</span>','Balance overview · net worth '+inr(money-left),'<div class="legend"><span><i class="dot d-in"></i>Income</span><span><i class="dot d-debt"></i>Debt</span><span><i class="dot d-liv"></i>Living</span></div>',chart());
  h+='<section class="card c-stats"><div class="stat"><span class="k">Income this month</span><b>'+inr(s.inc)+'</b>'+chg(s.inc,ls.inc,true)+'</div><div class="stat"><span class="k">Spent this month</span><b>'+inr(s.exp)+'</b>'+chg(s.exp,ls.exp,false)+'</div><div class="stat"><span class="k">Debt left</span><b>'+inr(left)+'</b><small class="up">'+inr(start-left)+' repaid so far</small></div></section>';
  const soon=st.sched.filter(i=>!i.inc&&!st.paid[i.id]).slice(0,6);
  h+=card('c-dc','Debts','Quick actions','<button class="pill" data-go="debts">All debts</button>',
   '<div class="dcard"><div class="dc2"></div><div class="dc1"><span class="k">Debt left</span><b>'+inr(left)+'</b><span style="font-size:13px;font-weight:600">'+debtFree()+'</span><div class="bar"><i style="width:'+paidPct+'%"></i></div><div class="dcf"><span>'+open+' of '+st.lenders.length+' open</span><span>'+Math.round(paidPct)+'% repaid</span></div></div></div>'+
   '<div class="qa">'+[['add','plus','Add',''],['add','xfer','Transfer','xfer'],['pay','pay','Pay bill',''],['extra','extra','Extra',''],['','more','More','']].map(([a,i,t,ty])=>'<button type="button" '+(a?'data-act="'+a+'"':'data-go="debts"')+(ty?' data-type="'+ty+'"':'')+(a==='pay'?(nx?' data-id="'+esc(nx.id)+'"':' disabled'):'')+'><span>'+ic(i)+'</span>'+t+'</button>').join('')+'</div>'+
   (soon.length?'<div><div class="k" style="margin-bottom:8px">Due soon</div><div class="due">'+soon.map(i=>'<button type="button" data-act="pay" data-id="'+esc(i.id)+'" class="'+(i.date<today()?'late':'')+'" title="'+esc(i.label)+'"><span class="av">'+ini(lender(i.lender)?.name||i.label)+'</span><small><b>'+short(i.amt)+'</b><br>'+fmt(i.date)+'</small></button>').join('')+'</div></div>':''));
  const tot=+st.total||0;
  h+=card('c-lim lim','Monthly spending limit','Living costs, not counting debt payments','<button class="pill" data-go="budget" aria-label="Edit budget">'+ic('pen')+'</button>',
   tot?'<div><div class="bar"><i class="'+(s.living>tot?'o':'')+'" style="width:'+pct(s.living,tot)+'%"></i></div><div class="lr"><span><b>'+inr(s.living)+'</b> spent'+(s.living>tot?' · <span class="over">'+inr(s.living-tot)+' over</span>':' · '+inr(tot-s.living)+' left')+'</span><span class="k">'+inr(tot)+'</span></div></div>':'<p class="k" style="margin:0">No limit set. Tap the pencil to add one.</p>');
  const [tt,tx,tv,tb]=tip();
  h+='<section class="card c-tip"><div><h3>'+esc(tt)+'</h3><p>'+esc(tx)+'</p><button class="lnk" data-go="'+tv+'">'+tb+ic('chev')+'</button></div></section>';
  const rec=sortedTx(st.tx).slice(0,8);
  h+=card('c-hist','Transaction history','Latest first','<button class="pill" data-go="tx">All</button>',rec.length?'<div>'+rec.map(t=>txRow(t,1)).join('')+'</div>':empty('No transactions yet','Add your spending and income to see them here.','<button class="btn p" data-act="add">Add transaction</button>'));
  const cats=Object.entries(s.by).sort((x,y)=>y[1]-x[1]);
  h+=card('c-cost','Cost analysis','Spending in '+mName(cm),'',s.exp?'<span class="big" style="font-size:32px">'+inr(s.exp)+'</span><div class="seg">'+cats.map(([c,v],k)=>'<i style="flex:'+v+';background:'+PAL[k%PAL.length]+'" title="'+esc(c)+'"></i>').join('')+'</div><div class="cl">'+cats.slice(0,8).map(([c,v],k)=>'<div><span><i class="dot" style="background:'+PAL[k%PAL.length]+'"></i>'+esc(c)+'</span><span>'+Math.round(v/s.exp*100)+'%</span></div>').join('')+'</div>':empty('Nothing spent yet','Spending this month will be split by category here.'));
  h+=card('c-health','Financial health','Debt repaid since 14 Dec','',
   '<div><svg class="gauge" viewBox="0 0 200 112"><path class="g0" d="M16 100 A84 84 0 0 1 184 100" pathLength="100"/><path class="g1" d="M16 100 A84 84 0 0 1 184 100" pathLength="100" style="stroke-dasharray:'+Math.max(.01,paidPct)+' 100"/></svg><div class="gv"><b>'+Math.round(paidPct)+'%</b><span>of '+inr(start)+' cleared</span></div></div><p class="k" style="margin:0">'+inr(start-left)+' repaid, '+inr(left)+' to go. '+debtFree()+'.</p>');
  h+=card('c-goal','Goal tracker','Savings goals','<button class="pill" data-act="agoal">'+ic('plus')+'Add goal</button>',st.goals.length?'<div>'+st.goals.slice(0,4).map((g,k)=>{const left=Math.max(0,g.target-g.saved);return '<div class="goal"><span class="gt">'+ini(g.name)+'</span><div class="gr">'+esc(g.name)+'<span>'+Math.round(pct(g.saved,g.target))+'%</span></div><div style="grid-column:2" class="bar"><i class="'+(k%2?'o':'')+'" style="width:'+pct(g.saved,g.target)+'%"></i></div><small>'+inr(g.saved)+' of '+inr(g.target)+(left<1?' · reached':g.by?' · by '+fmt(g.by)+' '+D(g.by).getFullYear():'')+'</small></div>'}).join('')+'</div>':empty('No goals yet','An emergency fund is a good first goal.','<button class="btn s" data-act="agoal">Add goal</button>'));
  return h+'</div>';
};

V.tx=()=>'<div class="ph"><h1>Transactions</h1><div class="btns"><button class="btn s" data-act="add" data-type="xfer">'+ic('xfer')+'Transfer</button><button class="btn p" data-act="add">'+ic('plus')+'Add transaction</button></div></div>'+
  '<div class="toolbar" style="margin-bottom:14px">'+monthBar()+'<input id="q" type="search" placeholder="Search notes or categories" value="'+esc(ui.q)+'" aria-label="Search"><select id="ft" aria-label="Show"><option value="all">Everything</option><option value="exp">Expenses</option><option value="inc">Income</option><option value="xfer">Transfers</option></select></div><div id="txl"></div>';
function txList(){
  const s=sums(ui.month),q=ui.q.trim().toLowerCase();
  const list=sortedTx(st.tx.filter(t=>t.date.slice(0,7)===ui.month&&(ui.ft==='all'||t.type===ui.ft)&&(!q||(t.note+' '+t.cat+' '+(acct(t.acc)?.name||'')).toLowerCase().includes(q))));
  let h='<div class="sum3"><div><span class="k">In</span><b class="in">'+inr(s.inc)+'</b></div><div><span class="k">Out</span><b>'+inr(s.exp)+'</b></div><div><span class="k">Left over</span><b>'+inr(s.inc-s.exp)+'</b></div></div><section class="card">';
  if(!list.length)return h+empty(q||ui.ft!=='all'?'Nothing matches':'No transactions in '+mName(ui.month),q?'Try a different search.':'Add income or spending to see it here.',q?'':'<button class="btn p" data-act="add">Add transaction</button>')+'</section>';
  let cur='';h+='<div>';
  for(const t of list){
    if(t.date!==cur){cur=t.date;const day=list.filter(x=>x.date===cur&&x.type==='exp').reduce((a,x)=>a+x.amt,0);h+='<div class="mh"><h3>'+fmtY(cur)+'</h3>'+(day?'<span class="k">'+inr(day)+' spent</span>':'')+'</div>'}
    h+=txRow(t);
  }
  return h+'</div></section>';
}

V.debts=()=>{
  const b=lBal(),left=debtLeft(),start=debtStart();
  let h='<div class="ph"><div><h1>Debts</h1><p class="k" style="margin:4px 0 0">'+debtFree()+'</p></div><div class="btns"><button class="btn s" data-act="extra">'+ic('extra')+'Extra payment</button><button class="btn s" data-act="adebt">Add a debt</button><button class="btn p" data-act="asched">'+ic('plus')+'Scheduled payment</button></div></div>';
  h+='<div class="sum3"><div><span class="k">Still owed</span><b>'+inr(left)+'</b><div class="bar" style="margin-top:8px"><i style="width:'+pct(start-left,start)+'%"></i></div></div><div><span class="k">Due this month, unpaid</span><b>'+inr(st.sched.filter(i=>!i.inc&&!st.paid[i.id]&&i.date.slice(0,7)===thisMonth()).reduce((s,i)=>s+i.amt,0))+'</b></div><div><span class="k">Repaid</span><b class="in">'+inr(start-left)+'</b><small>'+Object.values(b).filter(v=>v>=1).length+' of '+st.lenders.length+' debts open</small></div></div>';
  h+='<div class="tabs2" role="tablist">'+[['sched','Schedule'],['len','Balances'],['pv','Plan vs actual']].map(([k,t])=>'<button role="tab" data-act="dtab" data-k="'+k+'" aria-selected="'+(ui.dtab===k)+'">'+t+'</button>').join('')+'</div>';
  if(ui.dtab==='sched'){
    h+='<section class="card">';
    let cur='';
    if(!st.sched.length)h+=empty('No payments scheduled','Add the bills and EMIs you plan to pay.');
    for(const it of st.sched){
      const m=it.date.slice(0,7);
      if(m!==cur){cur=m;h+='<div class="mh"><h2>'+mName(m)+'</h2><span class="k">'+inr(st.sched.filter(i=>!i.inc&&i.date.slice(0,7)===m).reduce((s,i)=>s+i.amt,0))+' out</span></div>'}
      h+=schedRow(it,1);
    }
    h+='<p class="k" style="margin:4px 0 0">"est." amounts come from the lender\'s schedule or the plan. Change the amount when you mark it paid if the real bill differs.</p></section>';
  }else if(ui.dtab==='len'){
    h+='<div class="cards">'+st.lenders.map(l=>{
      const v=b[l.id],nx=st.sched.find(i=>i.lender===l.id&&!st.paid[i.id]);
      return '<section class="card'+(v<1?' done':'')+'"><div class="ch"><div><h3>'+esc(l.name)+'</h3><small>'+esc(l.kind)+(l.rate?' · '+esc(l.rate):'')+'</small></div><span class="av av-exp">'+ini(l.name)+'</span></div><div class="val">'+(v<1?'Cleared':inr(v))+'</div><div class="bar"><i style="width:'+pct(l.start-v,l.start)+'%"></i></div><small>'+inr(l.start-v)+' repaid of '+inr(l.start)+'</small><dl><dt>Next</dt><dd>'+(nx?inr(nx.amt)+' on '+fmt(nx.date):'Nothing scheduled')+'</dd>'+(l.emi?'<dt>EMI</dt><dd>'+inr(l.emi)+(l.gst?' + GST':'')+'</dd>':'')+(l.plan?'<dt>Plan</dt><dd>'+esc(l.plan)+'</dd>':'')+'</dl><div class="btns"><button class="btn s" data-act="edebt" data-id="'+esc(l.id)+'">Edit</button></div></section>';
    }).join('')+'</div>';
    if(st.extra.length)h+='<section class="card" style="margin-top:14px"><h3>Extra payments</h3><div>'+st.extra.map(e=>'<div class="row paid">'+dt(e.date)+'<div class="t"><b>'+esc(lender(e.lender)?.name||'Removed debt')+'</b><small>'+esc(e.note||'Extra payment')+'</small></div><div class="amt">'+inr(e.amt)+'</div><div class="act"><button class="btn s" data-act="rmextra" data-id="'+esc(e.id)+'">Remove</button></div></div>').join('')+'</div></section>';
  }else{
    const ms=[...new Set(st.sched.filter(i=>!i.inc).map(i=>i.date.slice(0,7)))].sort();
    const plan=m=>Math.max(0,start-st.sched.filter(i=>!i.inc&&i.date.slice(0,7)<=m).reduce((s,i)=>s+(i.amt-(+i.int||0)),0));
    const act=m=>{let s=start;for(const i of st.sched){const p=st.paid[i.id];if(p&&p.date.slice(0,7)<=m)s-=prinOf(i)}for(const e of st.extra)if(e.date.slice(0,7)<=m)s-=+e.amt||0;return Math.max(0,s)};
    h+=card('','Debt left at the end of each month','<span class="legend" style="margin-top:6px"><span><i class="dot d-in"></i>Plan</span><span><i class="dot d-debt"></i>Actual</span></span>','',ms.length?'<div class="pv">'+ms.map(m=>{
      const pl=plan(m),ac=m>thisMonth()?null:act(m);
      return '<div>'+MO[+m.slice(5)-1]+' '+m.slice(2,4)+'</div><div class="rows"><div class="r" style="width:'+pct(pl,start)+'%"></div>'+(ac==null?'':'<div class="r a" style="width:'+pct(ac,start)+'%"></div>')+'<small class="k">Plan '+inr(pl)+(ac==null?'':' · Actual '+inr(ac))+'</small></div>';
    }).join('')+'</div>':empty('No plan yet','Add scheduled payments to see the plan.'));
  }
  return h;
};

V.budget=()=>{
  const s=sums(ui.month),tot=+st.total||0;
  let h='<div class="ph"><h1>Budget</h1>'+monthBar()+'</div><div class="stack">';
  h+='<section class="card lim"><div class="ch"><div><span class="k">Living costs in '+mName(ui.month)+' (not counting debt payments)</span><div class="big" style="margin-top:6px">'+inr(s.living)+(tot?' <span class="k" style="font-size:15px;letter-spacing:0">of '+inr(tot)+'</span>':'')+'</div></div><label class="f" for="bTot" style="width:170px">Monthly living budget<input id="bTot" type="number" inputmode="numeric" min="0" step="100" value="'+(tot||'')+'"></label></div>'+
   (tot?'<div><div class="bar"><i class="'+(s.living>tot?'o':'')+'" style="width:'+pct(s.living,tot)+'%"></i></div><div class="lr"><span>'+(s.living>tot?'<span class="over">'+inr(s.living-tot)+' over budget</span>':inr(tot-s.living)+' left to spend')+'</span></div></div>':'')+'</section>';
  h+='<section class="card"><div class="ch"><div><h3>By category</h3><small>Set a monthly limit for any category you want to watch. Leave blank for no limit.</small></div></div><div>';
  for(const c of st.cats.exp){
    const sp=s.by[c]||0,lim=+st.budgets[c]||0;
    h+='<div class="cat"><span><b style="font-weight:600">'+esc(c)+'</b><br>'+inr(sp)+(lim&&sp>lim?' <span class="over">'+inr(sp-lim)+' over</span>':lim?' <span class="k">'+inr(lim-sp)+' left</span>':'')+'</span><label class="lim2" for="bl-'+esc(c)+'">limit<input id="bl-'+esc(c)+'" data-bud="'+esc(c)+'" type="number" inputmode="numeric" min="0" step="100" value="'+(lim||'')+'"></label>'+(lim?'<div class="bar"><i class="'+(sp>lim?'o':'')+'" style="width:'+pct(sp,lim)+'%"></i></div>':'')+'</div>';
  }
  return h+'</div></section></div>';
};

V.accounts=()=>{
  const money=cash(),left=debtLeft();
  let h='<div class="ph"><h1>Accounts</h1><div class="btns"><button class="btn s" data-act="add" data-type="xfer">'+ic('xfer')+'Move money</button><button class="btn p" data-act="aacc">'+ic('plus')+'Add account</button></div></div>';
  h+='<div class="sum3"><div><span class="k">In accounts</span><b>'+inr(money)+'</b></div><div><span class="k">Debts</span><b>'+inr(left)+'</b></div><div><span class="k">Net worth</span><b>'+inr(money-left)+'</b></div></div>';
  h+=st.accounts.length?'<div class="cards">'+st.accounts.map(a=>'<section class="card"><div class="ch"><div><h3>'+esc(a.name)+'</h3><small>'+esc(a.type)+'</small></div><span class="av av-inc">'+ini(a.name)+'</span></div><div class="val">'+inr(accBal(a.id))+'</div><small>Started at '+inr(+a.open||0)+' · '+st.tx.filter(t=>t.acc===a.id||t.to===a.id).length+' transactions</small><div class="btns"><button class="btn s" data-act="eacc" data-id="'+esc(a.id)+'">Edit</button></div></section>').join('')+'</div>':'<section class="card">'+empty('No accounts yet','Add your bank account, cash and wallets.','<button class="btn p" data-act="aacc">Add account</button>')+'</section>';
  return h+'<p class="k" style="margin-top:16px">Credit cards and loans live under Debts. When you pay one, it comes out of the account you pick here.</p>';
};

V.goals=()=>{
  let h='<div class="ph"><h1>Goals</h1><button class="btn p" data-act="agoal">'+ic('plus')+'Add goal</button></div>';
  if(!st.goals.length)return h+'<section class="card">'+empty('No savings goals yet','An emergency fund is a good first one once the debts are cleared.','<button class="btn p" data-act="agoal">Add goal</button>')+'</section>';
  return h+'<div class="cards">'+st.goals.map((g,k)=>{
    const left=Math.max(0,g.target-g.saved),ms=g.by?Math.max(1,(D(g.by).getFullYear()-new Date().getFullYear())*12+D(g.by).getMonth()-new Date().getMonth()):0;
    return '<section class="card'+(left<1?' done':'')+'"><div class="ch"><div><h3>'+esc(g.name)+'</h3><small>'+(g.by?'By '+fmtY(g.by):'No date set')+'</small></div><span class="av av-inc">'+ini(g.name)+'</span></div><div class="val">'+inr(g.saved)+' <span class="k" style="font-size:14px">of '+inr(g.target)+'</span></div><div class="bar"><i class="'+(k%2?'o':'')+'" style="width:'+pct(g.saved,g.target)+'%"></i></div><small>'+(left<1?'Reached':inr(left)+' to go'+(ms?' · about '+inr(left/ms)+' a month':''))+'</small><div class="btns"><button class="btn p" data-act="goaladd" data-id="'+esc(g.id)+'">Add money</button><button class="btn s" data-act="egoal" data-id="'+esc(g.id)+'">Edit</button></div></section>';
  }).join('')+'</div>';
};

V.settings=()=>{
  let h='<div class="ph"><h1>Settings</h1></div><div class="cards">';
  let sy='';
  if(!sb)sy='<p style="margin:0">Saved in this browser only. Add your Supabase details to <b>config.js</b> to sync your phone and laptop.</p>';
  else if(user)sy='<p style="margin:0">Signed in as <b>'+esc(user.email)+'</b>. Changes save to your account and show on every device you sign in on.</p><div class="btns"><button class="btn s" data-act="signout">Sign out</button></div>';
  else sy='<p style="margin:0">You are using Almostry on this device only.</p><div class="btns"><button class="btn p" data-act="signin">Sign in to sync</button></div>';
  h+=card('','Sync','','',sy);
  const th=document.documentElement.dataset.theme||'';
  h+=card('','Appearance','','','<div class="tabs2" role="radiogroup" aria-label="Theme" style="margin:0">'+[['','Match device'],['light','Light'],['dark','Dark']].map(([k,t])=>'<button role="radio" data-act="theme" data-k="'+k+'" aria-selected="'+(th===k)+'" aria-checked="'+(th===k)+'">'+t+'</button>').join('')+'</div>');
  h+=card('','Backup','','','<p style="margin:0">Download everything as a file, or load a backup file. Loading replaces what is here now.</p><div class="btns"><button class="btn p" data-act="export">Download backup</button><button class="btn s" data-act="import">Load backup</button></div>');
  h+=card('','Categories','','','<p class="k" style="margin:0"><b>Spending:</b> '+st.cats.exp.map(esc).join(', ')+'</p><p class="k" style="margin:0"><b>Income:</b> '+st.cats.inc.map(esc).join(', ')+'</p><p class="k" style="margin:0">Add a new one from the category list when you add a transaction.</p>');
  h+=card('','Start over','','','<p style="margin:0">Put back the original debt plan from 14 Dec 2026 and clear every transaction, account and goal.</p><div class="btns"><button class="btn s danger" data-act="reset">Start over</button></div>');
  return h+'</div><footer>Made by Het &amp; Claude</footer>';
};

V.more=()=>'<div class="ph"><h1>More</h1></div><div class="menu">'+
  [['accounts','Accounts',inr(cash())+' across '+st.accounts.length],['goals','Goals',st.goals.length?st.goals.length+' saving':'None yet'],['settings','Settings',user?'Synced as '+esc(user.email):'Sync and backup']].map(([v,t,s])=>'<button data-go="'+v+'"><span class="av">'+ic(v)+'</span><span class="grow"><b>'+t+'</b><span class="k">'+s+'</span></span>'+ic('chev')+'</button>').join('')+'</div><footer>Made by Het &amp; Claude</footer>';

const calm=matchMedia('(prefers-reduced-motion: reduce)');
let animT=0;
function countUp(root){
  if(calm.matches)return;
  const els=[...root.querySelectorAll('.big,.stat b,.dc1 b,.sum3 b,.val,.gv b')].filter(e=>!e.children.length);
  const jobs=els.map(el=>{const t=el.textContent,m=t.match(/^(−?)₹([\d,]+)$/)||t.match(/^()(\d+)(%)$/);if(!m)return null;const n=+m[2].replace(/,/g,'');if(!n)return null;return {el,t,n,neg:m[1],pc:m[3]==='%'}}).filter(Boolean);
  if(!jobs.length)return;
  const t0=performance.now(),dur=750;
  const step=now=>{
    const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);
    for(const j of jobs){if(!j.el.isConnected)continue;const v=Math.round(j.n*e);j.el.textContent=p<1?(j.pc?v+'%':j.neg+'₹'+v.toLocaleString('en-IN')):j.t}
    if(p<1)requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function render(mode){
  const v=ui.view,main=$('#view');
  main.classList.remove('enter','swap');
  main.innerHTML=(V[v]||V.home)();
  if(mode){void main.offsetWidth;main.classList.add(mode);clearTimeout(animT);animT=setTimeout(()=>main.classList.remove('enter','swap'),1300);if(mode==='enter')countUp(main)}
  if(v==='tx'){$('#txl').innerHTML=txList();$('#ft').value=ui.ft}
  $('#sideNav').innerHTML=NAV.map(([k,t],i)=>(i===4?'<hr>':'')+'<button data-go="'+k+'"'+(k===v?' aria-current="page"':'')+'>'+ic(k)+t+'</button>').join('');
  const tab=['accounts','goals','settings','more'].includes(v)?'more':v;
  $('#tabs').innerHTML=TABS.map(([k,t])=>'<button data-go="'+k+'"'+(k===tab?' aria-current="page"':'')+'>'+ic(k)+t+'</button>').join('');
  const nx=st.sched.find(i=>!i.inc&&!st.paid[i.id]);
  $('#promo').innerHTML='<b>'+debtFree()+'</b><p>'+inr(debtLeft())+' to go.'+(nx?' Next: '+esc(nx.label)+', '+inr(nx.amt)+' on '+fmt(nx.date)+'.':'')+'</p>'+(nx?'<button class="btn p" data-act="pay" data-id="'+esc(nx.id)+'">Mark next paid</button>':'<button class="btn p" data-go="debts">Open debts</button>');
  $('#who').innerHTML='<span class="av av-inc">'+(user?ini(user.email):'H')+'</span><span>'+(user?'<b>'+esc(user.email.split('@')[0])+'</b><br>'+esc(user.email):'<b>Not signed in</b><br>Saved on this device')+'</span>';
  const gq=$('#gq');if(gq&&document.activeElement!==gq)gq.value=ui.q;
  $('#themeBtn').innerHTML=ic(isDark()?'sun':'moon');
  $('#themeBtn').setAttribute('aria-label',isDark()?'Switch to light mode':'Switch to dark mode');
}
function go(v){ui.view=v;render('enter');window.scrollTo(0,0)}

/* ---------- theme ---------- */
const darkMQ=matchMedia('(prefers-color-scheme: dark)');
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':darkMQ.matches};
function setTheme(t){
  if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;
  try{if(t)localStorage.setItem('almostry-theme',t);else localStorage.removeItem('almostry-theme')}catch(e){}
  document.querySelector('meta[name=theme-color]').content=isDark()?'#0c0e0b':'#f3f3f1';
  render();
}
$('#themeBtn').addEventListener('click',()=>setTheme(isDark()?'light':'dark'));
darkMQ.addEventListener('change',()=>{if(!document.documentElement.dataset.theme)setTheme('')});
document.querySelector('meta[name=theme-color]').content=isDark()?'#0c0e0b':'#f3f3f1';
const commit=()=>{save();render()};
document.addEventListener('input',e=>{
  if(e.target.id!=='gq')return;
  ui.q=e.target.value;
  if(ui.view==='tx'){const q=$('#q');if(q)q.value=ui.q;$('#txl').innerHTML=txList()}
  else{ui.view='tx';render();window.scrollTo(0,0)}
});

/* ---------- dialogs ---------- */
const dlg=$('#dlg'),dlgf=$('#dlgf');let onSave=null,onDel=null;
function modal(title,body,saveFn,delFn,saveText){
  dlgf.innerHTML='<div class="dh"><h2>'+esc(title)+'</h2><button type="button" class="x" data-act="close" aria-label="Close">×</button></div>'+body+'<p class="err" id="merr" hidden></p><div class="df">'+(delFn?'<button type="button" class="btn s danger" data-act="mdel">Delete</button>':'')+'<span class="grow"></span><button type="button" class="btn s" data-act="close">Cancel</button><button type="submit" class="btn p">'+(saveText||'Save')+'</button></div>';
  onSave=saveFn;onDel=delFn;
  dlg.showModal();
  const f=dlgf.querySelector('input:not([type=radio]):not([type=hidden]),select');if(f&&matchMedia('(pointer:fine)').matches)f.focus();
}
dlgf.addEventListener('submit',e=>{
  e.preventDefault();
  const r=onSave&&onSave(new FormData(dlgf));
  if(r){const m=$('#merr');m.textContent=r;m.hidden=false;return}
  dlg.close();commit();
});
const inp=(name,label,type,val,extra)=>'<label class="f" for="m-'+name+'">'+label+'<input id="m-'+name+'" name="'+name+'" type="'+type+'" value="'+esc(val??'')+'" '+(extra||'')+'></label>';
const sel=(name,label,opts,val)=>'<label class="f" for="m-'+name+'">'+label+'<select id="m-'+name+'" name="'+name+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(String(v)===String(val)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
const money=(name,label,val)=>inp(name,label,'number',val,'inputmode="decimal" min="0" step="0.01"');
const accOpts=(none)=>(none?[['','Not from a tracked account']]:[]).concat(st.accounts.map(a=>[a.id,a.name]));

function catOpts(type,val){
  const list=st.cats[type]||[];
  return list.map(c=>'<option'+(c===val?' selected':'')+'>'+esc(c)+'</option>').join('')+'<option value="__new">New category…</option>';
}
function openTx(t,preType){
  const type=t?.type||preType||'exp';
  const body='<div class="tseg" role="radiogroup" aria-label="Type">'+[['exp','Expense'],['inc','Income'],['xfer','Transfer']].map(([v,l])=>'<label><input type="radio" name="type" value="'+v+'"'+(v===type?' checked':'')+'><span>'+l+'</span></label>').join('')+'</div>'+
   '<div class="f2">'+money('amt','Amount (₹)',t?.amt)+inp('date','Date','date',t?.date||today(),'required')+'</div>'+
   '<div class="f2"><label class="f" for="m-cat" id="m-catw"'+(type==='xfer'?' hidden':'')+'>Category<select id="m-cat" name="cat">'+catOpts(type==='xfer'?'exp':type,t?.cat)+'</select></label>'+
   sel('acc',type==='xfer'?'From account':'Account',accOpts(true),t?t.acc:(st.accounts[0]?.id||''))+'</div>'+
   '<label class="f" for="m-newcat" id="m-newcatw" hidden>New category name<input id="m-newcat" name="newcat" maxlength="40"></label>'+
   '<div id="m-tow"'+(type==='xfer'?'':' hidden')+'>'+sel('to','To account',accOpts(),t?.to||st.accounts[1]?.id||'')+'</div>'+
   inp('note','Note','text',t?.note,'maxlength="120" placeholder="Optional"');
  modal(t?'Edit transaction':'Add transaction',body,fd=>{
    const ty=fd.get('type'),amt=num(fd.get('amt'));
    if(!(amt>0))return 'Enter an amount above zero.';
    const acc=fd.get('acc')||'',to=fd.get('to')||'';
    if(ty==='xfer'&&(!acc||!to||acc===to))return 'Pick two different accounts to move money between.';
    let cat=fd.get('cat');
    if(ty!=='xfer'&&cat==='__new'){cat=String(fd.get('newcat')||'').trim();if(!cat)return 'Type a name for the new category.';if(!st.cats[ty].includes(cat))st.cats[ty].splice(Math.max(0,st.cats[ty].length-(ty==='exp'?1:0)),0,cat)}
    const o={id:t?.id||uid(),type:ty,amt,date:fd.get('date')||today(),acc,cat:ty==='xfer'?'Transfer':cat,note:String(fd.get('note')||'').trim(),ts:t?.ts||Date.now()};
    if(ty==='xfer')o.to=to;
    if(t?.link)o.link=t.link;
    if(t){st.tx[st.tx.findIndex(x=>x.id===t.id)]=o}else st.tx.push(o);
    if(o.link&&st.paid[o.link])st.paid[o.link]={...st.paid[o.link],amt:o.amt,date:o.date};
    const ex=st.extra.find(e=>e.tx===o.id);if(ex){ex.amt=o.amt;ex.date=o.date}
    if(!t)ui.month=o.date.slice(0,7);
  },t?()=>{removeTx(t.id)}:null);
}
function removeTx(id){
  const t=st.tx.find(x=>x.id===id);if(!t)return;
  st.tx=st.tx.filter(x=>x.id!==id);
  if(t.link&&st.paid[t.link]?.tx===id)delete st.paid[t.link];
  st.extra=st.extra.filter(e=>e.tx!==id);
}
dlgf.addEventListener('change',e=>{
  const n=e.target.name;
  if(n==='type'){
    const ty=e.target.value;
    $('#m-catw').hidden=ty==='xfer';
    if(ty!=='xfer')$('#m-cat').innerHTML=catOpts(ty);
    $('#m-tow').hidden=ty!=='xfer';
    $('#m-newcatw').hidden=true;
    const al=$('#m-acc').previousSibling;if(al)al.textContent=ty==='xfer'?'From account':'Account';
  }
  if(n==='cat')$('#m-newcatw').hidden=e.target.value!=='__new';
});

function openPay(id){
  const it=st.sched.find(i=>i.id===id);if(!it)return;
  modal(it.inc?'Mark received':'Mark paid','<p style="margin:0"><b>'+esc(it.label)+'</b><br><span class="k">Planned '+inr(it.amt)+' on '+fmtY(it.date)+'</span></p><div class="f2">'+money('amt','Amount (₹)',it.amt)+inp('date','Date','date',today())+'</div>'+
   sel('acc',it.inc?'Into account':'Paid from account',accOpts(true),st.accounts[0]?.id||'')+'<p class="k" style="margin:0">'+(it.inc?'This adds the money to that account.':'This records a "'+DEBT+'" expense from that account and lowers what you owe.')+'</p>',fd=>{
    const amt=num(fd.get('amt'));if(!(amt>=0))return 'Enter the amount.';
    const date=fd.get('date')||today(),acc=fd.get('acc')||'';
    const rec={amt,date};
    if(acc&&amt>0){const tid=uid();st.tx.push({id:tid,type:it.inc?'inc':'exp',amt,date,acc,cat:it.inc?(it.cat||'Other income'):DEBT,note:it.label,link:it.id,ts:Date.now()});rec.tx=tid}
    st.paid[it.id]=rec;
  },null,it.inc?'Mark received':'Mark paid');
}
function undoPay(id){
  const p=st.paid[id];if(!p)return;
  if(p.tx)st.tx=st.tx.filter(t=>t.id!==p.tx);
  delete st.paid[id];commit();
}
function openSched(it){
  const ls=st.lenders.map(l=>[l.id,l.name]);
  const kind=it?(it.inc?'inc':'pay'):'pay';
  modal(it?'Edit scheduled item':'Add scheduled payment',
   sel('kind','What is it',[['pay','A debt payment'],['inc','Expected income']],kind)+
   sel('lender','Debt',ls,it?.lender||ls[0]?.[0])+
   inp('label','Name','text',it?.label||'','maxlength="80" placeholder="e.g. SBI bill"')+
   '<div class="f2">'+inp('date','Date','date',it?.date||today())+money('amt','Amount (₹)',it?.amt)+'</div>'+
   money('int','Of which interest, fees or GST (₹)',it?.int||0)+inp('sub','Note','text',it?.sub||'','maxlength="120"'),fd=>{
    const amt=num(fd.get('amt')),inc=fd.get('kind')==='inc';if(!(amt>0))return 'Enter an amount above zero.';
    const ln=fd.get('lender');if(!inc&&!lender(ln))return 'Add the debt first, then schedule its payments.';
    const o={...(it||{}),id:it?.id||'u-'+uid(),date:fd.get('date')||today(),amt,int:inc?0:Math.min(amt,num(fd.get('int'))||0),label:String(fd.get('label')||'').trim()||(inc?'Income':lender(ln).name+' payment'),sub:String(fd.get('sub')||'').trim()};
    delete o.est;
    if(inc){o.inc=1;o.cat=o.cat||'Other income';delete o.lender}else{delete o.inc;delete o.cat;o.lender=ln}
    if(it)st.sched[st.sched.findIndex(x=>x.id===it.id)]=o;else st.sched.push(o);
    sortSched();
  },it?()=>{const p=st.paid[it.id];if(p?.tx)st.tx=st.tx.filter(t=>t.id!==p.tx);delete st.paid[it.id];st.sched=st.sched.filter(x=>x.id!==it.id)}:null);
}
function openDebt(l){
  modal(l?'Edit debt':'Add a debt',inp('name','Name','text',l?.name||'','maxlength="60" required placeholder="e.g. Bajaj EMI"')+
   '<div class="f2">'+sel('kind','Type',[['Card','Credit card'],['Loan','Loan'],['EMI','EMI'],['Other','Other']],l?.kind||'Loan')+money('start','Amount owed at the start (₹)',l?.start)+'</div>'+
   inp('rate','Interest','text',l?.rate||'','maxlength="60" placeholder="e.g. 18% a year"')+'<div class="f2">'+money('emi','Monthly EMI (₹, optional)',l?.emi||'')+inp('plan','Plan','text',l?.plan||'','maxlength="60" placeholder="e.g. Foreclose Jun 2027"')+'</div>',fd=>{
    const name=String(fd.get('name')||'').trim(),start=num(fd.get('start'));
    if(!name)return 'Give the debt a name.';if(!(start>0))return 'Enter how much is owed.';
    const o={...(l||{}),id:l?.id||'d-'+uid(),name,kind:fd.get('kind'),start,rate:String(fd.get('rate')||'').trim(),emi:num(fd.get('emi'))||0,plan:String(fd.get('plan')||'').trim()};
    if(l)st.lenders[st.lenders.findIndex(x=>x.id===l.id)]=o;else st.lenders.push(o);
  },l?()=>{
    if(!confirm('Delete '+l.name+' and its scheduled payments? Transactions already recorded stay.'))return;
    st.sched=st.sched.filter(i=>{if(i.lender===l.id){delete st.paid[i.id];return false}return true});
    st.extra=st.extra.filter(e=>e.lender!==l.id);
    st.lenders=st.lenders.filter(x=>x.id!==l.id);
  }:null);
}
function openExtra(){
  if(!st.lenders.length){alert('Add a debt first.');return}
  modal('Log extra payment','<p class="k" style="margin:0">For a prepayment or anything not on the schedule. It lowers that debt by the full amount.</p>'+sel('lender','Debt',st.lenders.map(l=>[l.id,l.name]),st.lenders[0].id)+'<div class="f2">'+money('amt','Amount (₹)','')+inp('date','Date','date',today())+'</div>'+sel('acc','Paid from account',accOpts(true),st.accounts[0]?.id||'')+inp('note','Note','text','','maxlength="80"'),fd=>{
    const amt=num(fd.get('amt'));if(!(amt>0))return 'Enter an amount above zero.';
    const e={id:uid(),lender:fd.get('lender'),amt,date:fd.get('date')||today(),note:String(fd.get('note')||'').trim()};
    const acc=fd.get('acc');
    if(acc){e.tx=uid();st.tx.push({id:e.tx,type:'exp',amt,date:e.date,acc,cat:DEBT,note:(lender(e.lender)?.name||'')+' extra payment',ts:Date.now()})}
    st.extra.push(e);
  });
}
function openAcc(a){
  modal(a?'Edit account':'Add account',inp('name','Name','text',a?.name||'','maxlength="40" placeholder="e.g. HDFC savings"')+'<div class="f2">'+sel('type','Type',[['Bank','Bank'],['Cash','Cash'],['Wallet','Wallet / UPI'],['Savings','Savings / FD'],['Investment','Investment']],a?.type||'Bank')+inp('open','Balance before your first transaction here (₹)','number',a?.open??'','inputmode="decimal" step="0.01"')+'</div>',fd=>{
    const name=String(fd.get('name')||'').trim();if(!name)return 'Give the account a name.';
    const o={...(a||{}),id:a?.id||'a-'+uid(),name,type:fd.get('type'),open:num(fd.get('open'))||0};
    if(a)st.accounts[st.accounts.findIndex(x=>x.id===a.id)]=o;else st.accounts.push(o);
  },a?()=>{
    const n=st.tx.filter(t=>t.acc===a.id||t.to===a.id).length;
    if(n&&!confirm(a.name+' has '+n+' transactions. They will stay but show no account. Delete the account?'))return;
    st.tx.forEach(t=>{if(t.acc===a.id)t.acc='';if(t.to===a.id)t.to=''});
    st.accounts=st.accounts.filter(x=>x.id!==a.id);
  }:null);
}
function openGoal(g){
  modal(g?'Edit goal':'Add goal',inp('name','Goal','text',g?.name||'','maxlength="50" placeholder="e.g. Emergency fund"')+'<div class="f2">'+money('target','Target (₹)',g?.target)+money('saved','Saved so far (₹)',g?.saved||0)+'</div>'+inp('by','Target date (optional)','date',g?.by||''),fd=>{
    const name=String(fd.get('name')||'').trim(),target=num(fd.get('target'));
    if(!name)return 'Name the goal.';if(!(target>0))return 'Enter a target amount.';
    const o={id:g?.id||uid(),name,target,saved:num(fd.get('saved'))||0,by:fd.get('by')||''};
    if(g)st.goals[st.goals.findIndex(x=>x.id===g.id)]=o;else st.goals.push(o);
  },g?()=>{st.goals=st.goals.filter(x=>x.id!==g.id)}:null);
}
function openGoalAdd(g){
  modal('Add to '+g.name,money('amt','Amount (₹)','')+'<p class="k" style="margin:0">Use a minus amount to take money out of the goal.</p>',fd=>{
    const a=num(fd.get('amt'));if(!a)return 'Enter an amount.';g.saved=Math.max(0,(+g.saved||0)+a);
  });
  $('#m-amt').removeAttribute('min');
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-go],[data-act]');if(!b)return;
  if(b.dataset.go){e.preventDefault();go(b.dataset.go);return}
  const a=b.dataset.act,id=b.dataset.id;
  if(dlg.open&&!dlg.contains(b))return;
  switch(a){
    case 'close':dlg.close();break;
    case 'mdel':{if(onDel){onDel();dlg.close();commit()}break}
    case 'add':openTx(null,b.dataset.type);break;
    case 'etx':openTx(st.tx.find(t=>t.id===id));break;
    case 'pay':openPay(id);break;
    case 'undo':undoPay(id);break;
    case 'esched':openSched(st.sched.find(i=>i.id===id));break;
    case 'asched':openSched();break;
    case 'adebt':openDebt();break;
    case 'edebt':openDebt(lender(id));break;
    case 'extra':openExtra();break;
    case 'rmextra':{const x=st.extra.find(e=>e.id===id);if(x){if(x.tx)st.tx=st.tx.filter(t=>t.id!==x.tx);st.extra=st.extra.filter(e=>e.id!==id);commit()}break}
    case 'aacc':openAcc();break;
    case 'eacc':openAcc(acct(id));break;
    case 'agoal':openGoal();break;
    case 'egoal':openGoal(st.goals.find(g=>g.id===id));break;
    case 'goaladd':openGoalAdd(st.goals.find(g=>g.id===id));break;
    case 'mon':ui.month=mAdd(ui.month,+b.dataset.k);render('swap');break;
    case 'dtab':ui.dtab=b.dataset.k;render('swap');break;
    case 'theme':setTheme(b.dataset.k);break;
    case 'cm':ui.cm=b.dataset.k;render();break;
    case 'export':exportData();break;
    case 'import':$('#imp').click();break;
    case 'reset':if(confirm('Start over? This clears every transaction, account and goal and puts back the original debt plan. Download a backup first if unsure.')){st=seed();sortSched();commit()}break;
    case 'signin':showAuth();break;
    case 'signout':signOut();break;
  }
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.row[role=button]')){e.preventDefault();e.target.click()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;$('#txl').innerHTML=txList()}});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='ft'){ui.ft=t.value;$('#txl').innerHTML=txList()}
  else if(t.id==='bTot'){st.total=Math.max(0,num(t.value)||0);commit()}
  else if(t.dataset.bud){const v=num(t.value);if(v>0)st.budgets[t.dataset.bud]=v;else delete st.budgets[t.dataset.bud];commit()}
});

function exportData(){
  const blob=new Blob([JSON.stringify(st,null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='almostry-backup-'+today()+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
$('#imp').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const x=JSON.parse(await f.text());
    if(!x||!Array.isArray(x.tx)||!Array.isArray(x.lenders))throw 0;
    if(!confirm('Replace everything here with this backup ('+x.tx.length+' transactions)?'))return;
    st=norm(x);sortSched();commit();
  }catch(err){alert('That file is not an Almostry backup.')}
});

/* ---------- sign in ---------- */
const authMsg=t=>{$('#authMsg').textContent=t};
function showAuth(){$('#auth').hidden=false;authMsg('')}
function hideAuth(){$('#auth').hidden=true}
async function afterSignIn(u){
  if(user&&user.id===u.id){hideAuth();return}
  user=u;hideAuth();try{localStorage.removeItem(LOCAL)}catch(e){}
  setSync('saving');await pull();render();
}
$('#authF').addEventListener('submit',async e=>{
  e.preventDefault();if(!sb)return;
  authMsg('Signing in…');
  const {data,error}=await sb.auth.signInWithPassword({email:$('#aEmail').value.trim(),password:$('#aPass').value});
  if(error){authMsg(error.message==='Invalid login credentials'?'Email or password is wrong.':error.message);return}
  afterSignIn(data.user);
});
$('#aUp').addEventListener('click',async()=>{
  if(!sb)return;
  const email=$('#aEmail').value.trim(),password=$('#aPass').value;
  if(!email||password.length<6){authMsg('Enter your email and a password of at least 6 characters.');return}
  authMsg('Creating your account…');
  const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
  if(error){authMsg(error.message);return}
  if(data.session)afterSignIn(data.user);else authMsg('Check your email and tap the link to confirm, then sign in here.');
});
$('#aForgot').addEventListener('click',async()=>{
  if(!sb)return;
  const email=$('#aEmail').value.trim();if(!email){authMsg('Type your email first.');return}
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  authMsg(error?error.message:'If that email has an account, a reset link is on its way.');
});
$('#aLocal').addEventListener('click',()=>{try{localStorage.setItem(LOCAL,'1')}catch(e){}hideAuth();setSync('local')});
async function signOut(){
  if(!confirm('Sign out? Your data stays in your account. This device\'s copy is cleared.'))return;
  clearTimeout(timer);if(dirty)await push();
  await sb.auth.signOut();
  user=null;try{localStorage.removeItem(LS);localStorage.removeItem(OWNER)}catch(e){}
  st=seed();sortSched();setSync('local');go('home');showAuth();
}

async function boot(){
  render('enter');setSync('local');
  if(!(CFG.supabaseUrl&&CFG.supabaseKey&&window.supabase))return;
  sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey);setSync('local');
  sb.auth.onAuthStateChange((ev,session)=>{
    if(ev==='PASSWORD_RECOVERY'){
      hideAuth();
      modal('Set a new password',inp('pw','New password','password','','minlength="6" autocomplete="new-password"'),fd=>{
        const pw=String(fd.get('pw')||'');if(pw.length<6)return 'Use at least 6 characters.';
        sb.auth.updateUser({password:pw}).then(({error})=>alert(error?error.message:'Password changed.'));
      });
    }
    if(ev==='SIGNED_IN'&&session&&!user)afterSignIn(session.user);
  });
  const {data:{session}}=await sb.auth.getSession();
  if(session){user=session.user;setSync('saving');await pull();try{localStorage.removeItem(LOCAL)}catch(e){}}
  else if(localStorage.getItem(LOCAL)!=='1')showAuth();
}
boot();
}
