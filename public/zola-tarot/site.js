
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

;(() => {
  const get = (name, scope='localStorage') => {try {return window[scope].getItem(name)} catch {return null}};
  const set = (name, value, scope='localStorage') => {try {window[scope].setItem(name,value);return true} catch {return false}};
  const tierButtons = document.querySelectorAll('.textsize button');
  const sizes = ['small','medium','large'];
  function setSize(index) {
    document.documentElement.style.fontSize=['94%','100%','116%'][index];
    tierButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index?'true':'false'));
  }
  const index = sizes.indexOf(get('zolacoco-font-tier'));
  setSize(index<0?1:index);
  tierButtons.forEach((b,i)=>b.addEventListener('click',()=>{
    setSize(i);
    set('zolacoco-font-tier',sizes[i]);
  }));
  // Only coarse categories are counted. No query strings, card choices, URLs or account data.
  const ctrl = $('#tracking-choice');
  const status=document.createElement('p');
  status.setAttribute('role','status');
  ctrl.after(status);
  const dnt = navigator.doNotTrack==='1'||navigator.globalPrivacyControl;
  let enabled = !dnt && get('zola-no-stats')!=='yes';
  function control() {
    ctrl.textContent=dnt?'已依瀏覽器偏好關閉統計':enabled?'關閉使用統計':'開啟使用統計';
    ctrl.disabled=!!dnt;
    status.textContent='';
  }
  ctrl.addEventListener('click',()=>{
    enabled=!enabled;
    const saved=set('zola-no-stats',enabled?'no':'yes');
    control();
    if(!saved)ctrl.textContent+='（僅此頁有效）';
  });
  control();
  const originKey='zolacoco-entry';
  let source='other';
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && /^(www\.)?google\.(com|com\.tw|com\.hk|com\.sg|co\.jp|co\.uk|com\.au|ca|com\.my)$/.test(ref.hostname)) source='google';
    else if ((!ref || ref.origin===location.origin) && get(originKey,'sessionStorage')==='google') source='google';
    if(enabled)set(originKey,source,'sessionStorage');
  } catch {}
  let last=0;
  function record(event) {
    if (!enabled || location.origin!=='https://zolacoco.com' || get('zola-no-stats')==='yes') return;
    if (event==='line') {if (Date.now()-last<2000) return;last=Date.now()}
    fetch('https://zolacoco-tarot.vercel.app/api/quizzes/traffic',{
      mode:'cors',method:'POST',headers:{'Content-Type':'text/plain'},credentials:'omit',cache:'no-store',referrerPolicy:'strict-origin',keepalive:true,
      body:JSON.stringify({event,source,area:page.dataset.area})
    }).then(r=>{
      if(enabled)status.textContent=r.status===204?'最近一筆使用統計已送達。':'這次的統計未送達，網站功能仍可使用。（'+r.status+'）';
    }).catch(()=>{if(enabled)status.textContent='這次未能連上統計服務，網站功能仍可使用。'});

  }
  function visit(){record('visit'); if(page.querySelector('.reading.revealed'))record('read')}
  if(document.prerendering) document.addEventListener('prerenderingchange',visit,{once:true});else visit();
  addEventListener('hashchange',()=>{if(page.querySelector('.reading.revealed'))record('read')});
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if (a && ['lin.ee','line.me'].includes(a.hostname))record('line');
  },true);
  function safeArt(img) {
    function fallback(){
      if (img.src.endsWith('/zola-tarot/card-back.webp')) return;
      img.src='/zola-tarot/card-back.webp';img.alt='';
    }
    img.addEventListener('error',fallback,{once:true});
    if(img.hasAttribute('src') && img.complete && !img.naturalWidth) fallback();
  }
  document.querySelectorAll('img[data-fallback]').forEach(safeArt);
  const find = $('#cardSearch');
  if(find){
    find.form.hidden=false;
    const normal=t=>t.normalize('NFKC').replace(/王牌/g,'一').replace(/[\s牌]/g,'').replace(/星幣|金幣/g,'錢幣').replace(/^皇后$/g,'女皇').replace(/教宗/g,'教皇').replace(/倒吊人/g,'吊人').replace(/侍從/g,'侍者').replace(/首|Ace/ig,'一').replace(/10|[1-9]/g,n=>'〇一二三四五六七八九十'[Number(n)]);
    function filter(){
      const term=normal(find.value);
      let count=0;
      document.querySelectorAll('.suit').forEach(suit=>{
        let matches=0;
        const all = normal(suit.querySelector('h2').textContent.split(' ·')[0]).includes(term);
        suit.querySelectorAll('.card-index a').forEach(a=>{
          a.hidden=!all&&!normal(a.textContent).includes(term);
          if(!a.hidden)matches++;
        });
        count+=matches;suit.hidden=matches===0;
      });
      $('.matched').textContent=term?(count?'找到 '+count+' 張牌':'查無符合的牌。可以試試「權杖」、「聖杯」、「寶劍」或「錢幣」。'):'';
    }
    find.form.addEventListener('submit',e=>{e.preventDefault();filter()});
    find.form.addEventListener('reset',()=>{setTimeout(filter,0);find.focus()});
    find.addEventListener('input',filter);
    filter();
  }
  const deck=$('#daily-deck');
  if(!deck)return;
  const data=JSON.parse($('#deck-data').textContent);
  const key='zola-daily-card-v1';
  const date=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const box=$('#daily-card');
  let locked=false,today='';
  const pool=()=>{const tmp=data.slice();return [...deck.children].map(()=>({card:tmp.splice(Math.floor(Math.random()*tmp.length),1)[0],down:Math.random()<.5}))};
  let picks;
  function show(c,down,focus) {
    locked=true;
    deck.hidden=true;box.hidden=false;
    const img=box.querySelector('img');img.src=c.img;img.alt=c.name;safeArt(img);
    box.querySelector('h2').textContent=c.name+(down?' · 逆位':' · 正位');
    box.querySelector('.meaning').textContent=down?c.down:c.up;
    box.querySelector('.love').textContent=c.love;
    box.querySelector('.act').textContent=c.action;
    box.querySelector('a').href='/tarot-test/guide/'+c.id.split('-')[0]+'#'+c.id;
    if(focus){box.focus({preventScroll:true});box.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});record('read')}
  }
  function start(){
    if(date()===today)return;
    today=date();locked=false;deck.hidden=false;box.hidden=true;picks=pool();
    $('#today').textContent=today.replaceAll('-',' / ')+'　每天一張，同一個瀏覽器可以回來重看。';
    try{
      const saved=JSON.parse(get(key));
      const found=data.find(c=>c.id===saved?.id);
      if(saved?.day===today && found)show(found,!!saved.down,false);
    } catch {}
  }
  [...deck.children].forEach((b,i)=>b.addEventListener('click',()=>{
    start();if(locked)return;locked=true;
    const {card,down}=picks[i];
    b.style.setProperty('--face','url("'+card.img+'")');
    b.classList.add('turn');
    if(!set(key,JSON.stringify({day:today,id:card.id,down})))$('#today').textContent='目前的瀏覽器無法儲存今天的牌，可以先截圖留著。';
    const day=today;
    setTimeout(()=>{b.classList.remove('turn');if(day===date())show(card,down,true);else start()},reduce.matches?0:530);
  }));
  start();
  addEventListener('pageshow',start);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)start()});
})();

