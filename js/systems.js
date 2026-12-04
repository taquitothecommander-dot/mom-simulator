// ===================== systems.js : characters, movement, chores, dishes, cooking, cleaning, driving, shopping =====================

// ---------- main characters ----------
const momFaces = faceSet({ iris: '#5f86a8', brow: '#b9773f', browW: 9, glasses: true, freckles: true, wrinkles: true, lips: '#a0303a' }, ['smile', 'shock', 'annoyed', 'sad', 'cry']); momFaces.neutral = momFaces.smile;
const mom = makeCharacter({ skin: 0xf2c6ad, shirt: 0x1f5c4a, under: 0xf3efe6, pants: 0x2c3140, hair: 0xd99a5b, curls: true, hairCut: 1.75, faces: momFaces });
const mattFaces = faceSet({ iris: '#5d7690', brow: '#3b2618', browW: 12, stubble: true, happyEyes: true }, ['neutral', 'happy', 'angry', 'shock', 'sad', 'cry']);
const matt = makeCharacter({ skin: 0xe9bc9c, shirt: 0x5b6270, pants: 0x22242a, hair: 0x4a2f1f, fringe: true, kippah: true, shorts: true, socks: true, hood: true, hairCut: 1.55, faces: mattFaces });
const leahFaces = faceSet({ iris: '#6f8fa8', brow: '#2b1a14', browW: 11, lashes: true, lips: '#8a4a55', nosering: true, mark: true, blush: .42, lid: '#e8bfa2' }, ['neutral', 'smile', 'pout', 'annoyed', 'happy', 'shock', 'sad', 'cry', 'sleep']);
const leah = makeCharacter({ skin: 0xecc3a6, shirt: 0x1a1a1e, pants: 0x2a3a5a, hair: 0x2e1d18, long: true, wavy: true, part: true, hoops: true, choker: true, sleeveless: true, hairCut: 1.7, faces: leahFaces, scale: .88 });
const toriFaces = faceSet({ iris: '#6a8a5a', brow: '#a07a4a', browW: 8, lashes: true, freckles: true, lips: '#c0566a' }, ['smile', 'neutral', 'happy', 'annoyed', 'shock', 'sad', 'cry', 'sleep']); toriFaces.neutral = toriFaces.smile;
const tori = makeCharacter({ skin: 0xf6d3bd, shirt: 0x8fbf8a, pants: 0x8fbf8a, hair: 0xd8b56a, curls: true, long: true, dress: true, sleeveless: true, straps: true, hairCut: 1.75, shoe: 0xe8d8c0, faces: toriFaces, scale: .88 });
const sofyaFaces = faceSet({ iris: '#8a5a2e', brow: '#8a6440', browW: 9, lashes: true, lips: '#d4868a', blush: .5, lid: '#f0c8b0' }, ['smile', 'happy', 'annoyed', 'neutral', 'sad', 'cry', 'angry']); sofyaFaces.neutral = sofyaFaces.smile;

const PORT = {
  mom: drawPortrait({ skin: 0xf2c6ad, hair: 0xd99a5b, shirt: 0x1f5c4a, curls: true, bg: '#d8f0e0', bg2: '#5aa080' }, momFaces.smile),
  matt: drawPortrait({ skin: 0xe9bc9c, hair: 0x4a2f1f, shirt: 0x5b6270, kippah: true, bg: '#cfe0ff', bg2: '#5b6ad0' }, mattFaces.neutral),
  leah: drawPortrait({ skin: 0xecc3a6, hair: 0x2e1d18, shirt: 0x1a1a1e, long: true, wavy: true, part: true, hoops: true, choker: true, bg: '#e8d8f0', bg2: '#7a5a9a' }, leahFaces.pout),
  tori: drawPortrait({ skin: 0xf6d3bd, hair: 0xd8b56a, shirt: 0x8fbf8a, curls: true, long: true, bg: '#fff3c4', bg2: '#8fbf8a' }, toriFaces.smile),
  sofya: drawPortrait({ skin: 0xf6d6c0, hair: 0xa8784a, shirt: 0x2a2630, long: true, wavy: true, part: true, pendant: true, highlights: '#e8c890', bg: '#ffe2a8', bg2: '#f0a060' }, sofyaFaces.smile),
};
registerVoice('mom', { name: 'Mom', female: true, cali: true, slot: 0, pitch: .97, rate: .99, portrait: PORT.mom });
registerVoice('matt', { name: 'Matthew', female: false, slot: 0, pitch: 1.35, rate: 1.12, portrait: PORT.matt });
registerVoice('leah', { name: 'Leah', female: true, cali: true, slot: 1, pitch: 1.15, rate: 1.05, portrait: PORT.leah });
registerVoice('tori', { name: 'Tori', female: true, cali: true, slot: 2, pitch: 1.3, rate: 1.13, portrait: PORT.tori });
registerVoice('sofya', { name: 'Sofya', female: true, cali: true, slot: 3, pitch: 1.12, rate: .97, portrait: PORT.sofya });
registerVoice('narrator', { name: '', female: true, slot: 0, pitch: 1, rate: 1.05, portrait: null });
function npcVoice(id, name, look, female, pitch = 1, rate = 1, slot = 1) { registerVoice(id, { name, female, slot, pitch, rate, portrait: drawPortrait({ skin: look.skin, hair: look.hair, shirt: look.shirt, long: look.long, curls: look.curls, bg: '#eee', bg2: '#999' }, look.faces.smile) }); }

for (const c of [mom, matt, leah, tori]) scene.add(c.root);
const actors = {
  mom: { id: 'mom', name: 'Mom', role: 'Psychologist & super-mom', ch: mom, pos: new V3(1.5, 0, 9.5), facing: Math.PI, vy: 0, speed: 0, walkT: 0, unlocked: true, money: 60 },
  matt: { id: 'matt', name: 'Matthew', role: 'CEO of NeuralNest AI (allegedly)', ch: matt, pos: new V3(6.4, 0, -11.7), facing: 0, vy: 0, speed: 0, walkT: 0, unlocked: true, money: 0, seated: true },
  leah: { id: 'leah', name: 'Leah', role: 'Westbrook freshman', ch: leah, pos: new V3(3.0, 0, 12.4), facing: Math.PI, vy: 0, speed: 0, walkT: 0, unlocked: false, money: 40 },
  tori: { id: 'tori', name: 'Tori', role: 'Westbrook freshman', ch: tori, pos: new V3(5.4, 0, 12.4), facing: Math.PI, vy: 0, speed: 0, walkT: 0, unlocked: false, money: 40 },
};
let active = actors.mom;
for (const k in actors) registerSpeaker(k, actors[k].ch.head);
function seatMatt() { const a = actors.matt; a.seated = true; chairG.add(matt.root); matt.root.position.set(0, -.4, .06); matt.root.rotation.set(0, 0, 0); sitPose(matt); chairCol.y2 = 1.8; }
function unseatMatt() { const a = actors.matt; a.seated = false; scene.add(matt.root); a.pos.set(6.4, 0, -11.75); a.facing = 0; a.vy = 0; chairCol.y2 = 1.0; chairG.rotation.y = Math.PI; }
seatMatt();

// ---------- movement / physics ----------
const R = .28;
function groundAt(x, z, y) {
  const c = [0];
  if (x > 9.2 && x < 10.4 && z > EST.z1 && z < EST.z0) { const i = Math.min(EST.n - 1, Math.floor((EST.z0 - z) / EST.dz)); c.push((i + 1) * EST.rise); }
  if (x > 3 && x < 10.4 && z > 0 && z <= EST.z1 + .001) c.push(3.05);
  if (x > IST.x1 - .1 && x < IST.x2 && z < IST.z0 && z > IST.z1) { const i = Math.min(IST.n - 1, Math.floor((IST.z0 - z) / IST.dz)); c.push((i + 1) * IST.rise); }
  if (x > -3 && x < 9 && z > -14 && z < 0 && !(x < -1.8 && z > -5.2 && z < -1.0)) c.push(F2);
  if (x > 236 && x < 244 && z > 54 && z < 57) c.push(.5);
  let best = 0; for (const h of c) if (h <= y + .5 && h > best) best = h; return best;
}
function collide(p, ignore) { for (let it = 0; it < 2; it++) for (const c of colliders) { if (c === ignore || p.y + 1.7 < c.y1 || p.y + .3 > c.y2) continue;
  const cx = clamp(p.x, c.x1, c.x2), cz = clamp(p.z, c.z1, c.z2); const dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
  if (d2 < R * R) { if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * R; p.z = cz + dz / d * R; } else { const pen = [p.x - c.x1, c.x2 - p.x, p.z - c.z1, c.z2 - p.z]; const m = Math.min(...pen); if (m === pen[0]) p.x = c.x1 - R; else if (m === pen[1]) p.x = c.x2 + R; else if (m === pen[2]) p.z = c.z1 - R; else p.z = c.z2 + R; } } } }
