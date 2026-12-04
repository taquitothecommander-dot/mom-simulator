// ===================== life.js : ambience — mountains, forest, more houses, stocked store, Israeli folk music, birds, pets, people =====================

// ---------- outer ground + mountains on the horizon ----------
{ const g = new THREE.Mesh(new THREE.RingGeometry(300, 1400, 48, 1), M(0x6f9a52, { roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.set(60, -.06, 40); scene.add(g); }
const HAZE = new THREE.Color(0xc9dcec);
function mountain(x, z, r, h, snow) {
  const geo = new THREE.ConeGeometry(r, h, 11, 6); const pos = geo.attributes.position; const cols = [];
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const k = (y + h / 2) / h; if (k > .02 && k < .98) { pos.setX(i, pos.getX(i) * rand(.82, 1.18)); pos.setZ(i, pos.getZ(i) * rand(.82, 1.18)); pos.setY(i, y + rand(-.04, .04) * h); }
    const c = new THREE.Color(k < .35 ? 0x4f7a3e : k < .62 ? 0x6e6a5e : k < .8 ? 0x8a8478 : (snow ? 0xffffff : 0x9a9488)); c.lerp(HAZE, .35 + Math.min(.4, Math.hypot(x - 60, z - 40) / 2200)); cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, fog: false })); m.position.set(x, h / 2 - 2, z); m.rotation.y = rand(0, 6); scene.add(m); return m;
}
for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + rand(-.04, .04), R = rand(520, 640); const big = Math.random() < .45; mountain(60 + Math.cos(a) * R, 40 + Math.sin(a) * R, rand(90, 160), big ? rand(150, 230) : rand(80, 130), big); }
for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + rand(-.06, .06), R = rand(400, 470); mountain(60 + Math.cos(a) * R, 40 + Math.sin(a) * R, rand(60, 110), rand(40, 80), false); }

// ---------- forest (instanced: thousands of trees for 3 draw calls) ----------
const forestSpots = [];
function forestOK(x, z) {
  if (Math.hypot(x - 60, z - 40) > 395) return false;
  if (z > 10 && z < 29) return false;                                    // main street
  if (x > -230 && x < 345 && z > -52 && z < 92) return false;            // neighborhood rows
  if (x > 175 && x < 305 && z > 20 && z < 125) return false;             // campus
  if (z > -8 && z < 8 && x > 330) return false;                          // highway east
  return true;
}
for (let i = 0; i < 4200 && forestSpots.length < 1500; i++) { const x = rand(-330, 450), z = rand(-330, 410); if (forestOK(x, z)) forestSpots.push([x, z, rand(.7, 1.5), Math.random() < .55]); }
{ const d = new THREE.Object3D(); const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.22, .32, 3, 6), M(0x5e4632, { roughness: 1 }), forestSpots.length);
  const pines = forestSpots.filter(s => s[3]), leafy = forestSpots.filter(s => !s[3]);
  const pineM = new THREE.InstancedMesh(new THREE.ConeGeometry(1.9, 6.5, 7), M(0x2c5a2e, { roughness: 1, flatShading: true }), pines.length);
  const leafM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.3, 0), M(0x4f7d3a, { roughness: 1, flatShading: true }), leafy.length);
  const c = new THREE.Color(); forestSpots.forEach((s, i) => { d.position.set(s[0], 1.5 * s[2], s[1]); d.scale.setScalar(s[2]); d.rotation.set(0, rand(0, 6), 0); d.updateMatrix(); trunks.setMatrixAt(i, d.matrix); });
  pines.forEach((s, i) => { d.position.set(s[0], (3 + 3.2) * s[2], s[1]); d.scale.set(s[2], s[2] * rand(.85, 1.25), s[2]); d.updateMatrix(); pineM.setMatrixAt(i, d.matrix); c.setHSL(.3 + rand(-.03, .03), .45, .22 + rand(-.04, .05)); pineM.setColorAt(i, c); });
  leafy.forEach((s, i) => { d.position.set(s[0], 4.2 * s[2], s[1]); d.scale.set(s[2] * rand(.9, 1.2), s[2] * rand(.9, 1.3), s[2] * rand(.9, 1.2)); d.rotation.set(rand(0, 3), rand(0, 3), 0); d.updateMatrix(); leafM.setMatrixAt(i, d.matrix); c.setHSL(.25 + rand(-.05, .06), .45, .32 + rand(-.06, .06)); leafM.setColorAt(i, c); });
  for (const m of [trunks, pineM, leafM]) { m.castShadow = false; m.receiveShadow = false; scene.add(m); } }

