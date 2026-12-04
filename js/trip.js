// ===================== trip.js : the long, sad drive to college — Tori's POV from the back seat, through a big rainy city =====================
// Built far off-map (x ≈ -3000) so it never shows up in the neighborhood. ~2 minutes long; hold Esc to skip.

const CITY = { x0: -3000, z: -3000, len: 1500 };
const cityG = new THREE.Group(); cityG.visible = false; scene.add(cityG);
{ const P0 = cityG, X0 = CITY.x0, Z = CITY.z, L = CITY.len;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(L + 1200, 1400), M(0x3a3f44, { roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.set(X0 + L / 2, -.02, Z); P0.add(g);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(L + 1200, 18), M(0x26282b, { roughness: .35, metalness: .25 })); road.rotation.x = -Math.PI / 2; road.position.set(X0 + L / 2, 0, Z); P0.add(road); // wet asphalt (shiny)
  const lineM = M(0xf2f2e8, { emissive: 0x333333 }); for (let x = X0 - 500; x < X0 + L + 600; x += 9) { const m = box(4, .02, .15, lineM, x, .01, Z, P0, false); box(4, .02, .15, lineM, x, .01, Z + 4.5, P0, false); box(4, .02, .15, lineM, x, .01, Z - 4.5, P0, false); }
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(L + 1200, 6), M(0x6a6e72, { roughness: .9 })); sw.rotation.x = -Math.PI / 2; sw.position.set(X0 + L / 2, .12, Z + s * 12); P0.add(sw); }
  // skyscraper facades: one texture per height class so windows keep their shape
  const facade = (lit) => ctex(256, 512, (c, w, h) => { c.fillStyle = pick(['#2a2f38', '#33343a', '#3a3630', '#283038']); c.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 24) for (let x = 8; x < w; x += 22) { const on = Math.random() < lit; c.fillStyle = on ? pick(['#ffd98a', '#fff1c4', '#ffc36a', '#cfe8ff']) : pick(['#1a1e24', '#22272e', '#2c3440']); c.fillRect(x, y, 14, 16); } });
  const classes = [[18, 26, .35], [34, 50, .3], [60, 90, .25], [100, 150, .2]]; const d = new THREE.Object3D();
  for (const [h1, h2, lit] of classes) { const tex = facade(lit); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; const geo = new THREE.BoxGeometry(1, 1, 1); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * (h1 + h2) / 2 / 12); const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .55, roughness: .6 });
    const spots = []; for (let x = X0 - 400; x < X0 + L + 500; x += rand(20, 30)) { const bridge = x > X0 + 560 && x < X0 + 760, out = x > X0 + 1150; if (bridge) continue; for (const s of [-1, 1]) { if (out && Math.random() < .8) continue; for (let row = 0; row < 3; row++) if (Math.random() < .42) spots.push([x + rand(-3, 3), Z + s * (24 + row * 30 + rand(0, 8)), rand(h1, h2) * (out ? .3 : 1)]); } }
    const im = new THREE.InstancedMesh(geo, mat, spots.length); spots.forEach((s, i) => { d.position.set(s[0], s[2] / 2, s[1]); d.scale.set(rand(14, 22), s[2], rand(14, 22)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); P0.add(im); }
  // street lamps, neon signs and billboards
  const lampM = M(0x222428), bulbM = emissive(0xffe2a0, 2.4);
  for (let x = X0 - 300; x < X0 + L + 400; x += 28) for (const s of [-1, 1]) { cyl(.08, .1, 7, lampM, x, 3.5, Z + s * 10, P0, 6); box(1.4, .1, .1, lampM, x, 7, Z + s * 9.4, P0, false); box(.5, .15, .3, bulbM, x, 6.9, Z + s * 8.8, P0, false); }
  [['HOTEL', '#ff3b6b'], ['24/7 DINER', '#3bd4ff'], ['PIZZA', '#ffb43b'], ['KARAOKE', '#c43bff'], ['BOBA TEA', '#3bff8a'], ['PHARMACY', '#3bffb0'], ['NOODLES', '#ff6a3b'], ['CINEMA', '#ffe53b'], ['LAUNDROMAT', '#6ab0ff'], ['BAGELS', '#ff9f3b']].forEach(([t, col], i) => { const x = X0 - 100 + i * 120 + (i > 5 ? 220 : 0); signPlane(t, 6, 1.4, '#111', col, 'bold 70px Segoe UI', x, rand(5, 9), Z - 14.6, 0, P0, 1.6); });
  signPlane('WESTBROOK UNIVERSITY  180 mi  →', 14, 2.4, '#1f6a3a', '#ffffff', 'bold 60px Segoe UI', X0 + 330, 9, Z - 9.5, 0, P0, .6);
  signPlane('YOU CAN DO HARD THINGS', 12, 4, '#f4d77a', '#2a2a2e', 'bold 64px Georgia', X0 + 980, 14, Z - 40, 0, P0, .5);
  // the bridge over a river with the skyline behind it
  { const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 1400), M(0x1d3a4a, { roughness: .1, metalness: .6 })); water.rotation.x = -Math.PI / 2; water.position.set(X0 + 660, .05, Z); P0.add(water);
    for (let x = X0 + 570; x <= X0 + 750; x += 15) for (const s of [-1, 1]) { cyl(.25, .25, 14, M(0x8a2a2a, { metalness: .4 }), x, 7, Z + s * 9.5, P0, 8); } for (const s of [-1, 1]) box(190, .5, .5, M(0x8a2a2a), X0 + 660, 14, Z + s * 9.5, P0); }
  // the campus gate at the end of the road
  { const gx = X0 + L + 60; for (const s of [-1, 1]) box(2, 8, 2, mBrick, gx, 4, Z + s * 11, P0); box(2.2, 1.6, 24, mBrick, gx, 8.6, Z, P0); signPlane('WESTBROOK UNIVERSITY', 14, 1.4, '#7a1f2b', '#f4ead0', 'bold 60px Georgia', gx - 1.15, 8.6, Z, -Math.PI / 2, P0, .6); }
}
// city traffic (both directions) and pedestrians with umbrellas
const cityCars = []; for (let i = 0; i < 22; i++) { const east = i % 3 !== 0; const c = makeCar(pick([0xd84a3b, 0x3b7dd8, 0xf2f2f2, 0x2a2a2e, 0xf2c230, 0x8a8a90, 0x1a1a1a]), { van: Math.random() < .15 }); c.g.position.set(CITY.x0 + rand(-200, CITY.len), 0, CITY.z + (east ? rand(0, 1) < .5 ? 2.2 : 6.6 : -2.2 - rand(0, 1) * 4.4)); c.g.rotation.y = east ? Math.PI / 2 : -Math.PI / 2; cityG.add(c.g);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 4), emissive(east ? 0xff2020 : 0xfff6d0, 2)); h.position.set(s * .7, .7, east ? -2.15 : 2.15); c.g.add(h); } cityCars.push({ ...c, east, speed: east ? rand(9, 15) : rand(10, 15), v: 0 }); }
const peds = []; for (let i = 0; i < 60; i++) { const g = new THREE.Group(); const s = Math.random() < .5 ? -1 : 1; g.position.set(CITY.x0 + rand(-200, CITY.len), 0, CITY.z + s * rand(10.5, 13.5)); cityG.add(g); const col = M(pick([0x2a2a2e, 0x4a4a6a, 0x6a3a3a, 0x3a5a4a, 0x8a7a6a]));
  cyl(.18, .2, 1.1, col, 0, .95, 0, g, 6); sph(.13, M(pick([0xf2c6ad, 0xc68a64, 0x8a5a3a, 0xe0ac8a])), 0, 1.65, 0, g, 6, 5); if (Math.random() < .7) { const u = new THREE.Mesh(new THREE.ConeGeometry(.55, .3, 8), M(pick([0x1a1a1a, 0xd84a3b, 0x2a6ad8, 0xf2c230]))); u.position.y = 2.05; g.add(u); cyl(.01, .01, .5, mBlack, 0, 1.8, 0, g, 4); }
  peds.push({ g, v: rand(.8, 1.4) * (Math.random() < .5 ? 1 : -1) }); }
