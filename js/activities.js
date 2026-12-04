// ===================== activities.js : NPCs, send-off, Jewish items, therapy, cold calls, phone calls, study quiz, protest =====================

// ---------- NPC crowd ----------
const LOOKS = []; for (let i = 0; i < 8; i++) LOOKS.push(npcLook(i));
const SHIRTS = [0x3b7dd8, 0xd84a3b, 0x4ab86a, 0xf2c230, 0x8a6ad8, 0xffffff, 0x333333, 0xe88aa8, 0x2a9d8f, 0x7a1f2b];
function npcAppearance(i) { const b = LOOKS[i % LOOKS.length]; return { ...b, shirt: pick(SHIRTS), pants: pick([0x2c3e66, 0x222222, 0x6b5b4c, 0x3a4a3a, 0x5a6a8a]), scale: rand(.86, .97) }; }
const npcs = [];
function makeNPC(i, parent, x, z, facing, gen, speed = 1.1) { const look = npcAppearance(i); const ch = makeCharacter(look); parent.add(ch.root); const n = { ch, look, pos: new V3(x, 0, z), facing, path: [], gen, speed: speed * rand(.85, 1.15), walkT: rand(0, 6), waitT: rand(0, 3), static: !gen }; ch.root.position.copy(n.pos); ch.root.rotation.y = facing; npcs.push(n); return n; }
function updateNPC(n, dt) {
  if (n.static) return; if (!n.ch.root.parent.visible) return;
  if (n.waitT > 0) { n.waitT -= dt; animWalk(n.ch, n.walkT, 0); return; }
  if (!n.path.length) n.path = n.gen(n); const tgt = n.path[0]; if (!tgt) return;
  const dx = tgt.x - n.pos.x, dz = tgt.z - n.pos.z, d = Math.hypot(dx, dz);
  if (d < .15) { n.path.shift(); if (tgt.wait) n.waitT = tgt.wait; return; }
  const sp = Math.min(d, n.speed * dt); n.pos.x += dx / d * sp; n.pos.z += dz / d * sp; n.facing = lerpAngle(n.facing, Math.atan2(dx, dz), Math.min(1, dt * 8));
  n.walkT += dt * n.speed * 5.5; animWalk(n.ch, n.walkT, 1); n.ch.root.position.copy(n.pos); n.ch.root.rotation.y = n.facing;
}
// store shoppers walk "Manhattan" routes between aisles
const LANES = [67.5, 72.5, 77.5, 85, 92.5, 97.5, 102.5];
function shopperPath(n) { const xa = n.pos.x, c = pick([40.5, 55.2]), xb = pick(LANES), t = rand(42, 54); return [{ x: xa, z: c }, { x: xb, z: c }, { x: xb, z: t, wait: rand(1, 4) }]; }
const mCart = M(0xc8ccd2, { metalness: .7, roughness: .35 });
for (let i = 0; i < 9; i++) { const n = makeNPC(i, storeG, pick(LANES), rand(42, 54), 0, shopperPath); if (i % 2 === 0) { const c = new THREE.Group(); c.position.set(0, 0, .55); n.ch.root.add(c); box(.5, .35, .7, mCart, 0, .75, .1, c); box(.06, .5, .06, mBlack, 0, .35, -.25, c); for (let k = 0; k < 3; k++) box(.15, .15, .15, M(pick(SHIRTS)), rand(-.12, .12), .98, rand(-.1, .3), c); } }
const cashiers = CHECKOUTS.map(([x, z], i) => { const n = makeNPC(i + 3, storeG, x + .4, z - .9, 0, null); n.ch.root.rotation.y = 0; return n; });
npcVoice('cashier', 'Cashier Dana', cashiers[0].look, true, 1.1, 1.05, 2); registerSpeaker('cashier', cashiers[0].ch.head);
// campus walkers
const CAMPUS_NODES = [[216, 49], [264, 49], [216, 87], [264, 87], [216, 69], [264, 69], [235, 30], [245, 30], [235, 100]];
function studentPath(n) { const [tx, tz] = pick(CAMPUS_NODES); const lane = n.pos.x < 240 ? 235 : 245; return [{ x: lane, z: n.pos.z }, { x: lane, z: tz }, { x: tx, z: tz, wait: rand(1, 5) }]; }
for (let i = 0; i < 12; i++) { const [x, z] = pick(CAMPUS_NODES); makeNPC(i + 1, campusG, x, z, 0, studentPath, 1.2); }
// sitting students on benches
for (const [x, z, r] of [[228.2, 86, Math.PI / 2], [251.8, 60, -Math.PI / 2], [232, 72.2, 0]]) { const n = makeNPC(Math.floor(rand(0, 8)), campusG, x, z, r, null); sitPose(n.ch); n.ch.root.position.y = -.4; }
// protest crowd (only visible during the rally)
const crowd = [];
for (let i = 0; i < 18; i++) { const row = Math.floor(i / 6), col = i % 6; const x = 234.5 + col * 2.2 + (row % 2) * 1.1 + rand(-.3, .3), z = 50.5 - row * 1.6 + rand(-.2, .2);
  const n = makeNPC(i, protestG, x, z, 0, null); const sg = new THREE.Group(); n.ch.arms.r.hand.add(sg); sg.position.set(0, -.05, 0); barLocal(new V3(0, 0, 0), new V3(0, -.9, 0), .03, mWoodLight, sg);
  plane(.7, .5, M(0xffffff, { map: signTex(SIGNS[i % SIGNS.length], pick(['#fff3a8', '#bfe8ff', '#ffd1dc', '#c8f2c8', '#ffffff'])), side: THREE.DoubleSide }), 0, -.95, .02, 0, 0, sg); sg.rotation.x = Math.PI;
  n.ch.arms.r.sh.rotation.x = -2.7; n.ch.arms.l.sh.rotation.x = -.3; crowd.push({ n, pump: 0, ph: rand(0, 6) }); }
