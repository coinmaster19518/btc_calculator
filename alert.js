// 선물/현물 계산기가 함께 쓰는 가격 알림. 페이지가 열려 있는 동안만 동작한다.
// asset(): {n 종목 이름, live 실시간 시세가 있는 종목인지}
// groups: [[id, 이름, 처음 켜짐]], levels(low): [{g 그룹, dir -1 하락 도달 / 1 상승 도달, p 가격, name, body}], ready(): 플랜이 현재가와 비슷한 가격대인지
function makeAlerts({key,asset,groups,levels,ready}){
  const tr=(ko,en)=>document.documentElement.lang==='ko'?ko:en,$=id=>document.getElementById(id),TOPIC='alert-topic',f=v=>v.toLocaleString('en-US',{maximumFractionDigits:v>=1000?0:v>=1?2:6});
  const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const o=get(key,{}),st={on:o.on===true,phone:o.phone===true,g:{},armed:o.armed&&typeof o.armed==='object'?o.armed:{},low:o.low>0?o.low:0,log:Array.isArray(o.log)?o.log.filter(x=>typeof x==='string').slice(0,8):[]};
  groups.forEach(([id,,d])=>st.g[id]=typeof o.g?.[id]==='boolean'?o.g[id]:d);
  let saved='',px=0,topic=get(TOPIC,'');
  if(!/^plan-[a-z0-9]{16}$/.test(topic)){topic='plan-'+[...crypto.getRandomValues(new Uint8Array(16))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');put(TOPIC,topic)}
  const save=()=>{const j=JSON.stringify(st);if(j!==saved){saved=j;put(key,st)}};

  $('alert').innerHTML=`<h2>${tr('가격에 닿으면 알려드립니다','Get an alert when a price is reached')}</h2>
<p>${tr('<b>이 페이지를 켜 둔 동안만 울립니다.</b> 창을 닫거나 컴퓨터가 절전에 들어가면 멈추고, 다시 열면 그 사이에 지나가서 아직 그 너머에 있는 가격을 알려줍니다.','<b>Alerts only work while this page is open.</b> They stop if you close the page or the computer sleeps. When you come back, you are told about prices that were passed in the meantime and are still passed.')}</p>
<div class="checks">${groups.map(([id,t])=>`<label><input type="checkbox" id="ag-${id}"${st.g[id]?' checked':''}>${t}</label>`).join('')}</div>
<div class="acts"><button id="aon" class="go"></button><button id="atest">${tr('시험 알림 보내기','Send test alert')}</button></div>
<p id="ast" role="status"></p>
<div class="checks"><label><input type="checkbox" id="aph"${st.phone?' checked':''}>${tr('휴대폰으로도 받기','Also send to my phone')}</label></div>
<div id="aphone"><ol><li>${tr('휴대폰에 무료 앱 <b>ntfy</b>를 설치합니다. 가입은 필요 없습니다.','Install the free <b>ntfy</b> app on your phone. No account is needed.')}</li><li>${tr('앱에서 +를 누르고 아래 이름을 그대로 넣어 구독합니다.','In the app, tap + and subscribe to this exact name.')}<br><code id="atopic">${topic}</code> <button id="acopy">${tr('이름 복사','Copy name')}</button></li><li>${tr('위의 시험 알림 보내기를 눌러 휴대폰에 오는지 확인합니다.','Press Send test alert above and check that it arrives on your phone.')}</li></ol>
<p class="soft">${tr('알림 문구(차수와 가격)가 외부 서비스인 ntfy.sh를 거쳐 전달됩니다. 이름을 아는 사람은 알림을 볼 수 있으니 공유하지 마세요. 보유 금액은 보내지 않습니다.','Alert text (buy number and prices) is delivered through ntfy.sh, an outside service. Anyone who knows the name can read the alerts, so do not share it. Your balance is not sent.')}</p></div>
<ul id="alog" class="soft"></ul>
<h3>${tr('자동으로 사고팔고 싶다면','If you want orders to run by themselves')}</h3>
<p>${tr('이 사이트는 주문을 대신 넣지 않습니다. 거래소에 지정가 매수와 익절·손절 주문을 미리 걸어 두면 이 페이지나 휴대폰이 꺼져 있어도 거래소가 체결합니다. 차수가 체결될 때마다 손익분기점이 바뀌니 익절 주문의 가격과 수량도 확인하세요.','This site does not place orders for you. Limit buys, take-profit and stop orders placed on your exchange can fill even when this page or your phone is off. Your break-even changes each time a buy fills, so check the price and size of your take-profit order too.')}</p>`;

  function log(t){st.log.unshift(`${new Date().toLocaleString(tr('ko-KR','en-US'),{month:tr('numeric','short'),day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})} ${t}`);st.log.length=Math.min(8,st.log.length);save();$('alog').replaceChildren(...st.log.map(x=>{const l=document.createElement('li');l.textContent=x;return l}))}
  async function send(title,body){
    log(title);
    let pc=false;
    // 안드로이드 크롬은 이 방식의 알림을 막아 오류를 낸다
    try{if(window.Notification&&Notification.permission==='granted'){new Notification(title,{body});pc=true}}catch(e){}
    if(!st.phone)return{pc};
    try{const r=await fetch('https://ntfy.sh/',{method:'POST',body:JSON.stringify({topic,title,message:body,priority:4})});if(!r.ok)throw 0;return{pc,phone:true}}
    catch(e){log(tr(`휴대폰 전송 실패: ${title}`,`Could not send to phone: ${title}`));return{pc,phone:false}}
  }
  const active=()=>levels(st.low||px).filter(l=>st.g[l.g]&&l.p>0);
  function status(){
    $('aon').textContent=st.on?tr('알림 끄기','Turn alerts off'):tr('알림 켜기','Turn alerts on');$('aon').setAttribute('aria-pressed',st.on);$('aphone').hidden=!st.phone;
    let m=tr('알림이 꺼져 있습니다.','Alerts are off.');
    if(st.on){
      if(!asset().live)m=tr('이 종목은 실시간 시세가 없어 알림이 울리지 않습니다. 증권사나 거래소 앱의 가격 알림을 쓰세요.','Alerts cannot work here because there is no live price for this. Use the price alerts in your broker or exchange app.');
      else if(!px)m=tr('알림을 켰지만 아직 실시간 시세를 받지 못했습니다. 시세가 연결되면 시작합니다.','Alerts are on, but there is no live price yet. They start once prices connect.');
      else if(!ready())m=tr('플랜 가격대가 현재가와 많이 달라 알림을 쉬고 있습니다.','Alerts are paused because your plan prices are far from the current price.');
      else{
        const L=active().filter(l=>(px-l.p)*l.dir<0),dn=L.filter(l=>l.dir<0).sort((a,b)=>b.p-a.p)[0],up=L.filter(l=>l.dir>0).sort((a,b)=>a.p-b.p)[0];
        m=L.length?tr(`가격 ${L.length}개를 지켜보고 있습니다.${dn?` 내려가면 ${f(dn.p)} (${dn.name})`:''}${dn&&up?',':''}${up?` 올라가면 ${f(up.p)} (${up.name})`:''}${dn||up?'에서 울립니다.':''}`,`Price levels being watched: ${L.length}.${dn?` Next below: ${f(dn.p)} (${dn.name}).`:''}${up?` Next above: ${f(up.p)} (${up.name}).`:''}`):tr('지켜볼 가격이 없습니다. 알림 종류와 플랜을 확인하세요.','There are no prices to watch. Check the alert types and your plan.');
      }
      const p=window.Notification?Notification.permission:'';
      if(p!=='granted')m+=st.phone?tr(' 이 브라우저의 알림은 막혀 있어 휴대폰으로만 보냅니다.',' Notifications are blocked in this browser, so alerts go to your phone only.'):tr(' 이 브라우저에서 알림이 허용되지 않아 화면 아래 기록에만 남습니다. 브라우저 설정에서 알림을 허용하거나 휴대폰 알림을 쓰세요.',' Notifications are not allowed in this browser, so alerts only appear in the log below. Allow them in your browser settings or use phone alerts.');
    }
    if($('ast').textContent!==m)$('ast').textContent=m;
  }
  // 닿지 않은 쪽에 있던 가격만 대기시키고, 한 번 울린 가격은 0.5% 넘게 되돌아가야 다시 대기한다
  function check(p){
    if(p>0)px=p;
    if(st.on&&px&&ready()){
      st.low=Math.min(st.low||px,px);
      const next={},fire=[];
      active().forEach(l=>{
        const k=l.g+l.dir+l.p,hit=(px-l.p)*l.dir>=0,was=st.armed[k];
        if(hit&&was)fire.push(l);
        next[k]=!hit&&(was!==false||(l.p-px)*l.dir>l.p*.005);
      });
      st.armed=next;save();
      fire.forEach(l=>send(tr(`${asset().n} ${l.name} ${f(l.p)} 도달`,`${asset().n}: ${l.name} ${f(l.p)} reached`),`${tr('현재가','Current price')} ${f(px)}. ${l.body}`));
    }
    status();
  }
  $('aon').onclick=async()=>{
    st.on=!st.on;st.armed={};st.low=0;save();
    if(st.on&&window.Notification&&Notification.permission==='default')try{await Notification.requestPermission()}catch(e){}
    check();
  };
  $('atest').onclick=async()=>{
    if(window.Notification&&Notification.permission==='default')try{await Notification.requestPermission()}catch(e){}
    const b=$('atest');b.disabled=true;const r=await send(tr('시험 알림','Test alert'),tr('이 알림이 보이면 준비가 끝났습니다.','If you can see this, alerts are ready.'));b.disabled=false;
    b.textContent=r.phone===false?tr('휴대폰 전송 실패','Could not send to phone'):r.pc||r.phone?tr('보냈습니다','Sent'):tr('기록에만 남겼습니다','Added to log only');setTimeout(()=>b.textContent=tr('시험 알림 보내기','Send test alert'),2500);status();
  };
  groups.forEach(([id])=>$('ag-'+id).onchange=e=>{st.g[id]=e.target.checked;save();check()});
  $('aph').onchange=e=>{st.phone=e.target.checked;save();status()};
  $('acopy').onclick=async()=>{const b=$('acopy');try{await navigator.clipboard.writeText(topic);b.textContent=tr('복사했습니다','Copied')}catch(e){b.textContent=tr('길게 눌러 복사하세요','Press and hold to copy')}setTimeout(()=>b.textContent=tr('이름 복사','Copy name'),1800)};
  $('alog').replaceChildren(...st.log.map(x=>{const l=document.createElement('li');l.textContent=x;return l}));
  // 종목이 바뀌면 이전 종목의 시세와 대기 상태를 버린다
  check.reset=()=>{px=0;st.low=0;st.armed={};save();status()};
  status();
  return check;
}