// the van interior: you (Tori) sit behind the driver on the right, Leah is next to you
const van = new THREE.Group(); cityG.add(van);
{ const trimM = M(0x3a3a40, { roughness: .8 }), seatM = M(0x2a3a5a, { roughness: .9 }), roofM = M(0xd8d4cc, { roughness: 1 }), glassM = new THREE.MeshStandardMaterial({ color: 0x9ab8cc, transparent: true, opacity: .14, roughness: .05, metalness: .2, depthWrite: false });
  box(4.6, .1, 2.0, M(0x2a2a2e), 0, .45, 0, van); box(4.6, .08, 2.0, roofM, 0, 2.15, 0, van);
  for (const s of [-1, 1]) { box(4.6, .55, .08, trimM, 0, .75, s * 1.0, van); box(4.6, .25, .08, trimM, 0, 2.0, s * 1.0, van); for (const px of [-2.25, -1.35, .8, 2.25]) box(.12, 1.3, .1, trimM, px, 1.35, s * 1.0, van);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 1.3), glassM); gl.position.set(0, 1.35, s * .99); gl.rotation.y = s > 0 ? Math.PI : 0; van.add(gl); }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.0), glassM); ws.position.set(2.3, 1.45, 0); ws.rotation.y = -Math.PI / 2; van.add(ws); box(.5, .5, 2, trimM, 2.1, .9, 0, van);
  box(.5, .1, 1.9, trimM, -2.3, 2.0, 0, van); box(.08, 1.6, 2, trimM, -2.3, 1.2, 0, van);
  // seats: your bench (middle row) and the driver's seat
  box(.55, .12, 1.8, seatM, -.4, .85, 0, van); box(.12, .75, 1.8, seatM, -.7, 1.25, 0, van);
  box(.55, .12, .7, seatM, 1.3, .85, .5, van); box(.12, .55, .7, seatM, 1.0, 1.17, .5, van);
  box(.55, .12, .7, seatM, 1.3, .85, -.5, van); // empty passenger seat (no back, so you can see out the windshield)
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 8, 20), mBlack); wheel.position.set(1.75, 1.35, .5); wheel.rotation.y = Math.PI / 2; wheel.rotation.x = -.4; van.add(wheel); van.userData.wheel = wheel;
  box(.25, .12, .08, emissive(0x6ab0ff, .8), 2.05, 1.18, .5, van, false); // dashboard GPS glow
  // a tiny dangling air freshener for the vibe
  const fr = new THREE.Group(); fr.position.set(2.1, 1.9, 0); van.add(fr); box(.08, .12, .01, M(0x3bd46a), 0, -.12, 0, fr, false); van.userData.fresh = fr;
  const il = new THREE.PointLight(0xffe2c0, 1.2, 4, 1.5); il.position.set(0, 1.9, 0); van.add(il); }
