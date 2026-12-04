// ===================== extras.js : more layers — laundry, garden, challah, more therapy, ranked match, investor pitch, jog, Sofya date, survey, leaves, clubs, dreidels =====================
const X = { plants: 0, laundry: false, challah: false, extraSessions: 0, ranked: false, investor: false, jog: false, sofyaPicked: false, date: false, survey: 0, surveyed: new Set(), leaves: 0, leafLab: false, club: { leah: null, tori: null }, dreidels: 0, flagFound: 0 };
const sessionsDone = () => (state.therapy ? 1 : 0) + X.extraSessions;

// ---------- hidden dreidels (collectibles for every character) ----------
const DREIDEL_SPOTS = [[8.4, F2, -1.0], [-2.4, F2, -9.2], [8.4, F2, -12.6], [-.4, F2, -1.6], [-2.5, 0, -1.2], [2.5, 0, -7.2], [8.5, 0, -6.6], [4, 0, -17], [30, 0, 8], [-40, 0, 9], [85, 0, 50.5], [66.2, 0, 40.5], [-108, 0, 44], [288, 0, 70], [200, 0, 66], [240, 0, 108]];
const dreidels = DREIDEL_SPOTS.map(([x, y, z]) => { const g = new THREE.Group(); g.position.set(x, y + .45, z); scene.add(g);
  const body = box(.18, .18, .18, M(0x2f6fe0, { metalness: .5, roughness: .3 }), 0, 0, 0, g); const tip = new THREE.Mesh(new THREE.ConeGeometry(.127, .14, 4), mGold); tip.rotation.set(Math.PI, Math.PI / 4, 0); tip.position.y = -.16; g.add(tip); cyl(.025, .025, .12, mGold, 0, .15, 0, g, 8);
  const lt = new THREE.PointLight(0x6fa8ff, 1.2, 2.5); lt.position.y = .2; g.add(lt); return { g, alive: true, x, y, z }; });
function updateDreidels(dt, t) { for (const d of dreidels) { if (!d.alive) continue; d.g.rotation.y += dt * 3; d.g.position.y = d.y + .45 + Math.sin(t * 2 + d.x) * .08; const a = active.pos; if (Math.abs(a.y - d.y) < 1.4 && Math.hypot(a.x - d.x, a.z - d.z) < 1.1) {
  d.alive = false; X.dreidels++; active.money += 10; sfx.chime(); poof(d.g.position.clone(), 0x6fa8ff, 18, .03, 1.2); scene.remove(d.g); toast(`🪀 Found a hidden dreidel! (${X.dreidels}/${dreidels.length}) +$10`, 2.5); if (X.dreidels === dreidels.length) { active.money += 100; toast('🏆 ALL DREIDELS FOUND! +$100 bonus! Nes gadol haya po!', 5); sfx.fanfare(); } refreshHUD(); } } }

// ---------- MOM: garden beds ----------
const BEDS = [[-2.2, 6], [-2.2, 9.5], [4.6, 6.4], [6.8, 9.2], [8.6, 6.2]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(1.1, .18, .6, M(0x6b4a2a), 0, .09, 0, g); box(1.0, .04, .5, M(0x3a2614, { roughness: 1 }), 0, .19, 0, g);
  const flowers = []; for (let i = 0; i < 6; i++) { const f = new THREE.Group(); f.position.set(-.38 + i * .15, .2, rand(-.12, .12)); g.add(f); cyl(.01, .01, .3, M(0x4a8a3a), 0, .15, 0, f, 5); const head = sph(.05, M(pick([0xff6fa8, 0xffd23f, 0xb06aff, 0xff8a4a])), 0, .32, 0, f, 8, 6); f.rotation.z = rand(1, 1.3) * (i % 2 ? 1 : -1); flowers.push({ f, head, base: head.material.color.clone() }); head.material.color.lerp(new THREE.Color(0x6a5a3a), .7); }
  addCol(x - .55, x + .55, z - .3, z + .3, 0, .3); return { g, x, z, flowers, watered: false }; });
