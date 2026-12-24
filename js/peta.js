'use strict';
// Desa: tanah, pohon, rumah, kotak musik, kotak surat, salju

/* ================= MAP DESA ================= */
const world = new THREE.Scene();
world.background = new THREE.Color(0x14244c);
world.fog = new THREE.Fog(0x14244c, 28, 65);
world.add(new THREE.HemisphereLight(0xbfd0ff, 0x4a4560, 0.6));
const sun = new THREE.DirectionalLight(0xdfe8ff, 0.45);
sun.position.set(8, 16, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
world.add(sun);

const ground = cyl(18, 16, 1.4, 0xc3d0ea, 0, -0.7, 0, world, false, 64);
ground.castShadow = false;
for (const [tx, tz] of [[0, -5], [-6, 0], [6, 0]]) {
  for (let i = 0; i <= 9; i++) {
    const k = i / 9;
    const st = cyl(0.55, 0.55, 0.04, 0xbfa98a, tx * k + Math.sin(i * 7) * 0.12, 0.02, 4.5 + (tz - 4.5) * k, world);
    st.castShadow = false;
  }
}
const colliders = [];
const twinkles = [];
// [GANTI] warna lampu hias dan konfeti
const LIGHTS = [0xff5a5f, 0xffd166, 0x5ee6a8, 0x6fb7ff];
function pine(p, x, z, s, decorate) {
  const g = group(p, x, 0, z);
  g.scale.setScalar(s);
  cyl(0.18, 0.24, 0.7, 0x6b4128, 0, 0.35, 0, g);
  [[1.15, 1.4, 1.2], [0.9, 1.2, 1.95], [0.62, 1.0, 2.65]].forEach(([r, h, y]) => {
    cone(r, h, 0x1d5a45, 0, y, 0, g, 9);
    cone(r * 0.5, h * 0.45, 0xf4f8ff, 0, y + h * 0.29, 0, g, 9);
  });
  if (decorate) {
    for (let i = 0; i < 18; i++) {
      const y = 0.75 + (i / 18) * 2.1, a = i * 2.4, r = 1.1 - (i / 18) * 0.75;
      twinkles.push(ball(0.08, LIGHTS[i % 4], Math.cos(a) * r, y, Math.sin(a) * r, g, true));
    }
    ball(0.17, 0xffd166, 0, 3.25, 0, g, true);
  }
}
for (let i = 0; i < 26; i++) {
  const a = i / 26 * Math.PI * 2, r = 15 + (i % 3) * 0.6;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (z > 10 && Math.abs(x) < 8) continue;
  pine(world, x, z, 0.85 + (i % 4) * 0.14);
}
[[-6.5, -8, 1.25], [6.5, -8, 1.25]].forEach(([x, z, s]) => { pine(world, x, z, s, true); colliders.push({ x, z, r: 1.3 }); });

/* Rumah */
const house = group(world, 0, 0, -8);
box(6, 3, 4.4, 0xb5523b, 0, 1.5, 0, house);
const tri = new THREE.Shape();
tri.moveTo(-3.3, 0); tri.lineTo(3.3, 0); tri.lineTo(0, 2.3); tri.closePath();
mesh(new THREE.ExtrudeGeometry(tri, { depth: 4.6, bevelEnabled: false }), 0x8f3b32, 0, 3, -2.3, house);
[-1, 1].forEach(s => { box(4.1, 0.18, 4.9, 0xf4f8ff, s * 1.65, 4.24, 0, house).rotation.z = -s * Math.atan(2.3 / 3.3); });
box(0.7, 1.6, 0.7, 0x7a4a3a, 1.9, 4.4, -0.8, house);
box(0.85, 0.2, 0.85, 0xf4f8ff, 1.9, 5.25, -0.8, house);
box(1.3, 2.1, 0.12, 0x5a3320, 0, 1.05, 2.23, house);
ball(0.08, 0xf2c14e, 0.4, 1.05, 2.33, house);
mesh(new THREE.TorusGeometry(0.34, 0.1, 10, 24), 0x1f6b4f, 0, 1.65, 2.34, house);
ball(0.09, 0xc8323c, 0, 1.33, 2.44, house);
[-1.95, 1.95].forEach(x => {
  box(1.15, 1.15, 0.08, 0xfff6e6, x, 1.65, 2.2, house);
  box(0.95, 0.95, 0.1, 0xffc86b, x, 1.65, 2.22, house, true);
  box(0.07, 0.95, 0.12, 0x7a4a3a, x, 1.65, 2.23, house);
  box(0.95, 0.07, 0.12, 0x7a4a3a, x, 1.65, 2.23, house);
});
for (let i = 0; i <= 16; i++) twinkles.push(ball(0.09, LIGHTS[i % 4], -3 + i * 0.375, 2.92 - Math.abs(Math.sin(i * Math.PI / 4)) * 0.18, 2.34, house, true));
const porch = new THREE.PointLight(0xffb45e, 1.2, 9);
porch.position.set(0, 2.4, -4.8);
world.add(porch);
const smoke = [0, 1, 2, 3].map(() => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: 0xcfd6e6, transparent: true, opacity: 0.4 }));
  world.add(m); return m;
});