const leader = makeNPC(5, protestG, 240, 55.5, Math.PI, null); leader.ch.root.position.y = .5; npcVoice('leader', 'Rally organizer Priya', leader.look, true, 1.15, 1.05, 1); registerSpeaker('leader', leader.ch.head);
// clinic people
const receptionist = makeNPC(2, clinicG, -104, 34.9, 0, null); npcVoice('reception', 'Receptionist Sam', receptionist.look, false, 1.1, 1.05, 1); registerSpeaker('reception', receptionist.ch.head);
const jordanLook = { skin: 0xe0ac8a, hair: 0x5a3a8a, shirt: 0xf5a9b8, pants: 0x2c3e66, fringe: true, hairCut: 1.6, faces: faceSet({ iris: '#5a4a3a', brow: '#3a2a1a', browW: 9 }, ['smile', 'neutral', 'shock', 'happy']), scale: .86 };
const jordan = makeCharacter(jordanLook); clinicG.add(jordan.root); jordan.root.position.set(-100.45, -.38, 45); jordan.root.rotation.y = Math.PI / 2; sitPose(jordan); jordan.setMood('neutral');
registerVoice('jordan', { name: 'Jordan (they/them)', female: true, slot: 3, pitch: 1.05, rate: 1.0, portrait: drawPortrait({ skin: 0xe0ac8a, hair: 0x5a3a8a, shirt: 0xf5a9b8, bg: '#e8f4ff', bg2: '#5bcefa' }, jordanLook.faces.smile) }); registerSpeaker('jordan', jordan.head);
// campus helpers
const raLook = npcAppearance(6); npcVoice('ra', 'RA Maya', raLook, true, 1.2, 1.08, 2);
const profLook = npcAppearance(1); npcVoice('prof', 'Professor Okafor', profLook, false, .9, .98, 1);
function updateCrowd(dt, t, chanting) { for (const c of crowd) { c.pump = Math.max(0, c.pump - dt * 2.5); const ch = c.n.ch; ch.arms.r.sh.rotation.x = -2.6 - c.pump * .5 + Math.sin(t * 2 + c.ph) * .08; ch.hips.position.y = .92 + c.pump * .08 + (chanting ? Math.abs(Math.sin(t * 3.6 + c.ph)) * .02 : 0); } leader.ch.arms.r.sh.rotation.x = -2.5 + Math.sin(t * 3) * .4; }

// ---------- camera override for cutscenes ----------
let camOverride = null; // {pos:V3, look:V3}
function camAt(px, py, pz, lx, ly, lz) { camOverride = { pos: new V3(px, py, pz), look: new V3(lx, ly, lz) }; }
function fade(fn) { const f = $('fade'); f.style.opacity = 1; return new Promise(r => setTimeout(() => { fn && fn(); setTimeout(() => { f.style.opacity = 0; r(); }, 250); }, 450)); }
function placeActor(a, x, y, z, facing) { a.pos.set(x, y, z); a.facing = facing; a.vy = 0; a.speed = 0; a.ch.root.position.copy(a.pos); a.ch.root.rotation.y = facing; }
function standPose(ch) { for (const s of ['l', 'r']) { ch.legs[s].hip.rotation.set(0, 0, 0); ch.legs[s].knee.rotation.set(0, 0, 0); ch.arms[s].sh.rotation.set(0, 0, 0); ch.arms[s].el.rotation.set(0, 0, 0); } ch.hips.position.y = .92; }
const sis = { leah: { checkin: false, study: false, protest: false, call: false, final: false, talked: false }, tori: { checkin: false, study: false, protest: false, call: false, final: false, talked: false } };

// ===================== MORNING: wake the girls & send-off =====================
async function wakeSister(id) {
  const lines = id === 'leah' ? [
    ['leah', "Mom, I'm up, I'm up. I've been up since six because SOMEONE was screaming at his video game."],
    ['mom', "Matthew is... passionate. Today's the big day, sweetheart! Westbrook University!"],
    ['leah', "I'm literally so ready. Do you know he used my good towel to wipe Cheeto dust off his keyboard?"],
  ] : [
    ['tori', "Mooom! Matthew ate the leftover pasta I labeled 'TORI — DO NOT TOUCH'. In Sharpie. In capital letters."],
    ['mom', "I'll make you more pasta when you come home for Shabbat. Are you packed?"],
    ['tori', "Packed since Tuesday! I am SO excited. I'm going to miss you... and I guess I'll miss Matthew. A little. Like, two percent."],
  ];
  await cutscene(async () => { const a = actors[id];
    if (sleepers[id]) { const hp = a.ch.head.getWorldPosition(new V3()), c = id === 'leah' ? [6.2, -2.2] : [-.4, -11.2]; camAt(c[0], F2 + 2.1, c[1], hp.x, hp.y, hp.z);
      await talk('mom', id === 'leah' ? '*opens the curtains* Rise and shine, sweetheart! Big day!' : '*sing-song* Toriii! Wakey wakey! College is calling!');
      a.ch.setMood('sleep'); await talk(id, id === 'leah' ? '*groans into pillow* Five more minutes... or five more years...' : '*mumbles* mmmf... tell college I said hi...');
      await talk('mom', id === 'leah' ? "I made coffee. The GOOD coffee." : "There are pancakes downstairs. With chocolate chips. Last chance before dorm food!");
      await wakeUp(id); a.ch.setMood('smile'); }
    camAt(a.pos.x + Math.sin(a.facing) * 2.6 + 1, a.pos.y + 1.9, a.pos.z + Math.cos(a.facing) * 2.6, a.pos.x, a.pos.y + 1.3, a.pos.z);
    for (const [w, l] of lines) { actors[w].ch.setMood(w === 'mom' ? 'smile' : (l.includes('!') ? 'annoyed' : 'smile')); await talk(w, l); }
    actors[id].ch.setMood('smile'); camOverride = null; });
  sis[id].talked = true; sfx.chime(); refreshHUD();
  if (sis.leah.talked && sis.tori.talked) { await wait(.4); await fade(() => { placeActor(actors.leah, 3.0, 0, 13.0, Math.PI); placeActor(actors.tori, 5.4, 0, 13.0, Math.PI); });
    toast('🧳 The girls are waiting at the curb with their suitcases. Go <b>send them off</b> at the shuttle!', 5); }
  else toast(`✅ ${id === 'leah' ? 'Leah' : 'Tori'} is up. Now the other one!`, 2.5);
}
async function sendOff() {
  await cutscene(async () => { camAt(4.2, 2.3, 8.6, 4.2, 1.2, 14.5); placeActor(actors.mom, 4.2, 0, 11.6, 0);
    mom.setMood('smile'); await talk('mom', "My girls! Off to college! I'm not crying. *sniff* I'm NOT crying, you're crying!");
    await talk('leah', "Mom. Promise me you'll make Matthew clean his room. It smells like a gym sock ate a pizza.");
    await talk('tori', "And make him eat a vegetable! An actual green one!");
    const c = await ask('mom', 'What do you tell them?', ['"I promise. Call me every day. I love you both so much."', '"Matthew will be FINE. Probably. Maybe."', '"Take a family picture first!"']);
    if (c === 2) { sfx.tone(1800, .08, 'square', .1); poof(new V3(4.2, 1.6, 12.4), 0xffffff, 20, .05, 2); await talk('narrator', '*CLICK* 📸 Perfect. Matthew is in the background, waving from his window in a hoodie.'); }
    else if (c === 1) { await talk('leah', "That is the least convincing thing you've ever said."); }
    // the goodbye hug — Mom completely loses it
    cry('mom', 30); mom.setMood('cry'); camAt(3.2, 1.9, 9.6, 4.2, 1.5, 12);
    for (const [s, ch] of [[-1, leah], [1, tori]]) { ch.arms.l.sh.rotation.set(-1.4, 0, .5); ch.arms.r.sh.rotation.set(-1.4, 0, -.5); }
    await talk('mom', "*sob* Oh, come here, come HERE. My babies! *sob* Eighteen years went by in like a WEEK!");
    leah.setMood('sad'); tori.setMood('sad');
    await talk('tori', "Moooom, don't cry or I'm gonna cry! ...Okay, I'm crying. Great. Thanks, Mom.");
    cry('tori', 6);
    await talk('leah', "Mom. Mom. We'll FaceTime you literally every day. You're gonna be so sick of us.");
    await talk('mom', "*sniff* I could never be sick of you. Did you pack the snacks? The sweaters? The tissues? Take the tissues. I need the tissues. Give me back one tissue.");
    await talk('matt', "*yelling from his window* BYE! DON'T TOUCH MY STUFF! ...Wait, you're leaving? ...Okay, love you guys. NOBODY TOUCH MY STUFF!");
    await talk('tori', "Love you Mom! Bye Matthew, you weirdo!");
    standPose(leah); standPose(tori); leah.setMood('smile'); tori.setMood('smile');
    camAt(-2, 3.4, 10.5, 6, 1, 17.5); dlgClose(); sfx.ring(); cry('mom', 14);
    suitcases.visible = false; actors.leah.ch.root.visible = actors.tori.ch.root.visible = false; await wait(.6);
    sfx.set('engine', true, .1); shuttleCol.x1 = shuttleCol.x2 = 9999; const x0 = shuttle.g.position.x;
    // Mom waves goodbye through her tears as the shuttle pulls away
    mom.noGesture = true; const waveT = setInterval(() => { mom.arms.r.sh.rotation.set(-2.7, 0, -.3 + Math.sin(performance.now() / 120) * .35); mom.arms.r.el.rotation.x = -.4; }, 30);
    await new Promise(r => tween(4.5, k => { shuttle.g.position.x = x0 + k * k * 70; for (const w of shuttle.wheels) w.rotation.x += .2; }, r)); sfx.set('engine', false);
    clearInterval(waveT); mom.noGesture = false; standPose(mom);
    shuttle.g.position.set(252, 0, 21.5); shuttle.g.rotation.y = -Math.PI / 2; Object.assign(shuttleCol, { x1: 249.4, x2: 254.6, z1: 20.4, z2: 22.6 });
    placeActor(actors.leah, 238.5, 0, 29.5, 0); placeActor(actors.tori, 241.5, 0, 29.5, 0); actors.leah.ch.root.visible = actors.tori.ch.root.visible = true;
    camAt(4.2, 1.9, 13.6, 4.2, 1.5, 11.6);
    await talk('mom', "*sniff* ...The house is so quiet. *blows nose* Okay. Okay! Pull it together. You're a professional. You have a son who survives on chips.");
    cry('mom', 0); crying.mom = 0; camOverride = null; mom.setMood('smile'); dlgClose();
    await collegeTrip(); // the long, sad drive through the city (Tori's POV)
    if (typeof onSendOffDone === 'function') onSendOffDone(); else { actors.leah.unlocked = actors.tori.unlocked = true; await talk('narrator', "🎓 Leah and Tori are off to Westbrook University!"); }
  });
  state.sentOff = true; sfx.fanfare(); refreshHUD();
}

