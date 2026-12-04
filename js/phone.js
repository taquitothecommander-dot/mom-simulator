// ===================== phone.js : Chord app (Killz & Taquito), Sofya meter + phone, Operation Memecoin, arrest, prison, linear quests =====================

// ---------- voices & portraits ----------
function avatar(bg, emoji) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = bg; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill(); g.font = '72px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 64, 70); return c; }
const AV = { killz: avatar('#e0245e', '😈'), taquito: avatar('#f4a51c', '🌮'), officer: avatar('#1d3f8a', '👮') };
registerVoice('killz', { name: 'Killz', female: false, wild: true, slot: 2, pitch: 1.95, rate: 1.32, portrait: AV.killz });
registerVoice('taquito', { name: 'Taquito', female: false, slot: 1, pitch: .82, rate: .93, portrait: AV.taquito });
registerVoice('officer', { name: 'Officer Reyes', female: false, slot: 1, pitch: .86, rate: .98, portrait: AV.officer });

// ---------- Chord (Discord-like) overlay ----------
const chordCss = document.createElement('style'); chordCss.textContent = `
#chord{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(820px,94vw);height:min(500px,80vh);display:flex;background:#313338;color:#dbdee1;font:14px system-ui,sans-serif;border-radius:10px;box-shadow:0 20px 60px #000a;z-index:60;overflow:hidden}
#chord.mini{left:auto;right:12px;top:auto;bottom:12px;transform:none;width:340px;height:260px}#chord.mini .cs,#chord.mini .cc{display:none}
#chord .cs{width:64px;background:#1e1f22;display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:10px}#chord .cs div{width:44px;height:44px;border-radius:14px;background:#5865f2;display:grid;place-items:center;font-size:20px}
#chord .cc{width:170px;background:#2b2d31;padding:10px 8px;font-size:13px}#chord .cc p{margin:4px 0;padding:4px 6px;border-radius:4px;color:#949ba4}#chord .cc p.on{background:#404249;color:#fff}
#chord .cm{flex:1;display:flex;flex-direction:column}#chord .ch{padding:10px 14px;border-bottom:1px solid #1e1f22;font-weight:700;display:flex;gap:10px;align-items:center}
#chord .vc{display:flex;gap:6px;margin-left:auto}#chord .vc span{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#1e1f22;outline:3px solid transparent;font-size:15px}#chord .vc span.talk{outline-color:#23a55a}
#chord .msgs{flex:1;overflow-y:auto;padding:10px 14px}#chord .m{margin:7px 0;line-height:1.35}#chord .m b{margin-right:6px}#chord .m.sys{color:#949ba4;font-style:italic}
#chord .in{padding:10px 14px;display:flex;gap:8px;flex-wrap:wrap}#chord .in button{background:#5865f2;color:#fff;border:0;border-radius:6px;padding:8px 12px;cursor:pointer;font:inherit}#chord .in button:hover{background:#4752c4}
#chord canvas{display:block;background:#1e1f22;border-radius:6px;margin:6px 0}
#loveBar{position:fixed;top:12px;left:50%;transform:translateX(-50%);background:#0008;color:#fff;padding:6px 12px;border-radius:20px;font:bold 14px system-ui;z-index:30;display:flex;gap:8px;align-items:center}
#loveBar i{display:block;width:140px;height:10px;background:#333;border-radius:5px;overflow:hidden}#loveBar i b{display:block;height:100%;background:linear-gradient(90deg,#ff3d6e,#ff8fb1)}
#chapter{position:fixed;inset:0;display:grid;place-items:center;pointer-events:none;z-index:55;font:900 clamp(28px,5vw,60px) system-ui;color:#fff;text-shadow:0 4px 20px #000;opacity:0;transition:opacity .8s;text-align:center}
#chapter small{display:block;font-size:.4em;font-weight:600;opacity:.85}#flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:70;transition:opacity .4s}`;
document.head.appendChild(chordCss);
document.body.insertAdjacentHTML('beforeend', `<div id="chord" class="hidden"><div class="cs"><div>🎮</div><div style="background:#23a55a">🪙</div></div><div class="cc"><b style="color:#fff">THE SWEATS</b><p>#general</p><p>#ranked</p><p>#memecoin-alpha</p><p>🔊 squad-vc</p></div><div class="cm"><div class="ch"><span id="chordChan">#general</span><div class="vc"><span id="vc-matt">🎧</span><span id="vc-killz">😈</span><span id="vc-taquito">🌮</span></div></div><div class="msgs" id="chordMsgs"></div><div class="in" id="chordIn"></div></div></div>
<div id="loveBar" class="hidden">💗 Sofya <i><b id="loveFill"></b></i><span id="lovePct"></span></div><div id="chapter"></div><div id="flash"></div>`);
const CH_COL = { killz: '#ff5c8a', taquito: '#f4a51c', matt: '#58a6ff', sofya: '#ff9ad5' }, CH_NAME = { killz: 'xX_Killz_Xx', taquito: 'Taquito', matt: 'Matthew', sofya: 'Sofya' };
const CHORD = {
  open(chan = '#general', mini = false) { $('chord').classList.remove('hidden'); $('chord').classList.toggle('mini', mini); $('chordChan').textContent = chan; document.querySelectorAll('#chord .cc p').forEach(p => p.classList.toggle('on', p.textContent === chan)); document.exitPointerLock?.(); },
  close() { $('chord').classList.add('hidden'); $('chordIn').innerHTML = ''; },
  clear() { $('chordMsgs').innerHTML = ''; },
  line(html, cls = 'm') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $('chordMsgs').appendChild(d); $('chordMsgs').scrollTop = 1e6; return d; },
  async say(who, text, voice = true) { this.line(`<b style="color:${CH_COL[who] || '#fff'}">${CH_NAME[who] || who}</b>${text}`); sfx.pop(who === 'killz' ? 900 : 600);
    const v = $('vc-' + who); if (v) v.classList.add('talk'); if (voice) speak(text, who, { noEL: false }); await wait(Math.max(1.5, text.length * .062)); if (v) v.classList.remove('talk'); },
  sys(text) { this.line(text, 'm sys'); },
  ask(choices) { const box = $('chordIn'); box.innerHTML = ''; return new Promise(r => choices.forEach((c, i) => { const b = document.createElement('button'); b.textContent = c; b.onclick = () => { box.innerHTML = ''; sfx.pop(700); r(i); }; box.appendChild(b); })); },
};
async function chordScene(fn, chan) { mode = 'dialog'; CHORD.open(chan); CHORD.clear(); try { await fn(); } catch (e) { console.error(e); } finally { CHORD.close(); stopAllSpeech(); mode = 'walk'; inputCooldown = .4; refreshHUD(); } }