function indoorInfo(p) {
  if (p.x > -3 && p.x < 9 && p.z > -14 && p.z < 0) return p.y < 1.6 ? { f: 0, c: 3 } : { f: F2, c: 6 };
  if (p.x > STORE.x1 && p.x < STORE.x2 && p.z > STORE.z1 && p.z < STORE.z2) return { f: 0, c: STORE.h };
  if (p.x > CLINIC.x1 && p.x < CLINIC.x2 && p.z > CLINIC.z1 && p.z < CLINIC.z2) return { f: 0, c: CLINIC.h };
  return null;
}
const inMattRoom = p => p.x > 3 && p.x < 9 && p.z > -14 && p.z < -6 && p.y < 1.6;
function moveActor(a, dir, wantSpeed, dt) {
  a.speed += (wantSpeed - a.speed) * Math.min(1, dt * 10);
  if (dir) { a.facing = lerpAngle(a.facing, Math.atan2(dir.x, dir.z), Math.min(1, dt * 12)); a.dir = dir.clone(); }
  if (a.speed > .01 && a.dir) { const p = a.pos; const np = { x: p.x + a.dir.x * a.speed * dt, z: p.z + a.dir.z * a.speed * dt, y: p.y }; collide(np); p.x = np.x; p.z = np.z; }
  const g = groundAt(a.pos.x, a.pos.z, a.pos.y);
  if (a.pos.y > g + .02) { a.vy -= 18 * dt; a.pos.y = Math.max(g, a.pos.y + a.vy * dt); } else { a.vy = 0; a.pos.y += (g - a.pos.y) * Math.min(1, dt * 18); }
}

// ---------- carried meal & helpers ----------
function makeMeal(colors) { const g = new THREE.Group(); cyl(.15, .12, .025, mWhite, 0, 0, 0, g, 24); const cs = colors || [0x9bc53d, 0xf2e2c0, 0xe5a65a, 0x5a9e3a, 0xd94c3a, 0xf2e2c0]; for (let i = 0; i < 7; i++) { const s = sph(rand(.035, .05), M(cs[i % cs.length]), rand(-.07, .07), .03, rand(-.07, .07), g, 8, 6); s.scale.y = .6; } return g; }
let carried = makeMeal(); carried.visible = false; mom.hips.add(carried); carried.position.set(0, .2, .38);
const deskMeal = makeMeal(); deskMeal.visible = false; scene.add(deskMeal);
const steamTex = ctex(64, 64, g => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const steam = []; for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: .5 })); s.scale.setScalar(.12); carried.add(s); steam.push({ s, t: i * .3 }); }

// ===================== CHORE STATE =====================
const state = {
  clock: 7 * 60 + 30, dishes: { washed: 0, putAway: false, putting: false }, food: 'none', meal: null, fed: false,
  clean: { phase: 'trash', tool: null, initial: 0 }, mattBusy: 0, tantrum: 0, eating: 0, enteredRoom: false, mattMsgT: 3,
  sentOff: false, therapy: false, deals: 0, sofya: false, mattBought: false, mattGift: false, teddy: false,
  leah: 0, tori: 0, protestDone: { leah: false, tori: false }, cart: [], won: false, finale: false,
};
const inventory = { chicken: 1, broccoli: 1, burger: 1, friedchicken: 1, fries: 1, mac: 1, salt: 99, garlic: 1, butter: 2 };

// ---------- trash ----------
const trash = []; const trashNames = { pizza: 'pizza box', can: 'energy drink can', bottle: 'soda bottle', chips: 'chip bag', clothes: 'dirty clothes', sock: 'crusty sock', paper: 'crumpled paper', noodle: 'old noodle cup', plate: 'moldy plate', spill: 'thrown food' };
const pizzaTex = ctex(128, 128, (g, w, h) => { g.fillStyle = '#c79a63'; g.fillRect(0, 0, w, h); speckle(g, w, h, 800, .15, 2); g.fillStyle = '#c0392b'; g.font = 'bold 28px Segoe UI'; g.textAlign = 'center'; g.fillText('PIZZA', 64, 58); g.fillStyle = 'rgba(120,70,20,.4)'; g.beginPath(); g.arc(90, 100, 16, 0, 7); g.fill(); });
function makeTrash(type) { const g = new THREE.Group();
  switch (type) {
    case 'pizza': { const b = new THREE.Mesh(new THREE.BoxGeometry(.42, .05, .42), [M(0xc79a63), M(0xc79a63), M(0xffffff, { map: pizzaTex }), M(0xc79a63), M(0xc79a63), M(0xc79a63)]); b.position.y = .025; b.castShadow = true; g.add(b); break; }
    case 'can': cyl(.033, .033, .12, M(pick([0x37c837, 0x111111, 0x2a6bff]), { metalness: .6, roughness: .3 }), 0, .033, 0, g).rotation.z = Math.PI / 2; break;
    case 'bottle': cyl(.04, .045, .25, M(0x3fa65a, { transparent: true, opacity: .7, roughness: .1 }), 0, .045, 0, g).rotation.z = Math.PI / 2; break;
    case 'chips': { const c = box(.22, .05, .3, M(pick([0xf2c230, 0xd62828, 0x2b7de9]), { metalness: .4, roughness: .3 }), 0, .03, 0, g); c.rotation.set(.1, 0, .15); c.scale.set(1, .7, 1); break; }
    case 'clothes': for (let i = 0; i < 3; i++) { const s = sph(rand(.14, .2), M(pick([0x3b5b92, 0x8a8a8a, 0x222222, 0xb03a2e, 0x2e7d32]), { roughness: 1 }), rand(-.15, .15), .05, rand(-.15, .15), g, 10, 8); s.scale.set(1, .3, 1.3); } break;
    case 'sock': { const s = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .14, 4, 8), M(0xd9d4c5, { roughness: 1 })); s.rotation.z = Math.PI / 2; s.position.y = .035; g.add(s); break; }
    case 'paper': for (let i = 0; i < 2; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(.06, 0), M(0xf5f5f0, { flatShading: true })); p.position.set(rand(-.12, .12), .05, rand(-.12, .12)); g.add(p); } break;
    case 'noodle': cyl(.055, .04, .11, M(0xffffff), 0, .055, 0, g); cyl(.056, .05, .03, M(0xd62828), 0, .08, 0, g); break;
    default: if (type === 'plate') cyl(.14, .11, .02, mWhite, 0, .01, 0, g, 20); for (let i = 0; i < 5; i++) { const s = sph(rand(.04, .08), M(i % 2 ? 0xc8471f : 0xf3d27a, { roughness: .6 }), rand(-.12, .12), .02, rand(-.12, .12), g, 8, 6); s.scale.y = .4; }
  }
  g.rotation.y = rand(0, Math.PI * 2); return g; }
function addTrash(type, x, y, z) { const g = makeTrash(type); g.position.set(x, y, z); scene.add(g); const t = { type, g, pos: new V3(x, y, z), alive: true }; trash.push(t);
  addInter({ pos: new V3(x, 0, z), r: .95, who: ['mom'], label: () => `<kbd>E</kbd> Bag the ${trashNames[type]}`, active: () => t.alive, onDone: () => pickTrash(t) }); return t; }
for (const [x, z, type, y] of TRASH_SPOTS) addTrash(type, x, y || 0, z);
state.clean.initial = trash.length;
const trashBag = sph(.14, M(0x1a1a1a, { roughness: .4 }), 0, -.38, 0, mom.arms.l.el, 10, 8); trashBag.visible = false; let bagCount = 0;
function pickTrash(t) { t.alive = false; const start = t.g.position.clone(); sfx.pop(rand(450, 650));
  tween(.35, k => { const e = new V3(); trashBag.getWorldPosition(e); t.g.position.lerpVectors(start, e, k); t.g.position.y += Math.sin(k * Math.PI) * .5; t.g.scale.setScalar(1 - k * .8); }, () => { scene.remove(t.g); bagCount++; trashBag.scale.setScalar(1 + bagCount * .05); });
  assignFlies(); const left = trash.filter(x => x.alive).length;
  if (state.clean.phase === 'trash' && left === 0) { state.clean.phase = 'sweep'; trashBag.visible = false; toast('🗑️ All trash bagged! The flies are gone.<br><small>Next: grab the <b>broom</b> from the blue cleaning cart outside his door.</small>', 5); sayAs('mom', 'Okay! Trash is done. Now let me sweep this floor.', 3); sfx.chime(); }
  else if (left % 5 === 0 && left) toast(`🗑️ ${left} pieces of trash left`); refreshHUD(); }

// flies (visual only — no sound)
const flies = []; { const fb = M(0x111111, { roughness: .3 }), fw = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, side: THREE.DoubleSide });
  for (let i = 0; i < 24; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.018, 6, 4), fb); b.scale.set(1, 1, 1.5); g.add(b); const w1 = new THREE.Mesh(new THREE.PlaneGeometry(.035, .018), fw); w1.position.set(.02, .012, 0); const w2 = w1.clone(); w2.position.x = -.02; g.add(w1, w2); scene.add(g); flies.push({ g, w1, w2, target: null, ph: rand(0, 10), r: rand(.2, .55), sp: rand(1.5, 3.5), h: rand(.2, .7) }); } }
