'use strict';
// Kontrol, loop game, dan mulai (dimuat paling akhir)

/* ================= KONTROL ================= */
const keys = new Set(), joy = { x: 0, z: 0 };
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => {
  if (e.code === 'Escape') { closeModal(); return; }
  if (mode !== 'explore' || !$('modal').classList.contains('hide')) return;
  if (MOVE[e.code]) { keys.add(e.code); goal = null; pending = null; e.preventDefault(); }
  if (e.code === 'KeyE' && nearKey) interact(nearKey);
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
$('act').addEventListener('click', e => { e.currentTarget.blur(); if (nearKey) interact(nearKey); });
$('mute').addEventListener('click', e => {
  muted = !muted;
  if (songOut) songOut.gain.value = muted ? 0 : 0.9;
  box_.muted = closing.muted = tema.muted = suara.muted = muted;
  e.currentTarget.textContent = muted ? '🔊' : '🔇';
  e.currentTarget.setAttribute('aria-label', muted ? 'Nyalakan musik' : 'Matikan musik');
  e.currentTarget.blur();
});
function moveJoy(e) {
  const r = $('joy').getBoundingClientRect();
  let x = (e.clientX - r.left - 52) / 40, z = (e.clientY - r.top - 52) / 40;
  const l = Math.hypot(x, z);
  if (l > 1) { x /= l; z /= l; }
  joy.x = x; joy.z = z; goal = null; pending = null;
  $('knob').style.transform = `translate(${x * 32}px,${z * 32}px)`;
}
const endJoy = () => { joy.x = joy.z = 0; $('knob').style.transform = ''; };
$('joy').addEventListener('pointerdown', e => { $('joy').setPointerCapture(e.pointerId); moveJoy(e); });
$('joy').addEventListener('pointermove', e => { if ($('joy').hasPointerCapture(e.pointerId)) moveJoy(e); });
$('joy').addEventListener('pointerup', endJoy);
$('joy').addEventListener('pointercancel', endJoy);
const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
renderer.domElement.addEventListener('pointerdown', e => {
  if (mode !== 'explore') return;
  ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: -(e.clientY / innerHeight) * 2 + 1 }, camera);
  const hit = ray.intersectObjects([house, music, mail, snowman, giftBox], true)[0];
  if (hit) {
    pending = hit.object.userData.spot;
    goal = new THREE.Vector3(SPOTS[pending].x, 0, SPOTS[pending].z);
  } else {
    pending = null;
    goal = ray.ray.intersectPlane(floor, new THREE.Vector3());
  }
});

