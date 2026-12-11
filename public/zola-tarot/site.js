
document.documentElement.classList.add('enhanced');
const $=s=>document.querySelector(s), menu=$('details.all'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const page = $('main article.page');
function route(){
  const id=location.hash.slice(1);
  const target=id && document.getElementById(id);
  const reading=target && target.matches('section.reading') ? target : null;
  menu.open=false;
  document.querySelectorAll('.turn,.pressed').forEach(el=>el.classList.remove('turn','pressed'));
  page.classList.toggle('show-result',!!reading);
  page.querySelectorAll('.reading').forEach(el=>el.classList.toggle('revealed',el===reading));
  if (page.id==='home' && ['draw','trial','explore','cat-story','about','top','consult'].includes(id)){
    const legacy=new URL(location.href);
    legacy.pathname='/';
    legacy.searchParams.set('member','1');
    location.replace(legacy.href);
    return;
  }
  if (!reading && !page.matches('.question')) return;
  requestAnimationFrame(()=>{
    window.scrollTo({top:0,behavior:'instant'});
    if (reading) reading.querySelector('.readingText .eyebrow').focus({preventScroll:true});
    else page.focus({preventScroll:true});
  });
}
addEventListener('hashchange',route);
addEventListener('pageshow',ev=>{if(ev.persisted)route()});
route();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
let flipTimer=null;
document.addEventListener('click',e=>{
 let a=e.target.closest('a'),copy=e.target.closest('.copy');
 if(!menu.contains(e.target)||a)menu.open=false;
 if(a&&a.href===location.href&&!a.target&&!a.hash){window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})}
 if(a&&a.classList.contains('choice')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!reduce.matches){
 e.preventDefault(); if(flipTimer)return;
 const current=location.hash;a.classList.add('pressed');
 flipTimer=setTimeout(()=>{
 if(location.hash!==current){a.classList.remove('pressed');flipTimer=null;return}
 a.classList.add('turn');a.classList.remove('pressed');
 flipTimer=setTimeout(()=>{flipTimer=null;if(location.hash===current)location.hash=a.hash;a.classList.remove('turn')},560)},130)}
 if(copy){const q=copy.previousElementSibling;const s=q.textContent.replace(/^「|」$/g,'');const initial=copy.closest('.msg')?'複製預約訊息':'複製這句話';
 const fallback=()=>{const range=document.createRange();range.selectNodeContents(q);getSelection().removeAllRanges();getSelection().addRange(range);copy.innerText='已選取，請長按複製'};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(()=>{copy.innerText='已複製'}).catch(fallback)}else fallback();
 setTimeout(()=>copy.innerText=initial,3200);}
});
(()=>{
 let hold=null;
 const cancel=()=>{if(hold){hold.el.classList.remove('pressed');hold=null}};
 document.querySelectorAll('.choice').forEach(el=>{
  el.addEventListener('pointerdown',ev=>{
   if(!ev.isPrimary||ev.button!==0||flipTimer||reduce.matches)return;
   cancel();hold={el,x:ev.clientX,y:ev.clientY,id:ev.pointerId};
   el.classList.add('pressed');
  });
  el.addEventListener('pointerleave',ev=>{if(hold&&hold.id===ev.pointerId&&ev.pointerType==='mouse')cancel()});
 });
 document.addEventListener('pointermove',ev=>{
  if(hold&&hold.id===ev.pointerId&&Math.hypot(ev.clientX-hold.x,ev.clientY-hold.y)>12)cancel()
 },{passive:true});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,e=>{if(hold&&hold.id===e.pointerId)cancel()});
 window.addEventListener('blur',cancel);
 if(!$('#storyDialog'))return;
 const dlg=$('#storyDialog'),close=$('.story-close'),sheet=$('#story-picture'),save=$('.save-story'),share=$('.native-share'),hint=$('#story-hint');
 let file=null, pending=0;
 const initial='可長按圖片儲存到相簿，再到 IG 限時動態選取這張圖。';
 function showStory(section){
  const original=section.querySelector('img');
  const name='Zolacoco-'+section.dataset.card+'.jpg';
  const source=original.src;
  sheet.src=source;sheet.alt=original.alt;
  $('#story-title').textContent=section.dataset.card+' · IG 限動圖';
  hint.textContent=initial;share.hidden=true;file=null;
  save.href=source;save.download=name;
  const version=++pending;
  if(navigator.canShare && navigator.share && window.File){
    fetch(source).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>{
      if (version!==pending || !blob.type.startsWith('image/')) return;
      file=new File([blob],name,{type:blob.type});
      share.hidden=!navigator.canShare({files:[file]});
    }).catch(()=>{ /* Download and long press still work. */ });
  }
  if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
  dlg.scrollTop=0;
 }
 document.querySelectorAll('.story-link').forEach(section=>{
  section.querySelector('.story-open').addEventListener('click',()=>showStory(section));
  section.querySelector('img').addEventListener('click',()=>showStory(section));
 });
 function hide(){if(dlg.open&&dlg.close)dlg.close();else dlg.removeAttribute('open')}
 close.addEventListener('click',hide);
 dlg.addEventListener('click',ev=>{if(ev.target===dlg){
  const b=dlg.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)hide()
 }});
 window.addEventListener('hashchange',()=>{cancel();hide()});
 share.addEventListener('click',async()=>{
  if(!file||!navigator.share)return;
  try{await navigator.share({files:[file]})}
  catch(e){if(e.name!=='AbortError')hint.textContent='這裡無法開啟分享選單，請長按圖片儲存或下載 JPG。'}
 });
})();