const can = new THREE.Group(); box(.16, .18, .28, M(0x2a9d8f, { metalness: .4 }), 0, 0, 0, can); barLocal(new V3(0, 0, .12), new V3(0, .08, .3), .03, M(0x2a9d8f), can); can.visible = false; mom.arms.r.hand.add(can); can.position.set(0, -.12, .1);
function waterBed(b) { can.visible = true; mom.arms.r.sh.rotation.x = -1; sfx.set('water', true, .1); let k0 = 0;
  tween(1.8, k => { sfx.set('water', true, .1); if (Math.random() < .6) { const m = new THREE.Mesh(new THREE.SphereGeometry(.015, 4, 3), M(0x8fd0ff)); m.position.set(b.x + rand(-.4, .4), .9, b.z + rand(-.2, .2)); particle(m, new V3(0, -2, 0), .4); } for (const f of b.flowers) { f.f.rotation.z *= .97; f.head.material.color.lerp(f.base, .04); f.head.scale.setScalar(1 + k * .4); } },
    () => { can.visible = false; b.watered = true; X.plants++; sfx.chime(); poof(new V3(b.x, .6, b.z), 0xffd6f0, 12, .03, .8); toast(`🌷 Flower bed watered (${X.plants}/5)`, 2); if (X.plants === 5) { sayAs('mom', 'My garden is happy again!', 2.5); toast('🌻 The whole garden is blooming!', 3.5); } refreshHUD(); }); }

// ---------- MOM: laundry (upstairs hallway) ----------
{ const wg = new THREE.Group(); wg.position.set(8.5, F2, -6); scene.add(wg); for (const [z, lab] of [[-.45, 'WASH'], [.45, 'DRY']]) { box(.7, .9, .78, mWhite, 0, .45, z, wg); const door = new THREE.Mesh(new THREE.CircleGeometry(.24, 24), M(0x9fc8e8, { metalness: .5, roughness: .1 })); door.position.set(-.36, .45, z); door.rotation.y = -Math.PI / 2; wg.add(door); box(.02, .08, .6, M(0x333333), -.355, .83, z, wg); }
  addCol(8.1, 8.9, -6.85, -5.15, F2, F2 + 1); }
const LAUNDRY = [['🧦 Crusty white gym socks', 'Whites'], ['👕 Black "NeuralNest AI" hoodie', 'Darks'], ['👖 Dark wash jeans', 'Darks'], ['🩲 White undershirts', 'Whites'], ['👕 Bright red gaming jersey', 'Colors'], ['🧣 Mom\'s silk scarf', 'Delicates'], ['🛏️ White bedsheets (with Cheeto dust)', 'Whites'], ['🩳 Green basketball shorts', 'Colors'], ['🧥 Navy blue sweatpants', 'Darks'], ['👗 Tori\'s lacy sundress', 'Delicates'], ['🧢 Yellow T-shirt with a pizza stain', 'Colors'], ['🖤 Leah\'s black band T-shirt', 'Darks']].map(([q, a]) => [`Which pile? ${q}`, a, ...['Whites', 'Darks', 'Colors', 'Delicates'].filter(x => x !== a)]);
function doLaundry() { startQuiz('mom', 8, 6, '🧺 Sort Matthew\'s mountain of laundry', ok => { if (ok) { X.laundry = true; sfx.fanfare(); toast('🧺 Laundry sorted, washed & folded! It smells like lavender instead of gamer.', 4.5); sayAs('mom', 'Nothing beats fresh laundry.', 2.5); refreshHUD(); } }, LAUNDRY); }

// ---------- MOM: braid the challah (memory sequence game) ----------
const seq = { on: false };
const ARW = { ArrowLeft: '⬅️', ArrowUp: '⬆️', ArrowRight: '➡️', ArrowDown: '⬇️' };
function startChallah() { Object.assign(seq, { on: true, round: 0, lens: [4, 5, 6], fails: 0, onDone: ok => { if (ok) { X.challah = true; sfx.fanfare(); toast('🍞 A beautiful six-strand challah, golden brown! Ready for Shabbat.', 4); sayAs('mom', 'Just like my grandmother made it.', 3); refreshHUD(); } } });
  mode = 'seq'; document.exitPointerLock?.(); $('seqUI').classList.remove('hidden'); seqRound(); }
function seqRound() { const n = seq.lens[seq.round]; seq.pattern = Array.from({ length: n }, () => pick(Object.keys(ARW))); seq.input = []; seq.showing = true; $('seqTitle').textContent = `🍞 Braid the challah — round ${seq.round + 1}/3: watch the braid pattern...`; $('seqIn').textContent = '';
  let i = 0; const show = () => { if (i >= n) { $('seqShow').textContent = '❔'; seq.showing = false; $('seqTitle').textContent = `🍞 Round ${seq.round + 1}/3: repeat the pattern with the arrow keys (or the buttons)!`; return; } $('seqShow').textContent = ARW[seq.pattern[i]]; sfx.tone(500 + Object.keys(ARW).indexOf(seq.pattern[i]) * 120, .25, 'triangle', .12); i++; setTimeout(() => { $('seqShow').textContent = '·'; setTimeout(show, 200); }, 550); }; setTimeout(show, 700); }