/* ================= LOOP ================= */
function blocked(x, z) {
  if (Math.hypot(x, z) > 14) return true;
  if (Math.abs(x) < 3.4 && z < -5.4 && z > -10.6) return true;
  return colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 0.35);
}
function updateExplore(t, dt) {
  let dx = joy.x, dz = joy.z;
  keys.forEach(k => { dx += MOVE[k][0]; dz += MOVE[k][1]; });
  if (goal && !dx && !dz) {
    const gx = goal.x - player.position.x, gz = goal.z - player.position.z, d = Math.hypot(gx, gz);
    if (d > 0.2) { dx = gx / d; dz = gz / d; }
    else { goal = null; if (pending) { const k = pending; pending = null; interact(k); } }
  }
  const len = Math.hypot(dx, dz);
  let walking = false;
  if (len > 0.1 && $('modal').classList.contains('hide')) {
    // [GANTI] 5.2 = kecepatan jalan karakter
    const sp = 5.2 * dt * Math.min(1, len);
    const nx = player.position.x + dx / len * sp, nz = player.position.z + dz / len * sp;
    if (!blocked(nx, player.position.z)) { player.position.x = nx; walking = true; }
    if (!blocked(player.position.x, nz)) { player.position.z = nz; walking = true; }
    const a = Math.atan2(dx, dz);
    player.rotation.y += Math.atan2(Math.sin(a - player.rotation.y), Math.cos(a - player.rotation.y)) * Math.min(1, dt * 12);
    if (!walking) goal = null;
  }
  animChar(player, t, walking);
  nearKey = null;
  for (const [k, s] of Object.entries(SPOTS)) if (Math.hypot(player.position.x - s.x, player.position.z - s.z) < s.r) nearKey = k;
  $('act').classList.toggle('hide', !nearKey);
  if (nearKey) $('act').textContent = SPOTS[nearKey].action;
}
const v = new THREE.Vector3();
function place(node, pos, keepInside) {
  v.copy(pos).project(camera);
  const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight;
  const w = node.offsetWidth, cx = Math.min(innerWidth - w - 4, Math.max(4, x - w / 2));
  let cy = y - node.offsetHeight;
  if (keepInside) cy = Math.min(innerHeight - 190, Math.max(108, cy));
  node.style.transform = `translate(${cx}px,${cy}px)`;
}
const camTarget = new THREE.Vector3(0, 1, 7);
camera.position.set(0, 3.2, 14);
let prev = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - prev) / 1000), t = now / 1000;
  prev = now;
  if (lookObj === giftBox) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.22, innerWidth, innerHeight);
  else if (camera.view && camera.view.enabled) camera.clearViewOffset();
  twinkles.forEach((l, i) => l.scale.setScalar(0.8 + Math.abs(Math.sin(t * 2 + i)) * 0.45));
  if (mode === 'ending') { updateEnding(t, dt); renderer.render(home, camera); return; }
  const sp = snow.geometry.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    let y = sp.getY(i) - dt * (0.7 + (i % 5) * 0.1);
    if (y < 0) y = 14;
    sp.setY(i, y);
    sp.setX(i, sp.getX(i) + Math.sin(t + i) * 0.003);
  }
  sp.needsUpdate = true;
  smoke.forEach((m, i) => {
    const k = (t * 0.25 + i / 4) % 1;
    m.position.set(1.9 + k * 0.9, 5.4 + k * 2.2, -8.8);
    m.scale.setScalar(0.5 + k); m.material.opacity = 0.45 * (1 - k);
  });
  lid.rotation.x += ((playing ? -1.75 : 0) - lid.rotation.x) * Math.min(1, dt * 4);
  dancer.position.y += ((playing ? 1.35 : 0.4) - dancer.position.y) * Math.min(1, dt * 3);
  dancer.visible = dancer.position.y > 0.5;
  if (playing) { dancer.rotation.y += dt * 1.5; crank.rotation.x += dt * 4; }
  notes.forEach((n, i) => {
    const k = (t * 0.4 + i / 5) % 1;
    n.visible = playing;
    n.position.set(-7.8 + Math.sin(i * 2.2 + t) * (0.5 + k), 2 + k * 2.6, Math.cos(i * 3) * 0.5);
    n.scale.setScalar(1 - k * 0.5);
  });
  toys.forEach(g => { g.position.y += (g.userData.y - g.position.y) * Math.min(1, dt * 6); });
  giftLid.position.y += (LID_Y - giftLid.position.y) * Math.min(1, dt * 6);
  flag.rotation.x += ((seen.mail ? 0 : Math.PI / 2) - flag.rotation.x) * Math.min(1, dt * 4);

  if (mode === 'start') {
    preview.forEach((p, i) => {
      const on = (i === 0) === (gender === 'm');
      p.rotation.y = Math.sin(t * 0.8 + i * 2) * 0.45;
      animChar(p, t + i, false);
      p.scale.setScalar(on ? 1.08 : 0.9);
      if (on) p.userData.arms[i].rotation.z = (i ? 1 : -1) * (2.3 + Math.sin(t * 7) * 0.3);
    });
    const d = Math.max(6.8, 4.6 / camera.aspect);
    drop = Math.max(0, drop - dt / 2);
    const high = drop * drop;
    camera.position.set(0, 2.6 + high * 6, 7 + d);
    camera.lookAt(0, (camera.aspect > 1 ? 0.45 : 0.7) + high * 13, 7);
    camTarget.set(0, 1, 7);
  } else if (player) {
    if (mode === 'explore') updateExplore(t, dt);
    const far = camera.aspect < 0.8 ? 1.35 : 1;
    const k = 1 - Math.pow(0.02, dt);
    if (lookObj === giftBox) {
      camTarget.lerp(v.set(lookObj.position.x, 0.4, lookObj.position.z), k);
      camera.position.lerp(v.set(lookObj.position.x, 7.2 * far, lookObj.position.z + 2.5 * far), k);
    } else if (lookObj) {
      camTarget.lerp(v.set(lookObj.position.x, 0, lookObj.position.z), k);
      camera.position.lerp(v.set(lookObj.position.x, 4.5 * far, lookObj.position.z + 7.5 * far), k);
    } else {
      camTarget.lerp(v.set(player.position.x, 1, player.position.z - 1.5), k);
      camera.position.lerp(v.set(camTarget.x, 1 + 8.5 * far, camTarget.z + 11.5 * far), k);
    }
    camera.lookAt(camTarget);
  }
  camera.updateMatrixWorld();
  for (const s of Object.values(SPOTS)) {
    const show = mode === 'explore' && !lookObj;
    s.tag.classList.toggle('hide', !show);
    if (show) {
      place(s.tag, s.top, true);
    }
  }
  renderer.render(world, camera);
}
requestAnimationFrame(loop);

/* Simpan progres saat halaman diperbarui */
window.claude?.hot?.snapshot(() => ({ n: $('nama').value, gender, playing: mode === 'explore', x: player?.position.x, z: player?.position.z, seen }));
function restore(d) {
  if (d.n) $('nama').value = d.n;
  if (d.gender) setGender(d.gender);
  if (d.playing) { playerName = d.n.trim(); Object.assign(seen, d.seen); enterWorld(d.x, d.z); }
}
window.claude?.hot?.ready ? window.claude.hot.ready(restore) : restore(window.claude?.hot?.data ?? {});
// lagu latar menunggu hohoho selesai
if (mode === 'start') startSanta(); else startTema();
