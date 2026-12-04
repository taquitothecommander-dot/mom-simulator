// ===================== core.js : engine, helpers, audio, voices, dialogue, characters =====================
const V3 = THREE.Vector3;
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
function lerpAngle(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * t; }

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const canvas = renderer.domElement;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdcebf8, 90, 280);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.05, 900);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x3f86d8) }, bot: { value: new THREE.Color(0xe4f0fb) } },
  vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform vec3 top;uniform vec3 bot;varying vec3 vW;void main(){float h=normalize(vW-cameraPosition).y;gl_FragColor=vec4(mix(bot,top,pow(clamp(h,0.,1.),.55)),1.);
  #include <colorspace_fragment>
  }`
}));
scene.add(sky);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 140 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x8a7350, 0.9));
function sunFollow(p) { sun.position.set(p.x - 22, 40, p.z + 26); sun.target.position.set(p.x, 0, p.z - 4); }

// ---------- textures ----------
function ctex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  t.userData.canvas = c; t.userData.g = g; return t;
}
function speckle(g, w, h, n, alpha, size = 2) { for (let i = 0; i < n; i++) { const v = Math.random() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * alpha})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * size, 1 + Math.random() * size); } }
function planks(g, w, h, hue, sat, l1, l2) { const n = 8, ph = h / n; for (let i = 0; i < n; i++) { const off = rand(0, w); for (let k = -1; k < 2; k++) { g.fillStyle = `hsl(${rand(hue - 3, hue + 3)},${sat}%,${rand(l1, l2)}%)`; g.fillRect(off + k * w * .6, i * ph, w * .6 - 2, ph - 2); }
  for (let j = 0; j < 20; j++) { g.strokeStyle = `rgba(40,25,10,${rand(.04, .14)})`; g.beginPath(); const y = i * ph + rand(2, ph - 2); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rand(-3, 3), w * .6, y + rand(-3, 3), w, y); g.stroke(); }
  g.fillStyle = 'rgba(30,15,5,.55)'; g.fillRect(0, i * ph + ph - 2, w, 2); } }
const T = {};
T.stucco = ctex(256, 256, (g, w, h) => { g.fillStyle = '#e3d6bd'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, .12, 2); });
T.grass = ctex(256, 256, (g, w, h) => { g.fillStyle = '#5f8f3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.strokeStyle = `hsl(${rand(80, 110)},${rand(35, 55)}%,${rand(22, 42)}%)`; const x = rand(0, w), y = rand(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-2, 2), y - rand(3, 7)); g.stroke(); } });
T.concrete = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8b2a7'; g.fillRect(0, 0, w, h); speckle(g, w, h, 8000, .15, 2); g.strokeStyle = 'rgba(60,55,50,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.moveTo(1, 0); g.lineTo(1, h); g.stroke(); });
T.asphalt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#3d3e42'; g.fillRect(0, 0, w, h); speckle(g, w, h, 12000, .25, 2); });
function shingleTex() { return ctex(256, 256, (g, w, h) => { const rows = 8, rh = h / rows; for (let r = 0; r < rows; r++) { const off = (r % 2) * 16; for (let x = -32; x < w; x += 32) { g.fillStyle = `hsl(${rand(1, 8)},${rand(45, 60)}%,${rand(26, 38)}%)`; g.fillRect(x + off, r * rh, 31, rh - 2); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + off, r * rh, 31, 3); } g.fillStyle = 'rgba(40,10,8,.55)'; g.fillRect(0, r * rh + rh - 2, w, 2); } speckle(g, w, h, 3000, .12, 2); }); }
T.wood = ctex(512, 512, (g, w, h) => planks(g, w, h, 29, 46, 38, 48));
T.laminate = ctex(512, 512, (g, w, h) => planks(g, w, h, 32, 14, 34, 44));
T.tile = ctex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#f2eee6' : '#d9cfc0'; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = '#a89c8a'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
T.storeTile = ctex(256, 256, (g, w, h) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c5bb'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } speckle(g, w, h, 2500, .05, 2); });
T.carpet = ctex(256, 256, (g, w, h) => { g.fillStyle = '#55606f'; g.fillRect(0, 0, w, h); speckle(g, w, h, 14000, .22, 2); });
T.brick = ctex(256, 256, (g, w, h) => { g.fillStyle = '#d8cfc4'; g.fillRect(0, 0, w, h); const bh = 16, bw = 48; for (let r = 0; r < h / bh; r++) for (let x = -bw; x < w; x += bw) { g.fillStyle = `hsl(${rand(6, 14)},${rand(40, 55)}%,${rand(34, 44)}%)`; g.fillRect(x + (r % 2) * bw / 2 + 1, r * bh + 1, bw - 3, bh - 3); } speckle(g, w, h, 3000, .1, 2); });
function texWithText(w, h, bg, lines) { return ctex(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); for (const l of lines) { g.font = l.font; g.fillStyle = l.color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.text, l.x ?? w / 2, l.y); } }); }
function uvBox(geo, w, h, d, s) { const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / s, uv.getY(k) * dims[f][1] / s); } uv.needsUpdate = true; }
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });

// ---------- materials ----------
const mStucco = M(0xffffff, { map: T.stucco, roughness: .95 });
const mTrim = M(0xf4f1ea, { roughness: .6 });
const mCeil = M(0xf7f5f0, { roughness: 1 });
const mShingleTop = M(0x6e2420, { roughness: .9 });
const mGlassOut = M(0x2b3d52, { roughness: .08, metalness: .6 });
const mGlassIn = new THREE.MeshStandardMaterial({ color: 0xdcefff, emissive: 0xcfe6ff, emissiveIntensity: .9, roughness: .2 });
const mBlack = M(0x1c1c1f, { roughness: .5 }), mMetal = M(0xc8ccd2, { metalness: .85, roughness: .28 }), mWhite = M(0xffffff, { roughness: .5 });
const mWoodDark = M(0x5b3a22, { roughness: .7 }), mWoodLight = M(0xb8875a, { roughness: .7 });
const mConc = M(0xffffff, { map: T.concrete, roughness: .95 });
const mAsphalt = M(0xffffff, { map: T.asphalt, roughness: .95 });
const mBrick = M(0xffffff, { map: T.brick, roughness: .9 });
const mSilver = M(0xd7dbe0, { metalness: .9, roughness: .2 }), mGold = M(0xd4af37, { metalness: .9, roughness: .25 });

// ---------- builders ----------
const colliders = [], blockers = [], inter = [];
function addInter(o) { o.progress = 0; inter.push(o); return o; }
let P = scene; // current build parent
function addCol(x1, x2, z1, z2, y1 = 0, y2 = 3) { const c = { x1: Math.min(x1, x2), x2: Math.max(x1, x2), z1: Math.min(z1, z2), z2: Math.max(z1, z2), y1, y2 }; colliders.push(c); return c; }
function BB(x1, y1, z1, x2, y2, z2, mat, o = {}) {
  const w = x2 - x1, h = y2 - y1, d = z2 - z1; const geo = new THREE.BoxGeometry(w, h, d); uvBox(geo, w, h, d, o.uv || 1.5);
  const m = new THREE.Mesh(geo, mat); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); m.castShadow = o.cast !== false; m.receiveShadow = true; (o.parent || P).add(m);
  if (o.col) addCol(x1, x2, z1, z2, y1, y2); if (o.block) blockers.push(m); return m;
}
function box(w, h, d, mat, x, y, z, parent = P, cast = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; }
function cyl(rt, rb, h, mat, x, y, z, parent = P, seg = 16) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function sph(r, mat, x, y, z, parent = P, ws = 16, hs = 12) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }
function bar(p1, p2, t, mat, parent = P) { const len = p1.distanceTo(p2); const m = new THREE.Mesh(new THREE.BoxGeometry(t, t, len), mat); m.position.copy(p1).add(p2).multiplyScalar(.5); parent.add(m); m.lookAt(parent === scene || parent === P && P === scene ? p2 : p2); m.castShadow = true; return m; }
function barLocal(p1, p2, t, mat, parent) { const len = p1.distanceTo(p2); const m = new THREE.Mesh(new THREE.BoxGeometry(t, t, len), mat); m.position.copy(p1).add(p2).multiplyScalar(.5); const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), p2.clone().sub(p1).normalize()); m.quaternion.copy(q); m.castShadow = true; parent.add(m); return m; }
function plane(w, h, mat, x, y, z, ry = 0, rx = 0, parent = P) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.receiveShadow = true; parent.add(m); return m; }
function wall(x1, z1, x2, z2, y1, y2, matA, matB) {
  const t = .2; let w, d; if (z1 === z2) { w = x2 - x1; d = t; } else { w = t; d = z2 - z1; } const h = y2 - y1;
  const geo = new THREE.BoxGeometry(w, h, d); uvBox(geo, w, h, d, 2); const mats = z1 === z2 ? [matA, matA, matA, matA, matA, matB] : [matA, matB, matA, matA, matA, matA];
  const m = new THREE.Mesh(geo, mats); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); m.castShadow = true; m.receiveShadow = true; P.add(m);
  addCol((x1 + x2) / 2 - w / 2, (x1 + x2) / 2 + w / 2, (z1 + z2) / 2 - d / 2, (z1 + z2) / 2 + d / 2, y1, y2); blockers.push(m); return m;
}
function windowAt(cx, cy, cz, w, h, n, inside = false, opts = {}) {
  const g = new THREE.Group(); g.position.set(cx, cy, cz); g.rotation.y = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[n]; (opts.parent || P).add(g);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), opts.glass || (inside ? mGlassIn : mGlassOut)); glass.position.z = .012; g.add(glass);
  const f = .07, fm = opts.frame || mWhite; box(w + f * 2, f, .06, fm, 0, h / 2 + f / 2, .03, g); box(w + f * 2, f * 1.4, .1, fm, 0, -h / 2 - f / 2, .05, g); box(f, h, .06, fm, -w / 2 - f / 2, 0, .03, g); box(f, h, .06, fm, w / 2 + f / 2, 0, .03, g);
  if (opts.mullions) for (let i = 1; i < opts.mullions; i++) box(.04, h, .04, fm, -w / 2 + w * i / opts.mullions, 0, .03, g);
  return g;
}
function frustum(wB, dB, ratio, h, mats) { const g = new THREE.CylinderGeometry(ratio / Math.SQRT2, 1 / Math.SQRT2, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(wB, h, dB); const m = new THREE.Mesh(g, mats); m.castShadow = true; m.receiveShadow = true; return m; }
function slab(x1, z1, x2, z2, y, mat, s = 2) { const geo = new THREE.PlaneGeometry(x2 - x1, z2 - z1); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x2 - x1) / s, uv.getY(i) * (z2 - z1) / s); const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); m.receiveShadow = true; P.add(m); return m; }
function lantern(x, y, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; P.add(g); box(.18, .3, .16, mBlack, 0, 0, .1, g); box(.12, .2, .12, new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffc860, emissiveIntensity: 1.6 }), 0, 0, .1, g); box(.22, .04, .2, mBlack, 0, .17, .1, g); }
function emissive(color, i = 1.5) { return new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: color, emissiveIntensity: i }); }
function signPlane(text, w, h, bg, fg, font, x, y, z, ry = 0, parent = P, glow = 0) {
  const t = texWithText(Math.round(w * 160), Math.round(h * 160), bg, [{ text, font, color: fg, y: Math.round(h * 80) }]);
  const mat = glow ? new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: glow }) : M(0xffffff, { map: t });
  return plane(w, h, mat, x, y, z, ry, 0, parent);
}

// ---------- tweens & particles ----------
const tweens = [];
function tween(dur, fn, done) { tweens.push({ t: 0, dur, fn, done }); }
function updateTweens(dt) { for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur); w.fn(k); if (k >= 1) { tweens.splice(i, 1); w.done && w.done(); } } }
const parts = [];
function poof(p, color = 0xffffff, n = 10, size = .04, speed = 1) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 4), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .85 })); m.position.copy(p); scene.add(m); parts.push({ m, v: new V3(rand(-1, 1) * speed, rand(.4, 1.5) * speed, rand(-1, 1) * speed), life: rand(.4, .8), grow: true, g: 2 }); } }
function particle(mesh, v, life, opts = {}) { scene.add(mesh); parts.push({ m: mesh, v, life, ...opts }); }
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; p.m.position.addScaledVector(p.v, dt); if (p.grow) { p.m.scale.multiplyScalar(1 + dt * (p.grow === true ? 1.5 : p.grow)); } if (p.g) p.v.y -= dt * p.g;
    if (p.fade !== false && p.m.material && p.m.material.transparent) p.m.material.opacity = Math.max(0, Math.min(p.m.material.opacity, p.life * 1.4));
    if (p.life <= 0) { scene.remove(p.m); parts.splice(i, 1); } }
}

// ---------- audio ----------
const sfx = {
  ctx: null, flags: {},
  init() {
    if (this.ctx) return; const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)(); const master = this.master = C.createGain(); master.gain.value = .55; master.connect(C.destination);
    const buf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = buf;
    const loop = (type, freq, q) => { const n = C.createBufferSource(); n.buffer = buf; n.loop = true; const f = C.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q; const g = C.createGain(); g.gain.value = 0; n.connect(f); f.connect(g); g.connect(master); n.start(); return { g, f }; };
    this.water = loop('lowpass', 1400); this.scrub = loop('bandpass', 2600, 1.2); this.sizzle = loop('highpass', 3200); this.vac = loop('lowpass', 420); this.sweep = loop('bandpass', 4200, .8); this.crowd = loop('bandpass', 600, .6);
    const eo = C.createOscillator(); eo.type = 'triangle'; eo.frequency.value = 40; const ef = C.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 260; this.engG = C.createGain(); this.engG.gain.value = 0; eo.connect(ef); ef.connect(this.engG); this.engG.connect(master); eo.start(); this.engO = eo;
  },
  tone(f, d, type = 'sine', v = .25, slide = 0, delay = 0) { if (!this.ctx) return; const C = this.ctx, t = C.currentTime + delay, o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + .05); },
  pop(f = 600) { this.tone(f, .12, 'sine', .25, f * 1.8); },
  chime() { [660, 880, 1320].forEach((f, i) => this.tone(f, .4, 'triangle', .16, 0, i * .09)); },
  ding() { this.tone(1568, .9, 'sine', .22); this.tone(2093, .7, 'sine', .1, 0, .02); },
  buzzer() { this.tone(140, .35, 'square', .12); },
  beep() { this.tone(1900, .08, 'square', .06); },
  whoosh() { this.tone(900, .4, 'sawtooth', .06, 120); },
  cash() { this.tone(1200, .1, 'square', .08); this.tone(1800, .3, 'triangle', .12, 0, .08); },
  ring() { for (let i = 0; i < 2; i++) { this.tone(440, .35, 'sine', .12, 0, i * .45); this.tone(480, .35, 'sine', .12, 0, i * .45); } },
  splat() { if (!this.ctx) return; const C = this.ctx, s = C.createBufferSource(); s.buffer = this.noise; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g = C.createGain(); g.gain.setValueAtTime(.7, C.currentTime); g.gain.exponentialRampToValueAtTime(.001, C.currentTime + .35); s.connect(f); f.connect(g); g.connect(this.master); s.start(); s.stop(C.currentTime + .4); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, .35, 'triangle', .18, 0, i * .15)); },
  drum() { this.tone(110, .18, 'sine', .35, 50); },
  set(name, on, vol) { this.flags[name] = on ? vol : 0; },
  update(carSpeed) { if (!this.ctx) return; const t = this.ctx.currentTime; const F = this.flags;
    this.water.g.gain.setTargetAtTime(F.water || 0, t, .08); this.scrub.g.gain.setTargetAtTime(F.scrub || 0, t, .05); this.sizzle.g.gain.setTargetAtTime(F.sizzle || 0, t, .15);
    this.vac.g.gain.setTargetAtTime(F.vac || 0, t, .1); this.sweep.g.gain.setTargetAtTime(F.sweep || 0, t, .05); this.crowd.g.gain.setTargetAtTime(F.crowd || 0, t, .4);
    if (F.engine) this.engG.gain.setTargetAtTime(F.engine, t, .2); else { this.engG.gain.cancelScheduledValues(t); this.engG.gain.setValueAtTime(0, t); } this.engO.frequency.setTargetAtTime(38 + Math.abs(carSpeed) * 3, t, .2);
    for (const k of ['water', 'scrub', 'vac', 'sweep']) F[k] = 0; }
};

// ---------- voices (text to speech) ----------
let voiceList = [];
function loadVoices() { voiceList = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
const FEM = /zira|aria|jenny|female|samantha|susan|hazel|libby|sonia|michelle|emma|ava\b|allison|karen|moira|tessa|fiona|victoria|serena|clara|natasha|ana\b|amber|ashley|cora|elizabeth|jane|monica|nancy|sara|maisie|molly|google us english|google uk english female/i;
const MAL = /david|mark|guy|\bmale|george|ryan|christopher|eric|james|daniel|alex\b|fred|tom\b|aaron|roger|andrew|brian|steffan|davis|jason|tony|brandon|jacob|thomas|william|liam|connor|google uk english male/i;
// prefer the most human-sounding voices: Microsoft "Natural"/neural voices (Edge), then Google voices (Chrome), then the rest
function voiceScore(v) { let s = 0; if (/natural|neural/i.test(v.name)) s += 100; else if (/online/i.test(v.name)) s += 80; if (/google/i.test(v.name)) s += 40; if (/en-us/i.test(v.lang)) s += 6; else if (/en-gb|en-au|en-ca/i.test(v.lang)) s += 3; if (v.localService === false) s += 4; return s; }
const VOICE_PREFS = {
  mom: ['Jenny', 'Michelle', 'Aria', 'Samantha', 'Google US English', 'Zira'], matt: ['Andrew', 'Guy', 'Brian', 'Christopher', 'Eric', 'Google UK English Male', 'Daniel', 'David'],
  leah: ['Aria', 'Emma', 'Ava', 'Google US English', 'Zira'], tori: ['Ana', 'Ava', 'Michelle', 'Zira'], sofya: ['Emma', 'Ava', 'Michelle', 'Zira'],
  killz: ['Ana', 'Davis', 'Jason', 'Eric', 'Google UK English Male', 'Mark'], taquito: ['Brian', 'Ryan', 'Guy', 'Christopher', 'Mark', 'David'], narrator: ['Aria', 'Jenny', 'Libby', 'Google US English', 'Zira'],
};
const voiceCache = {};
function isNatural(v) { return v && /natural|neural|online|google/i.test(v.name); }
function voiceFor(female, slot = 0, id) {
  if (id && voiceCache[id] && voiceList.includes(voiceCache[id])) return voiceCache[id];
  const us = voiceList.filter(v => /en[-_]us/i.test(v.lang)); const ranked = (us.length ? us : voiceList).slice().sort((a, b) => voiceScore(b) - voiceScore(a)); let pickV = null; // American accents only
  if (id && VOICE_PREFS[id]) { for (const tier of [v => voiceScore(v) >= 40, () => true]) { for (const p of VOICE_PREFS[id]) { pickV = ranked.find(v => tier(v) && v.name.toLowerCase().includes(p.toLowerCase())); if (pickV) break; } if (pickV) break; } }
  if (!pickV) { const list = ranked.filter(v => (female ? FEM : MAL).test(v.name) && !(female ? MAL : FEM).test(v.name)); pickV = list.length ? list[slot % list.length] : ranked[0] || null; }
  if (id) voiceCache[id] = pickV; return pickV;
}
let voiceOn = true;
const VOICES = {};
function registerVoice(id, o) { VOICES[id] = o; }
// ---------- emotion detection (drives voice delivery, faces and gestures) ----------
function emotionOf(text) {
  const s = String(text), low = s.toLowerCase(), caps = (s.match(/\b[A-Z]{3,}\b/g) || []).filter(w => !/^(NEST|USA|CEO|LOL|OMG|RGB|LED|TAB|DM|AI|CRM)$/.test(w)).length;
  if (/\b(sob|sniff|cry|crying|tears|miss you|my babies|goodbye|i'm sorry|heartbroken)\b|😭|😢/.test(low)) return 'sad';
  if (/\b(ugh|shut up|stop|hate|furious|seriously\?|are you kidding|how dare|unbelievable|idiot|annoying|grr)\b|😡|🤬/.test(low) || caps >= 2 && /!/.test(s)) return 'angry';
  if (/\b(what\?!|omg|oh my god|no way|wait what|what the|holy)\b|😱|😳/.test(low)) return 'shock';
  if (/\b(love|yay|amazing|awesome|let's go|lets go|best|proud|congrat|hooray|woo|yes!|haha|lol|beautiful|perfect)\b|❤️|🥰|🎉|😂/.test(low)) return /!/.test(s) ? 'excited' : 'happy';
  if (/!/.test(s)) return 'excited';
  if (/\?\s*$/.test(s.trim())) return 'question';
  return 'neutral';
}
// ---------- talking state (read by the expression animator) ----------
const talkState = {};
function startTalk(who, text, dur) { if (!who || who === 'narrator') return; const emo = emotionOf(text); const words = String(text).split(/\s+/).length; talkState[who] = { emo, until: performance.now() + (dur ?? Math.max(1.4, words * .36)) * 1000, t: 0, w: talkState[who]?.w || 0, text }; }
function endTalk(who) { if (talkState[who]) talkState[who].until = 0; }
function isTalking(who) { return talkState[who] && talkState[who].until > performance.now(); }

// ---------- optional ElevenLabs voices (player pastes their own key in Voice settings; text goes only to api.elevenlabs.io) ----------
const EL_VOICES = { mom: 'EXAVITQu4vr4xnSDxMaL', leah: 'cgSgspJ2msm6clMCkdW9', tori: 'FGY2WhTYpPnrIDTdsKH5', sofya: 'pFZP5JQG7iQjIQuC4Bku', matt: 'TX3LPaxmHKxFdv7VOQHJ', killz: 'SOYHLrjzK2X1ezoPC6cr', taquito: 'iP95p4xoKVk53GoZ742B', narrator: 'Xb7hH8MSUJpSbSDYk0k2', prof: 'onwK4e9ZLuTAKqWW03F9', _f: ['XrExE9yKIg1WjnnlVkGX', 'XB0fDUnXU5powFXDhCwa', 'Xb7hH8MSUJpSbSDYk0k2'], _m: ['nPczCjzI2devNBz1zQrb', 'JBFqnCBsd6RMkjVDRZzb', 'iP95p4xoKVk53GoZ742B'] };
const elCache = new Map(); let elAudio = null, elFailed = false;
function elKey() { try { return localStorage.getItem('momsim_el_key') || ''; } catch (e) { return ''; } }
function elVoiceId(who) { const v = VOICES[who] || {}; return EL_VOICES[who] || (v.female ? EL_VOICES._f : EL_VOICES._m)[(v.slot || 0) % 3]; }
function stopAllSpeech() { if ('speechSynthesis' in window) speechSynthesis.cancel(); if (elAudio) { elAudio.pause(); elAudio = null; } }
async function elSpeak(clean, who, opts, emo) {
  const key = elKey(); const vid = elVoiceId(who); const ck = vid + '|' + clean; let url = elCache.get(ck);
  if (!url) {
    const style = emo === 'neutral' ? .45 : .8, stability = emo === 'neutral' ? .4 : .25;
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}?output_format=mp3_44100_64`, { method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: clean, model_id: 'eleven_turbo_v2_5', voice_settings: { stability, similarity_boost: .75, style, use_speaker_boost: true } }) });
    if (!r.ok) throw new Error('ElevenLabs ' + r.status); url = URL.createObjectURL(await r.blob()); elCache.set(ck, url);
  }
  if (opts.interrupt !== false && elAudio) elAudio.pause();
  const a = new Audio(url); a.volume = (opts.volume ?? 1) * (opts.low ? .7 : 1); elAudio = a; a.onended = () => endTalk(who); await a.play();
}

