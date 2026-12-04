// ===================== world.js : neighborhood, house (2 floors), store, clinic, campus =====================
const F2 = 3.15; // upstairs floor height

// ---------- ground & roads ----------
T.grass.repeat.set(200, 120);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(800, 480), M(0xffffff, { map: T.grass, roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.set(60, 0, 40); g.receiveShadow = true; scene.add(g); }
slab(-10.2, 0, -2.9, 13, .02, mConc, 2.5);        // driveway
slab(-2.9, 0, 10.6, 5, .015, mConc, 1.5);          // porch
slab(0.6, 5, 2.4, 13, .015, mConc, 1.5);           // walkway
slab(-210, 13, 330, 15, .03, mConc, 1.5);          // sidewalk
slab(-210, 15, 330, 24, .02, mAsphalt, 3);         // street
for (let x = -205; x < 325; x += 6) slab(x, 19.4, x + 3, 19.6, .025, M(0xf2c94c));
BB(-210, 0, 14.95, 330, .12, 15.1, mConc, { cast: false });

// ---------- HOUSE : ground floor ----------
const mLiving = M(0xf1e6d2, { roughness: .9 }), mKitchen = M(0xf4efdf, { roughness: .9 }), mMatt = M(0x4a5466, { roughness: .95 });
const mLounge = M(0xece3d3, { roughness: .9 }), mHall = M(0xf1ebe0, { roughness: .9 }), mLeah = M(0xd9cde6, { roughness: .9 }), mTori = M(0xd4e8d0, { roughness: .9 }), mMomRoom = M(0xf2dfd2, { roughness: .9 });
wall(-3.1, 0, 0.9, 0, 0, 3, mStucco, mLiving); wall(2.1, 0, 9.1, 0, 0, 3, mStucco, mLiving); wall(0.9, 0, 2.1, 0, 2.25, 3, mStucco, mLiving);
wall(-3.1, -14, 3, -14, 0, 3, mKitchen, mStucco); wall(3, -14, 9.1, -14, 0, 3, mMatt, mStucco);
wall(-3, -6, -3, 0, 0, 3, mLiving, mStucco); wall(-3, -14, -3, -6, 0, 3, mKitchen, mStucco);
wall(9, -6, 9, 0, 0, 3, mStucco, mLiving); wall(9, -14, 9, -6, 0, 3, mStucco, mMatt);
wall(-3, -6, -1.2, -6, 0, 3, mLiving, mKitchen); wall(1.2, -6, 3, -6, 0, 3, mLiving, mKitchen); wall(3, -6, 5, -6, 0, 3, mLiving, mMatt); wall(6.2, -6, 9, -6, 0, 3, mLiving, mMatt);
wall(-1.2, -6, 1.2, -6, 2.4, 3, mLiving, mKitchen); wall(5, -6, 6.2, -6, 2.25, 3, mLiving, mMatt);
wall(3, -14, 3, -6, 0, 3, mMatt, mKitchen);
const mFloorWood = M(0xffffff, { map: T.wood, roughness: .55 }), mFloorTile = M(0xffffff, { map: T.tile, roughness: .4 }), mLaminate = M(0xffffff, { map: T.laminate, roughness: .5 });
slab(-3, -6, 9, 0, .01, mFloorWood, 3); slab(-3, -14, 3, -6, .01, mFloorTile, 1.2); slab(3, -14, 9, -6, .01, mLaminate, 2.4);
const RUG = { x1: 4.4, x2: 7.4, z1: -11.2, z2: -8.2 };
slab(RUG.x1, RUG.z1, RUG.x2, RUG.z2, .014, M(0xffffff, { map: T.carpet, roughness: 1 }), 1.6);

// ---------- HOUSE : second floor (hollow, walkable) ----------
function floorSlab(x1, z1, x2, z2) { const w = x2 - x1, d = z2 - z1, h = .15; const geo = new THREE.BoxGeometry(w, h, d); uvBox(geo, w, h, d, 3); const m = new THREE.Mesh(geo, [mCeil, mCeil, mFloorWood, mCeil, mCeil, mCeil]); m.position.set((x1 + x2) / 2, 3.075, (z1 + z2) / 2); m.castShadow = true; m.receiveShadow = true; scene.add(m); blockers.push(m); }
floorSlab(-3.1, -14.1, 9.1, -5.2); floorSlab(-1.8, -5.2, 9.1, -1.0); floorSlab(-3.1, -1.0, 9.1, 0.1);
BB(-3.25, 2.92, 0.05, 9.25, 3.12, .25, mTrim); BB(-3.25, 2.92, -14.25, 9.25, 3.12, -14.05, mTrim); BB(-3.25, 2.92, -14.25, -3.05, 3.12, .25, mTrim); BB(9.05, 2.92, -14.25, 9.25, 3.12, .25, mTrim);
// upstairs exterior walls
wall(-3.1, 0, 3, 0, F2, 6, mStucco, mLounge); wall(3, 0, 3.5, 0, F2, 6, mStucco, mLeah); wall(4.4, 0, 9.1, 0, F2, 6, mStucco, mLeah); wall(3.5, 0, 4.4, 0, F2 + 2.2, 6, mStucco, mLeah);
wall(-3.1, -14, 3, -14, F2, 6, mTori, mStucco); wall(3, -14, 9.1, -14, F2, 6, mMomRoom, mStucco);
wall(-3, -7, -3, 0, F2, 6, mLounge, mStucco); wall(-3, -14, -3, -7, F2, 6, mTori, mStucco);
wall(9, -5, 9, 0, F2, 6, mStucco, mLeah); wall(9, -7, 9, -5, F2, 6, mStucco, mHall); wall(9, -14, 9, -7, F2, 6, mStucco, mMomRoom);
// upstairs interior walls
wall(3, -5, 5, -5, F2, 6, mLeah, mHall); wall(6.2, -5, 9, -5, F2, 6, mLeah, mHall); wall(5, -5, 6.2, -5, F2 + 2.2, 6, mLeah, mHall);
wall(3, -5, 3, 0, F2, 6, mLeah, mLounge);
wall(-3, -7, 0, -7, F2, 6, mHall, mTori); wall(1.2, -7, 3, -7, F2, 6, mHall, mTori); wall(3, -7, 5, -7, F2, 6, mHall, mMomRoom); wall(6.2, -7, 9, -7, F2, 6, mHall, mMomRoom);
wall(0, -7, 1.2, -7, F2 + 2.2, 6, mHall, mTori); wall(5, -7, 6.2, -7, F2 + 2.2, 6, mHall, mMomRoom);
wall(3, -14, 3, -7, F2, 6, mMomRoom, mTori);
// ---------- interior doors (swing open automatically when someone walks up) ----------
function roomDoor(x, y, z, w, col, sign = 1, sign2 = '') { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); box(w, 2.15, .05, M(col, { roughness: .6 }), sign * w / 2, 1.075, 0, g); for (let k = 0; k < 2; k++) box(w * .7, .7, .012, M(col, { roughness: .5 }), sign * w / 2, .55 + k * 1.0, .03, g, false); sph(.04, mMetal, sign * (w - .12), 1.05, .05, g); sph(.04, mMetal, sign * (w - .12), 1.05, -.05, g);
  if (sign2) plane(.42, .3, M(0xffffff, { map: ctex(256, 180, (c, W, H) => { c.fillStyle = '#fff8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d4a0b8'; c.lineWidth = 10; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#7a3a5a'; c.font = 'bold 46px Georgia'; c.textAlign = 'center'; c.fillText(sign2, W / 2, H / 2 + 16); }) }), sign * w / 2, 1.6, .035, 0, 0, g);
  return g; }
const leahDoor = roomDoor(5, F2, -5, 1.2, 0xe8dcf0, 1), toriDoor = roomDoor(0, F2, -7, 1.2, 0xdcefd8, 1), momDoor = roomDoor(5, F2, -7, 1.2, 0xf4e6dc, 1, 'MOM'), balconyDoor = roomDoor(3.5, F2, 0, .9, 0xf4f1ea, 1);
const kitchenDoorL = roomDoor(-1.2, 0, -6, 1.2, 0xf0ead8, 1), kitchenDoorR = roomDoor(1.2, 0, -6, 1.2, 0xf0ead8, -1);
BB(3.4, F2, -.13, 3.5, F2 + 2.3, .13, mTrim, { cast: false }); BB(4.4, F2, -.13, 4.5, F2 + 2.3, .13, mTrim, { cast: false }); BB(3.4, F2 + 2.2, -.13, 4.5, F2 + 2.3, .13, mTrim, { cast: false });
BB(-3.35, 6.0, -14.35, 9.35, 6.18, 0.35, mTrim, { block: true });
// interior staircase (living room, along left wall) : z -1.0 (bottom) -> z -5.2 (top)
const IST = { x1: -2.9, x2: -1.8, z0: -1.0, z1: -5.2, n: 18 }; IST.dz = (IST.z0 - IST.z1) / IST.n; IST.rise = F2 / IST.n;
for (let i = 0; i < IST.n; i++) { const z2 = IST.z0 - i * IST.dz, z1 = z2 - IST.dz, top = (i + 1) * IST.rise; BB(IST.x1, 0, z1, IST.x2, top - .03, z2, mLiving, { uv: 2 }); BB(IST.x1, top - .04, z1 - .02, IST.x2 + .03, top, z2, mWoodDark, { cast: false }); }
addCol(-1.86, -1.74, IST.z1, IST.z0, 0, 4.3); addCol(-2.9, -1.8, -1.06, -0.94, F2, 4.3);
// stair railings
function railing(p1, p2, h, step = .13, deco = false, parent = P) {
  bar(new V3(p1.x, p1.y + h, p1.z), new V3(p2.x, p2.y + h, p2.z), .05, mWhite, parent); bar(new V3(p1.x, p1.y + .08, p1.z), new V3(p2.x, p2.y + .08, p2.z), .035, mWhite, parent);
  const len = Math.hypot(p2.x - p1.x, p2.z - p1.z); const n = Math.max(2, Math.round(len / step));
  for (let i = 0; i <= n; i++) { const t = i / n; const b = cyl(.012, .012, h, mWhite, p1.x + (p2.x - p1.x) * t, p1.y + (p2.y - p1.y) * t + h / 2, p1.z + (p2.z - p1.z) * t, parent, 6); b.castShadow = false; }
  if (deco) { const n2 = Math.floor(len / 1.1); for (let i = 1; i < n2; i++) { const t = i / n2; const r = new THREE.Mesh(new THREE.TorusGeometry(.13, .014, 6, 20), mWhite); r.position.set(p1.x + (p2.x - p1.x) * t, p1.y + (p2.y - p1.y) * t + h * .55, p1.z + (p2.z - p1.z) * t); r.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z) + Math.PI / 2; parent.add(r); } }
  cyl(.03, .03, h + .05, mWhite, p1.x, p1.y + h / 2, p1.z, parent, 8); cyl(.03, .03, h + .05, mWhite, p2.x, p2.y + h / 2, p2.z, parent, 8);
}
railing(new V3(-1.8, 0, IST.z0), new V3(-1.8, F2, IST.z1), .9, .2);
railing(new V3(-1.8, F2, -1.0), new V3(-1.8, F2, IST.z1), .95);
railing(new V3(-2.9, F2, -1.0), new V3(-1.8, F2, -1.0), .95);

// ---------- roof, dormers, garage, exterior details ----------
{ const tex = shingleTex(); tex.repeat.set(36, 5); const m = frustum(12.8, 14.8, .72, 3.0, [M(0xffffff, { map: tex, roughness: .85, flatShading: true }), mShingleTop, mShingleTop]); m.position.set(3, 6.18 + 1.5, -7); scene.add(m); blockers.push(m); }
function dormer(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 7.45, z); g.rotation.y = ry; scene.add(g); const tex = shingleTex(); tex.repeat.set(2, 2); const ms = M(0xffffff, { map: tex, roughness: .85 });
  box(1.7, 1.5, 2.0, ms, 0, 0, -1.0, g); const roof = box(1.95, .16, 2.2, ms, 0, .82, -1.0, g); roof.rotation.x = -.12; windowAt(0, -.05, 0.005, 1.15, .95, '+z', false, { mullions: 2, parent: g }); box(1.35, 1.15, .05, mTrim, 0, -.05, -.02, g); }
dormer(-0.2, -0.05, 0); dormer(5.8, -0.05, 0); dormer(-2.55, -5.2, -Math.PI / 2);
cyl(.09, .09, .8, M(0x8c3b2c), 5.2, 9.4, -2.4); cyl(.09, .09, .65, M(0x8c3b2c), 5.7, 9.35, -2.6);
BB(-10, 0, -7, -3.1, 2.8, 0, mStucco, { col: true, block: true, uv: 2 });
{ const tex = ctex(512, 256, (g, w, h) => { g.fillStyle = '#f6f6f3'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = c * w / 4 + 8, y = r * h / 4 + 8, pw = w / 4 - 16, ph = h / 4 - 16; if (r === 0) { g.fillStyle = '#2b3440'; g.fillRect(x + 6, y + 8, pw - 12, ph - 16); g.strokeStyle = '#d9d9d4'; g.lineWidth = 3; g.strokeRect(x + 6, y + 8, pw - 12, ph - 16); } else { g.fillStyle = '#ececea'; g.fillRect(x, y, pw, ph); g.strokeStyle = '#cfcfca'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, pw - 8, ph - 8); } } g.fillStyle = 'rgba(0,0,0,.12)'; for (let r = 1; r < 4; r++) g.fillRect(0, r * h / 4 - 2, w, 3); });
  BB(-9.15, 0, -0.02, -3.95, 2.5, 0.06, mTrim, { cast: false }); plane(5.0, 2.35, M(0xffffff, { map: tex, roughness: .55 }), -6.55, 1.175, 0.065); }
{ const tex = shingleTex(); tex.repeat.set(20, 3); const m = frustum(7.3, 7.9, .5, 1.35, [M(0xffffff, { map: tex, roughness: .85, flatShading: true }), mShingleTop, mShingleTop]); m.position.set(-6.7, 2.8 + .675, -3.35); scene.add(m); blockers.push(m); }
BB(-10.2, 2.72, -7.2, -3.1, 2.84, 0.25, mTrim);
lantern(-9.5, 1.9, 0.06); lantern(-3.6, 1.9, 0.06); lantern(2.45, 1.95, 0.1); lantern(3.0, 4.6, 0.06);
const frontDoor = new THREE.Group(); frontDoor.position.set(0.9, 0, 0); scene.add(frontDoor);
box(1.2, 2.25, .06, M(0x6b5b4c, { roughness: .6 }), .6, 1.125, 0, frontDoor); sph(.04, mMetal, 1.05, 1.05, .06, frontDoor); sph(.04, mMetal, 1.05, 1.05, -.06, frontDoor);
BB(0.8, 0, -0.13, 0.9, 2.3, 0.13, mTrim, { cast: false }); BB(2.1, 0, -0.13, 2.2, 2.3, 0.13, mTrim, { cast: false }); BB(0.8, 2.25, -0.13, 2.2, 2.35, 0.13, mTrim, { cast: false });
plane(.3, .4, M(0xffffff, { map: texWithText(64, 96, '#efe6d6', [{ text: '3', font: 'bold 70px Georgia', color: '#3a3a3a', y: 52 }]) }), 2.45, 1.45, 0.105);
// windows (outside + inside)
const W2 = (x, y, z, w, h, nOut, nIn, zi, o = {}) => { windowAt(x, y, z, w, h, nOut, false, o); if (nIn) windowAt(nIn[0], y, nIn[1], w, h, nIn[2], true, o); };
W2(-1.6, 1.55, 0.1, 1.7, 1.3, '+z', [-1.6, -0.1, '-z'], 0, { mullions: 2 }); W2(5.6, 1.55, 0.1, 2.2, 1.3, '+z', [5.6, -0.1, '-z'], 0, { mullions: 3 });
W2(0, 1.7, -14.1, 1.1, .9, '-z', [0, -13.9, '+z'], 0, { mullions: 2 }); W2(-3.1, 1.6, -10.5, 1.4, 1.1, '-x', null, 0, { mullions: 2 }); windowAt(-2.9, 1.6, -10.5, 1.4, 1.1, '+x', true, { mullions: 2 });
windowAt(9.1, 1.6, -10.5, 1.4, 1.1, '+x', false, { mullions: 2 }); windowAt(9.1, 1.6, -3, 1.4, 1.1, '+x', false, { mullions: 2 });
windowAt(6.6, 4.35, 0.1, 3.6, 1.9, '+z', false, { mullions: 3 }); windowAt(6.6, 4.35, -0.1, 3.6, 1.9, '-z', true, { mullions: 3 });
windowAt(0.4, 4.5, 0.1, 1.6, 1.3, '+z', false, { mullions: 2 }); windowAt(0.4, 4.5, -0.1, 1.6, 1.3, '-z', true, { mullions: 2 });
for (const z of [-4, -10]) { windowAt(-3.1, 4.5, z, 1.3, 1.2, '-x', false, { mullions: 2 }); windowAt(-2.9, 4.5, z, 1.3, 1.2, '+x', true, { mullions: 2 }); windowAt(9.1, 4.5, z, 1.3, 1.2, '+x', false, { mullions: 2 }); windowAt(8.9, 4.5, z, 1.3, 1.2, '-x', true, { mullions: 2 }); }
// balcony + exterior staircase
BB(3, 2.85, 0.0, 10.4, 3.05, 1.6, mStucco, { uv: 2 }); BB(3, 2.78, 1.5, 10.4, 3.05, 1.65, mTrim);
BB(3.05, 0, 1.35, 3.3, 2.85, 1.6, mStucco, { col: true }); BB(10.15, 0, 1.35, 10.4, 2.85, 1.6, mStucco, { col: true }); BB(9.1, 0, 0, 10.4, 2.85, 0.25, mStucco, { col: true });
railing(new V3(3.05, 3.05, 1.58), new V3(9.25, 3.05, 1.58), .95, .13, true); railing(new V3(3.05, 3.05, 0.05), new V3(3.05, 3.05, 1.58), .95); railing(new V3(10.35, 3.05, 0.15), new V3(10.35, 3.05, 1.58), .95);
addCol(3, 9.2, 1.5, 1.66, 2.9, 4.6); addCol(2.95, 3.12, 0, 1.6, 2.9, 4.6); addCol(10.28, 10.45, 0, 1.6, 2.9, 4.6); addCol(9.1, 10.4, -0.1, 0.25, 2.9, 4.6);
const EST = { z0: 4.5, z1: 1.6, n: 14 }; EST.dz = (EST.z0 - EST.z1) / EST.n; EST.rise = 3.05 / EST.n;
for (let i = 0; i < EST.n; i++) { const z2 = EST.z0 - i * EST.dz, z1 = z2 - EST.dz, top = (i + 1) * EST.rise; BB(9.2, 0, z1, 10.4, top, z2, mStucco, { uv: 2 }); BB(9.2, top - .03, z1 - .02, 10.4, top + .01, z2, mConc, { cast: false }); }
railing(new V3(9.25, 0, EST.z0), new V3(9.25, 3.05, EST.z1), .95, .15, true); railing(new V3(10.35, 0, EST.z0), new V3(10.35, 3.05, EST.z1), .95, .15, true);
addCol(9.1, 9.3, EST.z1, EST.z0 + .05, 0, 4.6); addCol(10.3, 10.5, EST.z1, EST.z0 + .05, 0, 4.6);
const mBush = M(0x3f6b2e, { roughness: .9, flatShading: true });
for (const [x, z, s] of [[-2.6, .6, .5], [-1.9, .55, .4], [-0.6, .6, .45], [2.7, .6, .4], [3.6, 2.0, .35], [8.8, 2.2, .5], [8.6, 3.4, .45]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), mBush); b.position.set(x, s * .7, z); b.castShadow = true; scene.add(b); }
for (let i = 0; i < 26; i++) sph(.05, M([0xff6fa5, 0xffd34d, 0xffffff, 0xb57cff][i % 4]), rand(-2.8, 0.6), .25, rand(.3, .9), scene, 6, 4);
// pride flag bracket (bought at store)
const prideFlag = new THREE.Group(); prideFlag.position.set(-0.6, 2.35, 0.12); prideFlag.rotation.x = -.5; prideFlag.visible = false; scene.add(prideFlag);
{ const c = cyl(.02, .02, 1.4, mWhite, 0, 0, .7, prideFlag, 8); c.rotation.x = Math.PI / 2; const ft = ctex(192, 120, g => { ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 20, 192, 20); }); });
  const f = plane(1.0, .62, M(0xffffff, { map: ft, side: THREE.DoubleSide }), 0, -.34, .85, Math.PI / 2, 0, prideFlag); f.castShadow = true; }