// Quest: meet the squad
async function chordIntro() {
  await chordScene(async () => {
    CHORD.sys('Matthew joined 🔊 squad-vc');
    await CHORD.say('killz', "MATTHEWWWW! FINALLY! Bro, we've been waiting like FOUR HOURS! Were you doing CHORES?! LMAOOOO");
    await CHORD.say('taquito', "Ignore him. Hey man. How's it going.");
    const i = await CHORD.ask(['"My sisters just left for college."', '"I was literally closing deals for my AI company."']);
    if (i === 0) { await CHORD.say('matt', 'My sisters just left for college.'); await CHORD.say('killz', "College?! HAHAHA. Imagine paying money to LEARN. I learned everything from YouTube shorts!"); }
    else { await CHORD.say('matt', 'I was literally closing deals for NeuralNest AI.'); await CHORD.say('killz', "NeuralNest?! More like Neural-NEVER-gonna-make-it! HAHAHA! You've got TWO customers and one is your MOM!"); }
    await CHORD.say('taquito', "Don't let him get to you. He's been in vc since 6 am. He hasn't blinked.");
    await CHORD.say('killz', "Whatever! Queue up ranked, I'll carry you like ALWAYS, you absolute BOT!");
    X.chordIntro = true;
  }, '#general');
}

// Ragebait during ranked matches
const RAGE = ["BRO WHAT ARE YOU DOING?! MY GRANDMA AIMS BETTER AND SHE'S A HOLOGRAM!", 'Nice shot! ...said NOBODY! HAHAHA!', 'Are you playing with a STEERING WHEEL?!', "Matthew's aim is sponsored by Mom's dishwasher!", "Uninstall! UNINSTALL! UNINSTALL!", 'You missed THAT?! It was standing STILL! It was WAVING at you!', "This is why Sofya doesn't answer your texts! HAHAHA!", 'Skill issue! SKILL ISSUE! Diagnosed by a professional!'];
const _startAim = startAim;
startAim = function () { _startAim(); if (!X.chordIntro) return; CHORD.open('#ranked', true); CHORD.clear(); CHORD.sys('🔊 squad-vc · Killz is typing...');
  let k = 0; const iv = setInterval(() => { if (mode !== 'aim') { clearInterval(iv); CHORD.close(); return; }
    if (k % 3 === 2) CHORD.say('taquito', pick(['Bro, you got this. Ignore him.', 'He literally went 0 and 9 last game.', 'Breathe, man.']));
    else CHORD.say('killz', RAGE[k % RAGE.length]); k++; }, 4300); };