// ---------- more houses (non-interactive, just for ambience) ----------
const suburbs = []; // { g, x, z }
const HOUSE_COLS = [0xe8dcc8, 0xd5dde6, 0xcfd8cf, 0xf2e2cf, 0xe6d3b3, 0xdfe6ea, 0xf0d9d0, 0xd8cfe0, 0xc9d6c0, 0xf4efe6, 0xbfd0dc, 0xe8c9a8];
const ROOF_COLS = [0x5c5c63, 0x6b4a3a, 0x4d5a6b, 0x7a4a3a, 0x3e3e44, 0x8a5a3a, 0x52624a];
const mWinLit = new THREE.MeshStandardMaterial({ color: 0x9fc4e0, emissive: 0xffd9a0, emissiveIntensity: .35, roughness: .2 }), mDoorH = [M(0x6b3a2a), M(0x2a4a6b), M(0x8a1f2b), M(0x2f4f3a), M(0xf4f1ea)];
const mFence = M(0xf6f3ec, { roughness: .8 }), mBushL = M(0x3f6a34, { roughness: 1, flatShading: true }), mGarage = M(0xe8e4dc, { roughness: .7 });
function gable(w, h, d, mat) { const s = new THREE.Shape(); s.moveTo(-w / 2 - .4, 0); s.lineTo(w / 2 + .4, 0); s.lineTo(0, h); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: d + .8, bevelEnabled: false }); geo.translate(0, 0, -(d + .8) / 2); return new THREE.Mesh(geo, mat); }
function suburbHouse(x, z, face) { // face: +1 front toward +z, -1 toward -z
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face > 0 ? 0 : Math.PI; scene.add(g);
  const two = Math.random() < .55, w = rand(9, 12), d = rand(8, 10), h = two ? 5.6 : 3.2; const wall = M(pick(HOUSE_COLS), { roughness: .95 }), roof = M(pick(ROOF_COLS), { roughness: .9, flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wall); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const rf = gable(d, rand(2.2, 3.2), w, roof); rf.rotation.y = Math.PI / 2; rf.position.y = h; rf.castShadow = true; g.add(rf);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, .08), pick(mDoorH)); door.position.set(rand(-1.5, 1.5), 1.1, d / 2 + .03); g.add(door);
  box(1.8, .12, .6, mTrim, door.position.x, 2.4, d / 2 + .3, g, false);
  for (const fl of two ? [1.6, 4.2] : [1.6]) for (const wx of [-w / 2 + 1.6, w / 2 - 1.6]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), mWinLit); wn.position.set(wx, fl, d / 2 + .02); g.add(wn); box(1.6, .1, .12, mTrim, wx, fl - .65, d / 2 + .05, g, false);
    for (const s of [-1, 1]) box(.38, 1.25, .05, roof, wx + s * .92, fl, d / 2 + .04, g, false); }
  if (Math.random() < .5) { box(3.6, 2.6, 5, wall, w / 2 + 1.8, 1.3, d / 2 - 2.5, g); const gd = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), mGarage); gd.position.set(w / 2 + 1.8, 1.1, d / 2 + .01); g.add(gd); }
  if (Math.random() < .6) box(.7, 2.2, .7, mBrick, rand(-w / 3, w / 3), h + 1.6, -d / 4, g);
  // front yard: fence, bushes, mailbox, little tree
  if (Math.random() < .6) for (let fx = -w / 2 - 1; fx <= w / 2 + 1; fx += .5) box(.08, .8, .06, mFence, fx, .4, d / 2 + 4.2, g, false);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(.4, .7), 0), mBushL); b.position.set(rand(-w / 2 + .5, w / 2 - .5), .35, d / 2 + .7); g.add(b); }
  cyl(.04, .04, 1.1, mWoodDark, w / 2 - .5, .55, d / 2 + 4.6, g, 6); box(.25, .25, .45, M(pick([0x2a3a5a, 0x8a1f2b, 0x222222]), { roughness: .5 }), w / 2 - .5, 1.15, d / 2 + 4.6, g);
  if (Math.random() < .5) { const t = new THREE.Group(); t.position.set(-w / 2 - 1.5, 0, d / 2 + 2); t.scale.setScalar(rand(.6, .9)); g.add(t); cyl(.18, .26, 3, M(0x6b5038), 0, 1.5, 0, t, 6); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 0), M(pick([0x46703a, 0x5a8a3a, 0x8a6a2a]), { flatShading: true })); cr.position.y = 3.8; t.add(cr); }
  // driveway car
  if (Math.random() < .35) { const c = makeCar(pick([0xd84a3b, 0x3b7dd8, 0xf2f2f2, 0x2a2a2e, 0x6a8a5a, 0x8a8a90])); c.g.position.set(w / 2 + 1.8, 0, d / 2 + 4); c.g.rotation.y = rand(-.05, .05); g.add(c.g); }
  const hw = (w / 2 + (w > 0 ? 4 : 0)), hd = d / 2; addCol(x - w / 2 - 4, x + w / 2 + 4, z - hd, z + hd, 0, 8);
  suburbs.push({ g, x, z, smoke: Math.random() < .35 ? new V3(x, h + 3, z) : null }); return g;
}
{ const busy = (x, z) => [[0, -8, 15], [26, -5, 13], [-30, -6, 13], [50, -8, 13], [-55, -8, 13], [120, -8, 13], [-130, -8, 13], [175, -8, 13], [-12, 40, 13], [16, 40, 13]].some(([bx, bz, r]) => Math.abs(x - bx) < r && Math.abs(z - bz) < 14);
  for (let x = -200; x <= 320; x += 23) { const xx = x + rand(-2, 2); if (!busy(xx, -8)) suburbHouse(xx, -9, 1); }
  for (let x = -200; x <= 320; x += 23) { const xx = x + rand(-2, 2); if (busy(xx, 40) || (xx > 46 && xx < 124) || (xx > -120 && xx < -76) || (xx > 176 && xx < 304) || (xx > -32 && xx < 48)) continue; suburbHouse(xx, 41, -1); }
  for (let x = -210; x <= 330; x += 25) { const xx = x + rand(-3, 3); if (Math.abs(xx - 4) < 14) continue; suburbHouse(xx, -36, 1); }
  for (let x = -210; x <= 330; x += 25) { const xx = x + rand(-3, 3); if ((xx > 170 && xx < 310)) continue; suburbHouse(xx, 74, -1); }
  // back streets for the new rows
  slab(-215, -27, 340, -21, .02, mAsphalt, 3); slab(-215, 60, 175, 66, .02, mAsphalt, 3); slab(305, 60, 340, 66, .02, mAsphalt, 3); }

