/* 플립북 뷰어 엔진 2.2 — window.Flipbook.mount(요소, 책 데이터, 옵션) */
(function(){
'use strict';
const I={hint:'<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M12 8.5v.1M12 11v2.5"/>',zoomin:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6"/>',read:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 9h6M7.5 12h4.5"/>',minus:'<path d="M6 12h12"/>',plus:'<path d="M6 12h12M12 6v12"/>',out:'<path d="M8 16 17 7M9.5 7H17v7.5"/>',first:'<path d="M6 4v16M19 5l-8 7 8 7"/>',last:'<path d="M18 4v16M5 5l8 7-8 7"/>',home:'<path d="M3 5.5c3-1.3 6-1.3 9 .7 3-2 6-2 9-.7V19c-3-1.3-6-1.3-9 .7-3-2-6-2-9-.7zM12 6.2v13.5"/>',prev:'<path d="M15 4 7 12l8 8"/>',next:'<path d="m9 4 8 8-8 8"/>',toc:'<path d="M4 6h1M4 12h1M4 18h1M9 6h11M9 12h11M9 18h11"/>',grid:'<rect x="4" y="4" width="6.5" height="6.5"/><rect x="13.5" y="4" width="6.5" height="6.5"/><rect x="4" y="13.5" width="6.5" height="6.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',text:'<path d="M4 6V4h16v2M12 4v16M9 20h6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',share:'<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.4 10.8 7.2-4.4M8.4 13.2l7.2 4.4"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',one:'<rect x="7" y="4" width="10" height="16"/>',two:'<rect x="3" y="5" width="9" height="14"/><rect x="12" y="5" width="9" height="14"/>',pdf:'<path d="M12 4v11m-5-5 5 5 5-5M4 20h16"/>',
link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1-1"/>',page:'<path d="M5 12h13m-5-6 6 6-6 6"/>',video:'<path d="M8 5v14l11-7z" fill="currentColor"/>',audio:'<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',write:'<path d="M4 20l1.2-4.5L16 4.7l3.3 3.3L8.5 18.8zM13 20h7"/>',gallery:'<rect x="4" y="5" width="16" height="14"/><path d="m4 16 5-5 4 4 2-2 5 4"/>',quiz:'<path d="M9 9a3 3 0 1 1 4.5 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18v.1"/>',note:'<path d="M12 8v.1M12 11.500V17"/><circle cx="12" cy="12" r="9"/>',form:'<rect x="5" y="4" width="14" height="17"/><path d="M9 9h6M9 13h6M9 17h3"/>'};
const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(I[n]||'')+'</svg>';
/* 글자는 항상 text로 넣어 책 데이터가 HTML로 해석되지 않게 한다 */
function h(tag,a,...kids){const e=document.createElement(tag);for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k==='icon')e.innerHTML=svg(v);else if(k==='on')for(const n in v)e.addEventListener(n,v[n]);else if(k==='style')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat(3))if(c!=null)e.append(c);return e}
const edt=t=>!!t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);
const safe=u=>/^(https?:|mailto:|tel:)/i.test(u=(u||'').trim())?u:'';
function embed(u){let m;u=safe(u);if(!u)return null;
 if(m=u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/))return{src:'https://www.youtube.com/embed/'+m[1]+'?autoplay=1&playsinline=1&rel=0',tall:/shorts\//.test(u)};
 if(m=u.match(/vimeo\.com\/(?:video\/)?(\d+)/))return{src:'https://player.vimeo.com/video/'+m[1]+'?autoplay=1'};
 if(/\.(mp4|webm)(\?|$)/i.test(u))return{file:u};return{src:u}}