// ---------- Sofya happiness meter ----------
X.love = 80; X.loveOn = false; const loveFired = {};
const ANGRY = [[55, 'matthew do you love me'], [35, 'matthew do you care about our relationship'], [20, 'MATTHEW. ANSWER YOUR PHONE. I can see you online on Chord!!']];
function setLove(v) { X.love = clamp(v, 0, 100); $('loveFill').style.width = X.love + '%'; $('lovePct').textContent = Math.round(X.love) + '%'; for (const [th] of ANGRY) if (X.love > th + 10) loveFired[th] = false; }
setInterval(() => {
  if (!X.loveOn && state.sofya) { X.loveOn = true; $('loveBar').classList.remove('hidden'); setLove(80); toast('💗 Keep Sofya happy! Press <b>P</b> as Matthew to text, send selfies or FaceTime her.', 6); }
  if (!X.loveOn || state.won || X.jail) return; $('loveBar').classList.toggle('hidden', active.id !== 'matt');
  if (mode !== 'walk' && mode !== 'drive' && mode !== 'aim') return; setLove(X.love - .17);
  for (const [th, msg] of ANGRY) if (X.love < th && !loveFired[th]) { loveFired[th] = true; sfx.pop(1100); toast(`📱 <b>Sofya:</b> ${msg}`, 5); if (active.id === 'matt') speak(msg, 'sofya', { calm: true }); }
  if (X.love <= 0 && active.id === 'matt' && mode === 'walk') angryFaceTime();
}, 1000);
async function angryFaceTime() { await cutscene(async () => { sofyaCh.setMood('angry');
  await talk('sofya', "*FaceTime* Matthew. It's been HOURS. You were online on Chord the WHOLE time. With KILLZ."); await talk('matt', "Babe, I— the servers— Killz was—");
  await talk('sofya', "Do you love me? Like actually? Send me ONE picture of your face that isn't a Fortnite skin."); await talk('matt', "I love you. I'm sorry. I'll do better. *sends heart hands selfie*"); sofyaCh.setMood('smile');
  await talk('sofya', 'Okay. ...You look cute. I forgive you. But I have screenshots.'); }, { call: true }); setLove(45); }
const _phone = phone;
phone = function () { if (active.id !== 'matt' || !state.sofya) return _phone();
  cutscene(async () => { const i = await ask('narrator', `📱 Sofya 💗 ${Math.round(X.love)}%`, ['💌 Text her something loving', '📸 Send a selfie', '📹 FaceTime Sofya', '💬 Open Chord', '❌ Put the phone away']);
    if (i === 0) { const m = pick(["You're the best thing that ever happened to me 💕", 'Thinking about you instead of my K/D ratio ❤️', "I'd quit ranked for you. (Not really. But I'd THINK about it.) 😘", 'Good morning beautiful ☀️ (it is 4 pm)']); await talk('matt', '*types* ' + m); setLove(X.love + 15); sofyaCh.setMood('happy'); await talk('sofya', pick(['awww 🥺💕', 'stop it 😭❤️ ok don\'t stop', 'who wrote that for you... jk I love it'])); }
    else if (i === 1) { $('flash').style.opacity = 1; sfx.pop(1500); await wait(.15); $('flash').style.opacity = 0; await talk('narrator', pick(['📸 Sent: Matthew doing heart hands in his gaming chair.', '📸 Sent: Matthew pretending to read a book. It is upside down.', '📸 Sent: Matthew holding a vegetable as proof of life.'])); setLove(X.love + 30); await talk('sofya', pick(['CUTE. Setting it as my wallpaper 😍', 'omg the hair. 10/10 🥰', 'is that a VEGETABLE? proud of you 😭'])); }
    else if (i === 2) { dlg.call = true; sofyaCh.setMood('happy'); await talk('sofya', X.love > 60 ? "Hiiii! I was literally just thinking about you!" : "Oh. So NOW you call."); await talk('matt', "I miss you. You're more important than ranked. Mostly."); await talk('sofya', 'Hehe. I love you, Matthew. Now go do something productive!'); setLove(X.love + 25); }
    else if (i === 3) { if (X.chordIntro) { CHORD.open('#general', true); CHORD.clear(); CHORD.say('killz', pick(["MATTHEW'S ON HIS PHONE! TOUCH GRASS? NEVER!", 'Bro is TEXTING his GIRLFRIEND! Simp detected! HAHAHA!']), true); setTimeout(() => CHORD.close(), 4500); } else toast('Open Chord on your PC first.'); }
  }); };

