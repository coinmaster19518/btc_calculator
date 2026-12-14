// 세 계산기가 함께 쓰는 플랜 공유 링크. 플랜은 주소의 # 뒤에 담기므로 사이트 서버로 전송되지 않는다.
// 통계 코드보다 먼저 실행되어 # 뒤를 지우므로 통계에도 남지 않는다. 그래서 계산기 스크립트보다 앞에 둔다.
const SHARE_MARK='#s=';

// 링크에 담긴 플랜을 꺼낸다. 형식이 맞지 않거나 값이 이상하면 null
function sharedPlan(mine,ok){
  if(!location.hash.startsWith(SHARE_MARK))return null;
  const code=location.hash.slice(SHARE_MARK.length);
  history.replaceState(null,'',location.pathname+location.search);
  try{
    if(code.length>4000)return null;
    const bytes=Uint8Array.from(atob(code.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),o=JSON.parse(new TextDecoder().decode(bytes)),p={};
    Object.keys(mine).forEach(k=>{if(k in o)p[k]=o[k]});
    const good=v=>Number.isFinite(v)&&v>=0&&v<=1e12;
    if(!ok(p)||!Object.keys(p).every(k=>k==='k'?Math.abs(p[k])<=2:typeof p[k]!=='number'||good(p[k]))||!p.rows.every(r=>r.every(good)))return null;
    if(p.fee>20||p.m>50||p.tax>20)return null;
    if(typeof p.n==='string')p.n=p.n.slice(0,30);
    return p;
  }catch(e){return null}
}

// 공유 버튼을 붙이고, 공유받은 플랜이면 안내를 보여준다. saved: 이 브라우저에 원래 플랜이 있었는지
function setupShare({state,received,saved,restore}){
  const tr=(ko,en)=>document.documentElement.lang==='ko'?ko:en,copy=document.getElementById('copy');
  const name=tr('플랜 링크 공유','Share plan link'),b=document.createElement('button');
  b.id='share';b.className='go';b.textContent=name;copy.after(b);
  const note=document.createElement('p');note.className='soft';note.style.marginTop='10px';
  note.textContent=tr('공유 링크를 열면 같은 플랜이 보입니다. 보유 금액과 매수가도 링크에 들어 있으니 알리기 싫으면 숫자를 바꾼 뒤 공유하세요.','Anyone who opens the link sees this plan, including your balance and buy prices. Change the numbers first if you want to keep them private.');
  b.parentElement.after(note);
  const link=()=>{
    const bytes=new TextEncoder().encode(JSON.stringify(state(),(k,v)=>typeof v==='number'?+v.toPrecision(9):v));
    return location.origin+location.pathname+'?utm_source=plan_share'+SHARE_MARK+btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  };
  const say=t=>{b.textContent=t;setTimeout(()=>b.textContent=name,2200)};
  b.onclick=async()=>{
    const url=link();
    // 휴대폰에서는 카카오톡 등을 고르는 공유 창을 띄운다
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:document.title,url});return}catch(e){if(e.name==='AbortError')return}}
    try{await navigator.clipboard.writeText(url);say(tr('링크를 복사했습니다','Link copied'))}catch(e){say(tr('복사가 막혀 있습니다','Copying is blocked'))}
  };
  // 이미 열린 페이지의 주소창에 공유 링크를 붙여 넣은 경우
  addEventListener('hashchange',()=>{if(location.hash.startsWith(SHARE_MARK))location.reload()});
  if(!received)return;
  const box=document.createElement('div');box.id='gift';
  const t=document.createElement('p');t.textContent=tr('공유받은 플랜입니다.','This plan was shared with you.')+(saved?tr(' 숫자를 고치면 이 플랜이 내 플랜 대신 저장됩니다.',' If you edit it, it replaces your own saved plan.'):tr(' 숫자를 바꿔 내 플랜으로 만들어 보세요.',' Change the numbers to make it your own.'));
  box.append(t);
  if(saved){const r=document.createElement('button');r.textContent=tr('내 플랜으로 돌아가기','Back to my plan');r.onclick=()=>{box.remove();restore()};box.append(r)}
  document.getElementById('say').before(box);
}