// ===================== JEWISH ITEMS =====================
const judaica = { menorah: false, shabbat: false, mezuzah: false, plaque: false };
const menorahFlames = flames.filter(f => f.parent === menorah).sort((a, b) => a.position.x - b.position.x), shabbatFlames = flames.filter(f => f.parent === shabbat);
for (const f of flames) f.visible = false; plaque.visible = false;
function judaicaDone() { return Object.values(judaica).every(Boolean); }
function judaicaCheck(msg) { sfx.chime(); refreshHUD(); if (judaicaDone()) { toast('✡️ The home is ready: menorah lit, Shabbat table set, mezuzah blessed and the Shalom plaque hung. Beautiful!', 5); sayAs('mom', 'Now it feels like home.', 3); } else toast(msg, 3.5); }
function lightMenorah() { mom.setMood('smile'); sayAs('mom', 'Baruch atah Adonai... Happy Hanukkah!', 4); const center = menorahFlames.find(f => Math.abs(f.position.x) < .01); const order = [center, ...menorahFlames.filter(f => f !== center).reverse()];
  order.forEach((f, i) => setTimeout(() => { if (!f) return; f.visible = true; sfx.tone(900 + i * 60, .2, 'triangle', .1); poof(f.getWorldPosition(new V3()), 0xffd27a, 3, .01, .3); if (i === order.length - 1) { judaica.menorah = true; judaicaCheck('🕎 The menorah is glowing! ✡️'); } }, 400 + i * 380)); }
function lightShabbat() { sayAs('mom', 'Shabbat shalom! The challah smells amazing.', 3.5); shabbatFlames.forEach((f, i) => setTimeout(() => { f.visible = true; sfx.tone(1000, .25, 'triangle', .1); }, 400 + i * 500)); setTimeout(() => { judaica.shabbat = true; judaicaCheck('🕯️ Shabbat candles lit and the challah is covered.'); }, 1500); }
function kissMezuzah() { const a = actors.mom; a.facing = Math.PI; mom.arms.r.sh.rotation.x = -2.2; sayAs('mom', '*touches the mezuzah and kisses her fingers*', 2.5, false, { voice: false }); poof(new V3(2.27, 1.7, .3), 0xbfd8ff, 8, .02, .4); setTimeout(() => { mom.arms.r.sh.rotation.x = 0; judaica.mezuzah = true; judaicaCheck('📜 The mezuzah on the front door is blessed.'); }, 1200); }
function hangPlaque() { plaque.visible = true; plaque.scale.setScalar(.01); tween(.6, k => plaque.scale.setScalar(.01 + k * .99 + Math.sin(k * Math.PI) * .15)); sfx.pop(300); sayAs('mom', 'Shalom! Perfect.', 2); setTimeout(() => { judaica.plaque = true; judaicaCheck('✡️ The Shalom plaque is hung in the hallway.'); }, 700); }