function seqKey(code) { if (!seq.on || seq.showing || !ARW[code]) return; seq.input.push(code); $('seqIn').textContent = seq.input.map(c => ARW[c]).join(' '); sfx.tone(500 + Object.keys(ARW).indexOf(code) * 120, .15, 'triangle', .1); const i = seq.input.length - 1;
  if (seq.input[i] !== seq.pattern[i]) { sfx.buzzer(); seq.fails++; if (seq.fails >= 3) return endSeq(false); $('seqTitle').textContent = '😬 The dough tangled! Watch again...'; seq.showing = true; setTimeout(seqRound, 900); return; }
  if (seq.input.length === seq.pattern.length) { sfx.chime(); seq.round++; if (seq.round >= 3) return endSeq(true); seq.showing = true; setTimeout(seqRound, 700); } }
function endSeq(ok) { seq.on = false; $('seqTitle').textContent = ok ? '🎉 Perfect braid!' : '😩 Too many tangles. Try again!'; setTimeout(() => { $('seqUI').classList.add('hidden'); mode = 'walk'; inputCooldown = .3; seq.onDone(ok); }, 1400); }
for (const [code, el] of Object.entries({ ArrowLeft: 'sL', ArrowUp: 'sU', ArrowRight: 'sR', ArrowDown: 'sD' })) $(el).onclick = () => seqKey(code);

// ---------- MOM: more therapy clients ----------
const client2 = makeCharacter({ skin: 0xc68a64, hair: 0x2a1a12, shirt: 0xd84a3b, pants: 0x3a3a4a, long: true, hairCut: 1.75, faces: faceSet({ iris: '#4a3020', brow: '#2a1a12', browW: 10, lashes: true, lips: '#a0404a' }, ['smile', 'neutral', 'shock', 'happy']), scale: .9 });
const client3 = makeCharacter({ skin: 0xf2c6ad, hair: 0x8a4a2a, shirt: 0x2a9d8f, pants: 0x2c3e66, fringe: true, hairCut: 1.55, faces: faceSet({ iris: '#4a6a8a', brow: '#6a3a1a', browW: 11 }, ['smile', 'neutral', 'shock', 'happy']), scale: .92 });
for (const c of [client2, client3]) { clinicG.add(c.root); c.root.position.set(-100.45, -.38, 45); c.root.rotation.y = Math.PI / 2; sitPose(c); c.root.visible = false; }
registerVoice('maria', { name: 'Maria (mom of Elena)', female: true, slot: 2, pitch: .95, rate: 1, portrait: drawPortrait({ skin: 0xc68a64, hair: 0x2a1a12, shirt: 0xd84a3b, long: true, bg: '#fff0e0', bg2: '#e8705a' }, client2.faces.smile) }); registerSpeaker('maria', client2.head);
registerVoice('alex', { name: 'Alex (he/him)', female: false, slot: 1, pitch: 1.15, rate: 1.05, portrait: drawPortrait({ skin: 0xf2c6ad, hair: 0x8a4a2a, shirt: 0x2a9d8f, bg: '#e0fff4', bg2: '#2a9d8f' }, client3.faces.smile) }); registerSpeaker('alex', client3.head);
const SESSIONS = [
  { who: 'maria', ch: client2, intro: "Thank you for seeing me, Dr. Mom. My daughter Elena told us she's transgender. I love her so much, but I'm scared I'll say the wrong thing.", rounds: [
    ['How do you respond?', ["\"It's clear how much you love her. Feeling scared just means you care. Let's talk about what support looks like.\"", '"Have you tried waiting it out?"', '"Kids say a lot of things."'], ['That... helps. I just want her to be happy.', "Waiting? She's waited her whole life to tell us.", "Elena isn't just saying things. She's been so brave."]],
    ['My husband keeps using her old name by accident. She cries every time.', ['"Mistakes happen. What matters is correcting yourself, apologizing briefly, and moving on. Practice her name together at home."', '"She\'ll get over it."', '"Maybe she should toughen up."'], ["Practice together... we can do that. We'll put it on the fridge!", "I don't think she should have to get over it.", 'She is tough. She deserves gentleness too.']],
    ['What else can we do?', ['"Ask her what support she wants. Maybe a support group for parents too. You don\'t have to do this alone."', '"Honestly, nothing. It\'s up to her."', '"Buy her a really nice gift?"'], ["A group for parents? I didn't know that existed. Thank you, Dr. Mom.", 'I want to do SOMETHING, though.', 'She does like gifts... but I think she needs more than that.']]] },
  { who: 'alex', ch: client3, intro: "Hey, Dr. Mom. So, I'm a sophomore. I'm gay, and I haven't told my new roommates. And I'm super homesick. It's a lot.", rounds: [
    ['How do you respond?', ['"That IS a lot, Alex. Thank you for sharing. Let\'s take it one piece at a time. What feels heaviest?"', '"Lots of people are homesick, it\'s normal."', '"You should just tell everyone right now."'], ['Probably the roommate thing. I keep hiding parts of myself.', "Yeah, I know it's normal. It still sucks though.", "Right now? I'm not ready for that."]],
    ["What if they're weird about it?", ['"You get to decide when and how you share. Your safety and comfort come first. Is there one roommate you trust most?"', '"They\'re probably fine."', '"Then get new roommates."'], ["Jamie. Jamie has a pride pin on their backpack, actually.", "Probably isn't really a plan though.", "Haha, it's not that easy, but okay."]],
    ['And the homesickness?', ['"Let\'s build some connection: a weekly call home, and maybe the campus LGBTQ+ center. They have a game night on Fridays."', '"Just go home every weekend."', '"Toughen up, college is hard."'], ["Game night? Okay, I'm actually going. Thank you, Dr. Mom!", "I can't afford the bus every weekend.", 'That... is not what I needed to hear.']]] },
];
async function nextSession() { if (!state.therapy) return therapySession(); const s = SESSIONS[X.extraSessions]; if (!s) return; let score = 0;
  jordan.root.visible = false; s.ch.root.visible = true;
  await cutscene(async () => { const a = actors.mom; placeActor(a, -91.1, -.38, 45, -Math.PI / 2); sitPose(mom); a.seatedAt = 'clinic'; camAt(-96, 2.1, 40.6, -96, 1.0, 45.2);
    s.ch.setMood('neutral'); await talk(s.who, s.intro);
    for (const [q, opts, replies] of s.rounds) { const order = [0, 1, 2].sort(() => Math.random() - .5); const c = order[await ask('mom', q, order.map(i => opts[i]))]; if (c === 0) { score++; s.ch.setMood('smile'); } else s.ch.setMood('shock'); await talk(s.who, replies[c]); s.ch.setMood('neutral'); }
    if (score >= 2) { s.ch.setMood('happy'); await talk('narrator', `✨ Helpful session (${score}/3 affirming responses). +$150.`); actors.mom.money += 150; sfx.cash(); } else await talk('narrator', `Only ${score}/3 helpful responses. Try that session again.`);
    camOverride = null; });
  standPose(mom); placeActor(actors.mom, -92.6, 0, 45, -Math.PI / 2); actors.mom.seatedAt = null;
  if (score >= 2) { X.extraSessions++; s.ch.root.visible = false; const nx = SESSIONS[X.extraSessions]; if (nx) { nx.ch.root.visible = true; toast('🛋️ Your next client is waiting on the couch.', 3); } else { toast('💼 Full shift done! 3 clients helped. Dr. Mom is a legend. 🌈', 4.5); sfx.fanfare(); } refreshHUD(); } }

