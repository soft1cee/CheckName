(()=>{
 let theme='dark';try{theme=localStorage.getItem('checkname-theme')||'dark'}catch{}
 document.documentElement.dataset.theme=theme==='light'?'light':'dark';
 document.documentElement.style.colorScheme=document.documentElement.dataset.theme;
})();