function mount(root,book,opt){
 opt=opt||{};const R=opt.resolve||(p=>p),pages=book.pages,N=pages.length,idx={};pages.forEach((p,i)=>idx[p.id]=i);
 const P0=pages[0],AR=P0.w/P0.h,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let cur=0,mode='auto',spread=false,landFit=false,hid0=0,hidTold=0,W=0,H=0,bw=0,bh=0,z=1,tx=0,ty=0,busy=null,panel=null,dead=false;
 const track=(n,o)=>{try{opt.onEvent&&opt.onEvent(n,o);window.gtag&&window.gtag('event',n,o)}catch(e){}};
 root.classList.add('fb');root.style.setProperty('--fb-accent',book.accent||'#e4502a');root.style.setProperty('--fb-bg',book.bg||'#d9dadc');root.textContent='';
 const btn=(ic,label,fn,cls)=>h('button',{type:'button',class:'fb-b '+(cls||''),'aria-label':label,title:label,icon:ic,on:{click:fn}});
 const bookEl=h('div',{class:'fb-book'}),zoomEl=h('div',{class:'fb-zoom'},bookEl);
 const bp=h('button',{type:'button',class:'fb-nav p','aria-label':'이전 쪽',icon:'prev',on:{click:()=>step(-1)}}),bn=h('button',{type:'button',class:'fb-nav n','aria-label':'다음 쪽',icon:'next',on:{click:()=>step(1)}});
 const stage=h('div',{class:'fb-stage'},zoomEl,bp,bn);
 if(book.logo){const im=h('img',{src:R(book.logo),alt:book.publisher||'발행처'});stage.append(safe(book.logoUrl)?h('a',{class:'fb-logo',href:safe(book.logoUrl),target:'_blank',rel:'noopener'},im):h('div',{class:'fb-logo'},im))}
 const pTitle=h('h2'),pBody=h('div',{class:'fb-pb'}),aside=h('aside',{class:'fb-panel',hidden:true},h('div',{class:'fb-ph'},pTitle,btn('x','닫기',()=>openPanel(null))),pBody);
 const prog=h('input',{type:'range',class:'fb-prog',min:1,max:N,value:1,'aria-label':'쪽 이동',on:{input:()=>go(prog.value-1,true)}});
 const num=h('input',{type:'text',inputmode:'numeric','aria-label':'이동할 쪽 번호',on:{focus:()=>num.select(),keydown:e=>{e.stopPropagation();if(e.key==='Enter'){const v=parseInt(num.value,10);if(v)go(Math.max(1,Math.min(N,v))-1);num.blur()}},blur:()=>sync()}});
 const live=h('div',{class:'fb-sr','aria-live':'polite'});
 const tabs={grid:btn('grid','전체 쪽 보기',()=>openPanel('grid')),toc:btn('toc','목차 목록',()=>openPanel('toc')),search:btn('search','본문 검색',()=>openPanel('search')),text:btn('text','글로 읽기',()=>openPanel('text'))};
 const bMode=btn('one','한 쪽씩 보기',()=>{mode=spread?'one':'two';layout()},'fb-wide');
 const hasText=pages.some(p=>p.text);if(!hasText){tabs.search.hidden=tabs.text.hidden=true;tabs.search.style.display=tabs.text.style.display='none'}
 if(!(book.toc||[]).length)tabs.toc.style.display='none';
 /* 표지·차례 쪽·뒤표지로 바로 가기. 차례 쪽은 책 정보에서 정하거나, 쪽 바로가기가 네 개 넘게 놓인 첫 쪽으로 본다 */
 let tocAt=pages.findIndex(p=>p.id===book.tocPage);if(tocAt<0)tocAt=pages.findIndex(p=>(p.spots||[]).filter(s=>s.type==='page').length>3);
 const to=(ic,t,lab,i)=>h('button',{type:'button',class:'fb-to','aria-label':lab,title:lab,icon:ic,on:{click:()=>{jump(i);track('jump',{book:book.slug,to:t})}}},h('span',null,t)),jumps=[[0,to('first','표지','표지로 가기',0)],tocAt>0?[tocAt,to('home','목차','목차 쪽으로 가기',tocAt)]:null,[N-1,to('last','뒤표지','뒤표지로 가기',N-1)]].filter(Boolean),jumpEl=h('div',{class:'fb-jump',role:'group','aria-label':'바로 가기'},jumps.map(j=>j[1]));
 const fsOK=root.requestFullscreen&&document.fullscreenEnabled;
 /* 안내 꼬리표 켜고 끄기: ‘누르면 … 볼 수 있어요’ 같은 안내만 숨긴다(목차 항목 이름·쪽 번호 꼬리표는 그대로) */
 const coarse=matchMedia('(hover:none) and (pointer:coarse)').matches;
  /* 휴대폰 판별과 가로 표시: 미디어 조건만으로는 놓치는 휴대폰이 있어 기기 이름으로도 본다 */
  const mobDev=coarse||/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent||'')||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent||''));
  const phl=()=>{const d=document.documentElement,w=innerWidth,hh=innerHeight;d.classList.toggle('fb-phl',mobDev&&w>hh&&hh<=600)};phl();addEventListener('resize',phl);addEventListener('orientationchange',()=>setTimeout(phl,300));let hints=true;try{hints=localStorage.getItem('fb-hints')!=='off'}catch(e){}
 const hasHint=pages.some(p=>(p.spots||[]).some(s=>s.type==='read'||(s.type==='gallery'&&(s.images||[]).length&&(s.show||(s.from==='page'?'page':'slide'))==='page'))),
  bHint=hasHint?btn('hint','안내 꼬리표 끄기',()=>setHints(!hints),'fb-hintb'):null;
 function setHints(v){hints=v;try{localStorage.setItem('fb-hints',v?'on':'off')}catch(e){}root.classList.toggle('fb-nohint',!v);if(bHint){bHint.classList.toggle('off',!v);bHint.setAttribute('aria-pressed',String(v));const t=v?'안내 꼬리표 끄기':'안내 꼬리표 켜기';bHint.title=t;bHint.setAttribute('aria-label',t)}if(!v){hideTip();root.querySelectorAll('.fb-ctip.pin').forEach(e=>e.remove())}toast(v?'안내 꼬리표를 켰습니다':'안내 꼬리표를 껐습니다. 아래 단추로 다시 켤 수 있습니다')}
 if(bHint){bHint.setAttribute('aria-pressed',String(hints));if(!hints){bHint.classList.add('off');bHint.title=bHint.ariaLabel='안내 꼬리표 켜기';bHint.setAttribute('aria-label','안내 꼬리표 켜기');root.classList.add('fb-nohint')}}
 /* ---- 보기 설정: 책장 넘기는 소리, 넘김 효과(사실적 / 간단하게) ---- */
 let sndOn=true,fxReal=true;try{sndOn=localStorage.getItem('fb-sound')!=='off';fxReal=localStorage.getItem('fb-fx')!=='simple'}catch(e){}
 let actx=null,noiseBuf=null;
 /* 책장 소리: 녹음 파일 없이 만든다. 종이가 들리며 스치는 소리 + 내려앉는 소리 */
 function flipSound(big){if(!sndOn||calm||opt.still)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=actx||new AC();if(actx.state==='suspended')actx.resume();const c=actx,now=c.currentTime+.02,sr=c.sampleRate;
  /* 갈색 잡음(낮은 소리 쪽): 종이가 공기를 스치는 소리의 바탕 */
  if(!noiseBuf){const n=Math.floor(sr*2);noiseBuf=c.createBuffer(1,n,sr);const d=noiseBuf.getChannelData(0);let b=0;for(let i=0;i<n;i++){b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3.5}}
  const out=c.createGain();out.gain.value=.32;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=.3;lp.connect(out);out.connect(c.destination);
  const r=.92+Math.random()*.16,T=(big?1.05:.9)*r;
  /* 스치는 소리: 천천히 커졌다가 잦아든다. 종이 떨림처럼 소리 크기가 살짝 출렁인다 */
  {const src=c.createBufferSource();src.buffer=noiseBuf;const bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=.55;bp.frequency.setValueAtTime(700,now);bp.frequency.linearRampToValueAtTime(1500,now+T*.45);bp.frequency.linearRampToValueAtTime(800,now+T*.85);
   const g=c.createGain();g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.55,now+T*.32);g.gain.linearRampToValueAtTime(.42,now+T*.6);g.gain.linearRampToValueAtTime(0,now+T*.88);
   const fl=c.createGain();fl.gain.value=1;const lfo=c.createOscillator();lfo.frequency.value=9+Math.random()*4;const ld=c.createGain();ld.gain.value=.22;lfo.connect(ld);ld.connect(fl.gain);
   src.connect(bp);bp.connect(g);g.connect(fl);fl.connect(lp);src.start(now,Math.random()*.8,T+.1);lfo.start(now);src.stop(now+T+.1);lfo.stop(now+T+.1)}
  /* 내려앉는 소리: 낮고 부드럽게 */
  {const t0=now+T*.8,src=c.createBufferSource();src.buffer=noiseBuf;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=480;const g=c.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.5,t0+.03);g.gain.exponentialRampToValueAtTime(.001,t0+.26);src.connect(f);f.connect(g);g.connect(out);src.start(t0,Math.random(),.3);src.stop(t0+.3)}
 }catch(e){}}
 function setPanel(){const ck=(lab,on,fn,hint)=>{const i=h('input',{type:'checkbox'});i.checked=on;i.addEventListener('change',()=>fn(i.checked));return h('label',{class:'fb-set'},i,h('span',null,h('b',null,lab),hint?h('small',null,hint):null))};
  pop([h('h2',null,'보기 설정'),ck('책장 넘기는 소리',sndOn,v=>{sndOn=v;try{localStorage.setItem('fb-sound',v?'on':'off')}catch(e){}if(v)flipSound()},'쪽을 넘길 때 종이 소리를 냅니다'),
   ck('사실적인 넘김 효과',fxReal,v=>{fxReal=v;try{localStorage.setItem('fb-fx',v?'real':'simple')}catch(e){}paint()},'책장이 비스듬히 휘며 넘어가고, 책 양옆에 남은 책장이 겹쳐 보입니다. 끄면 간단한 넘김으로 봅니다'),
   calm?h('p',{class:'fb-m'},'이 기기는 ‘동작 줄이기’가 켜져 있어 넘김 효과와 소리 없이 쪽이 바뀝니다.'):null],'fb-setp')}
 const bar=h('div',{class:'fb-bar'},prog,h('div',{class:'fb-row'},h('div',{class:'fb-num'},num,h('span',null,'/ '+N)),jumpEl,h('div',{class:'fb-title'},[book.title,book.issue].filter(Boolean).join(' ')),
  btn('minus','축소',()=>zoomTo(z/1.4),'fb-wide'),btn('plus','확대',()=>zoomTo(z*1.4),'fb-wide'),bMode,tabs.grid,tabs.toc,tabs.search,tabs.text,
  book.pdf?btn('pdf','PDF 내려받기',()=>{track('pdf_download',{book:book.slug});const a=h('a',{href:R(book.pdf),download:(book.slug||'book')+'.pdf'});document.body.append(a);a.click();a.remove()},'fb-wide'):null,
  bHint,btn('gear','보기 설정',setPanel),btn('share','공유',share),fsOK?btn('full','전체 화면',()=>document.fullscreenElement?document.exitFullscreen():root.requestFullscreen().catch(()=>{}),'fb-full'):null));
 const main=h('div',{class:'fb-main'},aside,stage);root.append(main,bar,live);root.setAttribute('role','region');root.setAttribute('aria-label',book.title||'전자책');
 /* ---- 쪽 배치 ---- */
 const single=book.coverSingle!==false;
 const viewOf=i=>spread?(single?(i+1)>>1:i>>1):i;
 const viewPages=v=>spread?(single?[2*v-1,2*v]:[2*v,2*v+1]).map(i=>i>=0&&i<N?i:null):[v];
 const views=()=>viewOf(N-1)+1;
 function pageEl(i,quiet){
  if(i==null)return null;const p=pages[i],e=h('div',{class:'fb-page'}),ar=p.w/p.h;let w=100,hh=100;if(ar>AR*1.005)hh=100*AR/ar;else if(ar<AR*.995)w=100*ar/AR;
  const inn=h('div',{class:'fb-in',style:`width:${w}%;height:${hh}%`},h('img',{src:R(p.hd&&hdOk.has(i)?p.hd:p.src),alt:(i+1)+'쪽',draggable:'false',decoding:'async','data-pi':String(i)}));
  /* 두 쪽에 걸친 요소: 왼쪽 쪽에 x+w>1로 저장되어 있으면, 오른쪽 쪽에도 x−1로 옮겨 그린다. 각 쪽이 잘라 내므로 펼치면 하나로 이어 보인다 */
  const L=single?(i%2===0&&i>0?i-1:-1):(i%2===1?i-1:-1),tw=L>=0?(pages[L].spots||[]).filter(s=>s.x+s.w>1.0005&&SPANT[s.type]).map(s=>({...s,x:s.x-1,cut:s.cut&&s.cut.map(c=>[c[0]-1,c[1],c[2],c[3]]),_tw:1})):[];
  /* 투명 그림은 맨 아래에 깔아 다른 요소를 누를 수 있게 한다 */const seenV=new Set();for(const s of [...p.spots||[],...tw].sort((a,b)=>zk(a)-zk(b))){if(s.type==='video'&&s.file){const k=s.file+'|'+s.x.toFixed(3)+s.y.toFixed(3)+s.w.toFixed(3)+s.h.toFixed(3);if(seenV.has(k))continue;seenV.add(k)}const el=spotEl(s,i,quiet);if(el&&(s._tw||s.x+s.w>1.0005)&&!s.join){el.classList.add('fb-span');el.dataset.sid=s.id}inn.append(el)}e.append(inn);return e}
 /* 겹친 순서: s.z가 클수록 위. 정하지 않았으면 투명 그림은 맨 아래, 나머지는 넣은 순서 */
 const zk=s=>typeof s.z==='number'?s.z:(clr(s)?-1e6:0);
 const SPANT={link:1,page:1,read:1,gallery:1,note:1,form:1};
 function spotEl(s,i,quiet){
  const st=`left:${s.x*100}%;top:${s.y*100}%;width:${s.w*100}%;height:${s.h*100}%`,lab=s.label||({link:'링크 열기',page:'쪽 이동',video:'영상 재생',audio:'소리 듣기',gallery:'사진 모음',write:'손글씨',quiz:'퀴즈 풀기',note:'안내 보기',form:'참여하기',read:'글 크게 읽기'})[s.type];
  if(s.type==='read'){const b=h('button',{type:'button',class:'fb-spot fb-read'+(quiet?'':' hint'),style:st,'aria-label':lab+(s.title?': '+s.title:'')+'. 누르면 글을 크게 읽을 수 있습니다',on:{click:()=>{hideTip();if(!moved)act(s,i,b,lab)},pointerenter:e=>e.pointerType==='mouse'&&showTip(e),pointermove:e=>e.pointerType==='mouse'&&showTip(e),pointerleave:hideTip,blur:hideTip}},...readShape(s));if(s.cut&&s.cut.length)b.classList.add('fb-cut');if(s.join){b.classList.add('fb-span');b.dataset.sid='j:'+s.join}if(!quiet)touchIntro(b);return b}
  if(s.type==='gallery'&&(s.images||[]).length)return(s.show||(s.from==='page'?'page':'slide'))==='page'?picSpot(s,st,lab,quiet,i):gallery(s,st,lab,quiet,i);if(s.type==='write')return writeEl(s,st,lab,quiet);
  if(s.type==='video'&&s.open==='loop'&&s.file)return liveEl(s,st,lab,quiet);
  const show=s.show||(/^(link|page)$/.test(s.type)?'hint':'icon');
  const kid=show==='icon'?h('span',{class:'fb-badge',icon:s.type}):null,fx=s.fx==='text'&&/^(link|page)$/.test(s.type),cls='fb-spot'+(fx?' fb-fx':'')+(show==='hint'&&!quiet?' hint':''),lp=/^(link|page)$/.test(s.type),hl=null/* 예전 책의 hl(코너 줄만 강조)은 쓰지 않고 아래 제목까지 상자 전체를 강조 */,sty=st+(lp&&/^#[0-9a-f]{6}$/i.test(s.color||'')?';--fx:'+s.color:'')+(hl?`;--hw:${hl[0]};--hh:${hl[1]}`:''),tip=fx||s.tip?null:lab,say=lp&&s.tip?h('span',{class:'fb-tip'+(s.y+s.h>.95?' up':'')+(s.x>.7?' rt':'')},s.tip,h('i',{icon:s.type==='link'?'out':'next',style:'display:contents'})):null;
  if(s.type==='link')return h('a',{class:cls,style:sty,href:safe(s.url)||null,target:'_blank',rel:'noopener','aria-label':lab,title:tip,draggable:'false',on:{click:e=>{if(moved)return e.preventDefault();track('link_click',{book:book.slug,page:i+1,label:lab})}}},kid,say);
  const gt=s.type==='page'&&!s.tip,b=h('button',{type:'button',class:cls,style:sty,'aria-label':lab,title:gt?null:tip,on:{click:()=>{hideTip();if(!moved)act(s,i,b,lab)},...(gt?{pointerenter:e=>e.pointerType==='mouse'&&showTip(e,'go'+s.id,()=>goTip(s),e.currentTarget),pointermove:e=>e.pointerType==='mouse'&&showTip(e,'go'+s.id,()=>goTip(s),e.currentTarget),pointerleave:hideTip,blur:hideTip}:{})}},kid,fx?h('span',{class:'fb-pad'}):null,say);return b}
 /* 움직이는 사진: 소리 없이 저절로 반복. 넘기는 동안에는 멈춘 장면으로 바꿔 둔다 */
 let snaps={},VS={},VO={},paintNo=0;
 const clr=s=>+(s.type==='video'&&s.open==='loop'&&(!!s.clear||/\.(webp|png|gif)$/i.test(s.file||''))),apple=/Apple/.test(navigator.vendor||'');
 /* 누르면 멈추고 다시 누르면 이어진다. 아이콘 없이 손가락 커서만 보인다 */
 function tap(e,lab,flip,on,group){const face=()=>e.setAttribute('aria-label',lab+(on()?' (누르면 멈춤)':' (누르면 재생)'));e.classList.add('fb-tap');e.tabIndex=0;e.setAttribute('role',group?'group':'button');
  e.addEventListener('click',x=>{if(moved||x.target.closest('button'))return;flip();face()});e.addEventListener('keydown',x=>{if(x.target!==e||(x.key!=='Enter'&&x.key!==' '))return;x.preventDefault();x.stopPropagation();flip();face()});face();return face}
 /* 짝(pair)이 같은 요소는 두 쪽에 나뉘어 있어도 한 장면처럼 같이 흐르고 같이 멈춘다. 먼저 나온 쪽에 나머지가 속도를 조금씩 바꿔 맞춘다 */
 function mates(S,me){S.all=(S.all||[]).filter(m=>m.box.isConnected||m.p===paintNo);S.all.push(me)}
 function keep(S,v){const a=S.all.find(m=>m.v),l=a&&a.v;if(!l||l===v||S.off||l.paused||v.paused||l.readyState<3||v.readyState<3)return;const D=v.duration||1;let d=l.currentTime-v.currentTime;d-=Math.round(d/D)*D;if(Math.abs(d)>.6){v.currentTime=l.currentTime;v.playbackRate=1}else v.playbackRate=Math.abs(d)<.015?1:1+Math.max(-.25,Math.min(.25,d*1.5))}
 function liveEl(s,st,lab,quiet){const C=clr(s),po=s.poster?R(s.poster):null,box=h('div',{class:'fb-spot fb-live'+(C?' fb-clear':''),style:st}),img=C&&(/\.(webp|png|gif)$/i.test(s.file)?s.file:apple&&s.alt);
  if(quiet){box.append(po?h('img',{src:po,alt:'',draggable:'false'}):'',h('canvas',{'data-live':s.id}));return box}
  const K=s.pair?'p:'+s.pair:s.id,S=VS[K]=VS[K]||VO[K]||{off:calm};let hit=box;if(C&&(s.hit||[]).length>2)box.append(hit=h('div',{class:'fb-area',style:'clip-path:polygon('+s.hit.map(p=>p[0]*100+'% '+p[1]*100+'%').join()+')'}));
  if(img){const im=h('img',{src:R(img),alt:'',draggable:'false'}),cv=h('canvas'),show=()=>{if(S.off&&im.naturalWidth){cv.width=im.naturalWidth;cv.height=im.naturalHeight;cv.getContext('2d').drawImage(im,0,0)}cv.hidden=!S.off;im.style.visibility=S.off?'hidden':''};im.onload=show;show();box.prepend(im,cv);if(s.pair)mates(S,{box,show,p:paintNo});tap(hit,lab,()=>{S.off=!S.off;s.pair?S.all.forEach(m=>m.show()):show()},()=>!S.off);return box}
  const v=h('video',{src:R(s.file),poster:po,loop:true,playsinline:true,preload:'auto','data-id':s.id,'aria-hidden':'true'});v.muted=true;v.defaultMuted=true;
  const sn=snaps[s.id];if(sn)v.addEventListener('loadedmetadata',()=>{try{v.currentTime=sn.t}catch(e){}},{once:true});
  if(!S.off)v.play().catch(()=>{});box.prepend(v);if(s.pair){mates(S,{box,v,p:paintNo});v.addEventListener('timeupdate',()=>keep(S,v))}const flip=()=>{S.off=!v.paused;(s.pair?S.all.map(m=>m.v):[v]).forEach(x=>{if(s.pair){x.playbackRate=1;if(x!==v&&Math.abs(x.currentTime-v.currentTime)>.005)x.currentTime=v.currentTime}S.off?x.pause():x.play().catch(()=>{})})},dub=s.dub&&dubbing(s,lab,box,v,S);
  const face=tap(hit,lab,()=>dub&&dub.on()?dub.flip():flip(),()=>dub&&dub.on()?dub.going():!v.paused,!!dub);v.addEventListener('play',face);v.addEventListener('pause',face);return box}
 /* 더빙: 누르면 소리 있는 영상을 처음부터 한 번 보여 주고, 끝나면 소리 없는 반복으로 돌아간다 */
 let dubStop=null;
 function dubbing(s,lab,box,v,S){let d=null,marks=[],at=-1;
  /* 말하는 문장을 본문에서 형광펜처럼 짚어 준다 */
  const follow=()=>{if(!d||!box.isConnected)return;const t=d.currentTime,k=s.cues.findIndex(c=>t>=c[0]&&t<c[1]);if(k!==at){marks.forEach(m=>m.remove());at=k;marks=k<0?[]:s.cues[k].slice(2).map(r=>h('div',{class:'fb-cue',style:`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`}));box.parentNode.append(...marks)}requestAnimationFrame(follow)};const t=h('span'),b=h('button',{type:'button',class:'fb-say',icon:'audio'});b.append(t);box.classList.add('say');if(1-s.y-s.h>=.05)box.classList.add('below');if(s.x+s.w/2<.5)box.classList.add('lft');
  const face=()=>{t.textContent=d?(s.ai===false?'멈춤':'멈춤 · AI 음성'):(s.say||'소리로 보기');b.setAttribute('aria-label',lab+(d?' 멈춤':' 소리로 보기'));b.setAttribute('aria-pressed',!!d)},clear=()=>{marks.forEach(m=>m.remove());marks=[];at=-1},stop=()=>{if(!d)return;clear();d.pause();d.remove();d=null;dubStop=null;box.classList.remove('on');face();if(!S.off&&v.isConnected){v.currentTime=0;v.play().catch(()=>{})}},
  start=()=>{if(d)return;dubStop&&dubStop();stopAudio();d=h('video',{src:R(s.dub),playsinline:true,preload:'auto','data-dub':s.id,style:'opacity:0','aria-label':lab});d.onplaying=()=>{if(!d)return;d.style.opacity=1;v.pause();if((s.cues||[]).length&&!d.fol){d.fol=true;requestAnimationFrame(follow)}};d.onended=stop;d.onerror=()=>{stop();toast('소리 영상을 재생할 수 없습니다')};v.after(d);dubStop=stop;box.classList.add('on');face();d.play().catch(()=>{if(d){stop();toast('소리 영상을 재생할 수 없습니다')}});track('dub_play',{book:book.slug,label:lab})};
  b.addEventListener('click',e=>{e.stopPropagation();if(!moved)d?stop():start()});face();box.append(b);return{on:()=>!!d,going:()=>!!d&&!d.paused,flip:()=>{d.paused?d.play().catch(()=>{}):d.pause()}}}
 function snapLive(){snaps={};bookEl.querySelectorAll('.fb-live video').forEach(v=>{const id=v.dataset.id||v.dataset.dub;if(v.readyState<2||!id)return v.pause();const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;try{c.getContext('2d').drawImage(v,0,0);snaps[id]={c,t:v.dataset.dub?0:v.currentTime}}catch(e){}v.pause()})}
 const drawSnaps=()=>bookEl.querySelectorAll('canvas[data-live]').forEach(k=>{const s=snaps[k.dataset.live];if(s){const f=Math.min(1,1000/s.c.width);k.width=s.c.width*f;k.height=s.c.height*f;k.getContext('2d').drawImage(s.c,0,0,k.width,k.height);k.closest('.fb-clear')?.querySelector('img')?.remove()}else k.remove()});
 /* 한 화면(펼침면이면 두 쪽)의 사진·글 상자 차례: 왼쪽 위부터 오른쪽 아래로 줄 단위로 읽고, s.ord(직접 지정한 순서)가 있으면 그 자리에 끼운다 */
 function seqOf(i,ok){const P=viewPages(viewOf(i)).filter(x=>x!=null),it=[];P.forEach((pi,k)=>{for(const s of pages[pi].spots||[])if(ok(s))it.push({s,pi,x:k+s.x,y:s.y,h:s.h});
   const L=single?(pi%2===0&&pi>0?pi-1:-1):(pi%2===1?pi-1:-1);if(k===0&&L>=0&&!P.includes(L))for(const s of pages[L].spots||[])if(ok(s)&&s.x+s.w>1.0005)it.push({s,pi,x:s.x-1,y:s.y,h:s.h})});
  /* 왼쪽 쪽을 먼저, 쪽 안에서는 위 줄부터 왼쪽→오른쪽 */const au=it.filter(o=>!(o.s.ord>0)).sort((a,b)=>Math.floor(a.x)-Math.floor(b.x)||a.y-b.y),rows=[];for(const o of au){const r=rows[rows.length-1];if(r&&r.c===Math.floor(o.x)&&o.y<r.t+r.m*.5){r.a.push(o);r.m=Math.min(r.m,o.h)}else rows.push({c:Math.floor(o.x),t:o.y,m:o.h,a:[o]})}
  rows.flatMap(r=>r.a.sort((a,b)=>a.x-b.x)).forEach((o,k)=>o.k=k+1);it.forEach(o=>{if(o.s.ord>0)o.k=o.s.ord-.5});return it.sort((a,b)=>a.k-b.k)}
 /* 사진 확대: 같은 화면의 사진을 모두 이어서 넘겨 본다 */
 /* 글 이어서 읽기는 코너(꼭지) 단위: 책 전체의 글 상자를 화면 순서대로 잇고, 목차의 코너·섹션이 시작하는 쪽이나 ‘여기서 새 꼭지’(s.brk)에서 끊는다. 목차가 없으면 글 상자 없는 쪽이 둘 넘게 이어질 때 끊는다 */
 /* 책 전체의 글 상자를 읽는 순서대로. 잇기(s.join)로 묶인 상자들은 한 글이라 첫 상자 자리에 한 번만 세고, o.g에 묶인 상자들을 순서대로 담는다 */
 function readAll(){const L=[],seen=new Set(),G=new Map();
  for(let v=0;v<=viewOf(N-1);v++){const P=viewPages(v).filter(x=>x!=null);if(!P.length)continue;for(const o of seqOf(P[0],x=>x.type==='read'))if(!seen.has(o.s.id)){seen.add(o.s.id);const j=o.s.join;if(j){if(G.has(j)){G.get(j).g.push(o);continue}o.g=[o];G.set(j,o)}L.push(o)}}
  return L}
 const sameRead=(a,b)=>a.id===b.id||(!!a.join&&a.join===b.join);
 function readGroup(s){if(!s.join)return null;const o=readAll().find(o=>o.s.join===s.join);return o&&o.g.length>1?o.g:null}
 function readSeg(s){const st=[...new Set((book.toc||[]).map(x=>idx[x.page]).filter(v=>v!=null))],L=readAll();
  const segs=[];let cur2=null;for(const o of L){const p=cur2&&cur2[cur2.length-1];const cut=!p||o.s.brk||(st.length?st.some(t=>t>p.pi&&t<=o.pi):o.pi-p.pi>2);if(cut){cur2=[];segs.push(cur2)}cur2.push(o)}
  return segs.find(g=>g.some(o=>sameRead(o.s,s)))||[]}
 function openPics(s,pi,j,lab){if(s.noseq)return lightbox(picList(s),j,lab);const q=seqOf(pi,x=>x.type==='gallery'&&(x.images||[]).length&&!x.noseq),L=[];let st=0;for(const o of q){if(o.s.id===s.id)st=L.length+j;L.push(...picList(o.s))}if(!L.length){L.push(...picList(s));st=j}lightbox(L,st,lab)}
 const picList=s=>s.images.map((p,j)=>({src:R(p),cap:(s.caps||[])[j]||''}));
 /* 지면 그대로의 사진: 투명한 단추 위에 손가락 커서, 마우스를 올리면 돋보기 */
 function picSpot(s,st,lab,quiet,pi){const b=h('button',{type:'button',class:'fb-spot fb-pic',style:st,'aria-label':lab+' 크게 보기',on:{click:()=>{if(!moved){hideTip();openPics(s,pi,0,lab)}},pointerenter:e=>e.pointerType==='mouse'&&showTip(e,'pic',()=>tipNode('누르면 사진을 크게 볼 수 있어요')),pointermove:e=>e.pointerType==='mouse'&&showTip(e,'pic',()=>tipNode('누르면 사진을 크게 볼 수 있어요')),pointerleave:hideTip,blur:hideTip}},h('span',{class:'fb-pb','aria-hidden':'true'},h('i',{icon:'zoomin',style:'display:contents'})),s.images.length>1?h('span',{class:'fb-pn','aria-hidden':'true'},s.images.length+'장'):null);return b}
 /* 사진 확대 창: 맞춤 크기로 시작해 휠·단추·단축키·두 손가락으로 확대·축소하고, 끌어서 옮기고, 여러 장이면 넘긴다 */
 function lightbox(L,k0,lab){closePop(1);hideTip();markPop();popBack=document.activeElement;let k=Math.max(0,Math.min(L.length-1,k0|0)),z=1,tx=0,ty=0,fit=1,nw=1,nh=1,help=false;const many=L.length>1;
  const img=h('img',{class:'fb-lbi',alt:'',draggable:'false'}),stage=h('div',{class:'fb-lbs'},img),pct=h('button',{type:'button',class:'fb-lbp',title:'맞춤 크기 (0)'},'100%'),cnt=h('span',{class:'fb-lbc'}),cap=h('p',{class:'fb-lbcap'}),
   one=h('button',{type:'button',class:'fb-b fb-lbt',title:'원본 크기 (1)','aria-label':'원본 크기'},'1:1'),hb=h('button',{type:'button',class:'fb-b fb-lbt',title:'단축키 (?)','aria-label':'단축키 안내'},'?'),
   keys=h('div',{class:'fb-lbh',hidden:true},h('b',null,'단축키'),...[['+  /  −','확대 / 축소'],['0','화면에 맞춤'],['1','원본 크기'],['휠 · 두 손가락','확대 / 축소'],['끌기 · 방향키','확대한 사진 옮기기'],['← / →','이전 / 다음 사진'],['더블클릭','확대 ↔ 맞춤'],['F','전체 화면'],['Esc','닫기']].map(([a,b])=>h('div',null,h('kbd',null,a),h('span',null,b)))),
   bar=h('div',{class:'fb-lbbar'},many?cnt:null,btn('minus','축소 (−)',()=>zoomC(z/1.5)),pct,btn('plus','확대 (+)',()=>zoomC(z*1.5)),one,btn('full','전체 화면 (F)',full),hb,btn('x','닫기 (Esc)',closePop,'fb-lbx')),
   prev=many?btn('prev','이전 사진 (←)',()=>show(k-1),'fb-lbn a'):null,next=many?btn('next','다음 사진 (→)',()=>show(k+1),'fb-lbn b'):null,
   th=many?h('div',{class:'fb-lbth'},L.map((q,j)=>h('button',{type:'button','aria-label':(j+1)+'번째 사진',on:{click:()=>show(j)}},h('img',{src:q.src,alt:'',draggable:'false'})))):null,
   lb=h('div',{class:'fb-lb'+(mobDev?' touch':''),role:'dialog','aria-modal':'true','aria-label':lab||'사진 크게 보기',tabindex:'-1'},stage,prev,next,bar,keys,h('div',{class:'fb-lbft'},cap,th));
  const sw=()=>stage.clientWidth,sh=()=>stage.clientHeight,zmax=()=>Math.max(4,3/fit),
   clamp=()=>{const W=nw*fit*z,H=nh*fit*z,mx=Math.max(0,(W-sw())/2),my=Math.max(0,(H-sh())/2);tx=Math.max(-mx,Math.min(mx,tx));ty=Math.max(-my,Math.min(my,ty))},
   draw=()=>{clamp();img.style.width=nw+'px';img.style.height=nh+'px';img.style.transform=`translate(-50%,-50%) translate(${tx}px,${ty}px) scale(${fit*z})`;pct.textContent=Math.round(fit*z*100)+'%';stage.classList.toggle('big',nw*fit*z>sw()+1||nh*fit*z>sh()+1)},
   layout=()=>{fit=Math.min((sw()-24)/nw,(sh()-24)/nh,3);if(!(fit>0))fit=1;draw()},
   zoomAt=(nz,px,py,anim)=>{nz=Math.max(.5,Math.min(zmax(),nz));const r=nz/z;tx=px-(px-tx)*r;ty=py-(py-ty)*r;z=nz;img.classList.toggle('anim',!!anim);draw()},zoomC=nz=>zoomAt(nz,0,0,1),
   rel=e=>{const b=stage.getBoundingClientRect();return[e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2]},
   show=j=>{k=(j+L.length)%L.length;const q=L[k];z=1;tx=ty=0;img.classList.remove('anim');img.style.opacity='0';img.onload=()=>{nw=img.naturalWidth||1;nh=img.naturalHeight||1;layout();img.style.opacity='1'};img.src=q.src;img.alt=(lab||'사진')+(many?' '+(k+1):'');cap.textContent=q.cap||'';cap.hidden=!q.cap;cnt.textContent=(k+1)+' / '+L.length;th&&[...th.children].forEach((b,i)=>b.classList.toggle('on',i===k))};
  function full(){if(document.fullscreenElement)document.exitFullscreen?.();else lb.requestFullscreen?.().catch(()=>{})}
  pct.onclick=()=>zoomC(1);one.onclick=()=>zoomC(1/fit);hb.onclick=()=>{help=!help;keys.hidden=!help};
  /* 끌기·두 손가락·두 번 누르기 */
  const P=new Map();let pin=null,drag=null,tap=0;
  stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);img.classList.remove('anim');if(P.size===2){const[a,b]=[...P.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z,m:rel({clientX:(a[0]+b[0])/2,clientY:(a[1]+b[1])/2})};drag=null}else drag={x:e.clientX,y:e.clientY,tx,ty,t:Date.now(),moved:0}});
  stage.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(pin&&P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomAt(pin.z*d/pin.d,pin.m[0],pin.m[1])}else if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved=Math.max(drag.moved,Math.hypot(dx,dy));if(stage.classList.contains('big')){tx=drag.tx+dx;ty=drag.ty+dy;draw()}}});
  const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size<2)pin=null;if(!drag||P.size)return;const dx=e.clientX-drag.x,big=stage.classList.contains('big');
   if(!big&&many&&Math.abs(dx)>60&&Date.now()-drag.t<700)show(k+(dx<0?1:-1));
   else if(drag.moved<8){const now=Date.now();if(now-tap<320){tap=0;const[px,py]=rel(e);z>1.05?zoomAt(1,0,0,1):zoomAt(2.5,px,py,1)}else{tap=now;if(e.pointerType!=='mouse'){clearTimeout(lbTapT);lbTapT=setTimeout(()=>{if(tap===now)lbUi(lb.classList.contains('idle'))},330)}}}drag=null};
  stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
  /* 휴대폰: 도구막대·화살표·캡션·썸네일은 사진 위에 떠 있다가 3초 뒤 사라진다. 사진을 한 번 누르면 다시 나온다 */
  let lbTapT=0,lbIdleT=0;const lbUi=on=>{clearTimeout(lbIdleT);lb.classList.toggle('idle',!on);if(on)lbIdleT=setTimeout(()=>{if(!help)lb.classList.add('idle')},3000)};
  if(mobDev){[bar,prev,next].forEach(x=>x&&x.addEventListener('pointerdown',()=>lbUi(1)));lb.querySelector('.fb-lbft')?.addEventListener('pointerdown',()=>lbUi(1));setTimeout(()=>lbUi(1),0)}
  stage.addEventListener('wheel',e=>{e.preventDefault();const[px,py]=rel(e);zoomAt(z*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),px,py)},{passive:false});
  /* 단축키 */
  const key=e=>{/* 창이 사라졌거나(미리보기를 닫는 등) 글 입력 칸에서 누른 키는 건드리지 않는다 */if(!lb.isConnected){lb._off&&lb._off();return}if(edt(e.target)&&!lb.contains(e.target))return;if(e.ctrlKey||e.metaKey||e.altKey)return;const big=stage.classList.contains('big'),K=e.key;let ok=1;
   if(K==='Escape'){e.preventDefault();e.stopPropagation();if(help){help=false;keys.hidden=true}else closePop();return}if(K==='+'||K==='=')zoomC(z*1.4);else if(K==='-'||K==='_')zoomC(z/1.4);else if(K==='0')zoomC(1);else if(K==='1')zoomC(1/fit);else if(K==='f'||K==='F'||K==='ㄹ')full();else if(K==='?'||K==='/'){help=!help;keys.hidden=!help}
   else if(K==='ArrowLeft'||K==='ArrowRight'){if(big){tx+=K==='ArrowLeft'?90:-90;img.classList.add('anim');draw()}else if(many)show(k+(K==='ArrowLeft'?-1:1))}else if(K==='ArrowUp'||K==='ArrowDown'){if(big){ty+=K==='ArrowUp'?90:-90;img.classList.add('anim');draw()}}
   else if(K==='PageDown'&&many)show(k+1);else if(K==='PageUp'&&many)show(k-1);else if(K==='Home'&&many)show(0);else if(K==='End'&&many)show(L.length-1);else ok=0;if(ok){e.preventDefault();e.stopPropagation()}};
  const rs=()=>layout();window.addEventListener('keydown',key,true);window.addEventListener('resize',rs);document.addEventListener('fullscreenchange',rs);
  lb._off=()=>{window.removeEventListener('keydown',key,true);window.removeEventListener('resize',rs);document.removeEventListener('fullscreenchange',rs);if(document.fullscreenElement===lb)document.exitFullscreen?.()};
  popEl=lb;root.append(lb);show(k);lb.focus()}
 function gallery(s,st,lab,quiet,pi){const n=s.images.length,S=(quiet?VS[s.id]:VS[s.id]=VO[s.id]||{k:0})||{k:0};let k=S.k%n;const im=s.images.map((p,j)=>h('img',{src:R(p),alt:lab+' '+(j+1),class:j===k?'on':'',draggable:'false',on:{click:()=>{if(!moved){S.man=true;openPics(s,pi,j,lab)}}}})),c=h('i',null,(k+1)+' / '+n);
  const mv=d=>{im[k].classList.remove('on');k=S.k=(k+d+n)%n;im[k].classList.add('on');c.textContent=(k+1)+' / '+n},by=d=>{S.man=true;mv(d)};
  const box=h('div',{class:'fb-spot fb-gal',style:st,role:'group','aria-label':lab},im,n>1?[h('button',{class:'a',type:'button','aria-label':'이전 사진',icon:'prev',on:{click:()=>by(-1)}}),h('button',{class:'b',type:'button','aria-label':'다음 사진',icon:'next',on:{click:()=>by(1)}}),c]:null);
  /* 저절로 넘기다가 화살표를 누르는 순간부터 손으로만 넘긴다 */
  if(s.auto&&n>1&&!quiet&&!calm){const iv=setInterval(()=>{if(dead||!box.isConnected||S.man)return clearInterval(iv);if(!popEl&&!document.hidden)mv(1)},Math.max(1.5,+s.sec||4)*1000)}
  return box}
 /* 손글씨: 글자만 가린 덮개를 올리고 획을 따라 지워, 쪽에 있는 진짜 글씨가 드러나게 한다 */
 function writeEl(s,st,lab,quiet){const box=h('div',{class:'fb-spot fb-write',style:st}),ok=s.cover&&(s.strokes||[]).length,V=quiet?VS[s.id]:VS[s.id]={done:!!VO[s.id]};
  if(!ok||calm||(quiet&&V))return box;if(quiet){box.append(h('img',{src:R(s.cover),alt:'',draggable:'false'}));return box}
  let hold=false,go1=null;
  const run=()=>{V.done=hold=false;go1=null;box.replaceChildren();const cv=h('canvas',{width:s.cw,height:s.ch,'aria-hidden':'true'}),g=cv.getContext('2d'),im=new Image(),pen=h('span',{class:'fb-pen','aria-hidden':'true'});pen.innerHTML='<svg viewBox="0 0 60 60"><path d="M3 57l5-15L44 6q4-4 8 0l2 2q4 4 0 8L18 52z" fill="#23262d" stroke="none"/><path d="M3 57l5-15 10 10z" fill="#d9b48a" stroke="none"/><path d="M3 57l2-6 4 4z" fill="#23262d" stroke="none"/><path d="M40 10l10 10" stroke="#e4502a" stroke-width="4"/></svg>';box.append(cv);if(s.pen!==false)box.append(pen);
   im.onload=()=>{g.drawImage(im,0,0,s.cw,s.ch);g.globalCompositeOperation='destination-out';g.lineCap=g.lineJoin='round';
    /* 획마다 길이에 비례한 시간 + 획 사이 쉼 */
    let L=0,P=0;const K=s.strokes.map(a=>{let l=0;for(let i=4;i<a.length;i+=2)l+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1]);l=Math.max(l,6);L+=l;P+=a[0];return{a,l}}),tot=(+s.secs||8)*1000,rest=Math.min(tot*.45,P),pf=P?rest/P:0,v=L/(tot-rest);let k=0,i=4,u=0,left=0,t0=0,wait=650;
    const tip=(x,y)=>{pen.style.left=x/s.cw*100+'%';pen.style.top=y/s.ch*100+'%'};tip(K[0].a[2],K[0].a[3]);
    const fr=t=>{if(dead||hold||!box.isConnected||!cv.isConnected)return;let dt=Math.min(60,t-(t0||t));t0=t;
     while(dt>.01&&k<K.length){if(wait>0){const q=Math.min(wait,dt);wait-=q;dt-=q;pen.classList.toggle('up',wait>30);continue}const a=K[k].a;g.lineWidth=a[1];
      if(i>=a.length){g.beginPath();g.moveTo(a[2],a[3]);for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1]+.01);g.lineWidth=a[1]+2;g.stroke();k++;i=4;u=0;if(K[k]){wait=K[k].a[0]*pf;tip(K[k].a[2],K[k].a[3])}continue}
      const x0=a[i-2],y0=a[i-1],x1=a[i],y1=a[i+1],d=Math.max(.5,Math.hypot(x1-x0,y1-y0)*(a.length===6?K[k].l/Math.max(.5,Math.hypot(x1-x0,y1-y0)):1)),can=v*dt,nu=Math.min(1,u+can/d);g.beginPath();g.moveTo(x0+(x1-x0)*u,y0+(y1-y0)*u);const x=x0+(x1-x0)*nu,y=y0+(y1-y0)*nu;g.lineTo(x,y+.01);g.stroke();tip(x,y);dt-=(nu-u)*d/v;u=nu;if(u>=1){i+=2;u=0}}
     if(k<K.length)requestAnimationFrame(fr);else{V.done=true;box.replaceChildren();face()}};go1=()=>{t0=0;requestAnimationFrame(fr)};go1()};im.src=R(s.cover)};
  if(!V.done)run();const face=tap(box,lab,()=>{if(V.done)return run();hold=!hold;if(!hold&&go1)go1()},()=>!V.done&&!hold);return box}
 function act(s,i,b,lab){
  track('spot_open',{book:book.slug,page:i+1,type:s.type,label:lab});
  if(s.type==='page'){if(idx[s.page]!=null)go(idx[s.page]);return}
  if(s.type==='video'){const e=s.file?{file:R(s.file)}:embed(s.url);if(!e)return toast('영상 주소가 아직 없습니다');stopAudio();
   const v=e.file?h('video',{src:e.file,controls:true,autoplay:true,playsinline:true}):h('iframe',{src:e.src,title:lab,allow:'autoplay; fullscreen; encrypted-media; picture-in-picture',referrerpolicy:'strict-origin-when-cross-origin',allowfullscreen:true});
   if(s.open==='popup')pop([v],(e.tall||s.tall)?'tall':'wide');else b.replaceWith(h('div',{class:'fb-spot fb-media',style:b.style.cssText},v));return}
  if(s.type==='audio')return playAudio(s,lab);
  if(s.type==='read')return readPop(s,lab,i);
  if(s.type==='note')return pop([s.image?h('img',{src:R(s.image),alt:''}):null,h('h2',null,s.title||lab),h('p',null,s.body||'')]);
  if(s.type==='form'){const u=safe(s.url);if(!u)return toast('신청 주소가 아직 없습니다');return pop([h('iframe',{src:u,title:lab})],'form')}
  if(s.type==='quiz')return quiz(s)}
 function quiz(s){const res=h('p',{class:'fb-res','aria-live':'polite'}),done=ok=>{res.textContent=ok?(s.ok||'정답입니다!'):(s.no||'아쉬워요. 다시 생각해 보세요.');res.style.color=ok?'#12805c':'#c2372b';track('quiz_answer',{book:book.slug,correct:ok})};let body;
  const opts=(s.options||[]).filter(Boolean);
  if(opts.length)body=opts.map((o,j)=>h('button',{type:'button',class:'fb-opt',on:{click:e=>{const ok=j===+(s.answer||0);e.currentTarget.classList.add(ok?'ok':'no');done(ok)}}},o));
  else{const t=h('input',{class:'fb-q','aria-label':'정답 입력',placeholder:'정답을 입력하세요'}),n=v=>v.replace(/\s/g,'').toLowerCase();const f=()=>done((s.answerText||'').split(',').some(a=>n(a)&&n(a)===n(t.value)));t.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')f();if(e.key==='Escape')closePop()});body=[t,h('button',{type:'button',class:'fb-btn k',on:{click:f}},'정답 확인')]}
  pop([h('h2',null,s.q||'퀴즈'),body,res])}
 /* ---- 팝업·알림·소리 ---- */
 let popEl=null,popBack=null;
 let popAfter=null;function closePop(keep){keep=keep===true||keep===1;/* 닫기 단추는 클릭 이벤트를 넘기므로 참/1일 때만 ‘기록 그대로 두기’ */let aft=null;if(popEl){if(popAfter&&popAfter.el===popEl)aft=popAfter.fn;popAfter=null;popEl._off&&popEl._off();popEl.remove();popEl=null;popBack&&popBack.isConnected&&popBack.focus()}if(!keep&&!aft&&popHist){popHist=false;skipPop++;try{history.back()}catch(e){skipPop--}}if(aft)setTimeout(aft)}
 /* 휴대폰 뒤로가기로 창만 닫는다: 창을 열 때 기록을 하나 쌓고, 뒤로가기가 오면 창을 닫는다 */
 let popHist=false,skipPop=0;const markPop=()=>{if(popHist)return;try{history.pushState({fbpop:1},'');popHist=true}catch(e){}};
 window.addEventListener('popstate',()=>{if(skipPop){skipPop--;/* 창을 닫으며 쌓았던 기록을 지운 것: 주소의 쪽 번호가 창을 열 때의 쪽으로 돌아가 있으므로 지금 보는 쪽으로 고쳐, 책이 엉뚱한 쪽으로 넘어가지 않게 한다 */if(opt.hash){try{history.replaceState(null,'','#p'+(cur+1))}catch(e){}}return}if(popHist||popEl){popHist=false;closePop(1)}});
 function pop(kids,cls){closePop(1);hideTip();markPop();popBack=document.activeElement;const x=btn('x','닫기 (Esc)',closePop,'fb-x');popEl=h('div',{class:'fb-pop',on:{click:e=>{if(e.target===popEl)closePop()}}},h('div',{class:'fb-dlg '+(cls||''),role:'dialog','aria-modal':'true'},x,kids));
  /* Esc로 창만 닫고 뷰어로 돌아간다(편집기 미리보기에서도 미리보기 전체가 닫히지 않게 먼저 받는다) */
  const esc=e=>{if(!popEl.isConnected){window.removeEventListener('keydown',esc,true);return}if(e.key==='Escape'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();closePop()}};window.addEventListener('keydown',esc,true);popEl._off=()=>window.removeEventListener('keydown',esc,true);root.append(popEl);x.focus()}
 /* 뺀 곳이 있는 글 상자: 남은 칸만 누를 수 있고, 테두리는 남은 칸의 바깥 둘레만 그린다 */
 function readShape(s){const badge=(x,y)=>h('span',{class:'fb-rb','aria-hidden':'true',style:x==null?'':`right:calc(${(1-x)*100}% + .6cqw);top:calc(${y*100}% + .6cqw)`},h('i',{icon:'read',style:'display:contents'}));if(!s.cut||!s.cut.length)return[badge()];
  /* 상자 가장자리에 가까운 변은 가장자리에 붙이고, 아주 가까운 선끼리는 하나로: 가는 띠가 남아 줄처럼 보이지 않게 */const sn=(v,e)=>v<e?0:v>1-e?1:v,C=s.cut.map(c=>{const x=sn((c[0]-s.x)/s.w,.025),y=sn((c[1]-s.y)/s.h,.02),X=sn((c[0]+c[2]-s.x)/s.w,.025),Y=sn((c[1]+c[3]-s.y)/s.h,.02);return[x,y,X,Y].map(v=>Math.max(0,Math.min(1,v)))}),U=a=>{const o=[];for(const v of [0,1,...a].sort((p,q)=>p-q))if(!o.length||v-o[o.length-1]>.015)o.push(v);else if(v===1)o[o.length-1]=1;return o},X=U(C.flatMap(c=>[c[0],c[2]])),Y=U(C.flatMap(c=>[c[1],c[3]])),free=(i,j)=>i>=0&&j>=0&&i<X.length-1&&j<Y.length-1&&!C.some(c=>{const x=(X[i]+X[i+1])/2,y=(Y[j]+Y[j+1])/2;return x>c[0]&&x<c[2]&&y>c[1]&&y<c[3]});
  const kids=[],P=[],F=v=>(v*1000).toFixed(1);let bx=null;for(let j=0;j<Y.length-1;j++){for(let i=0;i<X.length-1;i++){if(!free(i,j))continue;if(!bx||bx[2]==null&&0)0;let k=i;while(free(k+1,j))k++;kids.push(h('span',{class:'fb-rc',style:`left:${X[i]*100}%;top:${Y[j]*100}%;width:${(X[k+1]-X[i])*100}%;height:${(Y[j+1]-Y[j])*100}%`}));if(!bx)bx=[X[k+1],Y[j]];i=k}}
  for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++){if(!free(i,j))continue;if(!free(i,j-1))P.push(`M${F(X[i])} ${F(Y[j])}H${F(X[i+1])}`);if(!free(i,j+1))P.push(`M${F(X[i])} ${F(Y[j+1])}H${F(X[i+1])}`);if(!free(i-1,j))P.push(`M${F(X[i])} ${F(Y[j])}V${F(Y[j+1])}`);if(!free(i+1,j))P.push(`M${F(X[i+1])} ${F(Y[j])}V${F(Y[j+1])}`)}
  const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('viewBox','0 0 1000 1000');sv.setAttribute('preserveAspectRatio','none');sv.setAttribute('class','fb-ro');sv.setAttribute('aria-hidden','true');const pa=document.createElementNS('http://www.w3.org/2000/svg','path');pa.setAttribute('d',P.join(''));pa.setAttribute('vector-effect','non-scaling-stroke');sv.append(pa);return[...kids,sv,badge(bx?bx[0]:1,bx?bx[1]:0)]}
 /* 꼬리표: 마우스를 따라다니며 누르면 크게 읽을 수 있다고 알린다 */
 let tipEl=null,introDone=false,introT;
 const tipNode=t=>h('div',{class:'fb-ctip',role:'tooltip'},h('i',{icon:'read',style:'display:contents'}),h('span',null,t));
 /* 편집기가 화면 전체를 zoom(글자 크기 %)하면 화면 좌표와 CSS px가 어긋난다. k로 CSS px로 바꾼다 */
  const zk2=R0=>(root.offsetWidth/R0.width)||1;
  function place(el,x,y){const R0=root.getBoundingClientRect(),k=zk2(R0),w=el.offsetWidth/k,hh=el.offsetHeight/k;let l=x-R0.left+16,t=y-R0.top+20;if(l+w>R0.width-8)l=x-R0.left-w-12;if(t+hh>R0.height-8)t=y-R0.top-hh-14;el.style.left=Math.max(8,l)*k+'px';el.style.top=Math.max(8,t)*k+'px'}
 /* 쪽 이동 꼬리표는 가리키는 항목을 덮지 않게 그 상자 바로 아래(자리가 없으면 위, 그것도 없으면 옆)에 둔다 */
  function placeOut(el,x,anc){const R0=root.getBoundingClientRect(),k=zk2(R0),b=anc.getBoundingClientRect(),w=el.offsetWidth/k,hh=el.offsetHeight/k,g=8;let l=Math.min(Math.max(x-R0.left-w/2,8),R0.width-w-8),t;
    const BOT=Math.min(R0.bottom,innerHeight),TOP=Math.max(R0.top,0);if(b.bottom+g+hh<=BOT-8)t=b.bottom-R0.top+g;else if(b.top-g-hh>=TOP+8)t=b.top-R0.top-g-hh;else{t=Math.min(Math.max(b.top-R0.top,8),R0.height-hh-8);l=b.right+g+w<=R0.right-8?b.right-R0.left+g:Math.max(8,b.left-R0.left-g-w)}
    el.style.left=l*k+'px';el.style.top=Math.max(8,t)*k+'px'}
  function showTip(e,k,make,anc){if(popEl||moved)return hideTip();k=k||'read';if(!hints&&(k==='read'||k==='pic'))return hideTip();if(tipEl&&tipEl._k!==k)hideTip();if(!tipEl){tipEl=make?make():tipNode('누르면 글을 크게 읽을 수 있어요');tipEl._k=k;root.append(tipEl)}anc?placeOut(tipEl,e.clientX,anc):place(tipEl,e.clientX,e.clientY)}
 /* 쪽 이동 꼬리표: 목차의 작은 글씨를 키우지 않아도 읽히게, 항목 이름과 쪽 번호를 보여 준다 */
 function goTip(s){const n=s.to||(idx[s.page]!=null?idx[s.page]+1:''),t=String(s.label||'').replace(/\s*\(\d+쪽\)\s*$/,'').replace(/^사진:\s*/,'')||'이 쪽으로 가기';return h('div',{class:'fb-ctip go',role:'tooltip',style:/^#[0-9a-f]{6}$/i.test(s.color||'')?'--fx:'+s.color:null},h('span',{class:'fb-gt'},h('span',{class:'fb-g1'},s.kick?String(s.kick):t),s.kick?h('span',{class:'fb-g2'},t):s.sub?h('span',{class:'fb-g2'},String(s.sub)):null),n!==''?h('b',{class:'fb-gn'},n+'쪽',h('i',{icon:'next',style:'display:contents'})):null)}
 function hideTip(){tipEl&&tipEl.remove();tipEl=null}
 /* 손가락으로 보는 기기: 마우스가 없으니 처음 나온 글 상자 위에 말풍선을 한 번 띄운다 */
 function touchIntro(b){if(!hints||introDone||!matchMedia('(hover:none)').matches)return;introDone=true;clearTimeout(introT);introT=setTimeout(()=>{if(!b.isConnected||popEl||dead)return;const r=b.getBoundingClientRect(),el=tipNode('글을 누르면 크게 읽을 수 있어요');el.classList.add('pin');root.append(el);const R0=root.getBoundingClientRect();el.style.left=Math.max(8,Math.min(R0.width-el.offsetWidth-8,r.left-R0.left+r.width/2-el.offsetWidth/2))+'px';el.style.top=Math.max(8,r.top-R0.top+Math.min(r.height*.3,60))+'px';const off=()=>{el.remove();root.removeEventListener('pointerdown',off,true)};root.addEventListener('pointerdown',off,true);setTimeout(off,4500)},900)}
 /* 글 크게 읽기: 지면의 글을 명조로 크게 늘어놓는다. 글자 크기는 이 기기에 기억한다 */
 /* 글 속 서식: [굵게]…[/굵게] [크게] [작게] [고딕] [명조] [밑줄] [색=#c0392b]. 닫지 않으면 문단 끝까지 */
 const FM={'굵게':'fb-fb','크게':'fb-fl','작게':'fb-fs','고딕':'fb-fg','명조':'fb-fm','밑줄':'fb-fu','색':'fb-fc'};
 function fmt(t){const top=document.createDocumentFragment(),st=[{n:null,el:top}],re=/\[(\/?)(굵게|크게|작게|고딕|명조|밑줄|색)(?:=(#[0-9a-fA-F]{3,6}))?\]/g;let i=0,m;const txt=x=>x&&st[st.length-1].el.append(x);
  while(m=re.exec(t)){txt(t.slice(i,m.index));i=re.lastIndex;if(m[1]){const k=st.map(x=>x.n).lastIndexOf(m[2]);if(k>0)st.length=k;continue}const e=h('span',{class:FM[m[2]]});if(m[3])e.style.color=m[3];st[st.length-1].el.append(e);st.push({n:m[2],el:e})}txt(t.slice(i));return top}
 let fontOn=0,rsz=null;const RS=[15,17,19,21,24,27,31];
 /* 글 확대 창 안의 사진: [사진=상자id/번호] 줄 → 사진 도구로 지정한 그 사진(캡션 포함). [사진=a/1,b/2,c/1]은 한 줄에 나란히(최대 3장, 높이를 맞춤). 누르면 크게 */
 function rdPic(m,back){const L=[];for(const it of m[1].split(',').slice(0,3)){const q=it.trim().match(/^([^\/]+)(?:\/(\d+))?$/);if(!q)continue;let g=null;for(const p of pages){g=(p.spots||[]).find(x=>x.id===q[1]&&x.type==='gallery');if(g)break}const j=Math.max(0,(+q[2]||1)-1),im=g&&(g.images||[])[j];if(im)L.push({src:R(im),cap:(g.caps||[])[j]||''})}if(!L.length)return null;
  const open=(e,k)=>{const sc=(x=>{for(;x&&x!==document.body;x=x.parentElement)if(x.scrollHeight>x.clientHeight+2&&/auto|scroll/.test(getComputedStyle(x).overflowY))return x})(e.currentTarget),top=sc?sc.scrollTop:0;lightbox(L,k,L[k].cap||'사진');if(back)popAfter={el:popEl,fn:()=>{back();const a=popEl&&popEl.querySelector('.fb-rtx');for(let x=a;x&&x!==popEl.parentElement;x=x.parentElement)if(x.scrollHeight>x.clientHeight+2&&/auto|scroll/.test(getComputedStyle(x).overflowY)){x.scrollTop=top;break}}}};
  const fig=(o,k)=>{const f=h('figure',{class:'fb-rfig'},h('img',{src:o.src,alt:o.cap||'사진',loading:'lazy',draggable:'false',on:{click:e=>open(e,k),load:e=>{const i=e.target;if(i.naturalHeight)f.style.flex=(i.naturalWidth/i.naturalHeight).toFixed(4)+' 1 0'}}}),o.cap?h('figcaption',null,o.cap):null);return f};
  return L.length===1?fig(L[0],0):h('div',{class:'fb-rrow n'+L.length},L.map(fig))}
 function readPop(s,lab,pi){const again=()=>readPop(s,lab,pi);if(!fontOn){fontOn=1;const u=opt.fontCss||R('fonts/myeongjo.css');if(/^\s*@font-face/.test(u||'')){const st=document.createElement('style');st.textContent=u;document.head.append(st)}else if(u)document.head.append(h('link',{rel:'stylesheet',href:u}))}
  if(rsz==null){let v=null;try{v=localStorage.getItem('fb-read-size')}catch(e){}rsz=v!=null&&+v>=0&&+v<RS.length?+v:root.classList.contains('fb-narrow')?2:3}
  const G=readGroup(s);if(G){const f=G[0];lab=f.s.title||f.s.label||lab;s=f.s;pi=f.pi}const txt=(G?G.map(o=>[o.s.jc?'\n':'\n\n',(o.s.text||'').replace(/\r/g,'').replace(/^(?:[ \t]*\n)+/,'').trimEnd()]).filter(x=>x[1]).map((x,k)=>(k?x[0]:'')+x[1]).join(''):(s.text||'').replace(/\r/g,'').replace(/^(?:[ \t]*\n)+/,'').trimEnd()),art=h('div',{class:'fb-rtx',lang:'ko'},txt?txt.split(/\n[ \t]*\n+/).flatMap(t=>{t=t.replace(/^(?:[ \t]*\n)+/,'').trimEnd();/* ‘#’으로 시작하는 줄이 이어지면 한 제목 안에서 줄만 바꾼다 */const o=[];for(const l of t.split('\n')){const pm=l.match(/^\s*\[사진=([^\]]+)\]\s*$/);if(pm){o.push({pic:pm});continue}const hd=/^\s*#/.test(l),v=(hd?l.replace(/^\s*#\s*/,''):l.replace(/^[ \t\u3000]+/,m=>m.replace(/\t/g,'    ').replace(/\u3000/g,'  ').replace(/ /g,'\u00a0'))).replace(/(\S)((?: |\t){2,}|\t)/g,(m,c,b)=>{/* 줄 중간의 빈칸 여러 개(탭은 4칸)도 그대로 보이게: 마지막 한 칸만 보통 빈칸으로 두어 줄은 바뀔 수 있게 한다 */const n=b.replace(/\t/g,'    ').length;return c+'\u00a0'.repeat(n-1)+' '}),e=o[o.length-1];if(e&&e.hd===hd)e.t.push(v);else o.push({hd,t:[v]})}return o.map(g=>g.pic?rdPic(g.pic,again):h(g.hd?'h3':'p',null,fmt(g.t.join('\n'))))}):h('p',null,'글이 아직 없습니다.')),
   z=d=>{rsz=Math.max(0,Math.min(RS.length-1,rsz+d));art.style.fontSize=RS[rsz]+'px';art.style.lineHeight=Math.round(RS[rsz]*1.95)+'px';mi.disabled=!rsz;pl.disabled=rsz>=RS.length-1;try{localStorage.setItem('fb-read-size',rsz)}catch(e){}},
   mi=h('button',{type:'button',class:'fb-rz','aria-label':'글자 작게',title:'글자 작게',on:{click:()=>z(-1)}},'가',h('i',{icon:'minus',style:'display:contents'})),pl=h('button',{type:'button',class:'fb-rz','aria-label':'글자 크게',title:'글자 크게',on:{click:()=>z(1)}},'가',h('i',{icon:'plus',style:'display:contents'}));
  /* 같은 화면의 글 상자가 여럿이면 앞뒤 글을 이어서 읽는 단추 */
  const sq=readSeg(s),k=sq.findIndex(o=>sameRead(o.s,s)),nm=o=>{const t=o.s.title||o.s.label||'글';return t+(o.pi!==pi&&!t.includes((o.pi+1)+'쪽')?` · ${o.pi+1}쪽`:'')},to=o=>{if(viewOf(o.pi)!==viewOf(cur))go(o.pi,true);readPop(o.s,o.s.title||o.s.label||'글',o.pi)},
   pv=k>0?h('button',{type:'button',class:'fb-rgo prev',on:{click:()=>to(sq[k-1])}},h('i',{icon:'prev',style:'display:contents'}),h('span',null,h('b',null,'이전 글 이어서 읽기'),h('small',null,nm(sq[k-1])))):null,
   nx=k>=0&&k<sq.length-1?h('button',{type:'button',class:'fb-rgo next',on:{click:()=>to(sq[k+1])}},h('span',null,h('b',null,'다음 글 이어서 읽기'),h('small',null,nm(sq[k+1]))),h('i',{icon:'next',style:'display:contents'})):null;
  if(pv)art.prepend(pv);if(nx)art.append(nx);
  pop([h('div',{class:'fb-rhd'},h('h2',null,s.title||lab),sq.length>1&&k>=0?h('span',{class:'fb-rno'},(k+1)+' / '+sq.length):null,h('div',{class:'fb-rtool'},mi,pl)),h('div',{class:'fb-rsc',tabindex:'0'},art)],'read');popEl.classList.add('rd');z(0)}
 let tt;function toast(m){root.querySelector('.fb-toast')?.remove();const t=h('div',{class:'fb-toast',role:'status'},m);root.append(t);clearTimeout(tt);tt=setTimeout(()=>t.remove(),2400)}
 let au=null,auBar=null;
 function stopAudio(){if(au){au.pause();au=null}try{speechSynthesis.cancel()}catch(e){}auBar&&auBar.remove();auBar=null}
 function playAudio(s,lab){stopAudio();dubStop&&dubStop();const text=s.text||(s.read?s.read.map(id=>pages[idx[id]]?.text||'').join('\n'):'');
  if(s.file){au=new Audio(R(s.file));au.onended=stopAudio;au.play().catch(()=>toast('소리를 재생할 수 없습니다'))}
  else if(text&&window.speechSynthesis){/* 긴 글은 끊겨서 문장 단위로 나눠 읽는다 */const parts=text.match(/[^.!?。\n]+[.!?。]?/g)||[text];parts.forEach((t,k)=>{const u=new SpeechSynthesisUtterance(t.trim());u.lang='ko-KR';if(k===parts.length-1)u.onend=stopAudio;speechSynthesis.speak(u)})}
  else return toast('소리 파일이 아직 없습니다');
  auBar=h('div',{class:'fb-play'},h('span',null,lab),h('button',{type:'button',on:{click:stopAudio}},'멈춤'));stage.append(auBar)}
 /* ---- 그리기 ---- */
 function side(which,i,quiet){if(i==null)return null;const e=h('div',{class:'fb-side',style:(which==='l'?'left:0':'left:50%')+';width:50%'},pageEl(i,quiet),h('div',{class:'fb-gut '+which}));return e}
 function shift(v){const[a,b]=viewPages(v);return a==null?'-25% 0':b==null?'25% 0':'0 0'}
 function shadow(v){const[a,b]=viewPages(v);return h('div',{class:'fb-shadow',style:a==null?'left:50%;width:50%':b==null?'left:0;width:50%':'left:0;width:100%'})}
 /* 남은 책장: 펼친 만큼 왼쪽(앞)에는 책장이 쌓이고 오른쪽(뒤)에는 줄어든다. 바깥 옆과 아래에 종이 가장자리가 겹쳐 보인다 */
 function stacks(v){if(!fxReal||!spread)return[];const[a,b]=viewPages(v),o=[],T=k=>Math.min(bw*.013,Math.max(k>0?1.6:0,k*.24));
  const mk=(sd,k)=>{const d=T(k);if(d<.5)return;o.push(h('div',{class:'fb-stk '+sd,style:`${sd==='l'?'right':'left'}:100%;width:${d}px;--d:${d}px`}),h('div',{class:'fb-stk b '+sd,style:`--d:${d}px`}))};
  if(a!=null)mk('l',Math.ceil(a/2));if(b!=null)mk('r',Math.ceil((N-1-b)/2));
  /* 닫힌 책(표지·뒤표지만 보일 때): 책등 쪽 가장자리에 둥근 책등 */
  const D=T(Math.ceil(N/2));if(a==null&&b!=null)o.push(h('div',{class:'fb-spc l',style:`right:50%;width:${D}px`}));if(b==null&&a!=null)o.push(h('div',{class:'fb-spc r',style:`left:50%;width:${D}px`}));return o}
 let shown='';
 function paint(){if(dead)return;busy=null;bookEl.querySelectorAll('video').forEach(v=>v.pause());dubStop=null;VO=VS;VS={};paintNo++;bookEl.textContent='';shown=spread+'|'+cur;const v=viewOf(cur);
  if(spread){const[a,b]=viewPages(v);bookEl.style.translate=shift(v).replace(' 0','')+' 0';for(const e of[...stacks(v),shadow(v),side('l',a),side('r',b)])e&&bookEl.append(e)}
  else{bookEl.style.translate='0 0';trackEl=h('div',{class:'fb-track'});for(const d of[-1,0,1]){const i=cur+d;if(i>=0&&i<N)trackEl.append(h('div',{class:'fb-cell',style:`left:${d*gap()}px`},pageEl(i,d!==0)))}bookEl.append(trackEl)}
  snaps={};for(let d=-2;d<=4;d++){const p=pages[cur+d];if(p){const m=new Image();m.src=R(p.src)}}hdUp()}
 let trackEl=null;const gap=()=>Math.max(bw,W)+16;
 function layout(){if(dead)return;W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;const narrow=root.clientWidth<700;root.classList.toggle('fb-narrow',narrow);if(narrow!==(jumpEl.parentNode===stage))narrow?stage.append(jumpEl):bar.querySelector('.fb-num').after(jumpEl);
  landFit=coarse&&H<560&&W>H*1.15&&mode!=='two';if(landFit&&!hid0){hid0=1;root.classList.add('fb-hide');requestAnimationFrame(layout)}spread=!landFit&&N>1&&(mode==='two'||(mode==='auto'&&W>=600&&W>H*1.02));
  const pad=narrow?8:22,k=spread?2:1;bh=Math.min(H-pad*2,(W-pad*2)/(AR*k));bw=bh*AR*k;bookEl.style.width=bw+'px';bookEl.style.height=bh+'px';bookEl.style.margin=`${-bh/2}px 0 0 ${-bw/2}px`;
  const ml=spread?'한 쪽씩 보기':'두 쪽씩 보기';bMode.innerHTML=svg(spread?'one':'two');bMode.title=ml;bMode.setAttribute('aria-label',ml);setZoom(1,0,0);if(landFit)requestAnimationFrame(fitW);if(!busy&&shown===spread+'|'+cur&&bookEl.firstChild){if(!spread)[...trackEl.children].forEach(c=>{const l=parseFloat(c.style.left);c.style.left=Math.sign(l)*gap()+'px'})}else paint();sync()}
 /* 휴대폰 가로 보기: 한 쪽을 화면 폭에 맞춰 크게 보이고 위아래로 훑어 읽는다(좌우로 밀면 넘김) */
 function fitW(){if(!landFit||!bw)return;const k=(W-16)/bw;if(k>1.02)setZoom(k,0,1e6)}
 /* 휴대폰에서 요소 표시(돋보기·테두리)는 쪽을 넘길 때 잠깐만 보인다 */
 let cueT=0;function cue(){if(!coarse)return;root.classList.remove('fb-cue');clearTimeout(cueT);if(!hints)return;void root.offsetWidth;root.classList.add('fb-cue');cueT=setTimeout(()=>root.classList.remove('fb-cue'),2600)}
 function sync(){const v=viewPages(viewOf(cur)).filter(i=>i!=null).map(i=>i+1);if(document.activeElement!==num)num.value=v.join('-');prog.value=v[0];prog.style.setProperty('--v',(N>1?(v[0]-1)/(N-1)*100:0)+'%');prog.setAttribute('aria-valuetext',v.join('-')+'쪽');bp.disabled=viewOf(cur)<=0;bn.disabled=viewOf(cur)>=views()-1;jumps.forEach(([i,b])=>b.disabled=viewOf(i)===viewOf(cur))}
 function step(d){const v=Math.max(0,Math.min(views()-1,viewOf(cur)+d)),i=viewPages(v).find(i=>i!=null);if(i!=null&&v!==viewOf(cur))go(i)}
 function finish(){if(busy){busy.cancel?.();paint()}}
 function go(i,fast){hideTip();i=+i;if(!(i>=0&&i<N))return;finish();const v0=viewOf(cur),v1=viewOf(i);const was=cur;cur=i;if(v0===v1){sync();return}
  if(z>1)setZoom(1,0,0);const d=v1>v0?1:-1;sync();after();if(landFit)setTimeout(fitW,fast||calm||opt.still||!curly?30:1000);
  if(fast||calm||opt.still){paint();return}
  if(!curly){if(spread||Math.abs(i-was)>1)paint();else slide(d);flipSound();return}
  flipSound(viewPages(v0).includes(null)||viewPages(v1).includes(null));play(curl(d,v0,v1),0,950*SLOW,null)}
 /* ---- 휘는 종이: 쪽을 세로 띠로 나눠 바깥쪽이 먼저 들리도록 띠마다 다른 각도를 준다 ---- */
 const curly=book.flip!=='plain';
 /* 점검용: 주소에 ?slow=8 이면 넘김을 8배 느리게 */
 const QS=(()=>{try{return new URLSearchParams(location.search)}catch(e){return new URLSearchParams()}})(),SLOW=Math.max(1,Math.min(30,+QS.get('slow')||1));
 function curl(d,v0,v1){
  const fwd=d>0,pw=spread?bw/2:bw,hx=spread?pw:0,n=pw<420?14:20,w=pw/n,A=viewPages(v0),B=viewPages(v1);let F,K,base;
  if(spread){const[a0,b0]=A,[a1,b1]=B;F=fwd?b0:b1;K=fwd?a1:a0;base=[side('l',fwd?a0:a1,1),side('r',fwd?b1:b0,1)]}
  else{F=fwd?A[0]:B[0];K=null;base=[h('div',{class:'fb-side',style:'left:0;width:100%'},pageEl(fwd?B[0]:A[0],1))]}
  snapLive();shown='';bookEl.textContent='';bookEl.style.perspective=pw*6+'px';
  for(const e of stacks(v0))bookEl.append(e);for(const e of base)if(e){bookEl.append(h('div',{class:'fb-shadow',style:e.style.cssText}),e)}
  /* 표지를 넘길 때 책등(두께): 접히는 자리에 책 두께만큼 그늘진 띠 */
  const cov=spread&&fxReal&&(viewPages(v0).includes(null)||viewPages(v1).includes(null)),D=Math.max(3,Math.min(bw*.013,Math.ceil(N/2)*.24)),spn=cov?h('div',{class:'fb-spn '+(viewPages(v0)[0]==null||viewPages(v1)[0]==null?'r':'l'),style:`left:${viewPages(v0)[0]==null||viewPages(v1)[0]==null?hx-D:hx}px;width:${D}px`}):null;if(spn)bookEl.append(spn);
  const sl=h('div',{class:'fb-cast',style:`left:0;width:${hx}px`}),sr=h('div',{class:'fb-cast',style:`left:${hx}px;width:${pw}px`});bookEl.append(sl,sr);
  const sheet=(i,g)=>{const e=h('div',{class:'fb-sheet',style:`width:${pw}px`},i==null?null:pageEl(i,1),spread?h('div',{class:'fb-gut '+g}):null);e.querySelectorAll('img').forEach(m=>m.decoding='sync');return e};
  const pf=sheet(F,'r'),pk=sheet(K,'l'),leaf=h('div',{class:'fb-leaf',style:`left:${hx}px;width:${pw}px;transform-origin:0 50% 0`}),S=[];
  /* 띠끼리 10px 겹친다(맨 바깥 띠는 겹칠 이웃이 없어 그대로; 비스듬히 꼬일 때 띠 위아래 끝이 벌어지는 만큼 더 겹친다): 크롬은 뒷면이 보이는 띠의 가장자리를 흐리게 그려, 겹침이 얇으면 이전 쪽으로 넘길 때 띠마다 흰 세로줄이 보였다(사용자 크롬 일반 창에서 0.8·3px은 줄, 6px은 없음) */for(let i=0;i<n;i++){const ov=i<n-1?10:0,sw=w+ov,f=pf.cloneNode(true),k=pk.cloneNode(true);f.style.left=-i*w+'px';k.style.left=(i+1)*w-pw+ov+'px';const lf=h('div',{class:'fb-lit'}),lk=h('div',{class:'fb-lit'}),e=h('div',{class:'fb-strip',style:`width:${sw}px`},h('div',{class:'fb-face'},f,lf),h('div',{class:'fb-face back'},k,lk));leaf.append(e);S.push([e,lf,lk])}
  bookEl.append(leaf);drawSnaps();
  const TW=fxReal?(fwd?1:-1)*.15:0,/* 아래 귀퉁이가 먼저 들리며 넘어간다 */LAG=fxReal?.7:.62,END=Math.PI*(spread?1:.64),ang=(k,s)=>{const t=Math.max(0,Math.min(1,k*(1+LAG)-LAG*(1-s))),e=(1-Math.cos(Math.PI*t))/2;return END*(fwd?e:1-e)};
  /* 왼쪽 위에서 비추는 빛: 기울면 어두워지고 빛을 마주 보면 살짝 밝아진다 */
  const tone=l=>{const v=.94-l;return v>0?`rgba(22,18,12,${Math.min(.4,v*.42).toFixed(3)})`:`rgba(255,255,255,${Math.min(.35,-v*5).toFixed(3)})`};
  const num=v=>{const[a,b]=viewPages(v);return!spread?0:a==null?-25:b==null?25:0},q0=num(v0),q1=num(v1);
  return{pw,set(k){let x=0,z=0,hi=0,lo=0,top=0;for(let i=0;i<n;i++){const t=ang(k,(i+.5)/n),c=Math.cos(t),s=Math.sin(t);S[i][0].style.transform=`translate3d(${x}px,0,${z+.5+i*.08}px) rotateY(${-t}rad)`;/* 띠마다 깊이를 조금씩 달리한다: 거의 평평할 때 모든 띠의 깊이가 같으면 크롬이 그리는 차례를 뒤바꿔(뒷면일 때) 겹친 곳이 세로줄로 보인다 */
    const u=ang(k,i/n),v=ang(k,(i+1)/n),lu=.34*Math.sin(u)+.94*Math.cos(u),lv=.34*Math.sin(v)+.94*Math.cos(v);S[i][1].style.background=`linear-gradient(to right,${tone(lu)} 0,${tone(lv)} ${w}px)`;S[i][2].style.background=`linear-gradient(to left,${tone(-lu)} 0,${tone(-lv)} ${w}px)`;/* 명암은 띠 본래 폭(w)에 맞추고 겹친 곳은 끝 색을 이어 준다: 띠 전체 폭에 펼치면 겹친 곳의 명암이 옆 띠와 달라 세로줄이 보인다 */
    x+=w*c;z+=w*s;hi=Math.max(hi,x);lo=Math.min(lo,x);top=Math.max(top,z)}
   const up=top/pw,dk=.42*Math.sqrt(up),cast=(e,r,dir)=>{const p=r/pw*100;e.style.background=r>1&&up>.001?`linear-gradient(to ${dir},rgba(0,0,0,${dk}) 0,rgba(0,0,0,${dk*.75}) ${p*.85}%,transparent ${p+6+up*34}%)`:'none'};if(!spread||base[1])cast(sr,hi,'right');if(spread&&base[0])cast(sl,-lo,'left');
   if(!spread){const g=fwd?1-k:k;leaf.style.opacity=Math.min(1,g/.12)}
   /* 비스듬히 꼬임: 책장 전체를 책등(접히는 자리) 기준으로 기울인다. 띠마다 따로 기울이지 않아 띠 사이가 벌어지지 않는다.
      들린 쪽(z)과 바깥 쪽(x)일수록 아래로 내려가 아래 귀퉁이가 먼저 넘어가는 모양 */
   if(TW){const q=Math.sin(Math.PI*k);leaf.style.transform=`matrix3d(1,${(TW*q*.9).toFixed(4)},0,0,0,1,0,0,0,${(Math.abs(TW)*q*.9).toFixed(4)},1,0,0,0,0,1)`}
   if(spn)spn.style.opacity=Math.min(1,2.4*Math.sin(Math.PI*k)).toFixed(3);
   const m=(1-Math.cos(Math.PI*k))/2;bookEl.style.translate=q0+(q1-q0)*m+'% 0'}}}
 function play(c,from,ms,back){const tok={cancel(){cancelAnimationFrame(tok.r);clearTimeout(tok.t)}},to=back?0:1;busy=tok;c.set(from);let t0=0;const end=()=>{if(busy===tok){tok.cancel();paint()}};tok.t=setTimeout(end,ms+500);
  const fr=t=>{if(busy!==tok)return;t0=t0||t;const u=Math.min(1,(t-t0)/ms),e=from?1-Math.pow(1-u,2.2):u<.5?2*u*u*.6+u*.4:1-(2*(1-u)*(1-u)*.6+(1-u)*.4);c.set(from+(to-from)*e);if(u<1)tok.r=requestAnimationFrame(fr);else end()};tok.r=requestAnimationFrame(fr)}
 function slide(d,from){const tok={cancel(){clearTimeout(tok.t)}};busy=tok;const tr=trackEl;tr.style.transition='transform .28s ease-out';tr.style.transform=`translateX(${-d*gap()}px)`;tok.t=setTimeout(()=>{if(busy===tok)paint()},300)}
 let quietHash=false;
 let tipT=0;function tipFlash(){root.classList.add('fb-tipon');clearTimeout(tipT);tipT=setTimeout(()=>root.classList.remove('fb-tipon'),3500)}
  function after(){const n=cur+1;cue();tipFlash();fsHint();live.textContent=n+'쪽';if(panel==='toc'||panel==='text'||panel==='grid')fillPanel();track('page_view_flip',{book:book.slug,page:n});if(opt.hash){try{history.replaceState(null,'','#p'+n)}catch(e){}}opt.onPage&&opt.onPage(cur)}
 /* ---- 전체 화면 안내: 컴퓨터에서 전체 화면이 아니면 표지에는 큰 안내, 다른 쪽에는 구석에 작은 안내. 전체 화면에 들어가면 끝내는 키를 잠깐 알린다 ---- */
 const fsMac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent||''),fsKey=fsMac?'⌃⌘F':'F11',fsTitle=[book.title,book.issue].filter(Boolean).join(' ')||'이 책';
 let fsB=null,fsC=null,fsWas=null,fsT=0,fsShut=false,fsBigDone=false,fsBigT=0,fsChip0=0,fsChipDone=false,fsChipT=0;try{fsShut=sessionStorage.getItem('fb-fs-off')==='1'}catch(e){}
 const isFs=()=>!!document.fullscreenElement||matchMedia('(display-mode: fullscreen)').matches||(Math.abs((window.outerHeight||0)-screen.height)<=2&&Math.abs((window.outerWidth||0)-screen.width)<=2&&Math.abs(innerHeight-screen.height)<=2);
 /* 큰 안내는 지면을 가리지 않는 빈 곳(오른쪽 → 왼쪽 → 아래)에 둔다. 자리가 없으면 큰 안내 없이 작은 안내만 */
 function fsPlace(){const R0=root.getBoundingClientRect(),k=(root.offsetWidth/R0.width)||1,P=[...root.querySelectorAll('.fb-page')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>60&&r.height>60&&r.right>R0.left&&r.left<R0.right);if(!P.length||R0.width<100)return 'wait';
  const L=Math.min(...P.map(r=>r.left)),T=Math.min(...P.map(r=>r.top)),Rt=Math.max(...P.map(r=>r.right)),B=Math.max(...P.map(r=>r.bottom)),bar=root.querySelector('.fb-bar'),bt=bar&&!root.classList.contains('fb-hide')?bar.getBoundingClientRect().top:R0.bottom,g=16;
  const put=(x,y)=>{fsB.style.left=(x-R0.left)*k+'px';fsB.style.top=(y-R0.top)*k+'px'};
  fsB.classList.add('side');let w=fsB.offsetWidth/k,hh=fsB.offsetHeight/k;
  if(R0.right-Rt>=w+g*2){put(Rt+g,Math.max(T,B-hh));return true}
  if(L-R0.left>=w+g*2){put(L-g-w,Math.max(T,B-hh));return true}
  fsB.classList.remove('side');w=fsB.offsetWidth/k;hh=fsB.offsetHeight/k;
  if(bt-B>=hh+g){put(Math.max(R0.left+8,(L+Rt)/2-w/2),B+(bt-B-hh)/2);return true}
  if(T-R0.top>=hh+g){put(Math.max(R0.left+8,(L+Rt)/2-w/2),(T-R0.top-hh)/2+R0.top);return true}
  return false}
 /* 휴대폰·태블릿: F11이 없다. 전체 화면이 되는 기기(안드로이드 등)는 처음 한 번 누를 때 저절로 전체 화면으로 바꾸고(브라우저는 누르기 없이 바꾸는 것을 막는다), 나갈 때는 뒤로가기. 아이폰은 책 한 부분만 전체 화면을 못 하니 Safari 도구 막대 가리기를 알려 준다 */
 const fsUA=navigator.userAgent||'',fsMob=coarse||/Android|iPhone|iPad|iPod|Mobi/i.test(fsUA)||(navigator.maxTouchPoints>1&&/Macintosh/.test(fsUA)),fsIOS=/iPhone|iPod/.test(fsUA)||(/iPad|Macintosh/.test(fsUA)&&navigator.maxTouchPoints>1),
  fsReq=root.requestFullscreen||root.webkitRequestFullscreen,fsCan=!!fsReq&&(document.fullscreenEnabled||document.webkitFullscreenEnabled),fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
 let fsAuto=false,fsMobWas=null;
 function fsFlash(t,ms){if(!fsC){fsC=h('div',{class:'fb-fsc m','aria-hidden':'true'});root.append(fsC)}clearTimeout(fsT);clearTimeout(fsChipT);fsC.textContent=t;fsC.classList.remove('dim');fsC.classList.add('on');fsT=setTimeout(()=>fsC.classList.add('dim'),ms||5000);fsChipT=setTimeout(()=>fsC.classList.remove('on','dim'),(ms||5000)*2)}
 function fsMobile(){if(opt.preview||dead)return;const fs=!!fsEl();
  if(fsMobWas===null){fsMobWas=fs;if(fs)return;
   if(fsCan){fsFlash('화면을 한 번 누르면 전체 화면으로 바뀝니다');const go1=e=>{if(fsAuto||e.pointerType==='mouse')return;fsAuto=true;root.removeEventListener('pointerup',go1,true);if(!fsEl()){try{const p=fsReq.call(root);p&&p.catch&&p.catch(()=>{})}catch(err){}}};root.addEventListener('pointerup',go1,true)}
   else if(fsIOS&&!/CriOS|FxiOS|EdgiOS|KAKAOTALK|NAVER|Instagram|FBAN|Line\//.test(fsUA))fsFlash('더 넓게 보려면 주소창의 ‘가가’ → ‘도구 막대 가리기’를 누르세요',6000);
   else fsFlash('가로로 돌리면 한 쪽을 더 크게 볼 수 있습니다');
   return}
  if(fs&&!fsMobWas)fsFlash('전체 화면을 끝내려면 뒤로가기를 누르세요');else if(!fs&&fsMobWas)fsFlash('전체 화면이 끝났습니다. 아래 ⛶ 단추로 다시 켤 수 있습니다');
  fsMobWas=fs}
 function fsHint(){if(fsMob)return fsMobile();if(opt.preview||dead)return;const fs=isFs(),api=!!document.fullscreenElement,cover=cur===0;
  if(!fsB){fsB=h('div',{class:'fb-fsb',role:'note',hidden:true},h('span',{class:'fb-fsk'},fsKey),h('p',null,h('b',null,`${fsKey} 키를 누르면 전체 화면으로 볼 수 있습니다.`),h('span',null,`더 넓은 화면에서 「${fsTitle}」를 편하게 읽어 보세요. 전체 화면에서 나올 때도 ${fsKey}를 누르면 됩니다.`)),h('button',{type:'button',class:'fb-fsx','aria-label':'안내 닫기',title:'안내 닫기',on:{click:()=>{fsShut=true;try{sessionStorage.setItem('fb-fs-off','1')}catch(e){}fsHint()}}},'×'));fsC=h('div',{class:'fb-fsc','aria-hidden':'true'});root.append(fsB,fsC)}
  /* 큰 안내: 표지에서만, 5초 뒤 작은 안내로 바뀐다 */
  let big=!fs&&cover&&!fsShut&&!fsBigDone;if(big){fsB.hidden=false;const pl=fsPlace();if(pl==='wait'){fsB.hidden=true;if((fsHint.n=(fsHint.n||0)+1)<30){clearTimeout(fsHint.w);fsHint.w=setTimeout(fsHint,300)}return}if(!pl)big=false;else if(!fsBigT)fsBigT=setTimeout(()=>{fsB.classList.add('out');setTimeout(()=>{fsBigDone=true;fsB.classList.remove('out');fsHint()},600)},5000)}fsB.hidden=!big;
  /* 작은 안내는 알림처럼 한 번만: 5초 진하게 → 5초 흐리게 → 사라짐. 전체 화면에 들어갈 때·나올 때마다 한 번 더 */
  const flash=t=>{clearTimeout(fsT);clearTimeout(fsChipT);fsC.textContent=t;fsC.classList.remove('dim');fsC.classList.add('on');fsT=setTimeout(()=>fsC.classList.add('dim'),5000);fsChipT=setTimeout(()=>fsC.classList.remove('on','dim'),10000)};
  if(fs){if(fsWas!==true)flash(`전체 화면 끝내기: ${api?'Esc':fsKey}`)}
  else if(!big&&(fsWas===true||!fsChip0)){fsChip0=1;flash(`전체 화면 켜기·끄기: ${fsKey}`)}
  else if(big){fsC.classList.remove('on','dim')}
  fsC.classList.toggle('fs',fs);fsWas=fs}
 window.addEventListener('resize',()=>{clearTimeout(fsHint.t);fsHint.t=setTimeout(fsHint,250)});document.addEventListener('fullscreenchange',()=>setTimeout(fsHint,120));document.addEventListener('webkitfullscreenchange',()=>setTimeout(fsHint,120));setTimeout(fsHint,700);setTimeout(tipFlash,500);
 /* ---- 확대·끌기·넘기기 ---- */
 /* 고화질 쪽: 크게 볼 때(확대하거나 큰 화면) 기본 쪽 그림보다 더 많은 점이 필요하면, 책에 들어 있는 고화질 그림(p.hd)으로 바꿔 끼운다 */
  const hdOk=new Set();let hdT=0;const hdAny=pages.some(p=>p.hd);
  function hdUp(){if(!hdAny)return;clearTimeout(hdT);hdT=setTimeout(()=>{const dpr=devicePixelRatio||1;document.querySelectorAll('.fb img[data-pi]').forEach(im=>{const pi=+im.dataset.pi,p=pages[pi];if(!p||!p.hd||im.dataset.hd)return;if(hdOk.has(pi)){im.src=R(p.hd);im.dataset.hd='1';return}const need=im.clientWidth*z*dpr;if(need<=(im.naturalWidth||p.w||1200)*1.1)return;const m=new Image();m.decoding='async';m.onload=()=>{hdOk.add(pi);if(im.isConnected&&!im.dataset.hd){im.src=m.src;im.dataset.hd='1'}};m.src=R(p.hd)})},160)}
  function setZoom(nz,x,y){z=Math.max(1,Math.min(4,nz));const mx=Math.max(0,(bw*z-W)/2+20),my=Math.max(0,(bh*z-H)/2+20);tx=z===1?0:Math.max(-mx,Math.min(mx,x));ty=z===1?0:Math.max(-my,Math.min(my,y));zoomEl.style.transform=z===1?'':`translate(${tx}px,${ty}px) scale(${z})`;stage.classList.toggle('zoomed',z>1);hdUp()}
 function zoomTo(nz,cx,cy){finish();nz=Math.max(1,Math.min(4,nz));const r=stage.getBoundingClientRect(),x=(cx==null?r.width/2:cx-r.left)-r.width/2,y=(cy==null?r.height/2:cy-r.top)-r.height/2,k=nz/z;setZoom(nz,x-(x-tx)*k,y-(y-ty)*k)}
 const pt=new Map();let moved=false,st0=null;
 stage.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('.fb-nav,.fb-play,.fb-media video,iframe'))return;/* 창이 열리며 손을 뗀 손가락이 남아 두 손가락(확대)으로 잘못 세지 않도록: 첫 손가락이면 비운다 */if(e.isPrimary)pt.clear();pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){moved=false;finish();st0={x:e.clientX,y:e.clientY,tx,ty,t:e.timeStamp}}else if(pt.size===2){moved=true;if(st0&&st0.c)finish();const[a,b]=[...pt.values()];st0={pinch:Math.hypot(a[0]-b[0],a[1]-b[1]),z}}});
 const move=e=>{if(!pt.has(e.pointerId)||!st0)return;pt.set(e.pointerId,[e.clientX,e.clientY]);
  if(st0.pinch&&pt.size===2){const[a,b]=[...pt.values()];zoomTo(st0.z*Math.hypot(a[0]-b[0],a[1]-b[1])/st0.pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);return}
  if(st0.pinch)return;const dx=e.clientX-st0.x,dy=e.clientY-st0.y;if(!moved&&Math.hypot(dx,dy)<7)return;if(!moved){moved=true;try{stage.setPointerCapture(e.pointerId)}catch(_){}}
  if(z>1){stage.classList.add('drag');setZoom(z,st0.tx+dx,st0.ty+dy)}
  else if(curly&&!calm){/* 종이를 잡아끄는 만큼 넘어간다 */if(!st0.c){if(Math.abs(dx)<7)return;const d=dx<0?1:-1,v=viewOf(cur);if(v+d<0||v+d>=views())return;st0.d=d;st0.v=v+d;st0.c=curl(d,v,v+d);busy={cancel(){}}}st0.k=Math.max(0,Math.min(.97,-st0.d*dx/(st0.c.pw*(spread?1.7:1.05))));st0.c.set(st0.k)}
  else if(!spread&&trackEl){trackEl.style.transition='none';const lim=(dx>0&&cur===0)||(dx<0&&cur===N-1);trackEl.style.transform=`translateX(${lim?dx/4:dx}px)`}};
 const up=e=>{if(!pt.delete(e.pointerId))return;stage.classList.remove('drag');const s=st0;if(!pt.size)st0=null;if(s&&s.c){const done=e.type!=='pointercancel'&&(s.k>.3||(e.timeStamp-s.t<300&&s.k>.04)),k=Math.max(.001,s.k);if(done){cur=viewPages(s.v).find(i=>i!=null);sync();after();play(s.c,k,300+500*(1-k),false)}else play(s.c,k,150+400*k,true);return}
  if(landFit&&s&&!s.pinch&&moved){const ddx=e.clientX-s.x,ddy=e.clientY-s.y;if(Math.abs(ddx)>60&&Math.abs(ddx)>Math.abs(ddy)*1.8){step(ddx<0?1:-1);return}}
  if(!s||s.pinch||!moved||z>1)return;const dx=e.clientX-s.x,quick=e.timeStamp-s.t<300;const want=e.type==='pointercancel'?0:Math.abs(dx)>(quick?30:Math.min(120,W*.22))?(dx<0?1:-1):0;
  const ok=want&&viewOf(cur)+want>=0&&viewOf(cur)+want<views();if(ok)step(want);else if(!spread&&trackEl){trackEl.style.transition='transform .2s';trackEl.style.transform='translateX(0)'}};
 stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);const upAny=e=>{if(pt.has(e.pointerId)&&!stage.contains(e.target))up(e)};window.addEventListener('pointerup',upAny,true);window.addEventListener('pointercancel',upAny,true);
 stage.addEventListener('click',e=>{if(moved&&e.target.closest('.fb-spot')){e.preventDefault();e.stopPropagation()}});
 /* 휴대폰: 빈 곳을 한 번 누르면 메뉴를 숨겨 쪽을 크게 보고, 다시 누르면 나타난다 */
 stage.addEventListener('click',e=>{if(!coarse||moved||e.target.closest('.fb-spot,button,a,input,select,.fb-pop,.fb-lb,.fb-panel'))return;const h2=!root.classList.contains('fb-hide');root.classList.toggle('fb-hide',h2);if(h2&&!hidTold){hidTold=1;toast('화면을 한 번 더 누르면 메뉴가 다시 나타납니다')}layout()},true);
 stage.addEventListener('dblclick',e=>{if(!e.target.closest('.fb-spot,.fb-nav'))zoomTo(z>1?1:2.2,e.clientX,e.clientY)});
 let wl=0;stage.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey){zoomTo(z*Math.exp(-e.deltaY*.004),e.clientX,e.clientY);return}if(z>1){setZoom(z,tx-e.deltaX,ty-e.deltaY);return}const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX,n=Date.now();if(Math.abs(d)>12&&n-wl>420){wl=n;step(d>0?1:-1)}},{passive:false});
 const key=e=>{if(dead||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target!==prog)return;if(e.key==='Escape'){if(popEl)closePop();else if(panel)openPanel(null);else if(z>1)setZoom(1,0,0);else return;e.preventDefault();return}if(popEl||e.ctrlKey||e.metaKey||e.altKey)return;const k={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(k){e.preventDefault();step(k)}else if(e.key==='Home')go(0);else if(e.key==='End')go(N-1);else if(e.key==='+'||e.key==='=')zoomTo(z*1.4);else if(e.key==='-')zoomTo(z/1.4)};
 window.addEventListener('keydown',key);
 /* 두 쪽에 걸친 요소는 한쪽에 마우스를 올려도 두 쪽이 함께 강조된다 */
 let hovSid=null;const setHov=id=>{if(id===hovSid)return;hovSid=id;root.querySelectorAll('.fb-span.hov').forEach(x=>x.classList.remove('hov'));if(id)root.querySelectorAll('.fb-span[data-sid="'+CSS.escape(id)+'"]').forEach(x=>x.classList.add('hov'))};
 root.addEventListener('pointerover',e=>setHov(e.target.closest?.('.fb-span')?.dataset.sid||null));root.addEventListener('pointerleave',()=>setHov(null));
 /* ---- 패널 ---- */
 function openPanel(k){panel=panel===k?null:k;for(const n in tabs)tabs[n].setAttribute('aria-expanded',panel===n);aside.hidden=!panel;if(panel)fillPanel(true);layout();if(panel==='search')pBody.querySelector('input').focus()}
 const jump=i=>{go(i);if(root.classList.contains('fb-narrow')&&panel)openPanel(null)};
 function fillPanel(open){pTitle.textContent={grid:'전체 쪽',toc:'목차',search:'본문 검색',text:'글로 읽기'}[panel];
  const now=viewPages(viewOf(cur)).filter(i=>i!=null);
  if(panel==='grid'){if(open)pBody.replaceChildren(h('div',{class:'fb-grid'},pages.map((p,i)=>h('button',{type:'button','aria-label':(i+1)+'쪽으로 이동',on:{click:()=>jump(i)}},h('img',{src:R(p.thumb||p.src),alt:'',loading:'lazy',style:`aspect-ratio:${p.w}/${p.h}`}),String(i+1)))));pBody.querySelectorAll('.fb-grid button').forEach((b,i)=>b.classList.toggle('on',now.includes(i)));if(open)pBody.querySelector('.on')?.scrollIntoView({block:'center'})}
  if(panel==='toc'){const t=(book.toc||[]).filter(x=>idx[x.page]!=null);let on=-1;t.forEach((x,k)=>{if(idx[x.page]<=now[now.length-1]&&(on<0||idx[x.page]>=idx[t[on].page]))on=k});pBody.replaceChildren(...t.map((x,k)=>h('button',{type:'button',class:`fb-toc l${x.level?1:0}${k===on?' on':''}`,'aria-current':k===on?'true':null,on:{click:()=>jump(idx[x.page])}},h('span',null,x.title),h('b',null,String(idx[x.page]+1)))));if(open)pBody.querySelector('.on')?.scrollIntoView({block:'nearest'})}
  if(panel==='text'){const wrap=now.map(i=>h('div',{class:'fb-text'},h('h3',null,(i+1)+'쪽'),pages[i].text||'이 쪽에는 글이 없습니다.'));pBody.replaceChildren(h('div',{class:'fb-sizes'},[['작게',15],['보통',17],['크게',21],['아주 크게',26]].map(([t,s])=>h('button',{type:'button',on:{click:()=>pBody.style.setProperty('--fs',s+'px')}},t))),...wrap)}
  if(panel==='search'&&open){const out=h('div'),q=h('input',{class:'fb-q',type:'search',placeholder:'찾을 말을 입력하세요','aria-label':'본문 검색어'});let t;q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>find(q.value,out),160)});q.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')openPanel(null)});pBody.replaceChildren(q,out)}}
 /* 띄어쓰기를 무시하고 찾는다(문자인식 본문은 띄어쓰기가 흔들리므로) */
 function find(q,out){const n=q.replace(/\s/g,'').toLowerCase();if(!n){out.replaceChildren();return}const hit=[];pages.forEach((p,i)=>{const T=p.text||'';let s='';const map=[];for(let k=0;k<T.length;k++)if(!/\s/.test(T[k])){s+=T[k].toLowerCase()[0];map.push(k)}let at=s.indexOf(n),c=0;if(at<0)return;const a=map[at],b=map[at+n.length-1]+1;while(at>=0){c++;at=s.indexOf(n,at+n.length)}hit.push({i,c,a,b,T})});track('search',{book:book.slug,search_term:q,results:hit.length});
  out.replaceChildren(h('p',{class:'fb-none',style:'padding:2px 10px'},hit.length?hit.length+'쪽에서 찾았습니다':'찾은 내용이 없습니다'),...hit.map(x=>h('button',{type:'button',class:'fb-hit',on:{click:()=>jump(x.i)}},h('b',null,(x.i+1)+'쪽'+(x.c>1?' · '+x.c+'곳':'')),x.T.slice(Math.max(0,x.a-28),x.a).replace(/\s+/g,' '),h('mark',null,x.T.slice(x.a,x.b)),x.T.slice(x.b,x.b+46).replace(/\s+/g,' '))))}
 function share(){const base=(opt.shareUrl||location.href).split('#')[0],u=base+'#p'+(cur+1),cp=async t=>{try{await navigator.clipboard.writeText(t);closePop();toast('주소를 복사했습니다')}catch(e){const i=root.querySelector('.fb-dlg input');i&&(i.value=t,i.select());toast('위 주소를 직접 복사해 주세요')}};
  pop([h('h2',null,'공유하기'),h('input',{class:'fb-q',readonly:true,value:u,'aria-label':'공유 주소'}),h('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},h('button',{type:'button',class:'fb-btn k',on:{click:()=>cp(u)}},'이 쪽 주소 복사'),h('button',{type:'button',class:'fb-btn',on:{click:()=>cp(base)}},'첫 화면 주소 복사'),navigator.share?h('button',{type:'button',class:'fb-btn',on:{click:()=>navigator.share({title:book.title,url:u}).catch(()=>{})}},'다른 앱으로 보내기'):null)])}
 const ro=new ResizeObserver(()=>{if(stage.clientWidth!==W||stage.clientHeight!==H)layout()});ro.observe(stage);
 const hashGo=()=>{const m=location.hash.match(/^#p(\d+)$/);if(m&&+m[1]-1!==cur)go(+m[1]-1,true)};
 if(opt.hash){const m=location.hash.match(/^#p(\d+)$/);if(m&&+m[1]>=1&&+m[1]<=N)cur=+m[1]-1;window.addEventListener('hashchange',hashGo)}
 if(opt.page)cur=Math.min(N-1,opt.page);layout();
 return{go,get page(){return cur},destroy(){dead=true;try{if(popEl)closePop(true)}catch(e){}busy&&busy.cancel();stopAudio();ro.disconnect();window.removeEventListener('keydown',key);window.removeEventListener('hashchange',hashGo);root.textContent='';root.classList.remove('fb','fb-narrow')}}
}
window.Flipbook={mount,svg,embed,version:'2.39'};
})();
