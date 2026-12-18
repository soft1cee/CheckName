(()=>{
const style=document.createElement('style');style.textContent=`
:root{--bg:#17191e;--panel:rgba(43,46,55,.9);--line:rgba(214,221,239,.11);--text:#f1f3f8;--muted:#a0a5b4;--mint:#8fe0c6;--blue:#69adff;--pink:#ff929d}
body{background:radial-gradient(ellipse at 82% 0%,#393f50 0,transparent 38%),radial-gradient(ellipse at 22% 90%,#282c38 0,transparent 40%),#17191e!important;color:var(--text)}
.sidebar{background:linear-gradient(180deg,#242730,#1c1f26)!important;border-color:#ffffff12!important}
.glass{background:linear-gradient(145deg,rgba(48,51,61,.94),rgba(32,35,43,.94))!important;border-color:#cbd6ef1c!important;box-shadow:0 16px 44px #07090e38!important}
.main{max-width:1500px}.nav{border-radius:10px!important}.nav.active{background:#ffffff0c!important;color:#f3f6ff!important}.brandicon{background:linear-gradient(145deg,#93ddff,#648bff)!important;box-shadow:0 0 20px #448cff42;color:#172136!important}
.button:not(.secondary){background:linear-gradient(120deg,#83c5ff,#8c9eff)!important;color:#131c30!important;box-shadow:0 5px 19px #438aff25!important}.button.secondary{background:#3a3e49!important;border-color:#ffffff19!important;color:#e4e8f2!important}
.fdrop,.upload{background:#22252d!important;border-color:#65738e!important}.fdrop.drag,.upload.drag{border-color:#72b8ff!important;box-shadow:inset 0 0 25px #3888ff22}
.fstat{position:relative;overflow:hidden}.fstat:after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#519dff,transparent)}
.glass,.nav,.button,.fstatus{transition:background .22s ease,border-color .22s ease,box-shadow .22s ease,transform .22s ease!important}
.glass:hover{border-color:#80adff38!important}.button:hover{transform:translateY(-1px);filter:brightness(1.07)}.button:active{transform:translateY(0)}
.sidebar .nav:hover{box-shadow:inset 2px 0 #74aaff80}.fstat:after{background-size:200% 100%;animation:stat-light 9s ease-in-out infinite}
@keyframes stat-light{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.ui-dialog .glass,.fmodal.on .fbox,.manage-overlay.on .manage-box,.auth-overlay.on .auth-panel{animation:dialog-in .22s ease-out}
@keyframes dialog-in{from{opacity:0;transform:translateY(7px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
.member-table td:first-child{width:48%}.member-table .fedit{width:100%;min-width:190px;max-width:460px;box-sizing:border-box}.member-table{table-layout:auto}
.ui-dialog{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:18px;background:#080a10bd;backdrop-filter:blur(10px)}.ui-dialog .glass{width:min(440px,96vw);padding:24px}.ui-dialog h3{margin:0 0 12px}.ui-dialog p{white-space:pre-wrap;color:#c0c7d6;font-size:14px}.ui-dialog textarea,.ui-dialog input{width:100%;padding:11px;background:#191c24;color:white;border:1px solid #5b6578;border-radius:9px;font:inherit}.ui-dialog textarea{min-height:180px;resize:vertical}.ui-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}
.fmodal,.auth-overlay,.manage-overlay,.addmodal{align-items:center!important;justify-items:center!important}.fmodal:not(.on),.auth-overlay:not(.on),.manage-overlay:not(.on),.addmodal:not(.on){display:none!important}
@media(max-width:600px){.member-table .fedit{min-width:150px}.ui-dialog .glass{padding:18px}}
`;document.head.append(style);
function dialog(title,message,value,multiline,allowCancel){return new Promise(resolve=>{const overlay=document.createElement('div');overlay.className='ui-dialog';const box=document.createElement('div');box.className='glass';box.innerHTML='<h3></h3><p></p><div class="ui-field"></div><div class="ui-actions"></div>';box.querySelector('h3').textContent=title;box.querySelector('p').textContent=message;let input=null;if(value!==undefined){input=document.createElement(multiline?'textarea':'input');input.value=value;box.querySelector('.ui-field').append(input)}const actions=box.querySelector('.ui-actions');const close=v=>{document.removeEventListener('keydown',key);overlay.remove();resolve(v)};const key=e=>{if(e.key==='Escape')close(null)};if(allowCancel){const cancel=document.createElement('button');cancel.className='button secondary';cancel.textContent='ยกเลิก';cancel.onclick=()=>close(null);actions.append(cancel)}const ok=document.createElement('button');ok.className='button';ok.textContent='ตกลง';ok.onclick=()=>close(input?input.value:true);actions.append(ok);overlay.append(box);document.body.append(overlay);document.addEventListener('keydown',key);(input||ok).focus()})}
window.checknameAlert=message=>dialog('แจ้งเตือน',String(message),undefined,false,false);
window.checknamePrompt=(message,value='',multiline=false)=>dialog('ตรวจสอบข้อมูล',message,value,multiline,true);
})();
