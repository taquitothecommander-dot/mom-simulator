// ===================== fp.js : first-person, hands-on tasks — you see your own hands doing everything =====================

// ---------- hands rig ----------
const HANDS = (() => {
  const skin = M(0xf2c6ad, { roughness: .65 }), sleeve = M(0x3b7dd8, { roughness: .9 });
  function mk(side) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, 1, 12), sleeve); arm.renderOrder = 5; scene.add(arm);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.033, .036, .07, 10), skin); scene.add(cuff);
    const hand = new THREE.Group(); scene.add(hand);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(.082, .028, .088), skin); palm.position.z = .044; hand.add(palm);
    const fingers = []; for (let i = 0; i < 4; i++) { const base = new THREE.Group(); base.position.set((-.03 + i * .02) * side, 0, .088); hand.add(base); const len = [.034, .04, .037, .029][i];
      const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(.0085, len, 3, 6), skin); s1.rotation.x = Math.PI / 2; s1.position.z = len / 2; base.add(s1);
      const j2 = new THREE.Group(); j2.position.z = len + .004; base.add(j2); const s2 = new THREE.Mesh(new THREE.CapsuleGeometry(.0078, len * .8, 3, 6), skin); s2.rotation.x = Math.PI / 2; s2.position.z = len * .4; j2.add(s2); fingers.push({ base, j2 }); }
    const thumb = new THREE.Group(); thumb.position.set(-.042 * side, -.004, .025); thumb.rotation.y = -.75 * side; hand.add(thumb); const t1 = new THREE.Mesh(new THREE.CapsuleGeometry(.01, .036, 3, 6), skin); t1.rotation.x = Math.PI / 2; t1.position.z = .022; thumb.add(t1);
    const o = { side, arm, cuff, hand, fingers, thumb, W: new V3(), tgt: new V3(), fdir: new V3(0, 0, -1), pdir: new V3(0, -1, 0), curl: .25, tcurl: .25, hold: null, init: false };
    return o;
  }
  const L = mk(-1), R = mk(1); let shown = false;
  const H = {
    L, R, skin, sleeve,
    show(on) { shown = on; for (const h of [L, R]) { h.arm.visible = h.cuff.visible = h.hand.visible = on; h.init = false; } },
    setLook(ch) { if (!ch) return; skin.color.copy(ch.skinMat.color); sleeve.color.copy(ch.sleeveMat.color); },
    // place a hand: wrist at W, fingers pointing along fdir, palm facing pdir, finger curl 0 (flat) .. 1 (fist)
    set(h, W, fdir, pdir, curl = .3) { h.tgt.copy(W); if (fdir) h.fdir.copy(fdir).normalize(); if (pdir) h.pdir.copy(pdir).normalize(); h.tcurl = curl; if (!h.init) { h.W.copy(W); h.init = true; } },
    shoulder(h) { const f = new V3(), r = new V3(), u = new V3(); camera.getWorldDirection(f); r.crossVectors(f, camera.up).normalize(); u.crossVectors(r, f).normalize(); return camera.position.clone().addScaledVector(r, .26 * h.side).addScaledVector(u, -.62).addScaledVector(f, -.05); },
    update(dt) {
      if (!shown) return;
      for (const h of [L, R]) { h.W.lerp(h.tgt, Math.min(1, dt * 16)); h.curl += (h.tcurl - h.curl) * Math.min(1, dt * 10);
        const S0 = H.shoulder(h), d0 = h.W.clone().sub(S0), L0 = Math.max(.2, d0.length() - .1); const S = h.W.clone().addScaledVector(d0.clone().normalize(), -L0), d = h.W.clone().sub(S), len = d.length(); /* forearm only: fixed length behind the wrist */ h.arm.scale.set(1, Math.max(.05, len - .03), 1); h.arm.position.copy(S).addScaledVector(d, .5 - .015 / len); h.arm.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize());
        h.cuff.position.copy(h.W).addScaledVector(d.clone().normalize(), -.01); h.cuff.quaternion.copy(h.arm.quaternion);
        const z = h.fdir.clone(), y = h.pdir.clone().negate(); const x = new V3().crossVectors(y, z).normalize(); y.crossVectors(z, x).normalize(); h.hand.matrix.makeBasis(x, y, z); h.hand.quaternion.setFromRotationMatrix(h.hand.matrix); h.hand.position.copy(h.W);
        h.fingers.forEach((f, i) => { f.base.rotation.x = h.curl * (1.1 + i * .05); f.j2.rotation.x = h.curl * 1.3; }); h.thumb.rotation.x = h.curl * .6; }
    },
  };
  H.show(false); return H;
})();
// camera basis helpers
function camBasis() { const f = new V3(), r = new V3(), u = new V3(); camera.getWorldDirection(f); r.crossVectors(f, camera.up).normalize(); u.crossVectors(r, f).normalize(); return { f, r, u }; }
function restHand(h, k = 0) { const { f, r, u } = camBasis(); HANDS.set(h, camera.position.clone().addScaledVector(f, .42).addScaledVector(r, .16 * h.side).addScaledVector(u, -.22 + k), f.clone().addScaledVector(u, .2), u.clone().negate().addScaledVector(r, -.3 * h.side), .35); }

