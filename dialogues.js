/* محرك الحوارات: كتابة حرف حرف + صوت كلام + وش بيتحرك وبيتعبر. كل عقدة {t,e,o:[{l,n,f,fx}],do} والاختيارات بتتسجل في S.flags */
const Dlg={timer:null,
play(nodes,id,who,end){this.n=nodes;this.who=who;this.end=end;this.show(id)},
show(id){const n=this.n[id];if(!n)return this.close();if(n.do)n.do();this.full=NM(typeof n.t=='function'?n.t():n.t);this.cur=n.o||[{l:'تمام',n:null}];this.i=0;this.emo=n.e||this.who.emo||'';const d=$('#dlg');d.hidden=false;
 d.innerHTML=`<div class="dbox pop" data-a="dSkip"><div class="dpw" id="dpw">${Art.bust(this.who.look,this.emo,true)}<div class="dnm">${NM(this.who.name)}</div></div><div class="dtx"><p id="dtx"></p><div id="dop"></div></div></div>`;Sound.sfx('pop');clearInterval(this.timer);
 this.timer=setInterval(()=>{this.i+=2;const p=$('#dtx');if(p)p.textContent=this.full.slice(0,this.i);if(this.i%6==0)Sound.blip(this.who.pitch||1);if(this.i>=this.full.length)this.done()},26)},
done(){clearInterval(this.timer);this.i=this.full.length;const p=$('#dtx');if(p)p.textContent=this.full;const o=$('#dop');if(o)o.innerHTML=this.cur.map((x,i)=>`<button class="${i?'':'g'}" data-a="dOpt|${i}">${NM(x.l)}</button>`).join('');const w=$('#dpw');if(w)w.firstChild.outerHTML=Art.bust(this.who.look,this.emo,false)},
skip(){if(this.i<this.full.length)this.done()},
pick(i){clearInterval(this.timer);const o=this.cur[i];if(!o)return;if(o.f)Object.assign(S.flags,o.f);if(o.fx)o.fx();Sound.sfx('click');o.n?this.show(o.n):this.close()},
close(){clearInterval(this.timer);$('#dlg').hidden=true;$('#dlg').innerHTML='';const e=this.end;this.end=null;if(e)e();UI()}};
ACT.dOpt=i=>Dlg.pick(+i);ACT.dSkip=()=>Dlg.skip();
document.addEventListener('keydown',e=>{if($('#dlg').hidden||!Dlg.cur)return;if(e.key=='Enter'||e.key==' '){if(Dlg.i<Dlg.full.length)Dlg.skip();else if(Dlg.cur.length==1)Dlg.pick(0)}});