const driverCh = makeCharacter({ ...npcAppearance(4), faces: faceSet({ iris: '#4a3a2a', brow: '#2a1a12', browW: 12, stubble: true }, ['neutral', 'smile']), scale: .92 }); van.add(driverCh.root); driverCh.root.position.set(1.3, -.07, .5); driverCh.root.rotation.y = Math.PI / 2; sitPose(driverCh);
driverCh.arms.l.sh.rotation.set(-1.25, 0, .1); driverCh.arms.r.sh.rotation.set(-1.25, 0, -.1); driverCh.arms.l.el.rotation.x = driverCh.arms.r.el.rotation.x = -.35;
registerVoice('driver', { name: 'Shuttle driver Marcus', female: false, slot: 1, pitch: .92, rate: .96, portrait: null }); registerSpeaker('driver', driverCh.head);
// rain: streaks outside + drops sliding down the window
const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(.015, .6, .015), new THREE.MeshBasicMaterial({ color: 0xaac4dd, transparent: true, opacity: .45 }), 700); rain.frustumCulled = false; cityG.add(rain); const rainP = []; for (let i = 0; i < 700; i++) rainP.push(new V3(rand(-25, 25), rand(0, 22), rand(-25, 25)));
const drops = []; const dropM = new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: .28 });
for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rand(.004, .01), 6, 4), dropM); m.scale.z = .3; m.scale.y = 1.6; van.add(m); drops.push({ m, x: rand(-2, 2), y: rand(.8, 1.95), v: rand(.02, .15) }); }