// ---------- FreshMart: fully stocked ----------
{ const P0 = storeG; const d = new THREE.Object3D(), c = new THREE.Color();
  const canG = new THREE.CylinderGeometry(.5, .5, 1, 10), botG = new THREE.CylinderGeometry(.5, .5, 1, 8), boxG = new THREE.BoxGeometry(1, 1, 1);
  const N = 5200; const cans = new THREE.InstancedMesh(canG, M(0xffffff, { roughness: .35, metalness: .3 }), N), bottles = new THREE.InstancedMesh(botG, M(0xffffff, { roughness: .1, transparent: true, opacity: .92 }), N), boxes = new THREE.InstancedMesh(boxG, M(0xffffff, { roughness: .6 }), N);
  let nc = 0, nb = 0, nx = 0; const put = (im, n, x, y, z, sx, sy, sz, col) => { d.position.set(x, y, z); d.rotation.set(0, 0, 0); d.scale.set(sx, sy, sz); d.updateMatrix(); im.setMatrixAt(n, d.matrix); c.set(col); im.setColorAt(n, c); };
  const BR = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x3498db, 0x9b59b6, 0xe67e22, 0xecf0f1, 0x1abc9c, 0xd35400, 0xc0392b, 0x16a085, 0xf39c12, 0x2c3e50, 0xff6fa5];
  const DRINK = [0x8a1f1f, 0x2a6ad8, 0xf2c230, 0x2ecc71, 0xff8c00, 0xe8e8e8, 0x6a2a8a, 0x1a1a1a];
  // wall shelving along the west and east walls
  for (const [wx, s] of [[65.45, 1], [104.55, -1]]) { BB(wx - (s > 0 ? 0 : .7), 0, 40.5, wx + (s > 0 ? .7 : 0), 2.5, 55.5, M(0xdedad2, { roughness: .7 }), { col: true, parent: P0 });
    for (let lv = 0; lv < 5; lv++) { const y = .12 + lv * .47; BB(wx + s * .7 - .03, y - .02, 40.5, wx + s * .7 + .03, y + .01, 55.5, M(0xf2c94c, { roughness: .5 }), { cast: false, parent: P0 }); // yellow price strip
      let z = 40.6; while (z < 55.4) { const kind = (Math.floor(z / 2.5) + lv) % 3; if (kind === 0 && nc < N) { const r = rand(.07, .1), h = rand(.12, .2); put(cans, nc++, wx + s * .45, y + h / 2 + .02, z + r, r * 2, h, r * 2, pick(BR)); z += r * 2 + .015; }
        else if (kind === 1 && nb < N) { const r = rand(.05, .08), h = rand(.25, .38); put(bottles, nb++, wx + s * .45, y + h / 2 + .02, z + r, r * 2, h, r * 2, pick(DRINK)); z += r * 2 + .02; }
        else if (nx < N) { const w = rand(.12, .25), h = rand(.2, .4); put(boxes, nx++, wx + s * .42, y + h / 2 + .02, z + w / 2, rand(.15, .3), h, w, pick(BR)); z += w + .02; } else break; } } }
  // dairy / drinks coolers with glowing glass doors along the back-left
  for (let i = 0; i < 6; i++) { const x = 66.5 + i * 1.6; }
  { const cool = new THREE.Group(); cool.position.set(0, 0, 0); P0.add(cool); BB(66, 0, 54.2, 67.6, 2.4, 55.5, M(0xe8e8e8), { col: true, parent: cool });
    const glow = new THREE.MeshStandardMaterial({ color: 0xdff2ff, emissive: 0xbfe6ff, emissiveIntensity: .5, transparent: true, opacity: .35, roughness: .05 });
    for (let i = 0; i < 5; i++) { const zz = 42 + i * 2.6; const doorM = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.9), glow); doorM.position.set(65.45 + .73, 1.2, zz); doorM.rotation.y = Math.PI / 2; P0.add(doorM); } }
  // end-cap displays + soda pyramid + flower stand + bakery
  for (const sx of [70, 75, 80, 90, 95, 100]) for (const zz of [41.3, 54.7]) { BB(sx - .6, 0, zz - .35, sx + .6, 1.2, zz + .35, M(pick([0xd84a3b, 0x1f7a4a, 0x2a6ad8])), { col: true, parent: P0 });
    for (let k = 0; k < 10; k++) put(boxes, nx++, sx + rand(-.45, .45), 1.2 + .14, zz + rand(-.2, .2), .25, .28, .18, pick(BR)); }
  for (let lv = 0; lv < 6; lv++) for (let i = 0; i <= 5 - lv; i++) for (let j = 0; j <= 5 - lv; j++) put(cans, nc++, 85 - 1 + i * .4 + lv * .2, .1 + lv * .24, 47 - 1 + j * .4 + lv * .2, .34, .24, .34, lv % 2 ? 0xd84a3b : 0xf2f2f2);
  addCol(83.8, 86.2, 45.8, 48.2, 0, 1.6); signPlane('SALE! 2 FOR $5', 2.2, .5, '#d84a3b', '#ffffff', 'bold 44px Segoe UI', 85, 2.2, 47, 0, P0, .3);
  // bakery table with challah, baguettes, bagels
  BB(98, 0, 51, 103, .9, 53, M(0x8a6a4a), { col: true, parent: P0 }); signPlane('BAKERY 🥖', 2.6, .55, '#8a5a2a', '#fff8ee', 'bold 44px Segoe UI', 100.5, 2.4, 52, -Math.PI / 2, P0, .3);
  const bread = M(0xc98a4a, { roughness: .8 }), bagel = M(0xd9a060, { roughness: .8 });
  for (let i = 0; i < 14; i++) { const b = sph(.12, bread, rand(98.3, 102.7), .98, rand(51.2, 52.8), P0, 8, 6); b.scale.set(2.4, .9, 1); b.rotation.y = rand(0, 3); }
  for (let i = 0; i < 16; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.07, .035, 6, 12), bagel); t.position.set(rand(98.3, 102.7), .95, rand(51.2, 52.8)); t.rotation.x = Math.PI / 2; P0.add(t); }
  // flower stand at the entrance
  BB(78.5, 0, 35, 81, .7, 36.2, M(0x3a6a3a), { col: true, parent: P0 }); for (let i = 0; i < 30; i++) { cyl(.01, .01, .35, M(0x3a7a2a), rand(78.7, 80.8), .85, rand(35.1, 36.1), P0, 4); sph(.06, M(pick([0xff6fa5, 0xffd34d, 0xffffff, 0xb57cff, 0xff4a4a])), rand(78.7, 80.8), 1.05, rand(35.1, 36.1), P0, 6, 4); }
  // hanging aisle banners
  for (const [x, t, col] of [[72.5, 'FRESH', '#2ecc71'], [77.5, 'DEALS', '#d84a3b'], [92.5, 'KOSHER', '#2a6ad8'], [97.5, 'SNACKS', '#f39c12']]) signPlane(t, 1.8, .9, col, '#ffffff', 'bold 60px Segoe UI', x, 4.6, 48, Math.PI / 2, P0, .4);
  for (const im of [cans, bottles, boxes]) { im.count = im === cans ? nc : im === bottles ? nb : nx; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; P0.add(im); } }