/* Shared conversion module: reads the public setting only, and gives future public-reading templates two CTAs. */
(() => {
  const link = document.getElementById('zola-latest-link');
  if (link && location.hostname === 'zolacoco.com') {
    function setLink(data) {
      const value = data && data.href;
      if (typeof value !== 'string' || !/^\/(?:tarot-test\/|daily\/|quizzes(?:\/|$))/.test(value) || value.includes('\\')) return;
      const url = new URL(value, location.origin);
      if (url.origin === location.origin && !url.search && /^\/(?:tarot-test\/|daily\/|quizzes(?:\/|$))/.test(url.pathname)) link.href = url.href;
    }
    fetch('https://zolacoco-tarot.vercel.app/api/quizzes/latest-entry', {credentials:'omit',mode:'cors',cache:'no-store'})
      .then(r => { if (!r.ok) throw Error('latest-entry unavailable'); return r.json(); })
      .then(setLink).catch(() => {}); // existing safe, public fallback never disappears
  }
  for (const article of document.querySelectorAll('main article.page.note, main article[data-public-reading]')) {
    if (article.querySelector('.zola-convert')) continue;
    const template = document.createElement('template');
    template.innerHTML = '<aside class="zola-convert" aria-label="個人解讀與諮詢"><h2>想更深入了解自己的狀況嗎？</h2><p>大眾解析提供一個方向，每個人的關係與經歷都不同。如果妳有想不通的地方，可以先了解個人解讀，也可以先來 LINE 聊聊。</p><div class="zola-convert-actions"><a class="zola-convert-primary" href="/services">查看個人解讀與方案</a><a class="zola-convert-secondary" href="https://lin.ee/tchILJk" target="_blank" rel="noopener noreferrer">加入官方 LINE 諮詢</a></div></aside>';
    article.append(template.content.cloneNode(true));
  }
})();

/* Fresh public post list: subsequent three-account updates need no Cloudflare static upload. */
(() => {
 const target = document.getElementById('zola-post-links');
 if (!target || location.hostname !== 'zolacoco.com') return;
 const accounts = {main:'心理測驗',teacher:'塔羅教學',relationship:'感情專欄'};
 fetch('https://zolacoco-tarot.vercel.app/api/quizzes/posts',{credentials:'omit',mode:'cors',cache:'no-store'})
 .then(r=>{if(!r.ok)throw Error('posts unavailable');return r.json()})
 .then(data=>{
  if(!Array.isArray(data.posts))return;
  const links=[];
  for(const key of Object.keys(accounts)){
    const post=data.posts.find(p=>p.account===key&&typeof p.title==='string'&&/^[A-Za-z0-9_-]{5,32}$/.test(p.id));
    if(!post)continue;
    const a=document.createElement('a');a.className='zola-post-link';a.href='https://zolacoco.com/quizzes/posts/'+post.id;
    const tag=document.createElement('span');tag.textContent=accounts[key];const title=document.createElement('strong');title.textContent=post.title;const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='→';a.append(tag,title,arrow);links.push(a);
  }
  if(links.length===3)target.replaceChildren(...links);
 }).catch(()=>{});
})();
