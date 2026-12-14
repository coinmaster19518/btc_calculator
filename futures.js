{
const tr=(ko,en)=>document.documentElement.lang==='ko'?ko:en,nth=i=>tr(i+'차','#'+i),atT=v=>tr(pr(v)+'일 때','At '+pr(v));
const xT=v=>tr(n(v,1)+'배',n(v,1)+'x'),liqT=o=>o.liq?pr(o.liq):tr('없음','none'),balT=v=>tr(pr(v)+'일 때 잔고','Balance at '+pr(v));
const $=id=>document.getElementById(id),KEY='liqcalc2',PK='liqcalc-plans',F=['w','l','r','floor','f','m','t','fee','stop','x'];
const num=v=>{const x=parseFloat(String(v).replace(/,/g,''));return isFinite(x)&&x>=0?x:0};
const n=(v,d)=>v.toLocaleString('en-US',{maximumFractionDigits:d});
const pr=v=>n(v,v>=1000?0:v>=1?2:6),raw=v=>n(v,8);
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sum=a=>a.reduce((t,v)=>t+v,0);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const ok=s=>s&&F.every(k=>Number.isFinite(s[k]))&&Array.isArray(s.rows)&&s.rows.length&&s.rows.length<=10&&s.rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(Number.isFinite));
// 주문 [가격, 수량] 목록을 비중과 증거금 비율로 바꾼다
function fromQty(s,list){const a=list.map(([p,q])=>p*q),T=sum(a);if(!T||!s.w||!s.l){if(!T)s.r=0;return}s.rows=list.map(([p],i)=>[p,a[i]/T*100]);s.r=T/s.l/s.w*100}
const base={w:2000,l:10,r:50.5,floor:40000,f:.01,m:.4,t:100000,fee:.05,stop:38000,x:35000,k:1.5,rows:[]};
const demo=()=>{const s={...base};fromQty(s,[[47700,.01],[45800,.02],[43900,.04],[42000,.07],[40100,.1]]);s.r=50.5;return s};
const cur=()=>Pick.of(s&&s.a),nm=()=>Pick.name(cur()),pf=v=>n(v,v>=1000?1:v>=1?3:8);
let s=get(KEY),hist=[],last,res,snap=null,px=0,rate=0,seen=0,plans=get(PK,[]);
if(!ok(s)){const o=get('liqcalc1');s=demo();if(o&&Array.isArray(o.rows)&&o.rows.length){const c={...base};['w','l','floor','f','m','t'].forEach(k=>{if(Number.isFinite(o[k]))c[k]=o[k]});c.rows=o.rows;fromQty(c,o.rows);if(ok(c))s=c}}
if(!Array.isArray(plans))plans=[];plans=plans.filter(p=>p&&ok(p.s));
if(!Number.isFinite(s.k))s.k=1.5;last=JSON.stringify(s);