// ---------- yard / neighborhood ----------
function tree(x, z, s, type = 0, parent = scene) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); cyl(.18, .28, 3.2, M(0x6b5038, { roughness: 1 }), 0, 1.6, 0, g, 8);
  const leaf = M(type ? 0x2f5a2a : 0x46703a, { roughness: .95, flatShading: true }); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(.9, 1.5), 1), leaf); m.position.set(rand(-1.1, 1.1), rand(3, 4.6), rand(-1.1, 1.1)); m.castShadow = true; g.add(m); }
  addCol(x - .3 * s, x + .3 * s, z - .3 * s, z + .3 * s, 0, 5); }
for (const t of [[-15, -3, 2.4, 1], [-17, 4, 2.0, 1], [-13, -11, 2.1], [1, -20, 2.3, 1], [10, -19, 1.8], [16, 1, 1.5], [15, -8, 1.9, 1], [-24, 30, 1.8], [-6, 31, 2.1, 1], [14, 32, 1.7], [30, 28, 2], [-30, -14, 2.2], [26, -12, 1.6, 1], [45, -6, 2], [-45, 4, 1.8], [130, 34, 2], [150, -8, 2.2, 1], [-60, 40, 2], [-140, 0, 2.2, 1], [170, 36, 1.9]]) tree(...t);
function neighbor(x, z, col, roof) { BB(x - 6, 0, z - 6, x + 6, 5.5, z + 6, M(col, { roughness: .95 }), { col: true, block: true }); const r = frustum(13, 13, .15, 3, [M(roof, { flatShading: true }), M(roof), M(roof)]); r.position.set(x, 7, z); scene.add(r); windowAt(x - 3, 1.6, z + 6, 1.6, 1.2, '+z'); windowAt(x + 3, 1.6, z + 6, 1.6, 1.2, '+z'); windowAt(x, 4, z + 6, 2, 1.1, '+z'); }
neighbor(26, -5, 0xd9cfc0, 0x5c5c63); neighbor(-30, -6, 0xcfd8cf, 0x6b4a3a); neighbor(-12, 40, 0xe6d3b3, 0x4d5a6b); neighbor(16, 40, 0xd5dde6, 0x7a4a3a); neighbor(50, -8, 0xe8dcc8, 0x6b4a3a); neighbor(-55, -8, 0xd8c8b8, 0x4a4a52); neighbor(120, -8, 0xe0d8cc, 0x5c3a2a); neighbor(-130, -8, 0xdad2c2, 0x4d5a6b); neighbor(175, -8, 0xd0d8d0, 0x6b4a3a);
cyl(.05, .05, 1.1, mWoodDark, 3.6, .55, 12.6); box(.25, .25, .45, M(0x2a3a5a, { metalness: .4, roughness: .4 }), 3.6, 1.2, 12.6); addCol(3.5, 3.7, 12.5, 12.7, 0, 1.4);

