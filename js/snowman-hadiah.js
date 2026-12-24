'use strict';
// Snowman dan kotak hadiah

/* Dekorasi */
const snowman = group(world, -5.5, 0, 6);
// [GANTI] pilihan snowman. Kalau nama pilihan diubah, ubah juga nama yang sama di fungsi drawSnow()
const PARTS = { 'Bola salju': ['1','2','3'], Topi: ['Tanpa','Tinggi','Santa','Ember'], Syal: ['Tanpa','Merah','Hijau','Biru'], Hidung: ['Tanpa','Wortel','Tomat'], Tangan: ['Tanpa','Ranting','Sarung tangan'], Kancing: ['Tanpa','Hitam','Emas','Merah'], Kacamata: ['Tanpa','Pakai'] };
const pick = {};
let lookObj = null;
function drawSnow() {
  snowman.clear();
  const at = k => PARTS[k][pick[k] || 0], n = +at('Bola salju');
  [[0.75, 0.65], [0.52, 1.6], [0.38, 2.3]].slice(0, n).forEach(([r, y]) => ball(r, 0xffffff, 0, y, 0, snowman));
  if (n > 1) {
    const b = { Hitam: 0x222233, Emas: 0xf2c14e, Merah: 0xc8323c }[at('Kancing')];
    if (b) [1.4, 1.62, 1.84].forEach(y => ball(0.07, b, 0, y, 0.5, snowman));
    if (at('Tangan') !== 'Tanpa') [-1, 1].forEach(d => {
      box(0.8, 0.08, 0.08, 0x6b4128, d * 0.82, 1.75, 0, snowman).rotation.z = d * 0.4;
      if (at('Tangan') === 'Sarung tangan') ball(0.16, 0xc8323c, d * 1.2, 1.92, 0, snowman);
    });
  }
  if (n > 2) {
    [-1, 1].forEach(d => {
      ball(0.05, 0x222222, d * 0.13, 2.42, 0.35, snowman);
      if (at('Kacamata') === 'Pakai') mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 20), 0x222222, d * 0.13, 2.42, 0.4, snowman);
    });
    if (at('Hidung') === 'Wortel') cone(0.08, 0.4, 0xff8c42, 0, 2.3, 0.52, snowman).rotation.x = Math.PI / 2;
    if (at('Hidung') === 'Tomat') ball(0.11, 0xe0393e, 0, 2.3, 0.4, snowman);
    const c = { Merah: 0xc8323c, Hijau: 0x1f6b4f, Biru: 0x3d6fd1 }[at('Syal')];
    if (c) { mesh(new THREE.TorusGeometry(0.31, 0.09, 10, 24), c, 0, 2.02, 0, snowman).rotation.x = Math.PI / 2; box(0.15, 0.45, 0.08, c, 0.18, 1.8, 0.44, snowman); }
    const h = at('Topi');
    if (h === 'Tinggi') { cyl(0.25, 0.25, 0.38, 0x222233, 0, 2.82, 0, snowman); cyl(0.42, 0.42, 0.06, 0x222233, 0, 2.65, 0, snowman); }
    if (h === 'Santa') { cone(0.33, 0.6, 0xc8323c, 0, 2.9, 0, snowman); ball(0.1, 0xffffff, 0, 3.23, 0, snowman); }
    if (h === 'Ember') cyl(0.24, 0.34, 0.45, 0x8a97ad, 0, 2.8, 0, snowman);
  }
  snowman.traverse(o => { o.userData.spot = 'snow'; });
}
drawSnow();
colliders.push({ x: -5.5, z: 6, r: 0.8 });
[[-2.6, 2], [2.6, 2], [-2.6, -3.5], [2.6, -3.5]].forEach(([x, z]) => {
  cyl(0.07, 0.1, 2.2, 0x263052, x, 1.1, z, world);
  ball(0.22, 0xffd98a, x, 2.35, z, world, true);
  cone(0.32, 0.22, 0x263052, x, 2.62, z, world);
  colliders.push({ x, z, r: 0.2 });
});
const giftBox = group(world, 5.6, 0, 6);
box(1.7, 0.1, 1.7, 0xc8323c, 0, 0.05, 0, giftBox);
[-1, 1].forEach(d => {
  box(0.1, 0.9, 1.7, 0xc8323c, d * 0.8, 0.55, 0, giftBox); box(1.7, 0.9, 0.1, 0xc8323c, 0, 0.55, d * 0.8, giftBox);
  box(0.02, 0.9, 0.25, 0xf2c14e, d * 0.86, 0.55, 0, giftBox); box(0.25, 0.9, 0.02, 0xf2c14e, 0, 0.55, d * 0.86, giftBox);
});
const LID_Y = 1.11;
const giftLid = group(giftBox, 0, LID_Y, 0);
box(1.85, 0.22, 1.85, 0xc8323c, 0, 0, 0, giftLid); box(0.25, 0.25, 1.87, 0xf2c14e, 0, 0, 0, giftLid); box(1.87, 0.25, 0.25, 0xf2c14e, 0, 0, 0, giftLid);
[-1, 1].forEach(d => ball(0.2, 0xf2c14e, d * 0.2, 0.25, 0, giftLid));
giftLid.visible = false;
// [GANTI] mainan di kotak hadiah. Nama di kiri tanda titik dua jadi tulisan tombolnya
const TOYS = {
  Beruang: g => { ball(0.28, 0xa8703f, 0, 0, 0, g); ball(0.22, 0xa8703f, 0, 0.4, 0, g); [-1, 1].forEach(d => { ball(0.09, 0xa8703f, d * 0.17, 0.6, 0, g); ball(0.03, 0x222222, d * 0.08, 0.45, 0.2, g); }); },
  Robot: g => { box(0.4, 0.4, 0.3, 0x8a97ad, 0, 0, 0, g); box(0.3, 0.26, 0.26, 0xb8c4d8, 0, 0.36, 0, g); [-1, 1].forEach(d => ball(0.04, 0x3d6fd1, d * 0.07, 0.38, 0.14, g)); ball(0.05, 0xc8323c, 0, 0.58, 0, g); },
  Mobil: g => { box(0.6, 0.2, 0.34, 0x3d6fd1, 0, 0.1, 0, g); box(0.3, 0.18, 0.3, 0x9fc4ff, 0, 0.29, 0, g); [-1, 1].forEach(a => [-1, 1].forEach(b => ball(0.09, 0x222222, a * 0.2, 0, b * 0.17, g))); },
  Bebek: g => { ball(0.25, 0xffd166, 0, 0, 0, g); ball(0.17, 0xffd166, 0, 0.32, 0.08, g); cone(0.07, 0.18, 0xff8c42, 0, 0.3, 0.3, g).rotation.x = Math.PI / 2; },
  Bola: g => { ball(0.27, 0x1f6b4f, 0, 0.1, 0, g); mesh(new THREE.TorusGeometry(0.27, 0.04, 8, 24), 0xfff6e6, 0, 0.1, 0, g); }
};
let toys = [];
function addToy(name) {
  if (toys.length >= 4) return;
  const g = new THREE.Group();
  TOYS[name](g);
  g.scale.setScalar(0.8);
  g.updateMatrixWorld(true);
  g.userData = { name, y: 0.1 - new THREE.Box3().setFromObject(g).min.y }; // tinggi agar pas di alas kotak
  g.position.set([-0.4, 0.4, -0.4, 0.4][toys.length], 2.6, [0.4, 0.4, -0.4, -0.4][toys.length]);
  giftBox.add(g); toys.push(g);
  giftBox.traverse(o => { o.userData.spot = 'gift'; });
}
function clearToys() { toys.forEach(g => giftBox.remove(g)); toys = []; giftLid.visible = false; }
giftBox.traverse(o => { o.userData.spot = 'gift'; });
colliders.push({ x: 5.6, z: 6, r: 1.1 });