// ---------- Operation Memecoin ----------
async function operationMemecoin() {
  await chordScene(async () => {
    CHORD.sys('📞 Incoming call: xX_Killz_Xx');
    await CHORD.say('killz', "MATTHEW. Listen. LISTEN! Operation Memecoin. We make a coin. We put your CEO face on it. It goes to the MOON!");
    await CHORD.say('taquito', "This sounds like a terrible idea.");
    await CHORD.say('killz', "Taquito, nobody asked the SNACK! Matthew, you're a REAL CEO! People TRUST you! Just make the coin. I'll handle the boring stuff.");
    const n = await CHORD.ask(['$NEST', '$MOMCOIN', '$TACO']); const coin = ['$NEST', '$MOMCOIN', '$TACO'][n]; X.coin = coin;
    await CHORD.say('matt', `Fine. ${coin}. Just for fun though.`);
    CHORD.sys(`🪙 MemeForge: ${coin} created. Contract admin: Matthew (and... xX_Killz_Xx was added as co-admin 🤔)`);
    CHORD.open('#memecoin-alpha'); const cv = document.createElement('canvas'); cv.width = 520; cv.height = 140; CHORD.line('').appendChild(cv); const pts = [1];
    const draw = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, 520, 140); const mx = Math.max(...pts) * 1.1; g.strokeStyle = pts.at(-1) >= pts[0] ? '#23a55a' : '#f23f43'; g.lineWidth = 3; g.beginPath(); pts.forEach((p, i) => g.lineTo(10 + i * 500 / Math.max(10, pts.length - 1), 130 - p / mx * 120)); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 15px system-ui'; g.fillText(`${coin}  $${(pts.at(-1) * .0001).toFixed(4)}`, 12, 20); };
    draw(); await CHORD.say('killz', 'NOW SHILL IT! Post in every server! GO GO GO!');
    for (let s = 0; s < 5; s++) { await CHORD.ask([['📣 "To the moon 🚀"', '📣 "Backed by real AI 🧠"', '📣 "Mom approved 👩"', '📣 "Not financial advice 😉"', '📣 "Last chance!!"'][s]]); for (let k = 0; k < 4; k++) pts.push(pts.at(-1) * rand(1.1, 1.45)); draw(); sfx.chime?.(); }
    await CHORD.say('taquito', "...Okay it's actually going up. That's scary.");
    await CHORD.say('killz', "HAHAHA! NOW PULL THE LIQUIDITY! Take the money and RUN! Do it! DO IT NOW!");
    for (let r = 0; r < 3; r++) { await CHORD.ask([['"No. That\'s stealing from people."', '"Dude, NO. Real people bought this."', '"I said NO, Killz."'][r]]);
      await CHORD.say('matt', ["No. That's stealing from people.", 'Dude, no. Real people bought this.', 'I said NO, Killz.'][r]);
      await CHORD.say('killz', ['Come ON, it\'s just internet money!', "Don't be a BOT about this!", '...Fine. Whatever. I have the admin keys anyway. LOL.'][r]); }
    CHORD.sys('⚠️ Liquidity removed by contract admin.'); for (let k = 0; k < 8; k++) { pts.push(pts.at(-1) * .4); draw(); await wait(.12); } sfx.buzzer();
    CHORD.sys('xX_Killz_Xx has left the server.');
    await CHORD.say('taquito', "Bro... the contract says YOUR name. CEO of NeuralNest. Killz just used your face.");
    await CHORD.say('matt', "...Oh no. Oh no no no. I need to tell someone. I'll call a lawyer after Shabbat dinner.");
    await CHORD.say('taquito', "I'll screenshot everything. I got you, man. For real.");
    X.memecoin = true;
  }, '#general');
}