// ---------- LIVING ROOM ----------
{ const l = new THREE.PointLight(0xffe2b8, 9, 16, 1.3); l.position.set(3, 2.6, -3); scene.add(l); }
cyl(.35, .35, .04, emissive(0xfff2d6), 3, 2.94, -3, scene, 24);
{ const mc = M(0x6b7f99, { roughness: .95 }); BB(5, 0, -4.6, 6, .45, -1.4, mc, { col: true }); BB(5, .45, -4.6, 5.3, 1.0, -1.4, mc); BB(5, .45, -4.6, 6, .75, -4.35, mc); BB(5, .45, -1.65, 6, .75, -1.4, mc);
  for (const z of [-3.85, -3.0, -2.15]) box(.6, .18, .78, M(0x7d91ab, { roughness: 1 }), 5.65, .54, z); box(.15, .4, .4, M(0xe8705a), 5.4, .75, -3.9).rotation.z = -.3; box(.15, .4, .4, M(0xffd36b), 5.4, .75, -2.0).rotation.z = -.3; }
BB(6.7, 0, -3.6, 7.5, .4, -2.4, mWoodLight, { col: true });
BB(8.5, 0, -4, 8.95, .5, -2, mWoodDark, { col: true });
const tvTex = ctex(512, 288, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb37a'); gr.addColorStop(1, '#e8705a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 46px Segoe UI'; g.textAlign = 'center'; g.fillText('COOKING WITH MOM', w / 2, 70); g.font = '28px Segoe UI'; g.fillText('Today: Healthy Meals', w / 2, 120); g.fillStyle = '#777'; g.fillRect(w / 2 - 90, 170, 180, 45); g.fillStyle = '#999'; g.beginPath(); g.ellipse(w / 2, 170, 90, 25, 0, 0, Math.PI * 2); g.fill(); });
box(.06, .95, 1.65, mBlack, 8.78, 1.25, -3); plane(1.55, .87, new THREE.MeshStandardMaterial({ map: tvTex, emissive: 0xffffff, emissiveMap: tvTex, emissiveIntensity: .9 }), 8.745, 1.25, -3, -Math.PI / 2);
plane(3.4, 2.4, M(0xb5524a, { roughness: 1 }), 6.3, .02, -3, 0, -Math.PI / 2); plane(3.0, 2.0, M(0xe7c9a0, { roughness: 1 }), 6.3, .025, -3, 0, -Math.PI / 2);
cyl(.2, .16, .45, M(0xb86b4b), 8.4, .22, -0.6); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.12, .8, 5), M(0x3f7a3a, { flatShading: true })); l.position.set(8.4 + rand(-.1, .1), .8, -.6 + rand(-.1, .1)); l.rotation.set(rand(-.4, .4), 0, rand(-.4, .4)); scene.add(l); } addCol(8.15, 8.65, -.85, -.35, 0, 1);
cyl(.15, .2, .05, mBlack, 8.5, .03, -5.5); cyl(.02, .02, 1.6, mBlack, 8.5, .8, -5.5); cyl(.22, .3, .35, emissive(0xffd9a0, .8), 8.5, 1.65, -5.5);
BB(-2.5, .86, -0.32, -0.7, .92, -0.1, mWhite);
// family portrait (drawn)
{ const tex = ctex(400, 280, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bfe0ff'); gr.addColorStop(1, '#ffe7c9'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const fig = (x, skin, hair, shirt, curly) => { g.fillStyle = hair; if (curly) for (let i = 0; i < 12; i++) { const a = Math.PI + i / 11 * Math.PI; g.beginPath(); g.arc(x + Math.cos(a) * 34, 110 + Math.sin(a) * 32, 13, 0, 7); g.fill(); } else { g.beginPath(); g.ellipse(x, 112, 36, 44, 0, 0, 7); g.fill(); } g.fillStyle = skin; g.beginPath(); g.arc(x, 115, 30, 0, 7); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.arc(x - 10, 112, 3, 0, 7); g.arc(x + 10, 112, 3, 0, 7); g.fill(); g.strokeStyle = '#8c1f2a'; g.lineWidth = 3; g.beginPath(); g.arc(x, 122, 10, .3, Math.PI - .3); g.stroke(); g.fillStyle = shirt; g.fillRect(x - 32, 150, 64, 90); };
    fig(70, '#f2c6ad', '#d99a5b', '#1f5c4a', true); fig(160, '#e9bc9c', '#4a2f1f', '#5b6270', false); fig(250, '#ecc3a6', '#2e1d18', '#222', false); fig(335, '#f6d3bd', '#d8b56a', '#6aa86a', true);
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(160, 82, 20, 7, 0, 0, 7); g.fill(); g.fillStyle = '#c0392b'; g.font = 'bold 22px Segoe UI'; g.textAlign = 'center'; g.fillText('Mom • Matthew • Leah • Tori', 200, 30); });
  box(1.1, .8, .04, mWoodDark, 7.4, 1.75, -.12); plane(1.0, .7, M(0xffffff, { map: tex }), 7.4, 1.75, -.145, Math.PI); }

