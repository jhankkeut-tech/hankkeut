(() => {
 const $=id=>document.getElementById(id);
 const card=$('flipper'),perspective=$('perspective'),stage=document.querySelector('.card-stage');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const front=$('front'),back=$('back'),flip=$('flip'),motion=$('motion');
 const mobileInput=matchMedia('(pointer: coarse)');
 let angle=0,isBack=false,paused=reduced.matches||mobileInput.matches,interval=0,turning=false,turnUntil=0,start=null,suppressClick=0,finishTurnTimer=0,hovering=false;
 let ready=false,face=0,frame=0;const mascot=$('mascot'),peek=$('peek'),sheet=new Image();
 const phrases=['기획 중!','찰칵! 촬영','한 컷의 한끗','기록 중!','콘텐츠 제작 중','한끗 다르게!','디테일 포착!','검토 중!','함께 만들어요.'];
 function draw(canvas,index){if(!ready)return;const c=canvas.getContext('2d');c.clearRect(0,0,400,400);c.imageSmoothingEnabled=false;const w=sheet.naturalWidth/3,h=sheet.naturalHeight/3;c.drawImage(sheet,w*(index%3),h*Math.floor(index/3),w,h,0,0,400,400);}
 sheet.onload=()=>{ready=true;draw(mascot,face);draw(peek,0)};sheet.src='career-mascot.png';
 function burst(){if(reduced.matches)return;const colors=['#e1b85f','#efb6c4','#fff8ec','#9ad5cb'];for(let i=0;i<14;i++){let a=i*Math.PI*2/14,particle=document.createElement('i');particle.className='particle';particle.style.left='50%';particle.style.top='50%';particle.style.setProperty('--dx',(Math.cos(a)*(100+(i%4)*18))+'px');particle.style.setProperty('--dy',(Math.sin(a)*(82+(i%3)*19))+'px');particle.style.setProperty('--c',colors[i%colors.length]);$('sparks').append(particle);setTimeout(()=>particle.remove(),750)}}
 function jump(){if(!reduced.matches){const b=$('mascot-button');b.classList.remove('jump');void b.offsetWidth;b.classList.add('jump');setTimeout(()=>b.classList.remove('jump'),620)}face=(face+1)%9;frame=face;draw(mascot,face);$('speech').textContent=phrases[face];flash(face)}
 function flash(pose){const el=document.querySelector('.portrait');if(pose!==1||reduced.matches)return;el.classList.remove('camera-flash');void el.offsetWidth;el.classList.add('camera-flash');setTimeout(()=>el.classList.remove('camera-flash'),450)}
 function clearTilt(){card.classList.remove('tilt');card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg')}
 function updateSide(){isBack=((angle/180)%2+2)%2===1;card.classList.toggle('is-back',isBack);front.inert=isBack;back.inert=!isBack;front.setAttribute('aria-hidden',String(isBack));back.setAttribute('aria-hidden',String(!isBack));flip.setAttribute('aria-pressed',String(isBack));$('flip-label').textContent=isBack?'명함 앞면 보기':'명함 뒷면 보기';$('side-indicator').textContent=isBack?'뒷면':'앞면'}
 function finishTurn(){
  if(!turning)return;
  clearTimeout(finishTurnTimer);
  turning=false;
  card.classList.remove('turning','spin');
  perspective.removeAttribute('aria-busy');
  flip.removeAttribute('aria-disabled');
  $('spin').removeAttribute('aria-disabled');
  updateSide();
 }
 function revolve(step=180){
  if(turning)return;
  clearTilt();
  turning=true;
  angle+=step;
  const isSpin=Math.abs(step)===360;
  card.classList.toggle('spin',isSpin);
  card.classList.add('turning');
  perspective.setAttribute('aria-busy','true');
  flip.setAttribute('aria-disabled','true');
  $('spin').setAttribute('aria-disabled','true');
  // Prevent invisible or moving card faces from intercepting input.
  front.inert=true;back.inert=true;
  front.setAttribute('aria-hidden','true');back.setAttribute('aria-hidden','true');
  $('side-indicator').textContent='회전 중';
  $('flip-label').textContent='회전 중…';
  card.style.setProperty('--turn',angle+'deg');
  // Start the back-face illustration together with the visual turn.
  const nextBack=((angle/180)%2+2)%2===1;
  card.classList.toggle('is-back',nextBack);
  burst();jump();
  const duration=reduced.matches?0:isSpin?1400:900;
  turnUntil=performance.now()+duration;
  if(!duration){finishTurn();return;}
  finishTurnTimer=setTimeout(finishTurn,duration+40);
 }
 card.addEventListener('transitionend',e=>{if(e.target===card&&e.propertyName==='transform'&&turning)finishTurn()});
 function resetTimer(){
  clearInterval(interval);
  if(!paused&&!reduced.matches)interval=setInterval(()=>{
   if(!document.hidden&&!turning&&!hovering&&!perspective.contains(document.activeElement)&&!start)revolve();
  },5200);
 }
 function setPaused(v){paused=v;stage.classList.toggle('paused',paused);motion.setAttribute('aria-pressed',String(paused));motion.setAttribute('aria-label',paused?'자동 회전 재생':'자동 회전 일시정지');$('motion-icon').textContent=paused?'▷':'Ⅱ';resetTimer()}
 function manual(step){setPaused(true);if(!turning)revolve(step)}
 flip.addEventListener('click',()=>manual(180)); motion.addEventListener('click',()=>setPaused(!paused));$('spin').addEventListener('click',()=>manual(360));
 card.addEventListener('click',e=>{if(e.target.closest('button,a')||performance.now()<suppressClick)return;manual(180)});
 perspective.addEventListener('pointerdown',e=>{if(e.target.closest('a,button')||turning)return;if(e.pointerType==='touch'){setPaused(true);start={x:e.clientX,y:e.clientY,id:e.pointerId}}});
 perspective.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){suppressClick=performance.now()+550;manual(dx>0?180:-180)}});
 perspective.addEventListener('pointercancel',()=>start=null);
 perspective.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches||turning||performance.now()<turnUntil)return;const r=perspective.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.classList.add('tilt');card.style.setProperty('--rx',((.5-y)*7).toFixed(1)+'deg');card.style.setProperty('--ry',((x-.5)*8).toFixed(1)+'deg');card.style.setProperty('--light-x',(100*x).toFixed(1)+'%');card.style.setProperty('--light-y',(100*y).toFixed(1)+'%')},{passive:true});
 perspective.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovering=true});
 perspective.addEventListener('pointerleave',()=>{hovering=false;clearTilt()});
 perspective.addEventListener('focusin',()=>{if(!paused)setPaused(true)});
 $('mascot-button').addEventListener('click',()=>{jump();burst()});
 setInterval(()=>{if(!paused&&!reduced.matches&&!document.hidden&&ready&&!turning){face=(frame+1)%9;frame=face;draw(mascot,face);$('speech').textContent=phrases[face];flash(face)}},1450);
 $('copy').addEventListener('click',async(e)=>{e.stopPropagation();try{await navigator.clipboard.writeText('jhankkeut@gmail.com');$('status').textContent='이메일 주소를 복사했어요.';$('copy').textContent='복사됨';setTimeout(()=>$('copy').textContent='복사',1500)}catch{$('status').textContent='이메일 주소를 길게 눌러 복사해 주세요.'}});
 $('save-contact').addEventListener('click',()=>{const content=['BEGIN:VCARD','VERSION:3.0','FN:문지예 (한끗)','N:문;지예;;;','ORG:J&Hankkeut','TITLE:콘텐츠·브랜드 마케터','EMAIL:jhankkeut@gmail.com','URL:'+new URL('../', window.location.href).href,'URL:https://www.instagram.com/hankkeut_1025','URL:https://www.youtube.com/@Hankkeut_1025','END:VCARD'].join('\r\n');const url=URL.createObjectURL(new Blob([content],{type:'text/vcard;charset=utf-8'}));const a=Object.assign(document.createElement('a'),{href:url,download:'HANKKEUT.vcf'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 reduced.addEventListener?.('change',e=>{if(e.matches&&turning)finishTurn();setPaused(e.matches||mobileInput.matches)});
 updateSide();setPaused(paused);
})();
