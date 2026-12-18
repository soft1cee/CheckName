(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cards='.fview .fstat,.fview .glass.card,.fview .fscan,.fview .fcard,.fview .admin-panel,.fview .calendar-card';
const style=document.createElement('style');
style.textContent=`
.cn-lit{isolation:isolate}
.cn-light-layer{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:2}
.cn-light-layer::before,.cn-light-layer::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0}
.cn-light-layer::before{border-radius:inherit;background:radial-gradient(260px circle at var(--cn-x,50%) var(--cn-y,50%),rgba(108,180,255,.17),rgba(107,113,255,.06) 42%,transparent 72%);box-shadow:inset 0 0 0 1px rgba(128,195,255,.6),inset 0 0 22px rgba(88,151,255,.13);transition:opacity .3s ease}
.cn-lit.cn-hover .cn-light-layer::before{opacity:1}
.cn-light-layer::after{inset:-45% auto -45% -55%;width:42%;background:linear-gradient(90deg,transparent,rgba(122,170,255,.04) 25%,rgba(172,215,255,.27) 50%,rgba(136,148,255,.06) 75%,transparent);transform:skewX(-18deg)}
.cn-light-layer.cn-sweep::after{animation:cn-card-sweep 1.05s cubic-bezier(.22,.7,.2,1) both;animation-delay:var(--cn-delay,0ms)}
.cn-light-layer.cn-sweep::before{animation:cn-border-glow 1.05s ease both;animation-delay:var(--cn-delay,0ms)}
@keyframes cn-border-glow{0%,100%{opacity:0}30%{opacity:1}65%{opacity:.65}}
@keyframes cn-card-sweep{0%{opacity:0;transform:translateX(0) skewX(-18deg)}18%{opacity:1}75%{opacity:.8}100%{opacity:0;transform:translateX(390%) skewX(-18deg)}}
.cn-scene-light{position:fixed;overflow:hidden;pointer-events:none;z-index:45;contain:paint}
.cn-scene-light i{position:absolute;top:-40%;bottom:-40%;left:-48%;width:38%;background:linear-gradient(90deg,transparent,rgba(70,121,255,.06) 20%,rgba(110,184,255,.23) 43%,rgba(213,231,255,.35) 50%,rgba(125,135,255,.16) 60%,transparent);filter:blur(9px);mix-blend-mode:screen;transform:skewX(-20deg)}
@media(prefers-reduced-motion:reduce){.cn-light-layer,.cn-scene-light{display:none!important}}
`;
document.head.append(style);
function decorate(){
 if(reduced.matches)return;
 document.querySelectorAll(cards).forEach(card=>{
  if(card.querySelector(':scope > .cn-light-layer'))return;
  if(getComputedStyle(card).position==='static')card.style.position='relative';
  card.classList.add('cn-lit');
  const layer=document.createElement('span');layer.className='cn-light-layer';layer.setAttribute('aria-hidden','true');card.append(layer);
 });
}
let queued=false;
new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorate()})}).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType==='touch')return;
 const card=e.target instanceof Element?e.target.closest('.cn-lit'):null;
 document.querySelectorAll('.cn-lit.cn-hover').forEach(c=>{if(c!==card)c.classList.remove('cn-hover')});
 if(!card)return;
 const r=card.getBoundingClientRect();
 card.style.setProperty('--cn-x',(e.clientX-r.left)+'px');card.style.setProperty('--cn-y',(e.clientY-r.top)+'px');card.classList.add('cn-hover');
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>document.querySelectorAll('.cn-hover').forEach(c=>c.classList.remove('cn-hover')));
let scene=null;
function sceneSweep(){
 if(reduced.matches||!Element.prototype.animate)return;
 scene?.remove();
 const main=document.querySelector('.main');if(!main)return;
 const r=main.getBoundingClientRect(),left=Math.max(0,r.left),right=Math.min(innerWidth,r.right);
 if(right<=left)return;
 const el=document.createElement('div');el.className='cn-scene-light';el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{left:left+'px',top:'0px',width:(right-left)+'px',height:innerHeight+'px'});
 const beam=document.createElement('i');el.append(beam);document.body.append(el);scene=el;
 const a=beam.animate([{transform:'translateX(0) skewX(-20deg)',opacity:0},{opacity:1,offset:.22},{opacity:.8,offset:.7},{transform:'translateX(420%) skewX(-20deg)',opacity:0}],{duration:760,easing:'cubic-bezier(.22,.65,.25,1)',fill:'both'});
 a.finished.catch(()=>{}).finally(()=>{el.remove();if(scene===el)scene=null});
}
function cardSweep(){
 if(reduced.matches)return;
 decorate();
 document.querySelectorAll('.fview.on .cn-light-layer').forEach((layer,i)=>{
  layer.classList.remove('cn-sweep');void layer.offsetWidth;
  layer.style.setProperty('--cn-delay',Math.min(i*85,425)+'ms');layer.classList.add('cn-sweep');
  layer.addEventListener('animationend',()=>layer.classList.remove('cn-sweep'),{once:true});
 });
}
const transition=window.transitionCheckNameView;
if(transition)window.transitionCheckNameView=commit=>{
 sceneSweep();
 return transition(()=>{commit();requestAnimationFrame(cardSweep)});
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate,{once:true});else decorate();
})();