// ---------- MATTHEW: PC menu, ranked match, investor pitch ----------
async function pcMenu() { const c = await cutscene(async () => ask('matt', '🖥️ What should I do on my PC?', ['📞 Cold-call leads on the NeuralNest CRM' + (state.deals >= 2 ? ' ✅' : ''), '🎮 Play a ranked match' + (X.ranked ? ' ✅' : ''), state.deals >= 2 ? '💼 Zoom pitch to an investor' + (X.investor ? ' ✅' : '') : '🔒 Investor pitch (close 2 deals first)', 'Never mind']), { after: 'walk' });
  if (c === 0) coldCalls(); else if (c === 1) startAim(); else if (c === 2 && state.deals >= 2 && !X.investor) investorPitch(); else if (c === 2 && X.investor) toast('💼 Victoria already invested!'); }
const aim = { on: false };
function startAim() { Object.assign(aim, { on: true, t: 32, hits: 0, misses: 0, targets: [], spawn: 0, need: 15 }); mode = 'aim'; document.exitPointerLock?.(); $('aimUI').classList.remove('hidden'); const c = $('aimCanvas'); c.width = innerWidth; c.height = innerHeight; sayAs('matt', "Ranked time. Chat, watch this.", 2.5); }
$('aimCanvas').addEventListener('mousedown', e => { if (!aim.on) return; const r = $('aimCanvas').getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; let hit = false;
  for (const tg of aim.targets) if (!tg.dead && Math.hypot(tg.x - x, tg.y - y) < tg.r) { tg.dead = true; hit = true; aim.hits++; sfx.tone(1200, .08, 'square', .08); sfx.pop(900); break; } if (!hit) { aim.misses++; sfx.tone(200, .05, 'square', .04); } });
