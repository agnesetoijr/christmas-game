'use strict';
// Status game, isian nama, dan panel pop-up

/* ================= STATE ================= */
let mode = 'start', gender = 'm', playerName = '', player = null, nearKey = null, goal = null, pending = null, sceneT = 0;
const seen = { music: false, mail: false, snow: false, gift: false };
const preview = ['m', 'f'].map((g, i) => {
  const ch = makeChar(LOOK[g]); ch.position.set(i ? 1.05 : -1.05, 0, 7); world.add(ch); return ch;
});
const ring = mesh(new THREE.TorusGeometry(0.8, 0.07, 8, 40), 0xffd166, -1.05, 0.08, 7, world, true);
ring.rotation.x = Math.PI / 2;

// [GANTI] label, tulisan tombol, dan posisi tiap tempat (posisi objek 3D diatur di bagian map)
const SPOTS = {
  snow: { label: 'Snowman', action: 'Susun snowman', x: -5.5, z: 7.6, r: 1.8, top: new THREE.Vector3(-5.5, 3.6, 6), obj: snowman },
  gift: { label: 'Hadiah', action: 'Isi hadiah', x: 5.6, z: 7.8, r: 1.8, top: new THREE.Vector3(5.6, 2.2, 6), obj: giftBox },
  house: { label: 'Rumah', action: 'Masuk ke rumah', x: 0, z: -4.7, r: 1.8, top: new THREE.Vector3(0, 6, -7), obj: house },
  music: { label: 'Kotak Musik', action: 'Buka kotak musik', x: -5.7, z: 0, r: 2, top: new THREE.Vector3(-7.8, 3.5, 0), obj: music },
  mail: { label: 'Kotak Surat', action: 'Ambil surat', x: 7.8, z: 1.6, r: 2, top: new THREE.Vector3(7.8, 3.4, 0), obj: mail }
};
for (const [k, s] of Object.entries(SPOTS)) {
  s.obj.traverse(o => { o.userData.spot = k; });
  s.tag = document.createElement('div');
  s.tag.className = 'tag hide';
  $('tags').append(s.tag);
}
// [GANTI] nama tugas di daftar pojok kiri atas
const TASKS = { music: 'Kotak musik', mail: 'Kotak surat', snow: 'Snowman', gift: 'Hadiah' };
function updateQuest() {
  const b = el('b', 'Halo, ' + playerName);
  $('quest').replaceChildren(b);
  for (const [k, name] of Object.entries(TASKS)) {
    $('quest').append((seen[k] ? '✓ ' : '○ ') + name, el('br'));
    SPOTS[k].tag.textContent = (seen[k] ? '✓ ' : '') + SPOTS[k].label;
  }
  $('quest').append('○ Pulang ke rumah');
  SPOTS.house.tag.textContent = 'Rumah';
}
function setGender(g) {
  gender = g;
  document.querySelectorAll('.pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g));
  ring.position.x = g === 'm' ? -1.05 : 1.05;
}
document.querySelectorAll('.pick button').forEach(b => b.addEventListener('click', () => setGender(b.dataset.g)));
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('nama').value.trim();
  if (!n) { $('err').textContent = 'Isi namamu dulu ya.'; $('nama').focus(); return; }
  playerName = n;
  initAudio();
  enterWorld(0, 6.5);
});
function enterWorld(x, z) {
  mode = 'explore';
  $('nama').blur();
  preview.forEach(p => { p.visible = false; });
  ring.visible = false;
  if (player) player.parent.remove(player);
  player = makeChar(LOOK[gender]);
  player.position.set(x, 0, z);
  player.rotation.y = Math.PI;
  world.add(player);
  $('start').classList.add('hide'); $('langit').classList.add('hide');
  $('hud').classList.remove('hide');
  updateQuest();
}

/* ================= MODAL ================= */
function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function openModal(nodes, buttons) {
  const row = el('div', '', 'row');
  buttons.forEach(([label, fn, alt]) => {
    const b = el('button', label, alt ? 'alt' : '');
    b.type = 'button'; b.onclick = fn; row.append(b);
  });
  unfocus();
  $('card').replaceChildren(...nodes, row);
  $('modal').classList.remove('hide');
  keys.clear(); goal = null; pending = null;
  row.lastChild.focus();
}
function unfocus() { lookObj = null; $('modal').classList.remove('bawah'); if (player) player.visible = true; }
function focusOn(o) { lookObj = o; $('modal').classList.add('bawah'); player.visible = false; }
function chips(list) {
  const d = el('div', '', 'row chips');
  list.forEach(([text, fn]) => { const b = el('button', text, 'alt'); b.type = 'button'; b.onclick = fn; d.append(b); });
  return d;
}

function closeModal() { unfocus(); $('modal').classList.add('hide'); document.activeElement.blur(); }

function openHouse() {
  const left = [];
  if (!seen.music) left.push('kotak musik');
  if (!seen.mail) left.push('kotak surat');
  if (!seen.snow) left.push('snowman');
  if (!seen.gift) left.push('hadiah');
  // [GANTI] tulisan konfirmasi masuk rumah
  openModal([el('h2', 'Masuk ke rumah?'), el('p', 'Ini bagian terakhir, game akan selesai di dalam.' + (left.length ? ' Kamu belum membuka ' + left.join(' dan ') + '.' : ''))],
    [['Nanti dulu', closeModal, true], ['Masuk', startEnding]]);
}
function interact(k) {
  if (mode !== 'explore' || !$('modal').classList.contains('hide')) return;
  ({ house: openHouse, music: openMusic, mail: openMail, snow: openSnow, gift: openGift })[k]();
}