// ---------- traditional Israeli folk music (procedural; plays very quietly inside the house) ----------
const music = { on: true, g: null, next: 0, step: 0, tune: 0, vol: 0 };
// D "freygish" (Ahava Rabbah) scale — the classic sound of Israeli/Jewish folk dance music
const FREY = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17];
const TUNES = [ // melody degrees per 8th note (-1 = hold/rest), chord per bar: 0 = D major, 1 = G minor, 2 = C minor
  { bpm: 128, mel: [0, 1, 2, 1, 0, -1, 2, 3, 4, 3, 2, 1, 2, -1, -1, -1, 4, 5, 4, 3, 2, 3, 4, -1, 3, 2, 1, 2, 0, -1, -1, -1, 4, 4, 5, 6, 7, 6, 5, 4, 5, 4, 3, 2, 3, -1, -1, -1, 7, 6, 5, 4, 5, 4, 3, 2, 1, 2, 3, 2, 0, -1, -1, -1], ch: [0, 0, 1, 0, 1, 0, 2, 0] },
  { bpm: 112, mel: [4, -1, 4, 5, 4, 3, 2, -1, 3, -1, 3, 4, 3, 2, 1, -1, 2, 3, 4, 2, 1, 2, 0, -1, 1, 2, 1, 0, 1, -1, -1, -1, 7, -1, 7, 6, 5, -1, 4, -1, 5, 6, 5, 4, 3, -1, -1, -1, 4, 5, 4, 3, 2, 3, 1, 2, 0, -1, 1, -1, 0, -1, -1, -1], ch: [0, 1, 0, 0, 2, 1, 0, 0] },
  { bpm: 140, mel: [0, 0, 2, 2, 4, 4, 5, 4, 3, 2, 3, 4, 2, -1, -1, -1, 0, 0, 2, 2, 4, 4, 5, 4, 3, 2, 1, 2, 0, -1, -1, -1, 4, 5, 6, 7, 7, 6, 5, 4, 5, 6, 5, 4, 3, -1, -1, -1, 4, 5, 6, 7, 6, 5, 4, 3, 2, 3, 2, 1, 0, -1, -1, -1], ch: [0, 1, 0, 0, 1, 2, 1, 0] },
];
const CHORDS = [[0, 4, 7], [5, 8, 12], [-2, 1, 5]]; const ROOT = 146.83; // D3
const fq = semi => ROOT * Math.pow(2, semi / 12);
function mNote(t, f, dur, type, vol, cut, vib) { const C = sfx.ctx; const o = C.createOscillator(), g = C.createGain(), lp = C.createBiquadFilter(); o.type = type; o.frequency.setValueAtTime(f, t); lp.type = 'lowpass'; lp.frequency.value = cut;
  if (vib) { const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 5.6; lg.gain.value = f * .012; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .1); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .025); g.gain.setTargetAtTime(vol * .7, t + .05, .1); g.gain.setTargetAtTime(0, t + dur * .9, .05); o.connect(lp); lp.connect(g); g.connect(music.g); o.start(t); o.stop(t + dur + .3); }
