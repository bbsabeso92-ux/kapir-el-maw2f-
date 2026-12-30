/* محرك اليوم: بيربط كل الأنظمة (شركات، خطوط، رواتب، إيجارات، فوايد، أقساط). بيتنادى من newDay */
const coIn=(c,a,w)=>{const r=Math.min(c.debt||0,a);c.debt=(c.debt||0)-r;c.cap+=a-r;Eco.log(w,a,'شركة','co:'+c.id)};
const coPay=(c,a,w)=>{const t=Math.min(c.cap,a);c.cap-=t;if(t)Eco.log(w,-t,'شركة','co:'+c.id);if(a>t){c.debt=(c.debt||0)+a-t;S.rep=Math.max(0,S.rep-1);S.staff.forEach(s=>{if(s.co==c.id)s.mor=Math.max(0,s.mor-5)})}};
const fxv=k=>S.fx[k]&&S.fx[k].until>=S.day?S.fx[k].v:1;
function trDay(c){const stf=S.staff.filter(s=>s.co==c.id),dr=stf.filter(s=>s.role=='drv').length,sup=Math.min(3,stf.filter(s=>s.role=='sup').length),mg=c.mgr?1:0,sal=stf.reduce((a,s)=>a+s.sal,0);let dn=dr,rev=0,fuel=0,pax=0;const bonus=1+sup*.03+mg*.05+stBonus();
 S.routes.filter(r=>r.co==c.id).forEach(r=>{const rt=RT.find(x=>x.id==r.id),run=S.fleet.filter(v=>v.co==c.id&&v.route==r.id&&v.cond>=30).filter(()=>dn>0&&dn--);if(!run.length)return;
  const cap=run.reduce((a,v)=>{const t=VT.find(x=>x.id==v.t);return a+t.cap*t.trips},0),p=Math.min(cap,Math.round(rt.dem*rt.comp*fxv('comp')*(.7+Math.random()*.5)));rev+=Math.round(p*rt.fare*bonus);pax+=p;fuel+=Math.round(run.reduce((a,v)=>a+VT.find(x=>x.id==v.t).fuel*rt.dist/10,0)*fxv('fuel'));
  run.forEach(v=>{v.cond=Math.max(0,v.cond-1-R(3))});if(Math.random()<.22+(run.some(v=>v.cond<60)?.2:0))S.compl.push({id:uid(),co:c.id,t:'شكوى راكب على خط '+rt.n,cost:100+R(200),age:0})});
 if(mg||sup)S.fleet.forEach(v=>{if(v.co==c.id&&v.cond<45){const m=Math.round(VT.find(t=>t.id==v.t).p*.05);if(c.cap>=m){coPay(c,m,'صيانة تلقائية');v.cond=100}}});
 if(rev)coIn(c,rev,'إيراد الخطوط ('+pax+' راكب)');coPay(c,fuel,'وقود');coPay(c,sal,'رواتب');
 const st=(S.station?200:0)+(S.myst.stage=='done'?200+S.myst.lvl*100:0);if(st)coIn(c,st,'إيجار محلات الموقف');
 c.last=rev+st-fuel-sal}
function coDay(c){const t=COT(c.t),n=2+c.lvl*2,mg=c.mgr?1:0,sal=n*140+(mg?400:0),rev=Math.round(t.base*(1+.3*c.lvl)*(mg?1.08:.92)*fxv('mkt')*(.55+Math.random()*.9)),ex=Math.round(t.base*.42)+sal;coIn(c,rev,'إيراد '+c.name);coPay(c,ex,'مصروفات وأجور');c.last=rev-ex}
function monthly(){S.moH.push({inc:Math.round(S.mo.inc),exp:Math.round(S.mo.exp)});if(S.moH.length>6)S.moH.shift();let rent=0;
 S.props.forEach(p=>{const d=PR.find(x=>x.id==p.id);p.val=Math.round(p.val*(1+(Math.random()-.4)*.03));if(p.rented&&Math.random()>.15){const r=Math.round(p.val*d.rent-p.val*.0012);rent+=r}else if(p.rented)msg('السمسار','العقار '+d.n+' فضل فاضي الشهر ده.')});
 S.lands.forEach(l=>l.val=Math.round(l.val*(1+(Math.random()-.3)*.04)));
 if(rent>0){Eco.give(Eco.defId(),rent,'إيجارات العقارات','إيجار');note('دخل الإيجار الشهري: '+fmt(rent))}
 S.cos.forEach(c=>{if(!c.sw)return;const res=5000+S.staff.filter(s=>s.co==c.id).reduce((a,s)=>a+s.sal*10,0),sp=Math.floor((c.cap-res)/100)*100,acc=S.acc.find(a=>a.id==c.sw)||S.acc[0];if(sp>0&&acc){Eco.take('co:'+c.id,sp,'تحويل أرباح','تحويل');Eco.give('acc:'+acc.id,sp,'أرباح '+c.name,'أرباح شركات');note('اتحولت أرباح '+c.name+': '+fmt(sp))}});
 S.news.unshift({d:S.day,t:'تقرير الشهر: إيرادات '+fmt(S.mo.inc)+' ومصروفات '+fmt(S.mo.exp)});S.mo={inc:0,exp:0};S.credit=Math.min(100,S.credit+(S.loans.some(l=>l.late)?0:1))}
function dayTick(){const d=S.day;S.incH.push(S.dayInc||0);if(S.incH.length>30)S.incH.shift();S.dayInc=0;
 S.cos.forEach(c=>{c.t=='tr'?trDay(c):coDay(c);c.hist.push(c.last);if(c.hist.length>30)c.hist.shift();if(c.debt>0&&c.cap>0){const r=Math.min(c.debt,c.cap);c.debt-=r}});
 S.staff.forEach(s=>{s.mor=Math.min(100,s.mor+1)});
 S.compl.forEach(c=>c.age++);S.compl=S.compl.filter(c=>{const co=S.cos.find(x=>x.id==c.co);if(co&&(co.mgr||S.staff.some(s=>s.co==co.id&&s.role=='sup'))&&Math.random()<.6&&co.cap>=c.cost/2){coPay(co,Math.round(c.cost/2),'حل شكوى تلقائي');return false}if(c.age>=3){S.rep=Math.max(0,S.rep-1);return false}return true});
 S.acc.forEach(a=>{const i=a.bal*(a.type=='sav'?bk(a.bank).sav:.00005);a.bal+=i;a.int=(a.int||0)+i});
 AS.forEach(a=>{S.px[a.id]*=1+a.dr+(Math.random()-.5)*2*a.vol});
 loansTick();cardsTick();permitTick();if(d%30==0)monthly();if(d%7==0)genCands();Story.tick();if(S.news.length>20)S.news.length=20}