// ===================== MOM AT WORK: therapy session =====================
async function therapySession() {
  let score = 0;
  await cutscene(async () => { const a = actors.mom; a.ch.root.visible = true; placeActor(a, -91.1, -.38, 45, -Math.PI / 2); sitPose(mom); a.seatedAt = 'clinic'; camAt(-96, 2.1, 40.6, -96, 1.0, 45.2);
    jordan.setMood('neutral'); await talk('jordan', "Hi, Dr. Mom. Honestly? I almost didn't come today.");
    let c = await ask('mom', 'How do you respond?', ['"I\'m really glad you did. This is a safe space, so take all the time you need."', '"Well, you\'re four minutes late, so let\'s get going."', '"Want to hear about MY week? My son threw a plate of food at me."']);
    if (c === 0) { score++; jordan.setMood('smile'); await talk('jordan', "...Okay. Thanks. That helps."); } else if (c === 1) { jordan.setMood('shock'); await talk('jordan', "Oh. Sorry. I'll... be quicker."); } else { jordan.setMood('happy'); await talk('jordan', "Wait, what?! ...Okay that's kind of funny. But can we talk about me?"); }
    jordan.setMood('neutral'); await talk('jordan', "So, Hanukkah is coming up. My whole family will be there. I want to tell my grandma that I'm nonbinary. I use they/them now.");
    c = await ask('mom', 'How do you respond?', ['"Thank you for trusting me with that, Jordan. How are you feeling about telling her?"', '"Are you sure it\'s not just a phase?"', '"Have you tried just... not thinking about it?"']);
    if (c === 0) { score++; jordan.setMood('smile'); await talk('jordan', "Scared, mostly. And kind of excited? It's a lot."); } else { jordan.setMood('shock'); await talk('jordan', c === 1 ? "...It's not a phase. I've known for years." : "I think about it every day. That's kind of the point."); jordan.setMood('neutral'); }
    await talk('jordan', "What if she keeps calling me by my old name? What if she's disappointed?");
    c = await ask('mom', 'How do you respond?', ['"Who you are is valid no matter how she reacts. Want to practice what you might say to her?"', '"Then just don\'t tell her. It\'s easier for everyone."', '"Grandmas are always totally fine with everything!"']);
    if (c === 0) { score++; jordan.setMood('smile'); await talk('jordan', "Yeah. Okay. Let's practice."); } else { jordan.setMood('neutral'); await talk('jordan', c === 1 ? "Easier for everyone except me, though." : "You haven't met my grandma. She has opinions about EVERYTHING."); }
    await talk('jordan', "'Bubbe, I love you. I'm nonbinary, and it would mean a lot if you used they/them for me, and called me Jordan.' ...How was that?");
    c = await ask('mom', 'How do you respond?', ['"That was clear, kind, and really brave. I\'m proud of you. And if it\'s hard, you can come back and we\'ll work through it together."', '"Hmm. Say it louder. With more confidence."', '"Eh. Maybe write her a letter instead?"']);
    if (c === 0) { score++; jordan.setMood('happy'); await talk('jordan', "I actually feel ready. Thank you, Dr. Mom. Seriously."); } else { jordan.setMood('neutral'); await talk('jordan', "Oh. Okay. I'll... keep working on it, I guess."); }
    if (score >= 3) { await talk('narrator', `✨ Breakthrough session! (${score}/4 affirming responses) Jordan leaves feeling seen and supported.`); actors.mom.money += 200; sfx.cash(); await talk('reception', "Dr. Mom, great session! Your paycheck is in: $150, plus a $50 referral bonus. Jordan's friend wants to book with you too!"); }
    else { await talk('narrator', `Only ${score}/4 affirming responses. Jordan needed more validation. Take a breath and try the session again.`); }
    camOverride = null; });
  standPose(mom); placeActor(actors.mom, -92.6, 0, 45, -Math.PI / 2); actors.mom.seatedAt = null; jordan.setMood('smile');
  if (score >= 3) { state.therapy = true; refreshHUD(); sfx.fanfare(); toast('💼 Work done! +$200. Mom is officially the best therapist in town. 🌈', 5); }
}