/* Kotak musik */
const music = group(world, -7.8, 0, 0);
cyl(1.45, 1.65, 0.45, 0x8a6a4a, 0, 0.22, 0, music);
box(2, 0.95, 1.5, 0x9b2f4a, 0, 0.93, 0, music);
box(2.1, 0.12, 1.6, 0xf2c14e, 0, 0.55, 0, music);
box(2.1, 0.12, 1.6, 0xf2c14e, 0, 1.4, 0, music);
const lid = group(music, 0, 1.46, -0.75);
box(2.1, 0.22, 1.6, 0x9b2f4a, 0, 0.11, 0.8, lid);
box(1.5, 0.05, 1.1, 0xf2c14e, 0, 0.24, 0.8, lid);
const dancer = group(music, 0, 1.0, 0);
cyl(0.45, 0.45, 0.06, 0xf2c14e, 0, 0.5, 0, dancer);
cone(0.34, 0.5, 0x1f6b4f, 0, 0.8, 0, dancer);
cone(0.25, 0.4, 0x1f6b4f, 0, 1.08, 0, dancer);
ball(0.09, 0xffd166, 0, 1.33, 0, dancer, true);
const crank = group(music, 1.08, 0.95, 0);
box(0.1, 0.6, 0.1, 0xf2c14e, 0.08, 0.2, 0, crank);
ball(0.13, 0xf2c14e, 0.2, 0.48, 0, crank);
const notes = [0, 1, 2, 3, 4].map(i => {
  const g = group(world);
  const c = LIGHTS[i % 4];
  ball(0.13, c, 0, 0, 0, g, true).scale.y = 0.75;
  box(0.04, 0.5, 0.04, c, 0.11, 0.25, 0, g, true);
  box(0.22, 0.09, 0.04, c, 0.2, 0.47, 0, g, true);
  g.visible = false; return g;
});

/* Kotak surat */
const mail = group(world, 7.8, 0, 0);
cyl(0.16, 0.2, 1.3, 0x6b4128, 0, 0.65, 0, mail);
box(1.5, 0.75, 1, 0xc8323c, 0, 1.65, 0, mail);
const dome = cyl(0.5, 0.5, 1.5, 0xc8323c, 0, 2.02, 0, mail, false, 24);
dome.rotation.z = Math.PI / 2;
box(1.2, 0.12, 0.6, 0xf4f8ff, 0, 2.52, 0, mail);
box(0.85, 0.55, 0.05, 0xfff6e6, 0, 1.75, 0.53, mail);
[-1, 1].forEach(s => { box(0.5, 0.04, 0.02, 0xbfa98a, s * 0.2, 1.87, 0.565, mail).rotation.z = -s * 0.5; });
ball(0.09, 0xc8323c, 0, 1.74, 0.57, mail).scale.z = 0.35;
const flag = group(mail, 0.8, 1.75, 0);
box(0.07, 0.9, 0.07, 0xf2c14e, 0, 0.4, 0, flag);
box(0.07, 0.3, 0.45, 0xf2c14e, 0, 0.72, 0.22, flag);
flag.rotation.x = Math.PI / 2;

colliders.push({ x: -7.8, z: 0, r: 1.7 }, { x: 7.8, z: 0, r: 0.85 });
ball(1.6, 0xfff2c4, 14, 14, -30, world, true).material = new THREE.MeshBasicMaterial({ color: 0xfff2c4, fog: false });

function starField(n, size, spread, ymin, ymax, fog) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([(Math.random() - 0.5) * spread, ymin + Math.random() * (ymax - ymin), (Math.random() - 0.5) * spread], i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size, fog, transparent: true, opacity: 0.85 }));
}
const stars = starField(250, 0.18, 100, 8, 35, false); world.add(stars);
const snow = starField(700, 0.09, 40, 0, 14, true); world.add(snow);