function mDrum(t, low) { const C = sfx.ctx; if (low) { const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + .15); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(music.g); o.start(t); o.stop(t + .25); }
  else { const s = C.createBufferSource(); s.buffer = sfx.noise; const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000; const g = C.createGain(); g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); s.connect(f); f.connect(g); g.connect(music.g); s.start(t, rand(0, 1.5), .08); } }
function musicTick() {
  if (!sfx.ctx || !music.g) return; const C = sfx.ctx; if (music.vol < .001) { music.next = C.currentTime + .1; return; }
  const T = TUNES[music.tune], e8 = 60 / T.bpm / 2;
  while (music.next < C.currentTime + .25) { const t = music.next, i = music.step % T.mel.length, bar = Math.floor(i / 8), beat = i % 8;
    const d = T.mel[i]; if (d >= 0) { let n = 1; while (T.mel[(i + n) % T.mel.length] === -1 && n < 4) n++; mNote(t, fq(12 + FREY[d]), e8 * n, 'square', .16, 1700, true); mNote(t, fq(12 + FREY[d]) * 2.003, e8 * n, 'triangle', .04, 2400, true); }
    const ch = CHORDS[T.ch[bar % T.ch.length]];
    if (beat % 4 === 0) mNote(t, fq(ch[0] - 12), e8 * 1.6, 'triangle', .22, 600);                                                       // oom (bass)
    if (beat % 4 === 2) for (const s of ch) { mNote(t, fq(s), e8 * 1.4, 'sawtooth', .045, 1100); mNote(t, fq(s) * 1.004, e8 * 1.4, 'sawtooth', .035, 1100); } // pah (accordion)
    if ([0, 3, 6].includes(beat)) mDrum(t, beat === 0); else if (beat === 4 || beat === 7) mDrum(t, false);                         // darbuka maqsum
    music.next += e8; music.step++; if (music.step % T.mel.length === 0 && Math.random() < .5) { music.tune = (music.tune + 1) % TUNES.length; music.step = 0; break; } }
}
setInterval(() => { try { musicTick(); } catch (e) { } }, 90);
function updateMusic(dt) {
  if (!sfx.ctx) return; if (!music.g) { music.g = sfx.ctx.createGain(); music.g.gain.value = 0; music.g.connect(sfx.master); music.next = sfx.ctx.currentTime + .2; }
  const f = active ? active.pos : null; const inHouse = f && f.x > -3.2 && f.x < 9.2 && f.z > -14.2 && f.z < .2 && !car.driver && mode !== 'title';
  const target = music.on && inHouse ? (mode === 'dialog' ? .035 : .06) : 0; music.vol += (target - music.vol) * Math.min(1, dt * 1.5); music.g.gain.value = music.vol;
}
addEventListener('keydown', e => { if (e.code === 'KeyN' && mode !== 'title') { music.on = !music.on; toast(music.on ? '🎶 Music ON (plays softly at home)' : '🎶 Music OFF', 1.6); } });

// ---------- birdsong + ambient sound outdoors ----------
let chirpT = 2;
function chirp() { const C = sfx.ctx, t = C.currentTime; const n = 2 + Math.floor(rand(0, 4)), base = rand(2600, 4200); for (let i = 0; i < n; i++) { const o = C.createOscillator(), g = C.createGain(); const st = t + i * rand(.07, .12); o.frequency.setValueAtTime(base * rand(.9, 1.1), st); o.frequency.exponentialRampToValueAtTime(base * rand(1.2, 1.5), st + .06); g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(.018, st + .01); g.gain.exponentialRampToValueAtTime(.0005, st + .08); o.connect(g); g.connect(sfx.master); o.start(st); o.stop(st + .1); } }

// ---------- birds (flocks circling the neighborhood) ----------
const birds = []; const mBird = M(0x2a2a30, { roughness: 1, side: THREE.DoubleSide });
for (let f = 0; f < 6; f++) { const cx = rand(-120, 260), cz = rand(-40, 90), r = rand(20, 45), h = rand(18, 30), sp = rand(.15, .3) * (Math.random() < .5 ? 1 : -1);
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); scene.add(g); const body = box(.12, .08, .3, mBird, 0, 0, 0, g, false); const wl = new THREE.Mesh(new THREE.PlaneGeometry(.45, .18), mBird), wr = wl.clone(); wl.position.x = -.22; wr.position.x = .22; wl.rotation.x = wr.rotation.x = -Math.PI / 2; g.add(wl, wr);
    birds.push({ g, wl, wr, cx, cz, r: r + rand(-4, 4), h: h + rand(-2, 2), sp, ph: i * .09 + rand(0, .05), flap: rand(8, 12) }); } }
// ---------- butterflies by the garden ----------
const flutter = []; for (let i = 0; i < 12; i++) { const g = new THREE.Group(); scene.add(g); const col = M(pick([0xff9f1c, 0xffffff, 0x7ad3ff, 0xffd34d, 0xff6fa5]), { side: THREE.DoubleSide, roughness: .8 });
  const wl = new THREE.Mesh(new THREE.CircleGeometry(.07, 8), col), wr = wl.clone(); wl.position.x = -.06; wr.position.x = .06; g.add(wl, wr); flutter.push({ g, wl, wr, cx: rand(-4, 10), cz: rand(4, 12), ph: rand(0, 6), sp: rand(.4, .9) }); }
