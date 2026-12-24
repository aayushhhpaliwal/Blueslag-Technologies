(function(){'use strict';
const root=document.querySelector('.bsp-page[data-elementor-custom-html]');
if(!root||root.dataset.interactiveLayer==='1')return;root.dataset.interactiveLayer='1';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Make a div behave like a toggle button for mouse, touch and keyboard
const asButton=(el,label,onPick)=>{el.setAttribute('role','button');el.setAttribute('tabindex','0');if(label)el.setAttribute('aria-label',label);
  el.addEventListener('click',onPick);el.addEventListener('keydown',(e)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPick()}})};

/* ---------- A. Hero dashboard (Shopify-style analytics) ---------- */
(()=>{
  const dash=root.querySelector('.bsp-dashboard');if(!dash)return;
  const tiles=[...dash.querySelectorAll('.bsp-metric')];const chart=dash.querySelector('.bsp-chart');
  const line=chart&&chart.querySelector('.bsp-curve-line');const fill=chart&&chart.querySelector('.bsp-curve-fill');
  const prev=chart&&chart.querySelector('.bsp-curve-prev');const point=chart&&chart.querySelector('.bsp-chart-point');
  const headLabel=dash.querySelector('.bsp-chart-head span');
  const yLabels=[...dash.querySelectorAll('.bsp-shop-y')];const xLabels=[...dash.querySelectorAll('.bsp-shop-x span')];
  if(tiles.length<4||!chart||!line||!fill||!prev)return;
  // Illustrative 30-day store data (current period, previous period); the tiles show the totals
  const D={"sales":[[20098,19200,19398,20756,20562,23837,23615,22757,22473,22393,24561,23321,26891,27887,28176,29072,28880,26823,29060,31676,32792,32794,32914,32055,35395,33472,38540,40962,33555,38395],[21456,18776,19472,20961,19409,21728,24422,21880,19800,22835,21120,19702,24984,23145,22411,20764,23294,23057,20924,24132,26714,21775,22425,23536,24815,24361,25240,25189,24202,23511]],"sessions":[[1358,1367,1332,1390,1440,1567,1482,1385,1446,1522,1422,1458,1633,1672,1635,1534,1630,1652,1672,1753,1904,1664,1662,1818,1736,1766,2065,1993,1946,2016],[1386,1371,1347,1379,1294,1438,1499,1452,1433,1399,1316,1324,1536,1567,1345,1462,1492,1460,1368,1525,1474,1396,1480,1486,1453,1438,1621,1694,1566,1519]],"orders":[[31,31,29,33,32,38,34,35,34,35,39,35,39,41,44,42,45,43,47,50,53,51,50,49,51,49,59,63,48,54],[35,32,33,33,32,33,39,36,31,36,34,32,39,35,36,31,39,35,35,41,42,34,37,38,42,37,40,40,41,38]]};
  const num=(v)=>Math.round(v).toLocaleString('en-IN');
  const dec=(v)=>Number.isInteger(v)?String(v):v.toFixed(1);
  const conv=(o,s)=>o.map((x,i)=>x/s[i]*100);
  const SERIES=[
    {name:'Total sales',cur:D.sales[0],prev:D.sales[1],fmt:(v)=>'\u20B9'+num(v),axis:(v)=>v?'\u20B9'+dec(v/1000)+'K':'\u20B90'},
    {name:'Sessions',cur:D.sessions[0],prev:D.sessions[1],fmt:num,axis:(v)=>v>=1000?dec(v/1000)+'K':String(v)},
    {name:'Conversion rate',cur:conv(D.orders[0],D.sessions[0]),prev:conv(D.orders[1],D.sessions[1]),fmt:(v)=>v.toFixed(2)+'%',axis:(v)=>dec(v)+'%'},
    {name:'Orders',cur:D.orders[0],prev:D.orders[1],fmt:num,axis:(v)=>dec(v)}
  ];
  const niceMax=(m)=>{const p=Math.pow(10,Math.floor(Math.log10(m)));for(const s of [1,2,3,4,5,6,8,10]){if(s*p>=m*1.04)return s*p}return 10*p};
  const W=480,H=180,TOP=8,BOT=180,N=D.sales[0].length;
  const xs=Array.from({length:N},(_,i)=>i*W/(N-1));
  const scale=(s)=>{const max=niceMax(Math.max(...s.cur,...s.prev));const f=(v)=>v.map((x)=>BOT-x/max*(BOT-TOP));return {max,cur:f(s.cur),prev:f(s.prev)}};
  const pathFrom=(ys)=>{let d=`M${xs[0].toFixed(1)} ${ys[0].toFixed(1)}`;
    for(let i=0;i<ys.length-1;i++){const x0=xs[i-1]??xs[i],y0=ys[i-1]??ys[i],x1=xs[i],y1=ys[i],x2=xs[i+1],y2=ys[i+1],x3=xs[i+2]??x2,y3=ys[i+2]??y2;
      d+=` C${(x1+(x2-x0)/6).toFixed(1)} ${(y1+(y2-y0)/6).toFixed(1)} ${(x2-(x3-x1)/6).toFixed(1)} ${(y2-(y3-y1)/6).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
    return d};
  // Dates: the 30 days ending yesterday, so the card never looks stale
  const day=new Date();day.setHours(12,0,0,0);
  const dates=xs.map((_,i)=>{const d=new Date(day);d.setDate(day.getDate()-(N-i));return d.toLocaleDateString('en-IN',{day:'numeric',month:'short'})});
  if(xLabels.length===3){xLabels[0].textContent=dates[0];xLabels[1].textContent=dates[Math.floor(N/2)];xLabels[2].textContent=dates[N-1]}
  let current=0,view=scale(SERIES[0]),anim=0,scrubIndex=-1;
  const setAxis=(s,max)=>{yLabels.forEach((el,i)=>{el.textContent=s.axis(max*(1-i/2))})};
  const draw=(v)=>{const d=pathFrom(v.cur);line.setAttribute('d',d);fill.setAttribute('d',d+` L${W} ${H} H0Z`);prev.setAttribute('d',pathFrom(v.prev));
    if(point){point.setAttribute('cx',xs[N-1].toFixed(1));point.setAttribute('cy',v.cur[N-1].toFixed(1))}};
  setAxis(SERIES[0],view.max);
  // Scrubber parts
  const scrubLine=document.createElement('i');scrubLine.className='bsp-scrub-line';
  const scrubDot=document.createElement('i');scrubDot.className='bsp-scrub-dot';
  const tip=document.createElement('div');tip.className='bsp-scrub-tip';
  const hint=document.createElement('span');hint.className='bsp-scrub-hint';hint.textContent=window.matchMedia('(hover: hover)').matches?'Hover the chart \u2194':'Drag across the chart';
  const live=document.createElement('span');live.setAttribute('aria-live','polite');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
  [scrubLine,scrubDot,tip,hint].forEach((n)=>n.setAttribute('aria-hidden','true'));chart.append(scrubLine,scrubDot,tip,hint,live);
  chart.classList.add('is-scrubbable');chart.setAttribute('tabindex','0');chart.setAttribute('role','group');
  const describe=()=>`Illustrative ${SERIES[current].name} for the last 30 days. Use left and right arrow keys to read each day.`;
  chart.setAttribute('aria-label',describe());
  const showScrub=(i)=>{scrubIndex=Math.max(0,Math.min(N-1,i));const xp=xs[scrubIndex]/W*100,yp=view.cur[scrubIndex]/H*100;
    scrubLine.style.left=xp+'%';scrubDot.style.left=xp+'%';scrubDot.style.top=yp+'%';
    tip.style.left=Math.max(16,Math.min(84,xp))+'%';
    const s=SERIES[current];const a=s.fmt(s.cur[scrubIndex]),b=s.fmt(s.prev[scrubIndex]);
    tip.innerHTML=`<small>${dates[scrubIndex]}</small>${s.name} ${a}<span>Previous period ${b}</span>`;
    live.textContent=`${dates[scrubIndex]}: ${s.name} ${a}, previous period ${b}`;
    chart.classList.add('is-scrubbing','was-used','is-ready')};
  const hideScrub=()=>{chart.classList.remove('is-scrubbing');scrubIndex=-1};
  const indexAt=(clientX)=>{const r=chart.getBoundingClientRect();return Math.round((clientX-r.left)/r.width*(N-1))};
  chart.addEventListener('pointermove',(e)=>showScrub(indexAt(e.clientX)));
  chart.addEventListener('pointerdown',(e)=>showScrub(indexAt(e.clientX)));
  chart.addEventListener('pointerleave',hideScrub);
  chart.addEventListener('keydown',(e)=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();
    showScrub(scrubIndex<0?N-1:scrubIndex+(e.key==='ArrowRight'?1:-1))});
  chart.addEventListener('blur',hideScrub);
  // Switch metric: morph both lines and relabel the axis
  const select=(n)=>{if(n===current)return;current=n;
    tiles.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===n)));
    if(headLabel)headLabel.textContent=`${SERIES[n].name} over time`;
    chart.setAttribute('aria-label',describe());chart.classList.add('is-ready');
    const from=view,to=scale(SERIES[n]);setAxis(SERIES[n],to.max);cancelAnimationFrame(anim);
    if(reduce){view=to;draw(view);if(scrubIndex>=0)showScrub(scrubIndex);return}
    const t0=performance.now(),DUR=650,mix=(a,b,e)=>a.map((y,i)=>y+(b[i]-y)*e);
    const step=(t)=>{const k=Math.min(1,(t-t0)/DUR),e=1-Math.pow(1-k,3);view={max:to.max,cur:mix(from.cur,to.cur,e),prev:mix(from.prev,to.prev,e)};draw(view);if(scrubIndex>=0)showScrub(scrubIndex);if(k<1)anim=requestAnimationFrame(step)};
    anim=requestAnimationFrame(step)};
  tiles.forEach((t,i)=>{t.classList.add('is-selectable');asButton(t,`Show ${SERIES[i].name} over time`,()=>select(i));t.setAttribute('aria-pressed',String(i===0))});
  const settle=()=>chart.classList.add('is-ready');
  line.addEventListener('animationend',settle,{once:true});setTimeout(settle,reduce?0:4200);
  // "Visitors right now" drifts a little, like Shopify's live view
  const liveCount=dash.querySelector('.bsp-dash-status b');
  if(liveCount&&!reduce){let v=Number(liveCount.textContent)||128;
    setInterval(()=>{if(document.hidden)return;const r=dash.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
      v=Math.max(112,Math.min(148,v+Math.round(Math.random()*8-4)));liveCount.textContent=String(v)},2600)}
})();

/* ---------- B. Journey stages ---------- */
(()=>{
  const journey=root.querySelector('.bsp-journey');if(!journey)return;
  const steps=[...journey.querySelectorAll('.bsp-journey-step')];if(!steps.length)return;
  const STAGES=[
    {title:'Earn the first look.',text:'Scroll-stopping creative and the right audiences, so the first impression is worth a click.',href:'#bsp-creative',link:'See the Creative Lab'},
    {title:'Answer doubts before they cost you.',text:'Product pages and landing flows that handle objections before they turn into drop-offs.',href:'#bsp-funnel',link:'See the funnel diagnosis'},
    {title:'Make buying the easy part.',text:'A cleaner path to checkout and campaigns structured around real orders, not just clicks.',href:'#bsp-structure',link:'See the account blueprint'},
    {title:'Turn buyers into regulars.',text:'Retention signals and repeat-purchase offers that make every new customer worth more.',href:'#bsp-process',link:'See the operating rhythm'}
  ];
  const wrap=document.createElement('div');wrap.className='bsp-journey-wrap';journey.parentNode.insertBefore(wrap,journey);wrap.append(journey);
  const card=document.createElement('div');card.className='bsp-journey-detail';card.id='bsp-journey-detail';card.setAttribute('aria-live','polite');wrap.append(card);
    const render=(i,fromUser)=>{const s=STAGES[i];if(!s)return;const name=steps[i].querySelector('b')?.textContent||'';
    card.innerHTML=`<span class="bsp-journey-detail-num" aria-hidden="true">0${i+1}</span><small>${name}</small><strong>${s.title}</strong><p>${s.text}</p><a href="${s.href}">${s.link} \u2192</a>`;
    const sr=steps[i].getBoundingClientRect(),wr=wrap.getBoundingClientRect();card.style.setProperty('--caret',Math.max(14,sr.left+sr.width/2-wr.left-6)+'px');
    steps.forEach((st,n)=>{st.setAttribute('aria-pressed',String(n===i));st.classList.toggle('is-active',n===i)});
    if(!reduce){card.classList.remove('is-swapping');void card.offsetWidth;card.classList.add('is-swapping')}
    if(fromUser)journey.dataset.userPicked='1'};
  steps.forEach((st,i)=>{st.classList.add('is-selectable');st.setAttribute('aria-controls','bsp-journey-detail');asButton(st,null,()=>render(i,true));
    st.addEventListener('pointerenter',()=>{if(window.matchMedia('(hover: hover)').matches)render(i,true)})});
  render(0,false);
  // Follow the creative layer's live signal until the visitor picks a stage (that layer then stops its loop)
  new MutationObserver(()=>{if(journey.dataset.userPicked==='1')return;const i=steps.findIndex((st)=>st.classList.contains('is-active'));if(i>=0&&card.dataset.shown!==String(i)){card.dataset.shown=String(i);render(i,false)}})
    .observe(journey,{subtree:true,attributes:true,attributeFilter:['class']});
})();

/* ---------- C. CTA growth-bottleneck picker ---------- */
(()=>{
  const cta=root.querySelector('.bsp-cta-inner');const actions=cta&&cta.querySelector('.bsp-cta-actions');if(!actions)return;
  const wa=actions.querySelector('a[href^="https://wa.me/"]');
  const waBase=wa?wa.getAttribute('href'):'';
  const OPTIONS=[
    {label:'Ads stopped working',text:'Creative fatigue is the usual culprit. We would start in the Creative Lab with fresh hooks tested head-to-head.',href:'#bsp-creative',chapter:'02'},
    {label:'CAC keeps rising',text:'Rising acquisition cost often starts after the click. We would trace the full funnel before touching budgets.',href:'#bsp-funnel',chapter:'01'},
    {label:'Visitors don\u2019t buy',text:'We would audit product pages, offers and checkout so more of the traffic you already pay for converts.',href:'#bsp-funnel',chapter:'01'},
    {label:'Can\u2019t scale spend',text:'We would confirm a proven winner first, then scale it vertically and horizontally without breaking efficiency.',href:'#bsp-scaling',chapter:'04'},
    {label:'Messy ad account',text:'We would rebuild the structure so every test is readable and every rupee has a clear job.',href:'#bsp-structure',chapter:'03'}
  ];
  const box=document.createElement('div');box.className='bsp-picker';box.setAttribute('role','group');box.setAttribute('aria-labelledby','bsp-picker-title');
  box.innerHTML=`<p class="bsp-picker-title" id="bsp-picker-title">What\u2019s slowing your growth right now?</p><div class="bsp-picker-chips"></div><div class="bsp-picker-result" aria-live="polite" hidden></div>`;
  const chips=box.querySelector('.bsp-picker-chips'),result=box.querySelector('.bsp-picker-result');
  OPTIONS.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.className='bsp-picker-chip';b.textContent=o.label;b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';
      chips.querySelectorAll('.bsp-picker-chip').forEach((c)=>c.setAttribute('aria-pressed','false'));
      if(!on){result.hidden=true;if(wa)wa.setAttribute('href',waBase);return}
      b.setAttribute('aria-pressed','true');
      result.innerHTML=`<b aria-hidden="true">${o.chapter}</b><p>${o.text}</p><a href="${o.href}">See how we fix it \u2191</a>`;result.hidden=false;
      if(!reduce){result.style.animation='none';void result.offsetWidth;result.style.animation=''}
      if(wa&&waBase){try{const u=new URL(waBase);const base=u.searchParams.get('text')||'';u.searchParams.set('text',`${base} Our biggest challenge right now: ${o.label}.`);wa.setAttribute('href',u.toString())}catch(err){}}
    });chips.append(b)});
  actions.parentNode.insertBefore(box,actions);
})();
})();
