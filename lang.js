// 영어가 기본이고 한국어 페이지는 이름 끝에 -ko가 붙는다. 한국어를 고른 사람은 다음에 영어 주소로 들어와도 한국어로 보낸다.
// http로 들어오면 보안 주소로 보낸다.
if(location.protocol==='http:'&&/(^|\.)btccalculator\.co\.kr$/.test(location.hostname))location.replace('https:'+location.href.slice(5));
else try{
  if(document.documentElement.lang==='en'&&localStorage.getItem('lang')==='ko')location.replace((location.pathname.split('/').pop().replace(/\.html$/,'')||'index')+'-ko.html'+location.search+location.hash);
}catch(e){}
document.addEventListener('click',e=>{const a=e.target.closest('[data-lang]');if(a)try{localStorage.setItem('lang',a.dataset.lang)}catch(x){}});
