// 현물 계산기와 주식 계산기가 함께 쓴다. 주식 이름 칸(sn)이 있는 페이지면 주식: 1주 단위, 호가 단위, 매도 세금을 쓰고 실시간 시세와 알림은 없다.
{
const tr=(ko,en)=>document.documentElement.lang==='ko'?ko:en,nth=i=>tr(i+'차','#'+i),atT=v=>tr(pr(v)+'일 때','At '+pr(v));
const $=id=>document.getElementById(id),STOCK=!!$('sn'),KEY=STOCK?'stockcalc1':'spotcalc1',F=['b','fee','r','hq','ha','d','t','g',...(STOCK?['tax','px']:[])];
const num=v=>{const x=parseFloat(String(v).replace(/,/g,''));return isFinite(x)&&x>=0?x:0};
const n=(v,d)=>v.toLocaleString('en-US',{maximumFractionDigits:d});
const pr=v=>n(v,v>=1000?0:v>=1?2:6),raw=v=>n(v,8),sum=a=>a.reduce((t,v)=>t+v,0),copy=o=>JSON.parse(JSON.stringify(o));
const ok=s=>s&&(!STOCK||typeof s.n==='string'&&['KRW','USD'].includes(s.u))&&[...F,'k'].every(k=>Number.isFinite(s[k]))&&Array.isArray(s.rows)&&s.rows.length&&s.rows.length<=10&&s.rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(Number.isFinite));
// 국내 주식은 호가 단위, 미국 주식은 센트에 맞춘다
const tick=(v,u=s&&s.u)=>{if(!STOCK)return v;if(u==='USD')return Math.round(v*100)/100;const t=v<2000?1:v<5000?5:v<20000?10:v<50000?50:v<200000?100:v<500000?500:1000;return Math.round(v/t)*t};
function shares(hi,lo,c,k,u){
  const o=Array.from({length:c},(_,i)=>{const p=!i?hi:i===c-1?lo:tick(+(hi-(hi-lo)*i/(c-1)).toPrecision(5),u);return[p,p*(i+1)**k]}),T=sum(o.map(r=>r[1]));
  return o.map(([p,v])=>[p,v/T*100]);
}
const demo=()=>STOCK?tr({n:'',u:'KRW',px:50000,b:5000000,fee:.015,tax:.2,r:100,hq:0,ha:0,d:40000,t:65000,g:20,k:1.5,rows:shares(50000,42000,5,1.5,'KRW')},{n:'',u:'USD',px:200,b:10000,fee:0,tax:0,r:100,hq:0,ha:0,d:160,t:260,g:20,k:1.5,rows:shares(200,168,5,1.5,'USD')}):({b:2000,fee:.1,r:100,hq:0,ha:0,d:40000,t:100000,g:30,k:1.5,rows:shares(47700,40100,5,1.5)});
let s,hist=[],last,res,snap=null,px=0,seen=0;
try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const saved=!!ok(s);
if(!saved)s=demo();
last=JSON.stringify(s);
// 공유 링크로 들어오면 그 플랜을 보여주되, 고치기 전에는 저장된 플랜을 덮어쓰지 않는다
const mine=last,gift=sharedPlan(s,ok);
if(gift){hist.push(last);s=gift;last=JSON.stringify(s)}