function assignFlies() { const alive = trash.filter(t => t.alive && t.pos.x > 3 && t.pos.z < -6); flies.forEach((f, i) => { const n = Math.ceil(flies.length * Math.min(1, alive.length / 14)); if (!alive.length || i >= n) { f.target = null; f.g.visible = false; return; } f.g.visible = true; if (!f.target || !f.target.alive) f.target = pick(alive); }); }
assignFlies();
const stinkTex = ctex(64, 128, g => { g.strokeStyle = 'rgba(140,200,60,.9)'; g.lineWidth = 4; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); for (let y = 120; y > 8; y -= 4) { const x = 12 + k * 20 + Math.sin(y * .12 + k) * 6; y === 120 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } });
const stinks = []; for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: stinkTex, transparent: true, depthWrite: false })); s.scale.set(.3, .6, 1); scene.add(s); stinks.push({ s, t: rand(0, 2), src: null }); }

// ===================== DISHES (first person: scrub → dry → put away) =====================
const dish = { plate: null, phase: 'scrub', idx: -1, down: false, last: null, cur: null, init: 0, covT: 0 };
{ const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 256; return c; };
  dish.base = mk(); dish.dirt = mk(); dish.water = mk(); dish.foam = mk();
  const g = dish.base.getContext('2d'); const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.75, '#f4f2ec'); gr.addColorStop(.8, '#e6e2d8'); gr.addColorStop(1, '#f8f6f0'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill(); g.strokeStyle = '#3a6ab8'; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke();
  dish.disp = ctex(256, 256, () => { });
  const grp = new THREE.Group(); grp.position.set(0, 1.0, -13.62); grp.rotation.x = .55; grp.visible = false; scene.add(grp);
  cyl(.14, .105, .022, mWhite, 0, 0, 0, grp, 40); const top = new THREE.Mesh(new THREE.CircleGeometry(.135, 48), new THREE.MeshStandardMaterial({ map: dish.disp, roughness: .25 })); top.rotation.x = -Math.PI / 2; top.position.y = .0115; grp.add(top);
  dish.grp = grp; dish.top = top;
  const sp = new THREE.Group(); box(.07, .03, .045, M(0xf2d24a, { roughness: 1 }), 0, 0, 0, sp); box(.07, .012, .045, M(0x2e8a3a, { roughness: 1 }), 0, .02, 0, sp); sp.visible = false; scene.add(sp); dish.sponge = sp;
  const towelTex = ctex(64, 64, g => { g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#5aa0d8'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 6, 64); g.fillRect(0, i, 64, 6); } });
  const tw = new THREE.Mesh(new THREE.PlaneGeometry(.18, .13, 8, 6), M(0xffffff, { map: towelTex, side: THREE.DoubleSide, roughness: 1 })); tw.visible = false; scene.add(tw); dish.towel = tw; dish.towelBase = tw.geometry.attributes.position.array.slice(); }
const covC = document.createElement('canvas'); covC.width = covC.height = 32; const covG = covC.getContext('2d', { willReadFrequently: true });
function coverage(layer) { covG.clearRect(0, 0, 32, 32); covG.drawImage(layer, 0, 0, 32, 32); const d = covG.getImageData(0, 0, 32, 32).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 70) n++; return n; }
function drawDirt() { const g = dish.dirt.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 256, 256); g.save(); g.beginPath(); g.arc(128, 128, 122, 0, 7); g.clip();
  for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(${rand(150, 190) | 0},${rand(50, 80) | 0},25,.92)`; g.beginPath(); g.ellipse(rand(50, 206), rand(50, 206), rand(16, 36), rand(9, 20), rand(0, 3), 0, 7); g.fill(); }
  for (let i = 0; i < 50; i++) { g.fillStyle = pick(['#8a5a2a', '#c8a060', '#5a3a1a', '#e0c070']); g.fillRect(rand(30, 226), rand(30, 226), rand(2, 6), rand(2, 6)); }
  g.strokeStyle = 'rgba(200,170,90,.7)'; g.lineWidth = 12; g.beginPath(); g.arc(128 + rand(-20, 20), 128 + rand(-20, 20), rand(40, 70), rand(0, 3), rand(3, 6)); g.stroke();
  for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(240,190,60,.9)'; g.beginPath(); g.arc(rand(60, 196), rand(60, 196), rand(7, 13), 0, 7); g.fill(); } g.restore();
  dish.foam.getContext('2d').clearRect(0, 0, 256, 256); dish.water.getContext('2d').clearRect(0, 0, 256, 256); }
function drawWater() { const g = dish.water.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 256, 256); g.save(); g.beginPath(); g.arc(128, 128, 122, 0, 7); g.clip(); g.fillStyle = 'rgba(150,200,240,.25)'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { const x = rand(20, 236), y = rand(20, 236), r = rand(3, 9); g.fillStyle = 'rgba(140,190,235,.75)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .3, 0, 7); g.fill(); } g.restore(); }
function composePlate() { const g = dish.disp.userData.g; g.clearRect(0, 0, 256, 256); g.drawImage(dish.base, 0, 0); g.drawImage(dish.dirt, 0, 0); g.drawImage(dish.foam, 0, 0); g.drawImage(dish.water, 0, 0); dish.disp.needsUpdate = true; }
function stamp(layer, x, y, r, a) { const g = layer.getContext('2d'); g.globalCompositeOperation = 'destination-out'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.6, `rgba(0,0,0,${a * .8})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
function openDish() { if (state.dishes.washed >= 6) return; mode = 'dish'; document.exitPointerLock?.(); mom.root.visible = false; $('dishUI').classList.remove('hidden'); nextPlate(); }
function nextPlate() { dish.idx = 5 - state.dishes.washed; plates[dish.idx].visible = false; drawDirt(); composePlate(); dish.grp.visible = true; dish.grp.scale.setScalar(1); dish.phase = 'scrub'; dish.init = coverage(dish.dirt); updDishUI(0); }
function closeDish() { mode = 'walk'; mom.root.visible = true; $('dishUI').classList.add('hidden'); dish.grp.visible = false; dish.sponge.visible = dish.towel.visible = false; water.visible = false; if (state.dishes.washed < 6 && dish.idx >= 0) plates[dish.idx].visible = true; inputCooldown = .3; }
function updDishUI(pct) { const t = $('dishTitle'), tip = $('dishTip'); $('dishBar').style.width = (pct * 100) + '%';
  t.textContent = `Plate ${state.dishes.washed + 1} of 6 — ` + (dish.phase === 'scrub' ? '🧽 SCRUB IT CLEAN' : dish.phase === 'rinse' ? '🚿 Rinsing…' : '🧻 DRY IT WITH THE TOWEL');
  tip.textContent = dish.phase === 'scrub' ? 'Hold the left mouse button and rub the sponge over every dirty spot. Some spots need a lot of scrubbing!' : dish.phase === 'dry' ? 'Hold the mouse and wipe away every water droplet.' : ''; }
canvas.addEventListener('mousedown', e => { if (e.button === 0) { dish.down = true; cookS.down = true; } });
addEventListener('mouseup', () => { dish.down = false; cookS.down = false; dish.last = null; cookS.last = null; });
addEventListener('mousemove', e => { const n = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); dish.cur = n; cookS.cur = n; });
const rc = new THREE.Raycaster();
function updateDish(dt, t) {
  camera.position.lerp(new V3(0, 1.62, -12.98), Math.min(1, dt * 6)); camera.lookAt(0, .98, -13.62);
  if (dish.phase === 'rinse') { water.visible = true; sfx.set('water', true, .12); return; }
  const tool = dish.phase === 'scrub' ? dish.sponge : dish.towel; tool.visible = true; (dish.phase === 'scrub' ? dish.towel : dish.sponge).visible = false;
  water.visible = dish.phase === 'scrub' && dish.down; if (water.visible) sfx.set('water', true, .08);
  if (!dish.cur) return; rc.setFromCamera(dish.cur, camera); const hit = rc.intersectObject(dish.top)[0];
  if (hit) { const n = new V3(0, 1, 0).applyQuaternion(dish.grp.quaternion); tool.position.copy(hit.point).addScaledVector(n, .02 + (dish.down ? Math.sin(t * 40) * .004 : .03)); tool.quaternion.copy(dish.grp.quaternion); if (tool === dish.towel) { tool.rotateX(-Math.PI / 2); tool.rotateZ(Math.sin(t * 9) * .3); const p = tool.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(dish.towelBase[i * 3] * 30 + t * 8) * .006); p.needsUpdate = true; } }
  if (dish.down && hit) { const px = hit.uv.x * 256, py = (1 - hit.uv.y) * 256; const cur = { x: px, y: py }; const last = dish.last || cur; const dist = Math.hypot(cur.x - last.x, cur.y - last.y); const steps = Math.max(1, Math.ceil(dist / 4));
    for (let s = 0; s <= steps; s++) { const x = last.x + (cur.x - last.x) * s / steps, y = last.y + (cur.y - last.y) * s / steps;
      if (dish.phase === 'scrub') { if (dist > .5) stamp(dish.dirt, x, y, 20, .2); const fg = dish.foam.getContext('2d'); fg.fillStyle = 'rgba(255,255,255,.35)'; fg.beginPath(); fg.arc(x + rand(-6, 6), y + rand(-6, 6), rand(4, 10), 0, 7); fg.fill(); }
      else if (dist > .5) stamp(dish.water, x, y, 26, .6); }
    dish.last = cur; if (dist > 1) { sfx.set('scrub', true, dish.phase === 'scrub' ? .09 : .04); if (dish.phase === 'scrub' && Math.random() < .5) { const b = new THREE.Mesh(new THREE.SphereGeometry(rand(.006, .014), 6, 4), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .8, roughness: .1 })); b.position.copy(hit.point); particle(b, new V3(rand(-.08, .08), rand(.05, .2), rand(-.08, .08)), rand(.5, 1)); } } }
  else dish.last = null;
  const fg = dish.foam.getContext('2d'); fg.globalCompositeOperation = 'destination-out'; fg.fillStyle = 'rgba(0,0,0,.02)'; fg.fillRect(0, 0, 256, 256); fg.globalCompositeOperation = 'source-over';
  composePlate();
  dish.covT -= dt; if (dish.covT <= 0) { dish.covT = .2; const left = coverage(dish.phase === 'scrub' ? dish.dirt : dish.water) / Math.max(1, dish.init); updDishUI(1 - left);
    if (left < .06) { if (dish.phase === 'scrub') { dish.phase = 'rinse'; sfx.chime(); dish.dirt.getContext('2d').clearRect(0, 0, 256, 256); updDishUI(0); dish.sponge.visible = false;
        tween(1.3, k => { const fg2 = dish.foam.getContext('2d'); fg2.globalCompositeOperation = 'destination-out'; fg2.fillStyle = 'rgba(0,0,0,.15)'; fg2.fillRect(0, 0, 256, 256); fg2.globalCompositeOperation = 'source-over'; composePlate(); }, () => { water.visible = false; drawWater(); dish.phase = 'dry'; dish.init = coverage(dish.water); composePlate(); updDishUI(0); }); }
      else if (dish.phase === 'dry') { dish.phase = 'done'; dish.water.getContext('2d').clearRect(0, 0, 256, 256); composePlate(); sfx.ding(); const p = plates[dish.idx], k0 = state.dishes.washed; state.dishes.washed++;
        dish.towel.visible = false; const from = dish.grp.position.clone();
        tween(.5, k => { dish.grp.position.lerpVectors(from, new V3(1.42, .99 + k0 * .024, -13.68), k); dish.grp.position.y += Math.sin(k * Math.PI) * .15; dish.grp.rotation.x = .55 * (1 - k); }, () => {
          dish.grp.visible = false; dish.grp.position.copy(from); dish.grp.rotation.x = .55; p.material = mPlateClean; p.rotation.set(0, 0, 0); p.position.set(1.42, .99 + k0 * .024, -13.68); p.visible = true; refreshHUD();
          if (state.dishes.washed >= 6) { closeDish(); toast('✨ All 6 plates scrubbed & dried! Now <b>put them away</b> in the cabinet.', 4.5); sayAs('mom', 'Sparkling! Now to put them away.', 3); }
          else { toast(`🍽️ Plate ${state.dishes.washed}/6 sparkling clean!`, 1.8); nextPlate(); } }); } } }
}
function putAwayDishes() { state.dishes.putting = true; sfx.pop(300);
  tween(.6, k => cabinetDoor.rotation.y = k * 1.7, () => { let i = 0; const next = () => { if (i >= 6) { tween(.6, k => cabinetDoor.rotation.y = 1.7 * (1 - k), () => { state.dishes.putAway = true; state.dishes.putting = false; sfx.chime(); toast('🍽️ Dishes washed, dried & put away!'); sayAs('mom', 'Dishes done. Finally.', 2.5); refreshHUD(); }); return; }
    const p = plates[5 - i]; const from = p.position.clone(), to = new V3(1.3, 1.79 + i * .024, -13.85); i++; tween(.35, k => { p.position.lerpVectors(from, to, k); p.position.y += Math.sin(k * Math.PI) * .25; }, () => { sfx.pop(500 + i * 60); next(); }); }; next(); }); }