// ---------- generic first-person task framework ----------
const fp = { task: null, cur: new THREE.Vector2(), down: false, t: 0, pressed: false };
const fpUI = document.createElement('div'); fpUI.className = 'panelUI hidden'; fpUI.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:25;min-width:340px;max-width:620px;text-align:center;padding:10px 18px;background:rgba(20,22,30,.78);color:#fff;border-radius:16px;font:600 15px Segoe UI,sans-serif;backdrop-filter:blur(6px)';
fpUI.innerHTML = '<div id="fpTitle" style="font-size:18px;font-weight:800"></div><div id="fpTip" style="opacity:.9;margin:4px 0 8px"></div><div style="height:9px;background:rgba(255,255,255,.18);border-radius:6px;overflow:hidden"><div id="fpBar" style="height:100%;width:0;background:linear-gradient(90deg,#ffd34d,#5ad48a);transition:width .2s"></div></div><div style="opacity:.55;font-size:12px;margin-top:5px">Esc to stop</div>';
document.body.appendChild(fpUI);
function fpTip(t) { $('fpTip').innerHTML = t; } function fpBar(k) { $('fpBar').style.width = Math.round(clamp(k, 0, 1) * 100) + '%'; }
function fpStart(task) {
  if (mode === 'fp') return; mode = 'fp'; document.exitPointerLock?.(); fp.task = task; fp.t = 0; fp.down = false; fp.prevVis = active.ch.root.visible; active.ch.root.visible = false;
  HANDS.setLook(active.ch); HANDS.show(true); $('fpTitle').innerHTML = task.title; fpTip(task.tip || ''); fpBar(0); fpUI.classList.remove('hidden'); $('prompt').style.opacity = 0;
  if (task.cam) { camera.position.copy(task.cam.pos); camera.lookAt(task.cam.look); } task.init && task.init(); restHand(HANDS.L); restHand(HANDS.R);
}
function fpEnd(ok) { const task = fp.task; if (!task) return; fp.task = null; HANDS.show(false); fpUI.classList.add('hidden'); active.ch.root.visible = true; mode = 'walk'; inputCooldown = .4; task.cleanup && task.cleanup(ok); if (ok) task.done && task.done(); }
function fpRay() { rc.setFromCamera(fp.cur, camera); return rc.ray; }
function fpPlane(nrm, pt) { const p = new THREE.Plane().setFromNormalAndCoplanarPoint(nrm, pt); const h = new V3(); return fpRay().intersectPlane(p, h) ? h : null; }
function updateFP(dt) {
  if (mode !== 'fp' || !fp.task) { HANDS.update(dt); return; } fp.t += dt; const T = fp.task;
  if (T.cam) { camera.position.lerp(T.cam.pos, Math.min(1, dt * 5)); camera.lookAt(T.cam.look); }
  T.update(dt, fp.t); fp.pressed = false; HANDS.update(dt);
}
addEventListener('mousemove', e => { fp.cur.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });
canvas.addEventListener('mousedown', e => { if (e.button === 0 && mode === 'fp') { fp.down = true; fp.pressed = true; } });
addEventListener('mouseup', () => { fp.down = false; if (mode === 'fp' && fp.task && fp.task.release) fp.task.release(); });
addEventListener('keydown', e => { if (mode === 'fp' && e.code === 'Escape') { e.preventDefault(); fpEnd(false); toast('Stopped — come back anytime to finish.', 2); } });
const mDough = M(0xf2d6a2, { roughness: .8 }), mMatch = M(0xe8d2a0), mMatchHead = M(0xc0392b);

// ---------- 1) DISHES: left hand holds the plate, right hand scrubs/dries ----------
const _updateDish = updateDish;
updateDish = function (dt, t) {
  if (!HANDS.L.hand.visible) { HANDS.setLook(mom); HANDS.show(true); }
  _updateDish(dt, t); if (mode !== 'dish') return;
  const g = dish.grp; g.updateMatrixWorld(); const n = new V3(0, 1, 0).applyQuaternion(g.quaternion), gx = new V3(1, 0, 0).applyQuaternion(g.quaternion);
  if (g.visible) HANDS.set(HANDS.L, g.localToWorld(new V3(-.2, -.02, .03)), gx, n.clone().negate().addScaledVector(gx, -.4), .55); else restHand(HANDS.L);
  const tool = dish.sponge.visible ? dish.sponge : dish.towel.visible ? dish.towel : null;
  if (tool) { const { f } = camBasis(); const fd = f.clone().projectOnPlane(n).normalize(); HANDS.set(HANDS.R, tool.position.clone().addScaledVector(n, .035).addScaledVector(fd, -.05), fd, n.clone().negate(), dish.down ? .75 : .55); }
  else HANDS.set(HANDS.R, new V3(.12, 1.18, -13.4), new V3(0, -.3, -1), new V3(0, -1, 0), .2); // rinsing: hand under the faucet
  HANDS.update(dt);
};
const _closeDish = closeDish; closeDish = function () { _closeDish(); HANDS.show(false); };

// ---------- 2) COOKING: right hand stirs with the spatula, left hand steadies the pan ----------
const _updateCook = updateCook;
updateCook = function (dt, t) {
  if (!HANDS.L.hand.visible) { HANDS.setLook(mom); HANDS.show(true); }
  _updateCook(dt, t); if (mode !== 'cook') return;
  HANDS.set(HANDS.L, new V3(PAN.x - .3, PAN.y + .03, PAN.z + .12), new V3(1, 0, -.4), new V3(0, -1, 0), .75);
  if (spatula.visible) { spatula.updateMatrixWorld(); const grip = spatula.localToWorld(new V3(0, .11, .27)), head = spatula.localToWorld(new V3(0, 0, 0)); HANDS.set(HANDS.R, grip, head.clone().sub(grip), new V3(0, -1, 0), .8); }
  else HANDS.set(HANDS.R, new V3(PAN.x + .3, PAN.y + .05, PAN.z + .2), new V3(-.5, -.2, -1), new V3(0, -1, 0), .3);
  HANDS.update(dt);
};
const _closeCook = closeCook; closeCook = function (w) { _closeCook(w); HANDS.show(false); };