const unit=p=>10**Math.max(0,Math.min(6,Math.floor(Math.log10(p))-1));
const qty=(s,[p,c])=>{if(!(p>0))return 0;const u=unit(p);return Math.round(s.w*s.r/100*s.l*c/100/p*u)/u};
function calc(s){
  const m=s.m/100,fe=s.fee/100,list=s.rows.map((r,i)=>({p:r[0],q:qty(s,r),i})).filter(o=>o.p>0&&o.q>0).sort((a,b)=>b.p-a.p);
  let Q=0,C=0,dead=-1;
  list.forEach((o,k)=>{
    o.eq=s.w-(C-Q*o.p)-C*fe;Q+=o.q;C+=o.p*o.q;
    o.Q=Q;o.C=C;o.avg=C/Q;o.even=C*(1+fe)/(Q*(1-fe));o.lev=s.w?C/s.w:0;
    o.liq=Math.max(0,(C*(1+fe)-s.w)/(Q*(1-m)));
    o.short=s.l>0&&Q*o.p/s.l>o.eq;o.skip=dead>=0;
    o.at=(v,x=0)=>Math.max(0,s.w-o.C*(1+fe)+o.Q*v*(1-x*fe));
    const nx=list[k+1];if(dead<0&&(o.liq>=o.p||(nx&&o.liq>=nx.p)))dead=k;
  });
  const live=dead<0?list:list.slice(0,dead+1),upto=v=>live.filter(o=>o.p>=v).pop(),a=upto(s.floor);
  return{list,live,dead,upto,end:live[live.length-1],a,holds:!a||a.liq<s.floor,left:a?a.at(s.floor):s.w,cut:dead>=0&&dead<list.length-1};
}
function rows(){$('rows').innerHTML=s.rows.map((r,i)=>`<div class="row"><b id="k${i}"></b><input id="p${i}" data-i="${i}" data-c="p" inputmode="decimal" aria-label="${tr('매수가','Buy price')}"><input id="c${i}" data-i="${i}" data-c="c" inputmode="decimal" aria-label="${tr('비중','Share')}"><input id="q${i}" data-i="${i}" data-c="q" inputmode="decimal" aria-label="${tr('수량','Quantity')}"><button data-del="${i}" aria-label="${tr('주문 삭제','Remove order')}">×</button><output id="o${i}"></output></div>`).join('')}
function sync(all){
  const set=(id,v)=>{const e=$(id);if(all||e!==document.activeElement)e.value=v};
  F.forEach(k=>set(k,k==='r'?n(s.r,1):raw(s[k])));
  s.rows.forEach((r,i)=>{set('p'+i,raw(r[0]));set('c'+i,n(r[1],1));set('q'+i,raw(qty(s,r)))});
  const P=s.rows.map(r=>r[0]).filter(p=>p>0);
  if(P.length){set('g1',raw(Math.max(...P)));if(P.length>1||!$('g2').value)set('g2',raw(P.length>1?Math.min(...P):+(P[0]*.84).toPrecision(3)))}
  if(!Number.isFinite(s.k))s.k=1.5;s.k=Math.max(-2,Math.min(2,s.k));$('gk').value=s.k;
  const O=[...s.rows].sort((a,b)=>b[0]-a[0]),kt=`${s.k>0?tr('아래로 ','Lower '):s.k<0?tr('위로 ','Upper '):''}${n(Math.abs(s.k),1)}`+(O.length>1?`, ${nth(1)} ${n(O[0][1],1)}% → ${nth(O.length)} ${n(O[O.length-1][1],1)}%`:'');
  $('kt').textContent=kt;$('gk').setAttribute('aria-valuetext',kt);
  document.querySelectorAll('#cnt button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===s.rows.length));
  $('rs').value=Math.min(100,s.r);$('rs').style.setProperty('--p',Math.min(100,s.r)+'%');
}
function commit(){const j=JSON.stringify(s);if(j!==last){hist.push(last);if(hist.length>50)hist.shift();last=j}put(KEY,s);$('undo').disabled=!hist.length}
function fill(){rows();sync(1);show();feed()}
function done(){fill();commit()}

function show(){
  res=calc(s);const{list,live,dead,end,a,holds,left,cut}=res;
  $('add').disabled=s.rows.length>=10;
  s.rows.forEach((r,i)=>{$('k'+i).textContent='–';$('o'+i).textContent=!s.w||!s.l||!s.r?tr('테더, 배율, 증거금 비율을 넣어주세요','Enter your USDT, leverage and margin ratio'):!r[0]?tr('매수가를 넣어주세요','Enter a buy price'):tr('금액이 작아서 살 수 있는 수량이 없습니다','The amount is too small to buy any quantity')});
  list.forEach((o,k)=>{$('k'+o.i).textContent=nth(k+1);$('o'+o.i).innerHTML=o.skip?tr('앞에서 청산되어 도달하지 못함','Never reached: liquidated before this'):tr(`<b>손익분기점 ${pr(o.even)}</b> (매수가에서 +${n((o.even/o.p-1)*100,1)}%)<br>${n(o.p*o.q,0)} USDT, 평단 ${pr(o.avg)}, 실제 ${n(o.lev,1)}배, 청산가 ${liqT(o)}`,`<b>Break-even ${pr(o.even)}</b> (+${n((o.even/o.p-1)*100,1)}% from this buy)<br>${n(o.p*o.q,0)} USDT, average ${pr(o.avg)}, effective ${n(o.lev,1)}x, liquidation ${liqT(o)}`)});
  const used=s.w*s.r/100;$('used').textContent=n(used,0);$('kept').textContent=n(Math.max(0,s.w-used),0);
  $('eqn').textContent=tr(`증거금 비율 ${n(s.r,1)}% × 설정 ${n(s.l,1)}배 = 실제 배율 약 ${n(s.r*s.l/100,1)}배`,`${n(s.r,1)}% margin ratio × ${n(s.l,1)}x exchange leverage = about ${n(s.r*s.l/100,1)}x effective leverage`);
  $('warn').textContent='';
  if(!end){$('say').textContent=tr('아직 살 수량이 없습니다','Nothing to buy yet');$('sub').textContent=tr('보유 테더와 증거금 비율, 매수가를 확인해 주세요.','Check your USDT, margin ratio and buy prices.');['figs','cmp','bars','etc','fund'].forEach(k=>$(k).textContent='');draw();return}
  $('say').textContent=cut?tr(`${dead+1}차까지 사고 ${pr(end.liq)}에서 청산됩니다`,`Liquidated at ${pr(end.liq)} after buy ${dead+1}`):end.liq?tr(`다 사면 청산가는 ${pr(end.liq)}입니다`,`After all buys, liquidation is at ${pr(end.liq)}`):tr('다 사도 청산가가 없습니다','No liquidation price, even after all buys');
  $('sub').textContent=!a?tr(`${pr(s.floor)}까지 내려오는 동안 체결되는 주문이 없습니다.`,`No orders fill on the way down to ${pr(s.floor)}.`):holds?tr(`${pr(s.floor)}까지 떨어져도 버팁니다.`,`This plan survives a drop to ${pr(s.floor)}.`)+(a.liq?tr(` 거기서 ${n((1-a.liq/s.floor)*100,1)}% 더 떨어지면 청산입니다.`,` A further ${n((1-a.liq/s.floor)*100,1)}% drop from there means liquidation.`):''):tr(`${pr(s.floor)}까지 버티지 못합니다. 증거금 비율을 낮춰야 합니다.`,`This plan does not survive a drop to ${pr(s.floor)}. Lower the margin ratio.`);
  const day=end.C*s.f/100*3,gone=a&&holds&&s.f?(s.floor*a.Q*(1-s.m/100)-(a.C*(1+s.fee/100)-s.w))/(a.C*s.f/100*3):0;
  const fig=[[tr('평단','Average price'),pr(end.avg)],[tr('손익분기점','Break-even'),pr(end.even)],[tr('산 총금액','Position size'),n(end.C,0)],[tr('실제 배율','Effective leverage'),xT(end.lev)],[balT(s.floor),holds?n(left,0):tr('청산','Liquidated'),!holds],[tr('하루 펀딩비','Funding per day'),n(day,1)]];
  if(gone)fig.push([tr(`펀딩비로 청산가가 ${pr(s.floor)}까지 오는 시간`,`Time for funding to lift liquidation to ${pr(s.floor)}`),gone>1095?tr('3년 넘게','Over 3 years'):gone>60?tr(`약 ${n(gone/30.4,0)}개월`,`~${n(gone/30.4,0)} months`):tr(`약 ${n(gone,0)}일`,`~${n(gone,0)} days`)]);
  $('figs').innerHTML=fig.map(([k,v,b])=>`<div><dt>${k}</dt><dd${b?' class="bad"':''}>${v}</dd></div>`).join('');
  const w=[],sh=live.find(o=>o.short);
  if(sh){const need=sh.eq>0?Math.ceil(sh.Q*sh.p/sh.eq):Infinity;w.push(tr(`${live.indexOf(sh)+1}차 주문은 그동안의 손실 때문에 증거금이 모자라 거절될 수 있습니다. 증거금 비율을 낮추세요.`,`Buy ${live.indexOf(sh)+1} may be rejected because losses by then leave too little margin. Lower the margin ratio.`)+(need<=50?tr(` 같은 수량을 유지하려면 설정 배율이 ${need}배 이상이어야 합니다.`,` To keep the same quantity, set exchange leverage to at least ${need}x.`):''))}
  else if(s.r>100)w.push(tr('증거금이 보유 테더보다 많아서 주문을 한꺼번에 걸 수 없습니다.','The margin needed is more than your USDT, so you cannot place all orders at once.'));
  if(cut)w.push(tr(`${dead+1}차를 산 뒤의 청산가가 다음 매수가보다 높아서, 나머지 주문은 체결되기 전에 청산됩니다.`,`After buy ${dead+1}, the liquidation price is above the next buy price, so you are liquidated before the remaining orders fill.`));
  const fix=w.length?safe():0;
  $('warn').innerHTML=w.map(x=>`<li>${x}</li>`).join('')+(fix?`<li class="fix"><button data-r="${fix}">${tr(`증거금 비율을 ${n(fix,1)}%로 낮추기`,`Lower margin ratio to ${n(fix,1)}%`)}</button></li>`:'');
  compare();outcome(day);draw();ticker();
}
// 지금 비율보다 낮으면서 모든 주문이 들어가고 중간에 청산되지 않는 가장 큰 비율
function safe(){
  const all=s.rows.filter(r=>r[0]>0&&r[1]>0).length;
  for(let r=s.r>100?100:Math.ceil(s.r*2)/2-.5;r>0;r-=.5){const c=calc({...s,r});if(c.list.length<all)return 0;if(c.dead<0&&c.list.every(o=>!o.short))return r}
  return 0;
}
function compare(){
  $('hf').textContent=balT(s.floor);$('ht').textContent=balT(s.t);
  const R=[...new Set([10,25,50,75,100,+s.r.toFixed(1)])].filter(r=>r>0).sort((a,b)=>a-b),H=[tr('증거금 비율','Margin ratio'),tr('산 총금액','Position size'),tr('실제 배율','Effective leverage'),tr('청산가','Liquidation price'),balT(s.floor),balT(s.t),''];
  $('cmp').innerHTML=R.map(r=>{
    const now=r===+s.r.toFixed(1),c=now?res:calc({...s,r}),e=c.end;if(!e)return'';
    const T=[`${n(r,1)}%`,n(e.C,0),xT(e.lev),liqT(e)+(c.cut?tr(` (${c.dead+1}차 뒤)`,` (after buy ${c.dead+1})`):''),c.holds?n(c.left,0):`<span class="bad">${tr('청산','Liquidated')}</span>`,c.cut?`<span class="bad">${tr('도달 못 함','Not reached')}</span>`:n(e.at(s.t,1),0),now?tr('현재','Current'):`<button data-r="${r}" aria-label="${tr(r+'% 적용','Apply '+r+'%')}">${tr('적용','Apply')}</button>`];
    return`<tr${now?' class="now"':''}>${T.map((v,i)=>`<td data-l="${H[i]}">${v}</td>`).join('')}</tr>`}).join('');
}
function outcome(day){
  const{live,list}=res,v=live.map((o,k)=>{return[tr(`${k+1}차까지만 하락했을 때의 잔고`,`Balance if price only falls to buy ${k+1}`),o.p,o.liq>=o.p?0:o.at(o.p),o.liq>=o.p?0:o.at(s.t,1)]});
  const mx=Math.max(...v.flatMap(x=>[x[2],x[3]]),1),bar=(k,x,c)=>`<div class="bar ${c}"><span>${k}</span><i style="width:${x/mx*100}%"></i><b>${x>0?n(x,0):tr('청산','Liquidated')}</b></div>`;
  $('bars').innerHTML=v.map(([k,p,x,y])=>`<h3>${k}</h3>${bar(atT(p),x,'stop')}${bar(atT(s.t),y,'')}`).join('');
  const o=s.stop>0?res.upto(s.stop):null;
  $('etc').textContent=(s.stop>0?`${tr(`${pr(s.stop)}에서 손절하면`,`With a stop at ${pr(s.stop)},`)} ${!o?tr('체결된 주문이 없어 잔고가 그대로입니다.','no orders have filled, so your balance is unchanged.'):o.liq>=s.stop?tr('그 전에 이미 청산됩니다.','you are already liquidated before it triggers.'):tr(`약 ${n(o.at(s.stop,1),0)} USDT가 남습니다.`,`about ${n(o.at(s.stop,1),0)} USDT is left.`)} `:'')+tr(`첫 매수가에 현물로 전부 샀다면 ${pr(s.t)}에서 약 ${n(s.w/list[0].p*s.t,0)} USDT입니다.`,`Buying spot with everything at the first buy price would be worth about ${n(s.w/list[0].p*s.t,0)} USDT at ${pr(s.t)}.`);
  $('fund').textContent=tr(`원금을 포함한 USDT 금액이고 펀딩비를 빼기 전입니다. 모두 산 채로 1년 들고 있으면 지금 금액 기준 약 ${n(day*365,0)} USDT가 펀딩비로 나가고, 가격이 오르면 더 커집니다.`,`Amounts are in USDT, include your starting balance, and are before funding. Holding the full position for a year would cost about ${n(day*365,0)} USDT in funding at the current size, and more if the price rises.`);
}
function draw(){
  const g=$('chart'),W=g.clientWidth,H=380,L=74,T=28,B=30,{list,end}=res;
  if(!W||!list.length){g.innerHTML='';return}
  const hi=Math.max(list[0].p,s.floor,near()?px:0),lo0=Math.min(list[list.length-1].p,s.floor||Infinity,end.liq||Infinity),lo=Math.max(0,lo0-(hi-lo0||hi*.1)*.3);
  const y=v=>T+(hi-v)/(hi-lo||1)*(H-T-B-24),bt=H-B,cw=(W-L-10)/list.length,bw=Math.min(cw*.72,90),tight=cw<54;
  let h='';
  list.forEach((o,k)=>{
    const x=L+cw*k+cw/2,top=y(o.p),cut=o.liq<=lo,bot=cut?bt:Math.min(bt,Math.max(y(o.liq),top+3)),lab=!tight||k===0||k===list.length-1,end1=tight&&k&&k===list.length-1,lx=end1?W:x,an=end1?'end':'middle';
    h+=`<rect x="${x-bw/2}" y="${top}" width="${bw}" height="${Math.max(3,bot-top)}" fill="var(--${o.skip?'grey':res.cut&&res.dead===k?'red':'teal'})"/>`;
    if(lab)h+=`<text class="halo" x="${lx}" y="${top-7}" text-anchor="${an}">${pr(o.p)}</text>`;
    if(lab&&!o.skip)h+=cut?tight&&bw<44?'':`<text x="${x}" y="${bt-10}" text-anchor="middle" style="fill:var(--on)">${o.liq?pr(o.liq)+'↓':tr('없음','None')}</text>`:`<text class="halo" x="${lx}" y="${bot+17}" text-anchor="${an}" style="fill:var(--red)">${pr(o.liq)}</text>`;
    h+=`<text x="${x}" y="${H-6}" text-anchor="middle">${cw<34?k+1:nth(k+1)}</text>`;
  });
  if(s.floor>0){const f=y(s.floor);h+=`<line x1="0" x2="${W}" y1="${f}" y2="${f}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/><text x="0" y="${f-8}">${tr('버틸 가격','Survive')}</text><text x="0" y="${f+18}">${pr(s.floor)}</text>`}
  if(near()&&px>lo){const c=y(px),f=y(s.floor);h+=`<line x1="0" x2="${W}" y1="${c}" y2="${c}" stroke="var(--red)" stroke-width="2"/>`;if(!s.floor||Math.abs(c-f)>44)h+=`<text x="0" y="${c+18}" style="fill:var(--red)">${tr('현재가','Now')}</text>`}
  g.innerHTML=h;
}
// 현재가가 플랜 가격대와 비슷할 때만 비교한다 (다른 코인을 넣은 경우 제외)
function near(){const a=res&&res.list[0];return px>0&&!!a&&px/a.p>.5&&px/a.p<2}
function ticker(){
  const a=cur();$('ln').textContent=a.c?tr(`${nm()} 현재가 (바이낸스 선물 시장 평균가)`,`${nm()} price (Binance Futures mark price)`):tr(`${nm()} (직접 넣은 가격)`,`${nm()} (price you entered)`);
  if(!a.c){$('live').className='';$('lp').textContent=pf(a.p);$('lb').hidden=$('lr').hidden=true;$('lt').textContent=tr('이 코인은 실시간 시세와 가격 알림이 없습니다. 가격이 바뀌면 위에 다시 넣어주세요.','Live prices and alerts are not available for this coin. Enter the new price above when it changes.');return}
  if(!px)return;
  const old=Date.now()-seen>10000,at=new Date(seen).toLocaleTimeString(tr('ko-KR','en-GB'),{hour12:false});
  $('live').className=old?'old':'';$('lp').textContent=pf(px);$('lb').hidden=old;
  let m=old?tr(`연결이 끊겨 ${at} 시세에서 멈췄습니다. 다시 연결하는 중입니다.`,`Connection lost. Showing the price from ${at}. Reconnecting.`):'';
  if(!old&&near()){
    const L=res.list,up=L.filter(o=>o.p>px).length,nx=L.find(o=>o.p<=px),q=res.end.liq;
    if(up)m+=tr(`현재가보다 높은 주문 ${up}개는 걸자마자 체결됩니다. `,`Orders above the current price, which would fill right away: ${up}. `);
    if(nx)m+=tr(`다음 매수가 ${pr(nx.p)}까지 ${n((1-nx.p/px)*100,1)}% 남았습니다. `,`The next buy at ${pr(nx.p)} is ${n((1-nx.p/px)*100,1)}% below. `);
    if(q&&q<px)m+=tr(`다 샀을 때의 청산가까지는 ${n((1-q/px)*100,1)}%입니다. `,`Liquidation after all buys is ${n((1-q/px)*100,1)}% below. `);
  }else if(!old)m=tr('플랜 가격대가 현재가와 많이 달라 비교하지 않습니다. ','Your plan prices are far from the current price, so they are not compared. ');
  if(!old)m+=tr(`현재 펀딩비 ${n(rate*100,4)}%.`,`Current funding rate ${n(rate*100,4)}%.`);
  if($('lt').textContent!==m)$('lt').textContent=m;
}
function list(){$('plans').innerHTML=plans.map((p,i)=>{const c=calc(p.s).end;return`<li><span><b>${esc(p.n)}</b><br><span class="soft">${esc(Pick.name(Pick.of(p.s.a)))}, ${tr(`${n(p.s.w,0)} USDT, 비율 ${n(p.s.r,1)}%, 설정 ${n(p.s.l,1)}배, 청산가 ${c?liqT(c):'없음'}`,`${n(p.s.w,0)} USDT, ${n(p.s.r,1)}% ratio, ${n(p.s.l,1)}x leverage, liquidation ${c?liqT(c):'none'}`)}</span></span><button data-load="${i}">${tr('불러오기','Load')}</button><button data-rm="${i}">${tr('삭제','Delete')}</button></li>`}).join('')||`<li class="soft">${tr('아직 저장한 플랜이 없습니다.','No saved plans yet.')}</li>`}

document.addEventListener('focusin',e=>{if(e.target.dataset.i)snap=JSON.parse(JSON.stringify(s.rows))});
document.addEventListener('input',e=>{
  const t=e.target,v=num(t.value),i=+t.dataset.i;
  if(t.id==='rs')s.r=v;
  else if(F.includes(t.id))s[t.id]=t.id==='m'||t.id==='fee'?Math.min(v,50):v;
  else if(t.dataset.c==='p')s.rows[i][0]=v;
  else if(t.dataset.c==='q'){const L=s.rows.map(r=>[r[0],qty(s,r)]);L[i][1]=v;fromQty(s,L)}
  else if(t.dataset.c==='c'){const c=s.rows.length>1?Math.min(v,100):100,b=snap||s.rows,rest=sum(b.map((r,j)=>j===i?0:r[1]));s.rows.forEach((r,j)=>r[1]=j===i?c:rest?b[j][1]/rest*(100-c):(100-c)/(b.length-1))}
  else return;
  $('bestmsg').textContent='';sync();show();
});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='rs'||F.includes(t.id)||t.dataset.i){if(t.dataset.i)snap=JSON.parse(JSON.stringify(s.rows));sync(1);commit()}});
document.addEventListener('click',e=>{
  const d=e.target.dataset;
  if(d.del!==undefined){if(s.rows.length<2)return;s.rows.splice(d.del,1);const T=sum(s.rows.map(r=>r[1]));s.rows.forEach(r=>r[1]=T?r[1]/T*100:100/s.rows.length);done()}
  else if(d.r){s.r=+d.r;sync(1);show();commit()}
  else if(d.load){s=JSON.parse(JSON.stringify(plans[d.load].s));done();$('say').scrollIntoView({block:'center'})}
  else if(d.rm){plans.splice(d.rm,1);put(PK,plans);list()}
});
$('add').onclick=()=>{const r=s.rows,a=r[r.length-1],b=r[r.length-2],c=100/(r.length+1);r.forEach(x=>x[1]*=1-c/100);r.push([b&&b[0]>a[0]&&2*a[0]>b[0]?+(2*a[0]-b[0]).toPrecision(6):+(a[0]*.96).toPrecision(5),c]);done();$('p'+(r.length-1)).focus()};
$('undo').onclick=()=>{if(!hist.length)return;last=hist.pop();s=JSON.parse(last);done()};
$('reset').onclick=()=>{s=demo();done()};
$('cnt').innerHTML=Array.from({length:10},(_,i)=>`<button data-n="${i+1}" aria-label="${tr(i+1+'번에 나눠 사기','Number of buys: '+(i+1))}">${i+1}</button>`).join('');
function split(c,live){
  const a=num($('g1').value),b=num($('g2').value)||a;if(!a)return;
  s.k=+$('gk').value;
  const hi=Math.max(a,b),lo=Math.min(a,b),o=Array.from({length:c},(_,i)=>{const p=!i?(c>1?hi:a):i===c-1?lo:+(hi-(hi-lo)*i/(c-1)).toPrecision(5);return[p,p*(i+1)**s.k]}),T=sum(o.map(r=>r[1]));
  s.rows=o.map(([p,v])=>[p,v/T*100]);fill();if(!live)commit();
}
$('cnt').onclick=e=>{if(e.target.dataset.n)split(+e.target.dataset.n)};
['g1','g2'].forEach(k=>$(k).onchange=()=>split(s.rows.length));
$('gk').oninput=()=>split(s.rows.length,1);$('gk').onchange=commit;
$('kp').onclick=e=>{const k=e.target.dataset.k;if(k!==undefined){$('gk').value=k;split(s.rows.length)}};
$('best').onclick=()=>{
  let r=100;for(;r>0;r-=.5){const c=calc({...s,r});if(c.end&&c.dead<0&&c.live.every(o=>!o.short&&o.liq<=s.x))break}
  if(r>0&&s.w&&s.l){s.r=r;sync(1);show();commit();$('bestmsg').textContent=tr(`${n(r,1)}%를 적용했습니다. 한계값이지 권장값은 아닙니다.`,`Applied ${n(r,1)}%. This is the limit, not a recommendation.`)}
  else $('bestmsg').textContent=tr('조건에 맞는 비율이 없습니다. 설정 배율을 낮추거나 상한을 올려보세요.','No ratio meets this. Try lower leverage or a higher limit.');
};
$('keep').onclick=()=>{const b=$('keep');plans.unshift({n:$('pn').value.trim()||tr(`${nm()} 비율 ${n(s.r,1)}% 플랜`,`${nm()} ${n(s.r,1)}% ratio plan`),s:JSON.parse(JSON.stringify(s))});plans=plans.slice(0,20);b.textContent=put(PK,plans)?tr('저장했습니다','Saved'):tr('저장이 막혀 있습니다','Saving is blocked');$('pn').value='';list();setTimeout(()=>b.textContent=tr('저장','Save'),1800)};
$('copy').onclick=async()=>{
  const b=$('copy'),t=res.list.map((o,k)=>tr(`${k+1}차 ${pr(o.p)} × ${raw(o.q)}개: `,`Buy ${k+1}: ${raw(o.q)} at ${pr(o.p)}, `)+(o.skip?tr('도달 못 함','not reached'):tr(`평단 ${pr(o.avg)}, 손익분기점 ${pr(o.even)}, 실제 ${n(o.lev,1)}배, 청산가 ${liqT(o)}`,`average ${pr(o.avg)}, break-even ${pr(o.even)}, effective ${n(o.lev,1)}x, liquidation ${liqT(o)}`))).join('\n');
  try{await navigator.clipboard.writeText(tr(`${nm()}, 보유 ${n(s.w,2)} USDT, 증거금 비율 ${n(s.r,1)}%, 설정 ${n(s.l,1)}배, 크로스`,`${nm()}, ${n(s.w,2)} USDT, ${n(s.r,1)}% margin ratio, ${n(s.l,1)}x leverage, cross margin`)+'\n'+t);b.textContent=tr('복사했습니다','Copied')}catch(e){b.textContent=tr('복사가 막혀 있습니다','Copying is blocked')}
  setTimeout(()=>b.textContent=tr('플랜 복사','Copy plan'),1800);
};
function tick(p,r){p=+p;if(!(p>0))return;px=p;rate=+r||0;seen=Date.now();$('lr').hidden=true;ticker();draw();alarm(px)}
let fails=0,sock=null,timer=0,gen=0,on;
// 종목이 바뀌면 이전 시세를 버리고 새 종목의 시세를 받는다
function feed(){
  const c=cur().c;
  if(c!==on){
    const first=on===undefined,w=sock;on=c;gen++;clearTimeout(timer);sock=null;try{w&&w.close()}catch(e){}px=rate=seen=fails=0;
    $('live').className='';$('lp').textContent='–';$('lb').hidden=$('lr').hidden=true;$('lt').textContent=tr('시세에 연결하는 중입니다.','Connecting to live prices.');
    if(!first){alarm.reset();draw()}
    if(c)connect();
  }
  ticker();
}
function connect(){
  const my=gen;clearTimeout(timer);let ended=false,got=false,w=null;
  const stop=()=>{
    if(ended)return;ended=true;clearTimeout(guard);if(sock===w)sock=null;try{w&&w.close()}catch(e){}if(my!==gen)return;
    fails=got?0:fails+1;
    // 웹소켓이 안 되면 일반 요청으로 한 번 받아 본다
    fetch('https://fapi.binance.com/fapi/v1/premiumIndex?symbol='+on+'USDT').then(r=>r.json()).then(d=>{if(my!==gen||!(+d.markPrice>0))throw 0;fails=0;tick(d.markPrice,d.lastFundingRate)}).catch(()=>{}).finally(()=>{
      if(my!==gen)return;
      if(!seen&&fails>=2){$('lt').textContent=tr('이곳에서는 실시간 시세를 불러올 수 없습니다. 매수가는 직접 입력해 주세요. 계산은 똑같이 됩니다.','Live prices are not available here. Enter buy prices yourself and everything else works the same.');$('lr').hidden=false;return}
      timer=setTimeout(connect,Math.min(30000,3000*(fails+1)));ticker();
    });
  };
  let guard=setTimeout(stop,10000);
  try{
    w=sock=new WebSocket('wss://fstream.binance.com/market/ws/'+on.toLowerCase()+'usdt@markPrice@1s');
    w.onmessage=e=>{if(ended||my!==gen)return;got=true;clearTimeout(guard);guard=setTimeout(stop,15000);try{const d=JSON.parse(e.data);tick(d.p,d.r)}catch(x){}};
    w.onerror=w.onclose=stop;
  }catch(e){stop()}
}
$('lr').onclick=()=>{fails=0;$('lr').hidden=true;$('lt').textContent=tr('시세에 연결하는 중입니다.','Connecting to live prices.');connect()};
$('lb').onclick=()=>{const p=+px.toPrecision(6);$('g1').value=raw(p);if(!(num($('g2').value)<p))$('g2').value=raw(+(p*.84).toPrecision(3));split(s.rows.length)};
const alarm=makeAlerts({key:'liqcalc-alert',asset:()=>({n:nm(),live:!!cur().c}),ready:()=>{const a=res&&res.list[0];return px>0&&!!a&&px>a.p*.3&&px<Math.max(a.p*2,s.t*1.2)},groups:[['b',tr('매수가','Buy prices'),true],['e',tr('손익분기점','Break-even'),false],['t',tr('목표가와 손절가','Target and stop'),true],['q',tr('청산가 5% 앞','5% before liquidation'),true]],levels:low=>{
  const L=res.live,e=res.end,got=L.filter(o=>o.p>=low).pop();if(!e)return[];
  const a=L.map((o,k)=>({g:'b',dir:-1,p:o.p,name:tr(`${k+1}차 매수가`,`Buy ${k+1} price`),body:tr(`${k+1}차까지 사면 평단 ${pr(o.avg)}, 손익분기점 ${pr(o.even)}, 청산가 ${liqT(o)}입니다.`,`After buy ${k+1}: average ${pr(o.avg)}, break-even ${pr(o.even)}, liquidation ${liqT(o)}.`)}));
  if(got)a.push({g:'e',dir:1,p:got.even,name:tr(`${L.indexOf(got)+1}차까지의 손익분기점`,`Break-even through buy ${L.indexOf(got)+1}`),body:tr('이 위에서 팔면 수수료를 빼고도 이익입니다. 펀딩비는 따로입니다.','Selling above this is a profit after trading fees. Funding is not included.')});
  a.push({g:'t',dir:1,p:s.t,name:tr('목표가','Target price'),body:tr('정해 둔 목표 가격입니다.','This is the target price you set.')},{g:'t',dir:-1,p:s.stop,name:tr('손절가','Stop price'),body:tr('정해 둔 손절 가격입니다.','This is the stop price you set.')});
  if(e.liq)a.push({g:'q',dir:-1,p:e.liq/.95,name:tr('청산 주의','Liquidation warning'),body:tr(`플랜대로 샀다면 청산가 ${pr(e.liq)}까지 약 5% 남았습니다.`,`If you bought as planned, liquidation at ${pr(e.liq)} is about 5% away.`)});
  return a;
}});
done();list();setInterval(ticker,2000);
Pick.make({stocks:false,url:'https://fapi.binance.com/fapi/v1/premiumIndex?symbol=',live:c=>c===on&&Date.now()-seen<10000?px:0,done:(a,P)=>{
  const v=x=>Pick.round(a,P*x);
  s.a=a;P=v(1);s.floor=v(.84);s.stop=v(.8);s.t=v(1.3);s.x=v(.73);$('g1').value=raw(P);$('g2').value=raw(v(.84));split(s.rows.length);
  return tr(`${Pick.name(a)} 플랜을 짰습니다. ${pr(P)}에서 ${pr(v(.84))}까지 ${s.rows.length}번에 나눕니다. 폭과 횟수는 아래에서 바꾸세요.`,`Plan made for ${Pick.name(a)}: ${s.rows.length} buys from ${pr(P)} down to ${pr(v(.84))}. Change the range and count below.`)+(a.c==='BTC'?'':tr(' 유지증거금률은 코인마다 다르니 거래소에서 확인해 수수료와 거래소 조건에 넣어주세요.',' Maintenance margin differs by coin, so check your exchange and set it under Fees and exchange terms.'));
}});
const ro=new ResizeObserver(draw);ro.observe($('chart'));
}