// ---------- the song (YouTube link the player chose) with a soft piano fallback ----------
const SAD_SONG_ID = 'UtBKz9FNycM'; let ytPlayer = null, ytReady = false, ytFailed = false;
function loadSadSong() {
  if (ytPlayer || ytFailed) return; const div = document.createElement('div'); div.id = 'ytSad'; div.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:120px;opacity:0;pointer-events:none'; document.body.appendChild(div);
  window.onYouTubeIframeAPIReady = () => { try { ytPlayer = new YT.Player('ytSad', { videoId: SAD_SONG_ID, playerVars: { controls: 0, disablekb: 1, playsinline: 1 }, events: { onReady: () => { ytReady = true; }, onError: () => { ytFailed = true; } } }); } catch (e) { ytFailed = true; } };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytFailed = true; }; document.head.appendChild(s);
}
let pianoOn = false, pianoT = null;
function sadPiano(on) { pianoOn = on; clearTimeout(pianoT); if (!on || !sfx.ctx) return; const prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; let bar = 0;
  const playBar = () => { if (!pianoOn) return; const ch = prog[bar++ % 4], C = sfx.ctx, t0 = C.currentTime; const hz = n => 440 * Math.pow(2, (n - 69) / 12);
    [ch[0] - 12, ch[0], ch[1], ch[2], ch[1], ch[2] + 12, ch[1], ch[2]].forEach((n, i) => { const o = C.createOscillator(), g = C.createGain(); o.type = 'triangle'; o.frequency.value = hz(n); const st = t0 + i * .42; g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(.05, st + .02); g.gain.exponentialRampToValueAtTime(.001, st + 1.6); o.connect(g); g.connect(sfx.master); o.start(st); o.stop(st + 1.7); });
    pianoT = setTimeout(playBar, 8 * 420); }; playBar(); }
function songPlay() { if (ytReady && ytPlayer && !ytFailed) { try { ytPlayer.seekTo(0); ytPlayer.setVolume(0); ytPlayer.playVideo(); let v = 0; const iv = setInterval(() => { v += 5; ytPlayer.setVolume(Math.min(70, v)); if (v >= 70) clearInterval(iv); }, 120); setTimeout(() => { if (ytPlayer.getPlayerState && ytPlayer.getPlayerState() !== 1) { ytFailed = true; sadPiano(true); } }, 3500); return; } catch (e) { } } sadPiano(true); }
function songStop() { sadPiano(false); if (ytPlayer && ytReady) { let v = 70; const iv = setInterval(() => { v -= 7; try { ytPlayer.setVolume(Math.max(0, v)); if (v <= 0) { clearInterval(iv); ytPlayer.pauseVideo(); } } catch (e) { clearInterval(iv); } }, 120); } }

// ---------- subtitles ----------
const subs = document.createElement('div'); subs.style.cssText = 'position:fixed;left:50%;bottom:9%;transform:translateX(-50%);max-width:70%;text-align:center;font:600 22px Segoe UI,sans-serif;color:#fff;text-shadow:0 2px 6px #000,0 0 2px #000;z-index:30;opacity:0;transition:opacity .4s;pointer-events:none'; document.body.appendChild(subs);
const caption = document.createElement('div'); caption.style.cssText = 'position:fixed;left:4%;top:7%;font:300 26px Georgia,serif;color:#fff;letter-spacing:1px;text-shadow:0 2px 8px #000;z-index:30;opacity:0;transition:opacity 1.2s;pointer-events:none'; document.body.appendChild(caption);
const bars = document.createElement('div'); bars.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:29;box-shadow:inset 0 11vh 0 #000, inset 0 -11vh 0 #000;opacity:0;transition:opacity 1s'; document.body.appendChild(bars);
function sub(who, text, dur = 4) { const name = (VOICES[who] && VOICES[who].name) || ''; subs.innerHTML = (name ? `<span style="color:#ffd98a">${name}:</span> ` : '') + text; subs.style.opacity = 1; speak(text, who, { calm: true }); clearTimeout(sub.t); sub.t = setTimeout(() => subs.style.opacity = 0, dur * 1000); }