// ---------- 3) CHALLAH: braid three dough strands with your hands, egg-wash it, bake it ----------
const CH = { g: new THREE.Group(), strands: [], order: [0, 1, 2], cross: 0, grab: -1, phase: 'braid', wash: [], N: 8 };
CH.g.position.set(0, .785, -9.38); CH.g.visible = false; scene.add(CH.g);
box(.5, .025, .78, mWoodLight, 0, 0, 0, CH.g); // board
const CH_TOP = -.32, CH_DZ = .062, CH_END = .34, SLOT_T = [-.026, 0, .026], SLOT_L = [-.1, 0, .1];
function chPath(s, dragPt) {
  const pts = [new V3(0, .03, CH_TOP - .02)]; let order = [0, 1, 2]; const hist = CH.hist;
  for (let k = 0; k < CH.cross; k++) { const prev = order.slice(); order = hist[k].order; const over = hist[k].over; const slot = order.indexOf(s); pts.push(new V3(SLOT_T[slot] * (1 + k * .04), .03 + (over === s ? .022 : 0), CH_TOP + (k + 1) * CH_DZ)); }
  const slot = order.indexOf(s), zf = CH_TOP + (CH.cross + 1) * CH_DZ;
  if (dragPt) { pts.push(CH.g.worldToLocal(dragPt.clone())); }
  else { pts.push(new V3(SLOT_L[slot] * .6, .027, zf + .06)); pts.push(new V3(SLOT_L[slot], .025, CH_END)); }
  return new THREE.CatmullRomCurve3(pts);
}
function chBuild(dragPt) { for (let s = 0; s < 3; s++) { const st = CH.strands[s]; const curve = chPath(s, CH.grab === s ? dragPt : null); const geo = new THREE.TubeGeometry(curve, 48, s === 1 ? .024 : .023, 10, false); if (st) { st.geometry.dispose(); st.geometry = geo; } else { const m = new THREE.Mesh(geo, mDough.clone()); m.castShadow = true; CH.g.add(m); CH.strands[s] = m; } CH.strands[s].userData.curve = curve; } }
function chEnd(s) { const c = CH.strands[s].userData.curve; return CH.g.localToWorld(c.getPoint(1)); }
function startChallah() {
  CH.order = [0, 1, 2]; CH.cross = 0; CH.hist = []; CH.grab = -1; CH.phase = 'braid'; CH.g.visible = true; CH.g.position.set(0, .785, -9.38); chBuild(); CH.strands.forEach(m => { m.material.color.set(0xf2d6a2); m.material.roughness = .8; });
  fpStart({ title: '🍞 Braid the challah', tip: 'Grab the <b>right</b> strand (click & drag) and lay it <b>over the middle</b> one.', cam: { pos: new V3(0, 1.24, -8.86), look: new V3(0, .79, -9.4) },
    update: updateChallahFP, release: releaseChallah,
    cleanup: ok => { if (!ok) CH.g.visible = false; },
    done: () => { X.challah = true; CH.g.visible = false; if (window.shabbatLoaf) shabbatLoaf.visible = true; sfx.fanfare(); toast('🍞 A beautiful braided challah, golden brown! Ready for Shabbat.', 4); sayAs('mom', 'Just like my grandmother made it.', 3); refreshHUD(); CH.g.position.set(.35, .785, -9.2); } });
}
function updateChallahFP(dt, t) {
  const H = HANDS; const plane = fpPlane(new V3(0, 1, 0), new V3(0, .82, -9.4));
  if (CH.phase === 'braid') {
    const want = CH.cross % 2 === 0 ? 2 : 0, ws = CH.order[want]; // outer strand (right, then left) goes over the middle
    if (fp.pressed && plane && CH.grab < 0) { let best = -1, bd = .07; for (let s = 0; s < 3; s++) { const d = chEnd(s).distanceTo(plane); if (d < bd) { bd = d; best = s; } } if (best === ws) { CH.grab = best; sfx.pop(300); } else if (best >= 0) { sfx.buzzer(); fpTip(`Not that one! Take the <b>${want === 2 ? 'right' : 'left'}</b> strand over the middle.`); } }
    if (CH.grab >= 0 && plane) { const p = plane.clone(); p.y = .835; chBuild(p); }
    // hands: the active hand pinches the strand end, the other holds the braid top
    const grabSide = want === 2 ? H.R : H.L, other = grabSide === H.R ? H.L : H.R;
    const endP = CH.grab >= 0 && plane ? plane.clone().setY(.84) : chEnd(ws).add(new V3(0, .03, 0)); HANDS.set(grabSide, endP.clone().add(new V3(0, .02, .06)), new V3(0, -.6, -1), new V3(0, -1, 0), CH.grab >= 0 ? .85 : .35);
    HANDS.set(other, CH.g.localToWorld(new V3(0, .06, CH_TOP + CH.cross * CH_DZ + .02)).add(new V3(-.03 * other.side, 0, .07)), new V3(0, -.7, -1), new V3(0, -1, 0), .7);
    fpBar(CH.cross / CH.N);
  } else if (CH.phase === 'wash') {
    const brush = CH.brush; if (plane) brush.position.copy(plane).setY(.86 - (fp.down ? .035 : 0)); brush.rotation.z = Math.sin(t * 14) * (fp.down ? .4 : .05);
    HANDS.set(HANDS.R, brush.position.clone().add(new V3(.02, .05, .09)), new V3(0, -.8, -1), new V3(0, -1, 0), .85); HANDS.set(HANDS.L, CH.g.localToWorld(new V3(-.2, .05, .2)), new V3(.4, -.3, -1), new V3(0, -1, 0), .3);
    if (fp.down && plane) { let n = 0; CH.wash.forEach(w => { if (!w.done && w.p.distanceTo(plane) < .05) { w.done = true; sfx.tone(1400 + rand(0, 300), .04, 'sine', .03); } if (w.done) n++; }); const k = n / CH.wash.length; fpBar(k);
      CH.strands.forEach(m => { m.material.roughness = .8 - k * .55; m.material.color.setRGB(.95 - k * .02, .84 - k * .06, .64 - k * .14); });
      if (k > .9) { CH.phase = 'bake'; scene.remove(brush); bakeChallah(); } }
  }
}
function releaseChallah() {
  if (CH.phase !== 'braid' || CH.grab < 0) return; const plane = fpPlane(new V3(0, 1, 0), new V3(0, .82, -9.4)); const s = CH.grab; CH.grab = -1;
  const lp = plane ? CH.g.worldToLocal(plane.clone()) : null; const want = CH.cross % 2 === 0 ? 2 : 0;
  if (lp && Math.abs(lp.x) < .045) { const ord = CH.order.slice(); const mid = ord[1]; ord[1] = s; ord[want] = mid; CH.order = ord; CH.hist.push({ order: ord.slice(), over: s }); CH.cross++; sfx.pop(500 + CH.cross * 40);
    if (CH.cross >= CH.N) { chBuild(); CH.phase = 'wash'; fpTip('Beautiful braid! Now <b>hold the mouse</b> and brush egg wash over the whole loaf. ✨'); fpBar(0); CH.wash = []; for (let s2 = 0; s2 < 3; s2++) for (let i = 0; i <= 10; i++) CH.wash.push({ p: CH.g.localToWorld(CH.strands[s2].userData.curve.getPoint(i / 10)), done: false });
      const br = new THREE.Group(); box(.012, .012, .16, mWoodLight, 0, .02, .08, br); box(.04, .02, .035, M(0xf4d060), 0, 0, -.01, br); scene.add(br); CH.brush = br; sayAs('mom', 'Look at that braid!', 2); }
    else fpTip(`${CH.cross % 2 === 0 ? 'Right' : 'Left'} strand over the middle! (${CH.cross}/${CH.N})`); }
  else { sfx.tone(300, .1, 'triangle', .05); fpTip('Lay it right <b>over the middle</b> strand — drop it in the center.'); }
  chBuild();
}
function bakeChallah() { fpTip('Into the oven... 🔥'); sfx.whoosh(); fade(() => { CH.strands.forEach(m => { m.material.color.set(0xc77a32); m.material.roughness = .35; }); for (let i = 0; i < 40; i++) { const s = sph(.004, M(0xfff8e0), 0, 0, 0, CH.g, 4, 3); const st = CH.strands[i % 3].userData.curve.getPoint(rand(0, 1)); s.position.copy(st).add(new V3(rand(-.012, .012), .022, rand(-.01, .01))); } }).then(() => { sfx.ding(); fpTip('Golden brown! 😍'); fpBar(1); setTimeout(() => fpEnd(true), 1600); }); }