// 금액 a로 p에 살 때의 수량과 실제로 쓰는 돈. 코인은 수량에서, 주식은 현금에서 수수료가 나간다
const buy=(a,p,fe)=>{if(!STOCK)return{q:a/p*(1-fe),a};const q=Math.floor(a/(p*(1+fe))+1e-9);return{q,a:q*p*(1+fe)}};
function calc(){
  const fe=s.fee/100,net=1-fe-(STOCK?s.tax/100:0),B=s.b*s.r/100,Q0=s.ha>0?s.hq:0,C0=Q0*s.ha;
  let Q=Q0,C=C0,used=0;
  const list=s.rows.map(([p,c],i)=>({p,i,...(p>0?buy(B*c/100,p,fe):{q:0,a:0})})).filter(o=>o.q>0).sort((a,b)=>b.p-a.p);
  list.forEach(o=>{
    Q+=o.q;C+=o.a;used+=o.a;
    o.Q=Q;o.avg=C/Q;o.even=o.avg/net;o.up=o.avg/o.p-1;
    const cash=s.b-used,q=Q;o.at=v=>cash+q*v*net;
  });
  return{fe,net,B,Q0,C0,used,list,end:list[list.length-1],put:s.b+C0};
}
function rows(){$('rows').innerHTML=s.rows.map((r,i)=>`<div class="row"><b id="k${i}"></b><input id="p${i}" data-i="${i}" data-c="p" inputmode="decimal" aria-label="${tr('매수가','Buy price')}"><input id="c${i}" data-i="${i}" data-c="c" inputmode="decimal" aria-label="${tr('비중','Share')}"><input id="a${i}" data-i="${i}" data-c="a" inputmode="decimal" aria-label="${tr('금액','Amount')}"><button data-del="${i}" aria-label="${tr('주문 삭제','Remove order')}">×</button><output id="o${i}"></output></div>`).join('')}
function sync(all){
  const set=(id,v)=>{const e=$(id);if(all||e!==document.activeElement)e.value=v},B=s.b*s.r/100;
  F.forEach(k=>set(k,k==='r'?n(s.r,1):raw(s[k])));
  s.rows.forEach((r,i)=>{set('p'+i,raw(r[0]));set('c'+i,n(r[1],1));set('a'+i,n(B*r[1]/100,2))});
  if(STOCK){set('sn',s.n);$('su').value=s.u;$('cu').textContent=s.u==='KRW'?tr(' (원)',' (KRW)'):tr(' (달러)',' (USD)')}
  const P=s.rows.map(r=>r[0]).filter(p=>p>0);
  if(P.length){set('g1',raw(Math.max(...P)));if(P.length>1||!$('g2').value)set('g2',raw(P.length>1?Math.min(...P):tick(+(P[0]*.84).toPrecision(3))))}
  const O=[...s.rows].sort((a,b)=>b[0]-a[0]),kt=`${s.k>0?tr('아래로 ','Lower '):s.k<0?tr('위로 ','Upper '):''}${n(Math.abs(s.k),1)}`+(O.length>1?`, ${nth(1)} ${n(O[0][1],1)}% → ${nth(O.length)} ${n(O[O.length-1][1],1)}%`:'');
  $('gk').value=s.k;$('kt').textContent=kt;$('gk').setAttribute('aria-valuetext',kt);
  document.querySelectorAll('#cnt button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===s.rows.length));
  $('rs').value=Math.min(100,s.r);$('rs').style.setProperty('--p',Math.min(100,s.r)+'%');
}
function commit(){const j=JSON.stringify(s);if(j!==last){hist.push(last);if(hist.length>50)hist.shift();last=j}try{localStorage.setItem(KEY,j)}catch(e){}$('undo').disabled=!hist.length}
function fill(){rows();sync(1);show()}
function done(){fill();commit()}

function show(){
  res=calc();const{fe,net,B,list,end,put,Q0,used}=res,ea=STOCK?'주':'개',costs=STOCK?tr('수수료와 세금을','fees and tax'):tr('수수료를','fees');
  $('add').disabled=s.rows.length>=10;
  s.rows.forEach((r,i)=>{$('k'+i).textContent='–';$('o'+i).textContent=!B?tr('보유 자금과 매수할 비율을 넣어주세요','Enter your cash and the share to spend'):!r[0]?tr('매수가를 넣어주세요','Enter a buy price'):STOCK&&r[1]>0?tr('이 금액으로는 1주를 매수할 수 없습니다','This amount does not buy one share'):tr('비중이 0이라 매수하지 않습니다','Share is 0, so nothing is bought')});
  list.forEach((o,k)=>{$('k'+o.i).textContent=nth(k+1);$('o'+o.i).innerHTML=tr(`<b>손익분기점 ${pr(o.even)}</b> (매수가에서 ${o.even>=o.p?'+':''}${n((o.even/o.p-1)*100,1)}%)<br>${n(o.q,6)}${ea}${STOCK?`, ${n(o.a,0)}`:''}, 누적 ${n(o.Q,6)}${ea}, 평단 ${pr(o.avg)}`,`<b>Break-even ${pr(o.even)}</b> (${o.even>=o.p?'+':''}${n((o.even/o.p-1)*100,1)}% from this buy)<br>Buys ${n(o.q,6)}${STOCK?` for ${n(o.a,0)}`:''}, total ${n(o.Q,6)}, average ${pr(o.avg)}`)});
  $('used').textContent=n(used,0);$('kept').textContent=n(Math.max(0,s.b-used),0);
  if(!end){$('say').textContent=STOCK&&B?tr('1주도 매수할 수 없는 금액입니다','Not enough to buy one share'):tr('아직 매수할 금액이 없습니다','Nothing to buy yet');$('sub').textContent=tr('보유 자금과 매수할 비율, 매수가를 확인해 주세요.','Check your cash, the share to spend and buy prices.');['eqn','figs','bars','etc','need'].forEach(k=>$(k).textContent='');draw();ticker();return}
  const even=end.even,f=list[0].p,drop=(1-end.avg/f)*100,v=end.at(s.d);
  $('say').textContent=tr(`전량 매수하면 평단은 ${pr(end.avg)}입니다`,`After all buys, your average is ${pr(end.avg)}`);
  $('sub').textContent=tr(`${pr(even)} 위에서 매도하면 ${costs} 빼고도 이익입니다.`,`Selling above ${pr(even)} is a profit after ${costs}.`)+(Q0?`${tr(` 지금 평단 ${pr(s.ha)}에서`,` Compared with your current average of ${pr(s.ha)}, that is`)} ${end.avg<=s.ha?n((1-end.avg/s.ha)*100,1)+tr('% 하락합니다.','% lower.'):n((end.avg/s.ha-1)*100,1)+tr('% 상승합니다.','% higher.')}`:drop>.05?tr(` 첫 매수가보다 ${n(drop,1)}% 낮은 평단입니다.`,` Your average is ${n(drop,1)}% below the first buy price.`):'');
  $('eqn').textContent=s.r>100?tr('보유 자금보다 많이 매수하는 계획입니다. 보유 자금까지만 매수할 수 있도록 비율을 100% 아래로 낮추세요.','This plan spends more than you have. Lower the share to 100% or less.'):STOCK?tr('1주 단위로 계산하고, 남는 금액은 현금으로 둡니다.','Calculated in whole shares. What is left over stays as cash.'):tr('현물은 청산과 펀딩비가 없습니다.','Spot has no liquidation and no funding fees.');
  const gain=v-put;
  $('figs').innerHTML=[[tr('평단','Average price'),pr(end.avg)],[tr('손익분기점','Break-even'),pr(even)],[tr('총 수량','Total quantity'),n(end.Q,6)],[tr(`${pr(s.d)}일 때 잔고`,`Balance at ${pr(s.d)}`),n(v,0)],[tr(`${pr(s.d)}일 때 손익`,`Profit or loss at ${pr(s.d)}`),`${gain>0?'+':''}${n(gain,0)} (${gain>0?'+':''}${n(gain/put*100,1)}%)`,gain<0]].map(([k,x,b])=>`<div><dt>${k}</dt><dd${b?' class="bad"':''}>${x}</dd></div>`).join('');
  $('need').textContent=tr(`전량 매수한 뒤 ${n(s.g,1)}% 수익을 내려면 ${pr(even*(1+s.g/100))}에 매도해야 합니다.`,`To make ${n(s.g,1)}% after all buys, sell at ${pr(even*(1+s.g/100))}.`);
  const X=list.map((o,k)=>[tr(`${k+1}차까지만 하락했을 때의 잔고`,`Balance if price only falls to buy ${k+1}`),o.p,o.at(o.p),o.at(s.t)]),mx=Math.max(...X.flatMap(x=>[x[2],x[3]]),1),bar=(k,x,c)=>`<div class="bar ${c}"><span>${k}</span><i style="width:${Math.max(0,x/mx*100)}%"></i><b>${n(x,0)}</b></div>`;
  $('bars').innerHTML=X.map(([k,p,x,y])=>`<h3>${k}</h3>${bar(atT(p),x,'stop')}${bar(atT(s.t),y,'')}`).join('');
  const z=buy(B,f,fe),once=s.b-z.a+(z.q+Q0)*s.t*net;
  $('etc').textContent=tr(`잔고는 남긴 현금과 ${STOCK?'주식':'코인'}을 전량 매도한 금액을 합친 값이며 ${costs} 뺐습니다. 나누지 않고 첫 매수가에 한 번에 매수했다면 ${pr(s.t)}에서 ${n(once,0)}입니다.`,`Balance is your remaining cash plus the value of selling all ${STOCK?'shares':'coins'}, after ${costs}. Buying everything at once at the first price would give ${n(once,0)} at ${pr(s.t)}.`);
  draw();ticker();
}
function near(){const a=res&&res.list[0];return px>0&&!!a&&px/a.p>.5&&px/a.p<2}
function draw(){
  const g=$('chart'),W=g.clientWidth,H=380,T=30,B=30,{list}=res;
  if(!W||!list.length){g.innerHTML='';return}
  const all=list.flatMap(o=>[o.p,o.avg]),hi=Math.max(...all),lo=Math.min(...all),y=v=>hi===lo?H/2:T+(hi-v)/(hi-lo)*(H-T-B-34),cw=W/list.length,bw=Math.min(cw*.72,90),tight=cw<56;
  let h='';
  list.forEach((o,k)=>{
    const x=cw*k+cw/2,top=y(Math.max(o.avg,o.p)),bot=Math.max(top+4,y(Math.min(o.avg,o.p))),e=tight&&k===list.length-1,lab=!tight||!k||e,lx=e?W:!k&&tight?0:x,an=e?'end':!k&&tight?'start':'middle',big=bot-top;
    h+=`<rect x="${x-bw/2}" y="${top}" width="${bw}" height="${big}" fill="var(--teal)"/>`;
    if(lab)h+=`<text class="halo" x="${lx}" y="${top-8}" text-anchor="${an}">${pr(Math.max(o.avg,o.p))}</text><text class="halo" x="${lx}" y="${bot+18}" text-anchor="${an}" style="fill:var(--red)">${pr(Math.min(o.avg,o.p))}</text>`;
    if(big>26&&bw>=40&&o.up>0)h+=`<text x="${x}" y="${top+big/2+5}" text-anchor="middle" style="fill:var(--on)">${n(o.up*100,1)}%</text>`;
    h+=`<text x="${x}" y="${H-6}" text-anchor="middle">${cw<34?k+1:nth(k+1)}</text>`;
  });
  g.innerHTML=h;
}
function ticker(){
  if(STOCK){
    px=s.px;
    if(!px||!res.end||!near()){const m=!px?tr('현재 가격을 넣고 플랜 짜기를 누르세요.','Enter the current price and press Make plan.'):res.end?tr('아래 플랜은 이 가격에 맞춘 것이 아닙니다. 플랜 짜기를 누르면 새로 나눕니다.','The plan below was not made for this price. Press Make plan to rebuild it.'):'';if($('lt').textContent!==m)$('lt').textContent=m;return}
    seen=Date.now();
  }
  if(!px)return;
  const old=Date.now()-seen>20000;
  if(!STOCK){$('live').className=old?'old':'';$('lp').textContent=n(px,1);$('lb').hidden=old}
  let m=old?tr(`연결이 끊겨 ${new Date(seen).toLocaleTimeString('ko-KR',{hour12:false})} 시세에서 멈췄습니다. 다시 연결하는 중입니다.`,`Connection lost. Showing the price from ${new Date(seen).toLocaleTimeString('en-GB',{hour12:false})}. Reconnecting.`):'';
  if(!old&&!near())m=res.end?tr('플랜 가격대가 비트코인 현재가와 많이 달라 비교하지 않습니다.','Your plan prices are far from the current Bitcoin price, so they are not compared.'):'';
  else if(!old){
    const up=res.list.filter(o=>o.p>px).length,nx=res.list.find(o=>o.p<=px),a=res.end.avg;
    if(up)m+=tr(`현재가보다 높은 지정가 주문 ${up}개는 걸자마자 체결됩니다. `,`Limit orders above the current price, which would fill right away: ${up}. `);
    if(nx)m+=tr(`다음 매수가 ${pr(nx.p)}까지 ${n((1-nx.p/px)*100,1)}% 남았습니다. `,`The next buy at ${pr(nx.p)} is ${n((1-nx.p/px)*100,1)}% below. `);
    m+=tr(`전량 매수했을 때의 평단은 현재가보다 ${n(Math.abs(1-a/px)*100,1)}% ${a<=px?'낮습니다':'높습니다'}.`,`Your average after all buys is ${n(Math.abs(1-a/px)*100,1)}% ${a<=px?'below':'above'} the current price.`);
  }
  if($('lt').textContent!==m)$('lt').textContent=m;
}
let fails=0,backup=false,direct=false;
const tag=document.querySelector('#live .soft'),tagText=tag&&tag.textContent;
async function poll(){
  const c=new AbortController(),g=setTimeout(()=>c.abort(),8000);let p=0;
  // 바이낸스에 한 번도 연결되지 않으면 코인베이스 가격을 쓰고, 그것도 세 번 연속 실패하면 바이낸스부터 다시 시도한다
  if(!backup)try{p=+(await(await fetch('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT',{signal:c.signal})).json()).price;if(p>0)direct=true;else p=0}catch(e){}
  clearTimeout(g);
  if(!p&&!direct)try{p=await coinbasePrice();backup=true}catch(e){}
  if(p){px=p;seen=Date.now();fails=0;$('lr').hidden=true;tag.textContent=backup?tr('비트코인 현재가 (코인베이스 현물, USD)','Bitcoin price (Coinbase spot, USD)'):tagText}else if(++fails>=3)backup=false;
  if(!seen&&fails>=2){$('lt').textContent=tr('이곳에서는 실시간 시세를 불러올 수 없습니다. 매수가는 직접 입력해 주세요. 계산은 똑같이 됩니다.','Live prices are not available here. Enter buy prices yourself and everything else works the same.');$('lr').hidden=false;return}
  ticker();if(!fails)alarm(px);setTimeout(poll,fails?Math.min(30000,3000*fails):3000);
}
if(!STOCK)$('lr').onclick=()=>{fails=0;$('lr').hidden=true;$('lt').textContent=tr('시세에 연결하는 중입니다.','Connecting to live prices.');poll()};

function split(c,live){
  const a=num($('g1').value),b=num($('g2').value)||a;if(!a)return;
  s.k=+$('gk').value;s.rows=c>1?shares(Math.max(a,b),Math.min(a,b),c,s.k):[[a,100]];fill();if(!live)commit();
}
$('cnt').innerHTML=Array.from({length:10},(_,i)=>`<button data-n="${i+1}" aria-label="${tr(i+1+'번에 분할 매수','Number of buys: '+(i+1))}">${i+1}</button>`).join('');
$('cnt').onclick=e=>{if(e.target.dataset.n)split(+e.target.dataset.n)};
['g1','g2'].forEach(k=>$(k).onchange=()=>split(s.rows.length));
$('gk').oninput=()=>split(s.rows.length,1);$('gk').onchange=commit;
$('kp').onclick=e=>{const k=e.target.dataset.k;if(k!==undefined){$('gk').value=k;split(s.rows.length)}};
if(!STOCK)$('lb').onclick=()=>{const p=+px.toFixed(1);$('g1').value=raw(p);if(!(num($('g2').value)<p))$('g2').value=raw(+(p*.84).toPrecision(3));split(s.rows.length)};
document.addEventListener('focusin',e=>{if(e.target.dataset.i)snap=copy(s.rows)});
document.addEventListener('input',e=>{
  const t=e.target,v=num(t.value),i=+t.dataset.i;
  if(t.id==='sn'){s.n=t.value.slice(0,30);return}
  if(t.id==='rs')s.r=v;
  else if(F.includes(t.id))s[t.id]=t.id==='fee'||t.id==='tax'?Math.min(v,20):v;
  else if(t.dataset.c==='p')s.rows[i][0]=v;
  else if(t.dataset.c==='a'){const A=s.rows.map((r,j)=>j===i?v:s.b*s.r/100*r[1]/100),T=sum(A);if(T&&s.b){s.rows.forEach((r,j)=>r[1]=A[j]/T*100);s.r=T/s.b*100}else s.r=0}
  else if(t.dataset.c==='c'){const c=s.rows.length>1?Math.min(v,100):100,b=snap||s.rows,rest=sum(b.map((r,j)=>j===i?0:r[1]));s.rows.forEach((r,j)=>r[1]=j===i?c:rest?b[j][1]/rest*(100-c):(100-c)/(b.length-1))}
  else return;
  sync();show();
});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='rs'||t.id==='sn'||F.includes(t.id)||t.dataset.i){
  // 다른 종목으로 바꾸면 이전 종목의 보유 수량과 평단을 비운다
  if(t.id==='sn'){const o=JSON.parse(last).n.trim();if(o&&o!==s.n.trim()){s.hq=s.ha=0;show()}}
  if(t.dataset.i)snap=copy(s.rows);sync(1);commit()}});
