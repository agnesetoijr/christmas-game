'use strict';
// Adegan akhir, main lagi, dan perpisahan

/* ================= ENDING ================= */
function startEnding() {
  closeModal();
  initAudio();
  mode = 'fading';
  stopTema();
  suara.muted = true;
  suara.play().then(() => { suara.pause(); suara.currentTime = 0; }).catch(() => {}).finally(() => { suara.muted = muted; });
  closing.muted = true;
  closing.play().then(() => { closing.pause(); closing.currentTime = 0; }).catch(() => {}).finally(() => { closing.muted = muted; });
  const wait = playing ? 2500 : 900;
  if (playing) {
    [songOut, boxGain].forEach(g => { if (g) { g.gain.setValueAtTime(g.gain.value, actx.currentTime); g.gain.linearRampToValueAtTime(0, actx.currentTime + 2.4); } });
    if (!boxGain) { const v = setInterval(() => { box_.volume = Math.max(0, box_.volume - 0.05); if (!box_.volume || box_.paused) clearInterval(v); }, 110); }
  }
  setTimeout(() => {
    stopSong();
    closing.play().catch(() => playSong(2));
  }, wait);
  $('fade').style.opacity = 1;
  setTimeout(() => {
    mode = 'ending'; sceneT = 0;
    $('hud').classList.add('hide');
    Object.values(SPOTS).forEach(s => s.tag.classList.add('hide'));
    world.remove(player); home.add(player);
    player.position.set(0.4, 0, 5); player.rotation.y = Math.PI;
    $('scene-ui').classList.remove('hide');
    $('fade').style.opacity = 0;
  }, 900);
}
let cheered = false;
function updateEnding(t, dt) {
  sceneT += dt;
  const s = sceneT;
  // [GANTI] teks cerita di adegan keluarga
  $('caption').textContent = s < 2.5 ? 'Di dalam, semua sudah menunggumu...' : s < 5.5 ? '"' + playerName + ' sudah pulang!"' : s < 8 ? 'Keluarga berkumpul di dekatmu' : 'Selamat Natal';
  const walk = s > 1.2 && player.position.z > 0.9;
  if (walk) player.position.z = Math.max(0.9, player.position.z - dt * 1.7);
  if (s > 4.2) player.rotation.y += (0 - player.rotation.y) * Math.min(1, dt * 5);
  const gather = Math.min(1, Math.max(0, (s - 5) / 2));
  const cheer = s > 7.5;
  family.forEach((f, i) => {
    const tx = [-1.45, 0.1, 1.8, -0.85][i], tz = [-0.1, -0.75, 0.15, 1.35][i];
    f.ch.position.x = f.x + (tx - f.x) * gather;
    f.ch.position.z = f.z + (tz - f.z) * gather;
    const face = s < 5 ? Math.atan2(player.position.x - f.x, player.position.z - f.z) : 0;
    f.ch.rotation.y += (face - f.ch.rotation.y) * Math.min(1, dt * 4);
    animChar(f.ch, t + i, gather > 0 && gather < 1, cheer);
  });
  animChar(player, t, walk, cheer);
  flames.forEach((f, i) => { f.scale.y = 0.85 + Math.sin(t * 9 + i * 2) * 0.2; });
  fire.intensity = 1.2 + Math.sin(t * 11) * 0.15;
  if (cheer && !cheered) {
    cheered = true;
    bicara();
    confetti.forEach(c => { c.visible = true; });
    // [GANTI] ucapan di balon keluarga
    family.map(f => [f.who + ': Merry Christmas!', f.ch]).forEach(([text, ch]) => {
      const b = el('div', text, 'bubble');
      b._ch = ch; $('bubbles').append(b);
    });
  }
  if (s > 9.5 && $('final').classList.contains('hide')) {
    // [GANTI] ucapan utama di akhir game
    $('wish').textContent = 'Merry Christmas 2026 and Happy New Year 2027, ' + playerName + '. God Bless u';
    $('final').classList.remove('hide');
  }
  if (s > 12) {
     $('bubbles').replaceChildren();
  }
  if (cheer) confetti.forEach((c, i) => {
    if (c.position.y > 0.05) { c.position.y -= dt * (0.9 + (i % 5) * 0.18); c.position.x += Math.sin(t * 3 + i) * 0.01; c.rotation.x += dt * 4; c.rotation.y += dt * 3; }
  });
  const fit = Math.max(1, 1.25 / camera.aspect);
  const zoom = Math.min(1, s / 8);
  camera.position.set(0, 4.4 - zoom * 0.6, (12 - zoom * 1.6) * (0.35 + 0.65 * fit));
  camera.lookAt(0, 1.5, -0.8);
  camera.updateMatrixWorld();
  [...$('bubbles').children].forEach((b, i) => place(b, b._ch.position.clone().setY([3.9, 4.5, 3.4, 1.9][i])));
}
function mainLagi() {
  stopSong(); closing.pause(); suara.pause(); closing.volume = 1; $('tanya').classList.add('hide'); $('pamit').classList.add('hide');
  $('scene-ui').classList.add('hide'); $('final').classList.add('hide'); $('bubbles').replaceChildren();
  confetti.forEach(c => { c.visible = false; c.position.y = 5 + Math.random() * 7; });
  family.forEach(f => { f.ch.position.set(f.x, 0, f.z); });
  home.remove(player); player = null; cheered = false;
  seen.music = seen.mail = seen.snow = seen.gift = false; Object.keys(pick).forEach(k => delete pick[k]); drawSnow(); clearToys(); $('nama').value = ''; mode = 'start';
  preview.forEach(p => { p.visible = true; }); ring.visible = true;
  startSanta(); // langsung ke langit; dipanggil dari ketukan, jadi suara diizinkan
  $('langit').animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
}
function pamit() {
  skyRun++; clearTimeout(skyTimer); stopWaiting();
  $('final').classList.add('hide'); $('bubbles').replaceChildren();
  $('langit').classList.remove('hide');
  $('langit').animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 2000, easing: 'ease-in-out' });
  flyAcross(11000, true);
  // [GANTI] judul layar perpisahan
  $('pamit-judul').textContent = 'Terima kasih sudah mampir, ' + playerName + '.';
  $('pamit').classList.remove('hide');
  popIn($('pamit'), 1800);
}
$('again').addEventListener('click', mainLagi);
$('balik').addEventListener('click', mainLagi);
$('cukup').addEventListener('click', pamit);
