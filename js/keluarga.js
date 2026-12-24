'use strict';
// Ruang keluarga untuk adegan akhir

/* ================= RUANG KELUARGA (ENDING) ================= */
const home = new THREE.Scene();
home.background = new THREE.Color(0x3a2230);
home.add(new THREE.HemisphereLight(0xfff0d8, 0x5a3540, 0.75));
const lamp = new THREE.DirectionalLight(0xffe2b8, 0.55);
lamp.position.set(4, 9, 8); lamp.castShadow = true;
Object.assign(lamp.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
home.add(lamp);
box(18, 0.4, 14, 0x8a5a38, 0, -0.2, 1, home);
for (let x = -8; x <= 8; x += 1.4) box(0.04, 0.01, 14, 0x6b4128, x, 0.006, 1, home);
box(18, 8, 0.4, 0x2f5d50, 0, 4, -5, home);
box(18, 0.25, 0.1, 0xf2c14e, 0, 1.1, -4.76, home);
cyl(3.6, 3.6, 0.03, 0x9b2f4a, 0, 0.02, 0.4, home, false, 48);
box(3, 2.3, 0.8, 0x9a5a48, -3.6, 1.15, -4.4, home);
box(1.7, 1.3, 0.1, 0x1a1012, -3.6, 0.7, -3.98, home);
box(3.4, 0.22, 1.1, 0x5a3320, -3.6, 2.4, -4.35, home);
const flames = [-0.4, 0, 0.4].map((dx, i) => {
  const f = cone(0.25, 0.7, i === 1 ? 0xffd166 : 0xff7b39, -3.6 + dx, 0.45, -3.85, home);
  f.material = mat(i === 1 ? 0xffd166 : 0xff7b39, true); return f;
});
const fire = new THREE.PointLight(0xff8a3d, 1.3, 11);
fire.position.set(-3.6, 1.2, -3.2); home.add(fire);
[-4.6, -3.9, -3.2, -2.5].forEach((x, i) => box(0.32, 0.55, 0.12, i % 2 ? 0xfff6e6 : 0xc8323c, x, 2.0, -3.82, home));
pine(home, 3.8, -3.4, 1.45, true);
[[2.7, -2.2, 0xc8323c, 0.7], [4.9, -2.3, 0x3d6fd1, 0.9], [3.9, -1.8, 0xf2c14e, 0.5]].forEach(([x, z, c, s]) => {
  box(s, s * 0.8, s, c, x, s * 0.4, z, home);
  box(s * 1.04, s * 0.82, s * 0.16, 0xfff6e6, x, s * 0.4, z, home);
});
box(2.6, 2, 0.1, 0xfff6e6, 0.2, 3.2, -4.8, home);
box(2.35, 1.75, 0.1, 0x1a2c5c, 0.2, 3.2, -4.76, home);
for (let i = 0; i < 16; i++) ball(0.035, 0xffffff, -0.8 + (i * 0.37) % 2, 2.5 + (i * 0.53) % 1.4, -4.69, home, true);
box(0.09, 1.75, 0.12, 0xfff6e6, 0.2, 3.2, -4.7, home);
for (let i = 0; i <= 30; i++) twinkles.push(ball(0.1, LIGHTS[i % 4], -7 + i * 0.47, 5 - Math.abs(Math.sin(i * Math.PI / 5)) * 0.35, -4.7, home, true));

// [GANTI] anggota keluarga: nama (who), warna baju/rambut, ukuran (scale), posisi (x, z)
const family = [
  { who: 'Ayah', o: { hair: 0x1d1410, top: 0x3d5a80, scarf: 0xf2c14e, glasses: true, hat: false, scale: 1.3 }, x: -1.9, z: -1.7 },
  { who: 'Ibu', o: { female: true, hair: 0x2b1a14, top: 0x8e3b6b, scarf: 0xfff6e6, hat: false, scale: 1.22 }, x: 0.2, z: -2.1 },
  { who: 'Nenek', o: { female: true, hair: 0xd8d8e0, top: 0x6a5a8c, scarf: 0xf2c14e, glasses: true, hat: false, scale: 1.08 }, x: 2.1, z: -1.5 },
  { who: 'Adik', o: { hair: 0x3a2418, top: 0xe07a3f, scarf: 0x3d6fd1, scale: 0.82 }, x: -2.6, z: 0.3 }
].map(f => { const ch = makeChar(f.o); ch.position.set(f.x, 0, f.z); home.add(ch); return Object.assign(f, { ch }); });

const confetti = Array.from({ length: 160 }, (_, i) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.18), new THREE.MeshBasicMaterial({ color: LIGHTS[i % 4], side: THREE.DoubleSide }));
  m.position.set((Math.random() - 0.5) * 10, 5 + Math.random() * 7, -2 + Math.random() * 4);
  m.visible = false; home.add(m); return m;
});