// ===================== MATTHEW: NeuralNest AI cold calls =====================
const PROSPECTS = [
  { id: 'barb', name: "Barb (Barb's Bagels)", female: true, pitch: .95, pay: 120, done: false, failed: false, steps: [
    ["Barb's Bagels, this is Barb, we're SLAMMED, what do you want?", ["Hi Barb! I'll be quick: I build AI that answers your phone orders so you're never slammed like this again.", 'Yo, is this the bagel lady? Lol.', 'Have you heard the good news about machine learning?'], ["Huh. Phone orders are killing us, honestly.", "Click. ...No, I'm still here, but you have five seconds.", 'Is this a cult?']],
    ["But I'm not a tech person. I still use a flip phone.", ["You don't have to be! It answers calls like a friendly employee and texts you each order.", 'It uses a transformer architecture with seventy billion parameters and RLHF.', "Honestly it's kind of complicated, I don't fully get it either."], ['A text? I can do texts. Barely.', 'I have no idea what any of that means.', "That's not super reassuring, kid."]],
    ["Okay. What's this gonna cost me?", ["$120 a month, first week free. If it doesn't save you time, cancel anytime.", 'Like... a lot? Name your price.', "Free! I'll figure out the money part later."], ["Alright, kid. You've got yourself a deal.", "I'm not naming your price for you!", "Free? What's the catch? I don't trust free."]],
  ] },
  { id: 'gary', name: 'Gary (Midwest Freight)', female: false, pitch: .8, pay: 400, done: false, failed: false, steps: [
    ["Gary speaking. If this is another AI startup, you have thirty seconds.", ['Then I only need ten. Our AI predicts late shipments before they happen. Want the other twenty?', "Please don't hang up, I really really need this.", 'Bro, AI is the future. Get on board or get left behind.'], ['...Okay. You have my attention.', 'This is not a great start, son.', "Don't call me bro."]],
    ["What's the catch?", ['Fair question. It needs your past shipment data. We encrypt it and never sell it.', "There's no catch. It's perfect.", "The catch is it's TOO good. Haha. Ha."], ['Good answer. Security matters to us.', 'Everything has a catch.', 'Uh huh.']],
    ['We tried something like this last year. It flopped.', ["Let's do a free two-week pilot on one route. If it doesn't beat your current system, you owe nothing.", "That's because it wasn't MY AI.", 'Okay so... do you want it or not?'], ['A no-risk pilot? Fine. Send me the contract. $400 a month if it works.', "Confidence is good. Arrogance isn't.", 'Not like this, I don\'t.']],
  ] },
  { id: 'linda', name: 'Linda (Smile Bright Dental)', female: true, pitch: 1.2, pay: 250, done: false, failed: false, steps: [
    ['Smile Bright Dental, this is Linda!', ['Hi Linda! Quick question: how many patients no-show on you each week?', 'Can I talk to the dentist? It is important. Very important.', 'Do you guys like AI? Yes or no.'], ['Ugh. Like fifteen. It is a NIGHTMARE.', 'Dr. Patel is with a patient. What is this about?', "Um. I don't know? Sure?"]],
    ['So what does your thing do?', ['It texts reminders and lets patients reschedule by chatting. Most offices cut no-shows in half.', "It's an AI. It does AI stuff.", 'My mom never misses a dentist appointment, so maybe your patients should be more like my mom.'], ['Oh, that would actually help so much.', 'Very specific. Thanks.', "...I'm going to tell Dr. Patel you said that."]],
    ['Dr. Patel is going to want to see numbers.', ["I'll email you a one-page case study and set up a 10-minute demo with Dr. Patel. Does Thursday work?", 'Numbers? Like... big ones. Trust me.', 'Just tell him it is good.'], ['Thursday works! Okay, I think we can sign up. $250 a month, right?', "I'm going to need more than 'trust me'.", "That's... not how this works."]],
  ] },
  { id: 'kevin', name: 'Kevin ("Crypto Kevin")', female: false, pitch: 1.25, pay: 80, done: false, failed: false, ethical: true, steps: [
    ["Yooo, AI guy! Perfect timing. I need a bot that writes a thousand five-star reviews for my restaurant. Fake ones. Can you do that?", ["Sorry Kevin, we don't do fake reviews. It's dishonest and it hurts real customers.", 'Sure! A thousand fake reviews coming right up.', 'How about two thousand?'], ['...Huh. Respect, honestly.', "Great! I'll pay in KevCoin.", 'NOW we are talking!']],
    ["Okay, okay. What CAN your AI do for me then?", ['It could answer real customer questions and take reservations, so more people actually come in.', 'Fake reviews. Final answer.', 'Nothing. Goodbye Kevin.'], ['Real customers? Wild concept. I kinda like it.', 'You literally just said no to that.', '*click*']],
    ['Fine. But I only have $80 in actual money.', ["$80 for a starter plan is fair. Let's build something honest.", "Can I get paid in KevCoin instead?", "Call me back when you're rich."], ["You've got a deal, honest AI guy. My sister runs a bakery too, I'll send her your way!", 'KevCoin is worth zero point zero zero zero one dollars, man.', 'Rude.']],
  ] },
];
PROSPECTS.forEach((p, i) => { const look = npcAppearance(i + 2); registerVoice('p_' + p.id, { name: p.name, female: p.female, slot: i, pitch: p.pitch, rate: 1.05, portrait: drawPortrait({ skin: look.skin, hair: look.hair, shirt: look.shirt, long: p.female, bg: '#e8eef8', bg2: '#5b6ad0' }, look.faces.smile) }); });
let chatLines = ['xX_Gamer_Xx: gg', 'MattB: ez', 'NeuralNest Bot: 3 new leads!'];
function pushChat(l) { chatLines.push(l); if (chatLines.length > 9) chatLines.shift(); drawChat(chatLines); }
async function coldCalls() {
  const avail = PROSPECTS.filter(p => !p.done && !p.failed); if (!avail.length) { PROSPECTS.forEach(p => p.failed = false); toast('📈 New leads came in overnight! (Failed leads reset)', 3); return coldCalls(); }
  await cutscene(async () => { matt.setMood('neutral'); camAt(6.9, 1.6, -11.3, 6.2, 1.1, -13.6);
    const pi = await ask('matt', `NeuralNest AI CRM 💼  Deals closed: ${state.deals}. Who should I call?`, [...avail.map(p => `📞 ${p.name}  (potential $${p.pay}/mo)`), 'Never mind']);
    if (pi >= avail.length) return; const p = avail[pi]; dlg.call = true; sfx.ring(); await wait(1.2);
    let good = 0;
    for (let s = 0; s < p.steps.length; s++) { const [line, opts, replies] = p.steps[s]; await talk('p_' + p.id, line);
      const order = [0, 1, 2].sort(() => Math.random() - .5); const c = order[await ask('matt', 'What do you say?', order.map(i => opts[i]))];
      await talk('matt', opts[c]); if (c === 0) good++; else matt.setMood('shock'); await talk('p_' + p.id, replies[c]); matt.setMood('neutral');
      if (good < s || replies[c] === '*click*') break; }
    if (good >= 2) { p.done = true; state.deals++; actors.matt.money += p.pay; sfx.cash(); matt.setMood('happy');
      await talk('narrator', `💰 DEAL CLOSED! ${p.name} signed with NeuralNest AI. Matthew earned $${p.pay}${p.ethical ? ' (and kept his integrity!)' : ''}. Total: $${actors.matt.money}.`);
      await talk('matt', pick(["LET'S GOOOO! Mom! MOM! I'M A CEO!", "Another one. NeuralNest to the moon!", "I'm literally a business genius."])); pushChat(`💰 MattB closed a deal: +$${p.pay}`); }
    else { p.failed = true; sfx.tone(300, .5, 'sawtooth', .08, 120); matt.setMood('angry'); await talk('narrator', `📵 ${p.name} hung up. Every answer counts: be clear, honest and helpful, and don't be weird.`); await talk('matt', 'Ugh. Okay. Next lead.'); }
    matt.setMood('neutral'); camOverride = null; });
  refreshHUD(); if (state.deals === 2) toast('📈 2 deals closed! Matthew now has real money to spend at <b>FreshMart</b>. Take the car!', 5);
}

// ===================== PHONE CALLS (press P) =====================
async function callSofya() {
  await cutscene(async () => { sfx.ring(); await wait(1.2);
    await talk('sofya', 'Hiii! Finally you call me. How is my favorite CEO?');
    let c = await ask('matt', 'Say something:', ["Better now that I'm talking to you.", 'Busy. Closing deals. Big moves only.', 'My mom made me eat broccoli.']);
    await talk('sofya', ['Aww, stop it. You are so cheesy.', `Big moves? Okay, Mister ${state.deals} deals.`, 'Good! I like your mom. She is smart.'][c]);
    c = await ask('sofya', 'Did you eat today? Real food, not energy drinks?', state.fed ? ['Yes! Mom made a healthy meal and it was actually amazing.', '...define "real food".'] : ['...define "real food".', 'Energy drinks have vitamins in them. Technically.']);
    if (state.fed && c === 0) await talk('sofya', "I'm so proud of you! Tell your mom she's a hero."); else await talk('sofya', 'Matthew! Go eat something green. Right now. I mean it.');
    c = await ask('sofya', 'And Friday, we are still going to dinner? You promised.', ['Of course. I already booked the table.', 'Friday? ...Yes. Definitely. I totally remembered.', 'Can we play video games instead?']);
    await talk('sofya', ['You are the best. Wear the nice shirt, not the hoodie.', 'You did not remember. But you are cute, so okay.', 'We can play ONE game. After dinner.'][c]);
    if (state.teddy) { await talk('matt', 'Also... I got you something. A giant teddy bear. Paid for with my AI money.'); await talk('sofya', "STOP. That's so cute! I'm naming him Matthew Junior."); }
    await talk('sofya', 'Okay, go make your money. Love you!'); await talk('matt', 'Love you too. Bye!'); });
  state.sofya = true; sfx.chime(); refreshHUD(); toast('💕 Called Sofya!', 3);
}
async function leahCallsMom() {
  await cutscene(async () => { sfx.ring(); await wait(1.2);
    await talk('mom', "Leah! My baby! How's college? Are you eating? Are you sleeping? Do you need socks?");
    await talk('leah', "I'm good, Mom. But Matthew keeps texting me AI pictures of me as a potato. At 3am.");
    const c = await ask('leah', 'What do you say?', ['Can you PLEASE tell him to stop?', 'Okay, the potato one in a graduation cap was kind of funny.', "Honestly... I kind of miss you guys."]);
    await talk('mom', ["I'll talk to him. He just misses you and doesn't know how to say it.", "I saw that one. He made it my phone background. I'm keeping it.", "Oh, sweetheart. We miss you too. Even Matthew. He sat in your room yesterday."][c]);
    await talk('leah', 'Love you, Mom. Tell Matthew he still owes me a towel.'); });
  sis.leah.call = true; sfx.chime(); refreshHUD(); toast('📱 Leah called Mom!', 3);
}
async function toriCallsMatt() {
  await cutscene(async () => { sfx.ring(); await wait(1.2);
    await talk('matt', "*chewing* ...Hello?");
    await talk('tori', "Matthew. Be honest. Did you eat my pasta? The one labeled TORI, DO NOT TOUCH?");
    await talk('matt', '...No.');
    const c = await ask('tori', 'What do you say?', ["You literally have red sauce on your face. I can hear it.", "It's fine. I forgive you. How's your AI thing going?", "I'm telling Mom."]);
    await talk('matt', ["How can you HEAR sauce?!", `Actually? Pretty good! I closed ${state.deals} deal${state.deals === 1 ? '' : 's'}. I'm basically a tech billionaire.`, 'NO. Okay, okay, I ate it. I\'ll buy you pasta at FreshMart. With my AI money.'][c]);
    await talk('tori', "Love you, weirdo. Clean your room, it's visible from space.");
    await talk('matt', 'Love you too. Mom is literally cleaning it right now. It is very loud.'); });
  sis.tori.call = true; sfx.chime(); refreshHUD(); toast('📱 Tori called Matthew!', 3);
}