function updateAim(dt) { if (!aim.on) return; aim.t -= dt; aim.spawn -= dt; const c = $('aimCanvas'), g = c.getContext('2d'), W = c.width, H = c.height;
  if (aim.spawn <= 0) { aim.spawn = rand(.45, .8); aim.targets.push({ x: rand(80, W - 80), y: rand(120, H - 120), r: rand(26, 40), life: rand(1.1, 1.7), age: 0, dead: false, vx: rand(-60, 60) }); }
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2b6cff'); gr.addColorStop(.6, '#7ec8f0'); gr.addColorStop(.6, '#3f8a3f'); gr.addColorStop(1, '#2a5a2a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { g.fillStyle = '#5a6a7a'; g.fillRect((i * 260 + 40) % W, H * .6 - 120 - (i % 3) * 40, 120, 120 + (i % 3) * 40); }
  for (const tg of aim.targets) { if (tg.dead) continue; tg.age += dt; tg.x += tg.vx * dt; if (tg.age > tg.life) { tg.dead = true; continue; } const s = Math.min(1, tg.age * 6);
    g.save(); g.translate(tg.x, tg.y); g.scale(s, s); g.fillStyle = '#d84a3b'; g.beginPath(); g.arc(0, 0, tg.r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-tg.r * .35, -tg.r * .15, tg.r * .25, 0, 7); g.arc(tg.r * .35, -tg.r * .15, tg.r * .25, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(-tg.r * .3, -tg.r * .1, tg.r * .12, 0, 7); g.arc(tg.r * .4, -tg.r * .1, tg.r * .12, 0, 7); g.fill(); g.restore(); }
  aim.targets = aim.targets.filter(t => !t.dead || false);
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, 56); g.fillStyle = '#fff'; g.font = 'bold 24px Segoe UI'; g.textAlign = 'left'; g.fillText(`🎮 RANKED MATCH  ·  Hits ${aim.hits}/${aim.need}  ·  ⏱ ${Math.max(0, aim.t).toFixed(1)}s`, 20, 36); g.textAlign = 'right'; g.fillText('Click the enemies!', W - 20, 36);
  if (aim.t <= 0) { aim.on = false; const won = aim.hits >= aim.need; $('aimUI').classList.add('hidden'); mode = 'walk'; inputCooldown = .3;
    if (won) { X.ranked = true; sfx.fanfare(); matt.setMood('happy'); sayAs('matt', 'VICTORY ROYALE! I AM CRACKED! MOM, DID YOU SEE THAT?!', 3.5); toast(`🏆 Ranked match WON! (${aim.hits} eliminations) Rank up: Diamond → Master!`, 4); pushChat('🏆 MattB won a ranked match!'); }
    else { matt.setMood('angry'); sayAs('matt', 'WHAT?! LAG! THAT WAS LAG! I want a rematch!', 3, true); toast(`😤 Only ${aim.hits} eliminations (need ${aim.need}). Try again!`, 3.5); } refreshHUD(); } }
registerVoice('investor', { name: 'Victoria Chen (Lighthouse Ventures)', female: true, slot: 0, pitch: .9, rate: 1, portrait: drawPortrait({ skin: 0xf0d8c0, hair: 0x111111, shirt: 0x1a2a4a, long: true, bg: '#e8eef8', bg2: '#1a2a4a' }, LOOKS[2].faces.smile) });
async function investorPitch() { let score = 0;
  await cutscene(async () => { camAt(6.9, 1.6, -11.3, 6.2, 1.1, -13.6); sfx.ring(); await wait(1);
    await talk('investor', "Matthew. Victoria Chen, Lighthouse Ventures. I heard NeuralNest closed real deals this week. You have five minutes. Impress me.");
    const Q = [['What problem does NeuralNest solve?', ['Small businesses miss calls and leads. NeuralNest answers, books and follows up 24/7, so they stop losing money.', "It's like ChatGPT but cooler.", 'Everything. It solves everything.'], ["Clear and specific. Good.", '"Cooler" is not a business model.', 'Nothing solves everything.']],
      ['Who are your customers?', [`${PROSPECTS.filter(p => p.done).map(p => p.name.split(' (')[0]).join(', ')}. Real paying businesses, and they renew.`, 'My mom, kind of.', "Anyone with money, honestly."], ['Paying customers already. I like that.', 'Mothers are a tough market.', 'That is not a target market.']],
      ['What would you do with $1,000 of seed money?', ['Better servers, plus a part-time salesperson so I can focus on the product.', 'A new gaming chair. For productivity.', 'Crypto.'], ['Responsible. Rare at your age.', '...I saw your chair on camera. It is fine.', 'Absolutely not.']],
      ['Last question. Why you?', ["I'm obsessed with this. I've cold-called every day, I listen to customers, and I keep my integrity, even when someone offers money for fake reviews.", "Because I'm a genius.", 'Because my mom believes in me.'], ['Integrity AND hustle. Alright, Matthew.', 'Geniuses are a dime a dozen.', "That's sweet. Not enough, though."]]];
    for (const [q, opts, rep] of Q) { await talk('investor', q); const order = [0, 1, 2].sort(() => Math.random() - .5); const c = order[await ask('matt', 'Your answer:', order.map(i => opts[i]))]; await talk('matt', opts[c]); if (c === 0) score++; await talk('investor', rep[c]); }
    if (score >= 3) { actors.matt.money += 1000; X.investor = true; sfx.cash(); sfx.fanfare(); await talk('investor', "I'm in. $1,000 seed check for NeuralNest AI. Don't make me regret it."); await talk('matt', '*muted mic* AAAAAHHH! *unmutes* Thank you, Ms. Chen. I won\'t let you down.'); pushChat('💸 MattB raised $1,000 seed funding!'); }
    else await talk('investor', `${score}/4 strong answers. Not yet, Matthew. Come back when you're sharper.`);
    camOverride = null; });
  refreshHUD(); }