// ---------- the girls come home for a visit ----------
async function girlsVisit() {
  const saved = ['leah', 'tori'].map(id => { const a = actors[id]; return [a, a.pos.clone(), a.facing, a.seatedAt]; });
  await cutscene(async () => {
    await fade(() => { placeActor(actors.leah, -.8, 0, -8.6, Math.PI); placeActor(actors.tori, .8, 0, -8.6, Math.PI); actors.leah.seatedAt = actors.tori.seatedAt = 'visit'; camAt(0, 1.7, -11.6, 0, 1.3, -8.6); });
    leah.setMood('happy'); tori.setMood('happy'); mom.setMood('happy'); sfx.chime();
    await talk('tori', 'MOM! WE\'RE HOME! Just for the weekend, but still!'); await talk('mom', 'My girls! Come here! You both look so grown up. Are you eating? Are you sleeping? Are you happy?');
    await talk('leah', "Yes, yes, and yes. The dining hall has a waffle machine. My life is changed.");
    await talk('tori', "Is Matthew still upstairs? ...Of course he is. I can hear him yelling at Killz from here.");
    await talk('mom', "I miss you every day. But I'm so proud of you. Okay, brunch, then back to campus.");
    await fade(() => { for (const [a, p, f, s] of saved) { placeActor(a, p.x, p.y, p.z, f); a.seatedAt = s; } camOverride = null; });
    await narrate('The girls head back to Westbrook. The house is quiet again.');
  });
  X.visited = true;
}

// ---------- police car, arrest, prison ----------
const copCar = new THREE.Group(); copCar.visible = false; scene.add(copCar);
{ const bx = (w, h, d, c, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c })); m.position.y = y; copCar.add(m); return m; };
  bx(1.9, .7, 4.4, 0x111111, .6); bx(1.85, .55, 2.2, 0xffffff, 1.2); copCar.r = bx(.5, .14, .3, 0xff0000, 1.55); copCar.r.position.x = -.3; copCar.b = bx(.5, .14, .3, 0x0044ff, 1.55); copCar.b.position.x = .3;
  copCar.position.set(5, 0, 18); copCar.rotation.y = Math.PI / 2; }
const PR = new V3(3000, 0, 3000), prison = new THREE.Group(); prison.position.copy(PR); prison.visible = false; scene.add(prison);
{ const gray = new THREE.MeshStandardMaterial({ color: 0x8a9096 }), add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); prison.add(o); return o; };
  add(new THREE.BoxGeometry(10, .1, 10), new THREE.MeshStandardMaterial({ color: 0x6b6f73 }), 0, -.05, 0); add(new THREE.BoxGeometry(10, 4, .2), gray, 0, 2, -3); add(new THREE.BoxGeometry(10, 4, .2), gray, 0, 2, 3);
  add(new THREE.BoxGeometry(.2, 4, 6), gray, -3, 2, 0); add(new THREE.BoxGeometry(.2, 4, 6), gray, 3, 2, 0); add(new THREE.BoxGeometry(10, .2, 10), gray, 0, 4, 0);
  add(new THREE.BoxGeometry(6, .9, .5), new THREE.MeshStandardMaterial({ color: 0x4a4f55 }), 0, .45, 0);
  add(new THREE.BoxGeometry(6, 1.6, .03), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .22 }), 0, 1.7, 0);
  for (const z of [-.2, .2]) add(new THREE.BoxGeometry(.08, .22, .08), new THREE.MeshStandardMaterial({ color: 0x111111 }), .35, 1.05, z);
  const L = new THREE.PointLight(0xe8fff0, 25, 12); L.position.set(0, 3.6, 0); prison.add(L);
  add(new THREE.PlaneGeometry(1.2, .4), new THREE.MeshBasicMaterial({ map: ctex(256, 86, g => { g.fillStyle = '#223'; g.fillRect(0, 0, 256, 86); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('VISITATION', 128, 55); }) }), 0, 3.2, 2.88).rotation.y = Math.PI; }