// ---------- expressive speech: each sentence gets its own delivery (excited "!", rising "?", trailing "…", SHOUTED caps) ----------
const EXCITE = { pitch: .06, rate: .07 }; // global "energy" boost so everyone sounds more animated
function speak(text, who, opts = {}) {
  startTalk(who, text);
  if (!voiceOn) return;
  let clean = String(text).replace(/\*[^*]*\*/g, '').replace(/[\u{1F000}-\u{1FFFF}☀-➿️‍]/gu, '').replace(/[“”]/g, '"').replace(/\$([A-Z]{2,})/g, '$1 coin').replace(/\blol\b/gi, 'L O L').replace(/\blmao\b/gi, 'lmao').replace(/\.\.\./g, '…').trim();
  if (!clean) return; const v = VOICES[who] || { female: true, pitch: 1, rate: 1 }; const emo = emotionOf(text);
  if (elKey() && !elFailed && !opts.noEL) { elSpeak(clean, who, opts, emo).catch(e => { console.warn(e); elFailed = true; toast('⚠️ ElevenLabs voice failed (' + e.message + '). Using built-in voices.', 4); speak(text, who, { ...opts, noEL: true }); }); if ('speechSynthesis' in window) speechSynthesis.cancel(); return; }
  if (!('speechSynthesis' in window)) return;
  if (opts.interrupt !== false) stopAllSpeech();
  else if (speechSynthesis.speaking && opts.low) return;
  const vv = voiceFor(v.female, v.slot || 0, who);
  // natural voices sound robotic when pitch-shifted, so keep their pitch close to 1 (unless a character is meant to sound silly, like Killz)
  let basePitch = opts.pitch ?? v.pitch ?? 1, baseRate = opts.rate ?? v.rate ?? 1;
  if (!v.wild) { basePitch = isNatural(vv) ? 1 + (basePitch - 1) * .25 : 1 + (basePitch - 1) * .55; baseRate = 1 + (baseRate - 1) * .6; }
  if (!v.wild && !opts.calm) { basePitch += EXCITE.pitch; baseRate += EXCITE.rate; }
  if (emo === 'sad') { basePitch -= .06; baseRate -= .14; } else if (emo === 'angry') { baseRate += .1; basePitch += .03; } else if (emo === 'excited') { basePitch += .05; baseRate += .05; }
  const chunks = clean.match(/[^.!?…]+[.!?…]*["']?\s*/g) || [clean];
  chunks.forEach((c, i) => { c = c.trim(); if (!c) return; const u = new SpeechSynthesisUtterance(c); if (vv) u.voice = vv;
    let p = basePitch, r = baseRate; const bang = (c.match(/!/g) || []).length, q = /\?/.test(c), trail = /…$/.test(c), shout = (c.match(/\b[A-Z]{3,}\b/g) || []).length >= 1 && c === c.toUpperCase().replace(/[^a-z]/g, m => m) && /[A-Z]{3,}/.test(c);
    if (bang) { p += .1 + Math.min(2, bang) * .04; r += .06; } if (q) p += .09; if (trail) r -= .12; if (shout) { p += .08; r += .1; }
    if (v.cali && !q && !bang && emo !== 'sad') { p += .07; r += .04; } // SoCal uptalk: statements lift like questions
    p += (Math.random() - .5) * .06; r += (Math.random() - .5) * .04;
    u.pitch = clamp(p, 0, 2); u.rate = clamp(r, .5, 2); u.volume = opts.volume ?? 1;
    if (i === chunks.length - 1) u.onend = () => endTalk(who);
    speechSynthesis.speak(u); });
}

// ---------- toast ----------
let toastT = 0;
function toast(html, dur = 3.2) { $('toast').innerHTML = html; $('toast').style.opacity = 1; toastT = dur; }

// ---------- speech bubbles (world) ----------
const speakers = {};
function registerSpeaker(id, obj) { const el = document.createElement('div'); el.className = 'bubble hidden'; $('bubbles').appendChild(el); speakers[id] = { obj, el, t: 0 }; }
function sayAs(id, text, dur = 3.2, angry = false, opts = {}) {
  const s = speakers[id]; if (s) { s.el.textContent = text; s.el.classList.toggle('angry', angry); s.t = dur; }
  if (opts.voice !== false) speak(text, id, opts); else startTalk(id, text, dur * .8);
}
function updateBubbles(dt, focus) {
  const p = new V3();
  for (const id in speakers) { const s = speakers[id]; if (s.t <= 0) { s.el.classList.add('hidden'); continue; } s.t -= dt;
    s.obj.getWorldPosition(p); p.y += .45; const d = p.distanceTo(focus); const v = p.clone().project(camera);
    const vis = v.z < 1 && d < 15 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2 && s.obj.visible !== false;
    s.el.classList.toggle('hidden', !vis); s.el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; s.el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; }
}

// ---------- dialogue system ----------
const dlg = { resolve: null, choose: null };
let mode = 'title';
function dlgShow(who, text, choices) {
  const v = VOICES[who] || { name: who }; $('dlg').classList.remove('hidden'); $('dlg').classList.toggle('call', !!dlg.call);
  $('dlgName').textContent = v.name || who; $('dlgText').textContent = text;
  const pc = $('dlgPortrait'), g = pc.getContext('2d'); g.clearRect(0, 0, pc.width, pc.height); if (v.portrait) g.drawImage(v.portrait, 0, 0, pc.width, pc.height);
  const ch = $('dlgChoices'); ch.innerHTML = '';
  if (choices) { choices.forEach((c, i) => { const b = document.createElement('button'); b.className = 'choice'; b.innerHTML = `<b>${i + 1}</b> ${c}`; b.onclick = e => { e.stopPropagation(); dlg.choose && dlg.choose(i); }; ch.appendChild(b); }); $('dlgHint').style.display = 'none'; }
  else $('dlgHint').style.display = 'block';
}
function talk(who, text, o = {}) { dlgShow(who, text, null); speak(text, who, o); return new Promise(r => { dlg.resolve = () => { dlg.resolve = null; r(); }; }); }
function ask(who, text, choices, o = {}) { dlgShow(who, text, choices); speak(text, who, o); return new Promise(r => { dlg.choose = i => { dlg.choose = null; sfx.pop(700); r(i); }; }); }
function narrate(text) { return talk('narrator', text); }
function dlgClose() { $('dlg').classList.add('hidden'); dlg.call = false; stopAllSpeech(); for (const k in talkState) talkState[k].until = 0; }
let inputCooldown = 0;
async function cutscene(fn, opts = {}) {
  const prev = mode; mode = 'dialog'; dlg.call = !!opts.call; document.exitPointerLock?.();
  try { return await fn(); } catch (e) { console.error(e); } finally { dlgClose(); if (mode === 'dialog') mode = opts.after || (prev === 'dialog' ? 'walk' : prev); inputCooldown = .35; }
}
$('dlg').addEventListener('click', () => { if (dlg.resolve) dlg.resolve(); });
const wait = s => new Promise(r => setTimeout(r, s * 1000));

// ---------- beacons ----------
const beacons = [];
function beaconTex(icon) { return ctex(128, 128, g => { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(64, 58, 50, 0, 7); g.fill(); g.beginPath(); g.moveTo(44, 98); g.lineTo(84, 98); g.lineTo(64, 124); g.fill(); g.strokeStyle = '#e8705a'; g.lineWidth = 6; g.beginPath(); g.arc(64, 58, 50, 0, 7); g.stroke(); g.font = '56px "Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, 64, 62); }); }
function addBeacon(pos, icon, active, big = false) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: beaconTex(icon), depthTest: false, transparent: true })); s.renderOrder = 999; scene.add(s); const b = { s, pos, active, big }; beacons.push(b); return b; }
function updateBeacons(t) { for (const b of beacons) { const on = mode === 'walk' || mode === 'drive' ? b.active() : false; b.s.visible = !!on; if (!on) continue; const p = typeof b.pos === 'function' ? b.pos() : b.pos; b.s.position.copy(p); b.s.position.y += Math.sin(t * 3 + p.x) * .08; const d = b.s.position.distanceTo(camera.position); b.s.scale.setScalar(b.big ? clamp(d * .05, 1, 9) : clamp(d * .06, .35, 1.6)); } }

// ---------- faces ----------
function faceCanvasDraw(g, o) {
  const mood = o.mood || 'neutral', ey = 262, ex = 88; g.clearRect(0, 0, 512, 512); g.lineCap = 'round';
  for (const s of [-1, 1]) { const gr = g.createRadialGradient(256 + s * 120, 350, 0, 256 + s * 120, 350, 55); gr.addColorStop(0, mood === 'angry' ? 'rgba(230,40,40,.55)' : `rgba(240,110,110,${o.blush ?? .33})`); gr.addColorStop(1, 'rgba(240,110,110,0)'); g.fillStyle = gr; g.fillRect(256 + s * 120 - 60, 290, 120, 120); }
  if (o.freckles) { g.fillStyle = 'rgba(190,110,70,.45)'; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc(256 + rand(-130, 130), rand(300, 345), rand(2, 4), 0, 7); g.fill(); } }
  if (o.mark) { g.fillStyle = 'rgba(90,50,40,.8)'; g.beginPath(); g.arc(150, 330, 4, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { const x = 256 + s * ex;
    if (mood === 'sleep') { g.strokeStyle = '#2b1d16'; g.lineWidth = 6; g.beginPath(); g.arc(x, ey - 8, 26, Math.PI * .18, Math.PI * .82); g.stroke(); if (o.lashes) for (let k = 0; k < 3; k++) { const a = Math.PI * (.3 + k * .2); g.beginPath(); g.moveTo(x + Math.cos(a) * 26, ey - 8 + Math.sin(a) * 26); g.lineTo(x + Math.cos(a) * 33, ey - 8 + Math.sin(a) * 33); g.stroke(); } continue; }
    if (mood === 'happy' && o.happyEyes) { g.strokeStyle = '#2b1d16'; g.lineWidth = 7; g.beginPath(); g.arc(x, ey + 10, 24, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); continue; }
    const ry = mood === 'shock' ? 32 : mood === 'angry' ? 18 : (mood === 'pout' || mood === 'annoyed') ? 21 : 26;
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 30, ry, 0, 0, 7); g.fill();
    g.fillStyle = o.iris || '#5d7690'; g.beginPath(); g.arc(x, ey + 2, mood === 'angry' ? 14 : 17, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, ey + 2, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 6, ey - 5, 5, 0, 7); g.fill();
    if (mood === 'pout' || mood === 'annoyed') { g.fillStyle = o.lid || '#e9c0a8'; g.beginPath(); g.ellipse(x, ey - 12, 32, 14, 0, Math.PI, 0); g.fill(); }
    g.strokeStyle = '#3a2a22'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, ey, 31, ry + 1, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    if (o.lashes) { g.lineWidth = 4; for (let k = 0; k < 3; k++) { const a = Math.PI * (1.12 + k * .14) + (s > 0 ? .3 : 0); g.beginPath(); g.moveTo(x + Math.cos(a) * 31, ey + Math.sin(a) * (ry + 1)); g.lineTo(x + Math.cos(a) * 42 + s * 4, ey + Math.sin(a) * (ry + 11)); g.stroke(); } }
    if (o.wrinkles) { g.strokeStyle = 'rgba(120,70,50,.45)'; g.lineWidth = 2.5; g.beginPath(); g.arc(x + s * 38, ey + 6, 12, s > 0 ? -.6 : Math.PI - .6, s > 0 ? .6 : Math.PI + .6); g.stroke(); } }
  g.strokeStyle = o.brow || '#3b2618'; g.lineWidth = o.browW || 10;
  for (const s of [-1, 1]) { const x = 256 + s * ex; g.beginPath();
    if (mood === 'angry') { g.moveTo(x - s * 36, ey - 52); g.lineTo(x + s * 30, ey - 32); }
    else if (mood === 'annoyed') { g.moveTo(x - s * 34, ey - 46); g.lineTo(x + s * 32, ey - 40); }
    else if (mood === 'shock') { g.moveTo(x - 32, ey - 62); g.quadraticCurveTo(x, ey - 78, x + 32, ey - 62); }
    else if (mood === 'sad' || mood === 'cry') { g.moveTo(x + s * 34, ey - 38); g.quadraticCurveTo(x, ey - 46, x - s * 30, ey - 64); }
    else { g.moveTo(x - 32, ey - 44); g.quadraticCurveTo(x, ey - 56, x + 32, ey - 46); } g.stroke(); }
  if (o.glasses) { g.strokeStyle = '#8a7d72'; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * ex, ey + 4, 52, 38, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(220, ey - 4); g.quadraticCurveTo(256, ey - 16, 292, ey - 4); g.stroke(); g.beginPath(); g.moveTo(116, ey - 2); g.lineTo(56, ey - 10); g.moveTo(396, ey - 2); g.lineTo(456, ey - 10); g.stroke(); g.fillStyle = 'rgba(255,255,255,.18)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * ex - 14, ey - 10, 14, 8, -.5, 0, 7); g.fill(); } }
  g.strokeStyle = 'rgba(150,80,60,.6)'; g.lineWidth = 5; g.beginPath(); g.moveTo(250, ey + 30); g.quadraticCurveTo(268, ey + 62, 246, ey + 72); g.stroke();
  if (o.nosering) { g.strokeStyle = '#d8dde4'; g.lineWidth = 4; g.beginPath(); g.arc(282, ey + 74, 9, -.3, Math.PI * 1.1); g.stroke(); }
  const my = ey + 120, lip = o.lips || '#8c1f2a';
  if (mood === 'angry') { g.fillStyle = '#5a0d12'; g.beginPath(); g.ellipse(256, my + 8, 62, 46, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(212, my - 30, 88, 16); g.fillStyle = '#e05a6a'; g.beginPath(); g.ellipse(256, my + 32, 34, 16, 0, 0, 7); g.fill(); }
  else if (mood === 'shock') { g.fillStyle = '#5a0d12'; g.beginPath(); g.ellipse(256, my + 4, 28, 36, 0, 0, 7); g.fill(); }
  else if (mood === 'pout') { g.fillStyle = lip; g.beginPath(); g.ellipse(256, my - 6, 44, 13, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(256, my + 12, 40, 16, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,20,20,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(214, my + 2); g.quadraticCurveTo(256, my + 8, 298, my + 2); g.stroke(); }
  else if (mood === 'smile' || mood === 'happy') { g.fillStyle = '#8c1f2a'; g.beginPath(); g.moveTo(186, my - 12); g.quadraticCurveTo(256, my + 62, 326, my - 12); g.quadraticCurveTo(256, my + 6, 186, my - 12); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(198, my - 8); g.quadraticCurveTo(256, my + 12, 314, my - 8); g.quadraticCurveTo(256, my + 26, 198, my - 8); g.fill(); g.strokeStyle = lip; g.lineWidth = 5; g.beginPath(); g.moveTo(186, my - 12); g.quadraticCurveTo(256, my + 62, 326, my - 12); g.stroke(); }
  else if (mood === 'sad') { g.strokeStyle = lip; g.lineWidth = 8; g.beginPath(); g.moveTo(218, my + 16); g.quadraticCurveTo(256, my - 14, 294, my + 16); g.stroke(); }
  else if (mood === 'cry') { g.fillStyle = '#5a0d12'; g.beginPath(); g.moveTo(206, my + 22); g.quadraticCurveTo(256, my - 30, 306, my + 22); g.quadraticCurveTo(256, my + 8, 206, my + 22); g.fill(); g.strokeStyle = 'rgba(120,190,255,.85)'; g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 96, ey + 26); g.quadraticCurveTo(256 + s * 104, ey + 80, 256 + s * 98, ey + 140); g.stroke(); } }
  else if (mood === 'annoyed') { g.strokeStyle = lip; g.lineWidth = 8; g.beginPath(); g.moveTo(220, my + 6); g.quadraticCurveTo(256, my - 4, 292, my + 6); g.stroke(); }
  else { g.strokeStyle = o.lips ? lip : '#8c4a4a'; g.lineWidth = 7; g.beginPath(); g.moveTo(222, my); g.quadraticCurveTo(256, my + 8, 290, my); g.stroke(); }
  if (o.stubble && mood !== 'angry') { g.fillStyle = 'rgba(60,40,30,.14)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(256 + rand(-80, 80), my + rand(20, 70), 1.5, 0, 7); g.fill(); } }
}
function faceSet(base, moods) { const out = {}; for (const m of moods) out[m] = ctex(512, 512, g => faceCanvasDraw(g, { ...base, mood: m })); return out; }
function kippahTex() { return ctex(256, 256, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#1f4fbf'; g.lineWidth = 18; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 74, 0, 7); g.stroke(); g.lineWidth = 7; g.lineJoin = 'round'; for (const rot of [0, Math.PI]) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = rot - Math.PI / 2 + i * 2 * Math.PI / 3; const x = 128 + Math.cos(a) * 32, y = 128 + Math.sin(a) * 32; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke(); } }); }
function drawStar(g, cx, cy, r, color, lw) { g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = 'round'; for (const rot of [0, Math.PI]) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = rot - Math.PI / 2 + i * 2 * Math.PI / 3; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke(); } }

// portrait (2D) for dialogue & HUD
function hex(c) { return '#' + c.toString(16).padStart(6, '0'); }
function drawPortrait(spec, face) {
  const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, spec.bg || '#ffd3b0'); gr.addColorStop(1, spec.bg2 || '#e8705a'); g.fillStyle = gr; g.fillRect(0, 0, 200, 200);
  const hair = hex(spec.hair), skin = hex(spec.skin);
  g.fillStyle = hex(spec.shirt); g.beginPath(); g.ellipse(100, 205, 80, 55, 0, 0, 7); g.fill();
  if (spec.long) { g.fillStyle = hair; g.beginPath(); g.ellipse(100, 120, 72, 82, 0, 0, 7); g.fill(); if (spec.wavy) for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(100 + (i % 2 ? 1 : -1) * rand(48, 70), 90 + i * 7, 16, 0, 7); g.fill(); } }
  if (spec.curls) { g.fillStyle = hair; for (let i = 0; i < 26; i++) { const a = Math.PI + (i / 25) * Math.PI * 1.25 - .15; g.beginPath(); g.arc(100 + Math.cos(a) * 60, 92 + Math.sin(a) * 58 + (spec.long ? 10 : 0), 19, 0, 7); g.fill(); } if (spec.long) for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(100 + (i % 2 ? 1 : -1) * rand(52, 66), 120 + i * 7, 16, 0, 7); g.fill(); } }
  g.fillStyle = skin; g.fillRect(88, 140, 24, 24); g.beginPath(); g.arc(100, 96, 52, 0, 7); g.fill();
  if (!spec.long && !spec.curls) { g.fillStyle = hair; g.beginPath(); g.arc(100, 88, 54, Math.PI * 1.02, Math.PI * 1.98); g.fill(); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(64 + i * 12, 54, 12, 0, 7); g.fill(); } }
  else { g.fillStyle = hair; g.beginPath(); g.arc(100, 86, 54, Math.PI * 1.08, Math.PI * 1.92); g.fill(); if (spec.part) { g.beginPath(); g.ellipse(64, 70, 22, 34, .5, 0, 7); g.fill(); g.beginPath(); g.ellipse(136, 70, 22, 34, -.5, 0, 7); g.fill(); } }
  if (face) g.drawImage(face.userData.canvas, 100 - 64, 96 - 66, 128, 128);
  if (spec.kippah) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(100, 46, 34, 11, 0, 0, 7); g.fill(); g.strokeStyle = '#1f4fbf'; g.lineWidth = 3; g.beginPath(); g.ellipse(100, 46, 28, 8, 0, 0, 7); g.stroke(); }
  if (spec.hoops) { g.strokeStyle = '#d8dde4'; g.lineWidth = 3; g.beginPath(); g.arc(50, 116, 9, 0, 7); g.stroke(); g.beginPath(); g.arc(150, 116, 9, 0, 7); g.stroke(); }
  if (spec.choker) { g.strokeStyle = '#111'; g.lineWidth = 4; g.beginPath(); g.moveTo(88, 160); g.lineTo(112, 160); g.stroke(); }
  if (spec.pendant) { g.strokeStyle = '#d8dde4'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(84, 150); g.quadraticCurveTo(100, 182, 116, 150); g.stroke(); g.fillStyle = '#e8eef4'; g.beginPath(); g.ellipse(100, 173, 3.5, 5, 0, 0, 7); g.fill(); }
  if (spec.highlights) { g.strokeStyle = spec.highlights; g.lineWidth = 6; g.globalAlpha = .55; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(100 + s * (40 + k * 9), 70); g.quadraticCurveTo(100 + s * (62 + k * 6), 130, 100 + s * (52 + k * 8), 190); g.stroke(); } g.globalAlpha = 1; }
  return c;
}

