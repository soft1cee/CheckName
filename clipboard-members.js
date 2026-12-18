window.makeImageTile=(file,remove)=>{
 const tile=document.createElement('div');tile.className='image-tile';
 const img=document.createElement('img'),url=URL.createObjectURL(file);img.src=url;img.alt=file.name||'Clipboard image';
 img.onload=img.onerror=()=>URL.revokeObjectURL(url);
 const button=document.createElement('button');button.type='button';button.textContent='×';button.title='Remove image';button.setAttribute('aria-label','Remove image');button.onclick=remove;
 tile.append(img,button);return tile;
};
window.installClipboardMembers=()=>{
 const q=s=>document.querySelector(s),client=window.checknameAuth.client,scan=q('#finput'),member=q('#fimg');if(!scan||!member)return;
 scan.multiple=true;member.multiple=true;
 const scanButton=document.createElement('button');scanButton.type='button';scanButton.className='button secondary';scanButton.textContent='Paste images';q('#fbrowse').after(scanButton);
 const hint=document.createElement('p');hint.className='clipboard-hint';hint.textContent='คัดลอกแล้ววาง Ctrl+V / Cmd+V ซ้ำเพื่อเพิ่มหลายภาพ';q('#fdrop').append(hint);
 const memberButton=document.createElement('button');memberButton.type='button';memberButton.className='button small secondary';memberButton.textContent='Paste images';q('#fimgbtn').after(memberButton);
 const del=document.createElement('button');del.id='delete-all-members';del.className='fdel';del.textContent='ลบสมาชิกทั้งหมด';q('#fimgbtn').parentElement.append(del);
 const tray=document.createElement('div');tray.className='member-image-queue';tray.hidden=true;
 tray.innerHTML='<div class="queue-heading">ภาพสำหรับนำเข้ารายชื่อ</div><div class="image-queue"></div><div class="paste-actions"><button class="button" id="import-queued">นำเข้ารายชื่อ</button><button class="button secondary" id="clear-queued">ล้างคิว</button></div>';
 q('#f-members .tablebox').before(tray);let queued=[],busy=false;
 function draw(){
  tray.hidden=!queued.length;const grid=tray.querySelector('.image-queue');grid.replaceChildren();
  queued.forEach((f,i)=>grid.append(window.makeImageTile(f,()=>{if(!busy){queued.splice(i,1);draw()}})));
 }
 member.addEventListener('change',e=>{e.stopImmediatePropagation();queued.push(...[...member.files].filter(f=>f.type.startsWith('image/')));member.value='';draw()},true);
 tray.querySelector('#clear-queued').onclick=()=>{if(!busy){queued=[];draw()}};
 tray.querySelector('#import-queued').onclick=async e=>{
  if(busy)return;busy=true;e.target.disabled=true;
  const batch=queued.slice();try{if(await window.importCheckNameImages(batch)){queued=queued.filter(f=>!batch.includes(f));draw()}}
  catch(err){window.checknameAlert('OCR ล้มเหลว: '+err.message)}
  finally{busy=false;e.target.disabled=false}
 };
 function deliver(blobs,target){
  const files=blobs.filter(b=>b?.type.startsWith('image/')).map((b,i)=>b instanceof File?b:new File([b],'clipboard-'+(i+1)+'.'+(b.type==='image/jpeg'?'jpg':'png'),{type:b.type}));
  if(!files.length)return;const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));target.files=dt.files;target.dispatchEvent(new Event('change',{bubbles:true}));
 }
 async function read(target){
  try{if(!navigator.clipboard?.read)throw Error();const items=await navigator.clipboard.read(),blobs=[];
   for(const item of items){const type=item.types.find(t=>t.startsWith('image/'));if(type)blobs.push(await item.getType(type))}
   if(blobs.length)deliver(blobs,target);else window.checknameAlert('ไม่พบภาพใน Clipboard');
  }catch{window.checknameAlert('ใช้ Ctrl+V หรือ Cmd+V เพื่อวางภาพซ้ำได้')}
 }
 scanButton.onclick=()=>read(scan);memberButton.onclick=()=>read(member);
 document.addEventListener('paste',e=>{
  if(q('.ui-dialog,.fmodal.on,.manage-overlay.on,.auth-overlay.on,dialog[open]'))return;
  const files=[...(e.clipboardData?.items||[])].filter(x=>x.type.startsWith('image/')).map(x=>x.getAsFile()).filter(Boolean),view=q('.fview.on')?.id;
  if(files.length&&(view==='f-scan'||view==='f-members')){e.preventDefault();deliver(files,view==='f-scan'?scan:member)}
 });
 del.onclick=async()=>{
  if(!await window.checknameConfirmDelete('ลบสมาชิกทั้งหมด','ยืนยันการลบรายชื่อสมาชิกทั้งหมดในระบบ ประวัติการสแกนจะยังคงอยู่'))return;
  del.disabled=true;try{const {error}=await client.from('members').delete().not('id','is',null);if(error)throw error;await window.reloadCheckName?.()}
  catch(e){window.checknameAlert('ลบไม่สำเร็จ: '+e.message)}finally{del.disabled=false}
 };
};
