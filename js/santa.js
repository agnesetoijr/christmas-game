'use strict';
// Animasi Santa di pembuka

// [GANTI] file suara Santa
const hoAudio = new Audio('musik/hohoho.mp3');
hoAudio.preload = 'auto';
let skyTimer = 0, skyRun = 0, fly = null, drop = 0;
const jeda = ms => new Promise(r => setTimeout(r, ms));
function flyAcross(ms, loop) {
  if (fly) fly.cancel();
  fly = $('kereta').animate([
    { transform: 'translate(-105%, 40px)' },
    { transform: 'translate(calc(25vw - 62%), -14px)' },
    { transform: 'translate(calc(50vw - 50%), 10px)' },
    { transform: 'translate(calc(75vw - 38%), -22px)' },
    { transform: 'translate(100vw, 0)' }
  ], { duration: ms, iterations: loop ? Infinity : 1, fill: 'both' });
}
function synthHo() {
  if (!actx || actx.state !== 'running' || muted) return;
  [0, 0.45, 0.9, 1.9, 2.35, 2.8].forEach(d => [450, 820].forEach(f => {
    const o = actx.createOscillator(), band = actx.createBiquadFilter(), g = actx.createGain(), at = actx.currentTime + d;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(150, at); o.frequency.linearRampToValueAtTime(100, at + 0.35);
    band.type = 'bandpass'; band.frequency.value = f; band.Q.value = 5;
    g.gain.setValueAtTime(0.001, at); g.gain.exponentialRampToValueAtTime(0.7, at + 0.06); g.gain.exponentialRampToValueAtTime(0.001, at + 0.38);
    o.connect(band); band.connect(g); g.connect(actx.destination); o.start(at); o.stop(at + 0.4);
  }));
}
function popIn(node, delay) {
  node.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.08)', offset: 0.7 }, { opacity: 1, transform: 'none' }],
    { duration: 650, delay, easing: 'ease-out', fill: 'backwards' });
}
function descend() {
  clearTimeout(skyTimer);
  hoAudio.onended = null;
  drop = 1; // kamera ikut turun dari langit
  const down = $('langit').animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 1800, easing: 'ease-in-out', fill: 'forwards' });
  down.onfinish = () => {
    $('langit').classList.add('hide'); down.cancel(); if (fly) fly.cancel();
    $('start').classList.remove('hide');
    popIn($('start').querySelector('h1'), 0);
    popIn($('form'), 450);
  };
}
// [GANTI] true = kalau suara diblokir browser, "hohoho" diputar pada sentuhan pertama. false = tidak usah.
const HOHOHO_SUSULAN = true;
// [GANTI] lama Santa terbang (milidetik) kalau suara tidak bisa diputar
const LAMA_TERBANG = 5000;
let unlock = null;
function waitTouch(fn) {
  stopWaiting();
  unlock = () => { stopWaiting(); pancingTema(); fn(); };
  addEventListener('click', unlock, true); addEventListener('keydown', unlock, true);
}
function stopWaiting() {
  if (unlock) { removeEventListener('click', unlock, true); removeEventListener('keydown', unlock, true); }
  unlock = null;
}
function startSanta() {
  const run = ++skyRun;
  let heard = false;
  const done = () => {
    if (run !== skyRun) return;
    skyRun++; stopWaiting(); descend();
    // sudah terdengar (atau tidak perlu susulan): langsung putar lagu latar
    if (heard || !HOHOHO_SUSULAN) return temaSetelahHo();
    // belum terdengar: susulkan di sentuhan berikutnya, lalu lagu latar menyusul
    waitTouch(() => {
      initAudio(); hoAudio.currentTime = 0;
      hoAudio.onended = temaSetelahHo;
      hoAudio.play().catch(() => { synthHo(); setTimeout(temaSetelahHo, 3500); });
    });
  };
  const playHo = () => {
    initAudio();
    hoAudio.play().then(() => {
      if (run !== skyRun) return;
      heard = true; stopWaiting(); clearTimeout(skyTimer);
      // Santa tidak diulang dari awal, hanya kecepatannya disamakan dengan sisa suara
      const ms = Math.min(12000, Math.max(3000, (hoAudio.duration || 4) * 1000));
      const p = Math.min(0.9, (fly.currentTime || 0) / fly.effect.getTiming().duration);
      fly.effect.updateTiming({ duration: ms / (1 - p) });
      fly.currentTime = p * ms / (1 - p);
      hoAudio.onended = done;            // turun begitu hohoho selesai
      skyTimer = setTimeout(done, ms + 2000);
    }).catch(async () => {
      // suara diblokir browser, atau file mp3 tidak ada
      if (actx) await Promise.race([actx.resume(), jeda(300)]).catch(() => {});
      if (run !== skyRun) return;
      if (actx && actx.state === 'running') { heard = true; stopWaiting(); synthHo(); }
      else waitTouch(playHo);
    });
  };
  clearTimeout(skyTimer); stopWaiting(); pancingTema();
  $('start').classList.add('hide'); $('langit').classList.remove('hide');
  hoAudio.onended = null; hoAudio.pause(); hoAudio.currentTime = 0; hoAudio.muted = muted;
  flyAcross(LAMA_TERBANG);
  skyTimer = setTimeout(done, LAMA_TERBANG);
  playHo();
}
