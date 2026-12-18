(() => {
  const $ = (s) => document.querySelector(s);
  const historyKey = 'checkname-history';
  const readHistory = () => JSON.parse(localStorage.getItem(historyKey) || '[]');
  const writeHistory = (items) => localStorage.setItem(historyKey, JSON.stringify(items));
  const safe = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const style = document.createElement('style');
  style.textContent = `.nav{cursor:pointer}.nav:hover{background:#ffffff0a;color:#fff}.checkname-overlay{position:fixed;inset:0;z-index:50;display:none;place-items:center;padding:18px;background:#05070bdd;backdrop-filter:blur(12px)}.checkname-overlay.open{display:grid}.checkname-dialog{width:min(820px,96vw);max-height:90vh;overflow:auto;padding:24px}.checkname-columns{display:grid;grid-template-columns:1fr 1fr;gap:14px}.checkname-card{padding:16px;border-radius:15px;background:#0d1b15;border:1px solid #75e6ad55}.checkname-card.absent{background:#1d1116;border-color:#ff819155}.checkname-card h3{margin:0 0 10px;color:#8df0b7}.checkname-card.absent h3{color:#ff8997}.checkname-list{font-size:12px;line-height:2;max-height:36vh;overflow:auto;color:#e0e5ed}.checkname-history-row{padding:12px;border-bottom:1px solid #ffffff18;cursor:pointer;font-size:12px}.checkname-history-row:hover{background:#ffffff0b}@media(max-width:600px){.checkname-columns{grid-template-columns:1fr}}`;
  document.head.append(style);

  const overlay = document.createElement('div');
  overlay.className = 'checkname-overlay';
  overlay.innerHTML = `<div class="glass checkname-dialog"><div class="cardhead"><div><div class="cardtitle" id="ch-title">Scan results</div><div class="carddesc" id="ch-subtitle"></div></div><button class="button small secondary" id="ch-close">Close</button></div><div class="checkname-columns"><section class="checkname-card"><h3>✓ มา <span id="ch-present-count"></span></h3><div class="checkname-list" id="ch-present"></div></section><section class="checkname-card absent"><h3>× ไม่มา <span id="ch-absent-count"></span></h3><div class="checkname-list" id="ch-absent"></div></section></div><div id="ch-extra"></div></div>`;
  document.body.append(overlay);
  $('#ch-close').onclick = () => overlay.classList.remove('open');
  overlay.onclick = e => { if (e.target === overlay) overlay.classList.remove('open'); };
  function displayRecord(record, historyMode=false) {
    $('#ch-title').textContent = historyMode ? 'Scan history' : 'Scan results';
    $('#ch-subtitle').textContent = `${record.date} · ${record.present.length} มา / ${record.absent.length} ไม่มา`;
    $('#ch-present-count').textContent = `(${record.present.length})`;
    $('#ch-absent-count').textContent = `(${record.absent.length})`;
    $('#ch-present').innerHTML = record.present.map(safe).join('<br>') || '—';
    $('#ch-absent').innerHTML = record.absent.map(safe).join('<br>') || '—';
    $('#ch-extra').innerHTML = record.unknown?.length ? `<p style="color:#ffd58a;font-size:11px">ไม่พบในฐานข้อมูล: ${record.unknown.map(safe).join(' · ')}</p>` : '';
    overlay.classList.add('open');
  }
  function showHistory() {
    const items = readHistory();
    $('#ch-title').textContent = 'Scan history';
    $('#ch-subtitle').textContent = `${items.length} รายการ · เก็บในเบราว์เซอร์นี้`;
    $('#ch-present-count').textContent = '';
    $('#ch-absent-count').textContent = '';
    $('#ch-present').innerHTML = items.length ? items.map((r,i)=>`<div class="checkname-history-row" data-history="${i}">${safe(r.date)} · ${r.present.length} มา / ${r.absent.length} ไม่มา</div>`).join('') : 'ยังไม่มีประวัติ';
    $('#ch-absent').textContent = 'เลือกรายการเพื่อดูผล';
    $('#ch-extra').textContent = '';
    $('#ch-present').querySelectorAll('[data-history]').forEach(el => el.onclick = () => displayRecord(items[+el.dataset.history], true));
    overlay.classList.add('open');
  }

  document.querySelectorAll('.nav').forEach((nav, index) => nav.addEventListener('click', () => {
    document.querySelectorAll('.nav').forEach(n=>n.classList.remove('active'));
    nav.classList.add('active');
    const label = nav.innerText.trim();
    const crumb = $('#crumbtitle'); if (crumb) crumb.textContent = label;
    if (index === 0) window.scrollTo({top:0,behavior:'smooth'});
    else if (index === 1) $('.below')?.scrollIntoView({behavior:'smooth'});
    else if (index === 2) showHistory();
    else if (index === 3) window.exportDirectory?.();
    else if (index === 4) window.toast?.('สมาชิกและประวัติสแกนเก็บไว้ในเบราว์เซอร์นี้');
  }));

  // Replace inline scan summary with a centered result dialog and persist each scan.
  const originalRecognize = window.Tesseract;
  const scanButton = $('#scan');
  if (scanButton) {
    const previous = scanButton.getAttribute('onclick');
    scanButton.removeAttribute('onclick');
    scanButton.addEventListener('click', async () => {
      const result = $('#scanresult');
      const observer = new MutationObserver(() => {
        const html = result.innerHTML;
        const found = html.match(/Matched<\/span><b[^>]*>(\d+) \/ (\d+)/);
        if (!found) return;
        observer.disconnect();
        // Reconstruct current match lists from the rendered report's missing names.
        const absent = [...result.querySelectorAll('.resultrow.missing')].flatMap(el=>el.innerText.split(' · ')).filter(Boolean);
        const missingSet = new Set(absent);
        const present = (window.members || []).map(m=>m.name).filter(n=>!missingSet.has(n)).slice(0, Number(found[1]));
        const record = {date:new Date().toLocaleString(),present,absent,unknown:[]};
        const items = readHistory(); items.unshift(record); writeHistory(items);
        displayRecord(record);
      });
      observer.observe(result,{childList:true,subtree:true});
      if (typeof window.scanFile === 'function') window.scanFile();
      else if (previous) new Function(previous)();
    });
  }

  // Image OCR import augments the existing CSV import control.
  const csvButton = [...document.querySelectorAll('button')].find(b=>b.textContent.includes('Import CSV'));
  if (csvButton) {
    const imageButton = document.createElement('button'); imageButton.className='button small secondary'; imageButton.textContent='Import image';
    const input = document.createElement('input'); input.type='file'; input.accept='image/*'; input.hidden=true;
    csvButton.parentNode.insertBefore(imageButton,csvButton.nextSibling); csvButton.parentNode.insertBefore(input,imageButton.nextSibling);
    imageButton.onclick=()=>input.click();
    input.onchange=async()=>{const file=input.files[0];if(!file)return;try{if(!window.Tesseract)throw Error('OCR library is unavailable');window.toast?.('กำลังอ่านข้อความจากภาพ…');const {data}=await window.Tesseract.recognize(file,'tha+eng');let added=0;for(const raw of data.text.split(/\r?\n/)){const name=raw.replace(/^\s*[-•*\d.)]+\s*/,'').trim();if(name.length<3)continue;if(!window.members.some(m=>m.name.toLocaleLowerCase()===name.toLocaleLowerCase())){window.members.push({name,id:'IMG-'+Date.now().toString().slice(-6)+'-'+(++added)});}}window.save?.();window.toast?.(`นำเข้า ${added} รายชื่อจากภาพแล้ว`);}catch(e){window.toast?.('อ่านภาพไม่สำเร็จ: '+e.message)}input.value='';};
  }
})();
