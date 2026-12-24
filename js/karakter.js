'use strict';
// Desain dan animasi karakter

/* ================= DESAIN KARAKTER ================= */
function makeChar(o) {
  const c = Object.assign({ female: false, skin: 0xf2bd95, hair: 0x3a2418, top: 0x1f6b4f, bottom: 0x2b3a67, scarf: 0xc8323c, hat: true, glasses: false, scale: 1 }, o);
  const root = new THREE.Group(), body = group(root);
  const legs = [-1, 1].map(s => {
    const g = group(body, s * 0.17, 0.55, 0);
    cyl(0.11, 0.11, 0.45, c.female ? c.skin : c.bottom, 0, -0.22, 0, g);
    box(0.22, 0.16, 0.34, 0x5a3825, 0, -0.47, 0.05, g);
    return g;
  });
  if (c.female) {
    cyl(0.24, 0.52, 0.75, c.top, 0, 0.82, 0, body);
    cyl(0.525, 0.535, 0.09, 0xfff6e6, 0, 0.48, 0, body);
  } else {
    cyl(0.3, 0.36, 0.7, c.top, 0, 0.85, 0, body);
    cyl(0.365, 0.365, 0.1, 0xfff6e6, 0, 0.52, 0, body);
    for (let i = 0; i < 3; i++) ball(0.04, 0xf2c14e, 0, 0.72 + i * 0.14, 0.35 - i * 0.015, body);
  }
  const arms = [-1, 1].map(s => {
    const g = group(body, s * 0.34, 1.12, 0);
    cyl(0.09, 0.1, 0.5, c.top, s * 0.06, -0.22, 0, g).rotation.z = s * 0.22;
    ball(0.1, c.skin, s * 0.12, -0.5, 0, g);
    return g;
  });
  const head = group(body, 0, 1.62, 0);
  ball(0.46, c.skin, 0, 0, 0, head);
  [-1, 1].forEach(s => {
    ball(0.055, 0x1d1622, s * 0.16, 0.0, 0.43, head);
    ball(0.018, 0xffffff, s * 0.145, 0.025, 0.48, head, true);
    ball(0.065, 0xf08a84, s * 0.27, -0.12, 0.36, head).scale.z = 0.3;
    if (c.glasses) mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 24), 0x333333, s * 0.16, 0, 0.47, head);
  });
  const mouth = mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 16, Math.PI), 0x8c3340, 0, -0.14, 0.44, head);
  mouth.rotation.z = Math.PI;
  const cap = mesh(new THREE.SphereGeometry(0.49, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), c.hair, 0, 0.03, -0.03, head);
  cap.rotation.x = -0.42;
  if (c.female) {
    ball(0.4, c.hair, 0, -0.14, -0.2, head).scale.set(1.15, 1.25, 0.75);
    [-1, 1].forEach(s => {
      ball(0.17, c.hair, s * 0.44, -0.2, -0.02, head).scale.y = 1.8;
      ball(0.08, c.scarf, s * 0.47, 0.1, 0.02, head);
    });
  }
  if (c.hat) {
    const h = group(head, 0, 0.36, -0.04);
    h.rotation.x = -0.18;
    cyl(0.39, 0.42, 0.12, 0xfff6e6, 0, 0, 0, h);
    cone(0.37, 0.55, c.female ? 0xc8323c : 0x1f6b4f, 0, 0.31, 0, h);
    ball(0.11, 0xfff6e6, 0, 0.6, 0, h);
  }
  const neck = mesh(new THREE.TorusGeometry(0.25, 0.09, 10, 24), c.scarf, 0, 1.2, 0, body);
  neck.rotation.x = Math.PI / 2;
  box(0.14, 0.36, 0.07, c.scarf, 0.14, 1.02, c.female ? 0.34 : 0.37, body);
  root.scale.setScalar(c.scale);
  root.userData = { body, head, legs, arms };
  return root;
}
function animChar(ch, t, walking, cheer) {
  const u = ch.userData, s = walking ? Math.sin(t * 11) : 0;
  u.legs[0].rotation.x = s * 0.7; u.legs[1].rotation.x = -s * 0.7;
  u.arms[0].rotation.x = -s * 0.6; u.arms[1].rotation.x = s * 0.6;
  u.arms[0].rotation.z = cheer ? -2.3 - Math.sin(t * 9) * 0.3 : 0;
  u.arms[1].rotation.z = cheer ? 2.3 + Math.sin(t * 9) * 0.3 : 0;
  u.body.position.y = cheer ? Math.abs(Math.sin(t * 5)) * 0.18 : walking ? Math.abs(s) * 0.07 : Math.sin(t * 2) * 0.015;
}
// [GANTI] warna karakter pemain (top = baju, scarf = syal, hair = rambut). Format warna: 0xRRGGBB
const LOOK = {
  m: { female: false, top: 0x1f6b4f, scarf: 0xc8323c, hair: 0x2e1c12 },
  f: { female: true, top: 0xc8323c, scarf: 0x1f6b4f, hair: 0x4a2a18 }
};