// ===================== COOKING (ingredient by ingredient) =====================
const ING = {
  chicken: { name: 'Chicken breast', type: 'main', cal: 220, taste: 30, price: 8, speed: .8, raw: 0xf3c3b5, cooked: 0xd6a062 },
  salmon: { name: 'Salmon fillet', type: 'main', cal: 280, taste: 34, price: 12, speed: 1, raw: 0xff8f6b, cooked: 0xf2b38a },
  tofu: { name: 'Tofu', type: 'main', cal: 190, taste: 22, price: 4, speed: 1.3, raw: 0xf4efe0, cooked: 0xe0b070 },
  turkey: { name: 'Turkey patty', type: 'main', cal: 260, taste: 28, price: 7, speed: .9, raw: 0xe8a7a0, cooked: 0x8a5a3a },
  burger: { name: 'Double cheeseburger', type: 'main', cal: 850, taste: 44, price: 9, speed: .8, raw: 0xc96b6b, cooked: 0x5a3a24 },
  friedchicken: { name: 'Fried chicken', type: 'main', cal: 900, taste: 42, price: 10, speed: .8, raw: 0xf2d7a8, cooked: 0xc78a3a },
  zucchini: { name: 'Zucchini noodles', type: 'side', cal: 45, taste: 10, price: 3, speed: 2, raw: 0x8fcf5a, cooked: 0x6aa83a },
  cauli: { name: 'Cauliflower rice', type: 'side', cal: 50, taste: 8, price: 3, speed: 1.8, raw: 0xfaf6ea, cooked: 0xe8d9a8 },
  broccoli: { name: 'Broccoli', type: 'side', cal: 55, taste: 6, price: 2, speed: 1.7, raw: 0x4f9a3a, cooked: 0x2f7a2a },
  veggies: { name: 'Roasted veggies', type: 'side', cal: 90, taste: 14, price: 4, speed: 1.4, raw: 0xe0703a, cooked: 0xb8502a },
  fries: { name: 'Large fries', type: 'side', cal: 480, taste: 24, price: 5, speed: 1.5, raw: 0xf6e3a1, cooked: 0xe0a83a },
  mac: { name: 'Mac & cheese', type: 'side', cal: 520, taste: 26, price: 5, speed: 1.6, raw: 0xf7d86a, cooked: 0xf0b030 },
  garlic: { name: 'Garlic', type: 'season', cal: 5, taste: 12, price: 1, col: 0xf6f0d8 }, lemon: { name: 'Lemon', type: 'season', cal: 2, taste: 9, price: 2, col: 0xf2e04a },
  herbs: { name: 'Fresh herbs', type: 'season', cal: 1, taste: 10, price: 2, col: 0x3f8a2a }, chili: { name: 'Chili flakes', type: 'season', cal: 2, taste: 8, price: 3, col: 0xd62828 },
  salt: { name: 'Salt & pepper', type: 'season', cal: 0, taste: 12, price: 1, col: 0x222222 }, teriyaki: { name: 'Teriyaki glaze', type: 'season', cal: 60, taste: 14, price: 4, col: 0x5a2a10 },
  butter: { name: 'Extra butter', type: 'season', cal: 200, taste: 10, price: 3, col: 0xf6e07a },
};
const cookS = { heat: 0, items: [], seasons: [], stir: 0, down: false, cur: null, last: null };
const spatula = new THREE.Group(); box(.08, .005, .1, mBlack, 0, 0, 0, spatula); barLocal(new V3(0, 0, .05), new V3(0, .12, .3), .015, mWoodLight, spatula); spatula.visible = false; scene.add(spatula);
function makePieces(key) { const d = ING[key]; const arr = []; const add = (geo, sx = 1, sy = 1, sz = 1, col) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col ?? d.raw, roughness: .55 })); m.scale.set(sx, sy, sz); m.castShadow = true; m.userData.raw = new THREE.Color(col ?? d.raw); m.userData.cooked = col ? new THREE.Color(col).multiplyScalar(.7) : new THREE.Color(d.cooked); m.userData.v = new V3(); arr.push(m); };
  const n = { chicken: 2, salmon: 1, tofu: 8, turkey: 2, burger: 2, friedchicken: 3, zucchini: 12, cauli: 30, broccoli: 6, veggies: 10, fries: 12, mac: 18 }[key];
  for (let i = 0; i < n; i++) switch (key) {
    case 'chicken': add(new THREE.SphereGeometry(.055, 12, 8), 1.3, .35, .8); break; case 'salmon': add(new THREE.BoxGeometry(.17, .03, .085)); break; case 'tofu': add(new THREE.BoxGeometry(.03, .03, .03)); break;
    case 'turkey': case 'burger': add(new THREE.CylinderGeometry(.055, .055, .025, 14)); break; case 'friedchicken': add(new THREE.DodecahedronGeometry(.045, 0), 1, .7, 1.3); break;
    case 'zucchini': add(new THREE.TorusGeometry(.04, .006, 4, 10, Math.PI)); break; case 'cauli': add(new THREE.SphereGeometry(.01, 5, 4)); break; case 'broccoli': add(new THREE.DodecahedronGeometry(.026, 0)); break;
    case 'veggies': add(new THREE.BoxGeometry(.026, .026, .026), 1, 1, 1, [0xe0703a, 0xd63b2f, 0xf2c230, 0x6aa83a][i % 4]); break; case 'fries': add(new THREE.BoxGeometry(.012, .012, .08)); break; case 'mac': add(new THREE.TorusGeometry(.012, .005, 4, 8, Math.PI)); break; }
  return arr; }
