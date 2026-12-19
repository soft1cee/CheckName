(() => {
  'use strict';
  const icons = {
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6M12 2v3"/>',
    watch: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4M9 2h6M12 2v3m6 2 2-2"/>',
    count: '<path d="M6 3h12M6 21h12M8 3v3c0 3 4 4 4 6s-4 3-4 6v3m8-18v3c0 3-4 4-4 6s4 3 4 6v3"/>',
    play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    reset: '<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
    settings: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
    pop: '<path d="M13 4h7v7m0-7-9 9M9 5H5v14h14v-4"/>',
    sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>'
  };
  const svg = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
  const glyph = (action, icon, label) => '<button type="button" class="cntimer-icon" data-cnaction="' + action + '" title="' + label + '" aria-label="' + label + '">' + svg(icon) + '</button>';
  const soundNames = ['Glass chime', 'Soft bell', 'Digital chime'];
  const notes = [[880,1174.66,1567.98],[1046.5,784],[659.25,659.25,880]];
  const storage = {
    read() { try { return JSON.parse(localStorage.getItem('checkname-timer-prefs') || '{}') || {}; } catch { return {}; } },
    save(value) { try { localStorage.setItem('checkname-timer-prefs', JSON.stringify(value)); } catch {} }
  };
  const prefs = storage.read();
  let scale = Math.max(75, Math.min(175, Number(prefs.scale) || 100));
  let sound = [0,1,2].includes(prefs.sound) ? prefs.sound : 0;
  let mode = 'countdown', running = false, duration = 0, elapsed = 0, started = 0;
  let audio, scheduled = [], pip = null, dialog, installed = false, launchButton;
  const mounts = new Set();
  const save = () => storage.save({scale, sound});
  const elapsedNow = () => elapsed + (running ? Date.now() - started : 0);
  const value = () => mode === 'countdown' ? Math.max(0, duration - elapsedNow()) : elapsedNow();
  function unlockAudio() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!audio) audio = new Audio();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch {}
  }
  function cancelSound() {
    scheduled.forEach(n => { try { n.stop(); } catch {} });
    scheduled = [];
  }
  function chime(delay = 0) {
    if (!audio) return;
    const at = audio.currentTime + Math.max(0, delay);
    notes[sound].forEach((frequency, i) => {
      const t = at + i * (sound === 1 ? .22 : .16);
      [1, 2.01, 3.98].forEach((harmonic, h) => {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = 'sine'; osc.frequency.value = frequency * harmonic;
        const volume = [.22,.045,.018][h];
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume, t + .008);
        gain.gain.exponentialRampToValueAtTime(.0001, t + (sound === 1 ? .45 : .6));
        osc.connect(gain); gain.connect(audio.destination);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
        osc.start(t); osc.stop(t + .65);
        scheduled.push(osc);
      });
    });
  }
  function scheduleAlert() {
    cancelSound();
    if (running && mode === 'countdown') chime(value() / 1000);
  }
  function checkEnd() {
    if (running && mode === 'countdown' && value() <= 0) {
      running = false; elapsed = duration;
      if (!scheduled.length || (audio && audio.state !== 'running')) {
        cancelSound(); chime();
      }
      scheduled = [];
      sync();
    }
  }
  function formatted() {
    const ms = value(), s = mode === 'countdown' ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
    const pad = n => String(n).padStart(2, '0');
    return s >= 3600 ? Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60)
      : pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  }
  function sync() {
    mounts.forEach(root => {
      const readout = root.querySelector('.cntimer-readout');
      readout.textContent = formatted();
      readout.classList.toggle('cntimer-hours', value() >= 3600000);
      root.style.setProperty('--timer-scale', scale / 100);
      const run = root.querySelector('[data-cnaction="run"]');
      run.innerHTML = svg(running ? 'pause' : 'play');
      run.title = running ? 'หยุดชั่วคราว' : 'เริ่ม / เล่นต่อ';
      run.setAttribute('aria-label', run.title);
      const toggle = root.querySelector('[data-cnaction="mode"]');
      toggle.innerHTML = svg(mode === 'countdown' ? 'count' : 'watch');
      toggle.title = mode === 'countdown' ? 'เปลี่ยนเป็นจับเวลา' : 'เปลี่ยนเป็นนับถอยหลัง';
      toggle.setAttribute('aria-label', toggle.title);
      root.querySelector('.cntimer-duration').hidden = mode !== 'countdown';
      root.querySelector('.cntimer-mode-label').textContent = mode === 'countdown' ? 'นับถอยหลัง' : 'จับเวลา';
      root.querySelector('[data-cnscale]').value = scale;
      root.querySelector('.cntimer-scale-value').textContent = scale + '%';
      root.querySelector('[data-cnsound]').value = sound;
    });
  }
  function tick() {
    checkEnd();
    const text = formatted();
    mounts.forEach(root => {
      const el = root.querySelector('.cntimer-readout');
      if (el.textContent !== text) el.textContent = text;
      el.classList.toggle('cntimer-hours', value() >= 3600000);
    });
  }
  function action(name, root) {
    unlockAudio();
    if (name === 'mode') {
      cancelSound(); running = false; elapsed = 0; duration = 0;
      mode = mode === 'countdown' ? 'stopwatch' : 'countdown';
    } else if (name === 'run') {
      if (running) {
        elapsed = elapsedNow(); running = false; cancelSound();
      } else {
        if (mode === 'countdown' && elapsed >= duration) {
          if (!duration) duration = 300000;
          elapsed = 0;
        }
        started = Date.now(); running = true; scheduleAlert();
      }
    } else if (name === 'reset') {
      cancelSound(); running = false; elapsed = 0;
    } else if (name === 'set') {
      const m = Math.min(999, Math.max(0, Math.floor(Number(root.querySelector('[data-cnmin]').value) || 0)));
      const s = Math.min(59, Math.max(0, Math.floor(Number(root.querySelector('[data-cnsec]').value) || 0)));
      root.querySelector('[data-cnmin]').value = m; root.querySelector('[data-cnsec]').value = s;
      cancelSound(); running = false; elapsed = 0; duration = (m * 60 + s) * 1000;
      mounts.forEach(other => { other.querySelector('[data-cnmin]').value = m; other.querySelector('[data-cnsec]').value = s; });
    } else if (name === 'settings') {
      const panel = root.querySelector('.cntimer-settings');
      panel.hidden = !panel.hidden;
      root.querySelector('[data-cnaction="settings"]').setAttribute('aria-expanded', String(!panel.hidden));
      return;
    } else if (name === 'preview') {
      if (!running) cancelSound();
      chime(); return;
    }
    sync();
  }
  function mount(root, inPip) {
    root.className = 'cntimer ' + (inPip ? 'cntimer-pip' : 'cntimer-main');
    root.innerHTML = '<div class="cntimer-shell"><div class="cntimer-readout" role="timer" aria-label="เวลา">00:00</div>' +
      '<div class="cntimer-controls"><div class="cntimer-toolbar">' +
      glyph('mode','count','เปลี่ยนโหมด') + glyph('run','play','เริ่ม / หยุด') +
      glyph('reset','reset','รีเซ็ต') + glyph('settings','settings','ตั้งค่า') +
      '</div><div class="cntimer-mode-label"></div>' +
      '<div class="cntimer-duration"><label>นาที <input data-cnmin type="number" min="0" max="999" value="5"></label>' +
      '<label>วินาที <input data-cnsec type="number" min="0" max="59" value="0"></label>' +
      '<button type="button" class="cntimer-textbtn" data-cnaction="set">ตั้ง</button></div>' +
      '<div class="cntimer-settings" hidden><label class="cntimer-range">ขนาด <output class="cntimer-scale-value"></output>' +
      '<input type="range" data-cnscale min="75" max="175" step="5"></label>' +
      '<label class="cntimer-sound">เสียง <select data-cnsound>' + soundNames.map((n,i) => '<option value="' + i + '">' + n + '</option>').join('') +
      '</select></label>' + glyph('preview','sound','ทดลองเสียง') + '</div></div></div>';
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-cnaction]');
      if (b && root.contains(b)) action(b.dataset.cnaction, root);
    });
    root.querySelector('[data-cnscale]').addEventListener('input', e => {
      scale = Number(e.target.value); save(); sync();
    });
    root.querySelector('[data-cnscale]').addEventListener('change', () => {
      if (inPip && pip && !pip.closed) {
        try { pip.resizeTo(Math.round(300 * scale / 100), Math.round(210 * scale / 100)); } catch {}
      }
    });
    root.querySelector('[data-cnsound]').addEventListener('change', e => {
      unlockAudio(); sound = Number(e.target.value); save();
      if (running) scheduleAlert();
      sync();
    });
    if (duration > 0) {
      root.querySelector('[data-cnmin]').value = Math.floor(duration / 60000);
      root.querySelector('[data-cnsec]').value = Math.floor(duration / 1000) % 60;
    }
    mounts.add(root); sync();
  }
  async function openPip() {
    const status = dialog.querySelector('.cntimer-message');
    if (!window.documentPictureInPicture || !window.isSecureContext) {
      status.textContent = 'กรุณาใช้ Chrome หรือ Edge บนคอมพิวเตอร์ผ่าน HTTPS หรือ localhost';
      return;
    }
    if (pip && !pip.closed) { pip.focus(); dialog.close(); return; }
    unlockAudio();
    try {
      const win = await window.documentPictureInPicture.requestWindow({width: Math.round(300 * scale / 100), height: Math.round(210 * scale / 100)});
      pip = win;
      const css = win.document.createElement('link');
      css.rel = 'stylesheet'; css.href = new URL('timer-overlay.css?v=3', document.baseURI).href;
      win.document.head.append(css);
      win.document.body.style.cssText = 'margin:0;background:#121313;overflow:auto;';
      const root = win.document.createElement('div');
      win.document.body.append(root); mount(root, true);
      win.addEventListener('pagehide', () => { mounts.delete(root); if (pip === win) pip = null; });
      dialog.close();
    } catch (e) {
      status.textContent = 'เปิดหน้าต่างลอยไม่สำเร็จ กรุณาลองอีกครั้ง';
    }
  }
  window.installCheckNameTimer = () => {
    if (installed) { if (launchButton && !launchButton.isConnected) document.querySelector('.dashboard-header-actions, .main .top')?.prepend(launchButton); return; }
    const host = document.querySelector('.dashboard-header-actions') || document.querySelector('.main .top');
    if (!host) return;
    installed = true;
    const launch = launchButton = document.getElementById('checkname-timer-launch') || document.createElement('button');
    launch.type = 'button'; launch.className = 'cntimer-launch';
    launch.innerHTML = svg('timer') + '<span>Timer</span>';
    launch.title = 'ตัวจับเวลา';
    launch.hidden = false; launch.classList.add("cntimer-in-header"); host.prepend(launch);
    dialog = document.createElement('dialog'); dialog.className = 'cntimer-dialog';
    dialog.innerHTML = '<div class="cntimer-dialog-head"><div><h2>ตัวจับเวลา</h2><p>นับถอยหลังหรือจับเวลาแบบหน้าต่างลอย</p></div>' +
      '<button type="button" class="cntimer-textbtn" data-cnclose>ปิด</button></div>' +
      '<div class="cntimer-main-root"></div><div class="cntimer-dialog-actions">' +
      '<button type="button" class="cntimer-textbtn" data-cnpip>' + svg('pop') + ' เปิดหน้าต่างลอย</button></div>' +
      '<p class="cntimer-message" role="status"></p>';
    document.body.append(dialog);
    mount(dialog.querySelector('.cntimer-main-root'), false);
    window.openCheckNameTimer = launch.onclick = () => { dialog.querySelector('.cntimer-message').textContent = ''; if(!dialog.open) dialog.showModal(); };
    dialog.querySelector('[data-cnclose]').onclick = () => dialog.close();
    dialog.querySelector('[data-cnpip]').onclick = openPip;
    new MutationObserver(() => {
      const header = document.querySelector('.dashboard-header-actions');
      if (header && launch.parentElement !== header) header.prepend(launch);
    }).observe(document.body, {childList:true, subtree:true});
    setInterval(tick, 200);
    document.addEventListener('visibilitychange', tick);
  };
})();