// ---------- MATTHEW: jog around the block (checkpoint race) ----------
const JOG = [[1.5, 10], [20, 14], [42, 14], [42, 26.5], [10, 26.5], [-25, 26.5], [-25, 14], [-6, 14], [1.5, 8.5]];
const jog = { on: false, i: 0, t: 0 };
const ringMat = new THREE.MeshBasicMaterial({ color: 0x5fd08a, transparent: true, opacity: .75 }); const jogRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, .08, 8, 32), ringMat); jogRing.rotation.x = Math.PI / 2; jogRing.visible = false; scene.add(jogRing);
const jogBeacon = addBeacon(() => jogRing.position.clone().add(new V3(0, 2.2, 0)), '🏃', () => jog.on);
function startJog() { Object.assign(jog, { on: true, i: 1, t: 60 }); jogRing.visible = true; sayAs('matt', "Okay. Cardio. For Sofya. And for my health, I guess.", 3); toast('🏃 Run through every green ring before time runs out! Hold <kbd>Shift</kbd> to sprint.', 4); }
function updateJog(dt, t) { if (!jog.on) return; const [x, z] = JOG[jog.i]; jogRing.position.set(x, .15 + Math.sin(t * 4) * .05, z); jogRing.rotation.z += dt; if (mode === 'walk') jog.t -= dt; const a = actors.matt;
  if (active !== a || car.driver) { if (jog.t < 59) { jog.on = false; jogRing.visible = false; toast('🏃 Jog cancelled.'); } return; }
  if (Math.hypot(a.pos.x - x, a.pos.z - z) < 1.5) { jog.i++; sfx.chime(); poof(new V3(x, .6, z), 0x5fd08a, 10, .04, 1); if (jog.i >= JOG.length) { jog.on = false; jogRing.visible = false; X.jog = true; sfx.fanfare(); matt.setMood('happy'); sayAs('matt', `*wheeze* I... did it... ${(60 - jog.t).toFixed(0)} seconds... I'm basically an athlete...`, 4); toast(`🏃 Jog complete in ${(60 - jog.t).toFixed(1)}s! Matthew's heart says thank you.`, 4); refreshHUD(); } }
  if (jog.t <= 0 && jog.on) { jog.on = false; jogRing.visible = false; sayAs('matt', '*collapses dramatically on the sidewalk* I need... an energy drink...', 3.5); toast('⏱️ Out of time! Try the jog again from the front walkway.', 3.5); } }
const jogPrompt = () => jog.on ? `🏃 Jog: ring ${jog.i}/${JOG.length - 1}  ·  ⏱ ${Math.max(0, jog.t).toFixed(1)}s` : '';

// ---------- MATTHEW: date with Sofya ----------
function makeSofya() { const c = makeCharacter({ skin: 0xf6d6c0, shirt: 0x2a2630, pants: 0x3a4a6a, hair: 0xa8784a, long: true, wavy: true, part: true, sleeveless: true, hairCut: 1.72, faces: sofyaFaces, scale: .87 });
  const chain = new THREE.Mesh(new THREE.TorusGeometry(.085, .004, 4, 24, Math.PI), mSilver); chain.position.set(0, .66, .02); chain.rotation.set(Math.PI / 2 + .5, 0, Math.PI); c.hips.add(chain); const pend = sph(.012, mSilver, 0, .6, .1, c.hips, 8, 6); pend.scale.y = 1.4;
  c.head.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHex() === 0xa8784a && Math.random() < .4) { m.material = m.material.clone(); m.material.color.set(0xd2a46a); } }); return c; }
