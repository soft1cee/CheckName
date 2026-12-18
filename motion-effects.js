(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cards='.fview .fstat,.fview .glass.card,.fview .fscan,.fview .fcard,.fview .admin-panel,.fview .workspace-settings-box';
const style=document.createElement('style');
style.textContent=`
.cn-lit{isolation:isolate}
.cn-light-layer{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:2}
.cn-light-layer::before,.cn-light-layer::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0}
.cn-light-layer::before{border-radius:inherit;background:radial-gradient(230px circle at var(--cn-x,50%) var(--cn-y,50%),rgba(105,170,255,.14),rgba(107,133,255,.045) 43%,transparent 72%);box-shadow:inset 0 0 0 1px rgba(128,195,255,.48),inset 0 0 18px rgba(88,151,255,.1);transition:opacity .32s ease}
.cn-lit.cn-hover .cn-light-layer::before{opacity:1}
.cn-light-layer::after{inset:-45% auto -45% -55%;width:42%;background:linear-gradient(90deg,transparent,rgba(122,170,255,.025) 25%,rgba(172,215,255,.2) 50%,rgba(136,148,255,.045) 75%,transparent);transform:skewX(-18deg)}
.cn-light-layer.cn-sweep::after{animation:cn-card-sweep 1.05s cubic-bezier(.22,.7,.2,1) both;animation-delay:var(--cn-delay,0ms)}
.cn-light-layer.cn-sweep::before{animation:cn-border-glow 1.05s ease both;animation-delay:var(--cn-delay,0ms)}
@keyframes cn-border-glow{0%,100%{opacity:0}30%{opacity:1}65%{opacity:.55}}
@keyframes cn-card-sweep{0%{opacity:0;transform:translateX(0) skewX(-18deg)}18%{opacity:1}75%{opacity:.7}100%{opacity:0;transform:translateX(390%) skewX(-18deg)}}
.cn-scene-light{position:fixed;overflow:hidden;pointer-events:none;z-index:45;contain:paint}
.cn-scene-light i{position:absolute;top:-40%;bottom:-40%;left:-48%;width:38%;background:linear-gradient(90deg,transparent,rgba(70,121,255,.035) 20%,rgba(110,184,255,.17) 43%,rgba(186,220,255,.27) 50%,rgba(125,155,255,.11) 60%,transparent);filter:blur(9px);mix-blend-mode:screen;transform:skewX(-20deg)}
.sidebar .nav{position:relative;overflow:hidden;isolation:isolate}
.sidebar .nav.active{box-shadow:inset 3px 0 #159cff,0 0 18px rgba(54,151,255,.15)!important}
.sidebar .nav.active::before{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(ellipse at 10% 50%,rgba(65,167,255,.19),transparent 75%);z-index:-1}
.sidebar .nav.active::after{content:"";position:absolute;top:-50%;bottom:-50%;left:-65%;width:50%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(150,207,255,.18),transparent);animation:cn-nav-sweep .95s cubic-bezier(.22,.7,.2,1) both}
@keyframes cn-nav-sweep{from{transform:translateX(0) skewX(-18deg);opacity:0}25%{opacity:1}to{transform:translateX(360%) skewX(-18deg);opacity:0}}
@media(prefers-reduced-motion:reduce){.cn-light-layer,.cn-scene-light,.sidebar .nav.active::after{display:none!important}}
`;
document.head.append(style);
let sweepUntil=0;
function decorate(){
 if(reduced.matches)return;
 document.querySelectorAll(cards).forEach(card=>{
  if(card.querySelector(':scope > .cn-light-layer'))return;
  if(getComputedStyle(card).position==='static')card.style.position='relative';
  card.classList.add('cn-lit');
  const layer=document.createElement('span');layer.className='cn-light-layer';layer.setAttribute('aria-hidden','true');card.append(layer);
  if(performance.now()<sweepUntil&&card.closest('.fview.on'))startSweep(layer,0);
 });
}
let queued=false;
new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorate()})}).observe(document.documentElement,{childList:true,subtree:true});
let hovered=null,pointerFrame=0,point=null;
function clearHover(){if(hovered)hovered.classList.remove('cn-hover');hovered=null}
document.addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType==='touch')return;
 point={x:e.clientX,y:e.clientY,target:e.target};
 if(pointerFrame)return;
 pointerFrame=requestAnimationFrame(()=>{
  pointerFrame=0;if(!point)return;
  const card=point.target instanceof Element?point.target.closest('.cn-lit'):null;
  if(card!==hovered){clearHover();hovered=card}
  if(!card)return;
  const r=card.getBoundingClientRect();
  card.style.setProperty('--cn-x',(point.x-r.left)+'px');card.style.setProperty('--cn-y',(point.y-r.top)+'px');card.classList.add('cn-hover');
 });
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{point=null;clearHover()});
let scene=null;
function sceneSweep(){
 scene?.remove();scene=null;
 if(reduced.matches||!Element.prototype.animate)return;
 const main=document.querySelector('.main');if(!main)return;
 const r=main.getBoundingClientRect(),left=Math.max(0,r.left),right=Math.min(innerWidth,r.right);
 if(right<=left)return;
 const el=document.createElement('div');el.className='cn-scene-light';el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{left:left+'px',top:'0px',width:(right-left)+'px',height:innerHeight+'px'});
 const beam=document.createElement('i');el.append(beam);document.body.append(el);scene=el;
 const a=beam.animate([{transform:'translateX(0) skewX(-20deg)',opacity:0},{opacity:1,offset:.25},{opacity:.75,offset:.68},{transform:'translateX(420%) skewX(-20deg)',opacity:0}],{duration:900,easing:'cubic-bezier(.22,.65,.25,1)',fill:'both'});
 a.finished.catch(()=>{}).finally(()=>{el.remove();if(scene===el)scene=null});
}
function startSweep(layer,i){
 if(layer._cnSweepNavigation===navigation)return;
 layer._cnSweepNavigation=navigation;
 layer.classList.remove('cn-sweep');void layer.offsetWidth;
 const delay=layer.parentElement.style.getPropertyValue('--cn-enter-delay')||Math.min(i*140,980)+'ms';
 layer.style.setProperty('--cn-delay',delay);layer.classList.add('cn-sweep');
 setTimeout(()=>{if(layer._cnSweepNavigation===navigation)layer.classList.remove('cn-sweep')},2400);
}
function cardSweep(){
 if(reduced.matches)return;
 decorate();
 document.querySelectorAll('.fview.on .cn-light-layer').forEach(startSweep);
}
let animations=[],navigation=0;
window.transitionCheckNameView=async commit=>{
 const id=++navigation;
 animations.forEach(a=>a.cancel());animations=[];clearHover();sceneSweep();
 if(reduced.matches||!Element.prototype.animate){commit();return}
 const old=document.querySelector('.fview.on');
 if(old){
  const exit=old.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-9px)'}],{duration:240,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'});
  animations=[exit];
  try{await exit.finished}catch{return}
  if(id!==navigation)return;
  commit();exit.cancel();
 }else commit();
 const page=document.querySelector('.fview.on');if(!page)return;
 const targets=[];
 for(const child of page.children){
  if(child.matches('.fstats,.admin-grid'))targets.push(...child.children);
  else if(child.id==='fhistory')targets.push(...child.children);
  else targets.push(child);
 }
 animations=targets.filter(el=>getComputedStyle(el).display!=='none').slice(0,16).map((el,i)=>el.animate(
  [{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],
  {duration:650,delay:(el.style.setProperty('--cn-enter-delay',Math.min(i*140,1400)+'ms'),Math.min(i*140,1400)),easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}
 ));
 sweepUntil=performance.now()+2600;requestAnimationFrame(cardSweep);
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate,{once:true});else decorate();
})();