// ---------- 4) GARDEN: tilt the watering can over each wilted flower ----------
function waterBed(b) {
  const wc = new THREE.Group(); const cm = M(0x2a9d8f, { metalness: .4, roughness: .4 }); cyl(.09, .1, .2, cm, 0, 0, 0, wc, 16); barLocal(new V3(.07, -.04, 0), new V3(.26, .1, 0), .025, cm, wc); const rose = cyl(.03, .02, .03, cm, .27, .11, 0, wc, 10); rose.rotation.z = -1;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.07, .012, 6, 16, Math.PI), cm); handle.position.set(-.02, .1, 0); wc.add(handle); scene.add(wc); const tip = new V3(.29, .12, 0);
  b.flowers.forEach(f => f.w = 0);
  fpStart({ title: '🌷 Water the flower bed', tip: 'Move the can over the flowers and <b>hold the mouse</b> to pour. Bring every wilted flower back to life!', cam: { pos: new V3(b.x - .15, 1.12, b.z + .78), look: new V3(b.x - .15, .3, b.z - .05) },
    update(dt, t) {
      const p = fpPlane(new V3(0, 1, 0), new V3(0, .62, 0)); if (p) { p.x = clamp(p.x, b.x - .75, b.x + .35); p.z = clamp(p.z, b.z - .25, b.z + .35); wc.position.lerp(p, Math.min(1, dt * 10)); }
      const tilt = fp.down ? .75 : .1; wc.rotation.z += (-tilt - wc.rotation.z) * Math.min(1, dt * 6);
      wc.updateMatrixWorld(); const tw = wc.localToWorld(tip.clone());
      HANDS.set(HANDS.R, wc.localToWorld(new V3(-.02, .17, 0)), new V3(1, -.2, 0).applyQuaternion(wc.quaternion), new V3(0, -1, 0), .9); HANDS.set(HANDS.L, wc.localToWorld(new V3(-.1, -.05, 0)), new V3(.6, .2, -.4), new V3(.3, 1, 0), .5);
      if (fp.down && wc.rotation.z < -.45) { sfx.set('water', true, .1); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.008, 4, 3), M(0x8fd0ff, { transparent: true, opacity: .85 })); m.position.copy(tw).add(new V3(rand(-.02, .02), 0, rand(-.02, .02))); particle(m, new V3(rand(.2, .5), rand(-.2, 0), rand(-.1, .1)), .45, { g: 9 }); }
        for (const f of b.flowers) { const fw = f.f.getWorldPosition(new V3()); if (Math.hypot(fw.x - (tw.x + .12), fw.z - tw.z) < .1 && f.w < 1) { f.w = Math.min(1, f.w + dt * .9); if (f.w >= 1) { sfx.chime(); poof(fw.clone().setY(.55), 0xffd6f0, 6, .015, .5); } } } }
      let tot = 0; for (const f of b.flowers) { f.f.rotation.z = f.f.userData.z0 === undefined ? (f.f.userData.z0 = f.f.rotation.z) : f.f.userData.z0 * (1 - f.w); f.head.material.color.copy(new THREE.Color(0x6a5a3a)).lerp(f.base, f.w); f.head.scale.setScalar(1 + f.w * .4); tot += f.w; }
      fpBar(tot / b.flowers.length); if (tot >= b.flowers.length - .001) { fp.task.update = () => { }; sayAs('mom', pick(['There you go, sweethearts.', 'Drink up, babies!', 'Look at you bloom!']), 2); setTimeout(() => fpEnd(true), 900); }
    },
    cleanup: () => scene.remove(wc),
    done: () => { b.watered = true; X.plants++; sfx.chime(); toast(`🌷 Flower bed watered (${X.plants}/5)`, 2); if (X.plants === 5) { sayAs('mom', 'My garden is happy again!', 2.5); toast('🌻 The whole garden is blooming!', 3.5); } refreshHUD(); } });
}