// ===================== COLLEGE SCENES =====================
async function leahCheckIn() { await cutscene(async () => { camAt(219, 2.2, 90.5, 214.5, 1.4, 87);
  await talk('ra', "Welcome to Maple Dorms! I'm Maya, your RA. You must be Leah! You're in room 304... with your sister Tori!");
  await talk('leah', "Wait, really? Okay. Honestly that's fine. At least it's not Matthew.");
  await talk('ra', "Ha! Everybody has a Matthew. Here's your key and a free pizza coupon. Study hard, and there's a peaceful rally at the Student Center later if you care about campus mental health services!");
  await talk('leah', "I definitely care. Okay, library first. I'm going to be the best psych major this school has ever seen."); });
  sis.leah.checkin = true; sfx.chime(); refreshHUD(); toast('🔑 Checked in to Maple Dorms! Next: study at the <b>Library</b>.', 4); }
async function toriClass() { await cutscene(async () => { camAt(219, 2.2, 53.5, 214.5, 1.4, 50);
  await talk('prof', "Good morning! Welcome to Biology 101. I'm Professor Okafor. Today: the cell. The tiny, magnificent building block of all life!");
  await talk('tori', "*whispering* Oh my gosh, I love her already.");
  await talk('prof', "Your first quiz is Friday. I recommend the Library. Also, the mitochondria is the powerhouse of the cell. Write that down. It will be on the quiz.");
  await talk('tori', "Writing it down in glitter pen. Okay, library time!"); });
  sis.tori.checkin = true; sfx.chime(); refreshHUD(); toast('📚 First class done! Next: study at the <b>Library</b>.', 4); }