// ---------- the cinematic ----------
const trip = { on: false, t: 0, x: 0, skip: 0, look: 0, lookY: 0, done: null };
const TRIP_LEN = 118;
// timeline of where Tori looks: 0 = out the window, 1 = at Leah, 2 = forward at the road / driver
const TRIP_LOOKS = [[0, 0], [24, 0], [27, 2], [37, 2], [40, 0], [70, 0], [72.5, 1], [88, 1], [90.5, 0], [104, 0], [106, 2], [118, 2]];
function lookSeg(t) { for (let i = 0; i < TRIP_LOOKS.length - 1; i++) if (t < TRIP_LOOKS[i + 1][0]) { const [t0, a] = TRIP_LOOKS[i], [t1, b] = TRIP_LOOKS[i + 1]; const k = clamp((t - t0) / (t1 - t0), 0, 1); return { a, b, e: k * k * (3 - 2 * k) }; } const l = TRIP_LOOKS[TRIP_LOOKS.length - 1][1]; return { a: l, b: l, e: 1 }; }
const BEATS = [
  [1.5, () => { caption.innerHTML = 'Leaving home<br><span style="font-size:16px;opacity:.8">Westbrook University · 180 miles</span>'; caption.style.opacity = 1; }], [7, () => caption.style.opacity = 0],
  [10, () => sub('tori', "...")], [16, () => sub('leah', '*quietly* The house already looked so small back there.', 5)],
  [28, () => sub('driver', "Long ride, girls. City first, then the coast. There's tissues in the seat pocket if you need 'em.", 6)], [35, () => sub('tori', 'Thanks, Marcus.', 2.5)],
  [46, () => sub('leah', "Mom's gonna eat dinner by herself tonight.", 4.5)], [53, () => sub('tori', "No she won't. She'll eat with Matthew. Who will be eating chips. At his desk.", 5.5)],
  [62, () => { caption.innerHTML = 'Crossing the river'; caption.style.opacity = .85; }], [66, () => caption.style.opacity = 0],
  [74, () => sub('tori', "Do you think Matthew will ever get a job... or will he be on Fortnite forever?", 6)],
  [80.5, () => sub('leah', '...', 1.5)], [82.5, () => sub('leah', 'Forever. Like, legally forever. They\'re gonna bury him with the headset on.', 5)],
  [88, () => sub('tori', "*laughs, sniffs* ...I miss him already though. Don't tell him.", 4.5)], [93, () => sub('leah', "Never. I'll take it to my grave. Next to his headset.", 4)],
  [106, () => sub('driver', "There she is. Westbrook. You two are gonna be just fine.", 5)],
  [112, () => { caption.innerHTML = 'Westbrook University'; caption.style.opacity = 1; }],
];
let tripBeat = 0;
async function collegeTrip() {
  if (trip.on) return; loadSadSong();
  await new Promise(r => fade(r)); // fade to black
  trip.on = true; trip.t = 0; trip.x = CITY.x0 - 250; trip.skip = 0; tripBeat = 0; cityG.visible = true; const prevMode = mode; mode = 'cine';
  const prevFog = scene.fog.color.getHex(), fogN = scene.fog.near, fogF = scene.fog.far; scene.fog.color.set(0x5a6470); scene.fog.near = 40; scene.fog.far = 420; sun.intensity *= .45;
  // seat Leah next to you
  const L = leah.root; actors.leah.seatedAt = 'van'; const prevParent = L.parent; prevParent.remove(L); van.add(L); L.position.set(-.4, -.07, .62); L.rotation.y = Math.PI / 2; L.scale.setScalar(.85); sitPose(leah); leah.setMood('sad');
  bars.style.opacity = 1; $('hud').style.visibility = 'hidden'; songPlay(); carAudio.cine = { speed: 12, throttle: .35, listener: new V3(), cars: cityCars };
  await new Promise(r => { trip.done = r; });
  // arrive
  songStop(); carAudio.cine = null; $('hud').style.visibility = ''; subs.style.opacity = 0; caption.style.opacity = 0; bars.style.opacity = 0;
  await new Promise(r => fade(r));
  van.remove(L); prevParent.add(L); actors.leah.seatedAt = null; L.scale.setScalar(.92); leah.setMood('smile'); standPose(leah); cityG.visible = false;
  scene.fog.color.setHex(prevFog); scene.fog.near = fogN; scene.fog.far = fogF; sun.intensity /= .45; mode = prevMode === 'cine' ? 'walk' : prevMode; trip.on = false;
}
function updateTrip(dt) {
  if (!trip.on || !trip.done || !carAudio.cine) return; trip.t += dt; const t = trip.t;
  if (keys.Escape) { trip.skip += dt; if (trip.skip > .8) trip.t = TRIP_LEN; } else trip.skip = 0;
  while (tripBeat < BEATS.length && t >= BEATS[tripBeat][0]) { BEATS[tripBeat][1](); tripBeat++; }
  // the van drives (slows on the bridge for the view), slight sway and bumps
  const sp = t < 4 ? 6 + t * 1.5 : (t > 58 && t < 70 ? 9 : t > 108 ? Math.max(3, 12 - (t - 108) * 1.2) : 12.5); trip.x += sp * dt; carAudio.cine.speed = sp; carAudio.cine.throttle = t > 108 ? .1 : .35;
  van.position.set(trip.x, Math.sin(t * 9) * .012 + (Math.random() < .01 ? .03 : 0), CITY.z + 2.2); van.rotation.z = Math.sin(t * .7) * .006; van.userData.wheel.rotation.z = Math.sin(t * .5) * .3; van.userData.fresh.rotation.z = Math.sin(t * 2.1) * .3 + Math.sin(t * 9) * .05;
  driverCh.head.rotation.y = Math.sin(t * .3) * .15; carAudio.cine.listener.copy(van.position);
  for (const c of cityCars) { const dir = c.east ? 1 : -1; c.g.position.x += dir * c.speed * dt; if (c.g.position.x > trip.x + 400) c.g.position.x = trip.x - 300; if (c.g.position.x < trip.x - 300) c.g.position.x = trip.x + 400; for (const w of c.wheels) w.rotation.x += c.speed * dt / .34; c.v = c.speed; }
  for (const p of peds) { p.g.position.x += p.v * dt; p.g.rotation.y = p.v > 0 ? Math.PI / 2 : -Math.PI / 2; p.g.position.y = Math.abs(Math.sin(t * 6 + p.v * 10)) * .04; }
  if (Math.random() < dt * .08) honk();
  // rain around the van + drops on the glass
  const d = new THREE.Object3D(); rainP.forEach((p, i) => { p.y -= dt * 18; if (p.y < 0) { p.y = 22; p.x = rand(-25, 25); p.z = rand(-25, 25); } d.position.set(van.position.x + p.x, p.y, van.position.z + p.z); d.rotation.z = .25; d.updateMatrix(); rain.setMatrixAt(i, d.matrix); }); rain.instanceMatrix.needsUpdate = true;
  for (const dr of drops) { dr.y -= dr.v * dt * (Math.random() < .05 ? 8 : 1); dr.x -= dt * .25; if (dr.y < .75 || dr.x < -2.2) { dr.y = rand(1.4, 1.95); dr.x = rand(-1.5, 2.2); } dr.m.position.set(dr.x, dr.y, -.985); }
  // where Tori is looking: 0 = out her window, 1 = at Leah, 2 = forward at the driver / road
  const s = lookSeg(t), YAW = [Math.PI / 2 - .05 + Math.sin(t * .23) * .12, -Math.PI / 2 + .25, 0]; const yaw = YAW[s.a] + (YAW[s.b] - YAW[s.a]) * s.e;
  const atLeah = (s.a === 1 ? 1 - s.e : 0) + (s.b === 1 ? s.e : 0);
  // Leah gazes out her own window, then turns to you for the Fortnite question
  leah.head.rotation.y = -.9 + atLeah * 2.1; leah.head.rotation.x = .12 + Math.sin(t * .4) * .03;
  if (t > 82 && t < 88) leah.setMood('smile'); else if (t > 74 && t < 82) leah.setMood('neutral'); else if (t > 93 && leah.mood !== 'sad') leah.setMood('sad');
  // camera = Tori's eyes
  van.updateMatrixWorld(); const eye = new V3(-.35, 1.42 + Math.sin(t * 9) * .006, -.5).applyMatrix4(van.matrixWorld); camera.position.copy(eye);
  const pitch = -.05 + Math.sin(t * .31) * .02 - atLeah * .04; const dir = new V3(Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.sin(yaw) * Math.cos(pitch));
  dir.applyQuaternion(van.quaternion); camera.lookAt(eye.clone().add(dir)); van.updateMatrixWorld();
  if (t >= TRIP_LEN && trip.done) { const r = trip.done; trip.done = null; r(); }
}