// ---------- chimney smoke ----------
const smokeMat = new THREE.MeshBasicMaterial({ color: 0xdedede, transparent: true, opacity: .5, depthWrite: false }); let smokeT = 0;
// ---------- people: dog walkers, joggers, kids playing, a neighbor mowing ----------
function makeDog(col) { const g = new THREE.Group(); const m = M(col, { roughness: .9 }); box(.22, .2, .5, m, 0, .32, 0, g); const head = box(.18, .18, .2, m, 0, .45, .3, g); box(.08, .08, .1, M(0x222222), 0, .43, .42, head.parent); const tail = box(.04, .04, .22, m, 0, .45, -.32, g); tail.rotation.x = .7;
  const legs = []; for (const [x, z] of [[-.08, .18], [.08, .18], [-.08, -.18], [.08, -.18]]) legs.push(box(.06, .22, .06, m, x, .11, z, g)); for (const s of [-1, 1]) box(.05, .1, .08, m, s * .08, .56, .28, g); scene.add(g); return { g, tail, legs }; }
const walkers2 = [];
function sidewalkPath(n) { const goE = n.pos.x < n.home; return [{ x: goE ? n.home + rand(60, 140) : n.home - rand(60, 140), z: n.lane }, { x: n.home, z: n.lane, wait: rand(1, 5) }]; }
for (let i = 0; i < 5; i++) { const lane = i % 2 ? 14.2 : 25.2, x = rand(-150, 300); const n = makeNPC(i + 3, scene, x, lane, Math.PI / 2, sidewalkPath, .9); n.home = x; n.lane = lane; n.dog = makeDog(pick([0x8a5a2a, 0xf2e2c2, 0x222222, 0xc9a060, 0xffffff])); walkers2.push(n); }
for (let i = 0; i < 3; i++) { const lane = 25.2, x = rand(-150, 300); const n = makeNPC(i + 1, scene, x, lane, Math.PI / 2, sidewalkPath, 2.6); n.home = x; n.lane = lane; walkers2.push(n); } // joggers
// kids playing catch on a front lawn
const kids = []; for (const [x, z] of [[-40, 8], [-34, 8]]) { const k = makeNPC(kids.length + 5, scene, x, z, kids.length ? -Math.PI / 2 : Math.PI / 2, null); k.ch.root.scale.setScalar(.6); kids.push(k); }
const ball = sph(.1, M(0xff4a4a, { roughness: .5 }), -37, 1, 8, scene, 10, 8); let ballT = 0;
// a neighbor mowing the lawn
const mower = makeNPC(7, scene, 24, 4, 0, null); const mowerM = new THREE.Group(); scene.add(mowerM); box(.6, .3, .8, M(0xd84a3b), 0, .25, 0, mowerM); cyl(.02, .02, .9, mBlack, 0, .6, -.5, mowerM, 6).rotation.x = .7;
// extra traffic
for (let i = 0; i < 6; i++) { const east = i % 2 === 1; const c = makeCar(pick([0xd84a3b, 0x3b7dd8, 0xf2f2f2, 0x2a2a2e, 0x6a8a5a, 0xf2c230, 0x8a8a90, 0x1f7a4a])); c.g.position.set(rand(-180, 300), 0, east ? 21.5 : 17.5); c.g.rotation.y = east ? Math.PI / 2 : -Math.PI / 2; scene.add(c.g); traffic.push({ ...c, east, speed: rand(8, 14), v: 0 }); }