const IKON = {
  'Bola salju': '❄️', Topi: '🎩', Syal: '🧣', Hidung: '🥕',
  Tangan: '🧤', Kancing: '🔘', Kacamata: '👓',
  Beruang: '🧸', Robot: '🤖', Mobil: '🚗', Bebek: '🦆', Bola: '⚽'
};

function openSnow() {
  openModal([el('h2', '⛄ Susun snowman-mu'), el('p', 'Ketuk tombol untuk ganti bagian.'),
    chips(Object.keys(PARTS).map(k => [IKON[k] + ' ' + k + ': ' + PARTS[k][pick[k] || 0], () => { pick[k] = ((pick[k] || 0) + 1) % PARTS[k].length; drawSnow(); openSnow(); }]))],
    [['Selesai', () => { if (pick['Bola salju'] === 2) { seen.snow = true; updateQuest(); } closeModal(); }]]);
  focusOn(snowman);
}
function openGift() {
  const inside = toys.map(g => g.userData.name).join(', ') || 'masih kosong';
  // [GANTI] tulisan panel hadiah
  openModal([el('h2', 'Isi kotak hadiah'), el('p', 'Maksimal 4 mainan. Isi kotak: ' + inside),
    chips(Object.keys(TOYS).map(n => ['+ ' + IKON[n] + ' ' + n, () => { giftLid.visible = false; addToy(n); openGift(); }]))],
    [['Kosongkan', () => { clearToys(); seen.gift = false; updateQuest(); openGift(); }, true],
     ['Bungkus', () => { if (toys.length) { toys.forEach(g => { g.position.y = g.userData.y; }); giftLid.visible = true; giftLid.position.y = 2.6; seen.gift = true; updateQuest(); } closeModal(); }]]);
  focusOn(giftBox);
}
