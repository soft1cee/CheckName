(()=>{
const URL='https://ugegvghnsklwoxowrjjs.supabase.co/rest/v1';
const KEY='sb_publishable_0eIB3Y52hhHA0jPaT5ADkw_K3XPtYXF';
const headers={'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=minimal'};
async function req(path,opts={}){const r=await fetch(URL+path,{...opts,headers:{...headers,...opts.headers}});if(!r.ok)throw Error('Cloud sync error '+r.status);return r.status===204?null:r.json()}
async function syncMembers(rows){for(const m of rows){await req('/members?on_conflict=id',{method:'POST',body:JSON.stringify({id:String(m.id),name:m.name,created_at:m.createdAt||m.importedAt||'',active:m.active!==false})})}}
window.syncMembers=syncMembers;
window.saveScanCloud=async record=>{await req('/scan_history',{method:'POST',body:JSON.stringify({id:String(Date.now()),scanned_at:new Date().toISOString(),present:record.present,absent:record.absent})})};
window.loadScanCloud=async()=>{const rows=await req('/scan_history?select=*&order=scanned_at.desc&limit=100');return rows.map(x=>({date:new Date(x.scanned_at).toLocaleString(),present:x.present||[],absent:x.absent||[]}))};
async function refresh(){try{const rows=await req('/members?select=*&order=name');if(!rows.length&&window.members?.length){await syncMembers(window.members);return}if(window.members){window.members.splice(0,window.members.length,...rows.map(x=>({id:x.id,name:x.name,createdAt:x.created_at,active:x.active})));document.querySelector('#member-rows')&&window.drawSharedMembers?.();}}catch(e){console.warn(e)}}
window.addEventListener('load',()=>{refresh();setInterval(refresh,6000)});
})();