function openCook() { mode = 'cook'; document.exitPointerLock?.(); mom.root.visible = false; $('cookUI').classList.remove('hidden'); renderCook(); }
function closeCook(waste = true) { if (waste && cookS.items.length) { for (const it of cookS.items) it.pieces.forEach(p => scene.remove(p)); cookS.items = []; cookS.seasons = []; toast('🗑️ You left the stove — the food in the pan was wasted.'); }
  cookS.heat = 0; stoveGlow.visible = false; spatula.visible = false; mode = 'walk'; mom.root.visible = true; $('cookUI').classList.add('hidden'); inputCooldown = .3; }
function cookCal() { return cookS.items.reduce((a, i) => a + ING[i.key].cal, 0) + cookS.seasons.reduce((a, k) => a + ING[k].cal, 0); }
function canAdd(k) { const d = ING[k]; if (!inventory[k]) return false; if (cookCal() + d.cal > 600) return 'cal'; if (d.type === 'main' && cookS.items.some(i => ING[i.key].type === 'main')) return 'dup'; if (d.type === 'side' && cookS.items.some(i => ING[i.key].type === 'side')) return 'dup'; if (d.type === 'season' && (cookS.seasons.length >= 3 || cookS.seasons.includes(k))) return 'dup'; return true; }
function renderCook() {
  const fl = $('fridgeList'); fl.innerHTML = '';
  for (const type of ['main', 'side', 'season']) { const row = document.createElement('div'); row.className = 'irow'; row.innerHTML = `<span class="ilab">${{ main: 'Mains', side: 'Sides', season: 'Seasoning' }[type]}</span>`;
    for (const k in ING) { if (ING[k].type !== type || !inventory[k]) continue; const ok = canAdd(k); const b = document.createElement('button'); b.className = 'ing' + (ok === true ? '' : ' off'); b.innerHTML = `${ING[k].name}<small>${ING[k].cal} cal · ${inventory[k] > 50 ? '∞' : '×' + inventory[k]}</small>`;
      b.onclick = () => { const r = canAdd(k); if (r === 'cal') { toast('😬 That would put it over 600 calories!'); sfx.buzzer(); return; } if (r !== true) { sfx.buzzer(); return; } addIngredient(k); }; row.appendChild(b); }
    if (row.children.length === 1) row.innerHTML += '<small class="none">— none in the fridge (buy more at FreshMart) —</small>'; fl.appendChild(row); }
  const hb = $('heatBtns'); hb.innerHTML = ''; ['Off', 'Low', 'Medium', 'High'].forEach((n, i) => { const b = document.createElement('button'); b.className = 'heat' + (cookS.heat === i ? ' sel' : ''); b.textContent = (i ? '🔥'.repeat(i) + ' ' : '') + n; b.onclick = () => { cookS.heat = i; renderCook(); sfx.pop(300 + i * 100); }; hb.appendChild(b); });
  updatePanList();
}
function updatePanList() { const pl = $('panList'); let html = '';
  for (const it of cookS.items) { const p = it.p, pct = Math.min(100, Math.round(p * 100)); const st = it.burnt ? '🔥 BURNT' : p >= 1.22 ? '⚠️ burning!' : p >= 1 ? '✅ fully cooked' : p > 0 ? `cooking… ${pct}%` : 'raw'; const col = it.burnt ? '#333' : p >= 1.22 ? '#ff5c5c' : p >= 1 ? '#5fd08a' : '#ffb347';
    html += `<div class="prow"><span>${ING[it.key].name}</span><div class="pbar"><div style="width:${Math.min(100, p / 1.45 * 100)}%;background:${col}"></div><i style="left:${100 / 1.45}%"></i></div><b>${st}</b></div>`; }
  if (cookS.seasons.length) html += `<div class="prow"><span>Seasoning</span><b style="flex:1;text-align:left">${cookS.seasons.map(k => ING[k].name).join(', ')}</b></div>`;
  if (!html) html = '<small class="none">The pan is empty. Click ingredients from the fridge to toss them in.</small>'; pl.innerHTML = html;
  const c = cookCal(); $('calRow').innerHTML = `Calories: <b style="color:${c > 600 ? '#d33' : '#2a8a4a'}">${c}</b> / 600`;
  const hasM = cookS.items.some(i => ING[i.key].type === 'main'), hasS = cookS.items.some(i => ING[i.key].type === 'side'), allDone = cookS.items.length && cookS.items.every(i => i.p >= 1);
  $('cookPlate').disabled = !(hasM && hasS && allDone); $('cookPlate').title = !hasM || !hasS ? 'Needs a main and a side' : !allDone ? 'Cook everything all the way first' : ''; }
function addIngredient(k) { inventory[k]--; const d = ING[k]; sfx.whoosh();
  if (d.type === 'season') { cookS.seasons.push(k); for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.005, 4, 3), M(d.col)); m.position.set(PAN.x + rand(-.05, .05), PAN.y + .35, PAN.z + rand(-.05, .05)); particle(m, new V3(rand(-.15, .15), -rand(.3, .8), rand(-.15, .15)), rand(.4, .7), { g: 3, fade: false }); }
    const shaker = cyl(.03, .03, .1, M(d.col === 0x222222 ? 0xdddddd : d.col), PAN.x, PAN.y + .45, PAN.z, scene, 10); tween(.8, kk => { shaker.rotation.z = Math.PI * .8 + Math.sin(kk * 30) * .3; shaker.position.y = PAN.y + .45 + Math.sin(kk * 30) * .02; }, () => scene.remove(shaker));
    toast(`🧂 Added ${d.name}`, 1.5); }
  else { const pieces = makePieces(k); const it = { key: k, pieces, p: 0, said: 0, burnt: false }; cookS.items.push(it);
    pieces.forEach((m, i) => { scene.add(m); const a = rand(0, 6.28), r = Math.sqrt(Math.random()) * .14; const to = new V3(PAN.x + Math.cos(a) * r, PAN.y + .03 + rand(0, .01), PAN.z + Math.sin(a) * r); const from = new V3(-.6 + rand(-.1, .1), 1.15, -13.55);
      m.position.copy(from); m.rotation.set(rand(0, 3), rand(0, 3), 0); tween(.45 + i * .015, kk => { m.position.lerpVectors(from, to, kk); m.position.y += Math.sin(kk * Math.PI) * .25; }, () => { if (i === 0) { sfx.pop(220); if (cookS.heat) poof(new V3(PAN.x, PAN.y + .05, PAN.z), 0xffffff, 4, .02, .3); } m.rotation.set(0, rand(0, 6), 0); }); });
    toast(`🥘 ${d.name} is in the pan — cook it all the way!`, 2); }
  renderCook(); }
