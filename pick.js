// 선물/현물 계산기가 함께 쓰는 종목 입력창.
// 종목 a: {n 이름, c 바이낸스 코인 기호(실시간 시세용, 없으면 ''), u 주식 통화 'KRW'|'USD'(코인이면 ''), p 직접 넣은 가격}
const Pick=(()=>{
  const tr=(ko,en)=>document.documentElement.lang==='ko'?ko:en,$=id=>document.getElementById(id);
  const COINS=[['BTC','비트코인','Bitcoin'],['ETH','이더리움','Ethereum'],['XRP','리플','XRP'],['SOL','솔라나','Solana'],['BNB','비앤비','BNB'],['DOGE','도지코인','Dogecoin'],['ADA','에이다','Cardano'],['TRX','트론','TRON'],['LINK','체인링크','Chainlink'],['AVAX','아발란체','Avalanche'],['SUI','수이','Sui'],['BCH','비트코인캐시','Bitcoin Cash'],['LTC','라이트코인','Litecoin'],['DOT','폴카닷','Polkadot']];
  // 주식 검색 목록. 한 종목이 "코드|한국어 이름|영어 이름|다른 이름" 순서. 종목을 더하려면 쉼표로 이어서 적는다
  const KRW=`005930|삼성전자|Samsung Electronics,005935|삼성전자우|Samsung Electronics Pref,000660|SK하이닉스|SK hynix|하이닉스,005380|현대차|Hyundai Motor|현대자동차,000270|기아|Kia,035420|NAVER|NAVER|네이버,035720|카카오|Kakao,373220|LG에너지솔루션|LG Energy Solution|엘지에너지솔루션,207940|삼성바이오로직스|Samsung Biologics,006400|삼성SDI|Samsung SDI,009150|삼성전기|Samsung Electro-Mechanics,028260|삼성물산|Samsung C&T,032830|삼성생명|Samsung Life,000810|삼성화재|Samsung Fire & Marine,068270|셀트리온|Celltrion,105560|KB금융|KB Financial,055550|신한지주|Shinhan Financial,086790|하나금융지주|Hana Financial,316140|우리금융지주|Woori Financial,138040|메리츠금융지주|Meritz Financial,024110|기업은행|Industrial Bank of Korea,323410|카카오뱅크|KakaoBank,377300|카카오페이|KakaoPay,005490|POSCO홀딩스|POSCO Holdings|포스코홀딩스,003670|포스코퓨처엠|POSCO Future M,051910|LG화학|LG Chem|엘지화학,066570|LG전자|LG Electronics|엘지전자,003550|LG|LG Corp|엘지,012330|현대모비스|Hyundai Mobis,064350|현대로템|Hyundai Rotem,329180|HD현대중공업|HD Hyundai Heavy Industries|현대중공업,009540|HD한국조선해양|HD Korea Shipbuilding|한국조선해양,267260|HD현대일렉트릭|HD Hyundai Electric|현대일렉트릭,012450|한화에어로스페이스|Hanwha Aerospace,042660|한화오션|Hanwha Ocean,034020|두산에너빌리티|Doosan Enerbility,015760|한국전력|KEPCO|한전,010120|LS ELECTRIC|LS ELECTRIC|LS일렉트릭,079550|LIG디펜스앤에어로스페이스|LIG Defense & Aerospace|LIG넥스원,034730|SK|SK Inc,402340|SK스퀘어|SK Square,096770|SK이노베이션|SK Innovation,017670|SK텔레콤|SK Telecom,030200|KT|KT,033780|KT&G|KT&G,010130|고려아연|Korea Zinc,010950|S-Oil|S-Oil|에쓰오일,011200|HMM|HMM,003490|대한항공|Korean Air,090430|아모레퍼시픽|Amorepacific,003230|삼양식품|Samyang Foods,271560|오리온|Orion,259960|크래프톤|KRAFTON,036570|NC|NC|엔씨소프트,263750|펄어비스|Pearl Abyss,352820|하이브|HYBE,086520|에코프로|EcoPro,247540|에코프로비엠|EcoPro BM,196170|알테오젠|Alteogen,028300|HLB|HLB|에이치엘비,042700|한미반도체|Hanmi Semiconductor,058470|리노공업|LEENO Industrial,069500|KODEX 200|KODEX 200|코덱스200,122630|KODEX 레버리지|KODEX Leverage|코덱스레버리지,252670|KODEX 200선물인버스2X|KODEX 200 Futures Inverse 2X|곱버스,360750|TIGER 미국S&P500|TIGER US S&P500|타이거미국S&P500,133690|TIGER 미국나스닥100|TIGER US Nasdaq 100|타이거미국나스닥100`;
  const USD=`AAPL|애플|Apple,MSFT|마이크로소프트|Microsoft,NVDA|엔비디아|NVIDIA,GOOGL|알파벳|Alphabet|구글|Google,AMZN|아마존|Amazon,META|메타|Meta|페이스북,TSLA|테슬라|Tesla,AVGO|브로드컴|Broadcom,BRK.B|버크셔 해서웨이|Berkshire Hathaway,JPM|JP모건|JPMorgan Chase|제이피모간,LLY|일라이 릴리|Eli Lilly,V|비자|Visa,MA|마스터카드|Mastercard,UNH|유나이티드헬스|UnitedHealth,XOM|엑슨모빌|ExxonMobil,COST|코스트코|Costco,WMT|월마트|Walmart,NFLX|넷플릭스|Netflix,AMD|AMD|AMD,INTC|인텔|Intel,MU|마이크론|Micron,QCOM|퀄컴|Qualcomm,ARM|ARM 홀딩스|Arm Holdings|암홀딩스,TSM|TSMC|TSMC,ASML|ASML|ASML,SMCI|슈퍼마이크로컴퓨터|Super Micro Computer,ORCL|오라클|Oracle,CRM|세일즈포스|Salesforce,ADBE|어도비|Adobe,IBM|IBM|IBM,CSCO|시스코|Cisco,PLTR|팔란티어|Palantir,COIN|코인베이스|Coinbase,MSTR|스트래티지|Strategy|마이크로스트래티지|MicroStrategy,HOOD|로빈후드|Robinhood,CRCL|써클|Circle,SOFI|소파이|SoFi,IONQ|아이온큐|IonQ,RKLB|로켓랩|Rocket Lab,RIVN|리비안|Rivian,UBER|우버|Uber,ABNB|에어비앤비|Airbnb,SHOP|쇼피파이|Shopify,PYPL|페이팔|PayPal,DIS|디즈니|Disney,NKE|나이키|Nike,KO|코카콜라|Coca-Cola,PEP|펩시코|PepsiCo,MCD|맥도날드|McDonald's,SBUX|스타벅스|Starbucks,BA|보잉|Boeing,GE|GE 에어로스페이스|GE Aerospace,F|포드|Ford,GM|제너럴모터스|General Motors,JNJ|존슨앤드존슨|Johnson & Johnson,PFE|화이자|Pfizer,MRNA|모더나|Moderna,NVO|노보노디스크|Novo Nordisk,BABA|알리바바|Alibaba,PDD|핀둬둬|PDD Holdings,SPY|SPDR S&P 500 ETF|SPDR S&P 500 ETF,VOO|뱅가드 S&P 500 ETF|Vanguard S&P 500 ETF,IVV|아이셰어즈 S&P 500 ETF|iShares Core S&P 500 ETF,VTI|뱅가드 미국 전체 주식 ETF|Vanguard Total Stock Market ETF,QQQ|인베스코 QQQ|Invesco QQQ|나스닥100,QQQM|인베스코 나스닥100 ETF|Invesco NASDAQ 100 ETF,TQQQ|나스닥100 3배 ETF|ProShares UltraPro QQQ,SQQQ|나스닥100 인버스 3배 ETF|ProShares UltraPro Short QQQ,SOXL|반도체 3배 ETF|Direxion Semiconductor Bull 3X,SOXX|반도체 ETF|iShares Semiconductor ETF,SCHD|슈왑 미국 배당 ETF|Schwab US Dividend Equity ETF|슈드,TLT|미국 장기국채 ETF|iShares 20+ Year Treasury Bond ETF,GLD|금 ETF|SPDR Gold Shares,SLV|은 ETF|iShares Silver Trust,IBIT|비트코인 현물 ETF|iShares Bitcoin Trust,DIA|다우존스 ETF|SPDR Dow Jones ETF,IWM|러셀 2000 ETF|iShares Russell 2000 ETF`;
  const key=v=>v.toLowerCase().replace(/[\s.'()-]/g,''),split=(t,u)=>t.split(',').map(l=>({u,w:l.split('|')}));
  const ALL=[...COINS.map(w=>({u:'',w})),...split(KRW,'KRW'),...split(USD,'USD')].map(x=>({...x,k:x.w.map(key).flatMap(k=>k.includes('&')?[k,k.replace(/&/g,'')]:[k])}));
  const label=x=>tr(x.w[1],x.w[2]),exact=(v,u)=>{const z=key(v);return z?ALL.find(x=>(u===undefined||x.u===u)&&x.k.includes(z)):undefined},find=v=>exact(v,'')?.w;
  // 이름 전체가 같은 것, 앞부분이 같은 것, 중간에 들어 있는 것 순서로 8개까지
  const search=v=>{const z=key(v);return!z?[]:ALL.map((x,i)=>({x,i,r:x.k.includes(z)?0:x.k.some(k=>k.startsWith(z))?1:x.k.some(k=>k.includes(z))?2:9})).filter(o=>o.r<9).sort((a,b)=>a.r-b.r||a.i-b.i).slice(0,8).map(o=>o.x)};
  const BTC={n:'',c:'BTC',u:'',p:0};
  const of=a=>a&&typeof a==='object'&&typeof a.n==='string'&&/^[A-Z0-9]{0,12}$/.test(a.c)&&['','KRW','USD'].includes(a.u)&&Number.isFinite(a.p)&&(a.c||a.p>0)?{n:a.n.slice(0,40),c:a.u?'':a.c,u:a.u,p:a.p}:BTC;
  const name=a=>{const x=a.u?exact(a.n,a.u):a.c&&ALL.find(x=>!x.u&&x.w[0]===a.c);return x?label(x):a.n||a.c};
  // 원화는 국내 주식 호가 단위, 달러는 센트로 맞춘다
  const round=(a,v)=>{if(a.u==='USD')return Math.round(v*100)/100;if(a.u!=='KRW')return+v.toPrecision(5);const t=v<2000?1:v<5000?5:v<20000?10:v<50000?50:v<200000?100:v<500000?500:1000;return Math.round(v/t)*t};
  const num=v=>{const x=parseFloat(String(v).replace(/,/g,''));return isFinite(x)&&x>0?x:0};
  async function quote(url,c){
    const k=new AbortController(),g=setTimeout(()=>k.abort(),8000);
    try{const r=await fetch(url+c+'USDT',{signal:k.signal});if(!r.ok)return{bad:r.status===400};const d=await r.json();return{p:+(d.price||d.markPrice)||0}}catch(e){return{}}finally{clearTimeout(g)}
  }
  // stocks: 이 페이지에서 주식 플랜을 짤 수 있는지, live(c): 이미 받고 있는 시세, done(a, 가격): 플랜을 만들고 알릴 문구를 돌려준다
  function make({stocks,url,live,done}){
    $('pick').innerHTML=`<div class="pkw"><label for="pkn">${tr('종목 검색','Search stock or coin')}<input id="pkn" maxlength="40" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="pkl" placeholder="${tr('예: 삼성전자, 이더리움','Apple, Ethereum')}"></label><ul id="pkl" role="listbox" aria-label="${tr('검색 결과','Search results')}" hidden></ul></div>
<label for="pkp">${tr('현재 가격','Current price')}<input id="pkp" inputmode="decimal" autocomplete="off"></label>
<label for="pku">${tr('종류','Type')}<select id="pku"><option value="KRW">${tr('주식 (원)','Stock (KRW)')}</option><option value="USD">${tr('주식 (달러)','Stock (USD)')}</option><option value="">${tr('코인 (USDT)','Coin (USDT)')}</option></select></label>
<button id="pkb">${tr('플랜 짜기','Make plan')}</button><p id="pkm" role="status"></p>`;
    const say=m=>$('pkm').textContent=m;
    let kind=tr('KRW','USD'),own=false;
    const hint=()=>{
      const u=$('pku').value;
      $('pkp').placeholder=u?tr(u==='KRW'?'예: 70,000':'예: 250',u==='KRW'?'70,000':'250'):tr('비우면 실시간 가격','Blank for live price');
      say(u&&!stocks&&$('pkn').value.trim()?tr('주식은 현물·주식 계산기로 옮겨서 플랜을 짭니다.','Stock plans open in the spot and stocks calculator.'):'');
    };
    // 아는 이름이면 종류를 맞춰 주고, 직접 고른 종류는 건드리지 않는다
    const box=$('pkn'),ul=$('pkl');let shown=[],at=-1;
    const mark=i=>{at=i;[...ul.children].forEach((l,j)=>{l.setAttribute('aria-selected',j===i);if(j===i)l.scrollIntoView({block:'nearest'})});if(i<0)box.removeAttribute('aria-activedescendant');else box.setAttribute('aria-activedescendant','pkl'+i)};
    const close=()=>{ul.hidden=true;box.setAttribute('aria-expanded',false);mark(-1)};
    const open=()=>{
      shown=search(box.value);
      ul.innerHTML=shown.map((x,i)=>`<li id="pkl${i}" role="option" data-p="${i}"><b>${label(x).replace(/&/g,'&amp;')}</b><span>${x.w[0]}, ${x.u==='KRW'?tr('한국 주식','Korean stock'):x.u?tr('미국 주식','US stock'):tr('코인','coin')}</span></li>`).join('');
      ul.hidden=!shown.length;box.setAttribute('aria-expanded',!ul.hidden);mark(-1);
    };
    const take=i=>{const x=shown[i];if(!x)return;box.value=label(x);$('pku').value=x.u;own=false;kind=x.u||kind;$('pkp').value='';close();hint();(x.u?$('pkp'):$('pkb')).focus()};
    box.oninput=()=>{const x=exact(box.value);if(!own)$('pku').value=x?x.u:kind;hint();open()};
    box.onfocus=()=>{box.select();if(!exact(box.value))open()};
    box.onblur=close;
    box.onkeydown=e=>{
      if(e.isComposing)return;
      const c=shown.length;
      if((e.key==='ArrowDown'||e.key==='ArrowUp')&&c){e.preventDefault();if(ul.hidden)open();mark(e.key==='ArrowDown'?(at+1)%c:at<1?c-1:at-1)}
      else if(e.key==='Enter'&&!ul.hidden&&at>=0){e.preventDefault();take(at)}
      else if(e.key==='Escape')close();
    };
    ul.onmousedown=e=>e.preventDefault();
    ul.onclick=e=>{const l=e.target.closest('li');if(l)take(+l.dataset.p)};
    $('pku').onchange=()=>{own=true;kind=$('pku').value||kind;hint()};
    $('pku').value=kind;hint();
    let busy=false;
    $('pick').onsubmit=async e=>{
      e.preventDefault();close();if(busy)return;
      const v=$('pkn').value.trim(),u=$('pku').value;let p=num($('pkp').value),c='';
      if(!v){say(tr('종목 이름을 넣어주세요.','Enter a name.'));$('pkn').focus();return}
      if(!u){
        const k=find(v);c=k?k[0]:/^[a-z0-9]{2,12}$/i.test(v)?v.toUpperCase():'';
        if(c&&!(p&&k)){
          let q={p:live(c)};
          if(!q.p){busy=true;say(tr('가격을 불러오는 중입니다.','Getting the price.'));q=await quote(url,c);busy=false}
          if(!q.p&&!k)c='';
          p=p||q.p||0;
        }
        if(!p){say(tr('가격을 불러오지 못했습니다. 현재 가격을 넣어주세요.','Could not get a price. Enter the current price.'));$('pkp').focus();return}
      }else if(!p){say(tr('현재 가격을 넣어주세요.','Enter the current price.'));$('pkp').focus();return}
      const a={n:v,c,u,p};
      if(u&&!stocks){
        // 주소에 넣으면 방문 통계로 전송될 수 있어 브라우저 저장 공간으로 넘긴다
        try{sessionStorage.setItem('pick',JSON.stringify(a))}catch(x){say(tr('현물·주식 계산기에서 다시 넣어주세요.','Please enter this in the spot and stocks calculator.'));return}
        location.href=tr('spot-ko.html','spot.html');return;
      }
      $('pkp').value='';own=false;kind=u||kind;say(done(a,p));
    };
    if(stocks){
      let a=null;try{a=JSON.parse(sessionStorage.getItem('pick'));sessionStorage.removeItem('pick')}catch(x){}
      if(a&&a.u){a=of(a);if(a.u){$('pkn').value=a.n;$('pku').value=kind=a.u;hint();say(done(a,a.p))}}
    }
  }
  return{of,name,round,make};
})();