// ---------- 5) LAUNDRY: pick up each piece of clothing and drop it in the right basket, then start the washer ----------
const BASKETS = ['Whites', 'Darks', 'Colors', 'Delicates'];
function clothTex(emoji, col, label) { return ctex(256, 256, (g, w, h) => { g.fillStyle = col; g.beginPath(); g.moveTo(60, 40); g.lineTo(196, 40); g.lineTo(250, 90); g.lineTo(215, 125); g.lineTo(196, 110); g.lineTo(196, 236); g.lineTo(60, 236); g.lineTo(60, 110); g.lineTo(41, 125); g.lineTo(6, 90); g.closePath(); g.fill(); g.font = '72px Segoe UI Emoji'; g.textAlign = 'center'; g.fillText(emoji, 128, 160); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(20, 196, 216, 34); g.fillStyle = '#fff'; g.font = 'bold 20px Segoe UI'; g.fillText(label.slice(0, 22), 128, 220); }); }
const CLOTH_COL = { Whites: '#f4f4f0', Darks: '#2a2a34', Colors: '#e0503a', Delicates: '#f0b8d0' };
function doLaundry() {
  const items = LAUNDRY.slice(0, 8).map(q => { const txt = q[0].replace('Which pile? ', ''); const em = [...txt][0]; const name = txt.slice(em.length).trim(); return { name, cat: q[1], em }; });
  const g = new THREE.Group(); scene.add(g); const bx = 7.75, bz = [-6.75, -6.25, -5.75, -5.25];
  const baskets = BASKETS.map((c, i) => { const bg = new THREE.Group(); bg.position.set(bx, F2, bz[i]); g.add(bg); const m = M([0xd8c8a0, 0x6a5a4a, 0xd8a060, 0xe8c0d0][i], { roughness: 1 }); const body = new THREE.Mesh(new THREE.CylinderGeometry(.19, .16, .3, 14, 1, true), m); body.material.side = THREE.DoubleSide; body.position.y = .15; bg.add(body); cyl(.16, .16, .01, m, 0, .01, 0, bg, 14);
    const lab = signPlane(c.toUpperCase(), .34, .1, '#fff8ee', '#3a2a1a', 'bold 40px Segoe UI', 0, .4, 0, -Math.PI / 2, bg, .3); return { c, bg, n: 0 }; });
  const clothes = items.map((it, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), M(0xffffff, { map: clothTex(it.em, CLOTH_COL[it.cat], it.name), transparent: true, side: THREE.DoubleSide, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.rotation.z = rand(-.6, .6); m.position.set(7.05 + rand(-.12, .12), F2 + .03 + i * .012, -6 + rand(-.3, .3)); m.userData = { ...it, home: m.position.clone(), placed: false }; g.add(m); return m; });
  let held = null, phase = 'sort', ok = 0, spin = 0; const drum = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), M(0x9fc8e8, { metalness: .5, roughness: .1, transparent: true, opacity: .8 })); drum.position.set(8.13, F2 + .45, -6.45); drum.rotation.y = -Math.PI / 2; g.add(drum);
  fpStart({ title: '🧺 Sort Matthew\'s laundry', tip: 'Click a piece of clothing to pick it up, then drop it in the right basket: <b>Whites · Darks · Colors · Delicates</b>.', cam: { pos: new V3(6.15, F2 + 1.55, -6), look: new V3(7.55, F2 + .2, -6) },
    update(dt, t) {
      const p = fpPlane(new V3(0, 1, 0), new V3(0, F2 + .35, 0));
      if (phase === 'sort') {
        if (fp.pressed && !held) { const hits = fpRay() && rc.intersectObjects(clothes.filter(c => !c.userData.placed)); if (hits.length) { held = hits[0].object; sfx.pop(400); fpTip(`Holding: <b>${held.userData.em} ${held.userData.name}</b> — which basket?`); } }
        if (held && p) { held.position.lerp(p.clone().add(new V3(0, .05, 0)), Math.min(1, dt * 14)); held.rotation.z += dt * .5 * Math.sin(t * 3); }
        if (held && !fp.down) { // dropped
          const bk = baskets.find(b => Math.hypot(b.bg.position.x - held.position.x, b.bg.position.z - held.position.z) < .22);
          if (bk && bk.c === held.userData.cat) { held.userData.placed = true; const target = bk.bg.position.clone().add(new V3(rand(-.05, .05), .2 + bk.n * .025, rand(-.05, .05))); bk.n++; const h = held; tween(.25, k => h.position.lerp(target, k)); ok++; sfx.chime(); fpBar(ok / clothes.length); fpTip(pick(['Perfect!', 'Into the pile!', 'Correct!', 'Nice sorting!']) + ` (${ok}/${clothes.length})`);
            if (ok === clothes.length) { phase = 'load'; fpTip('All sorted! Now <b>click the washer door</b> to load and start it.'); sayAs('mom', 'Now it smells like gamer. Not for long.', 2.5, false, { voice: false }); } }
          else { if (bk) { sfx.buzzer(); fpTip(`Hmm, <b>${held.userData.name}</b> doesn't go in ${bk.c}. Try again!`); } const h = held, home = h.userData.home; tween(.3, k => h.position.lerp(home, k)); }
          held = null; }
        const hp = held ? held.position.clone().add(new V3(-.02, .05, 0)) : p ? p.clone().add(new V3(-.06, .06, 0)) : null; if (hp) HANDS.set(HANDS.R, hp, new V3(1, -.6, .2), new V3(0, -1, 0), held ? .9 : .3); restHand(HANDS.L, -.05);
      } else if (phase === 'load') {
        const hits = fpRay() && rc.intersectObject(drum); HANDS.set(HANDS.R, p ? p.clone().add(new V3(-.05, .1, 0)) : drum.position, new V3(1, 0, 0), new V3(0, -.5, 1), .4);
        if (fp.pressed && hits.length) { phase = 'spin'; sfx.door(false); HANDS.set(HANDS.R, drum.position.clone().add(new V3(-.08, 0, 0)), new V3(1, 0, 0), new V3(1, 0, 0), 0); baskets.forEach(b => b.bg.visible = false); clothes.forEach(c => c.visible = false); setTimeout(() => sfx.beep(), 300); fpTip('Washing... 🫧'); }
      } else if (phase === 'spin') { spin += dt; drum.rotation.z += dt * (4 + spin * 6); drum.material.color.setHSL(.55, .5, .7 + Math.sin(t * 20) * .1); sfx.set('vac', true, .025); if (Math.random() < .3) poof(drum.position.clone().add(new V3(-.05, rand(-.15, .15), rand(-.15, .15))), 0xffffff, 1, .015, .3); fpBar(spin / 3); if (spin > 3) { phase = 'end'; sfx.ding(); setTimeout(() => fpEnd(true), 600); } }
    },
    cleanup: () => scene.remove(g),
    done: () => { X.laundry = true; sfx.fanfare(); toast('🧺 Laundry sorted, washed & folded! It smells like lavender instead of gamer.', 4.5); sayAs('mom', 'Nothing beats fresh laundry.', 2.5); refreshHUD(); } });
}