$('rows').onclick=e=>{const d=e.target.dataset.del;if(d===undefined||s.rows.length<2)return;s.rows.splice(d,1);const T=sum(s.rows.map(r=>r[1]));s.rows.forEach(r=>r[1]=T?r[1]/T*100:100/s.rows.length);done()};
$('add').onclick=()=>{const r=s.rows,a=r[r.length-1],b=r[r.length-2],c=100/(r.length+1);r.forEach(x=>x[1]*=1-c/100);r.push([tick(b&&b[0]>a[0]&&2*a[0]>b[0]?+(2*a[0]-b[0]).toPrecision(6):+(a[0]*.96).toPrecision(5)),c]);done();$('p'+(r.length-1)).focus()};
$('undo').onclick=()=>{if(!hist.length)return;last=hist.pop();s=JSON.parse(last);done()};
$('reset').onclick=()=>{s=demo();done()};
$('copy').onclick=async()=>{
  const b=$('copy'),t=res.list.map((o,k)=>tr(`${k+1}차 ${pr(o.p)}에 ${n(o.a,2)}어치 (${n(o.q,6)}${STOCK?'주':'개'}), 평단 ${pr(o.avg)}, 손익분기점 ${pr(o.even)}`,`Buy ${k+1}: spend ${n(o.a,2)} at ${pr(o.p)} (${n(o.q,6)} ${STOCK?'shares':'coins'}), average ${pr(o.avg)}, break-even ${pr(o.even)}`)).join('\n');
  try{await navigator.clipboard.writeText(tr(`${STOCK?s.n.trim()||'주식':'현물'} 분할 매수, 매수 금액 ${n(res.used,2)}`,`${STOCK?s.n.trim()||'Stock':'Spot'} DCA plan, spending ${n(res.used,2)}`)+'\n'+t+'\n'+tr('btccalculator.co.kr에서 계산','Calculated at btccalculator.co.kr'));b.textContent=tr('복사했습니다','Copied')}catch(e){b.textContent=tr('복사가 막혀 있습니다','Copying is blocked')}
  setTimeout(()=>b.textContent=tr('플랜 복사','Copy plan'),1800);
};
if(s.hq)$('own').open=true;
if(STOCK){
  $('su').onchange=()=>{s.u=$('su').value;s.tax=s.u==='KRW'?.2:0;sync(1);show();commit()};
  // 현재 가격에서 16% 아래까지 나눈다. 폭은 시작값이고 아래에서 바꿀 수 있다
  $('stk').onsubmit=e=>{
    e.preventDefault();const P=num($('px').value),c=s.rows.length;
    if(!P){$('lt').textContent=tr('현재 가격을 넣어주세요.','Enter the current price.');$('px').focus();return}
    s.px=P;s.rows=c>1?shares(P,tick(P*.84),c,s.k):[[P,100]];s.d=tick(P*.8);s.t=tick(P*1.3);done();
  };
}
const alarm=STOCK?null:makeAlerts({key:'spotcalc-alert',ready:()=>{const a=res&&res.list[0];return px>0&&!!a&&px>a.p*.3&&px<Math.max(a.p*2,s.t*1.2)},groups:[['b',tr('매수가','Buy prices'),true],['e',tr('손익분기점','Break-even'),false],['t',tr('목표 가격','Target price'),true]],levels:low=>{
  const L=res.list,got=L.filter(o=>o.p>=low).pop();if(!res.end)return[];
  const a=L.map((o,k)=>({g:'b',dir:-1,p:o.p,name:tr(`${k+1}차 매수가`,`Buy ${k+1} price`),body:tr(`${k+1}차까지 매수하면 평단 ${pr(o.avg)}, 손익분기점 ${pr(o.even)}입니다.`,`After buy ${k+1}: average ${pr(o.avg)}, break-even ${pr(o.even)}.`)}));
  if(got)a.push({g:'e',dir:1,p:got.even,name:tr(`${L.indexOf(got)+1}차까지의 손익분기점`,`Break-even through buy ${L.indexOf(got)+1}`),body:tr('이 가격 위에서 매도하면 수수료를 빼고도 이익입니다.','Selling above this is a profit after fees.')});
  a.push({g:'t',dir:1,p:s.t,name:tr('목표가','Target price'),body:tr('정해 둔 목표 가격입니다.','This is the target price you set.')});
  return a;
}});
if(gift){fill();$('undo').disabled=false}else done();
setupShare({state:()=>s,received:!!gift,saved,restore:()=>{s=JSON.parse(mine);done()}});
if(!STOCK){poll();setInterval(ticker,3000)}
const ro=new ResizeObserver(draw);ro.observe($('chart'));
}
