// 방문 통계(Google 애널리틱스)와 쿠키 동의. 유럽 시간대이거나 지역을 알 수 없으면, 허용하기 전까지 구글 코드를 불러오지 않는다.
{
const ID='G-N0FPC0QQRN',KEY='stats-consent',tr=(ko,en)=>document.documentElement.lang==='ko'?ko:en;
let zone='';try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
const ask=!zone||/^(Europe|Arctic|Etc)\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe|Jan_Mayen)$|^Asia\/(Nicosia|Famagusta)$|^Africa\/Ceuta$|^America\/(Martinique|Guadeloupe|Cayenne|Marigot|St_Barthelemy)$|^Indian\/(Reunion|Mayotte)$|^(UTC|GMT|WET|CET|MET|EET|GB|Eire|Iceland|Poland|Portugal)$/.test(zone);
let choice=null,loaded=false;try{choice=localStorage.getItem(KEY)}catch(e){}
const allowed=()=>choice==='yes'||(choice!=='no'&&!ask);

function start(){
  if(location.protocol!=='https:')return;
  window['ga-disable-'+ID]=false;
  if(loaded)return;loaded=true;
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
  gtag('js',new Date());gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(s);
}
function stop(){
  window['ga-disable-'+ID]=true;
  const h=location.hostname;
  document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(c=>/^_ga/.test(c)).forEach(c=>['','; domain='+h,'; domain=.'+h,'; domain=.'+h.replace(/^www\./,'')].forEach(d=>document.cookie=c+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+d));
}
function close(){const b=document.getElementById('ck');if(b)b.remove();document.body.style.paddingBottom=''}
function pick(v){choice=v;try{localStorage.setItem(KEY,v)}catch(e){}v==='yes'?start():stop();close();open.focus({preventScroll:true})}
function show(reopened){
  close();
  const b=document.createElement('section');b.id='ck';b.setAttribute('aria-label',tr('쿠키 선택','Cookie choice'));b.tabIndex=-1;
  b.innerHTML=`<p>${tr('방문자 수와 많이 본 페이지를 알기 위해 Google 애널리틱스 쿠키를 써도 될까요? 광고에는 쓰지 않고, 계산기에 입력한 값은 보내지 않습니다.','May we use Google Analytics cookies to count visits and see which pages are read? They are not used for ads, and what you type into the calculators is never sent.')} <a href="${tr('privacy-ko.html','privacy.html')}">${tr('개인정보처리방침','Privacy policy')}</a>${reopened?`<br><b>${allowed()?tr('지금은 허용된 상태입니다.','Currently allowed.'):tr('지금은 거부된 상태입니다.','Currently declined.')}</b>`:''}</p><div><button data-v="no">${tr('거부','Decline')}</button><button data-v="yes">${tr('허용','Accept')}</button></div>`;
  b.onclick=e=>{if(e.target.dataset.v)pick(e.target.dataset.v)};
  document.body.append(b);document.body.style.paddingBottom=b.offsetHeight+'px';if(reopened)b.focus();
}

const css=document.createElement('style');
css.textContent='#ck{position:fixed;inset:auto 0 0;z-index:9;display:flex;flex-wrap:wrap;gap:12px 28px;align-items:center;justify-content:center;background:var(--bg);color:var(--ink);border-top:3px solid var(--teal);padding:16px max(16px,4vw)}#ck:focus{outline:none}#ck p{flex:1 1 300px;max-width:68ch;margin:0;font-size:15px;line-height:1.55}#ck a{color:var(--teal)}#ck div{display:flex;gap:10px;flex:0 1 auto}#ck button{font:inherit;font-weight:600;min-width:112px;min-height:44px;padding:8px 18px;border:0;border-radius:4px;background:var(--teal);color:var(--on);cursor:pointer}'
 +'.ck-open{all:unset;cursor:pointer;font-size:14px;color:#fff;padding:8px 0}.ck-open:hover{text-decoration:underline}.ck-open:focus-visible{outline:3px solid #ffb3a1;outline-offset:2px}';
document.head.append(css);
const open=document.createElement('button');open.type='button';open.className='ck-open';open.textContent=tr('쿠키 설정','Cookie settings');open.onclick=()=>show(true);
document.querySelector('footer a[href^="privacy"]').after(' ',open);

if(allowed())start();else if(choice===null)show(false);
}
