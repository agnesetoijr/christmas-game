'use strict';
// Suara ucapan keluarga dan tombol "Simpan ucapan"

// [GANTI] suara keluarga mengucapkan selamat
const suara = new Audio('musik/ucapan.mp3');
function bicara() {
  suara.muted = muted; suara.currentTime = 0;
  closing.volume = 0.3; // lagu dikecilkan selama ucapan (iPhone mengabaikan ini)
  suara.onended = suara.onerror = () => { closing.volume = 1; };
  suara.play().catch(() => { closing.volume = 1; });
}

function cekrek() {
  initAudio();
  if (!actx || muted) return;
  [0, 0.11].forEach(d => {
    const buf = actx.createBuffer(1, actx.sampleRate * 0.05, actx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 4);
    const s = actx.createBufferSource(); s.buffer = buf; s.connect(actx.destination); s.start(actx.currentTime + d);
  });
}

function buatFoto() {
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
  const c = cv.getContext('2d');
  // foto selalu persegi 1080px, sama di HP maupun laptop
  const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  cam.position.set(0, 3.8, 10); cam.lookAt(0, 1.5, -0.8);
  renderer.setPixelRatio(1); renderer.setSize(1080, 1080, false);
  renderer.render(home, cam);
  c.drawImage(renderer.domElement, 0, 0, 1080, 1080);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
  renderer.render(home, camera);
  c.fillStyle = '#fff6e6'; c.fillRect(0, 1080, 1080, 270);
  c.fillStyle = '#c8323c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 46px Georgia, serif';
  const lines = [''];
  $('wish').textContent.split(' ').forEach(w => {
    const next = (lines[lines.length - 1] + ' ' + w).trim();
    if (c.measureText(next).width > 980 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = next;
  });
  lines.forEach((l, i) => c.fillText(l, 540, 1215 + (i - (lines.length - 1) / 2) * 62, 1020));
  return cv.toDataURL('image/png');
}

$('simpan').addEventListener('click', () => {
  cekrek();
  const url = buatFoto();
  const a = document.createElement('a');
  a.href = url; a.download = 'ucapan-natal-' + (playerName.replace(/[^\p{L}\p{N}]+/gu, '-') || 'kamu') + '.png';
  document.body.append(a); a.click(); a.remove();
  // kilatan kamera lalu hasil foto muncul sebentar
  const flash = el('div', '', 'kilat'), photo = el('img', '', 'polaroid');
  photo.src = url; photo.alt = 'Foto ucapan yang disimpan';
  document.body.append(photo, flash);
  flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease-out' }).onfinish = () => flash.remove();
  photo.animate([
    { opacity: 0, transform: 'translate(-50%,-50%) scale(1.3)' },
    { opacity: 1, transform: 'translate(-50%,-50%) rotate(-4deg)', offset: 0.2 },
    { opacity: 1, transform: 'translate(-50%,-50%) rotate(-4deg)', offset: 0.8 },
    { opacity: 0, transform: 'translate(-50%,40%) rotate(-10deg) scale(.6)' }
  ], { duration: 2400, easing: 'ease-out', fill: 'forwards' }).onfinish = () => photo.remove();
});
