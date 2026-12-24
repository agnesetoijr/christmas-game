'use strict';
// Lagu dan kotak musik

/* ================= MUSIK (lagu Natal domain publik, disintesis) ================= */
// [GANTI] melodi cadangan kalau file mp3 tidak ada. Urutannya dipakai SETLIST (nomor mulai dari 0)
const SONGS = [
  { t: 'Jingle Bells', bpm: 190, n: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2 E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4 F4 F4 E4 E4 E4:.5 E4:.5 G4 G4 F4 D4 C4:4' },
  { t: 'Silent Night', bpm: 108, n: 'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5 G4 E4 G4:1.5 F4:.5 D4 C4:5' },
  { t: 'We Wish You a Merry Christmas', bpm: 150, n: 'D4 G4 G4:.5 A4:.5 G4:.5 F#4:.5 E4 E4 E4 A4 A4:.5 B4:.5 A4:.5 G4:.5 F#4 D4 D4 B4 B4:.5 C5:.5 B4:.5 A4:.5 G4 E4 D4:.5 D4:.5 E4 A4 F#4 G4:3' },
  { t: 'Joy to the World', bpm: 100, n: 'C5 B4:.75 A4:.25 G4:1.5 F4:.5 E4 D4 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:3' },
  { t: 'Deck the Halls', bpm: 140, n: 'G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4 B3 C4:2 D4:1.5 E4:.5 F4 D4 E4:1.5 F4:.5 G4 D4 E4:.5 F#4:.5 G4 A4:.5 B4:.5 C5 B4 A4 G4:2 G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4 A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4 D4 C4:3' },
  { t: 'O Christmas Tree', bpm: 96, n: 'G4 C5:.75 C5:.25 C5 D5 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5 B4 D5 C5:2' }
];
let actx = null, songOut = null, songTimer = 0, lastSong = -1, playing = false, muted = false;
function initAudio() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    if (!boxGain && location.protocol.startsWith('http')) {
      boxGain = actx.createGain();
      actx.createMediaElementSource(box_).connect(boxGain).connect(actx.destination);
    }
  } catch (e) { actx = null; }
}
/* SETLIST: [judul, nama file di folder musik, nomor lagu cadangan di SONGS] */
// [GANTI] suasana dan lagu kotak musik. Nama file = nama mp3 di folder musik
const SETLIST = {
  '🎉 Ceria': [['Jingle Bells','jingle-bells',0], ['Deck the Halls','deck-the-halls',4], ['Joy to the World','joy-to-the-world',3]],
  '😌 Tenang': [['O Christmas Tree','o-christmas-tree',5], ['O Holy Night','o-holy-night',1], ['Silent Night','silent-night',2]],
};
// [GANTI] lagu penutup saat ucapan keluarga
const box_ = new Audio(), closing = new Audio('musik/we-wish-you.mp3');
let boxGain = null, lastTitle = '';
// [GANTI] lagu latar dari awal game, dan volumenya (0 sampai 1)
const tema = new Audio('musik/we-wish-you.mp3');
tema.loop = true; tema.volume = 0.45;
let temaOn = false;
// [GANTI] lama transisi dari lagu latar ke lagu kotak musik (detik)
const LAMA_TRANSISI = 1.5;
let fadeTema = 0, fadeBox = 0;
function startTema() {
  temaOn = true; tema.muted = muted;
  tema.play().catch(e => {
    // file mp3 belum ada: pakai melodi buatan
    if (e.name === 'NotSupportedError' && temaOn && !songOut) { initAudio(); playSong(2, true, null, true); }
  });
}
function stopTema() { clearInterval(fadeTema); temaOn = false; tema.pause(); tema.volume = 0.45; }
// buka "kunci" suara lagu latar (perlu di HP), supaya bisa diputar setelah hohoho
function pancingTema() {
  if (temaOn) return;
  tema.muted = true;
  tema.play().then(() => { if (!temaOn) { tema.pause(); tema.currentTime = 0; } tema.muted = muted; })
    .catch(() => { tema.muted = muted; });
}
// dipanggil setelah hohoho selesai; batal kalau pemain sudah memilih lagu lain atau masuk rumah
function temaSetelahHo() {
  if (playing || !box_.paused || mode === 'fading' || mode === 'ending') return;
  startTema();
}
// naik/turunkan volume pelan-pelan
function geserVolume(audio, dari, ke, selesai) {
  const mulai = performance.now();
  audio.volume = dari;
  const id = setInterval(() => {
    const k = Math.min(1, (performance.now() - mulai) / (LAMA_TRANSISI * 1000));
    audio.volume = dari + (ke - dari) * k;
    if (k === 1) { clearInterval(id); if (selesai) selesai(); }
  }, 50);
  return id;
}
function pudarkanTema() {
  temaOn = false; clearInterval(fadeTema);
  if (!tema.paused) fadeTema = geserVolume(tema, tema.volume, 0, stopTema);
}
function munculkanLagu() {
  clearInterval(fadeBox);
  if (boxGain) {
    const g = boxGain.gain, now = actx.currentTime;
    g.cancelScheduledValues(0); g.setValueAtTime(0, now); g.linearRampToValueAtTime(1, now + LAMA_TRANSISI);
  } else fadeBox = geserVolume(box_, 0, 1);
}
// kalau browser memblokir suara otomatis, lagu mulai di sentuhan pertama
['pointerdown', 'click', 'keydown'].forEach(ev => addEventListener(ev, () => {
  if (!temaOn) return;
  initAudio();
  if (tema.paused && !songOut) startTema();
}, true));
function stopSong() {
  clearInterval(fadeBox); box_.onerror = null; box_.pause(); box_.volume = 1;
  if (boxGain) { boxGain.gain.cancelScheduledValues(0); boxGain.gain.value = 1; }
  clearTimeout(songTimer);
  if (songOut) songOut.disconnect();
  songOut = null; playing = false;
}
function playSong(i, loop, done, bg) {
  stopSong();
  lastSong = i; playing = !bg;
  const song = SONGS[i], beat = 60 / song.bpm;
  let t = 0.1;
  if (actx) {
    songOut = actx.createGain();
    songOut.gain.value = muted ? 0 : 0.9;
    songOut.connect(actx.destination);
  }
  const semi = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  for (const tok of song.n.split(' ')) {
    const [name, len] = tok.split(':');
    const d = (len ? parseFloat(len) : 1) * beat;
    const f = 440 * Math.pow(2, (semi[name[0]] + (name.includes('#') ? 1 : 0) + (+name.slice(-1) - 4) * 12) / 12);
    if (actx) [[1, 0.16], [2, 0.07], [4.02, 0.02]].forEach(([mul, vol]) => {
      const o = actx.createOscillator(), g = actx.createGain(), at = actx.currentTime + t;
      o.frequency.value = f * mul;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(d * 1.6, 0.5));
      o.connect(g); g.connect(songOut); o.start(at); o.stop(at + Math.max(d * 1.6, 0.5) + 0.05);
    });
    t += d;
  }
  songTimer = setTimeout(() => { if (loop) return playSong(i, true, null, bg); playing = false; if (done) done(); }, (t + 0.8) * 1000);
}
function randomIndex(len, last) {
  let i = Math.floor(Math.random() * (len - (last < 0 ? 0 : 1)));
  if (last >= 0 && i >= last) i++;
  return i;
}

function openMusic() {
  openModal([el('span', 'Kotak Musik', 'badge'), el('h2', 'Lagi ingin suasana apa?')],
    [...Object.keys(SETLIST).map(m => [m, () => playMood(m), true]), ['✖️ Tutup', closeModal]]);
}
function playMood(m) {
  const list = SETLIST[m], pool = list.filter(x => x[0] !== lastTitle);
  const from = pool.length ? pool : list;
  const [title, file, backup] = from[Math.floor(Math.random() * from.length)];
  lastTitle = title;
  initAudio(); pudarkanTema(); stopSong(); playing = true;
  box_.onerror = () => playSong(backup, true);
  box_.src = 'musik/' + file + '.mp3'; box_.loop = true; box_.muted = muted;
  box_.play().catch(() => {});
  munculkanLagu();
  seen.music = true; updateQuest();
  const h = el('h2', '♪ ' + title); h.style.textAlign = 'center';
  openModal([el('span', 'Kotak Musik', 'badge'), h, el('p', 'Lagu ini untukmu, ' + playerName + '. Selamat menikmati.')],
    [['🔄 Ganti suasana', openMusic, true], ['⏩ Lanjut jalan', closeModal]]);
}
