(()=>{
const icons={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
 moon:'<path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5z"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
window.installDashboardChrome=()=>{
 const q=s=>document.querySelector(s),side=q('.sidebar'),main=q('.main'),top=q('.main .top');
 if(!side||!main||!top||q('.dashboard-footer'))return;
 const toggle=document.createElement('button');toggle.type='button';toggle.className='dashboard-theme-toggle';
 function update(){
  const light=document.documentElement.dataset.theme==='light';
  toggle.innerHTML=icon(light?'moon':'sun')+'<span>'+(light?'Dark':'Light')+'</span>';
  toggle.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');toggle.setAttribute('aria-pressed',String(light));
 }
 toggle.onclick=()=>{const theme=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;try{localStorage.setItem('checkname-theme',theme)}catch{}update()};
 update();top.classList.add('dashboard-header');top.setAttribute('role','banner');
 const actions=document.createElement('div');actions.className='dashboard-header-actions';const account=top.querySelector('.top-account');actions.append(toggle);if(account)actions.append(account);top.append(actions);
 const routes=new Map([...side.querySelectorAll('.nav[data-route-id]')].map(n=>[n.dataset.routeId,n]));
 const settings=side.querySelector('.workspace-settings-nav');
 side.querySelectorAll('.navlabel').forEach(n=>n.remove());
 function group(label,ids,bottom=false){
  const nodes=ids.map(id=>routes.get(id)).filter(Boolean);if(!nodes.length)return;
  const section=document.createElement('div');section.className='dashboard-nav-group'+(bottom?' dashboard-nav-bottom':'');
  const title=document.createElement('div');title.className='navlabel';title.textContent=label;section.append(title);
  nodes.forEach(n=>{n.setAttribute('role','button');n.tabIndex=0;if(!n.onkeydown)n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();n.click()}};
   if(n.dataset.routeId==='settings'&&settings){section.append(settings)}else section.append(n)});
  side.append(section);
 }
 group('WORKSPACE',['overview','scan','members','history']);group('MANAGEMENT',['accounts']);group('PREFERENCES',['settings'],true);
 const footer=document.createElement('footer');footer.className='dashboard-footer';
 footer.innerHTML='<div class="dashboard-footer-brand"><span class="footer-mark">✓</span><span>CheckName <small>Attendance workspace</small></span></div><div class="dashboard-footer-actions"><button type="button" data-footer-route="overview">Overview</button><button type="button" data-footer-route="history">History</button><button type="button" class="footer-top">Back to top ↑</button></div>';
 footer.querySelectorAll('[data-footer-route]').forEach(b=>b.onclick=()=>window.goCheckName(b.dataset.footerRoute));
 footer.querySelector('.footer-top').onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 main.append(footer);
};
})();
