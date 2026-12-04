// ===================== expr.js : expressive talking (faces, mouth flaps, head + hand gestures) and crying =====================
// Every line spoken (dialogue, bubbles, calls) sets talkState[who] in core.js; this animates whoever is talking based on the emotion of the line.

function chFor(id) {
  if (typeof actors !== 'undefined' && actors[id]) return actors[id].ch;
  if (id === 'sofya' && typeof sofyaCh !== 'undefined') return sofyaCh;
  const s = speakers[id]; return s && s.obj && s.obj.userData && s.obj.userData.ch || null;
}
const MOOD_FOR = { angry: ['angry', 'annoyed', 'pout'], sad: ['sad', 'pout', 'annoyed'], cry: ['cry', 'sad', 'pout', 'shock'], shock: ['shock', 'happy', 'smile'], excited: ['happy', 'smile'], happy: ['smile', 'happy'], question: ['neutral', 'smile'], neutral: ['neutral', 'smile'] };
function moodTex(ch, emo) { for (const m of MOOD_FOR[emo] || ['neutral']) if (ch.faces[m]) return ch.faces[m]; return ch.faces.neutral || Object.values(ch.faces)[0]; }
// open-mouth variant of any face texture, built once by painting a talking mouth over the canvas
function openMouth(tex) {
  if (tex.userData.open) return tex.userData.open; const src = tex.image; if (!src || !src.getContext) return tex;
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const k = c.width / 512, my = 382 * k; g.fillStyle = '#5a0d12'; g.beginPath(); g.ellipse(256 * k, my + 4 * k, 40 * k, 24 * k, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.fillRect(226 * k, my - 18 * k, 60 * k, 9 * k); g.fillStyle = '#d8607a'; g.beginPath(); g.ellipse(256 * k, my + 18 * k, 22 * k, 8 * k, 0, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = tex.colorSpace; tex.userData.open = t; return t;
}
const exprRest = new Map(); // per character: rest pose snapshot when they started talking
const crying = {};          // id -> seconds left
function cry(id, secs = 8) { crying[id] = Math.max(crying[id] || 0, secs); }
function snap(ch) { const s = {}; for (const k of ['l', 'r']) { s[k] = { sh: ch.arms[k].sh.rotation.clone(), el: ch.arms[k].el.rotation.clone() }; } s.head = ch.head.rotation.clone(); return s; }
function busyBody(id) {
  if (typeof actors === 'undefined' || !actors[id]) return false; const a = actors[id];
  if (a.seated || a.seatedAt) return 'seated'; if (a === active && mode === 'walk' && a.speed > .3) return 'walk';
  if (id === 'mom' && (state.food === 'carry' || state.clean.tool)) return 'hands'; if (car.driver === a) return 'seated'; return false;
}
let sobT = 0;
function updateExpr(dt, t) {
  const now = performance.now();
  const ids = new Set([...Object.keys(talkState), ...Object.keys(crying)]);
  for (const id of ids) {
    const ch = chFor(id); if (!ch || !ch.root.visible) continue;
    const ts = talkState[id] || (talkState[id] = { emo: 'neutral', until: 0, t: 0, w: 0 });
    const cr = (crying[id] || 0) > 0; if (cr) crying[id] -= dt;
    const talking = ts.until > now; const target = talking || cr ? 1 : 0;
    if (target && !exprRest.has(ch)) exprRest.set(ch, { pose: snap(ch), face: ch.faceMat.map });
    ts.w += (target - ts.w) * Math.min(1, dt * (target ? 7 : 4)); ts.t += dt;
    const rest = exprRest.get(ch); if (!rest) continue;
    if (ts.w < .02 && !target) { // finished: restore face and pose
      ch.faceMat.map = ch.faces[ch.mood] || rest.face; ch.faceMat.needsUpdate = true; ch.head.rotation.copy(rest.pose.head); exprRest.delete(ch); ts.w = 0; continue; }
    const emo = cr ? 'cry' : ts.emo, w = ts.w, T = ts.t;
    // face: mood texture + mouth flapping while talking
    const base = (!cr && ch.moodT && now - ch.moodT < 6000 && ch.faces[ch.mood]) ? ch.faces[ch.mood] : moodTex(ch, emo); /* a mood set by the scene wins for a few seconds */ const flap = talking && (Math.sin(T * 17) + Math.sin(T * 11.3)) > .35;
    const want = flap && emo !== 'cry' ? openMouth(base) : base; if (ch.faceMat.map !== want) { ch.faceMat.map = want; ch.faceMat.needsUpdate = true; }
    // head: nods on the beat, tilts for questions, droops when sad, shakes when angry
    const beat = talking ? Math.sin(T * 7.5) * .07 : 0; let hx = beat, hy = Math.sin(T * 1.9) * .12, hz = Math.sin(T * 1.3) * .05;
    if (emo === 'question') hz += .2; if (emo === 'sad' || emo === 'cry') { hx += .32 + Math.sin(T * 13) * .03 * (cr ? 1 : 0); hy *= .4; }
    if (emo === 'angry') { hy = Math.sin(T * 9) * .14; hx += .05; } if (emo === 'excited' || emo === 'happy') hx -= .08; if (emo === 'shock') hx -= .18;
    ch.head.rotation.set(rest.pose.head.x + (hx) * w, rest.pose.head.y + hy * w, rest.pose.head.z + hz * w);
    // body: arms gesture unless they're walking, sitting at the desk or carrying something
    const busy = busyBody(id); if (busy === 'walk' || busy === 'hands' || ch.noGesture) continue;
    const P = gesture(emo, T, busy === 'seated'); if (!P) continue;
    for (const k of ['l', 'r']) { const r = rest.pose[k], g = P[k]; if (!g) continue; const A = ch.arms[k];
      A.sh.rotation.set(r.sh.x + (g[0] - r.sh.x) * w, r.sh.y, r.sh.z + (g[1] - r.sh.z) * w); A.el.rotation.x = r.el.x + (g[2] - r.el.x) * w; }
    if (!busy && (emo === 'excited' || emo === 'angry')) ch.hips.position.y = .92 + Math.abs(Math.sin(T * (emo === 'angry' ? 9 : 6))) * .025 * w;
    if (cr && id !== 'narrator') { // tears and sobs
      if (Math.random() < dt * 6) { const p = ch.head.getWorldPosition(new V3()); const side = Math.random() < .5 ? -1 : 1; const f = new V3(Math.sin(ch.root.rotation.y), 0, Math.cos(ch.root.rotation.y)), rt = new V3(f.z, 0, -f.x);
        const m = new THREE.Mesh(new THREE.SphereGeometry(.018, 6, 5), new THREE.MeshBasicMaterial({ color: 0x7cc8ff, transparent: true, opacity: .9 })); m.position.copy(p).addScaledVector(f, .17).addScaledVector(rt, side * .08); m.position.y += .0; particle(m, new V3(rand(-.1, .1), -.2, 0).addScaledVector(f, .25), .9, { g: 4 }); }
      sobT -= dt; if (sobT <= 0 && typeof sfx !== 'undefined' && sfx.ctx) { sobT = rand(1.1, 2.2); sob(); } }
  }
}
// arm targets [shoulder.x, shoulder.z, elbow.x] for left / right
function gesture(emo, T, seated) {
  const s = Math.sin, sideL = .12, sideR = -.12;
  switch (emo) {
    case 'excited': return { l: [-1.5 + s(T * 6) * .45, .55, -.7 + s(T * 6) * .3], r: [-1.6 + s(T * 6 + 1) * .45, -.55, -.7 + s(T * 6 + 1) * .3] };
    case 'happy': return { l: [-.35 + s(T * 3) * .12, .3, -.6], r: [-.7 + s(T * 4.2) * .3, -.35, -1.1 + s(T * 5) * .25] };
    case 'angry': return { l: [-.25, .25, -1.9], r: [-1.25 + Math.abs(s(T * 9)) * -.45, -.1, -.35 + s(T * 9) * .2] };
    case 'sad': return { l: [-.15, sideL, -.2], r: [-.25, sideR, -.35] };
    case 'cry': return { l: [-1.9 + s(T * 3) * .1, .25, -2.0], r: [-1.95 + s(T * 3.4) * .1, -.25, -2.0] };
    case 'shock': return { l: [-2.7, .35, -1.3], r: [-2.7, -.35, -1.3] };
    case 'question': return { l: [-.5, .55 + s(T * 2) * .05, -1.3], r: [-.5, -.55 - s(T * 2) * .05, -1.3] };
    default: return seated ? null : { l: [-.15 + s(T * 2.4) * .08, sideL, -.3], r: [-.6 + s(T * 4.5) * .28, -.2, -1.0 + s(T * 5.5) * .3] };
  }
}
function sob() { const c = sfx.ctx; const t0 = c.currentTime; for (let i = 0; i < 3; i++) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; const st = t0 + i * .17; o.frequency.setValueAtTime(520 - i * 30, st); o.frequency.exponentialRampToValueAtTime(300 - i * 20, st + .15); g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(.035, st + .03); g.gain.exponentialRampToValueAtTime(.001, st + .16); o.connect(g); g.connect(sfx.master); o.start(st); o.stop(st + .18); } }