// ---------- characters ----------
function makeCharacter(o) {
  const root = new THREE.Group(); const hips = new THREE.Group(); hips.position.y = .92; root.add(hips);
  const skin = M(o.skin, { roughness: .7 }), shirt = M(o.shirt, { roughness: .9 }), pants = M(o.pants, { roughness: .9 }), shoe = M(o.shoe ?? 0x222226, { roughness: .6 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .4, 6, 14), shirt); torso.position.y = .33; torso.scale.set(o.dress ? .95 : 1.05, 1, .72); torso.castShadow = true; hips.add(torso);
  if (o.under) { const u = new THREE.Mesh(new THREE.CapsuleGeometry(.19, .36, 6, 14), M(o.under, { roughness: .9 })); u.scale.set(.6, 1, .72); u.position.set(0, .36, .035); hips.add(u); }
  if (o.dress) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(.19, .36, .5, 18, 1, true), M(o.shirt, { roughness: .9, side: THREE.DoubleSide })); sk.position.y = -.17; sk.castShadow = true; hips.add(sk); }
  else { const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(.18, .06, 4, 12), pants); pelvis.scale.set(1.02, 1, .75); pelvis.castShadow = true; hips.add(pelvis); }
  cyl(.065, .075, .14, skin, 0, .66, 0, hips, 10);
  if (o.choker) { const ch = new THREE.Mesh(new THREE.TorusGeometry(.07, .01, 6, 20), mBlack); ch.rotation.x = Math.PI / 2; ch.position.y = .68; hips.add(ch); }
  const head = new THREE.Group(); head.position.y = .86; hips.add(head);
  sph(.2, skin, 0, 0, 0, head, 28, 20); sph(.045, skin, -.2, -.01, -.01, head, 10, 8); sph(.045, skin, .2, -.01, -.01, head, 10, 8);
  if (o.hoops) for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.035, .005, 6, 18), mSilver); h.position.set(s * .205, -.09, 0); h.rotation.y = Math.PI / 2; head.add(h); }
  const faceMat = new THREE.MeshStandardMaterial({ map: o.faces.neutral || Object.values(o.faces)[0], transparent: true, roughness: .7, depthWrite: false });
  const face = new THREE.Mesh(new THREE.SphereGeometry(.203, 40, 32, Math.PI / 2 - .95, 1.9, .32, 2.15), faceMat); face.renderOrder = 2; head.add(face);
  const hairMat = M(o.hair, { roughness: .85 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.212, 28, 20, 0, Math.PI * 2, 0, o.hairCut || 2.0), hairMat); cap.position.set(0, .025, -.035); cap.rotation.x = -.35; cap.castShadow = true; head.add(cap);
  if (o.curls) { for (let i = 0; i < (o.long ? 46 : 30); i++) { const a = rand(Math.PI * .55, Math.PI * 2.45), e = rand(o.long ? -.9 : -.2, 1.0); const r = .21; const x = Math.cos(a) * Math.cos(e) * r * (o.long ? 1.15 : 1), y = Math.sin(e) * r + .04, z = Math.sin(a) * Math.cos(e) * r - .04; if (z > .06 && y > -.25) continue; sph(rand(.055, .08), hairMat, x, y, z, head, 10, 8); } }
  if (o.long) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.19, .34, 4, 12), hairMat); b.scale.set(1.22, 1, .55); b.position.set(0, -.2, -.11); b.castShadow = true; head.add(b);
    for (const s of [-1, 1]) for (let i = 0; i < (o.wavy ? 4 : 1); i++) { const st = new THREE.Mesh(new THREE.CapsuleGeometry(o.wavy ? .055 : .06, o.wavy ? .1 : .34, 4, 8), hairMat); st.position.set(s * (.17 + (o.wavy ? Math.sin(i * 1.7) * .02 : 0)), o.wavy ? -.05 - i * .1 : -.22, .04); st.castShadow = true; head.add(st); } }
  if (o.fringe) { for (let i = 0; i < 7; i++) { const x = -.13 + i * .045; const f = sph(.05, hairMat, x, .14 - Math.abs(x) * .2, .13, head, 8, 6); f.scale.set(1, .7, .8); } }
  if (o.part) { for (const s of [-1, 1]) { const f = sph(.09, hairMat, s * .1, .13, .1, head, 10, 8); f.scale.set(1, .6, .7); } }
  if (o.kippah) { const k = new THREE.Mesh(new THREE.SphereGeometry(.15, 28, 10, 0, Math.PI * 2, 0, .62), M(0xffffff, { map: kippahTex(), roughness: .8 })); const uv = k.geometry.attributes.uv, p = k.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + p.getX(i) / .2, .5 - p.getZ(i) / .2); k.position.set(0, .085, -.02); k.rotation.x = -.25; head.add(k); }
  function leg(s) { const hip = new THREE.Group(); hip.position.set(.1 * s, -.02, 0); hips.add(hip); cyl(.078, .066, .44, o.dress || o.bareLegs ? skin : pants, 0, -.22, 0, hip, 10); const knee = new THREE.Group(); knee.position.y = -.44; hip.add(knee);
    cyl(.064, .05, .42, o.shorts || o.dress || o.bareLegs ? skin : pants, 0, -.21, 0, knee, 10); box(.11, .07, .24, o.socks ? M(0xf0f0f0) : shoe, 0, -.44, .05, knee); return { hip, knee }; }
  function arm(s) { const sh = new THREE.Group(); sh.position.set(.27 * s, .53, 0); hips.add(sh); sph(.07, o.sleeveless ? skin : shirt, 0, 0, 0, sh, 10, 8); cyl(.062, .056, .3, o.sleeveless ? skin : shirt, 0, -.15, 0, sh, 10); const el = new THREE.Group(); el.position.y = -.3; sh.add(el);
    cyl(.054, .046, .27, o.sleeveless || o.shortSleeve ? skin : shirt, 0, -.135, 0, el, 10); const hand = sph(.056, skin, 0, -.29, 0, el, 10, 8); return { sh, el, hand }; }
  const L = { l: leg(-1), r: leg(1) }, A = { l: arm(-1), r: arm(1) };
  if (o.hood) { const h = new THREE.Mesh(new THREE.TorusGeometry(.17, .06, 8, 20), shirt); h.position.set(0, .64, -.06); h.rotation.x = Math.PI / 2 + .4; hips.add(h); }
  if (o.straps) for (const s of [-1, 1]) cyl(.012, .012, .2, shirt, s * .12, .62, .06, hips, 6);
  root.traverse(m => { if (m.isMesh) m.castShadow = true; });
  root.scale.setScalar(o.scale || .92);
  const chObj = { root, hips, head, face, faceMat, faces: o.faces, legs: L, arms: A, mood: 'neutral', skinMat: skin, sleeveMat: o.sleeveless || o.shortSleeve ? skin : shirt, shirtMat: shirt, setMood(m) { chObj.mood = m; chObj.moodT = performance.now(); faceMat.map = o.faces[m] || o.faces.neutral || faceMat.map; faceMat.needsUpdate = true; } };
  head.userData.ch = chObj; return chObj;
}
function animWalk(ch, t, amt) {
  const sw = Math.sin(t) * amt * .7;
  ch.legs.l.hip.rotation.x = sw; ch.legs.r.hip.rotation.x = -sw;
  ch.legs.l.knee.rotation.x = Math.max(0, -Math.sin(t)) * .9 * amt; ch.legs.r.knee.rotation.x = Math.max(0, Math.sin(t)) * .9 * amt;
  ch.arms.l.sh.rotation.set(-sw * .8, 0, .08); ch.arms.r.sh.rotation.set(sw * .8, 0, -.08); ch.arms.l.el.rotation.x = ch.arms.r.el.rotation.x = -.2;
  ch.hips.position.y = .92 + Math.abs(Math.sin(t)) * .03 * amt;
}
function sitPose(ch) { ch.legs.l.hip.rotation.x = ch.legs.r.hip.rotation.x = -Math.PI / 2; ch.legs.l.knee.rotation.x = ch.legs.r.knee.rotation.x = Math.PI / 2; }
function npcLook(seed) {
  const skins = [0xf2c6ad, 0xe0ac8a, 0xc68a64, 0x8d5a3b, 0x5e3a24, 0xf5d5c0];
  const hairs = [0x2a1a12, 0x4a2f1f, 0xd8b56a, 0x111111, 0x8a4a2a, 0xb8864a];
  const shirts = [0x3b7dd8, 0xd84a3b, 0x4ab86a, 0xf2c230, 0x8a6ad8, 0xffffff, 0x333333, 0xe88aa8, 0x2a9d8f];
  const female = seed % 2 === 0;
  const look = { skin: pick(skins), hair: pick(hairs), shirt: pick(shirts), pants: pick([0x2c3e66, 0x222222, 0x6b5b4c, 0x3a4a3a]), long: female && Math.random() < .7, curls: Math.random() < .2, fringe: !female && Math.random() < .5 };
  const face = { iris: pick(['#5d7690', '#6a4a2a', '#3a2a1a', '#5a8a5a']), brow: hex(look.hair === 0xd8b56a ? 0xa07a4a : look.hair), lashes: female, lips: female ? '#b0485a' : null };
  look.faces = faceSet(face, ['smile', 'neutral']); look.faces.neutral = look.faces.smile; look.female = female; look.hairCut = look.long ? 1.75 : 1.55; look.scale = rand(.86, .97);
  return look;
}