// ---------- quiz mini-game ----------
const QBANK = {
  leah: [['Who is known as the father of psychoanalysis?', 'Sigmund Freud', 'B. F. Skinner', 'Jean Piaget', 'Abraham Maslow'], ["The base of Maslow's hierarchy of needs is:", 'Physiological needs', 'Self-actualization', 'Esteem', 'Belonging'],
    ['Pavlov showed classical conditioning using:', 'Dogs', 'Pigeons', 'Rats', 'Cats'], ['Which brain area is most tied to forming new memories?', 'Hippocampus', 'Cerebellum', 'Medulla', 'Occipital lobe'],
    ['"Confirmation bias" means:', 'Favoring info that supports what you already believe', 'Always confirming your plans', 'A fear of being wrong', 'Remembering only good things'], ['CBT stands for:', 'Cognitive Behavioral Therapy', 'Calm Brain Training', 'Core Belief Testing', 'Clinical Bias Theory'],
    ['The "bystander effect": people are less likely to help when…', 'Other people are present', "They're alone", "It's daytime", 'They are tired'], ['Piaget is famous for his stages of:', 'Cognitive development', 'Grief', 'Sleep', 'Moral panic'],
    ['In sociology, a "norm" is:', 'A shared expectation for behavior', 'A type of survey', 'An average income', 'A law passed by Congress'], ['"Groupthink" is when:', 'The desire for harmony leads to bad decisions', 'Groups think faster', 'Everyone disagrees', 'A group studies together'],
    ['The study of society and social behavior is:', 'Sociology', 'Geology', 'Astrology', 'Ornithology'], ['The fight-or-flight response is driven by the:', 'Sympathetic nervous system', 'Parasympathetic nervous system', 'Spinal fluid', 'Appendix']],
  tori: [['The powerhouse of the cell is the:', 'Mitochondria', 'Nucleus', 'Ribosome', 'Golgi body'], ["DNA's shape is a:", 'Double helix', 'Single strand', 'Triple braid', 'Flat sheet'],
    ['Photosynthesis happens in the:', 'Chloroplast', 'Mitochondria', 'Cell wall', 'Vacuole'], ['The universal blood donor type is:', 'O negative', 'AB positive', 'A positive', 'B negative'],
    ['How many chromosomes do most humans have?', '46', '23', '48', '64'], ['Enzymes are mostly made of:', 'Proteins', 'Fats', 'Sugars', 'Minerals'],
    ['Plants absorb this gas for photosynthesis:', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'], ['Who proposed evolution by natural selection?', 'Charles Darwin', 'Isaac Newton', 'Marie Curie', 'Gregor Mendel'],
    ['The largest organ of the human body is the:', 'Skin', 'Liver', 'Brain', 'Lungs'], ['The "control center" of the cell is the:', 'Nucleus', 'Membrane', 'Cytoplasm', 'Lysosome'],
    ['Red blood cells carry oxygen using:', 'Hemoglobin', 'Insulin', 'Keratin', 'Chlorophyll'], ['The father of genetics, famous for pea plants:', 'Gregor Mendel', 'Louis Pasteur', 'Albert Einstein', 'Carl Linnaeus']],
};
const quiz = { on: false };
function startQuiz(who, n, pass, title, onDone, bank) {
  const qs = (bank || QBANK[who]).slice().sort(() => Math.random() - .5).slice(0, n).map(q => { const ans = q.slice(1).map((t, i) => ({ t, ok: i === 0 })).sort(() => Math.random() - .5); return { q: q[0], ans }; });
  Object.assign(quiz, { on: true, who, qs, i: 0, score: 0, pass, title, onDone, t: 15, locked: false }); mode = 'quiz'; document.exitPointerLock?.(); $('quizUI').classList.remove('hidden'); showQ(); }
function showQ() { const q = quiz.qs[quiz.i]; quiz.t = 15; quiz.locked = false; $('quizTitle').textContent = `${quiz.title} — Question ${quiz.i + 1}/${quiz.qs.length}  ·  Score ${quiz.score}`; $('quizQ').textContent = q.q;
  const box = $('quizA'); box.innerHTML = ''; q.ans.forEach((a, i) => { const b = document.createElement('button'); b.className = 'qa'; b.innerHTML = `<b>${i + 1}</b> ${a.t}`; b.onclick = () => answerQ(i); box.appendChild(b); }); speak(q.q, quiz.who, { volume: .9 }); }
function answerQ(i) { if (!quiz.on || quiz.locked) return; quiz.locked = true; const q = quiz.qs[quiz.i]; const btns = $('quizA').children; q.ans.forEach((a, k) => { if (a.ok) btns[k].classList.add('right'); else if (k === i) btns[k].classList.add('wrong'); });
  const ok = i >= 0 && q.ans[i].ok; if (ok) { quiz.score++; sfx.chime(); actors[quiz.who].ch.setMood('happy'); } else { sfx.buzzer(); actors[quiz.who].ch.setMood('shock'); }
  speak(ok ? pick(['Yes!', 'Nailed it!', 'Easy!', 'Got it!']) : pick(['Ugh, no!', 'Oops!', 'Wait, what?']), quiz.who);
  setTimeout(() => { actors[quiz.who].ch.setMood('smile'); quiz.i++; if (quiz.i < quiz.qs.length) showQ(); else endQuiz(); }, 1300); }
function endQuiz() { const passed = quiz.score >= quiz.pass; $('quizQ').textContent = passed ? `🎉 Passed! ${quiz.score}/${quiz.qs.length}` : `😩 ${quiz.score}/${quiz.qs.length}. You need ${quiz.pass} to pass. Try again!`; $('quizA').innerHTML = '';
  if (passed) sfx.fanfare(); setTimeout(() => { $('quizUI').classList.add('hidden'); quiz.on = false; mode = 'walk'; inputCooldown = .3; quiz.onDone(passed); }, 2200); }
function updateQuiz(dt) { if (!quiz.on || quiz.locked) return; quiz.t -= dt; $('quizTimer').style.width = clamp(quiz.t / 15 * 100, 0, 100) + '%'; if (quiz.t <= 0) answerQ(-1); }
function studySession(who) { startQuiz(who, 6, 4, who === 'leah' ? '📖 Psychology & Sociology study session' : '🧬 Biology study session', ok => { if (ok) { sis[who].study = true; protestG.visible = true; refreshHUD(); sayAs(who, who === 'leah' ? "Okay, I'm basically a therapist now. Just like Mom." : 'Mitochondria! POWERHOUSE! I knew it!', 3);
  toast(`✅ Study session passed! A <b>peaceful rally</b> is starting by the fountain, near the Student Center.`, 5); } }); }
function finalExam(who) { startQuiz(who, 8, 6, who === 'leah' ? '🎓 PSYCH 101 FINAL EXAM' : '🎓 BIO 101 FINAL EXAM', ok => { if (ok) { sis[who].final = true; refreshHUD(); sfx.fanfare(); poof(actors[who].pos.clone().add(new V3(0, 2, 0)), 0xf4d77a, 40, .05, 2);
  toast(`🎓 ${who === 'leah' ? 'Leah' : 'Tori'} ACED the final! Straight A's!`, 5); sayAs(who, who === 'leah' ? "A plus! I'm calling Mom. Actually, I'm telling Matthew first so he's jealous." : "I GOT AN A! Professor Okafor said I'm a natural!", 4); } }); }

// ---------- protest chant rhythm mini-game ----------
const CHANTS = [
  ['What do we want?', 'MENTAL HEALTH CARE!'], ['When do we want it?', 'NOW!'], ['Hey hey, ho ho,', 'TUITION HIKES HAVE GOT TO GO!'],
  ['Whose campus?', 'OUR CAMPUS!'], ['Education is', 'A RIGHT!'], ['Peaceful, loud,', 'AND PROUD!'],
];
const chant = { on: false };
function startChant(who) {
  const bpm = 100, beat = 60 / bpm; const notes = []; let tb = 4; const lines = [];
  for (const [call, resp] of CHANTS) { lines.push({ t: tb * beat, text: call, call: true }); tb += 4; lines.push({ t: tb * beat, text: resp, call: false }); for (let k = 0; k < 4; k++) notes.push({ t: (tb + k) * beat, hit: null }); tb += 4; }
  Object.assign(chant, { on: true, who, beat, notes, lines, t: -1, end: (tb + 2) * beat, hits: 0, perfect: 0, li: -1, msg: '', msgT: 0, lastBeat: -1 });
  mode = 'chant'; document.exitPointerLock?.(); $('chantUI').classList.remove('hidden'); protestG.visible = true;
  const a = actors[who]; placeActor(a, 240, 0, 52.2, 0); camAt(243.5, 2.6, 46.5, 240, 1.6, 54.5);
  sayAs('leader', "Thank you all for coming! This is a PEACEFUL rally. Follow my lead, and press SPACE on the beat!", 4);
}
function chantHit() { if (!chant.on) return; let best = null, bd = 1e9; for (const n of chant.notes) { if (n.hit !== null) continue; const d = Math.abs(n.t - chant.t); if (d < bd) { bd = d; best = n; } }
  if (best && bd < .2) { best.hit = bd < .08 ? 2 : 1; chant.hits++; if (best.hit === 2) chant.perfect++; chant.msg = best.hit === 2 ? 'PERFECT!' : 'GOOD!'; chant.msgT = .5; sfx.drum(); for (const c of crowd) if (Math.random() < .8) c.pump = 1; actors[chant.who].ch.arms.r.sh.rotation.x = -2.8; }
  else { chant.msg = 'off beat'; chant.msgT = .4; sfx.tone(200, .1, 'square', .05); } }
function updateChant(dt, t) {
  if (!chant.on) return; chant.t += dt; sfx.set('crowd', true, .06); const a = actors[chant.who]; a.ch.arms.r.sh.rotation.x += (-.2 - a.ch.arms.r.sh.rotation.x) * Math.min(1, dt * 6);
  const bi = Math.floor(chant.t / chant.beat); if (bi !== chant.lastBeat && chant.t > 0) { chant.lastBeat = bi; sfx.tone(bi % 4 === 0 ? 90 : 70, .1, 'sine', .15, 45); }
  for (let i = chant.lines.length - 1; i >= 0; i--) if (chant.t >= chant.lines[i].t) { if (chant.li !== i) { chant.li = i; const l = chant.lines[i]; if (l.call) sayAs('leader', l.text, 2.2, false, { rate: 1.25 }); else { sayAs(chant.who, l.text, 2.2, false, { voice: false }); } $('chantText').innerHTML = l.call ? `<small>Priya:</small> ${l.text}` : `<b>EVERYONE:</b> ${l.text}`; } break; }
  for (const n of chant.notes) if (n.hit === null && chant.t - n.t > .22) { n.hit = 0; chant.msg = 'miss'; chant.msgT = .3; }
  // draw lane
  const c = $('chantLane'), g = c.getContext('2d'), W = c.width, H = c.height, hx = 90; g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(20,10,30,.55)'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(hx, H / 2, 26, 0, 7); g.stroke();
  for (const n of chant.notes) { const x = hx + (n.t - chant.t) * 260; if (x < -40 || x > W + 40) continue; g.fillStyle = n.hit === null ? '#ffd23f' : n.hit ? '#5fd08a' : '#ff5c5c'; g.globalAlpha = n.hit === null ? 1 : .35; g.beginPath(); g.arc(x, H / 2, 20, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#222'; g.font = 'bold 16px Segoe UI'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✊', x, H / 2 + 1); }
  if (chant.msgT > 0) { chant.msgT -= dt; g.fillStyle = chant.msg === 'PERFECT!' ? '#5fd08a' : chant.msg === 'GOOD!' ? '#ffd23f' : '#ff8a8a'; g.font = 'bold 26px Segoe UI'; g.textAlign = 'left'; g.fillText(chant.msg, hx + 40, 24); }
  $('chantScore').textContent = `${chant.hits} / ${chant.notes.length} on beat`;
  if (chant.t >= chant.end) endChant();
}
function endChant() { chant.on = false; const pct = chant.hits / chant.notes.length; const who = chant.who; $('chantUI').classList.add('hidden'); sfx.set('crowd', false);
  cutscene(async () => { if (pct >= .55) { sfx.fanfare(); for (const c of crowd) c.pump = 1;
      await talk('leader', `That was AMAZING! ${Math.round(pct * 100)}% on beat! The Dean's office just agreed to meet with student reps about more counselors on campus!`);
      await talk(who, who === 'leah' ? "We actually did something. Peacefully. I'm literally shaking. Mom is going to be so proud." : 'That was the best thing ever! My voice is gone! Worth it!');
      sis[who].protest = true; toast('✊ Peaceful rally complete: the students were heard! 🎉', 4.5); }
    else { await talk('leader', `Good energy, but only ${Math.round(pct * 100)}% on beat! Let's run it again, friends: louder and together!`); }
    camOverride = null; }, { after: 'walk' }).then(() => refreshHUD()); }
// ---------- the girls are asleep in their beds at the start ----------
const SLEEP = { leah: { head: [8.55, -3.7], yaw: -Math.PI / 2, pos: [7.5, -3.7], out: [6.4, -3.7, -Math.PI / 2], col: 0x6a4a8a }, tori: { head: [-2.2, -13.5], yaw: 0, pos: [-2.2, -12.6], out: [-1.1, -12.4, Math.PI / 2], col: 0xf2d06a } };
const sleepers = {};
function laySleeping(id) {
  const S = SLEEP[id], a = actors[id], ch = a.ch; standPose(ch); a.seatedAt = 'bed'; ch.setMood('sleep');
  const dir = new V3(-Math.sin(S.yaw), 0, -Math.cos(S.yaw)), len = 1.64 * ch.root.scale.x, y = F2 + .7;
  ch.root.rotation.order = 'YXZ'; ch.root.rotation.set(-Math.PI / 2, S.yaw, 0); ch.root.position.set(S.head[0] - dir.x * len, y, S.head[1] - dir.z * len);
  ch.arms.l.sh.rotation.set(0, 0, .12); ch.arms.r.sh.rotation.set(0, 0, -.12); ch.legs.l.knee.rotation.x = .15;
  a.pos.set(S.pos[0], F2, S.pos[1]); a.facing = S.yaw;
  const bl = new THREE.Mesh(new THREE.BoxGeometry(.78, .16, 1.15), M(S.col, { roughness: 1 })); bl.position.copy(ch.root.position).addScaledVector(dir, .55); bl.position.y = y + .08; bl.rotation.y = S.yaw; bl.castShadow = true; scene.add(bl);
  sleepers[id] = { blanket: bl, zT: 0, breathe: 0 };
}
function wakeUp(id) {
  const S = SLEEP[id], a = actors[id], ch = a.ch, sl = sleepers[id]; if (!sl) return Promise.resolve(); delete sleepers[id];
  const from = ch.root.position.clone(), to = new V3(S.out[0], F2, S.out[1]); scene.remove(sl.blanket); sfx.whoosh();
  return new Promise(r => tween(1.3, k => { const e = k * k * (3 - 2 * k); ch.root.rotation.x = -Math.PI / 2 * (1 - e); ch.root.rotation.y = S.yaw + (S.out[2] - S.yaw) * e; ch.root.position.lerpVectors(from, to, e); ch.root.position.y = F2 + .7 * (1 - e) + Math.sin(e * Math.PI) * .25; ch.arms.l.sh.rotation.x = -2.6 * Math.sin(e * Math.PI); ch.arms.r.sh.rotation.x = -2.6 * Math.sin(e * Math.PI); },
    () => { ch.root.rotation.order = 'XYZ'; ch.root.rotation.set(0, S.out[2], 0); ch.hips.scale.set(1, 1, 1); standPose(ch); a.seatedAt = null; placeActor(a, S.out[0], F2, S.out[1], S.out[2]); const fx = Math.sin(S.out[2]), fz = Math.cos(S.out[2]); placeActor(actors.mom, S.out[0] + fx * 1.15, F2, S.out[1] + fz * 1.15, S.out[2] + Math.PI); r(); }));
}
const zTex = ctex(64, 64, g => { g.fillStyle = '#ffffff'; g.font = 'bold 52px Segoe UI'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Z', 32, 34); });
let snoreT = 0;
function updateSleepers(dt) {
  for (const id in sleepers) { const sl = sleepers[id], ch = actors[id].ch; if (!ch.root.visible) continue; sl.breathe += dt; ch.hips.scale.set(1, 1, 1 + Math.sin(sl.breathe * 1.6) * .04);
    sl.zT -= dt; if (sl.zT <= 0) { sl.zT = 1.1; const p = ch.head.getWorldPosition(new V3()); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, opacity: .9, depthWrite: false, color: 0xbfd8ff })); s.scale.setScalar(.14); s.position.copy(p).add(new V3(0, .25, 0)); particle(s, new V3(rand(-.08, .08), .3, rand(-.08, .08)), 2.2); } }
  snoreT -= dt; if (snoreT <= 0 && sfx.ctx) { snoreT = 3.2; for (const id in sleepers) { const d = actors[id].pos.distanceTo(active.pos); if (d > 6) continue; const C = sfx.ctx, t = C.currentTime, s = C.createBufferSource(); s.buffer = sfx.noise; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 3; const g = C.createGain(); const v = .045 * (1 - d / 6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .7); g.gain.linearRampToValueAtTime(0, t + 1.4); s.connect(f); f.connect(g); g.connect(sfx.master); s.start(t, rand(0, 1), 1.5); } }
}