const sofyaCh = makeSofya(); scene.add(sofyaCh.root); sofyaCh.root.position.set(16, 0, 32.4); sofyaCh.root.rotation.y = 0; registerSpeaker('sofya', sofyaCh.head);
signPlane("SOFYA'S PLACE", 1.6, .35, '#ffd6e6', '#b8304a', 'bold 30px Segoe UI', 16, 2.6, 33.9, 0);
async function pickUpSofya() { await cutscene(async () => { camAt(18.5, 2, 29.5, 16, 1.3, 32.4); sofyaCh.setMood('happy'); await talk('sofya', 'You came! And you are not wearing the hoodie! I am impressed.'); await talk('matt', 'I even showered. Ready? I want to take you somewhere nice. The fountain at Westbrook campus.'); await talk('sofya', "Romantic! Let's go, CEO."); camOverride = null; });
  X.sofyaPicked = true; sofyaCh.root.visible = false; toast('💕 Sofya is with you! Drive to the fountain at Westbrook University (far east).', 4.5); refreshHUD(); }
async function sofyaDate() { sofyaCh.root.visible = true; sofyaCh.root.position.set(238.8, 0, 63.2); sofyaCh.root.rotation.y = Math.PI / 2; placeActor(actors.matt, 241.2, 0, 63.2, -Math.PI / 2);
  await cutscene(async () => { camAt(240, 2.2, 59, 240, 1.3, 63.5);
    await talk('sofya', 'It is so pretty here. The fountain, the lights... You planned this?');
    let c = await ask('matt', 'Say something:', ['I wanted a whole evening where I\'m not looking at a screen. Just you.', 'Yeah. I asked an AI for date ideas. It said "fountain."', 'Want to watch me play a ranked match on my phone?']);
    await talk('sofya', ['Matthew... that is the sweetest thing you have ever said.', 'Ha! At least you are honest. I like that.', '...Phone goes in the pocket. Now.'][c]);
    c = await ask('sofya', 'So tell me. What do you really want, in life?', ['To build NeuralNest into something real, and to make my mom proud. And to keep having days like this with you.', 'A billion dollars and a gold gaming chair.', 'Honestly? A nap.']);
    await talk('sofya', ['You already make her proud. And me too.', 'Gold chair. Of course. You are ridiculous.', 'A nap with me watching the fountain? Okay, deal.'][c]);
    if (state.teddy) await talk('sofya', 'And thank you for the giant teddy. Matthew Junior sleeps on my bed now.');
    await talk('narrator', '💕 Matthew and Sofya share a funnel cake by the fountain, and he doesn\'t check his phone once. Character development!');
    await talk('sofya', 'Best date ever. Same time next week?'); await talk('matt', 'Same time next week.'); camOverride = null; });
  X.date = true; sfx.fanfare(); toast('💕 Perfect date! Sofya will remember this one.', 4); setTimeout(() => { sofyaCh.root.visible = false; }, 4000); refreshHUD(); }

// ---------- LEAH: psych survey of students ----------
const SURVEY_Q = ['On a scale of 1 to 10, how stressed are you this semester?', 'What helps you most when you feel overwhelmed?', 'Would you use free counseling on campus?'];
const SURVEY_A = [["Like an 8. Midterms are coming.", "Music. Loud music.", "Yes, if the waitlist wasn't six weeks."], ["Honestly, a 4. I nap a lot.", "Calling my grandma.", "I already do! It helps so much."], ["11. Is that allowed?", "The gym. Or crying in the gym.", "Definitely. That's why I'm going to the rally."], ["A solid 6.", "My cat. She lives at home though, so... FaceTime.", "Maybe? I'd feel awkward."], ["2. I'm a very chill person.", "Cooking pasta at 2am.", "Sure, for my friends."], ["9. I have three exams this week.", "Talking to my roommate.", "Yes, absolutely."]];
function surveyStudent(n) { const ans = pick(SURVEY_A); cutscene(async () => { const v = 'stu' + npcs.indexOf(n); if (!VOICES[v]) npcVoice(v, 'Student', n.look, n.look.female, rand(.95, 1.3), 1.05, npcs.indexOf(n) % 3);
    camAt(n.pos.x + 2.4, 2, n.pos.z + 2.4, n.pos.x, 1.3, n.pos.z); for (let i = 0; i < 3; i++) { await talk('leah', SURVEY_Q[i]); await talk(v, ans[i]); } await talk('leah', 'Thank you so much! This is for my psych research project.'); camOverride = null; }).then(() => { X.surveyed.add(n); X.survey++; sfx.chime(); toast(`📋 Survey ${X.survey}/5 done`, 2); if (X.survey === 5) toast('📋 Research done! 5 students surveyed. Leah\'s professor is going to love this.', 4.5); refreshHUD(); }); }