function updateCook(dt, t) {
  camera.position.lerp(new V3(-1.4, 1.78, -12.78), Math.min(1, dt * 6)); camera.lookAt(-1.25, .95, -13.6);
  stoveGlow.visible = cookS.heat > 0; stoveGlow.material.color.setHSL(.02, 1, .25 + cookS.heat * .1);
  if (cookS.heat && cookS.items.length) { sfx.set('sizzle', true, .02 + cookS.heat * .02); if (Math.random() < cookS.heat * .15) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: .4 })); m.scale.setScalar(.1); m.position.set(PAN.x + rand(-.12, .12), PAN.y + .06, PAN.z + rand(-.12, .12)); particle(m, new V3(0, rand(.2, .4), 0), rand(.8, 1.3), { grow: true }); } } else sfx.set('sizzle', false);
  // stirring
  let stirring = false; if (cookS.cur) { rc.setFromCamera(cookS.cur, camera); const hp = new V3(); if (rc.ray.intersectPlane(new THREE.Plane(new V3(0, 1, 0), -(PAN.y + .04)), hp) && hp.distanceTo(new V3(PAN.x, hp.y, PAN.z)) < .3) {
    spatula.visible = true; spatula.position.copy(hp); if (cookS.down) { const last = cookS.last || hp.clone(); const mv = hp.clone().sub(last); if (mv.length() > .002) { stirring = true; cookS.stir = .4; spatula.rotation.y = Math.atan2(mv.x, mv.z); for (const it of cookS.items) for (const m of it.pieces) { const d = m.position.distanceTo(hp); if (d < .07) { m.userData.v.addScaledVector(mv, 18); m.rotation.y += rand(-.5, .5); } } } cookS.last = hp.clone(); } else cookS.last = null; } else spatula.visible = false; }
  cookS.stir -= dt; const rate = [0, .045, .08, .13][cookS.heat] * (cookS.stir > 0 ? 1.3 : 1);
  for (const it of cookS.items) { const d = ING[it.key]; if (rate) it.p += rate * d.speed * dt;
    if (it.p >= 1 && it.said < 1) { it.said = 1; sfx.ding(); toast(`✅ The ${d.name.toLowerCase()} is fully cooked!`, 2.5); speak(`The ${d.name.toLowerCase()} is fully cooked!`, 'mom'); }
    if (it.p >= 1.22 && it.said < 2) { it.said = 2; sfx.buzzer(); toast(`⚠️ The ${d.name.toLowerCase()} is starting to burn! Turn the heat down!`, 2.5); }
    if (it.p >= 1.45 && !it.burnt) { it.burnt = true; toast(`🔥 Oh no, the ${d.name.toLowerCase()} burnt!`, 2.5); speak('Oh no, it burnt!', 'mom'); poof(new V3(PAN.x, PAN.y + .1, PAN.z), 0x333333, 10, .03, .4); }
    const k = Math.min(1, it.p), bk = clamp((it.p - 1.15) / .3, 0, 1);
    for (const m of it.pieces) { m.material.color.copy(m.userData.raw).lerp(m.userData.cooked, k).lerp(new THREE.Color(0x1a120a), bk); const v = m.userData.v; m.position.x += v.x * dt; m.position.z += v.z * dt; v.multiplyScalar(Math.exp(-dt * 5));
      const dx = m.position.x - PAN.x, dz = m.position.z - PAN.z, r = Math.hypot(dx, dz); if (r > .165) { m.position.x = PAN.x + dx / r * .165; m.position.z = PAN.z + dz / r * .165; v.multiplyScalar(-.3); }
      if (cookS.heat && !tweens.length) m.position.y = PAN.y + .03 + Math.abs(Math.sin(t * 20 + m.id)) * .003 * cookS.heat; } }
  if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) updatePanList();
}
$('cookStop').onclick = () => closeCook(true);
$('cookPlate').onclick = () => { let taste = 0, cal = cookCal(), cols = []; for (const it of cookS.items) { const d = ING[it.key]; taste += it.burnt ? d.taste * .3 : d.taste; cols.push(it.pieces[0].material.color.getHex()); it.pieces.forEach(p => scene.remove(p)); } for (const k of cookS.seasons) taste += ING[k].taste;
  state.meal = { taste: Math.round(taste), cal, name: cookS.items.map(i => ING[i.key].name).join(' + '), burnt: cookS.items.some(i => i.burnt) }; cookS.items = []; cookS.seasons = [];
  mom.hips.remove(carried); carried = makeMeal(cols.concat([0x3f8a2a, 0xf2e2c0])); mom.hips.add(carried); carried.position.set(0, .2, .38); steam.forEach(s => carried.add(s.s));
  state.food = 'carry'; closeCook(false); sfx.ding(); const smell = state.meal.taste >= 68 ? 'smells AMAZING 😋' : state.meal.taste >= 50 ? 'smells… fine? 🤔' : 'smells like cardboard 😬';
  toast(`🍽️ ${state.meal.name} — ${cal} cal, ${smell}<br><small>Bring it to Matthew's room!</small>`, 4.5); sayAs('mom', 'Matthew! Food is ready!', 3); refreshHUD(); };

// ---------- serving & tantrum ----------
const flipPlate = { on: false, t: 0 }; const projectile = makeMeal(); projectile.visible = false; scene.add(projectile); const proj = { on: false, t: 0, from: new V3(), to: new V3() };
function serveMeal() { state.food = 'none'; carried.visible = false; deskMeal.visible = true; deskMeal.position.set(5.6, .8, -13.35); deskMeal.rotation.set(0, 0, 0); state.mattBusy = 1; const m = state.meal; sayAs('matt', '*takes a bite*', 1.6);
  if (m.taste >= 68) { setTimeout(() => { matt.setMood('happy'); sayAs('matt', 'Wait... mom this is actually fire. Like, actually!', 4); sfx.chime(); state.eating = 5; }, 1600);
    setTimeout(() => { state.fed = true; state.mattBusy = 0; deskMeal.visible = false; toast('🥗 Matthew ate the whole healthy meal!'); refreshHUD(); matt.setMood('neutral'); }, 6500); }
  else { setTimeout(() => { matt.setMood('angry'); sayAs('matt', m.burnt ? 'IT IS BURNT! WHY IS IT BLACK?! AAAAAHHH!' : m.taste < 50 ? 'WHAT IS THIS?! IT TASTES LIKE CARDBOARD! AAAAAHHH!' : 'THIS IS SO BLAND! I WANT PIZZA! AAAAAHHH!', 3.6, true, { pitch: 1.7, rate: 1.3 }); state.tantrum = 3.2; flipPlate.t = 0; flipPlate.on = true; }, 1600);
    setTimeout(throwFood, 2500);
    setTimeout(() => { matt.setMood('neutral'); state.mattBusy = 0; sayAs('matt', '...make me something good this time.', 3.5); toast('😤 Not tasty enough! Cook again — season it well (buy lemon/herbs at FreshMart) and don\'t burn it.', 5); }, 5200); } }
function throwFood() { proj.on = true; proj.t = 0; proj.from.set(0, 0, 0); matt.arms.r.el.localToWorld(proj.from); projectile.visible = true; sfx.whoosh(); }
function updateMattEvents(dt) {
  if (flipPlate.on) { flipPlate.t += dt; const t = flipPlate.t; deskMeal.position.set(5.6 + t * 1.2, .8 + t * 2.2 - t * t * 6, -13.35 + t * 1.6); deskMeal.rotation.x += dt * 9; deskMeal.rotation.z += dt * 5;
    if (deskMeal.position.y < .02) { flipPlate.on = false; deskMeal.visible = false; const p = deskMeal.position; sfx.pop(200); poof(p, 0xc8471f, 10); addTrash('plate', p.x, 0, p.z); assignFlies(); refreshHUD(); } }
  if (proj.on) { proj.t += dt / .55; const t = Math.min(1, proj.t); proj.to.copy(actors.mom.pos).add(new V3(0, 1.55, 0)); projectile.position.lerpVectors(proj.from, proj.to, t); projectile.position.y += Math.sin(t * Math.PI) * .9; projectile.rotation.x += dt * 14;
    if (t >= 1) { proj.on = false; projectile.visible = false; sfx.splat(); const sp = $('splat'); sp.style.transition = 'none'; sp.style.opacity = 1; requestAnimationFrame(() => { sp.style.transition = 'opacity 3s 1s'; sp.style.opacity = 0; });
      mom.setMood('shock'); setTimeout(() => { sayAs('mom', 'MATTHEW!', 2, true); }, 200); setTimeout(() => mom.setMood('neutral'), 2600); poof(proj.to, 0xc8471f, 14);
      if (inMattRoom(actors.mom.pos)) { addTrash('spill', actors.mom.pos.x + rand(-.4, .4), 0, actors.mom.pos.z + rand(-.4, .4)); assignFlies(); refreshHUD(); } } }
}

