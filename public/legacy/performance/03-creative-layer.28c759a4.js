(function(){'use strict';
const root=document.querySelector('.bsp-page[data-elementor-custom-html]');
if(!root||root.dataset.creativeLayer==='1')return;root.dataset.creativeLayer='1';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const onView=(el,cb,margin)=>{if(!el)return;if(!('IntersectionObserver'in window)){cb(true);return}new IntersectionObserver((entries)=>cb(entries[0].isIntersecting),{rootMargin:margin||'0px'}).observe(el)};

// --- 2. Ribbons: repeat each phrase until a set is wider than the screen, then double it for a seamless loop ---
root.querySelectorAll('.bsp-ribbon-band').forEach((band)=>{
  const track=band.querySelector('.bsp-ribbon-track');const set=track&&track.querySelector('.bsp-ribbon-set');if(!set)return;
  const unit=set.innerHTML;let guard=0;
  while(set.scrollWidth<window.innerWidth*1.25&&guard++<12)set.insertAdjacentHTML('beforeend',unit);
  const clone=set.cloneNode(true);clone.setAttribute('aria-hidden','true');track.append(clone);
  onView(band,(on)=>{track.style.animationPlayState=on?'running':'paused'},'200px');
});

// --- 3. Journey signal: highlight each stage in turn and send a dot along the connector ---
const journey=root.querySelector('.bsp-journey');
if(journey&&!reduce){
  const steps=[...journey.querySelectorAll('.bsp-journey-step')];const links=[...journey.querySelectorAll('.bsp-journey-connector')];
  const HOP=2600,DOT=1100;let k=0,timer=0;
  journey.style.setProperty('--bsp-hop',DOT+'ms');
  const tick=()=>{
    if(journey.dataset.userPicked==='1'){links.forEach((l)=>l.classList.remove('is-flowing'));return} // visitor took over (interactive layer)
    steps.forEach((s,i)=>s.classList.toggle('is-active',i===k));
    links.forEach((l)=>l.classList.remove('is-flowing'));
    if(links[k]){void links[k].offsetWidth;links[k].classList.add('is-flowing')}
    k=(k+1)%steps.length;timer=setTimeout(tick,k===0?HOP*1.4:HOP);
  };
  onView(journey,(on)=>{clearTimeout(timer);if(on){journey.classList.add('is-live');k=0;tick()}else{journey.classList.remove('is-live')}});
}

// --- 4. Hero spotlight follows the pointer ---
const hero=root.querySelector('.bsp-hero');
if(hero&&finePointer&&!reduce){
  const spot=document.createElement('div');spot.className='bsp-hero-spot';spot.setAttribute('aria-hidden','true');hero.prepend(spot);
  let raf=0,px=0,py=0;
  hero.addEventListener('pointermove',(e)=>{const r=hero.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;hero.style.setProperty('--mx',px+'px');hero.style.setProperty('--my',py+'px');hero.classList.add('is-spot')})});
  hero.addEventListener('pointerleave',()=>hero.classList.remove('is-spot'));
}

// --- 6. CTA decoration ---
const cta=root.querySelector('.bsp-cta');
if(cta&&!cta.querySelector('.bsp-cta-fx')){
  cta.insertAdjacentHTML('afterbegin','<div class="bsp-cta-fx" aria-hidden="true"><span class="bsp-cta-q">?</span><span class="bsp-cta-chip bsp-cta-chip--1"><i></i>New hook found</span><span class="bsp-cta-chip bsp-cta-chip--2"><i></i>Funnel leak fixed</span><span class="bsp-cta-chip bsp-cta-chip--3"><i></i>Winner scaled</span></div>');
}

// --- 7. Magnetic buttons ---
if(finePointer&&!reduce){
  root.querySelectorAll('.bsp-hero .bsp-btn, .bsp-cta .bsp-btn').forEach((btn)=>{
    btn.classList.add('is-magnetic');
    btn.addEventListener('pointermove',(e)=>{const r=btn.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/r.width;const y=(e.clientY-r.top-r.height/2)/r.height;btn.style.translate=`${(x*10).toFixed(1)}px ${(y*8).toFixed(1)}px`});
    btn.addEventListener('pointerleave',()=>{btn.style.translate=''});
  });
}

// --- 1 + 5. Scroll-linked chapter parallax and process timeline ---
const chapters=[...root.querySelectorAll('.bsp-funnel,.bsp-lab,.bsp-structure,.bsp-scaling,.bsp-studio,.bsp-process')];
const procWrap=root.querySelector('.bsp-process-steps');const procSteps=procWrap?[...procWrap.querySelectorAll('.bsp-process-step')]:[];
const wideProcess=()=>window.matchMedia('(min-width: 801px)').matches;
if(reduce){
  if(procWrap)procWrap.style.setProperty('--proc','1');procSteps.forEach((s)=>s.classList.add('is-lit'));
}else{
  let ticking=false;
  const update=()=>{ticking=false;const vh=window.innerHeight||800;
    const small=window.innerWidth<=650;
    chapters.forEach((sec)=>{const r=sec.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;const p=(r.top+r.height/2-vh/2)/(vh+r.height);const shift=small?0:Math.max(-26,Math.min(80,p*-140));sec.style.setProperty('--chap-shift',shift.toFixed(1)+'px')});
    if(procWrap){const r=procWrap.getBoundingClientRect();
      if(wideProcess()){const p=Math.max(0,Math.min(1,(vh*.82-r.top)/(r.height+vh*.35)));procWrap.style.setProperty('--proc',p.toFixed(3));procSteps.forEach((s,i)=>s.classList.toggle('is-lit',p>.02&&p>=(i/(procSteps.length-1||1))*.96))}
      else{procSteps.forEach((s)=>{const b=s.getBoundingClientRect();if(b.top<vh*.8)s.classList.add('is-lit')})}}
  };
  const onScroll=()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}};
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);update();
}
})();