// ---------- 6) MENORAH: hold the lit shamash candle and light each candle ----------
function lightMatchCandle(len = .12) { const g = new THREE.Group(); cyl(.008, .008, len, M(0xf2f0e8), 0, len / 2, 0, g, 8); const fl = new THREE.Mesh(new THREE.ConeGeometry(.012, .04, 8), flameMat); fl.position.y = len + .022; g.add(fl); g.userData.fl = fl; scene.add(g); return g; }
function wickLighter(opts) { // shared: move a flame around and hover it over wicks to light them in order
  const tool = lightMatchCandle(opts.len); let idx = 0, hover = 0;
  return { tool, update(dt, t, plane) {
    if (plane) tool.position.lerp(plane, Math.min(1, dt * 12)); tool.rotation.z = -.25; tool.userData.fl.scale.set(1 + Math.sin(t * 20) * .15, 1 + Math.sin(t * 27) * .2, 1);
    tool.updateMatrixWorld(); const tipW = tool.localToWorld(new V3(0, opts.len + .02, 0)); HANDS.set(HANDS.R, tool.localToWorld(new V3(0, opts.len * .35, 0)).add(new V3(.03, -.01, .03)), new V3(-.6, .4, -.5), new V3(-1, 0, 0), .85);
    const tgt = opts.order[idx]; if (!tgt) return true; const wp = tgt.getWorldPosition(new V3()).add(new V3(0, -.045, 0));
    const near = opts.order.find(f => !f.visible && f.getWorldPosition(new V3()).add(new V3(0, -.045, 0)).distanceTo(tipW) < .035);
    if (near && near !== tgt) { if (Math.random() < dt * 3) fpTip(opts.wrong); hover = 0; }
    if (wp.distanceTo(tipW) < .035) { hover += dt; if (Math.random() < .3) poof(wp, 0xffd27a, 1, .006, .2); if (hover > .45) { tgt.visible = true; hover = 0; idx++; sfx.tone(800 + idx * 60, .25, 'triangle', .08); poof(wp, 0xffd27a, 6, .008, .4); opts.lit && opts.lit(idx); } } else hover = Math.max(0, hover - dt);
    return idx >= opts.order.length; } };
}
function lightMenorah() {
  const center = menorahFlames.find(f => Math.abs(f.position.x) < .01); const order = [center, ...menorahFlames.filter(f => f !== center)]; // shamash first, then left → right
  const W = wickLighter({ len: .12, order, wrong: 'Light the <b>shamash</b> (tall center candle) first, then go left → right.', lit: i => { fpBar(i / order.length); fpTip(i === 1 ? 'The shamash is lit — now light the others from <b>left to right</b>.' : `Candle ${i - 1}/8 🕯️`); } });
  let done = false; mom.setMood('smile');
  fpStart({ title: '🕎 Light the menorah', tip: 'Hold the candle near each wick to light it. Start with the <b>shamash</b> in the center.', cam: { pos: new V3(-1.6, 1.48, .42), look: new V3(-1.6, 1.22, -.21) },
    update(dt, t) { const p = fpPlane(new V3(0, 0, 1), new V3(0, 0, -.13)); if (!done && W.update(dt, t, p)) { done = true; speak('Baruch atah Adonai, Eloheinu melech ha-olam... Happy Hanukkah!', 'mom'); fpTip('✨ Chag Hanukkah sameach!'); setTimeout(() => fpEnd(true), 2600); } restHand(HANDS.L, -.06); },
    cleanup: ok => { scene.remove(W.tool); if (!ok) for (const f of menorahFlames) f.visible = false; },
    done: () => { judaica.menorah = true; judaicaCheck('🕎 The menorah is glowing! ✡️'); } });
}
// ---------- 7) SHABBAT: light both candles, circle your hands three times, cover your eyes for the blessing ----------
function lightShabbat() {
  const W = wickLighter({ len: .08, order: shabbatFlames.slice(), wrong: 'Light the candles one at a time.', lit: i => fpBar(i / 2 * .5) }); let phase = 'light', ang = 0, lastA = null, circles = 0, coverT = 0;
  const C = shabbat.localToWorld(new V3(-.465, .4, -.15));
  fpStart({ title: '🕯️ Light the Shabbat candles', tip: 'Light both candles with the match.', cam: { pos: new V3(-.46, 1.5, -8.95), look: new V3(-.46, 1.12, -9.66) },
    update(dt, t) {
      const p = fpPlane(new V3(0, 0, 1), new V3(0, 0, -9.62));
      if (phase === 'light') { if (W.update(dt, t, p)) { phase = 'circle'; scene.remove(W.tool); fpTip('Now <b>circle your hands</b> over the flames three times, drawing in the light (move the mouse in circles).'); } restHand(HANDS.L, -.06); }
      else if (phase === 'circle') { if (p) { const a = Math.atan2(p.y - C.y - .1, p.x - C.x); if (lastA !== null) { let d = a - lastA; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; if (Math.abs(d) < 1) ang += Math.abs(d); } lastA = a; circles = ang / (Math.PI * 2); fpBar(.5 + Math.min(1, circles / 3) * .4);
          const hp = p.clone().add(new V3(0, .04, .1)); HANDS.set(HANDS.R, hp.clone().add(new V3(.05, 0, 0)), new V3(0, .2, -1), new V3(0, -.6, -.6), .15); HANDS.set(HANDS.L, hp.clone().add(new V3(-.1, 0, 0)), new V3(0, .2, -1), new V3(0, -.6, -.6), .15); }
        if (circles >= 3) { phase = 'cover'; fpTip('Cover your eyes for the blessing...'); speak('Baruch atah Adonai, Eloheinu melech ha-olam, asher kidshanu b\'mitzvotav, v\'tzivanu l\'hadlik ner shel Shabbat.', 'mom', { calm: true }); } }
      else if (phase === 'cover') { coverT += dt; const { f, r, u } = camBasis(); for (const h of [HANDS.L, HANDS.R]) HANDS.set(h, camera.position.clone().addScaledVector(f, .13).addScaledVector(r, .045 * h.side).addScaledVector(u, -.06), u.clone().addScaledVector(r, -.25 * h.side), f.clone(), .05); $('fade').style.opacity = Math.min(.75, coverT * .6);
        if (coverT > 6.5) { phase = 'end'; $('fade').style.opacity = 0; fpTip('Shabbat shalom. 🕯️🕯️'); fpBar(1); setTimeout(() => fpEnd(true), 1300); } }
    },
    cleanup: ok => { scene.remove(W.tool); $('fade').style.opacity = 0; if (!ok) for (const f of shabbatFlames) f.visible = false; },
    done: () => { sayAs('mom', 'Shabbat shalom! The challah smells amazing.', 3); judaica.shabbat = true; judaicaCheck('🕯️ Shabbat candles lit and the blessing said.'); } });
}
// ---------- 8) MEZUZAH: reach out, touch it, kiss your fingers ----------
function kissMezuzah() { const M0 = new V3(2.27, 1.6, .2); let t0 = 0;
  fpStart({ title: '📜 Bless the mezuzah', tip: '<b>Click</b> the mezuzah to touch it.', cam: { pos: new V3(2.0, 1.62, .95), look: new V3(2.25, 1.58, .2) },
    update(dt, t) { const { f, r, u } = camBasis(); restHand(HANDS.L, -.05);
      if (!t0) { const p = fpPlane(new V3(0, 0, 1), M0); if (p) HANDS.set(HANDS.R, p.clone().add(new V3(.02, -.06, .08)), new V3(0, .9, -.4), new V3(0, 0, -1), .2); if (fp.pressed && p && p.distanceTo(M0) < .12) { t0 = t; sfx.pop(500); poof(M0, 0xbfd8ff, 8, .02, .4); } }
      else { const k = t - t0; if (k < .8) HANDS.set(HANDS.R, M0.clone().add(new V3(0, -.05, .06)), new V3(0, 1, -.3), new V3(0, 0, -1), .1); else if (k < 1.8) { HANDS.set(HANDS.R, camera.position.clone().addScaledVector(f, .16).addScaledVector(u, -.07), u.clone(), f.clone().negate(), .25); if (k > 1.2 && !fp.kiss) { fp.kiss = 1; sfx.tone(1800, .05, 'sine', .04); fpTip('💋'); } } else if (k > 2.2) { fp.kiss = 0; fpEnd(true); } fpBar(k / 2.2); } },
    done: () => { judaica.mezuzah = true; judaicaCheck('📜 The mezuzah on the front door is blessed.'); } }); }