// ===================== ROOM DEEP-CLEAN TOOLS =====================
function toolGroup() { const g = new THREE.Group(); g.visible = false; mom.root.add(g); return g; }
const broom = toolGroup(); barLocal(new V3(.12, 1.05, .25), new V3(0, .08, .8), .03, mWoodLight, broom); const broomHead = box(.42, .06, .08, M(0x2a6bd8), 0, .07, .82, broom); box(.44, .07, .1, M(0xd8b56a, { roughness: 1 }), 0, .03, .84, broom);
const mopT = toolGroup(); barLocal(new V3(.12, 1.05, .25), new V3(0, .07, .8), .03, mMetal, mopT); const mopHead = new THREE.Group(); mopHead.position.set(0, .03, .82); mopT.add(mopHead); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; const s = cyl(.012, .012, .12, M(0xf0ece0, { roughness: 1 }), Math.cos(a) * .07, .0, Math.sin(a) * .07, mopHead, 4); s.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); }
const vacT = toolGroup(); const vacHead = box(.36, .08, .24, M(0x8a2ad8, { metalness: .3, roughness: .4 }), 0, .05, .78, vacT); box(.34, .02, .02, emissive(0x55ccff, 2), 0, .06, .91, vacT); const vb = box(.2, .55, .14, M(0x8a2ad8, { metalness: .3, roughness: .4 }), 0, .42, .58, vacT); vb.rotation.x = -.45; barLocal(new V3(0, .65, .48), new V3(.05, 1.05, .28), .03, mBlack, vacT); box(.16, .2, .02, M(0xbfe3ff, { transparent: true, opacity: .6 }), 0, .45, .66, vacT).rotation.x = -.45;
const TOOLS = { broom: { g: broom, head: broomHead, verb: 'sweep', phase: 'sweep', name: 'broom' }, mop: { g: mopT, head: mopHead, verb: 'mop', phase: 'mop', name: 'mop' }, vacuum: { g: vacT, head: vacHead, verb: 'vacuum', phase: 'vacuum', name: 'vacuum' } };
const PHASE_TOOL = { sweep: 'broom', mop: 'mop', vacuum: 'vacuum' };
function equip(name) { for (const k in TOOLS) TOOLS[k].g.visible = k === name; state.clean.tool = name; if (name === 'mop') { bucket.visible = true; } sfx.pop(400); toast(`🧹 You grabbed the ${TOOLS[name].name}. Go into Matthew's room and hold <kbd>E</kbd> (or the mouse) to ${TOOLS[name].verb}!`, 4); }
const wetPool = []; for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(.14, 14), new THREE.MeshStandardMaterial({ color: 0xbfe0f5, transparent: true, opacity: 0, roughness: .05, metalness: .3, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .018; m.visible = false; scene.add(m); wetPool.push({ m, life: 0 }); } let wetI = 0, wetT = 0;
function phasePct(ph) { if (ph === 'sweep') { let n = 0, a = 0; for (let i = 0; i < SPK; i++) if (!SP.rug[i]) { n++; if (SP.alive[i]) a++; } return 1 - a / n; } if (ph === 'vacuum') { let n = 0, a = 0; for (let i = 0; i < SPK; i++) if (SP.rug[i]) { n++; if (SP.alive[i]) a++; } return 1 - a / n; } if (ph === 'mop') return 1 - stains.reduce((s, x) => s + x.dirt, 0) / stains.length; return 0; }
let speckDirty = false, cleaningNow = false;
function updateCleaning(dt, t, a, holding) {
  const tool = state.clean.tool ? TOOLS[state.clean.tool] : null; cleaningNow = false;
  for (const k in TOOLS) { const g = TOOLS[k].g; g.rotation.y = 0; g.position.set(0, 0, 0); }
  if (tool && holding && a === actors.mom && inMattRoom(a.pos) && mode === 'walk' && tool.phase === state.clean.phase) {
    cleaningNow = true; const hp = new V3(); tool.head.getWorldPosition(hp); const fwd = new V3(Math.sin(a.facing), 0, Math.cos(a.facing));
    if (state.clean.tool === 'broom') { broom.rotation.y = Math.sin(t * 8) * .45; sfx.set('sweep', true, .05); const lat = new V3(fwd.z, 0, -fwd.x).multiplyScalar(Math.cos(t * 8));
      for (let i = 0; i < SPK; i++) { if (!SP.alive[i] || SP.rug[i]) continue; const dx = SP.x[i] - hp.x, dz = SP.z[i] - hp.z; if (dx * dx + dz * dz < .12) { SP.vx[i] = fwd.x * rand(1.2, 2.2) + lat.x * 1.2 + rand(-.3, .3); SP.vz[i] = fwd.z * rand(1.2, 2.2) + lat.z * 1.2 + rand(-.3, .3); } }
      if (Math.random() < .1) poof(hp.clone().add(new V3(0, .05, 0)), 0xb8b0a0, 2, .03, .3); }
    if (state.clean.tool === 'mop') { mopT.rotation.y = Math.sin(t * 5) * .5; mopT.position.x = Math.cos(t * 5) * .06; sfx.set('scrub', true, .03);
      for (const s of stains) { if (s.dirt <= 0) continue; const d = Math.hypot(s.m.position.x - hp.x, s.m.position.z - hp.z); if (d < s.r + .2) { s.dirt = Math.max(0, s.dirt - dt * .35); s.m.material.opacity = .6 * s.dirt; if (s.dirt === 0) { sfx.pop(900); poof(s.m.position.clone().add(new V3(0, .05, 0)), 0xbfe8ff, 6, .02, .4); } } }
      wetT -= dt; if (wetT <= 0) { wetT = .1; const w = wetPool[wetI++ % wetPool.length]; w.m.visible = true; w.m.position.set(hp.x + rand(-.05, .05), .018, hp.z + rand(-.05, .05)); w.life = 5; } }
    if (state.clean.tool === 'vacuum') { vacT.position.z = Math.sin(t * 6) * .14; sfx.set('vac', true, .09);
      for (let i = 0; i < SPK; i++) { if (!SP.alive[i]) continue; const dx = hp.x - SP.x[i], dz = hp.z - SP.z[i], d = Math.hypot(dx, dz); if (d < .45) { SP.x[i] += dx / d * dt * 2.5; SP.z[i] += dz / d * dt * 2.5; SP.y[i] = .02 + (1 - d / .45) * .06; if (d < .08) { SP.alive[i] = 0; } speckDirty = true; } } }
  }
  for (const w of wetPool) if (w.life > 0) { w.life -= dt; w.m.material.opacity = Math.min(.35, w.life * .1); if (w.life <= 0) w.m.visible = false; }
  // debris physics
  for (let i = 0; i < SPK; i++) { if (!SP.alive[i]) continue; const vx = SP.vx[i], vz = SP.vz[i]; if (vx * vx + vz * vz < 1e-4) continue; speckDirty = true;
    SP.x[i] += vx * dt; SP.z[i] += vz * dt; SP.swept[i] += Math.hypot(vx, vz) * dt; SP.vx[i] *= Math.exp(-dt * 4); SP.vz[i] *= Math.exp(-dt * 4);
    if (SP.x[i] < 3.15 || SP.x[i] > 8.85) { SP.x[i] = clamp(SP.x[i], 3.15, 8.85); SP.vx[i] *= -.4; SP.swept[i] += .35; } if (SP.z[i] < -13.85 || SP.z[i] > -6.15) { SP.z[i] = clamp(SP.z[i], -13.85, -6.15); SP.vz[i] *= -.4; SP.swept[i] += .35; }
    if (SP.swept[i] > 1.1) { SP.alive[i] = 0; if (Math.random() < .3) poof(new V3(SP.x[i], .05, SP.z[i]), 0xa89c8a, 2, .02, .2); } }
  if (speckDirty) { writeSpecks(); speckDirty = false; }
  // phase completion
  const ph = state.clean.phase; if (ph === 'sweep' || ph === 'mop' || ph === 'vacuum') { const pct = phasePct(ph);
    if (pct >= .86) { if (ph === 'sweep') { for (let i = 0; i < SPK; i++) if (!SP.rug[i]) SP.alive[i] = 0; writeSpecks(); state.clean.phase = 'mop'; toast('🧹 Floor swept! Next: grab the <b>mop</b> from the cleaning cart for those sticky spills.', 4.5); sayAs('mom', 'Swept! Now the sticky spots.', 2.5); }
      else if (ph === 'mop') { stains.forEach(s => { s.dirt = 0; s.m.visible = false; }); state.clean.phase = 'vacuum'; toast('🪣 Spills mopped! Last step: grab the <b>vacuum</b> for the rug.', 4.5); sayAs('mom', 'Shiny! Now I need to vacuum that rug.', 2.5); }
      else { for (let i = 0; i < SPK; i++) SP.alive[i] = 0; writeSpecks(); state.clean.phase = 'done'; mattLight.color.set(0xfff0d8); mattLight.intensity = 9; poof(new V3(6, 1, -10), 0xfff2a0, 30); toast('✨ Matthew\'s room is SPOTLESS! ✨', 4); setTimeout(() => sayAs('matt', 'Wait. My floor is... wood? Thanks mom.', 3.5), 900); }
      for (const k in TOOLS) TOOLS[k].g.visible = false; state.clean.tool = null; bucket.visible = state.clean.phase === 'mop' ? bucket.visible : false; sfx.chime(); refreshHUD(); } }
}

// ===================== DRIVING =====================
const car = { ...makeCar(0x8fa7bf), pos: new V3(-6.6, 0, 6.2), rot: 0, speed: 0, steer: 0, driver: null };
scene.add(car.g); car.col = addCol(0, 0, 0, 0, 0, 1.6);
function updCarCol() { const c = Math.abs(Math.cos(car.rot)), s = Math.abs(Math.sin(car.rot)); const hx = car.half[0] * c + car.half[1] * s, hz = car.half[0] * s + car.half[1] * c; Object.assign(car.col, { x1: car.pos.x - hx, x2: car.pos.x + hx, z1: car.pos.z - hz, z2: car.pos.z + hz }); }
updCarCol(); car.g.position.copy(car.pos);
function carBlocked(pos, rot) { const f = new V3(Math.sin(rot), 0, Math.cos(rot)), r = new V3(Math.cos(rot), 0, -Math.sin(rot)); const pts = []; for (const a of [-2.0, 0, 2.0]) for (const b of [-.85, .85]) pts.push(pos.clone().addScaledVector(f, a).addScaledVector(r, b));
  for (const p of pts) { for (const c of colliders) { if (c === car.col || c.y1 > 1.2 || c.y2 < .3) continue; if (p.x > c.x1 && p.x < c.x2 && p.z > c.z1 && p.z < c.z2) return true; } for (const tc of traffic) if (tc.g.position.distanceTo(p) < 1.6) return true; } return false; }
function enterCar(a) { car.driver = a; a.ch.root.visible = false; mode = 'drive'; sfx.pop(200); toast('🚗 <kbd>W</kbd>/<kbd>S</kbd> gas & brake • <kbd>A</kbd>/<kbd>D</kbd> steer • <kbd>Space</kbd> handbrake • <kbd>E</kbd> get out<br><small>Follow the 🛒 / 🏫 / 🌈 / 🏠 markers</small>', 5); }
function exitCar() { const a = car.driver; if (!a) return; const left = new V3(Math.cos(car.rot), 0, -Math.sin(car.rot)); let p = car.pos.clone().addScaledVector(left, 1.6); const np = { x: p.x, z: p.z, y: 0 }; collide(np, car.col); a.pos.set(np.x, 0, np.z); a.vy = 0; a.facing = car.rot; a.ch.root.visible = true; car.driver = null; car.speed = 0; mode = 'walk'; inputCooldown = .3; updCarCol(); }
function updateCar(dt, keys) {
  const k = mode === 'drive'; const acc = k ? ((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0)) : 0; const st = k ? ((keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0)) : 0;
  if (acc > 0) car.speed += (car.speed < 0 ? 14 : 9) * dt; else if (acc < 0) car.speed -= (car.speed > 0 ? 16 : 6) * dt; else car.speed *= Math.exp(-dt * .8);
  if (k && keys.Space) car.speed *= Math.exp(-dt * 4); car.speed = clamp(car.speed, -6, 24);
  car.steer += (st * .55 - car.steer) * Math.min(1, dt * 6);
  const nrot = car.rot + car.steer * car.speed * dt * .22; const f = new V3(Math.sin(nrot), 0, Math.cos(nrot)); const np = car.pos.clone().addScaledVector(f, car.speed * dt);
  if (Math.abs(car.speed) > .01) { if (carBlocked(np, nrot)) { if (Math.abs(car.speed) > 5) { sfx.tone(90, .25, 'square', .12); } car.speed *= -.25; } else { car.pos.copy(np); car.rot = nrot; } }
  car.g.position.copy(car.pos); car.g.rotation.y = car.rot; for (const w of car.wheels) w.rotation.x += car.speed * dt / .34; car.wheels[0].rotation.y = car.wheels[1].rotation.y = car.steer;
  updCarCol(); sfx.set('engine', k, .05 + Math.min(.08, Math.abs(car.speed) * .004));
}
function updateTraffic(dt) {
  for (const c of traffic) { const dir = c.east ? 1 : -1; let want = c.speed; const ahead = (p) => { const dx = (p.x - c.g.position.x) * dir; return dx > 0 && dx < 10 && Math.abs(p.z - c.g.position.z) < 2.2; };
    if (ahead(car.pos) || Object.values(actors).some(a => a.ch.root.visible && ahead(a.pos)) || traffic.some(o => o !== c && ahead(o.g.position)) || ahead(shuttle.g.position)) want = 0;
    c.v += (want - c.v) * Math.min(1, dt * 2); c.g.position.x += dir * c.v * dt; for (const w of c.wheels) w.rotation.x += c.v * dt / .34;
    if (c.g.position.x > 320) c.g.position.x = -200; if (c.g.position.x < -200) c.g.position.x = 320; } }

// ===================== SHOPPING =====================
const SHOP = [
  ...[['zucchini', 68, 39.5], ['cauli', 70.2, 39.5], ['broccoli', 72.4, 39.5], ['veggies', 74.6, 39.5], ['lemon', 76.8, 39.5], ['herbs', 79, 39.5]].map(([k, x, z]) => ({ key: k, pos: new V3(x, 0, z) })),
  ...[['chicken', 72], ['salmon', 77], ['turkey', 82], ['tofu', 87]].map(([k, x]) => ({ key: k, pos: new V3(x, 0, 55.2) })),
  ...[['garlic', 44], ['chili', 46.5], ['salt', 49], ['teriyaki', 51.5]].map(([k, z]) => ({ key: k, pos: new V3(81.3, 0, z) })),
  ...[['burger', 44], ['fries', 46.5], ['mac', 49], ['friedchicken', 51.5], ['butter', 53.5]].map(([k, z]) => ({ key: k, pos: new V3(88.7, 0, z) })),
  ...[['flowers', 43], ['prideflag', 45], ['teddy', 47], ['spa', 49], ['ledstrip', 51], ['goldheadset', 53]].map(([k, z]) => ({ key: k, pos: new V3(98.7, 0, z) })),
  { key: 'energy', pos: new V3(91.3, 0, 46) }, { key: 'cake', pos: new V3(97, 0, 55.2) },
];
const EXTRAS = { flowers: { name: 'Bouquet of flowers', price: 15, icon: '💐' }, prideflag: { name: 'Pride flag (for the porch)', price: 10, icon: '🏳️‍🌈' }, teddy: { name: 'Giant teddy bear', price: 25, icon: '🧸' }, spa: { name: 'Spa day gift card', price: 60, icon: '💆' },
  ledstrip: { name: 'Extra RGB light strips', price: 40, icon: '🌈' }, goldheadset: { name: 'Golden gaming headset', price: 120, icon: '🎧' }, energy: { name: 'Energy drink 12-pack', price: 18, icon: '🥤' }, cake: { name: 'Celebration cake', price: 20, icon: '🎂' } };
const itemName = k => ING[k] ? ING[k].name : EXTRAS[k].name, itemPrice = k => ING[k] ? ING[k].price : EXTRAS[k].price;
for (const s of SHOP) { const icon = EXTRAS[s.key] ? EXTRAS[s.key].icon : ''; signPlane(`${icon}${itemName(s.key)} $${itemPrice(s.key)}`, 1.4, .26, '#fffbe6', '#1f4a2a', 'bold 20px Segoe UI', s.pos.x + (s.pos.x === 81.3 ? -.75 : s.pos.x === 88.7 ? .75 : s.pos.x === 98.7 ? .75 : s.pos.x === 91.3 ? -.75 : 0), 1.85, s.pos.z + (s.pos.z === 39.5 ? -1.1 : s.pos.z === 55.2 ? .78 : 0), s.pos.x === 81.3 || s.pos.x === 91.3 ? -Math.PI / 2 : s.pos.x === 88.7 || s.pos.x === 98.7 ? Math.PI / 2 : s.pos.z === 55.2 ? Math.PI : 0, storeG);
  addInter({ pos: s.pos, r: 1.05, label: () => `<kbd>E</kbd> Add ${itemName(s.key)} to cart — $${itemPrice(s.key)}`, active: () => mode === 'walk', onDone: () => { const tot = cartTotal() + itemPrice(s.key); if (tot > active.money) { toast(`💸 Not enough money! ${active.name} has $${active.money}.`); sfx.buzzer(); return; } state.cart.push(s.key); sfx.pop(800); toast(`🛒 Added ${itemName(s.key)} — cart total $${tot}`, 2); refreshHUD(); } }); }
const cartTotal = () => state.cart.reduce((a, k) => a + itemPrice(k), 0);
function checkout() { if (!state.cart.length) { toast('Your cart is empty.'); return; } const tot = cartTotal(); if (tot > active.money) { toast('💸 Not enough money!'); return; }
  active.money -= tot; const bought = state.cart.slice(); state.cart = []; bought.forEach((k, i) => setTimeout(() => sfx.beep(), i * 180)); setTimeout(() => sfx.cash(), bought.length * 180);
  for (const k of bought) { if (ING[k]) inventory[k] = (inventory[k] || 0) + 1; else applyExtra(k); }
  if (active.id === 'matt' && tot >= 15) state.mattBought = true; if (active.id === 'matt' && bought.some(k => ['flowers', 'spa', 'cake'].includes(k))) state.mattGift = true;
  sayAs('cashier', `That's $${tot}. Have a wonderful day!`, 3); toast(`🧾 Paid $${tot}. ${bought.some(k => ING[k]) ? 'Groceries go straight into the fridge at home.' : ''}`, 3.5); refreshHUD(); }
function applyExtra(k) { ({ flowers: () => vase.visible = true, prideflag: () => { state.flagBought = true; }, teddy: () => state.teddy = true, spa: () => state.spa = true, ledstrip: () => ledExtra.visible = true, goldheadset: () => { goldHeadset.visible = true; headset.visible = false; }, energy: () => energyPack.visible = true,
  cake: () => { const c = new THREE.Group(); c.position.set(.45, .78, -9.3); scene.add(c); cyl(.16, .16, .14, M(0xf6e0f0), 0, .07, 0, c, 24); cyl(.16, .16, .03, M(0xe8705a), 0, .15, 0, c, 24); for (let i = 0; i < 5; i++) { cyl(.006, .006, .05, M(0x5bcefa), Math.cos(i * 1.25) * .1, .19, Math.sin(i * 1.25) * .1, c, 4); flame(Math.cos(i * 1.25) * .1, .23, Math.sin(i * 1.25) * .1, c); } } })[k](); }
for (const [x, z] of CHECKOUTS) addInter({ pos: new V3(x, 0, z + 1.2), r: 1.4, label: () => state.cart.length ? `<kbd>E</kbd> Check out — $${cartTotal()} (${active.name} has $${active.money})` : 'Cart is empty — grab stuff from the aisles!', active: () => true, onDone: checkout });
