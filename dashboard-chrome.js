(()=>{
const icons={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
 moon:'<path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5z"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
window.installDashboardChrome=()=>{
 const q=s=>document.querySelector(s),side=q('.sidebar'),main=q('.main'),top=q('.main .top');
 if(!side||!main||!top||top.classList.contains('dashboard-header'))return;
 const toggle=document.createElement('button');toggle.type='button';toggle.className='dashboard-theme-toggle';
 function update(){
  const light=document.documentElement.dataset.theme==='light';
  toggle.innerHTML=icon(light?'moon':'sun')+'<span>Theme: '+(light?'Light':'Dark')+'</span>';
  toggle.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');toggle.setAttribute('aria-pressed',String(light));
 }
 toggle.onclick=()=>{const theme=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;try{localStorage.setItem('checkname-theme',theme)}catch{}update()};
 update();top.classList.add('dashboard-header');top.setAttribute('role','banner');
 const brand=side.querySelector(':scope > .brand');if(brand){brand.classList.add('dashboard-header-brand');top.prepend(brand)}
 const actions=document.createElement('div');actions.className='dashboard-header-actions';const account=top.querySelector('.top-account');actions.append(toggle);if(account)actions.append(account);top.append(actions);
 const routes=new Map([...side.querySelectorAll('.nav[data-route-id]')].map(n=>[n.dataset.routeId,n]));
 side.querySelectorAll('.navlabel').forEach(n=>n.remove());
 const mainNav=document.createElement('div');mainNav.className='dashboard-nav-main';
 const bottomNav=document.createElement('div');bottomNav.className='dashboard-nav-bottom';
 function group(parent,label,ids){
  const nodes=ids.map(id=>routes.get(id)).filter(Boolean);if(!nodes.length)return;
  const section=document.createElement('div');section.className='dashboard-nav-group';
  const title=document.createElement('div');title.className='navlabel';title.textContent=label;section.append(title);
  nodes.forEach(n=>{n.setAttribute('role','button');n.tabIndex=0;if(!n.onkeydown)n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();n.click()}};section.append(n)});
  parent.append(section);
 }
 group(mainNav,'WORKSPACE',['overview','scan','members','history']);group(mainNav,'MANAGEMENT',['accounts']);
 group(bottomNav,'PREFERENCES',['settings']);
 side.querySelectorAll('.workspace-settings-nav').forEach(n=>n.remove());
 side.append(mainNav);if(bottomNav.childElementCount)side.append(bottomNav);

};
})();