// ---------- 9) SHALOM PLAQUE: hammer the nail in, hang the plaque, level it ----------
function hangPlaque() {
  const P0 = plaque.position.clone(), nail = cyl(.004, .004, .06, mMetal, P0.x, P0.y + .36, P0.z + .05, scene, 6); nail.rotation.x = Math.PI / 2; let hits = 0, phase = 'nail', swing = 0, tilt = rand(.25, .4) * (Math.random() < .5 ? 1 : -1), steady = 0;
  const hammer = new THREE.Group(); box(.02, .02, .24, mWoodDark, 0, 0, .1, hammer); box(.09, .03, .03, mMetal, 0, 0, -.02, hammer); scene.add(hammer);
  fpStart({ title: '✡️ Hang the Shalom plaque', tip: '<b>Click</b> to swing the hammer and drive the nail in.', cam: { pos: new V3(P0.x, P0.y + .3, P0.z + .62), look: new V3(P0.x, P0.y + .25, P0.z) },
    update(dt, t) { const { f, u } = camBasis();
      if (phase === 'nail') { swing = Math.max(0, swing - dt * 5); const head = nail.position.clone().add(new V3(0, 0, .03 - hits * .008)); hammer.position.copy(head).add(new V3(.02, 0, .22 + swing * .12)); hammer.rotation.set(-swing * 1.3, 0, 0); hammer.lookAt(head.x, head.y + swing * .3, head.z - 1);
        HANDS.set(HANDS.R, hammer.localToWorld(new V3(0, 0, .17)), head.clone().sub(hammer.position).normalize(), new V3(0, -1, 0), .9); HANDS.set(HANDS.L, nail.position.clone().add(new V3(-.05, -.02, .04)), new V3(1, .3, -.4), new V3(0, 0, -1), .7);
        if (fp.pressed && swing < .2) { swing = 1; setTimeout(() => { hits++; nail.position.z = P0.z + .05 - hits * .012; sfx.tone(220, .08, 'square', .12); sfx.tone(1600, .05, 'triangle', .05); fpBar(hits / 8); if (hits >= 4) { phase = 'hang'; scene.remove(hammer); plaque.visible = true; plaque.rotation.z = tilt; plaque.position.set(P0.x, P0.y - .5, P0.z + .1); fpTip('Now <b>click</b> to hang the plaque on the nail.'); } }, 90); } }
      else if (phase === 'hang') { HANDS.set(HANDS.R, plaque.position.clone().add(new V3(.3, -.1, .03)), new V3(-1, .3, 0), new V3(0, 0, -1), .5); HANDS.set(HANDS.L, plaque.position.clone().add(new V3(-.3, -.1, .03)), new V3(1, .3, 0), new V3(0, 0, -1), .5); if (fp.pressed) { phase = 'level'; tween(.4, k => plaque.position.lerpVectors(new V3(P0.x, P0.y - .5, P0.z + .1), P0, k)); sfx.pop(300); fpTip('It\'s crooked! <b>Move the mouse</b> left/right to straighten it.'); } }
      else if (phase === 'level') { tilt += (fp.cur.x * -.8 - tilt) * Math.min(1, dt * 3) + Math.sin(t * 2) * .0005; plaque.rotation.z = tilt; HANDS.set(HANDS.R, plaque.localToWorld(new V3(.31, -.25, .03)), new V3(-.3, 1, 0), new V3(0, 0, -1), .4); restHand(HANDS.L, -.06); fpBar(.5 + .5 * (1 - Math.min(1, Math.abs(tilt) * 4)));
        if (Math.abs(tilt) < .025) { steady += dt; if (steady > .7) { phase = 'end'; plaque.rotation.z = 0; sfx.chime(); fpTip('Perfectly level. Shalom! ✡️'); setTimeout(() => fpEnd(true), 900); } } else steady = 0; }
    },
    cleanup: ok => { scene.remove(hammer); if (!ok) { scene.remove(nail); plaque.visible = false; plaque.position.copy(P0); plaque.rotation.z = 0; } },
    done: () => { sayAs('mom', 'Shalom! Perfect.', 2); judaica.plaque = true; judaicaCheck('✡️ The Shalom plaque is hung in the hallway.'); } });
}
// ---------- 10) PRIDE FLAG: carry it to the porch bracket and slot it in ----------
function fpHangFlag() {
  const target = new V3(-.6, 2.35, .14), fl = prideFlag; fl.visible = true; fl.scale.set(1, 1, 1); const home = fl.position.clone(), rot0 = fl.rotation.x; let done = false;
  fpStart({ title: '🏳️‍🌈 Hang the pride flag', tip: 'Drag the flag pole up into the <b>bracket</b> by the door.', cam: { pos: new V3(-.3, 1.85, 1.9), look: new V3(-.5, 2.1, .2) },
    update(dt) { const p = fpPlane(new V3(0, 0, 1), new V3(0, 0, .3)); if (!done && p) { fl.position.lerp(p.clone().add(new V3(0, 0, -.1)), Math.min(1, dt * 10)); fl.rotation.x = rot0;
        if (fl.position.distanceTo(target) < .12) { done = true; fl.position.copy(target); sfx.pop(500); sfx.fanfare(); poof(target.clone().add(new V3(0, -.3, .6)), 0xff6fa5, 20, .03, 1.2); fpBar(1); fpTip('Proud and loud! 🌈'); setTimeout(() => fpEnd(true), 1200); } }
      HANDS.set(HANDS.R, fl.localToWorld(new V3(0, 0, .9)), new V3(0, .3, -1), new V3(0, -1, 0), .9); HANDS.set(HANDS.L, fl.localToWorld(new V3(0, 0, .55)), new V3(0, .3, -1), new V3(0, -1, 0), .9); },
    cleanup: ok => { if (!ok) { fl.visible = false; fl.position.copy(home); } else fl.position.copy(target); },
    done: () => { state.flagHung = true; sayAs('mom', 'Everyone is welcome in this house.', 3); refreshHUD(); } });
}
