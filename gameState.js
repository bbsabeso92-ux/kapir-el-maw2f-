/* الحالة العامة. كل أنظمة اللعبة بتقرأ وتكتب هنا */
const VER=3,KEY='kabir_v3',$=s=>document.querySelector(s),fmt=n=>Math.round(n).toLocaleString('en')+' ج';
const DAYS=['السبت','الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
const newState=()=>({v:VER,name:'بيسو',day:1,min:420,cash:150,debt:20000,due:30,debtTo:'الدائن',energy:100,xp:0,rep:0,rate:0,rateN:0,shifts:0,served:0,flags:{},met:0,offer:0,hired:0,rejDay:0,iq:0,tasks:{},firstDay:0,msgs:[{f:'الدائن',t:'ميعاد سداد الـ20,000 ج يوم 30. متتأخرش يا بيسو.',d:1,n:1}],notes:[],ledger:[],done:{},snd:1,intro:0,debtPaid:0,saves:0,paidDay:0,v2:1,uid:0,mus:1,vol:.7,look:{skin:'#e0b088',hs:'curly',shirt:'#f08a24'},wal:0,acc:[],cards:[],loans:[],fleet:[],routes:[],staff:[],cands:[],cos:[],props:[],lands:[],inv:{},px:{cert:100,gold:100,nt:100,dl:100},credit:50,defAcc:0,news:[],compl:[],rel:{borei:1,adel:0,samir:0,mansour:0,ragab:0,fathy:0},mo:{inc:0,exp:0},moH:[],incH:[],dayInc:0,jl:0,myst:{stage:'none',land:0,lvl:0,due:0},station:0,ev2:null,fx:{},sync:0});
let S=newState();const NM=t=>String(t).replace(/بيسو/g,S.name);
const lvl=()=>Math.floor(S.xp/100)+1,JOBS=['موظف موقف مبتدئ','منظم حركة','مساعد مشرف','موظف تحصيل','مشرف حركة','مسؤول خطوط','نائب مدير','مدير موقف صغير'],title=()=>{const w=typeof Wealth!='undefined'?Wealth.nw():0;if(S.cos.some(c=>c.t=='tr'))return w>=3e6?'رجل أعمال':'صاحب شركة مواصلات';if(w>=5e5)return'مستثمر';return S.hired?JOBS[Math.min(S.jl,7)]:'عامل مطعم'};
const clock=()=>{const h=Math.floor(S.min/60)%24,m=S.min%60;return(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' ص':' م')};
const hour=()=>S.min/60,dayName=()=>DAYS[(S.day-1)%7];
const msg=(f,t)=>{if(typeof AM!='undefined')AM.play('ui/ui_notify_1',{v:.5,cd:800});S.msgs.unshift({f,t,d:S.day,n:1});S.msgs.length=Math.min(S.msgs.length,30)};
const note=t=>{S.notes.unshift({t,d:S.day,n:1});S.notes.length=Math.min(S.notes.length,30)};
function gainXp(n){const a=lvl();S.xp+=n;if(lvl()>a)toast('ترقية مستوى! المستوى '+lvl())}
function addTime(m){S.min+=m;if(S.min>=1440){S.min-=1440;S.energy=Math.max(10,S.energy-30);newDay(true)}}
function newDay(forced){S.day++;S.wx=Math.random()<.18?1:0;if(S.wx)toast('الدنيا بتمطر النهارده 🌧');if(!forced){S.min=390;S.energy=100}else S.min=420;S.tasks={};
 if(!Eco.spend(60,'مصاريف المعيشة')){S.energy=Math.max(10,S.energy-20);S.rep=Math.max(0,S.rep-1);toast('معندكش فلوس للأكل. جعان!')}
 if(S.debt>0&&S.day>S.due){if(S.debtTo=='الدائن'){S.debtTo='عم برعي';S.due=S.day+45;msg('عم برعي','دفعت عنك الدين يا بيسو. مفيش استعجال، بس ده دين وحقه يرجع في ميعاده.');note('عم برعي سدد دينك. بقيت مدين له ومعاك 45 يوم.')}else{S.due=S.day+30;S.rep=Math.max(0,S.rep-1);msg('عم برعي','فاكر الفلوس اللي عليك؟ خلي بالك.')}}
 if(S.debt>0&&S.day==S.due-10)note('باقي 10 أيام على ميعاد سداد الدين!');
 if(typeof dayTick=='function')dayTick();Save.save();UI()}
