/* الاقتصاد V2: كاش + محفظة + حسابات بنكية + بطاقات + خزنة شركات. كل عملية بتعدي من Eco وبتتسجل في S.ledger */
const BANKS=[{id:'nile',n:'بنك النيل',c:'#2d7fc1',lg:'ن',br:['فرع وسط البلد','فرع المعادي'],mgr:'الأستاذ عادل',open:{chk:100,sav:500},sav:.0004,fee:{debit:50,prepaid:30,credit:150},lim:5000,mc:45,adj:0,xf:5},
{id:'ahram',n:'بنك الأهرام',c:'#c9a227',lg:'أ',br:['فرع الجيزة','فرع مدينة نصر'],mgr:'الأستاذة منى',open:{chk:500,sav:2000},sav:.0007,fee:{debit:25,prepaid:20,credit:100},lim:15000,mc:55,adj:-.01,xf:3},
{id:'delta',n:'بنك الدلتا',c:'#4aa66a',lg:'د',br:['فرع طنطا','فرع المنصورة'],mgr:'الأستاذ حسني',open:{chk:1000,sav:5000},sav:.0012,fee:{debit:0,prepaid:0,credit:80},lim:30000,mc:65,adj:-.02,xf:0}];
const bk=id=>BANKS.find(b=>b.id==id),uid=()=>++S.uid,NOEXP=['تحويل','شركة'];
const Eco={
log(w,a,c,s){c=c||(a<0?'مصروفات':'إيرادات');S.ledger.unshift({d:S.day,t:w,a,c,s:s||'cash'});S.ledger.length=Math.min(S.ledger.length,300);if(!NOEXP.includes(c)){if(a>0){S.mo.inc+=a;S.dayInc=(S.dayInc||0)+a}else S.mo.exp-=a;if(typeof Pop=='function')Pop(a)}},
sources(){const a=[{id:'cash',l:'💵 كاش',b:S.cash},{id:'wal',l:'👛 المحفظة',b:S.wal}];S.acc.forEach(x=>a.push({id:'acc:'+x.id,l:'🏦 '+bk(x.bank).n+' — '+(x.type=='chk'?'جاري':'توفير'),b:x.bal}));
 S.cards.forEach(c=>{if(c.blocked)return;const x=S.acc.find(z=>z.id==c.acc);a.push({id:'card:'+c.id,l:'💳 '+({debit:'خصم مباشر',prepaid:'مسبقة الدفع',credit:'ائتمان'}[c.type])+' '+bk(c.bank).n,b:c.type=='credit'?c.limit-c.used:c.type=='prepaid'?c.bal:x?x.bal:0})});
 S.cos.forEach(c=>a.push({id:'co:'+c.id,l:'🏢 خزنة '+c.name,b:c.cap}));return a},
bal(id){const s=this.sources().find(x=>x.id==id);return s?s.b:0},
take(id,a,w,c){if(a<=0||this.bal(id)<a)return false;let src=id;if(id=='cash')S.cash-=a;else if(id=='wal')S.wal-=a;else{const[t,i]=id.split(':');if(t=='acc')S.acc.find(x=>x.id==i).bal-=a;else if(t=='co')S.cos.find(x=>x.id==i).cap-=a;else{const cd=S.cards.find(x=>x.id==i);if(cd.type=='credit')cd.used+=a;else if(cd.type=='prepaid')cd.bal-=a;else{S.acc.find(x=>x.id==cd.acc).bal-=a;src='acc:'+cd.acc}}}this.log(w,-a,c,src);UI();return true},
give(id,a,w,c){if(id=='cash')S.cash+=a;else if(id=='wal')S.wal+=a;else{const[t,i]=id.split(':');if(t=='acc')S.acc.find(x=>x.id==i).bal+=a;else if(t=='co')S.cos.find(x=>x.id==i).cap+=a;else{const cd=S.cards.find(x=>x.id==i);if(cd.type=='prepaid')cd.bal+=a;else if(cd.type=='credit')cd.used=Math.max(0,cd.used-a)}}this.log(w,a,c,id);UI()},
defId(){const x=S.acc.find(a=>a.id==S.defAcc)||S.acc.find(a=>a.type=='chk');return x?'acc:'+x.id:'cash'},
add(a,w,c){this.give('cash',a,w,c||'راتب')},
spend(a,w,c){const o=['cash','wal',...S.acc.map(x=>'acc:'+x.id)];if(o.reduce((s,i)=>s+this.bal(i),0)<a)return false;let r=a;for(const i of o){const t=Math.min(this.bal(i),r);if(t>0){this.take(i,t,w,c);r-=t}if(r<=0)break}return true},
auto(a,w,c,pref){const o=[pref,this.defId(),'cash','wal',...S.acc.map(x=>'acc:'+x.id)].filter(Boolean);for(const i of o)if(this.take(i,a,w,c))return i;return null},
pay(a,w,c,cb){this.q={a,w,c,cb};const s=this.sources();$('#dlg').hidden=false;$('#dlg').innerHTML=`<div class="dbox"><div class="dtx"><b>الدفع: ${fmt(a)}</b><p>${NM(w)} — ادفع من:</p>${s.map(x=>`<button data-a="payWith|${x.id}" ${x.b<a?'disabled':''}>${x.l}: ${fmt(x.b)}</button>`).join('')}<br><button class="r" data-a="payNo">إلغاء</button></div></div>`},
payDebt(a){a=a||Math.min(S.debt,S.cash);a=Math.min(a,S.debt);if(a<=0)return toast('مفيش مبلغ للسداد');this.pay(a,'سداد دين لـ'+S.debtTo,'أقساط',()=>{S.debt-=a;S.debtPaid+=a;if(!S.debt){S.rep+=3;msg('عم برعي','الله ينور يا بيسو! خلصت الدين بالكامل.');AM.play('missions/win',{v:.9});Voice.say('nagm',1)}toast('سددت '+fmt(a));if(typeof CUR!='undefined'&&CUR=='home')go('home')})}};
ACT.payWith=id=>{const q=Eco.q;if(!q)return;if(!Eco.take(id,q.a,q.w,q.c))return toast('الرصيد مش كفاية');Eco.q=null;$('#dlg').hidden=true;$('#dlg').innerHTML='';sfx('coin');if(q.cb)q.cb(id)};
ACT.payNo=()=>{Eco.q=null;$('#dlg').hidden=true;$('#dlg').innerHTML=''};
const Wealth={parts(){const f=S.fleet.reduce((a,v)=>a+VT.find(t=>t.id==v.t).p*.6*v.cond/100,0),r=S.routes.reduce((a,x)=>a+RT.find(y=>y.id==x.id).p*.7,0),pr=S.props.reduce((a,p)=>a+p.val,0)+S.lands.reduce((a,l)=>a+l.val,0),c=S.cos.reduce((a,x)=>a+x.cap+COT(x.t).cap*.7*(1+.3*x.lvl),0),iv=Object.keys(S.inv).reduce((a,k)=>a+S.inv[k]*S.px[k],0),st=(S.station?150000*.8:0)+(S.myst.stage=='done'?120000*.8:0);
 return{'كاش':S.cash,'المحفظة':S.wal,'حسابات بنكية':S.acc.reduce((a,x)=>a+x.bal,0),'بطاقات مسبقة الدفع':S.cards.reduce((a,c)=>a+(c.type=='prepaid'?c.bal:0),0),'مركبات':f,'خطوط':r,'عقارات وأراضي':pr,'شركات':c,'استثمارات':iv,'مواقف':st}},
debts(){return{'الدين الأساسي':S.debt,'قروض':S.loans.reduce((a,l)=>a+l.inst*l.left,0),'بطاقات ائتمان':S.cards.reduce((a,c)=>a+(c.type=='credit'?c.used:0),0)}},
sum:o=>Object.values(o).reduce((a,b)=>a+b,0),nw(){return this.sum(this.parts())-this.sum(this.debts())},avgInc(){return S.incH.length?S.incH.reduce((a,b)=>a+b,0)/S.incH.length:0}};
