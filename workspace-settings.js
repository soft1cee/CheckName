(()=>{
window.installWorkspaceSettings=()=>{
 const {client,role}=window.checknameAuth;
 const q=s=>document.querySelector(s),side=q('.sidebar'),main=q('.main');
 if(q('#workspace-banner'))return;
 const style=document.createElement('style');
 style.textContent=`
 .workspace-settings-nav{margin-top:auto;padding-top:18px}
 .workspace-settings-nav .nav{width:100%;border:0;cursor:pointer;background:transparent;text-align:left;font:inherit}
 .workspace-settings-nav .ic svg{width:20px;height:20px}
 .workspace-banner{display:flex;align-items:center;gap:10px;padding:11px 15px;margin:0 0 20px;border:1px solid #3d526e;border-radius:10px;background:#29364b;color:#dceaff;font-size:13px;overflow-wrap:anywhere}
 .workspace-banner[hidden]{display:none}
 .workspace-banner-mark{color:#72b9ff;flex:none}
 .sidebar .brandicon img,.workspace-icon-preview img{width:100%;height:100%;object-fit:contain;border-radius:inherit}
 .workspace-settings-box{max-width:720px;padding:clamp(18px,2.5vw,30px)}
 .workspace-settings-box label{display:block;margin:18px 0 7px;color:#bcc8dc;font-size:13px}
 .workspace-settings-box input[type=text]{width:100%;padding:11px 13px;border:1px solid #48546b;border-radius:9px;background:#222838;color:#eef3ff;font:inherit}
 .workspace-icon-preview{width:60px;height:60px;display:grid;place-items:center;border-radius:12px;background:#159cff;color:white;font-size:24px;margin:8px 0 12px;overflow:hidden}
 .workspace-settings-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:18px}
 .workspace-settings-note{font-size:12px;color:#a7afc2;margin-top:8px}
 @media(max-width:850px){.workspace-settings-nav .nav{justify-content:center;padding:12px 4px}}
 `;
 document.head.append(style);
 const banner=document.createElement('div');banner.id='workspace-banner';banner.className='workspace-banner';banner.hidden=true;
 const mark=document.createElement('span');mark.className='workspace-banner-mark';mark.textContent='◈';mark.setAttribute('aria-hidden','true');
 const bannerText=document.createElement('span');banner.append(mark,bannerText);q('.main .top').after(banner);
 const brand=q('.app .brandicon'),original=brand?.innerHTML||'✓';
 const brandName=q('.app .brandname');
 let settings={brand_name:'CheckName',brand_icon_size:34,brand_name_size:18,banner_text:'',icon_data:''};
 function apply(){
  if(brandName){brandName.textContent=settings.brand_name||'CheckName';brandName.title=brandName.textContent}
  document.documentElement.style.setProperty('--brand-icon-size',(settings.brand_icon_size||34)+'px');
  document.documentElement.style.setProperty('--brand-name-size',(settings.brand_name_size||18)+'px');
  bannerText.textContent=settings.banner_text||'';banner.hidden=!settings.banner_text;
  if(brand&&settings.icon_data){const img=document.createElement('img');img.src=settings.icon_data;img.alt='Workspace icon';brand.replaceChildren(img)}
  else if(brand)brand.innerHTML=original;
 }
 async function load(){
  const {data,error}=await client.from('app_settings').select('brand_name,brand_icon_size,brand_name_size,banner_text,icon_data,updated_at').eq('id',true).single();
  if(!error&&data){settings=data;apply()}
 }
 const refresh=()=>load().catch(error=>console.warn('Workspace settings refresh failed',error));
 queueMicrotask(()=>{
  refresh();
  try{client.channel('checkname-workspace-settings').on('postgres_changes',{event:'UPDATE',schema:'public',table:'app_settings'},refresh).subscribe()}
  catch(error){console.warn('Workspace settings realtime unavailable',error)}
  setInterval(refresh,60000);window.addEventListener('focus',refresh);
 });
 const canEdit=['admin','dev'].includes(role);
 const page=document.createElement('section');page.className='fview settings-page';page.id='f-settings';
 page.innerHTML=`<div class="heading"><div><h1>Setting</h1><div class="subtitle">ตั้งค่ารูปลักษณ์ของ Workspace</div></div></div>
 <div class="glass workspace-settings-box"><div class="cardtitle">Banner and icon</div>
 <label for="workspace-brand-input">ชื่อแบรนด์มุมซ้ายบน</label><input type="text" id="workspace-brand-input" maxlength="40" placeholder="CheckName">
 <div class="brand-size-controls"><label for="workspace-icon-size">ขนาดไอคอนแบรนด์ <output id="workspace-icon-size-value"></output></label><input type="range" id="workspace-icon-size" min="24" max="56" step="1"><label for="workspace-name-size">ขนาดชื่อแบรนด์ <output id="workspace-name-size-value"></output></label><input type="range" id="workspace-name-size" min="12" max="28" step="1"><div class="workspace-brand-preview"><span class="brand-preview-icon"></span><span class="brand-preview-name"></span></div></div>
 <label for="workspace-banner-input">Banner text</label><input type="text" id="workspace-banner-input" maxlength="160" placeholder="ข้อความประกาศบน Dashboard">
 <div class="workspace-settings-note">เว้นว่างเพื่อซ่อน Banner</div>
 <label>Workspace icon</label><div class="workspace-icon-preview" id="workspace-icon-preview"></div>
 <input type="file" id="workspace-icon-file" accept="image/png,image/jpeg,image/webp" hidden>
 <div class="workspace-settings-actions"><button class="button secondary" id="workspace-icon-upload">Upload icon</button><button class="button secondary" id="workspace-icon-reset">Reset icon</button><button class="button" id="workspace-settings-save">Save changes</button></div>
 <div class="workspace-settings-note" id="workspace-settings-message" role="status"></div></div>`;
 main.append(page);
 const wrap=document.createElement('div');wrap.className='workspace-settings-nav';
 const nav=document.createElement('div');nav.className='nav';nav.dataset.routeId='settings';nav.setAttribute('role','button');nav.tabIndex=0;nav.title='Setting';nav.setAttribute('aria-label','Setting');
 nav.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="m10 3-1 3-2 1-3-1-2 4 3 2v2l-2 2 2 4 3-1 2 1 1 3h4l1-3 2-1 3 1 2-4-3-2v-2l2-2-2-4-3 1-2-1-1-3z"/></svg></span><span>Setting</span>';
 wrap.append(nav);side.append(wrap);
 let iconData='';
 const preview=()=>{const el=q('#workspace-icon-preview');el.replaceChildren();if(iconData){const img=document.createElement('img');img.src=iconData;img.alt='Icon preview';el.append(img)}else el.textContent='✓';sizePreview()};
 const message=t=>q('#workspace-settings-message').textContent=t;
 function sizePreview(){const iconSize=+q('#workspace-icon-size').value,nameSize=+q('#workspace-name-size').value;q('#workspace-icon-size-value').textContent=iconSize+' px';q('#workspace-name-size-value').textContent=nameSize+' px';const p=q('.workspace-brand-preview'),i=p.querySelector('.brand-preview-icon'),n=p.querySelector('.brand-preview-name');p.style.setProperty('--preview-icon-size',iconSize+'px');p.style.setProperty('--preview-name-size',nameSize+'px');n.textContent=q('#workspace-brand-input').value||'CheckName';i.replaceChildren();if(iconData){const img=document.createElement('img');img.src=iconData;img.alt='';i.append(img)}else i.textContent='✓'}
 q('#workspace-icon-size').oninput=sizePreview;q('#workspace-name-size').oninput=sizePreview;q('#workspace-brand-input').oninput=sizePreview;
 function open(){
  q('#workspace-brand-input').value=settings.brand_name||'CheckName';q('#workspace-icon-size').value=settings.brand_icon_size||34;q('#workspace-name-size').value=settings.brand_name_size||18;sizePreview();q('#workspace-banner-input').value=settings.banner_text||'';iconData=settings.icon_data||'';preview();message('');
  window.goCheckName('settings');
 }
 nav.onclick=open;nav.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
 if(!canEdit){page.querySelectorAll('input,button').forEach(el=>el.disabled=true);page.querySelector('.workspace-settings-actions').hidden=true;page.querySelector('.workspace-settings-box').insertAdjacentHTML('afterbegin','<div class="workspace-settings-note">ดูการตั้งค่าได้อย่างเดียว</div>')}
 if(!canEdit){q('#workspace-icon-size').value=settings.brand_icon_size||34;q('#workspace-name-size').value=settings.brand_name_size||18;q('#workspace-brand-input').value=settings.brand_name||'CheckName';preview();return}
 q('#workspace-icon-upload').onclick=()=>q('#workspace-icon-file').click();
 q('#workspace-icon-reset').onclick=()=>{iconData='';preview()};
 q('#workspace-icon-file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   const bmp=await createImageBitmap(file),canvas=document.createElement('canvas');canvas.width=canvas.height=128;
   const scale=Math.min(128/bmp.width,128/bmp.height),w=bmp.width*scale,h=bmp.height*scale;
   canvas.getContext('2d').drawImage(bmp,(128-w)/2,(128-h)/2,w,h);bmp.close();
   iconData=canvas.toDataURL('image/webp',.85);if(iconData.length>180000)throw Error('Image is too large');
   preview();message('');
  }catch{message('ไม่สามารถอ่านรูปภาพได้')}finally{e.target.value=''}
 };
 q('#workspace-settings-save').onclick=async()=>{
  const button=q('#workspace-settings-save');button.disabled=true;message('กำลังบันทึก…');
  try{
   const brandNameValue=q('#workspace-brand-input').value.trim();if(!brandNameValue){message('กรุณากรอกชื่อแบรนด์');return}
   const patch={brand_name:brandNameValue,brand_icon_size:+q('#workspace-icon-size').value,brand_name_size:+q('#workspace-name-size').value,banner_text:q('#workspace-banner-input').value.trim(),icon_data:iconData,updated_at:new Date().toISOString()};
   const {data,error}=await client.from('app_settings').update(patch).eq('id',true).select('brand_name,brand_icon_size,brand_name_size,banner_text,icon_data,updated_at').single();
   if(error)throw error;settings=data;apply();message('บันทึกเรียบร้อย');
  }catch(e){message('บันทึกไม่สำเร็จ: '+e.message)}finally{button.disabled=false}
 };
 q('#workspace-icon-size').value=settings.brand_icon_size||34;q('#workspace-name-size').value=settings.brand_name_size||18;q('#workspace-brand-input').value=settings.brand_name||'CheckName';preview();
};
})();
