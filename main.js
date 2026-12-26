(() => {
  const seasons = [
    {key:'spring', ko:'봄', en:'SPRING', activity:'벚꽃을 모으는 한끗',speech:'봄이 왔어요!',index:0,alt:'벚꽃을 든 봄 한끗 캐릭터'},
    {key:'summer', ko:'여름',en:'SUMMER',activity:'서핑보드와 한끗',speech:'파도를 타볼까?',index:1,alt:'서핑보드를 든 여름 한끗 캐릭터'},
    {key:'autumn', ko:'가을',en:'AUTUMN',activity:'스케이트보드 타는 한끗',speech:'낙엽 사이로!',index:2,alt:'스케이트보드를 타는 가을 한끗 캐릭터'},
    {key:'winter', ko:'겨울',en:'WINTER',activity:'스노보드 타는 한끗',speech:'오늘도 신나게!',index:3,alt:'스노보드를 타는 겨울 한끗 캐릭터'},
    {key:'daily', ko:'일상',en:'DAILY',activity:'눈 맞추는 한끗',speech:'반가워! 나랑 눈 맞춰봐',index:4,alt:'일상 한끗 픽셀 캐릭터'}
  ];
  const $=s=>document.getElementById(s);
  const stage=$('stage'), character=$('character'),canvas=$('sprite'),ctx=canvas.getContext('2d'), sheet=new Image(),daily=new Image(),winter=new Image();
  let active=3,dailyIndex=4,ready=false,dailyReady=false,winterReady=false, paused=matchMedia('(prefers-reduced-motion: reduce)').matches, lastInput=Date.now(), idleIndex=0,start=null, suppressClickUntil=0;
  const themes=[...document.querySelectorAll('.theme-btn')];
  function draw(){
    ctx.clearRect(0,0,640,640);
    ctx.imageSmoothingEnabled=false;
    if(active===4){if(!dailyReady)return;const xs=[33,440,847],ys=[4,410,816];ctx.drawImage(daily,xs[dailyIndex%3],ys[Math.floor(dailyIndex/3)],400,400,0,0,640,640);return;}
    if(active===3&&winterReady){const size=Math.min(600/winter.naturalWidth,600/winter.naturalHeight),w=winter.naturalWidth*size,h=winter.naturalHeight*size;ctx.drawImage(winter,(640-w)/2,(640-h)/2,w,h);return;}
    if(!ready)return;
    const cols=sheet.naturalWidth/2,x=active%2*cols,top=active<2,y=top?0:590,h=top?575:sheet.naturalHeight-590,scale=Math.min(640/cols,640/h),w=cols*scale,dh=h*scale;ctx.drawImage(sheet,x,y,cols,h,(640-w)/2,(640-dh)/2,w,dh);
  }
  function setTheme(index,animate=true){active=(index+seasons.length)%seasons.length;const t=seasons[active];document.body.dataset.season=t.key;$('season-korean').textContent=t.ko;$('season-title').textContent=t.en;$('activity').textContent=t.activity;$('speech').textContent=t.speech;$('stage-instruction').textContent=active===4?'마우스와 터치로 시선 움직이기':'눌러서 점프! 좌우로 밀어 계절 변경';canvas.setAttribute('aria-label',t.alt);character.setAttribute('aria-label',active===4?'한끗 캐릭터의 다른 표정 보기':'한끗 캐릭터를 점프시키기');themes.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.key===t.key)));$('theme-status').textContent=t.ko+' 테마';dailyIndex=4;draw();updateCollab(t.key,animate); if(animate&&!paused){character.classList.remove('switching','jump');void character.offsetWidth;character.classList.add('switching');} }
  sheet.onload=()=>{ready=true;draw();};sheet.src='seasonal.png';
  daily.onload=()=>{dailyReady=true;if(active===4)draw();};daily.src='mascot.png';
  winter.onload=()=>{winterReady=true;if(active===3)draw();};winter.src='winter.png';
  for(let i=0;i<24;i++){const p=document.createElement('span');p.className='particle';p.style.setProperty('--x',((i*43+13)%100)+'%');p.style.setProperty('--s',(6+(i*7)%13)+'px');p.style.setProperty('--dx',(-40+(i*37)%120)+'px');p.style.setProperty('--t',(5+(i%6)*.8)+'s');p.style.setProperty('--delay',(-i*.69)+'s');$('particles').append(p);}
  function setPaused(v){paused=v;stage.classList.toggle('paused',v);$('motion-glyph').textContent=v?'▷':'Ⅱ';$('motion-btn').setAttribute('aria-label',v?'애니메이션 재생':'애니메이션 일시정지');}
  setPaused(paused);
  $('motion-btn').addEventListener('click',()=>setPaused(!paused));
  $('prev').addEventListener('click',()=>setTheme(active-1));$('next').addEventListener('click',()=>setTheme(active+1));
  themes.forEach(b=>b.addEventListener('click',()=>setTheme(seasons.findIndex(s=>s.key===b.dataset.key))));
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setTheme(active+(e.key==='ArrowRight'?1:-1));}});
  stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){start={x:e.clientX,y:e.clientY};}if(active===4)track(e.clientX,e.clientY);},{passive:true});
  stage.addEventListener('pointerup',e=>{if(!start)return;let dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2){setTheme(active+(dx<0?1:-1));suppressClickUntil=Date.now()+500;}},{passive:true});
  stage.addEventListener('pointercancel',()=>{start=null;});
  character.addEventListener('click',()=>{if(Date.now()<suppressClickUntil)return;if(active===4){dailyIndex=(dailyIndex+1)%9;draw();lastInput=Date.now();return;}if(!paused){character.classList.remove('jump','switching');void character.offsetWidth;character.classList.add('jump');}});
  character.addEventListener('animationend',()=>character.classList.remove('jump','switching'));
  function track(x,y){if(active!==4)return;lastInput=Date.now();const rect=character.getBoundingClientRect(),dx=x-(rect.left+rect.width*.50),dy=y-(rect.top+rect.height*.42);let p=Math.hypot(dx,dy)<rect.width*.12?4:[5,8,7,6,3,0,1,2][(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];if(p!==dailyIndex){dailyIndex=p;draw();}}
  document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')track(e.clientX,e.clientY);},{passive:true});
  stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')track(e.clientX,e.clientY);},{passive:true});
  setInterval(()=>{if(active!==4||paused||document.hidden||Date.now()-lastInput<3500)return;dailyIndex=[4,1,4,5,2,4,3,6,4,8,7,4][idleIndex++%12];draw();},1400);
  // Gentle motion: pointer-only tilt and a single lightweight scroll observer.
  const card=$('namecard-flip'),wrapper=$('card-wrap'),frontCard=$('namecard'),backCard=$('namecard-back'),flipToggle=$('flip-toggle');
  const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
  const mouseQuery=matchMedia('(hover: hover) and (pointer: fine)');
  let tiltFrame=0;
  function resetTilt(){cancelAnimationFrame(tiltFrame);tiltFrame=0;card.style.removeProperty('--rx');card.style.removeProperty('--ry');card.classList.remove('tilting');}
  wrapper.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!mouseQuery.matches||motionQuery.matches||card.classList.contains('is-flipped'))return;
    const r=card.getBoundingClientRect();
    const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
    cancelAnimationFrame(tiltFrame);
    tiltFrame=requestAnimationFrame(()=>{
      card.classList.add('tilting');
      card.style.setProperty('--rx',((.5-y)*5.6).toFixed(2)+'deg');
      card.style.setProperty('--ry',((x-.5)*5.6).toFixed(2)+'deg');
      card.style.setProperty('--light-x',(x*100).toFixed(1)+'%');
      card.style.setProperty('--light-y',(y*100).toFixed(1)+'%');
    });
  },{passive:true});
  wrapper.addEventListener('pointerleave',resetTilt);
  wrapper.addEventListener('pointercancel',resetTilt);
  motionQuery.addEventListener?.('change',resetTilt);
  mouseQuery.addEventListener?.('change',resetTilt);
  // Flip the business card on its surface or dedicated keyboard-accessible control.
  const typeLines=[...backCard.querySelectorAll('.type-live')];
  const typeText=typeLines.map(line=>line.textContent);
  let typeTimer=0,flipped=false;
  function setTypeComplete(){clearTimeout(typeTimer);typeLines.forEach((line,i)=>{line.textContent=typeText[i];line.classList.remove('is-typing');});}
  function typeBackCopy(){
    clearTimeout(typeTimer);
    typeLines.forEach(line=>{line.textContent='';line.classList.remove('is-typing');});
    let lineIndex=0,charIndex=0;
    function tick(){
      if(!flipped)return;
      const line=typeLines[lineIndex],full=Array.from(typeText[lineIndex]);
      line.classList.add('is-typing');
      line.textContent=full.slice(0,++charIndex).join('');
      if(charIndex<full.length){typeTimer=setTimeout(tick,45);return;}
      line.classList.remove('is-typing');lineIndex++;charIndex=0;
      if(lineIndex<typeLines.length)typeTimer=setTimeout(tick,160);
    }
    typeTimer=setTimeout(tick,330);
  }
  function flipCard(){
    flipped=!flipped;resetTilt();
    card.classList.toggle('is-flipped',flipped);
    frontCard.inert=flipped;backCard.inert=!flipped;
    frontCard.setAttribute('aria-hidden',String(flipped));backCard.setAttribute('aria-hidden',String(!flipped));
    flipToggle.setAttribute('aria-pressed',String(flipped));$('flip-label').textContent=flipped?'명함 앞면 보기':'명함 뒷면 보기';
    if(flipped&&!motionQuery.matches)typeBackCopy();else setTypeComplete();
  }
  flipToggle.addEventListener('click',flipCard);
  card.addEventListener('click',e=>{
    if(e.target.closest('a,button')||window.getSelection()?.toString())return;
    flipCard();
  });
  motionQuery.addEventListener?.('change',event=>{if(event.matches)setTypeComplete();});
  const workCards=[...document.querySelectorAll('.work-card')];
  if(!motionQuery.matches&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}
      });
    },{threshold:0.12});
    workCards.forEach((el,i)=>{el.style.setProperty('--reveal-delay',(i*.1)+'s');el.classList.add('reveal-ready');observer.observe(el);});
    motionQuery.addEventListener?.('change',e=>{if(e.matches){observer.disconnect();workCards.forEach(el=>el.classList.add('revealed'));}});
  }
  $('copy-email').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('jhankkeut@gmail.com');$('copy-email').textContent='복사됨';$('copy-status').textContent='이메일 주소가 복사되었습니다.';setTimeout(()=>$('copy-email').textContent='복사',1800);}catch(e){$('copy-status').textContent='복사하지 못했습니다. 이메일 링크를 눌러 주세요.';$('copy-email').textContent='복사 실패';}});
  // Accessible industry filters, including arrow keys and Home/End.
  const proofTabs=[...document.querySelectorAll('.proof-tab')];
  function activateProofTab(index,focus=false){
    proofTabs.forEach((tab,i)=>{
      const selected=i===index;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex=selected?0:-1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!selected;
    });
    if(focus)proofTabs[index].focus();
  }
  proofTabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>activateProofTab(i));
    tab.addEventListener('keydown',event=>{
      let next=i;
      if(event.key==='ArrowRight')next=(i+1)%proofTabs.length;
      else if(event.key==='ArrowLeft')next=(i+proofTabs.length-1)%proofTabs.length;
      else if(event.key==='Home')next=0;
      else if(event.key==='End')next=proofTabs.length-1;
      else return;
      event.preventDefault();activateProofTab(next,true);
    });
  });
  // Numbers default to truthful final values even without JS or reduced motion.
  const metricGrid=document.querySelector('.proof-metrics');
  if(metricGrid&&!motionQuery.matches&&'IntersectionObserver' in window){
    const counters=[...metricGrid.querySelectorAll('.count-number')];
    let animated=false,frame=0;
    const finish=()=>{cancelAnimationFrame(frame);counters.forEach(el=>el.textContent=Number(el.dataset.count).toFixed(Number(el.dataset.decimals)));};
    const metricObserver=new IntersectionObserver(entries=>{
      if(animated||!entries.some(e=>e.isIntersecting))return;
      animated=true;metricObserver.disconnect();
      if(motionQuery.matches){finish();return;}
      let start;
      function tick(now){
        if(start===undefined)start=now;
        const progress=Math.min((now-start)/1050,1), eased=1-Math.pow(1-progress,3);
        counters.forEach(el=>el.textContent=(Number(el.dataset.count)*eased).toFixed(Number(el.dataset.decimals)));
        if(progress<1)frame=requestAnimationFrame(tick);else finish();
      }
      frame=requestAnimationFrame(tick);
    },{threshold:.15});
    metricObserver.observe(metricGrid);
    motionQuery.addEventListener?.('change',e=>{if(e.matches){metricObserver.disconnect();finish();}});
  }
  // Scroll-triggered geometric reveals and brief, bounded arcade feedback.
  const animatedElements=[...document.querySelectorAll('.section-title:not(#blog-branding .section-title),.section-geometry,.proof-metric,.contact>div:not(.section-geometry),.contact-btn')];
  let geometryObserver;
  if(!motionQuery.matches&&'IntersectionObserver' in window){
    geometryObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        entry.target.classList.add('geo-in');geometryObserver.unobserve(entry.target);
      });
    },{threshold:.09});
    animatedElements.forEach((el,i)=>{
      if(el.classList.contains('reference-card'))el.style.setProperty('--geo-delay',(Array.from(el.parentElement.children).indexOf(el)%2*0.09)+'s');
      else if(el.classList.contains('proof-metric'))el.style.setProperty('--geo-delay',(Array.from(el.parentElement.children).indexOf(el)*.12)+'s');
      else el.style.setProperty('--geo-delay','0s');
      el.classList.add('geo-ready');geometryObserver.observe(el);
    });
    motionQuery.addEventListener?.('change',e=>{if(e.matches){geometryObserver.disconnect();animatedElements.forEach(el=>el.classList.add('geo-in'));}});
  }
  const geometryColors=['#751e31','#17213c','#e6b5c9','#eae086','#a9c6e8'];
  let lastBurst=0,stickerBag=[],stickerVariant=0,lastSticker=-1;
  const activeStickers=[];
  function nextSticker(){
    if(!stickerBag.length){
      stickerBag=[0,1,2,3,4,5,6,7,8];
      for(let i=stickerBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[stickerBag[i],stickerBag[j]]=[stickerBag[j],stickerBag[i]];}
      if(stickerBag[stickerBag.length-1]===lastSticker)[stickerBag[0],stickerBag[stickerBag.length-1]]=[stickerBag[stickerBag.length-1],stickerBag[0]];
    }
    lastSticker=stickerBag.pop();return lastSticker;
  }
  function removeSticker(sticker){
    const i=activeStickers.indexOf(sticker);if(i>=0)activeStickers.splice(i,1);
    sticker.remove();
  }
  function placeSticker(x,y){
    if(!dailyReady)return;
    const size=mouseQuery.matches?112:84;
    const sticker=document.createElement('div');sticker.className='hankkeut-sticker sticker-mode-'+(stickerVariant%3);sticker.setAttribute('aria-hidden','true');
    const face=document.createElement('canvas');face.width=112;face.height=112;
    const stickerContext=face.getContext('2d');stickerContext.imageSmoothingEnabled=false;
    const ix=nextSticker(),xs=[33,440,847],ys=[4,410,816];
    stickerContext.drawImage(daily,xs[ix%3]+42,ys[Math.floor(ix/3)]+42,316,316,0,0,112,112);
    sticker.append(face);
    const tilt=[-14,11,-7,16,-19,6,13,-10,4][ix];
    const side=x+size+28<innerWidth?1:-1;
    const dx=Math.max(6,Math.min(innerWidth-size-6,x+side*(size*.46)-size/2));
    const dy=Math.max(6,Math.min(innerHeight-size-6,y-size-10));
    sticker.style.setProperty('--sticker-size',size+'px');
    sticker.style.setProperty('--sticker-angle',tilt+'deg');
    sticker.style.left=(scrollX+dx)+'px';sticker.style.top=(scrollY+dy)+'px';
    const decor=document.createElement('span');decor.className='sticker-decoration sticker-decoration-'+(stickerVariant%3);
    decor.textContent=['✦','♥','✿'][stickerVariant%3];sticker.append(decor);stickerVariant++;
    document.body.append(sticker);activeStickers.push(sticker);
    while(activeStickers.length>5)removeSticker(activeStickers[0]);
    setTimeout(()=>{if(sticker.isConnected)sticker.classList.add('sticker-leave');},5100);
    setTimeout(()=>removeSticker(sticker),5650);
  }
  document.addEventListener('click',event=>{
    if(motionQuery.matches||performance.now()-lastBurst<160||event.target.closest('#card-wrap')&&!event.target.closest('#copy-email'))return;
    const target=event.target.closest('button,a,[role="tab"]');
    if(!target&&!event.detail)return;
    lastBurst=performance.now();
    const rect=target?.getBoundingClientRect(),x=event.detail?event.clientX:rect.left+rect.width/2,y=event.detail?event.clientY:rect.top+rect.height/2;
    placeSticker(x,y);
    const count=mouseQuery.matches?8:4;
    for(let i=0;i<count;i++){
      const spark=document.createElement('i');spark.className='geometry-spark spark-'+(i%5);spark.setAttribute('aria-hidden','true');
      const angle=i*Math.PI*2/count+.23+stickerVariant*.37,dist=28+(i%3)*17;
      spark.style.cssText='left:'+x+'px;top:'+y+'px;--spark-x:'+Math.cos(angle)*dist+'px;--spark-y:'+Math.sin(angle)*dist+'px;--spark-color:'+geometryColors[(i+stickerVariant)%geometryColors.length]+';--spark-turn:'+((i%2?1:-1)*(90+i*30))+'deg;';
      document.body.appendChild(spark);
      setTimeout(()=>spark.remove(),720);
    }
  },{passive:true});
  motionQuery.addEventListener?.('change',event=>{if(event.matches)activeStickers.slice().forEach(removeSticker);});
  const collabData = {
    spring:{title:'SPRING · 새로운 시작',fields:'웨딩 · 뷰티 · 플라워 · 향수',action:'시즌 콘텐츠 기획, 제품 체험, 화보 촬영, 블로그 SEO 및 숏폼 제작',result:'제품 인지도 확대, 검색 유입 및 신규 고객 예약 유도',proof:'관련 작업물 · 뷰티·헤어 리뷰',href:'#selected-work',tab:0},
    summer:{title:'SUMMER · 경험의 확장',fields:'여행 · 레저 · 패션 · F&B',action:'현장 콘텐츠 촬영, 체험형 릴스, 시즌 프로모션 및 바이럴 콘텐츠 제작',result:'브랜드 도달 확대, 콘텐츠 공유, 방문 및 구매 유도',proof:'관련 작업물 · 음식·맛집 리뷰',href:'#selected-work',tab:1},
    autumn:{title:'AUTUMN · 취향의 발견',fields:'카페 · 공방 · 향수 · 패션 · 문화',action:'브랜드 스토리텔링, 감성 화보, 공간 리뷰 및 에디토리얼 콘텐츠 제작',result:'브랜드 이미지 강화, 콘텐츠 저장 및 검색 유입 유도',proof:'관련 작업물 · 공간·맛집 리뷰',href:'#selected-work',tab:1},
    winter:{title:'WINTER · 특별한 순간',fields:'스노보드 · 웰니스 · 호텔 · 연말 캠페인',action:'시즌 이벤트 기획, 체험 영상, 브랜드 광고 및 홍보물 제작',result:'예약 및 방문 유도, 이벤트 참여, 브랜드 경험 강화',proof:'관련 작업물 · K-TAPAS 연말 콘텐츠',href:'#shortform'},
    daily:{title:'DAILY · 일상의 한끗',fields:'라이프스타일 · 앱 · 서비스 · 브랜드',action:'일상 경험 기반 리뷰, 제품 촬영, 블로그 SEO 및 브랜드 콘텐츠 제작',result:'검색 유입, 신뢰도 형성 및 서비스 인지도 확대',proof:'관련 작업물 · 앱·서비스 광고',href:'#selected-work',tab:2}
  };
  function updateCollab(key,animate){
    const d=collabData[key];if(!d)return;
    $('season-collab-heading').textContent=d.title;
    $('collab-fields').textContent=d.fields;
    $('collab-action').textContent=d.action;
    $('collab-result').textContent=d.result;
    const link=$('collab-proof');link.textContent=d.proof;link.href=d.href;
    if(d.tab!==undefined) link.dataset.tab=d.tab;else delete link.dataset.tab;
    const process=$('collab-process');process.classList.remove('updated');
    if(animate&&!paused){void process.offsetWidth;process.classList.add('updated');}
  }
  $('collab-proof').addEventListener('click',e=>{if(e.currentTarget.dataset.tab!==undefined)activateProofTab(Number(e.currentTarget.dataset.tab));});
  const modal=$('media-dialog'),mediaContent=$('media-content'),mediaYoutube=$('media-youtube');
  let mediaTrigger=null;
  function openMedia(title,trigger,video,src){
    mediaTrigger=trigger;mediaContent.replaceChildren();$('media-title').textContent=title;mediaYoutube.hidden=!video;
    if(video){
      mediaYoutube.href='https://www.youtube.com/watch?v='+video;
      const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+video+'?autoplay=1';frame.title=title;frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';mediaContent.append(frame);
    }else{
      const img=document.createElement('img');img.src=src;img.alt=title;mediaContent.append(img);
    }
    modal.showModal();$('media-close').focus();
  }
  $('video-open').addEventListener('click',e=>openMedia('EP.01 타파스 그게 뭔데?',e.currentTarget,'fBwmcEIhglc'));
  document.querySelectorAll('.visual-poster').forEach(button=>button.addEventListener('click',()=>openMedia(button.dataset.caption,button,button.dataset.video||false,button.dataset.preview)));
  $('media-close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
  modal.addEventListener('close',()=>{mediaContent.replaceChildren();mediaTrigger?.focus();mediaTrigger=null;});
  const gallery=$('video-gallery');
  function moveGallery(dir){const card=gallery.querySelector('.visual-card');gallery.scrollBy({left:dir*(card.getBoundingClientRect().width+15),behavior:motionQuery.matches?'instant':'smooth'});}
  function updateGalleryNav(){const max=gallery.scrollWidth-gallery.clientWidth;$('gallery-prev').disabled=gallery.scrollLeft<2;$('gallery-next').disabled=gallery.scrollLeft>=max-2;}
  $('gallery-prev').addEventListener('click',()=>moveGallery(-1));$('gallery-next').addEventListener('click',()=>moveGallery(1));
  gallery.addEventListener('scroll',updateGalleryNav,{passive:true});window.addEventListener('resize',updateGalleryNav,{passive:true});updateGalleryNav();
  setTheme(3,false);
})();