let lifeFrame = 0;
function updateLife(dt, t) {
  lifeFrame++; updateMusic(dt); updateCarAudio(dt);
  const focus = car.driver ? car.pos : active.pos;
  if (lifeFrame % 20 === 0) for (const s of suburbs) s.g.visible = Math.abs(s.x - focus.x) < 190 && Math.abs(s.z - focus.z) < 150;
  for (const b of birds) { const a = t * b.sp + b.ph; b.g.position.set(b.cx + Math.cos(a) * b.r, b.h + Math.sin(t * .7 + b.ph * 10) * 1.2, b.cz + Math.sin(a) * b.r); b.g.rotation.y = -a + (b.sp > 0 ? 0 : Math.PI); const fl = Math.sin(t * b.flap + b.ph * 30) * .7; b.wl.rotation.y = fl; b.wr.rotation.y = -fl; }
  for (const f of flutter) { const a = t * f.sp + f.ph; f.g.position.set(f.cx + Math.cos(a) * 1.5 + Math.sin(a * 2.3) * .5, .7 + Math.sin(a * 3.1) * .35, f.cz + Math.sin(a * 1.3) * 1.5); f.g.rotation.y = a * 2; const fl = Math.sin(t * 22 + f.ph) * 1.1; f.wl.rotation.y = fl; f.wr.rotation.y = -fl; }
  for (const n of walkers2) if (n.dog) { const dgo = n.dog; const off = new V3(Math.sin(n.facing), 0, Math.cos(n.facing)); const tgt = n.pos.clone().addScaledVector(off, 1.1).add(new V3(.5, 0, 0)); dgo.g.position.lerp(tgt, Math.min(1, dt * 4)); dgo.g.rotation.y = n.facing; dgo.tail.rotation.y = Math.sin(t * 14) * .6; const mv = n.waitT > 0 ? 0 : 1; dgo.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 12 + (i % 2) * Math.PI) * .6 * mv); }
  // kids toss the ball back and forth
  ballT += dt; const k = (ballT % 1.6) / 1.6, dir = Math.floor(ballT / 1.6) % 2; const xA = -39.6, xB = -34.4; ball.position.set(dir ? xB + (xA - xB) * k : xA + (xB - xA) * k, .9 + Math.sin(k * Math.PI) * 2.2, 8);
  kids.forEach((kd, i) => { const catching = (i === 0) === !!dir ? 0 : 1; kd.ch.arms.r.sh.rotation.x = -1.2 - catching * .9 * Math.sin(k * Math.PI); kd.ch.arms.l.sh.rotation.x = -1.2; kd.ch.hips.position.y = .92 + Math.abs(Math.sin(t * 5 + i)) * .05; });
  // the mower walks stripes across the neighbor's lawn
  { const L = 18, p = (t * 1.1) % (L * 2), row = Math.floor(t * 1.1 / L) % 6; const x = 20 + (p < L ? p : 2 * L - p) * .5, z = 2 + row * .9; mower.pos.set(x, 0, z); mower.facing = p < L ? Math.PI / 2 : -Math.PI / 2; mower.walkT += dt * 5; animWalk(mower.ch, mower.walkT, .7); mower.ch.arms.l.sh.rotation.x = mower.ch.arms.r.sh.rotation.x = -.9; mower.ch.root.position.copy(mower.pos); mower.ch.root.rotation.y = mower.facing; mowerM.position.set(x + Math.sin(mower.facing) * .8, 0, z); mowerM.rotation.y = mower.facing + Math.PI; }
  // chimney smoke puffs from a few houses
  smokeT -= dt; if (smokeT <= 0) { smokeT = .5; for (const s of suburbs) if (s.smoke && s.g.visible && Math.random() < .4) { const m = new THREE.Mesh(new THREE.SphereGeometry(.4, 6, 5), smokeMat.clone()); m.position.copy(s.smoke); m.scale.setScalar(.6); particle(m, new V3(rand(.2, .5), rand(.6, 1), rand(-.2, .2)), 3.5, { grow: .3 }); } }
  // birdsong while outdoors
  if (sfx.ctx && mode !== 'title') { const inside = (focus.x > -3.2 && focus.x < 9.2 && focus.z > -14.2 && focus.z < .2) || (storeG.visible && focus.x > STORE.x1 && focus.x < STORE.x2 && focus.z > STORE.z1 && focus.z < STORE.z2); chirpT -= dt; if (chirpT <= 0) { chirpT = rand(1.5, 5); if (!inside) chirp(); } }
}

