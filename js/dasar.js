'use strict';
// Renderer, kamera, dan pembuat bentuk 3D

const $ = id => document.getElementById(id);
if (!window.THREE) { $('err').textContent = 'Library 3D gagal dimuat. Cek koneksi lalu muat ulang.'; }

/* ================= RENDERER ================= */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

/* ================= HELPER BENTUK ================= */
const mats = {};
function mat(color, glow) {
  const k = color + (glow ? 'g' : '');
  if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.8, emissive: glow ? color : 0x000000, emissiveIntensity: glow ? 0.9 : 0 });
  return mats[k];
}
function mesh(geo, color, x, y, z, parent, glow) {
  const m = new THREE.Mesh(geo, mat(color, glow));
  m.position.set(x, y, z);
  if (!glow) { m.castShadow = true; m.receiveShadow = true; }
  parent.add(m);
  return m;
}
const box = (w, h, d, c, x, y, z, p, g) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, p, g);
const ball = (r, c, x, y, z, p, g) => mesh(new THREE.SphereGeometry(r, 20, 16), c, x, y, z, p, g);
const cyl = (a, b, h, c, x, y, z, p, g, s = 16) => mesh(new THREE.CylinderGeometry(a, b, h, s), c, x, y, z, p, g);
const cone = (r, h, c, x, y, z, p, s = 16) => mesh(new THREE.ConeGeometry(r, h, s), c, x, y, z, p);
const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