// ---------- cars ----------
function makeCar(color, o = {}) {
  const g = new THREE.Group(); const paint = M(color, { metalness: .5, roughness: .35 }); const glass = M(0x1d2733, { roughness: .1, metalness: .6 });
  if (o.van) { box(2.0, 1.9, 5.0, paint, 0, 1.25, 0, g); box(2.02, .8, 1.2, glass, 0, 1.6, 1.9, g); box(2.03, .55, 3.0, glass, 0, 1.75, -.4, g); if (o.text) { const t = texWithText(512, 96, '#ffffff', [{ text: o.text, font: 'bold 44px Segoe UI', color: '#7a1f2b', y: 50 }]); plane(3.2, .6, M(0xffffff, { map: t }), 1.02, .95, -.3, Math.PI / 2, 0, g); plane(3.2, .6, M(0xffffff, { map: t }), -1.02, .95, -.3, -Math.PI / 2, 0, g); } }
  else { box(1.85, .7, 4.3, paint, 0, .6, 0, g); box(1.6, .6, 2.3, paint, 0, 1.2, -.2, g); box(1.62, .5, 2.0, glass, 0, 1.2, -.2, g); }
  const L = o.van ? 2.5 : 2.16;
  box(.4, .12, .05, emissive(0xffffee, .6), .6, .72, L, g); box(.4, .12, .05, emissive(0xffffee, .6), -.6, .72, L, g);
  box(.35, .12, .05, emissive(0xff2020, .8), .65, .75, -L, g); box(.35, .12, .05, emissive(0xff2020, .8), -.65, .75, -L, g);
  const wheels = []; const wz = o.van ? 1.7 : 1.35;
  for (const [x, z] of [[-.92, wz], [.92, wz], [-.92, -wz], [.92, -wz]]) { const wg = new THREE.Group(); wg.rotation.order = 'YXZ'; wg.position.set(x, .34, z); g.add(wg); const w = cyl(.34, .34, .25, mBlack, 0, 0, 0, wg, 16); w.rotation.z = Math.PI / 2; cyl(.18, .18, .26, mMetal, 0, 0, 0, wg, 10).rotation.z = Math.PI / 2; wheels.push(wg); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, wheels, half: o.van ? [1.05, 2.55] : [.95, 2.2] };
}
// door creak (opening) and soft thud (closing)
sfx.door = function (open) { if (!this.ctx) return; const C = this.ctx, t = C.currentTime;
  if (open) { const o = C.createOscillator(), g = C.createGain(), f = C.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(rand(340, 420), t); o.frequency.linearRampToValueAtTime(rand(520, 640), t + .18); o.frequency.linearRampToValueAtTime(rand(380, 460), t + .42); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .05); g.gain.linearRampToValueAtTime(.02, t + .3); g.gain.linearRampToValueAtTime(0, t + .45); o.connect(f); f.connect(g); g.connect(this.master); o.start(t); o.stop(t + .5);
    const s = C.createBufferSource(); s.buffer = this.noise; const lf = C.createBiquadFilter(); lf.type = 'bandpass'; lf.frequency.value = 2400; const lg = C.createGain(); lg.gain.setValueAtTime(.05, t); lg.gain.exponentialRampToValueAtTime(.001, t + .06); s.connect(lf); lf.connect(lg); lg.connect(this.master); s.start(t, rand(0, 1), .08); }
  else { const s = C.createBufferSource(); s.buffer = this.noise; const lf = C.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.value = 380; const lg = C.createGain(); lg.gain.setValueAtTime(.32, t); lg.gain.exponentialRampToValueAtTime(.001, t + .16); s.connect(lf); lf.connect(lg); lg.connect(this.master); s.start(t, rand(0, 1), .2); this.tone(1700, .04, 'square', .03, 0, .01); } };