let sirenIv = null;
function siren(on) { clearInterval(sirenIv); if (!on) return; let k = 0; sirenIv = setInterval(() => { k++; copCar.r.material.color.set(k % 2 ? 0xff0000 : 0x330000); copCar.b.material.color.set(k % 2 ? 0x000822 : 0x0044ff);
  if (sfx.ctx && k % 4 === 0) { const o = sfx.ctx.createOscillator(), g = sfx.ctx.createGain(); o.frequency.setValueAtTime(700, sfx.ctx.currentTime); o.frequency.linearRampToValueAtTime(1100, sfx.ctx.currentTime + .5); g.gain.value = .03; o.connect(g); g.connect(sfx.master); o.start(); o.stop(sfx.ctx.currentTime + .55); } }, 160); }
async function arrestAndPrison() {
  await cutscene(async () => {
    sfx.door?.(true); await narrate('*KNOCK KNOCK KNOCK* Flashing red and blue lights fill the dining room window.');
    copCar.visible = true; siren(true); camAt(-1.9, 2.0, -7.4, 2, 1.2, 1);
    await talk('officer', `Good evening, ma'am. We're looking for Matthew. CEO of NeuralNest AI? We have questions about a coin called ${X.coin || '$NEST'}.`);
    await talk('mom', "My Matthew? He can barely find the dishwasher. What coin?!"); await talk('matt', 'Mom, I can explain. It was Killz. I said NO three times! Taquito has screenshots!');
    await talk('officer', "Then you can explain it to a judge, son. Hands behind your back."); mom.setMood('cry'); cry('mom', 8);
    await talk('leah', 'Wait! He has a right to a lawyer! Matthew, say NOTHING.'); await talk('tori', "I KNEW the Fortnite thing would end like this. I didn't know HOW. But I knew.");
    await talk('mom', "We'll get you the best lawyer, sweetheart. I love you. ...Take your challah.");
    await fade(() => { siren(false); copCar.visible = false; for (const f of shabbatFlames) f.visible = false; });
    await narrate('⚖️ Three weeks later. Killz has vanished from the internet. Taquito handed every screenshot to Matthew\'s lawyer.');
    await fade(() => { X.jail = true; prison.visible = true; scene.fog && (prison.userData.fog = scene.fog.far, scene.fog.far = 1e5); $('loveBar').classList.add('hidden');
      for (const id of ['mom', 'leah', 'tori']) actors[id].ch.root.visible = false;
      matt.shirtMat.color.set(0xff7a1a); if (matt.sleeveMat !== matt.skinMat) matt.sleeveMat.color.set(0xff7a1a);
      placeActor(actors.matt, PR.x, -.38, PR.z - .8, 0); sitPose(matt); actors.matt.seatedAt = 'prison';
      sofyaCh.root.visible = true; sofyaCh.root.position.set(PR.x, -.38, PR.z + .8); sofyaCh.root.rotation.y = Math.PI; sitPose(sofyaCh);
      camAt(PR.x + 2.2, 1.6, PR.z, PR.x, 1.1, PR.z); });
    await narrate('🔒 County Correctional · Visitation Room. Only one person signed the visitor log.');
    sofyaCh.setMood('sad'); await talk('sofya', "*picks up the phone* ...Hi, Matthew."); matt.setMood('sad');
    await talk('matt', "Sofya. You came. Nobody else... I mean Mom's coming Sunday. But you came FIRST.");
    await talk('sofya', "Of course I came. You said no three times. Taquito showed me. You're an idiot, but you're an honest idiot.");
    await talk('matt', 'Killz is gone. Blocked me everywhere. My K/D in here is terrible, by the way. No Wi-Fi.');
    sofyaCh.setMood('smile'); await talk('sofya', 'The lawyer says the screenshots are really good. You could be home soon. And when you are, there are some rules.');
    await talk('matt', 'Anything.'); await talk('sofya', 'No more Killz. Real job. And you text me good morning BEFORE noon.');
    matt.setMood('happy'); await talk('matt', "Deal. Sofya... I love you. Like, actually. Not 'sorry I was in ranked' love you. Real love you.");
    await talk('sofya', "*puts her hand on the glass* I love you too, Matthew. Do you love me?"); await talk('matt', "*puts his hand on the glass* More than anything. More than Fortnite.");
    await narrate('...And for the first time in his life, Matthew meant it.');
  });
  state.won = true; sfx.fanfare(); document.exitPointerLock?.();
  $('win').querySelector('h1').textContent = '🔒 THE END 💗';
  $('win').querySelector('div').textContent = 'Mom kept the family together. The girls thrived at Westbrook. Matthew learned the hard way: never trust Killz.';
  $('winStats').innerHTML = `🧽 Dishes · 🍞 Challah · 🌷 Garden · 🧺 Laundry · 🌈 Therapy clients helped<br>🎓 Leah & Tori aced their finals · 💗 Sofya stayed (${Math.round(X.love)}%)<br>🪙 ${X.coin || '$NEST'}: rugged by Killz · 🌮 Taquito: real friend`;
  $('win').classList.remove('hidden');
}
const _finale = finale;
finale = async function () { await _finale(); $('win').classList.add('hidden'); state.won = false; await arrestAndPrison(); };