// ---------- KITCHEN ----------
{ const l = new THREE.PointLight(0xfff4e0, 8, 14, 1.3); l.position.set(0, 2.6, -10); scene.add(l); }
cyl(.35, .35, .04, emissive(0xfff8ea), 0, 2.94, -10, scene, 24);
const mCab = M(0xf0ebe0, { roughness: .6 }), mCounter = M(0x2c2a2a, { roughness: .25, metalness: .1 });
BB(-3, 0, -14, 1.95, .9, -13.35, mCab, { col: true }); BB(-3, .9, -14, 1.95, .96, -13.3, mCounter);
for (let x = -2.7; x < 1.9; x += .6) box(.02, .6, .02, mMetal, x + .25, .6, -13.33);
BB(-3, 1.55, -14, -0.65, 2.3, -13.65, mCab); BB(0.65, 1.55, -14, 1.95, 2.3, -13.65, mCab);
BB(0.7, 1.75, -13.98, 1.9, 1.77, -13.7, mCab, { cast: false }); // inner shelf
const cabinetDoor = new THREE.Group(); cabinetDoor.position.set(1.95, 1.925, -13.64); scene.add(cabinetDoor); box(1.3, .74, .03, M(0xe8e2d4, { roughness: .5 }), -.65, 0, .0, cabinetDoor); box(.02, .2, .03, mMetal, -1.2, -.2, .03, cabinetDoor);
BB(-.4, .955, -13.95, .4, .975, -13.4, mMetal, { cast: false }); BB(-.33, .96, -13.9, .33, .98, -13.47, M(0x55595e, { roughness: .3, metalness: .6 }), { cast: false });
cyl(.02, .02, .32, mMetal, 0, 1.12, -13.88); bar(new V3(0, 1.27, -13.88), new V3(0, 1.27, -13.66), .035, mMetal);
const water = cyl(.012, .012, .28, new THREE.MeshStandardMaterial({ color: 0xaee3ff, transparent: true, opacity: .6, emissive: 0x5fb6ff, emissiveIntensity: .3 }), 0, 1.12, -13.66); water.visible = false;
BB(-1.95, .9, -13.95, -1.05, .97, -13.35, mBlack);
for (const [x, z] of [[-1.3, -13.5], [-1.3, -13.8], [-1.75, -13.82]]) { const b = new THREE.Mesh(new THREE.TorusGeometry(.08, .012, 6, 20), M(0x444444)); b.rotation.x = Math.PI / 2; b.position.set(x, .98, z); scene.add(b); }
box(.88, .5, .03, M(0x222222, { roughness: .2, metalness: .5 }), -1.5, .5, -13.33);
const stoveGlow = new THREE.Mesh(new THREE.TorusGeometry(.15, .02, 6, 24), new THREE.MeshBasicMaterial({ color: 0xff4422 })); stoveGlow.rotation.x = Math.PI / 2; stoveGlow.position.set(-1.62, .978, -13.6); stoveGlow.visible = false; scene.add(stoveGlow);
const PAN = new V3(-1.62, 1.0, -13.6);
const pan = new THREE.Group(); pan.position.copy(PAN); scene.add(pan); cyl(.21, .18, .07, mBlack, 0, .035, 0, pan, 28); cyl(.185, .185, .005, M(0x2a2a2e, { roughness: .3, metalness: .5 }), 0, .012, 0, pan, 28); barLocal(new V3(.2, .055, 0), new V3(.55, .07, .05), .035, mBlack, pan);
BB(-1.95, 2.0, -14, -1.05, 2.3, -13.55, mMetal);
BB(2.0, 0, -14, 2.9, 2.0, -13.2, M(0xd7dadf, { metalness: .7, roughness: .3 }), { col: true }); box(.03, .6, .04, mMetal, 2.1, 1.3, -13.17); box(.03, .4, .04, mMetal, 2.1, .6, -13.17); box(.9, .01, .02, mBlack, 2.45, 1.0, -13.19);
BB(-.8, .72, -10.0, .8, .78, -9.0, mWoodLight, { col: true }); for (const [x, z] of [[-.7, -9.9], [.7, -9.9], [-.7, -9.1], [.7, -9.1]]) cyl(.035, .035, .72, mWoodDark, x, .36, z);
function chair(x, z, ry, y = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; P.add(g); box(.45, .05, .45, mWoodLight, 0, .45, 0, g); box(.45, .5, .05, mWoodLight, 0, .72, -.2, g); for (const [a, b] of [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]]) cyl(.02, .02, .45, mWoodDark, a, .225, b, g, 6); return g; }
chair(-.4, -10.55, 0); chair(.4, -10.55, 0); chair(-.4, -8.45, Math.PI); chair(1.3, -9.5, -Math.PI / 2);
const vase = new THREE.Group(); vase.position.set(-.5, .78, -9.5); vase.visible = false; scene.add(vase); cyl(.06, .05, .2, M(0x7ab8e8, { roughness: .2 }), 0, .1, 0, vase); for (let i = 0; i < 7; i++) { const s = sph(.04, M([0xff6fa5, 0xffd34d, 0xe8705a, 0xb57cff][i % 4]), rand(-.08, .08), .3 + rand(0, .1), rand(-.08, .08), vase, 8, 6); cyl(.005, .005, .2, M(0x3f7a3a), s.position.x * .5, .2, s.position.z * .5, vase, 4); }
// dirty plates in sink
const plates = []; const mPlateDirty = M(0xffffff, { map: ctex(128, 128, g => { g.fillStyle = '#fbfbf7'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${rand(120, 170)},${rand(60, 90)},30,${rand(.4, .8)})`; g.beginPath(); g.arc(rand(25, 103), rand(25, 103), rand(4, 14), 0, 7); g.fill(); } }), roughness: .5 }), mPlateClean = M(0xffffff, { roughness: .2 });
for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.13, .1, .02, 20), [M(0xeeeeea), mPlateDirty, M(0xe0ddd5)]); p.position.set(rand(-.06, .06), .99 + i * .024, -13.68 + rand(-.04, .04)); p.rotation.set(rand(-.15, .15), rand(0, 6), rand(-.15, .15)); p.castShadow = true; scene.add(p); plates.push(p); }
BB(1.0, .96, -13.95, 1.85, .99, -13.45, M(0x9aa3ad, { metalness: .6, roughness: .3 }));

// ---------- MATTHEW'S ROOM ----------
const mattLight = new THREE.PointLight(0x8a5cff, 5, 10, 1.2); mattLight.position.set(6, 2.5, -10); scene.add(mattLight);
{ const l = new THREE.PointLight(0x58b6ff, 3.5, 5, 1.2); l.position.set(6.5, 1.3, -13.2); scene.add(l); }
const rgbLight = new THREE.PointLight(0xff00aa, 2.5, 5, 1.3); rgbLight.position.set(8.3, .8, -13); scene.add(rgbLight);
const mattDoor = new THREE.Group(); mattDoor.position.set(5, 0, -6); scene.add(mattDoor);
box(1.2, 2.25, .05, M(0xf2efe8, { roughness: .6 }), .6, 1.125, 0, mattDoor); sph(.04, mMetal, 1.05, 1.05, .05, mattDoor);
plane(.5, .38, M(0xffffff, { map: ctex(256, 192, (g, w, h) => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#ffd400'; g.fillRect(16, 16, w - 32, h - 32); g.fillStyle = '#111'; g.textAlign = 'center'; g.font = 'bold 30px Segoe UI'; g.fillText("MATTHEW'S", w / 2, 58); g.fillText('ROOM', w / 2, 92); g.fillStyle = '#d01'; g.font = 'bold 34px Segoe UI'; g.fillText('KEEP OUT', w / 2, 138); g.font = 'bold 16px Segoe UI'; g.fillStyle = '#111'; g.fillText('(this means you mom)', w / 2, 166); }) }), .6, 1.6, .03, 0, 0, mattDoor);
const mDesk = M(0x1b1b20, { roughness: .4 });
BB(4.9, .72, -14, 8.1, .78, -13.15, mDesk, { col: true }); for (const x of [4.95, 8.05]) BB(x - .04, 0, -13.95, x + .04, .72, -13.2, mDesk);
const ledMat = new THREE.MeshBasicMaterial({ color: 0xff00ff }); box(3.1, .02, .02, ledMat, 6.5, .71, -13.18, scene, false);
const ledWall = new THREE.MeshBasicMaterial({ color: 0x00ffff }); box(5.8, .03, .03, ledWall, 6, 2.85, -13.88, scene, false); box(.03, .03, 7.8, ledWall, 3.12, 2.85, -10, scene, false);
const ledExtra = new THREE.Group(); ledExtra.visible = false; scene.add(ledExtra); for (let i = 0; i < 3; i++) box(.03, .03, 7.6, ledWall, 8.88, 1 + i * .7, -10, ledExtra, false);
const gameTex = ctex(512, 288, () => { }), chatTex = ctex(512, 288, () => { });
function drawGame(t) { const g = gameTex.userData.g, w = 512, h = 288; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5ab0ff'); gr.addColorStop(.55, '#cbe7ff'); gr.addColorStop(.56, '#5c8f3a'); gr.addColorStop(1, '#2e5220'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7c8fa3'; g.beginPath(); g.moveTo(0, 160); for (let x = 0; x <= w; x += 32) g.lineTo(x, 120 + Math.sin(x * .03 + 1) * 25); g.lineTo(w, 160); g.fill();
  for (let i = 0; i < 3; i++) { const x = (140 + i * 120 + Math.sin(t * 1.3 + i) * 30) % w; g.fillStyle = '#c0392b'; g.fillRect(x, 150, 10, 22); g.beginPath(); g.arc(x + 5, 146, 6, 0, 7); g.fill(); }
  g.fillStyle = '#333'; g.beginPath(); g.moveTo(330, h); g.lineTo(380, 210); g.lineTo(470, 205); g.lineTo(500, h); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 2; const cx = 256 + Math.sin(t * 3) * 3, cy = 150; g.beginPath(); g.moveTo(cx - 12, cy); g.lineTo(cx - 4, cy); g.moveTo(cx + 4, cy); g.lineTo(cx + 12, cy); g.moveTo(cx, cy - 12); g.lineTo(cx, cy - 4); g.moveTo(cx, cy + 4); g.lineTo(cx, cy + 12); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(380, 10, 122, 34); g.fillStyle = '#fff'; g.font = 'bold 15px Segoe UI'; g.fillText('KILLS: ' + (13 + Math.floor(t / 7) % 9), 392, 32); gameTex.needsUpdate = true; }
function drawChat(lines) { const g = chatTex.userData.g, w = 512, h = 288; g.fillStyle = '#2b2d35'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f2027'; g.fillRect(0, 0, 120, h);
  g.fillStyle = '#8e92a0'; g.font = 'bold 13px Segoe UI'; ['# general', '# neuralnest', '# sofya ❤', '🔊 Squad VC'].forEach((s, i) => g.fillText(s, 12, 30 + i * 26));
  (lines || [['Matthew', 'one more game'], ['dave', 'bro its 4am'], ['Sofya', 'call me later? ❤'], ['Matthew', 'ya after i make some sales'], ['dave', 'what sales lol'], ['Matthew', 'my AI company bro'], ['dave', 'NeuralNest is a discord server']]).forEach((m, i) => { g.font = '14px Segoe UI'; g.fillStyle = m[0] === 'Matthew' ? '#7ab7ff' : m[0] === 'Sofya' ? '#ff8ac0' : '#ffb37a'; g.fillText(m[0], 135, 30 + i * 36); g.fillStyle = '#ddd'; g.fillText(m[1], 135, 48 + i * 36); }); chatTex.needsUpdate = true; }
drawGame(0); drawChat();
function monitor(x, tex, ry) { const g = new THREE.Group(); g.position.set(x, 0, -13.72); g.rotation.y = ry; scene.add(g); box(1.0, .6, .04, mBlack, 0, 1.18, 0, g); plane(.94, .53, new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.0 }), 0, 1.18, .021, 0, 0, g); box(.06, .32, .06, mBlack, 0, .93, -.05, g); box(.3, .02, .2, mBlack, 0, .79, -.02, g); }
monitor(6.0, gameTex, .1); monitor(7.1, chatTex, -.2);
const kbTex = ctex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); ['#f00', '#ff0', '#0f0', '#0ff', '#00f', '#f0f', '#f00'].forEach((c, i) => gr.addColorStop(i / 6, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.75)'; for (let y = 0; y < 5; y++) for (let x = 0; x < 18; x++) g.fillRect(x * 14 + 3, y * 12 + 2, 10, 9); });
plane(1.3, .45, M(0x151518, { roughness: 1 }), 6.4, .785, -13.42, 0, -Math.PI / 2);
box(.56, .03, .18, [mBlack, mBlack, new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffffff, emissiveMap: kbTex, emissiveIntensity: 1.2 }), mBlack, mBlack, mBlack], 6.2, .8, -13.42);
box(.07, .03, .11, emissive(0x00ffaa, .8), 6.75, .8, -13.42);
const headset = new THREE.Group(); headset.position.set(5.3, .82, -13.6); scene.add(headset); { const h = new THREE.Mesh(new THREE.TorusGeometry(.1, .015, 8, 20, Math.PI), mBlack); h.position.y = .1; headset.add(h); sph(.05, M(0xd01020), -.1, 0, 0, headset); sph(.05, M(0xd01020), .1, 0, 0, headset); }
const goldHeadset = new THREE.Group(); goldHeadset.position.set(5.3, .82, -13.6); goldHeadset.visible = false; scene.add(goldHeadset); { const h = new THREE.Mesh(new THREE.TorusGeometry(.1, .018, 8, 20, Math.PI), mGold); h.position.y = .1; goldHeadset.add(h); sph(.055, mGold, -.1, 0, 0, goldHeadset); sph(.055, mGold, .1, 0, 0, goldHeadset); }
const energyPack = new THREE.Group(); energyPack.position.set(7.8, .78, -13.5); energyPack.visible = false; scene.add(energyPack); for (let i = 0; i < 6; i++) cyl(.033, .033, .12, M(0x37c837, { metalness: .6, roughness: .3 }), (i % 3) * .07, .06, Math.floor(i / 3) * .07, energyPack, 10);
BB(8.25, 0, -13.95, 8.75, .95, -13.1, M(0x111114, { roughness: .3 }), { col: true });
plane(.8, .88, new THREE.MeshStandardMaterial({ color: 0x223, transparent: true, opacity: .35, roughness: .05 }), 8.24, .48, -13.52, -Math.PI / 2);
const fans = []; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.TorusGeometry(.09, .02, 8, 24), new THREE.MeshBasicMaterial({ color: 0xff00ff })); f.position.set(8.4, .25 + i * .24, -13.75); f.rotation.y = Math.PI / 2; scene.add(f); fans.push(f); }
const chairG = new THREE.Group(); chairG.position.set(6.4, 0, -12.55); chairG.rotation.y = Math.PI; scene.add(chairG);
{ const red = M(0xc0182a, { roughness: .6 }), blk = M(0x18181b, { roughness: .6 }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; barLocal(new V3(0, .08, 0), new V3(Math.sin(a) * .33, .05, Math.cos(a) * .33), .05, blk, chairG); sph(.035, blk, Math.sin(a) * .33, .035, Math.cos(a) * .33, chairG, 8, 6); }
  cyl(.03, .03, .35, mMetal, 0, .26, 0, chairG, 8); box(.56, .1, .55, blk, 0, .47, 0, chairG); box(.4, .02, .4, red, 0, .53, 0, chairG);
  const back = box(.56, .85, .12, blk, 0, 1.0, -.28, chairG); back.rotation.x = -.12; box(.12, .8, .13, red, 0, 1.0, -.28, chairG).rotation.x = -.12; box(.3, .18, .13, red, 0, 1.5, -.34, chairG).rotation.x = -.12; }
const chairCol = addCol(6.0, 6.8, -12.95, -12.15, 0, 1.8);
BB(7.45, 0, -9.4, 8.9, .4, -7.0, mWoodDark, { col: true }); BB(7.5, .4, -9.35, 8.85, .55, -7.05, M(0xe8e4dc)); BB(8.82, 0, -9.4, 8.95, 1.0, -7.0, mWoodDark);
{ const geo = new THREE.PlaneGeometry(1.45, 1.9, 18, 18); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 7) * .04 + Math.cos(y * 5 + x * 3) * .05 + Math.max(0, .12 - Math.abs(x + .2)) * .6); } geo.computeVertexNormals(); const bl = new THREE.Mesh(geo, M(0x2d4a7a, { roughness: 1, side: THREE.DoubleSide })); bl.rotation.x = -Math.PI / 2; bl.rotation.z = .15; bl.position.set(8.1, .62, -8.0); bl.castShadow = true; scene.add(bl); }
const posterA = ctex(256, 360, (g, w, h) => { g.fillStyle = '#120822'; g.fillRect(0, 0, w, h); g.shadowColor = '#ff2bd6'; g.shadowBlur = 18; g.strokeStyle = '#ff2bd6'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#ff6ef0'; g.font = 'bold 54px Segoe UI'; g.textAlign = 'center'; g.fillText('GAMER', w / 2, 150); g.shadowColor = '#2bf7ff'; g.fillStyle = '#7ffcff'; g.fillText('ZONE', w / 2, 215); g.font = 'bold 22px Segoe UI'; g.fillStyle = '#fff'; g.fillText('NO MOMS ALLOWED', w / 2, 300); });
const posterB = ctex(256, 360, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b6cff'); gr.addColorStop(1, '#0b1a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 34px Segoe UI'; g.textAlign = 'center'; g.fillText('NeuralNest', w / 2, 110); g.font = 'bold 50px Segoe UI'; g.fillText('AI', w / 2, 170); g.font = '18px Segoe UI'; g.fillText('"the future is now"', w / 2, 230); g.fillText('- Matthew, CEO', w / 2, 260); g.strokeStyle = '#7ab7ff'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(128, 300, 10 + i * 8, Math.PI, 0); g.stroke(); } });
plane(.75, 1.05, M(0xffffff, { map: posterA }), 3.12, 1.7, -11.5, Math.PI / 2); plane(.75, 1.05, M(0xffffff, { map: posterB }), 3.12, 1.7, -8.5, Math.PI / 2);
windowAt(8.9, 1.6, -10.5, 1.4, 1.1, '-x', true, { glass: M(0x9a8f7a, { emissive: 0x5a4f3a, emissiveIntensity: .3 }) }); for (let i = 0; i < 10; i++) box(.02, .04, 1.4, M(0xd8d0c0), 8.86, 1.1 + i * .11, -10.5);
// sticky spills (for mopping)
const stains = []; for (const [x, z, r] of [[3.8, -12.6, .3], [4.0, -9.0, .26], [5.4, -12.2, .22], [7.8, -11.8, .32], [8.4, -10.2, .25], [3.7, -7.0, .3], [6.6, -7.2, .28], [5.0, -6.8, .2], [7.9, -12.9, .2], [4.2, -10.6, .2]]) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 22), new THREE.MeshStandardMaterial({ color: pick([0x5a3a14, 0x7a2a1a, 0x3a5a1a]), transparent: true, opacity: .6, roughness: .2, metalness: .1 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .016, z); m.scale.set(1, rand(.6, 1), 1); scene.add(m); stains.push({ m, dirt: 1, r }); }
// floor debris (instanced) for sweeping & vacuuming
const SPK = 420; const specks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.02, 0), M(0xffffff, { roughness: .9 }), SPK); specks.frustumCulled = false; specks.castShadow = false; scene.add(specks);
const SP = { x: new Float32Array(SPK), z: new Float32Array(SPK), vx: new Float32Array(SPK), vz: new Float32Array(SPK), alive: new Uint8Array(SPK), rug: new Uint8Array(SPK), swept: new Float32Array(SPK), s: new Float32Array(SPK), y: new Float32Array(SPK), fall: new Float32Array(SPK) };
function inRug(x, z) { return x > RUG.x1 && x < RUG.x2 && z > RUG.z1 && z < RUG.z2; }
function blockedFloor(x, z) { return (z < -13.05 && x > 4.75) || (x > 7.3 && z > -9.5 && z < -6.9) || Math.hypot(x - 6.4, z - 12.55 + 25.1) < .1 || (Math.hypot(x - 6.4, z + 12.55) < .55); }
{ const dummyCol = new THREE.Color(); for (let i = 0; i < SPK; i++) { const rug = i >= 260; let x, z; do { x = rug ? rand(RUG.x1 + .1, RUG.x2 - .1) : rand(3.2, 8.8); z = rug ? rand(RUG.z1 + .1, RUG.z2 - .1) : rand(-13.85, -6.15); } while (!rug && (inRug(x, z) || blockedFloor(x, z)));
  SP.x[i] = x; SP.z[i] = z; SP.alive[i] = 1; SP.rug[i] = rug ? 1 : 0; SP.s[i] = Math.random() < .12 ? rand(2, 3.2) : rand(.6, 1.4); SP.y[i] = .02;
  dummyCol.set(pick(rug ? [0x9a9a96, 0xb8b0a0, 0x6a5a4a, 0xd8c8a0] : [0x8a5a2a, 0xc8a060, 0x5a3a1a, 0xe0c070, 0x8a8a86, 0x6a6a66])); specks.setColorAt(i, dummyCol); } }
const spDummy = new THREE.Object3D();
function writeSpecks() { for (let i = 0; i < SPK; i++) { const s = SP.alive[i] ? SP.s[i] : 0; spDummy.position.set(SP.x[i], SP.y[i], SP.z[i]); spDummy.rotation.set(i, i * 2, 0); spDummy.scale.set(s, s * .5, s); spDummy.updateMatrix(); specks.setMatrixAt(i, spDummy.matrix); } specks.instanceMatrix.needsUpdate = true; }
writeSpecks(); specks.instanceColor.needsUpdate = true;
// cleaning cart (in living room by his door)
const cleanCart = new THREE.Group(); cleanCart.position.set(7.0, 0, -5.35); scene.add(cleanCart);
{ box(.8, .05, .45, M(0x2a6bd8), 0, .3, 0, cleanCart); box(.8, .05, .45, M(0x2a6bd8), 0, .8, 0, cleanCart); for (const [x, z] of [[-.38, -.2], [.38, -.2], [-.38, .2], [.38, .2]]) cyl(.015, .015, .85, mMetal, x, .42, z, cleanCart, 6);
  cyl(.12, .1, .25, M(0xf2c230), -.2, .45, 0, cleanCart); cyl(.015, .015, 1.4, mWoodLight, .25, .9, -.1, cleanCart, 6); cyl(.015, .015, 1.4, mMetal, .32, .9, .1, cleanCart, 6); box(.2, .6, .15, M(0xd01020), -.25, 1.1, 0, cleanCart); }
addCol(6.55, 7.45, -5.6, -5.1, 0, 1.4);
const bucket = new THREE.Group(); bucket.visible = false; bucket.position.set(5.6, 0, -6.8); scene.add(bucket); cyl(.17, .14, .3, M(0xf2c230), 0, .15, 0, bucket); cyl(.15, .15, .01, M(0x8fb8d0, { transparent: true, opacity: .8 }), 0, .27, 0, bucket);
// mess (trash) list (interactions are created in systems.js)
const TRASH_SPOTS = [[3.6, -13.5, 'pizza'], [4.2, -12.2, 'clothes'], [3.7, -10.8, 'can'], [4.6, -9.8, 'chips'], [3.5, -8.6, 'clothes'], [4.3, -7.2, 'pizza'], [5.5, -11.4, 'can'], [6.0, -10.2, 'sock'], [7.0, -11.0, 'paper'], [7.8, -11.9, 'bottle'], [8.5, -10.6, 'noodle'], [6.8, -8.6, 'clothes'], [5.4, -8.0, 'paper'], [8.3, -11.2, 'chips'], [5.3, -13.45, 'can', .78], [7.75, -13.4, 'noodle', .78], [8.1, -8.2, 'clothes', .62], [7.7, -7.5, 'chips', .62], [3.6, -6.6, 'sock'], [6.4, -7.0, 'plate']];

// ---------- UPSTAIRS ROOMS ----------
function ceilLight(x, z, col, i = 7) { const l = new THREE.PointLight(col, i, 12, 1.3); l.position.set(x, F2 + 2.6, z); scene.add(l); cyl(.3, .3, .04, emissive(0xfff2d6), x, 5.97, z, scene, 20); return l; }
ceilLight(0.5, -3, 0xffe8cc); ceilLight(6, -2.5, 0xffd6e8, 6); ceilLight(0, -10.5, 0xe8ffe0, 6); ceilLight(6, -10.5, 0xfff0dc, 6); ceilLight(3, -6, 0xfff0dc, 3);
// lounge
BB(1.6, F2, -4.9, 2.9, F2 + 2.0, -4.55, mWoodDark, { col: true }); for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) box(.1, rand(.22, .3), .2, M(pick([0xc0392b, 0x2980b9, 0x27ae60, 0xf39c12, 0x8e44ad, 0xecf0f1])), 1.7 + k * .13, F2 + .3 + i * .45, -4.72);
{ const ac = M(0xb86b4b, { roughness: .9 }); BB(0.2, F2, -3, 1.1, F2 + .45, -2.1, ac, { col: true }); BB(0.2, F2 + .45, -3, 1.1, F2 + 1.0, -2.85, ac); }
plane(2.4, 1.6, M(0x6b8fb5, { roughness: 1 }), 0.8, F2 + .01, -2.5, 0, -Math.PI / 2);
// Leah's room (front right): moody, dark wavy-hair girl vibe — fairy lights, vanity, records
plane(3, 2, M(0x3a2a4a, { roughness: 1 }), 6, F2 + .01, -2.5, 0, -Math.PI / 2);
BB(6.8, F2, -4.8, 8.9, F2 + .4, -2.6, mWoodDark, { col: true }); BB(6.85, F2 + .4, -4.75, 8.85, F2 + .55, -2.65, M(0x2a2a3a)); BB(8.82, F2, -4.8, 8.95, F2 + 1.1, -2.6, mWoodDark); box(.35, .12, .6, M(0xe8e4f0), 8.6, F2 + .62, -3.7);
BB(3.1, F2, -2.6, 3.6, F2 + .75, -1.2, mWhite, { col: true }); box(.04, .8, 1.0, M(0xcfe6ff, { metalness: .9, roughness: .05 }), 3.12, F2 + 1.4, -1.9);
for (let i = 0; i < 8; i++) sph(.025, emissive(0xffe9a8, 2), 3.15, F2 + 1.0 + Math.sin(i / 7 * Math.PI) * .45, -2.4 + i * .14, scene, 6, 4);
for (let i = 0; i < 24; i++) sph(.02, emissive(pick([0xffe9a8, 0xffb8d8, 0xb8e0ff]), 2), 3.6 + i * .22, F2 + 2.6 + Math.sin(i * .8) * .08, -.15, scene, 6, 4);
plane(.6, .85, M(0xffffff, { map: ctex(256, 360, (g, w, h) => { g.fillStyle = '#1a1020'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b8d8'; g.font = 'italic bold 40px Georgia'; g.textAlign = 'center'; g.fillText('good vibes', w / 2, 150); g.fillText('only', w / 2, 200); g.strokeStyle = '#e8b8d8'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, 280, 40, 0, 7); g.stroke(); }) }), 8.88, F2 + 1.7, -1.4, -Math.PI / 2);
signPlane("LEAH'S ROOM", .6, .2, '#3a2a4a', '#ffd6f0', 'bold 22px Segoe UI', 5.6, F2 + 2.05, -5.12, Math.PI);
// Tori's room (back left): sunny, plants, sunflower art
plane(3, 2.2, M(0xa8d8a0, { roughness: 1 }), 0, F2 + .01, -10.5, 0, -Math.PI / 2);
BB(-2.9, F2, -13.9, -1.5, F2 + .4, -11.8, mWoodLight, { col: true }); BB(-2.85, F2 + .4, -13.85, -1.55, F2 + .55, -11.85, M(0xfff5d6)); box(1.3, .08, 1.0, M(0x6aa86a), -2.2, F2 + .6, -12.4);
BB(0.2, F2 + .72, -13.95, 1.8, F2 + .78, -13.4, mWoodLight, { col: true }); for (const x of [.25, 1.75]) BB(x - .04, F2, -13.9, x + .04, F2 + .72, -13.45, mWoodLight);
for (const [x, z] of [[2.6, -13.6], [-2.6, -7.5], [2.6, -7.5]]) { cyl(.16, .13, .35, M(0xc8763a), x, F2 + .17, z); sph(.3, M(0x4a8a3a, { flatShading: true }), x, F2 + .6, z, scene, 8, 6); }
plane(.8, .8, M(0xffffff, { map: ctex(256, 256, (g, w, h) => { g.fillStyle = '#7ec8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(128 + Math.cos(i / 14 * 6.28) * 50, 128 + Math.sin(i / 14 * 6.28) * 50, 28, 12, i / 14 * 6.28, 0, 7); g.fill(); } g.fillStyle = '#5a3a1a'; g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); }) }), -2.88, F2 + 1.7, -10, Math.PI / 2);
signPlane("TORI'S ROOM", .6, .2, '#d4e8d0', '#3a6a3a', 'bold 22px Segoe UI', 0.6, F2 + 2.05, -6.88, 0);
// Mom's room (back right)
BB(5.2, F2, -13.95, 7.4, F2 + .45, -11.6, mWoodDark, { col: true }); BB(5.25, F2 + .45, -13.9, 7.35, F2 + .62, -11.65, M(0xf6f0e6)); box(2.1, .06, 1.6, M(0x1f5c4a), 6.3, F2 + .65, -12.2); BB(5.2, F2, -14, 7.4, F2 + 1.3, -13.9, mWoodDark);
for (const x of [4.8, 7.8]) { BB(x - .25, F2, -13.95, x + .25, F2 + .55, -13.5, mWoodLight); cyl(.12, .16, .25, emissive(0xffe0b0, .8), x, F2 + .75, -13.7); }
BB(8.4, F2, -10, 8.9, F2 + 1.1, -8.2, mWoodLight, { col: true });
plane(.9, .65, M(0xffffff, { map: ctex(256, 190, (g, w, h) => { g.fillStyle = '#fdf6ec'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#3a2730'; g.textAlign = 'center'; g.font = 'italic 18px Georgia'; g.fillText('Doctor of Psychology', w / 2, 60); g.font = 'bold 22px Georgia'; g.fillText('Licensed Psychologist', w / 2, 100); g.font = '14px Georgia'; g.fillText('LGBTQ+ Affirming Care', w / 2, 140); }) }), 3.12, F2 + 1.6, -10.5, Math.PI / 2);

// ---------- JEWISH ITEMS ----------
const flames = [];
const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc94a });
function flame(x, y, z, parent) { const f = new THREE.Mesh(new THREE.ConeGeometry(.018, .06, 8), flameMat); f.position.set(x, y, z); parent.add(f); flames.push(f); return f; }
const mezuzah = new THREE.Group(); mezuzah.position.set(2.27, 1.6, 0.16); mezuzah.rotation.z = .3; scene.add(mezuzah);
box(.05, .17, .035, mSilver, 0, 0, 0, mezuzah); plane(.03, .04, M(0xffffff, { map: texWithText(64, 80, '#1f4fbf', [{ text: 'ש', font: 'bold 60px serif', color: '#fff', y: 44 }]) }), 0, .03, .019, 0, 0, mezuzah);
const menorah = new THREE.Group(); menorah.position.set(-1.6, .92, -.21); scene.add(menorah);
cyl(.09, .11, .03, mGold, 0, .015, 0, menorah); cyl(.015, .015, .32, mGold, 0, .17, 0, menorah);
for (let i = -4; i <= 4; i++) { const x = i * .065; const top = i === 0 ? .44 : .36; if (i !== 0) { barLocal(new V3(0, .18, 0), new V3(x, .26, 0), .012, mGold, menorah); cyl(.008, .008, .1, mGold, x, .31, 0, menorah, 6); } cyl(.018, .014, .02, mGold, x, top - .03, 0, menorah, 8); cyl(.009, .009, .07, M([0x2f6fe0, 0xffffff][Math.abs(i) % 2]), x, top + .01, 0, menorah, 6); flame(x, top + .07, 0, menorah); }
cyl(.008, .008, .22, mGold, 0, .38, 0, menorah, 6);
const shabbat = new THREE.Group(); shabbat.position.set(0, .78, -9.5); scene.add(shabbat);
for (const x of [-.55, -.38]) { cyl(.035, .045, .02, mSilver, x, .01, -.15, shabbat); cyl(.012, .02, .2, mSilver, x, .11, -.15, shabbat, 10); cyl(.03, .012, .03, mSilver, x, .22, -.15, shabbat, 10); cyl(.012, .012, .14, mWhite, x, .3, -.15, shabbat, 8); flame(x, .4, -.15, shabbat); }
box(.42, .015, .26, M(0x6b3a1f), .1, .008, 0, shabbat);
{ const ch = new THREE.Group(); ch.position.set(.1, .06, 0); shabbat.add(ch); ch.visible = false; window.shabbatLoaf = ch; // appears once Mom bakes her own challah
  for (let i = 0; i < 4; i++) { const s = sph(.07, M(0xc8823a, { roughness: .5 }), -.15 + i * .1, 0, 0, ch, 14, 10); s.scale.set(1.2, .75, .9); }
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(.36, .22), M(0xffffff, { map: texWithText(256, 160, '#1f3a8a', [{ text: 'Shabbat Shalom', font: 'bold 30px Georgia', color: '#f4d77a', y: 80 }]), side: THREE.DoubleSide })); cover.rotation.x = -Math.PI / 2; cover.position.set(.45, .002, .12); shabbat.add(cover);
  cyl(.04, .025, .08, mSilver, .55, .11, -.12, shabbat, 14); cyl(.008, .008, .06, mSilver, .55, .04, -.12, shabbat, 6); cyl(.035, .04, .01, mSilver, .55, .005, -.12, shabbat, 14); }
const plaque = new THREE.Group(); plaque.position.set(2.1, 1.75, -5.88); scene.add(plaque);
{ const tex = ctex(320, 420, (g, w, h) => { g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); drawStar(g, 160, 170, 95, '#1f4fbf', 12); g.fillStyle = '#1f4fbf'; g.font = 'bold 52px Georgia'; g.textAlign = 'center'; g.fillText('שָׁלוֹם', 160, 330); g.font = 'italic 28px Georgia'; g.fillStyle = '#8a6a2a'; g.fillText('Shalom', 160, 378); });
  box(.62, .8, .04, mWoodDark, 0, 0, 0, plaque); plane(.56, .74, M(0xffffff, { map: tex }), 0, 0, .022, 0, 0, plaque); }

// ===================== FRESHMART SUPERMARKET (x 65..105, z 34..58) =====================
const storeG = new THREE.Group(); scene.add(storeG); P = storeG;
const STORE = { x1: 65, x2: 105, z1: 34, z2: 58, h: 6.3, door: [82, 88] };
slab(55, 24, 115, 34, .022, mAsphalt, 3);
for (let x = 56; x < 114; x += 3) slab(x, 27.5, x + .12, 32.5, .026, mWhite);
const mStoreOut = M(0xd8d2c8, { roughness: .9 }), mStoreIn = M(0xf6f4ef, { roughness: .9 });
wall(STORE.x1, STORE.z1, STORE.door[0], STORE.z1, 0, STORE.h, mStoreOut, mStoreIn); wall(STORE.door[1], STORE.z1, STORE.x2, STORE.z1, 0, STORE.h, mStoreOut, mStoreIn); wall(STORE.door[0], STORE.z1, STORE.door[1], STORE.z1, 3.0, STORE.h, mStoreOut, mStoreIn);
wall(STORE.x1, STORE.z2, STORE.x2, STORE.z2, 0, STORE.h, mStoreIn, mStoreOut);
wall(STORE.x1, STORE.z1, STORE.x1, STORE.z2, 0, STORE.h, mStoreIn, mStoreOut); wall(STORE.x2, STORE.z1, STORE.x2, STORE.z2, 0, STORE.h, mStoreOut, mStoreIn);
{ const w = STORE.x2 - STORE.x1 + .4, d = STORE.z2 - STORE.z1 + .4; const m = new THREE.Mesh(new THREE.BoxGeometry(w, .3, d), [mStoreOut, mStoreOut, mStoreOut, M(0xf0f0ec), mStoreOut, mStoreOut]); m.position.set((STORE.x1 + STORE.x2) / 2, STORE.h + .15, (STORE.z1 + STORE.z2) / 2); m.castShadow = true; storeG.add(m); blockers.push(m); }
slab(STORE.x1, STORE.z1, STORE.x2, STORE.z2, .012, M(0xffffff, { map: T.storeTile, roughness: .35 }), 2);
for (let x = 68; x < 104; x += 6) for (let z = 38; z < 57; z += 6) box(1.6, .05, .5, emissive(0xffffff, 1.2), x, STORE.h - .03, z, storeG, false);
for (const x of [72, 92]) { const l = new THREE.PointLight(0xffffff, 18, 34, 1.1); l.position.set(x, 5.5, 46); storeG.add(l); }
// facade
{ const t = ctex(1024, 200, (g, w, h) => { g.fillStyle = '#1f7a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 120px Segoe UI'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FreshMart', w / 2 - 60, 100); g.font = '80px Segoe UI Emoji'; g.fillText('🛒', w - 150, 100); });
  plane(14, 2.7, new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .5 }), 85, 4.6, 33.88, Math.PI, 0); plane(14, 2.7, new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .5 }), 85, 4.6, 33.88, 0, 0).position.z = 33.89; }
for (const x of [70, 76, 94, 100]) { windowAt(x, 1.8, 33.9, 4, 2.2, '+z', false, { glass: mGlassIn, frame: M(0x1f7a4a) }); }
const storeDoors = [box(3.0, 2.8, .05, M(0xbfe3ff, { transparent: true, opacity: .45, roughness: .05 }), 83.5, 1.4, 34, storeG, false), box(3.0, 2.8, .05, M(0xbfe3ff, { transparent: true, opacity: .45, roughness: .05 }), 86.5, 1.4, 34, storeG, false)];
// shelves with products
const SHELVES = [70, 75, 80, 90, 95, 100];
const prodGeo = new THREE.BoxGeometry(1, 1, 1); const PROD_N = 3200; const products = new THREE.InstancedMesh(prodGeo, M(0xffffff, { roughness: .6 }), PROD_N); products.frustumCulled = false; storeG.add(products);
{ let n = 0; const d = new THREE.Object3D(), c = new THREE.Color(); const palette = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x3498db, 0x9b59b6, 0xe67e22, 0xecf0f1, 0x1abc9c, 0xd35400, 0xc0392b, 0x16a085, 0xf39c12];
  for (const sx of SHELVES) { BB(sx - .5, 0, 42, sx + .5, 2.1, 54, M(0xdedad2, { roughness: .7 }), { col: true, parent: storeG }); for (let lv = 0; lv < 4; lv++) for (const side of [-1, 1]) { BB(sx + side * .52 - .02 * side, .1 + lv * .5, 42, sx + side * .52 + .03 * side, .13 + lv * .5, 54, M(0xb8b4aa), { cast: false, parent: storeG });
    let z = 42.1; while (z < 53.9 && n < PROD_N) { const w = rand(.1, .22), h = rand(.15, .36); d.position.set(sx + side * .38, .13 + lv * .5 + h / 2, z + w / 2); d.scale.set(rand(.12, .22), h, w); d.updateMatrix(); products.setMatrixAt(n, d.matrix); c.set(pick(palette)); products.setColorAt(n, c); n++; z += w + .02; } } }
  products.count = n; products.instanceMatrix.needsUpdate = true; products.instanceColor.needsUpdate = true; }
// aisle signs
[['PRODUCE', 72], ['SPICES & SAUCES', 80], ['FROZEN & SNACKS', 90], ['HOME & GIFTS', 100]].forEach(([t, x]) => { const s = signPlane(t, 3.2, .55, '#1f7a4a', '#ffffff', 'bold 44px Segoe UI', x, 3.6, 41.6, 0, storeG, .3); });
signPlane('MEAT & SEAFOOD', 5, .6, '#8a1f1f', '#ffffff', 'bold 44px Segoe UI', 80, 3.8, 57.85, Math.PI, storeG, .3);
// produce bins
for (let i = 0; i < 6; i++) { const x = 67.5 + i * 2.2; const bin = BB(x - .9, 0, 36.2, x + .9, .8, 38.4, M(0x8a6a4a), { col: true, parent: storeG }); const fcol = [0x8fcf5a, 0xfaf6ea, 0x3f8a2a, 0xe0703a, 0xf2e04a, 0xd63b2f][i];
  for (let k = 0; k < 26; k++) sph(rand(.06, .09), M(fcol, { roughness: .5 }), x + rand(-.75, .75), .85 + rand(0, .1), rand(36.4, 38.2), storeG, 8, 6); }
// meat counter (back)
BB(68, 0, 56, 102, 1.0, 57.3, M(0xe8e8e8), { col: true, parent: storeG }); box(34, .5, .03, M(0xcfe6ff, { transparent: true, opacity: .35 }), 85, 1.25, 56.02, storeG, false);
for (let i = 0; i < 40; i++) box(rand(.2, .35), .06, rand(.15, .25), M(pick([0xe8a090, 0xff8f6b, 0xf3c3b5, 0xc96b6b, 0xf4efe0])), 69 + i * .8, 1.03, 56.6, storeG);
// checkouts
const CHECKOUTS = [[93.5, 37.6], [98.5, 37.6]];
for (const [x, z] of CHECKOUTS) { BB(x - 1.6, 0, z - .35, x + 1.6, .9, z + .35, M(0x2a2a2e), { col: true, parent: storeG }); box(3.0, .02, .5, M(0x111111), x, .91, z, storeG); box(.4, .35, .3, M(0x333333), x - 1.2, 1.1, z, storeG); box(.35, .22, .02, emissive(0x3fff8a, .8), x - 1.2, 1.25, z - .16, storeG); }
// parked cars
const parkedCars = [];
for (const [x, z, col, r] of [[58.5, 30, 0xd84a3b, 0], [64.5, 30, 0xf2f2f2, 0], [73.5, 30, 0x2a2a2e, Math.PI], [103.5, 30, 0x3b7dd8, 0], [109.5, 30, 0xf2c230, Math.PI], [-96, 27, 0x6a8a5a, 0]]) { const c = makeCar(col); c.g.position.set(x, 0, z); c.g.rotation.y = r; scene.add(c.g); addCol(x - 1, x + 1, z - 2.2, z + 2.2, 0, 1.6); parkedCars.push(c); }
P = scene;

// ===================== CLINIC (x -110..-84, z 32..50) =====================
const clinicG = new THREE.Group(); scene.add(clinicG); P = clinicG;
const CLINIC = { x1: -110, x2: -84, z1: 32, z2: 50, h: 4.2, door: [-98, -96] };
slab(-112, 24, -82, 32, .022, mAsphalt, 3);
const mClinicOut = M(0xe8dcc8, { roughness: .9 }), mClinicIn = M(0xf3ece4, { roughness: .9 }), mOffice = M(0xe6ddf0, { roughness: .9 });
wall(CLINIC.x1, CLINIC.z1, CLINIC.door[0], CLINIC.z1, 0, CLINIC.h, mClinicOut, mClinicIn); wall(CLINIC.door[1], CLINIC.z1, CLINIC.x2, CLINIC.z1, 0, CLINIC.h, mClinicOut, mClinicIn); wall(CLINIC.door[0], CLINIC.z1, CLINIC.door[1], CLINIC.z1, 2.4, CLINIC.h, mClinicOut, mClinicIn);
wall(CLINIC.x1, CLINIC.z2, CLINIC.x2, CLINIC.z2, 0, CLINIC.h, mOffice, mClinicOut);
wall(CLINIC.x1, CLINIC.z1, CLINIC.x1, CLINIC.z2, 0, CLINIC.h, mClinicIn, mClinicOut); wall(CLINIC.x2, CLINIC.z1, CLINIC.x2, CLINIC.z2, 0, CLINIC.h, mClinicOut, mClinicIn);
wall(CLINIC.x1, 40, -100, 40, 0, CLINIC.h, mOffice, mClinicIn); wall(-98, 40, CLINIC.x2, 40, 0, CLINIC.h, mOffice, mClinicIn); wall(-100, 40, -98, 40, 2.3, CLINIC.h, mOffice, mClinicIn);
{ const m = new THREE.Mesh(new THREE.BoxGeometry(26.4, .3, 18.4), [mClinicOut, mClinicOut, M(0x6e5a4a), mCeil, mClinicOut, mClinicOut]); m.position.set(-97, CLINIC.h + .15, 41); m.castShadow = true; clinicG.add(m); blockers.push(m); }
slab(-110, 32, -84, 40, .012, M(0xffffff, { map: T.tile, roughness: .4 }), 1.5); slab(-110, 40, -84, 50, .012, mFloorWood, 3);
for (const [x, z] of [[-97, 36], [-97, 45]]) { const l = new THREE.PointLight(0xfff0dc, 10, 18, 1.2); l.position.set(x, 3.8, z); clinicG.add(l); cyl(.35, .35, .04, emissive(0xfff2d6), x, 4.17, z, clinicG, 20); }
{ const t = ctex(1024, 220, (g, w, h) => { g.fillStyle = '#fdf6ec'; g.fillRect(0, 0, w, h); ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 8, w, 8); }); g.fillStyle = '#5b2a6e'; g.font = 'bold 72px Georgia'; g.textAlign = 'center'; g.fillText('Rainbow Bridge Counseling', w / 2, 120); g.font = 'italic 34px Georgia'; g.fillStyle = '#7a4a2a'; g.fillText('LGBTQ+ Affirming Therapy  •  Dr. Mom, PsyD', w / 2, 180); });
  plane(12, 2.6, new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 }), -97, 3.1, 31.88, Math.PI, 0); }
windowAt(-104, 1.6, 31.9, 3, 1.6, '-z', false, { parent: clinicG }); windowAt(-90, 1.6, 31.9, 3, 1.6, '-z', false, { parent: clinicG });
// lobby: reception desk, chairs, plants
BB(-106, 0, 35.5, -102, 1.05, 36.3, M(0xb8875a), { col: true }); for (let i = 0; i < 4; i++) chair(-91 + i * .9, 38.8, Math.PI);
// office: therapist armchair, client couch, flags, art
const mArm = M(0x7a5a8a, { roughness: .9 });
BB(-91.5, 0, 44.3, -90.6, .45, 45.7, mArm, { col: true }); BB(-90.7, .45, 44.3, -90.5, 1.1, 45.7, mArm);
const mCouch = M(0x3a7a8a, { roughness: .95 }); BB(-101, 0, 43.5, -100, .45, 46.5, mCouch, { col: true }); BB(-101.2, .45, 43.5, -100.9, 1.0, 46.5, mCouch);
BB(-97.4, 0, 44.4, -95.6, .4, 45.6, mWoodLight, { col: true }); cyl(.05, .05, .2, M(0x9fd3ff, { transparent: true, opacity: .6 }), -96.8, .5, 45); box(.25, .06, .15, M(0xf0f0f0), -96, .43, 44.8);
for (const [x, z] of [[-108.5, 48.5], [-85.5, 48.5]]) { cyl(.22, .18, .45, M(0xd8c8a0), x, .22, z); sph(.4, M(0x4a8a3a, { flatShading: true }), x, .9, z, clinicG, 8, 6); }
{ const pf = ctex(192, 120, g => { ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 20, 192, 20); }); });
  const tf = ctex(192, 120, g => { ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 24, 192, 24); }); });
  plane(1.5, .95, M(0xffffff, { map: pf }), -99, 2.4, 49.88, Math.PI); plane(1.5, .95, M(0xffffff, { map: tf }), -95, 2.4, 49.88, Math.PI);
  plane(1.2, .8, M(0xffffff, { map: ctex(256, 170, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b2a6e'; g.font = 'bold 26px Georgia'; g.textAlign = 'center'; g.fillText('You are', w / 2, 60); g.fillText('valid & loved', w / 2, 100); g.font = '40px Segoe UI Emoji'; g.fillText('🌈', w / 2, 150); }) }), -109.88, 2.0, 45, Math.PI / 2);
  plane(.9, .65, M(0xffffff, { map: ctex(256, 190, (g, w, h) => { g.fillStyle = '#fdf6ec'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#3a2730'; g.textAlign = 'center'; g.font = 'italic 18px Georgia'; g.fillText('Doctor of Psychology', w / 2, 60); g.font = 'bold 20px Georgia'; g.fillText('PsyD — Clinical Psychology', w / 2, 100); g.font = '14px Georgia'; g.fillText('Specialty: LGBTQ+ Mental Health', w / 2, 140); }) }), -84.12, 2.0, 45, -Math.PI / 2); }
P = scene;

// ===================== WESTBROOK UNIVERSITY CAMPUS (x 190..290, z 26..110) =====================
const campusG = new THREE.Group(); scene.add(campusG); P = campusG;
const CAMPUS = { x1: 188, x2: 292, z1: 26, z2: 112 };
slab(236, 24, 244, 106, .02, mConc, 2); slab(214, 66, 266, 72, .021, mConc, 2); slab(214, 46, 266, 52, .021, mConc, 2); slab(214, 84, 266, 90, .021, mConc, 2);
for (const x of [236, 244]) { BB(x - .6, 0, 25.4, x + .6, 6.5, 26.6, mBrick, { col: true }); } BB(235.4, 6.5, 25.4, 244.6, 7.6, 26.6, mBrick);
signPlane('WESTBROOK UNIVERSITY', 8.6, .9, '#7a1f2b', '#f4d77a', 'bold 62px Georgia', 240, 7.05, 26.62, 0, campusG);
function campusBuilding(x1, z1, x2, z2, h, name, doorSide, doorZ, color = mBrick) {
  BB(x1, 0, z1, x2, h, z2, color, { col: true, block: true, uv: 3 });
  const roof = BB(x1 - .3, h, z1 - .3, x2 + .3, h + .4, z2 + .3, M(0x5a5a62));
  const fx = doorSide > 0 ? x2 + .02 : x1 - .02, ry = doorSide > 0 ? Math.PI / 2 : -Math.PI / 2;
  for (let fl = 0; fl < Math.floor(h / 3.2); fl++) for (let z = z1 + 2; z < z2 - 1; z += 3) { if (fl === 0 && Math.abs(z - doorZ) < 2.5) continue; windowAt(fx, 1.8 + fl * 3.2, z, 1.4, 1.6, doorSide > 0 ? '+x' : '-x', false, { mullions: 2, frame: M(0xf4ead0) }); }
  BB(Math.min(fx, fx + doorSide * .3) - .02, 0, doorZ - 1.2, Math.max(fx, fx + doorSide * .3) + .02, 2.8, doorZ + 1.2, M(0x3a2a20));
  plane(2.2, 2.6, M(0x2b3d52, { roughness: .1, metalness: .5 }), fx + doorSide * .33, 1.3, doorZ, ry, 0);
  signPlane(name, 6, .8, '#f4ead0', '#7a1f2b', 'bold 48px Georgia', fx + doorSide * .35, 3.4, doorZ, ry, campusG);
  if (name === 'LIBRARY') for (let z = doorZ - 4; z <= doorZ + 4; z += 2) cyl(.35, .35, h - .5, M(0xf4ead0), fx + doorSide * 1.2, (h - .5) / 2, z, campusG, 12);
}
campusBuilding(196, 38, 214, 62, 9.6, 'HAMILTON HALL', 1, 50); campusBuilding(196, 75, 214, 100, 12.8, 'MAPLE DORMS', 1, 87, M(0xffffff, { map: T.brick, color: 0xe8d8c8 }));
campusBuilding(266, 75, 286, 100, 9.6, 'LIBRARY', -1, 87, M(0xe8e0d0, { roughness: .9 })); campusBuilding(266, 38, 286, 62, 9.6, 'STUDENT CENTER', -1, 50);
// fountain
cyl(3, 3.2, .6, M(0xd8d2c8), 240, .3, 68, campusG, 32); cyl(2.7, 2.7, .05, M(0x6fb8e0, { roughness: .1, metalness: .2, transparent: true, opacity: .85 }), 240, .58, 68, campusG, 32); cyl(.3, .4, 1.8, M(0xd8d2c8), 240, .9, 68, campusG, 12); addCol(237, 243, 65, 71, 0, 1);
const fountainJet = cyl(.06, .2, 1.2, M(0xbfe8ff, { transparent: true, opacity: .55 }), 240, 2.3, 68, campusG, 10);
// benches & trees & lamps
function bench(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; campusG.add(g); box(1.8, .06, .45, mWoodLight, 0, .45, 0, g); box(1.8, .4, .05, mWoodLight, 0, .7, -.2, g); for (const s of [-.8, .8]) box(.06, .45, .45, mBlack, s, .22, 0, g); addCol(x - .9, x + .9, z - .3, z + .3, 0, 1); }
bench(228, 86, Math.PI / 2); bench(252, 86, -Math.PI / 2); bench(228, 60, Math.PI / 2); bench(252, 60, -Math.PI / 2); bench(232, 72, 0);
for (const [x, z] of [[222, 40], [258, 40], [222, 78], [258, 78], [222, 104], [258, 104], [230, 96], [250, 96], [205, 30], [275, 30], [205, 108], [275, 108]]) tree(x, z, 1.6, Math.random() < .5 ? 1 : 0, campusG);
for (let z = 32; z < 104; z += 12) for (const x of [234.6, 245.4]) { cyl(.05, .07, 3.5, mBlack, x, 1.75, z, campusG, 8); sph(.18, emissive(0xfff2c0, 1), x, 3.6, z, campusG, 10, 8); }
// protest props (posters show when the rally is happening)
const protestG = new THREE.Group(); protestG.visible = false; campusG.add(protestG);
const SIGNS = ['FUND MENTAL HEALTH SERVICES', 'LOWER TUITION NOW', 'CLIMATE ACTION NOW', 'EDUCATION IS A RIGHT', 'PROTECT OUR PLANET', 'STUDENTS UNITED', 'EVERYONE BELONGS HERE', 'MORE COUNSELORS ON CAMPUS'];
function signTex(text, col) { return ctex(256, 180, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = '#222'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 30px Segoe UI'; const words = text.split(' '); let line = '', lines = []; for (const wd of words) { if ((line + ' ' + wd).trim().length > 12) { lines.push(line.trim()); line = wd; } else line += ' ' + wd; } lines.push(line.trim()); lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 36)); }); }
const stage = BB(236, 0, 54, 244, .5, 57, M(0x7a1f2b), { col: true, parent: protestG });
const banner = signPlane('WESTBROOK STUDENTS FOR A BETTER CAMPUS — PEACEFUL RALLY', 8, .8, '#ffffff', '#7a1f2b', 'bold 34px Segoe UI', 240, 3.0, 57.2, Math.PI, protestG);
cyl(.04, .04, 3, mBlack, 236.2, 1.5, 57.2, protestG); cyl(.04, .04, 3, mBlack, 243.8, 1.5, 57.2, protestG);
P = scene;

// ===================== TRAFFIC & SHUTTLE =====================
const traffic = [];
for (let i = 0; i < 6; i++) { const east = i % 2 === 0; const c = makeCar(pick([0xd84a3b, 0x3b7dd8, 0xf2f2f2, 0x2a2a2e, 0x6a8a5a, 0xf2c230, 0x8a6ad8])); c.g.position.set(rand(-180, 300), 0, east ? 21.5 : 17.5); c.g.rotation.y = east ? Math.PI / 2 : -Math.PI / 2; scene.add(c.g); traffic.push({ ...c, east, speed: rand(9, 13), v: 0 }); }
const shuttle = makeCar(0xffffff, { van: true, text: 'WESTBROOK UNIVERSITY SHUTTLE' }); shuttle.g.position.set(5, 0, 17.5); shuttle.g.rotation.y = Math.PI / 2; scene.add(shuttle.g);
const shuttleCol = addCol(2.4, 7.6, 16.4, 18.6, 0, 2);
const suitcases = new THREE.Group(); scene.add(suitcases);
for (const [x, z, c] of [[2.2, 13.4, 0x8a6ad8], [2.6, 13.5, 0x2a2a2e], [5.9, 13.4, 0x6aa86a], [6.3, 13.6, 0xe88aa8]]) { box(.4, .55, .25, M(c, { roughness: .5 }), x, .3, z, suitcases); cyl(.01, .01, .3, mMetal, x, .7, z, suitcases, 4); }