const walkers = npcs.filter(n => n.ch.root.parent === campusG && !n.static);
for (const n of walkers) addInter({ who: ['leah'], pos: { get x() { return n.pos.x; }, y: 0, get z() { return n.pos.z; } }, r: 1.8, label: () => '<kbd>E</kbd> Survey this student for your psych research 📋', active: () => sis.leah.study && X.survey < 5 && !X.surveyed.has(n), onDone: () => { n.waitT = 999; surveyStudent(n); setTimeout(() => n.waitT = 0, 8000); } });

// ---------- TORI: leaf samples + lab ----------
const LEAF_TREES = [[222, 40], [258, 40], [222, 78], [258, 78], [222, 104], [258, 104], [230, 96], [250, 96]];
const leafPicked = new Set();
LEAF_TREES.forEach(([x, z], i) => addInter({ who: ['tori'], pos: near0(x, z), r: 2.2, label: () => '<kbd>E</kbd> Collect a leaf sample 🍃', active: () => sis.tori.study && X.leaves < 6 && !leafPicked.has(i), onDone: () => { leafPicked.add(i); X.leaves++; sfx.pop(700); for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.08, .05), M(pick([0x4a8a3a, 0x8fcf5a, 0xd8a03a]), { side: THREE.DoubleSide })); m.position.set(x + rand(-1, 1), 3, z + rand(-1, 1)); particle(m, new V3(rand(-.3, .3), -.8, rand(-.3, .3)), 2.5, { spin: true }); }
  sayAs('tori', pick(['Ooh, gorgeous specimen!', 'For SCIENCE!', 'Look at those veins! Leaf veins, I mean.', 'Into the sample bag you go!']), 2); toast(`🍃 Leaf sample ${X.leaves}/6`, 2); if (X.leaves === 6) toast('🔬 All 6 samples collected! Take them to the lab in <b>Hamilton Hall</b>.', 4); refreshHUD(); } }));
function near0(x, z) { return new V3(x, 0, z); }
const LEAF_BANK = [['🍁 Five pointed lobes, turns red in fall, makes syrup:', 'Maple', 'Oak', 'Pine', 'Willow'], ['Rounded lobes, and this tree drops acorns:', 'Oak', 'Maple', 'Birch', 'Ginkgo'], ['Long needles growing in bundles:', 'Pine', 'Oak', 'Maple', 'Elm'], ['Fan-shaped leaf from a "living fossil" tree:', 'Ginkgo', 'Pine', 'Oak', 'Willow'], ['Small toothed leaves, papery white bark:', 'Birch', 'Maple', 'Ginkgo', 'Pine'], ['Long thin leaves on branches drooping over water:', 'Willow', 'Oak', 'Birch', 'Maple'], ['Star-shaped leaf, spiky round seed balls:', 'Sweetgum', 'Pine', 'Birch', 'Oak']];
function leafLab() { startQuiz('tori', 6, 4, '🔬 Biology lab: identify your leaf samples', ok => { if (ok) { X.leafLab = true; sfx.fanfare(); sayAs('tori', 'Professor Okafor said my lab report was "exceptional"! EXCEPTIONAL!', 3.5); toast('🔬 Lab report: A+!', 3.5); refreshHUD(); } }, LEAF_BANK); }

// ---------- SISTERS: club fair ----------
async function clubFair(who) { await cutscene(async () => { camAt(258, 2.2, 53.5, 265.5, 1.4, 50);
  await talk('narrator', '🎪 The Student Center club fair is PACKED. Tables everywhere, free pens, free candy, a guy in a mascot costume.');
  const opts = who === 'leah' ? ['🧠 Psychology Club', '🎤 Debate Team', '🌈 LGBTQ+ Alliance (as an ally)', '✡️ Hillel (Jewish student life)'] : ['🌱 Environmental Club', '🧬 Pre-Med Society', '✡️ Hillel (Jewish student life)', '🎨 Art Collective'];
  const c = await ask(who, 'Which club do you join?', opts); X.club[who] = opts[c];
  const lines = who === 'leah' ? ["We do peer-support workshops! You'd be great.", "Love the energy. Our first tournament is Saturday.", "Welcome! Allies make this place safer for everyone.", "Shabbat dinner every Friday. Bring your sister!"] : ["We're planting 100 trees this spring!", "Welcome, future doctor!", "Shabbat dinner every Friday. Your sister signed up too!", "Paint night is Thursday. There's snacks."];
  await talk('ra', lines[c]); await talk(who, who === 'leah' ? "I'm in. Don't tell Matthew I'm having fun, he'll think college is easy." : "AHH I'm so excited! I'm texting Mom right now!"); camOverride = null; });
  sfx.chime(); toast(`🎪 ${who === 'leah' ? 'Leah' : 'Tori'} joined ${X.club[who]}!`, 3); refreshHUD(); }

// ---------- per-frame ----------
function updateExtras(dt, t) { updateDreidels(dt, t); updateJog(dt, t); }