// ---------- extra interactions ----------
I(['matt'], near(6.4, -12.45), 1.3, 'Open Chord on your PC 💬', () => actors.matt.seated && !X.chordIntro, chordIntro);
I(['matt'], near(6.4, -12.45), 1.3, "Answer Killz's call on Chord 📞 (Operation Memecoin)", () => actors.matt.seated && !X.memecoin && Q()?.id === 'coin', operationMemecoin);
I(['mom'], near(0, -10.5), 2.2, 'The girls are home for a visit! Greet them 🤗', () => !X.visited && Q()?.id === 'visit', girlsVisit);

// ---------- linear quests: one at a time ----------
const tk = (who, i) => ({ who, t: TASKS[who][i].t, d: TASKS[who][i].d });
const QUESTS = [
  { ch: 'Prologue · Moving Day', who: 'mom', t: () => 'Wake up Leah (her room is upstairs)', d: () => sis.leah.talked, m: /Wake up Leah/ },
  { who: 'mom', t: () => 'Wake up Tori', d: () => sis.tori.talked, m: /Wake up Tori/ },
  { who: 'mom', t: () => 'Send the girls off on the college shuttle', d: () => state.sentOff, m: /Send the girls/ },
  { ch: 'Chapter 1 · An Empty Nest', who: 'mom', t: () => `Wash, dry & put away the dishes (${state.dishes.washed}/6)`, d: () => state.dishes.putAway, m: /dishes/ },
  { who: 'mom', t: () => 'Water the 5 flower beds out front (' + X.plants + '/5)', d: () => X.plants >= 5, m: /[Ww]ater|flower|bed/ },
  { who: 'mom', ...tk('mom', 3), m: /Cook|Serve/ },
  { who: 'mom', ...tk('mom', 4), m: null },
  { ch: 'Chapter 2 · The Sweats', who: 'matt', t: () => 'Sit at your PC and open Chord', d: () => X.chordIntro, m: /Sit down|Chord/ },
  { who: 'matt', t: () => 'Win a ranked match (Killz will NOT stop talking)', d: () => X.ranked, m: /PC|Sit down/ },
  { who: 'matt', t: () => 'FaceTime your girlfriend Sofya (press P)', d: () => state.sofya, m: /^$/ },
  { who: 'matt', ...tk('matt', 0), m: /PC|Sit down/ },
  { who: 'matt', ...tk('matt', 4), m: /PC|Sit down/ },
  { ch: 'Chapter 3 · Westbrook University', who: 'leah', ...tk('leah', 0), m: null }, ...[1, 2, 3].map(i => ({ who: 'leah', ...tk('leah', i), m: null })),
  ...[0, 1, 2, 3, 4].map(i => ({ who: 'tori', ...tk('tori', i), m: null })),
  { ch: 'Chapter 4 · A Weekend Visit', id: 'visit', who: 'mom', t: () => 'The girls are visiting! Greet them in the kitchen', d: () => X.visited, m: /visit/ },
  { who: 'mom', ...tk('mom', 8), m: /laundry/i }, { who: 'mom', ...tk('mom', 10), m: null },
  { ch: 'Chapter 5 · Road to Sofya', who: 'matt', ...tk('matt', 5), m: /jog/ }, { who: 'matt', ...tk('matt', 6), m: /Sofya/ },
  { ch: 'Chapter 6 · Finals Week', who: 'leah', ...tk('leah', 4), m: null }, { who: 'leah', ...tk('leah', 5), m: null }, { who: 'leah', ...tk('leah', 6), m: null },
  ...[5, 6, 7].map(i => ({ who: 'tori', ...tk('tori', i), m: null })),
  { ch: 'Chapter 7 · Operation Memecoin', id: 'coin', who: 'matt', t: () => "Killz is calling you on Chord… (sit at your PC)", d: () => X.memecoin, m: /Sit down|Memecoin/ },
  { ch: 'Chapter 8 · Shabbat', who: 'mom', ...tk('mom', 5), m: null }, { who: 'mom', ...tk('mom', 9), m: /challah/ },
  { who: 'mom', t: () => 'Shabbat dinner with the whole family…', d: () => false, m: /^$/ },
];
let qIdx = 0; const Q = () => QUESTS[qIdx];
for (const o of inter) { const a = o.active; o.active = () => { if (!a()) return false; const q = Q(); return !q || !q.m || (o.who && !o.who.includes(q.who)) || q.m.test(o.label()); }; }
window.onSendOffDone = () => { actors.leah.unlocked = actors.tori.unlocked = true; };
function chapterCard(title) { const [a, b] = title.split(' · '); $('chapter').innerHTML = `<div><small>${a}</small>${b}</div>`; $('chapter').style.opacity = 1; sfx.chime?.(); setTimeout(() => $('chapter').style.opacity = 0, 3200); }
const _doSwap = doSwap;
// free swapping: any unlocked character, any time (the girls unlock after the send-off)
function questTick() {
  if (state.won || X.jail) return; let moved = false;
  while (Q() && Q().d()) { qIdx++; moved = true; }
  const q = Q(); if (!q) return;
  if (moved) { sfx.chime?.(); if (q.ch) chapterCard(q.ch); toast(`✅ Quest complete! Next: <b>${q.t()}</b>`, 4.5); }
  if (moved && q.who !== active.id) { actors[q.who].unlocked = true; setTimeout(() => toast(`👉 Next quest is <b>${actors[q.who].name}</b>'s. Press <kbd>TAB</kbd> or <kbd>${['mom', 'matt', 'leah', 'tori'].indexOf(q.who) + 1}</kbd> to swap.`, 5), 4600); }
  if (q === QUESTS.at(-1) && !state.finale && (mode === 'walk' || mode === 'drive')) { state.finale = true; setTimeout(finale, 1500); }
}
setInterval(questTick, 600);
refreshHUD = function () {
  const a = active; $('whoName').textContent = a.name; $('whoRole').textContent = a.role; $('money').textContent = `$${a.money}`;
  const pc = $('whoPort'), g = pc.getContext('2d'); g.clearRect(0, 0, pc.width, pc.height); g.drawImage(PORT[a.id], 0, 0, pc.width, pc.height);
  const q = Q(); let chap = ''; for (let i = qIdx; i >= 0; i--) if (QUESTS[i] && QUESTS[i].ch) { chap = QUESTS[i].ch; break; }
  $('tasks').innerHTML = q ? `<li class="done" style="text-decoration:none">📖 ${chap} · quest ${qIdx + 1}/${QUESTS.length}</li><li class="cur">⬜ ${actors[q.who].name}: ${q.t()}</li>` : '<li class="done">✅ Story complete</li>';
  $('others').textContent = ''; $('cartInfo').classList.toggle('hidden', !state.cart.length); $('cartInfo').innerHTML = `🛒 Cart: ${state.cart.map(itemName).join(', ')} — <b>$${cartTotal()}</b>`;
};
setTimeout(() => chapterCard(QUESTS[0].ch), 400);

// ---------- the fridge never runs out: it restocks itself ----------
function restockFridge() { for (const k in ING) if ((inventory[k] || 0) < 60) inventory[k] = 99; }
restockFridge(); setInterval(restockFridge, 2000);
