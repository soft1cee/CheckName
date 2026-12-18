(()=>{
const paths={
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m10 10v-2a4 4 0 0 0-3-3.9m-1-12a4 4 0 0 1 0 7.8"/>',
 shield:'<path d="M12 22s8-3 8-10V5l-8-3-8 3v7c0 7 8 10 8 10zM9 12l2 2 4-5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9m-4 4 3 3m-1-5 3 3"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k]}</svg>`;
window.buildAccountPage=({client,role,username,side,accountIcon})=>{
 const page=document.createElement('section');page.className='fview accounts-page';page.id='f-accounts';
 page.innerHTML=`
 <div class="accounts-heading heading"><div><div class="accounts-eyebrow">${icon('shield')} ACCESS CONTROL</div><h1>Account management</h1><div class="subtitle">จัดการบัญชีผู้ใช้และสิทธิ์การเข้าถึง Dashboard</div></div>
 <button class="button account-add-toggle" type="button" aria-expanded="false" aria-controls="account-create-panel">${icon('plus')} เพิ่มบัญชี</button></div>
 <div class="account-page-card account-summary glass" aria-label="สรุปบัญชี">
 ${[['total','บัญชีทั้งหมด','users'],['admin','Admin','shield'],['dev','Dev','key'],['user','User','users']].map(([id,label,ic])=>`<div class="account-metric"><span class="account-metric-icon">${icon(ic)}</span><div><span>${label}</span><strong data-count="${id}">—</strong></div></div>`).join('')}
 </div>
 <div class="accounts-layout">
 <div class="account-page-card glass account-directory">
 <div class="account-section-title"><div><h2>บัญชีผู้ใช้</h2><p>ค้นหาและจัดการบัญชีในระบบ</p></div><span class="account-count-pill" id="account-count-pill">—</span></div>
 <div id="account-create-panel" class="account-create-panel" hidden>
 <form id="manage-add"><div class="account-form-grid"><label>Username<input name="username" autocomplete="off" placeholder="ชื่อผู้ใช้" required minlength="3" maxlength="32" pattern="[a-zA-Z0-9_]+"></label>
 <label>Password<input name="password" autocomplete="new-password" type="password" placeholder="อย่างน้อย 4 ตัว" required minlength="4"></label></div>
 <div class="account-form-actions"><button type="button" class="button secondary small account-create-cancel">ยกเลิก</button><button class="button small">สร้างบัญชี</button></div></form></div>
 <div class="account-filters"><label class="account-search">${icon('search')}<input id="account-search" type="search" placeholder="ค้นหา Username" aria-label="ค้นหา Username"></label>
 <select id="account-role-filter" aria-label="กรอง Role"><option value="">ทุก Role</option><option value="user">User</option><option value="admin">Admin</option><option value="dev">Dev</option></select></div>
 <div id="manage-error" class="account-feedback" role="status"></div><div id="manage-list" class="account-list"></div>
 </div>
 <div class="account-page-card glass account-permissions" id="manage-permissions"></div>
 </div>`;
 document.querySelector('.main').append(page);
 const nav=document.createElement('div');nav.className='nav';nav.dataset.routeId='accounts';nav.innerHTML=`<span class="ic">${accountIcon}</span><span>Account management</span>`;
 side.querySelector('.nav:last-of-type')?.after(nav);if(!nav.isConnected)side.append(nav);
 const q=s=>page.querySelector(s),list=q('#manage-list'),feedback=q('#manage-error'),panel=q('#account-create-panel'),toggle=q('.account-add-toggle');
 if(role!=='dev'){q('#manage-permissions').remove();q('.accounts-layout').classList.add('without-permissions')}
 let accounts=[],loadId=0;
 function message(t){feedback.textContent=t}
 function showCreate(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)q('#manage-add [name=username]').focus();else q('#manage-add').reset()}
 toggle.onclick=()=>showCreate(panel.hidden);q('.account-create-cancel').onclick=()=>showCreate(false);
 function render(){
  const counts={total:accounts.length,admin:0,dev:0,user:0};accounts.forEach(a=>{if(a.role in counts)counts[a.role]++});
  page.querySelectorAll('[data-count]').forEach(el=>el.textContent=counts[el.dataset.count]);
  const term=q('#account-search').value.trim().toLowerCase(),filter=q('#account-role-filter').value;
  const shown=accounts.filter(a=>a.email.split('@')[0].toLowerCase().includes(term)&&(!filter||a.role===filter));
  q('#account-count-pill').textContent=shown.length+' บัญชี';list.replaceChildren();
  if(!shown.length){const empty=document.createElement('div');empty.className='account-empty';empty.textContent='ไม่พบบัญชีที่ตรงกับการค้นหา';list.append(empty);return}
  for(const a of shown){
   const name=a.email.split('@')[0],row=document.createElement('div');row.className='account-entry';
   const avatar=document.createElement('span');avatar.className='account-avatar';avatar.textContent=name.slice(0,2).toUpperCase();avatar.dataset.role=a.role;
   const identity=document.createElement('div');identity.className='account-identity';
   const title=document.createElement('strong');title.textContent=name;
   const meta=document.createElement('span');meta.className='account-role-badge';meta.dataset.role=a.role;meta.textContent=a.role+(name===username?' · คุณ':'');
   identity.append(title,meta);row.append(avatar,identity);
   const actions=document.createElement('div');actions.className='account-actions';
   if(role==='dev'&&name!==username){
    const select=document.createElement('select');select.className='account-role-select';select.setAttribute('aria-label','Role '+name);
    ['user','admin','dev'].forEach(r=>select.add(new Option(r,r,false,r===a.role)));
    select.onchange=async()=>{select.disabled=true;try{const {error}=await client.rpc('checkname_set_role',{target:a.id,new_role:select.value});if(error)throw error;await refresh()}catch(e){message(e.message);select.value=a.role}finally{select.disabled=false}};
    actions.append(select);
   }
   if(role==='dev'||a.role==='user'){
    const edit=document.createElement('button');edit.className='button secondary small';edit.textContent='แก้ไข';edit.onclick=()=>editAccount(a,name);actions.append(edit);
    if(name!==username){const del=document.createElement('button');del.className='account-delete';del.textContent='ลบ';del.onclick=async()=>{if(!await window.confirmMemberDelete(name))return;del.disabled=true;try{const {error}=await client.rpc('checkname_delete_account',{target:a.id});if(error)throw error;await refresh()}catch(e){message(e.message);del.disabled=false}};actions.append(del)}
   }
   row.append(actions);list.append(row);
  }
 }
 async function permissions(){
  if(role!=='dev')return;
  const box=q('#manage-permissions');
  box.innerHTML=`<div class="account-permission-icon">${icon('key')}</div><div class="account-section-title"><div><h2>สิทธิ์ Role</h2><p>กำหนด Role ที่จัดการบัญชีได้</p></div></div><div class="account-permission-list"></div>`;
  const target=box.querySelector('.account-permission-list');
  try{const {data,error}=await client.rpc('checkname_role_permissions');if(error)throw error;
   for(const p of data||[]){const label=document.createElement('label');label.className='account-permission-row';
    const text=document.createElement('span');text.textContent=p.role;
    const cb=document.createElement('input');cb.type='checkbox';cb.checked=p.manage_accounts;cb.disabled=p.role==='dev';cb.onchange=async()=>{try{const {error}=await client.rpc('checkname_set_permission',{target_role:p.role,enabled:cb.checked});if(error)throw error}catch(e){message(e.message);cb.checked=!cb.checked}};
    label.append(text,cb);target.append(label);
   }
  }catch(e){target.textContent=e.message}
 }
 async function refresh(){
  const id=++loadId;message('');list.textContent='กำลังโหลด…';
  try{const {data,error}=await client.rpc('checkname_accounts');if(id!==loadId)return;if(error)throw error;accounts=data||[];render()}
  catch(e){if(id===loadId){list.replaceChildren();message(e.message)}}
 }
 q('#account-search').oninput=render;q('#account-role-filter').onchange=render;
 q('#manage-add').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button:not([type=button])');b.disabled=true;try{const {error}=await client.rpc('checkname_create_account',{username:f.username.value.trim().toLowerCase(),password:f.password.value});if(error)throw error;showCreate(false);await refresh()}catch(err){message(err.message)}finally{b.disabled=false}};
 function editAccount(a,name){
  const dialog=document.createElement('dialog');dialog.className='account-edit-dialog';
  dialog.innerHTML='<form><h2>แก้ไขบัญชี</h2><label>Username<input name="username" required minlength="3" maxlength="32" pattern="[a-zA-Z0-9_]+"></label><label>Password ใหม่<input name="password" type="password" minlength="4" placeholder="เว้นว่างเพื่อคงรหัสเดิม" autocomplete="new-password"></label><div class="account-edit-error" role="status"></div><div class="account-form-actions"><button type="button" class="button secondary cancel">ยกเลิก</button><button class="button">บันทึก</button></div></form>';
  document.body.append(dialog);const f=dialog.querySelector('form');f.username.value=name;
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.querySelector('.cancel').onclick=()=>dialog.close();
  f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button:not([type=button])');b.disabled=true;try{const {error}=await client.rpc('checkname_edit_account',{target:a.id,username:f.username.value.trim().toLowerCase(),password:f.password.value||null});if(error)throw error;dialog.close();refresh()}catch(err){dialog.querySelector('.account-edit-error').textContent=err.message}finally{b.disabled=false}};
  dialog.showModal();
 }
 nav.onclick=()=>{window.goCheckName('accounts');refresh();permissions()};
};
})();