// ---------- realistic car audio: engine with RPM + gears, tire/road noise, passing traffic with doppler, door slams ----------
const carAudio = { ok: false, rpm: 800, gear: 1, shiftT: 0, cine: null };
function initCarAudio() {
  const C = sfx.ctx; if (!C || carAudio.ok) return; carAudio.ok = true;
  if (sfx.engG) { sfx.engG.gain.value = 0; try { sfx.engG.disconnect(); } catch (e) { } } // retire the old single-tone engine drone
  const out = C.createGain(); out.gain.value = 0; out.connect(sfx.master); carAudio.out = out;
  // engine: firing pulses (sawtooth + square sub-harmonic) through a resonant low-pass that opens with throttle
  const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2.5; lp.frequency.value = 400; lp.connect(out); carAudio.lp = lp;
  const mk = (type, g) => { const o = C.createOscillator(); o.type = type; const gg = C.createGain(); gg.gain.value = g; o.connect(gg); gg.connect(lp); o.start(); return o; };
  carAudio.o1 = mk('sawtooth', .5); carAudio.o2 = mk('square', .28); carAudio.o3 = mk('sawtooth', .18);
  // rumble: amplitude wobble at the firing rate gives the "brrrm" texture
  const am = C.createGain(); am.gain.value = 1; lp.disconnect(); lp.connect(am); am.connect(out); const lfo = C.createOscillator(); lfo.type = 'sine'; const lg = C.createGain(); lg.gain.value = .35; lfo.connect(lg); lg.connect(am.gain); lfo.start(); carAudio.lfo = lfo;
  // intake/exhaust hiss + tire roar on the road
  const mkNoise = (type, f, q) => { const s = C.createBufferSource(); s.buffer = sfx.noise; s.loop = true; const fl = C.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = C.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(sfx.master); s.start(); return { g, fl }; };
  carAudio.tire = mkNoise('bandpass', 420, .7); carAudio.hiss = mkNoise('bandpass', 1400, 1.2);
  // passing traffic voice (one shared voice for the nearest car, with doppler)
  const to = C.createOscillator(); to.type = 'sawtooth'; const tl = C.createBiquadFilter(); tl.type = 'lowpass'; tl.frequency.value = 520; const tg = C.createGain(); tg.gain.value = 0; to.connect(tl); tl.connect(tg); tg.connect(sfx.master); to.start(); carAudio.tOsc = to; carAudio.tG = tg;
  carAudio.whoosh = mkNoise('bandpass', 700, .6);
}
function updateCarAudio(dt) {
  if (!sfx.ctx) return; initCarAudio(); const C = sfx.ctx, t = C.currentTime;
  const cine = carAudio.cine; const driving = !!car.driver || !!cine; const speed = cine ? cine.speed : Math.abs(car.speed);
  const throttle = cine ? (cine.throttle ?? .4) : (mode === 'drive' && (keys.KeyW || keys.ArrowUp || keys.KeyS || keys.ArrowDown) ? 1 : 0);
  // simple 5-speed gearbox
  const GEARS = [0, 4.2, 8.5, 13, 18, 30]; let g = carAudio.gear; if (speed > GEARS[g] && g < 5) { g++; carAudio.shiftT = .25; } else if (g > 1 && speed < GEARS[g - 1] * .75) g--; carAudio.gear = g;
  const lo = GEARS[g - 1] || 0, hi = GEARS[g]; const frac = clamp((speed - lo * .6) / (hi - lo * .6), 0, 1);
  let rpm = driving ? 800 + frac * 4200 + throttle * 600 : 0; if (carAudio.shiftT > 0) { carAudio.shiftT -= dt; rpm *= .78; }
  carAudio.rpm += (rpm - carAudio.rpm) * Math.min(1, dt * 6); const f = Math.max(20, carAudio.rpm / 60 * 2); // 4-cylinder: 2 firings per revolution
  carAudio.o1.frequency.setTargetAtTime(f, t, .03); carAudio.o2.frequency.setTargetAtTime(f / 2, t, .03); carAudio.o3.frequency.setTargetAtTime(f * 1.5, t, .03); carAudio.lfo.frequency.setTargetAtTime(f / 2, t, .03);
  carAudio.lp.frequency.setTargetAtTime(180 + carAudio.rpm * .12 + throttle * 450, t, .05);
  const vol = driving ? (cine ? .05 : .1) * (.55 + throttle * .45) : 0; carAudio.out.gain.setTargetAtTime(vol, t, .12);
  carAudio.tire.g.gain.setTargetAtTime(driving ? Math.min(.09, speed * .004) * (cine ? .7 : 1) : 0, t, .2); carAudio.tire.fl.frequency.setTargetAtTime(300 + speed * 18, t, .2);
  carAudio.hiss.g.gain.setTargetAtTime(driving ? throttle * .012 + speed * .0006 : 0, t, .1);
  // nearest traffic car: engine + whoosh with doppler pitch
  const L = cine ? cine.listener : (car.driver ? car.pos : active.pos); let best = null, bd = 1e9; const list = cine ? cine.cars : traffic;
  for (const c of list) { const d = c.g.position.distanceTo(L); if (d < bd) { bd = d; best = c; } }
  if (best && bd < 45) { const dir = (best.east === undefined ? 1 : best.east ? 1 : -1); const vel = new V3(dir * (best.v || best.speed || 10), 0, 0); const toL = L.clone().sub(best.g.position).normalize(); const approach = vel.dot(toL); const dop = 343 / (343 - approach * 2.2);
    const k = Math.pow(clamp(1 - bd / 45, 0, 1), 2); carAudio.tOsc.frequency.setTargetAtTime(55 * dop * (1 + (best.v || best.speed || 10) * .02), t, .05); carAudio.tG.gain.setTargetAtTime(k * .05, t, .08); carAudio.whoosh.g.gain.setTargetAtTime(k * .06, t, .08); carAudio.whoosh.fl.frequency.setTargetAtTime(600 * dop, t, .05); }
  else { carAudio.tG.gain.setTargetAtTime(0, t, .2); carAudio.whoosh.g.gain.setTargetAtTime(0, t, .2); }
}
// door slam + engine start when getting in, slam when getting out
const _enterCar = enterCar, _exitCar = exitCar;
enterCar = function (a) { _enterCar(a); sfx.door(false); setTimeout(() => { if (!sfx.ctx) return; sfx.tone(160, .5, 'sawtooth', .05, 90); carAudio.rpm = 2400; }, 380); };
exitCar = function () { _exitCar(); sfx.door(false); };
function honk() { if (!sfx.ctx) return; sfx.tone(392, .35, 'square', .035); sfx.tone(494, .35, 'square', .03); }

// ---------- Voice settings (optional ElevenLabs key, stored only in this browser) ----------
{ const b = document.createElement('button'); b.textContent = '🔊 Voice settings'; b.style.cssText = 'margin-top:12px;padding:8px 18px;border-radius:12px;border:2px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);color:#fff;font:600 15px Segoe UI;cursor:pointer';
  b.onclick = () => { const cur = elKey(); const k = prompt('Optional: paste your ElevenLabs API key for ultra-realistic, expressive voices.\nIt is saved only in this browser and only sent to api.elevenlabs.io.\nLeave empty to use the built-in voices.', cur ? cur : ''); if (k === null) return; try { if (k.trim()) localStorage.setItem('momsim_el_key', k.trim()); else localStorage.removeItem('momsim_el_key'); } catch (e) { } elFailed = false; b.textContent = elKey() ? '🔊 Voices: ElevenLabs ✓' : '🔊 Voice settings'; };
  if (elKey()) b.textContent = '🔊 Voices: ElevenLabs ✓'; const play = $('play'); play.parentNode.insertBefore(b, play.nextSibling); }
