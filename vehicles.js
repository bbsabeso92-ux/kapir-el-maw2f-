/* خطوط ومركبات الموقف */
const ROUTES=[{id:'mn',n:'المنيب',c:'#e0692f'},{id:'rm',n:'رمسيس',c:'#2f8f9d'},{id:'ab',n:'العباسية',c:'#8a4fb8'},{id:'tg',n:'التجمع',c:'#4aa66a'}];
const Veh={plate(){const L='أبجدرسصطعفقكلمنهوي';return L[R(18)]+' '+L[R(18)]+' '+L[R(18)]+' '+(1000+R(9000))},
traffic(y1,y2,mix=1){return Art.drive(Art.mb('#e6c23a','المنيب',1),0,y1,26,0,1)+Art.drive(Art.tuk('#4aa66a',-1),0,y1,20,9,-1)+Art.drive(Art.bus('#d9503f','',-1),0,y1,34,12,-1)+Art.drive(Art.taxi(1),0,y2,19,4,1)+Art.drive(Art.mb('#4db6e6','رمسيس',-1),0,y2,22,6,-1)+(mix?Art.drive(Art.bus('#4aa66a','التجمع',1),0,y2,40,20,1)+Art.drive(Art.car('#d94f5c',-1),0,y2,16,10,-1):'')}};
