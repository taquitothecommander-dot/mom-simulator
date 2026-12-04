// ===================== story.js : tasks, interactions, HUD, swapping, input, camera, main loop =====================

// sisters start upstairs in their rooms
laySleeping('leah'); laySleeping('tori'); // the girls start asleep in their beds
placeActor(actors.mom, 1.5, 0, 9.5, Math.PI);
drawChat(chatLines);

// ---------- tasks ----------
const phaseName = { trash: 'bag the trash', sweep: 'sweep', mop: 'mop the spills', vacuum: 'vacuum the rug', done: 'done' };
const TASKS = {
  mom: [
    { t: () => `Wake up Leah & Tori upstairs (${+sis.leah.talked + +sis.tori.talked}/2)`, d: () => sis.leah.talked && sis.tori.talked },
    { t: () => 'Send the girls off on the college shuttle', d: () => state.sentOff },
    { t: () => `Wash, dry & put away the dishes (${state.dishes.washed}/6)`, d: () => state.dishes.putAway },
    { t: () => state.food === 'carry' ? 'Bring the meal to Matthew' : 'Cook Matthew a tasty meal under 600 cal', d: () => state.fed },
    { t: () => `Deep-clean Matthew's room: ${phaseName[state.clean.phase]}${['sweep', 'mop', 'vacuum'].includes(state.clean.phase) ? ' ' + Math.round(phasePct(state.clean.phase) * 100) + '%' : state.clean.phase === 'trash' ? ` (${trash.filter(x => x.alive).length} left)` : ''}`, d: () => state.clean.phase === 'done' },
    { t: () => `Set up the Jewish items (${Object.values(judaica).filter(Boolean).length}/4)`, d: judaicaDone },
    { t: () => state.flagBought ? 'Hang the pride flag on the porch' : 'Buy a pride flag at FreshMart & hang it', d: () => !!state.flagHung },
    { t: () => `Water the 5 flower beds out front (${X.plants}/5)`, d: () => X.plants >= 5 },
    { t: () => 'Sort the laundry (washer is in the upstairs hallway)', d: () => X.laundry, req: () => state.clean.phase !== 'trash' },
    { t: () => 'Braid a challah for Shabbat (kitchen table)', d: () => X.challah, req: () => judaica.shabbat },
    { t: () => `Work shift: help 3 therapy clients at Rainbow Bridge (${sessionsDone()}/3)`, d: () => sessionsDone() >= 3 },
  ],
  matt: [
    { t: () => `Close 2 NeuralNest AI deals by cold-calling at your PC (${state.deals}/2)`, d: () => state.deals >= 2 },
    { t: () => 'Video-call your girlfriend Sofya (press P)', d: () => state.sofya },
    { t: () => 'Win a ranked match on your PC', d: () => X.ranked },
    { t: () => `Spend your AI money at FreshMart ($${actors.matt.money})`, d: () => state.mattBought, req: () => state.deals >= 2 },
    { t: () => 'Pitch NeuralNest to an investor on Zoom (at your PC)', d: () => X.investor, req: () => state.deals >= 2 },
    { t: () => 'Go for a jog around the block (start at the front walk)', d: () => X.jog, req: () => state.sofya },
    { t: () => X.sofyaPicked ? 'Take Sofya to the fountain at Westbrook University' : "Pick Sofya up at her place (across the street) for a date", d: () => X.date, req: () => state.sofya },
    { t: () => 'Bonus: buy Mom a gift (flowers, spa card or cake)', d: () => state.mattGift, bonus: true },
  ],
  leah: [
    { t: () => 'Check in at Maple Dorms', d: () => sis.leah.checkin }, { t: () => 'Study at the Library', d: () => sis.leah.study, req: () => sis.leah.checkin },
    { t: () => 'Join a club at the Student Center club fair', d: () => !!X.club.leah, req: () => sis.leah.checkin },
    { t: () => `Survey 5 students for psych research (${X.survey}/5)`, d: () => X.survey >= 5, req: () => sis.leah.study },
    { t: () => 'Join the peaceful rally by the fountain', d: () => sis.leah.protest, req: () => sis.leah.study }, { t: () => 'Call Mom (press P)', d: () => sis.leah.call },
    { t: () => 'Ace your final exam at Hamilton Hall', d: () => sis.leah.final, req: () => sis.leah.protest },
  ],
  tori: [
    { t: () => 'Find your first class at Hamilton Hall', d: () => sis.tori.checkin }, { t: () => 'Study at the Library', d: () => sis.tori.study, req: () => sis.tori.checkin },
    { t: () => 'Join a club at the Student Center club fair', d: () => !!X.club.tori, req: () => sis.tori.checkin },
    { t: () => `Collect 6 leaf samples from campus trees (${X.leaves}/6)`, d: () => X.leaves >= 6, req: () => sis.tori.study },
    { t: () => 'Identify your samples in the Hamilton Hall lab', d: () => X.leafLab, req: () => X.leaves >= 6 },
    { t: () => 'Join the peaceful rally by the fountain', d: () => sis.tori.protest, req: () => sis.tori.study }, { t: () => 'Call Matthew (press P)', d: () => sis.tori.call },
    { t: () => 'Ace your final exam at Hamilton Hall', d: () => sis.tori.final, req: () => sis.tori.protest },
  ],
};
for (const k in TASKS) TASKS[k].push({ t: () => `Find hidden dreidels anywhere in the world (${X.dreidels}/${dreidels.length})`, d: () => X.dreidels >= dreidels.length, bonus: true });
const allDone = () => Object.values(TASKS).every(l => l.every(x => x.bonus || x.d()));
function fmtClock(m) { m = Math.floor(m) % 1440; const h = Math.floor(m / 60), mm = m % 60; return `${(h + 11) % 12 + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; }
function refreshHUD() {
  const a = active; $('whoName').textContent = a.name; $('whoRole').textContent = a.role; $('money').textContent = `$${a.money}`;
  const pc = $('whoPort'), g = pc.getContext('2d'); g.clearRect(0, 0, pc.width, pc.height); g.drawImage(PORT[a.id], 0, 0, pc.width, pc.height);
  const list = TASKS[a.id]; let firstOpen = true; const main = list.filter(x => !x.bonus), nDone = main.filter(x => x.d()).length, locked = main.filter(x => !x.d() && x.req && !x.req()).length;
  const show = list.filter(x => !x.d() && (!x.req || x.req())); const doneRecent = main.filter(x => x.d()).slice(-2);
  $('tasks').innerHTML = `<li class="done" style="text-decoration:none">✅ ${nDone}/${main.length} done${locked ? ` · 🔒 ${locked} more unlock as you play` : ''}</li>` + doneRecent.map(x => `<li class="done">✅ ${x.t()}</li>`).join('') +
    show.slice(0, 7).map(x => { const cls = firstOpen && !x.bonus ? 'cur' : ''; if (!x.bonus) firstOpen = false; return `<li class="${cls}${x.bonus ? ' bonus' : ''}">${x.bonus ? '⭐' : '⬜'} ${x.t()}</li>`; }).join('');
  const others = Object.values(actors).filter(o => o !== a && o.unlocked).map(o => { const l = TASKS[o.id].filter(x => !x.bonus); const n = l.filter(x => x.d()).length; return `${o.name} ${n}/${l.length}`; }).join(' · ');
  $('others').textContent = others ? 'Family: ' + others : '';
  $('cartInfo').classList.toggle('hidden', !state.cart.length); $('cartInfo').innerHTML = `🛒 Cart: ${state.cart.map(itemName).join(', ')} — <b>$${cartTotal()}</b>`;
  if (!state.won && !state.finale && allDone()) { state.finale = true; setTimeout(finale, 2500); toast('🕯️ Everyone finished their day! It\'s Friday night: time for Shabbat dinner together...', 5); }
}

// ---------- interactions ----------
const near = (x, z) => new V3(x, 0, z);
const I = (who, pos, r, label, act, fn) => addInter({ who, pos, r, label: typeof label === 'function' ? label : () => `<kbd>E</kbd> ${label}`, active: act, onDone: fn });
I(['mom'], { get x() { return actors.leah.pos.x; }, get y() { return actors.leah.pos.y; }, get z() { return actors.leah.pos.z; } }, 1.8, 'Wake up Leah', () => !sis.leah.talked, () => wakeSister('leah'));
I(['mom'], { get x() { return actors.tori.pos.x; }, get y() { return actors.tori.pos.y; }, get z() { return actors.tori.pos.z; } }, 1.8, 'Wake up Tori', () => !sis.tori.talked, () => wakeSister('tori'));
I(['mom'], near(4.2, 14.2), 2.4, 'Send the girls off to college', () => sis.leah.talked && sis.tori.talked && !state.sentOff, sendOff);
I(['mom'], near(0, -12.95), 1.1, 'Wash the dishes (first person)', () => state.dishes.washed < 6, openDish);
I(['mom'], near(1.4, -12.95), 1.0, 'Put the clean dishes away in the cabinet', () => state.dishes.washed >= 6 && !state.dishes.putAway && !state.dishes.putting, putAwayDishes);
I(['mom'], near(-1.6, -12.95), 1.1, 'Cook at the stove (first person)', () => state.food === 'none' && !state.fed, openCook);
I(['mom'], near(6.4, -12.0), 1.9, () => `<kbd>E</kbd> Serve Matthew the ${state.meal ? state.meal.name : 'meal'}`, () => state.food === 'carry' && actors.matt.seated && !state.mattBusy, serveMeal);
I(['mom'], near(7.0, -4.75), 1.5, () => `<kbd>E</kbd> Grab the ${TOOLS[PHASE_TOOL[state.clean.phase]].name} from the cleaning cart`, () => PHASE_TOOL[state.clean.phase] && state.clean.tool !== PHASE_TOOL[state.clean.phase], () => equip(PHASE_TOOL[state.clean.phase]));
I(['mom'], near(-1.6, -0.9), 1.25, 'Light the Hanukkah menorah', () => !judaica.menorah, lightMenorah);
I(['mom'], near(0, -9.5), 1.8, 'Light the Shabbat candles & bless the challah', () => !judaica.shabbat, lightShabbat);
I(['mom'], near(2.0, 0.9), 1.1, 'Touch & kiss the mezuzah', () => !judaica.mezuzah, kissMezuzah);
I(['mom'], near(2.1, -5.25), 1.2, 'Hang the Shalom plaque', () => !judaica.plaque, hangPlaque);
I(['mom'], near(-.6, 1.4), 1.4, 'Hang the pride flag 🏳️‍🌈', () => state.flagBought && !state.flagHung, () => { fpHangFlag(); return; state.flagHung = true; prideFlag.visible = true; prideFlag.scale.set(1, .01, 1); tween(.8, k => prideFlag.scale.y = .01 + .99 * k); sfx.chime(); poof(new V3(-.6, 2.3, .5), 0xff66cc, 25, .04, 1.5); sayAs('mom', 'Love is love! Everyone is welcome in this house.', 3.5); refreshHUD(); });
I(['mom'], near(-91.9, 45), 1.6, () => `<kbd>E</kbd> Start therapy session ${sessionsDone() + 1}/3`, () => sessionsDone() < 3, nextSession);
for (const b of BEDS) I(['mom'], near(b.x, b.z), 1.4, 'Water this flower bed 🌷', () => !b.watered && !tweens.length, () => waterBed(b));
I(['mom'], { x: 7.7, y: F2, z: -6 }, 1.3, 'Sort & wash the laundry 🧺', () => !X.laundry && state.clean.phase !== 'trash', doLaundry);
I(['mom'], { x: 7.7, y: F2, z: -6 }, 1.3, () => "Matthew's dirty clothes are still all over his floor. Bag the trash first!", () => !X.laundry && state.clean.phase === 'trash', () => { });
I(['mom'], near(-1.0, -9.5), 1.0, 'Braid the challah dough 🍞', () => !X.challah && judaica.shabbat, startChallah);
I(['matt'], near(1.5, 8.5), 1.6, 'Start a jog around the block 🏃', () => state.sofya && !X.jog && !jog.on, startJog);
I(['matt'], near(16, 31.6), 2.0, 'Pick up Sofya for your date 💕', () => state.sofya && !X.sofyaPicked, pickUpSofya);
I(['matt'], near(240, 63.5), 3.5, 'Date with Sofya by the fountain 💕', () => X.sofyaPicked && !X.date, sofyaDate);
I(['leah', 'tori'], near(265.1, 50), 2.4, 'Visit the club fair 🎪', () => sis[active.id].checkin && !X.club[active.id], () => clubFair(active.id));
I(['tori'], near(214.9, 50), 2.4, 'Biology lab: identify leaf samples 🔬', () => X.leaves >= 6 && !X.leafLab, leafLab);
I(null, near(-104, 37.0), 1.6, 'Talk to the receptionist', () => true, () => sayAs('reception', active.id === 'mom' ? (state.therapy ? 'Great work today, Dr. Mom!' : 'Morning, Dr. Mom! Your 10 AM, Jordan, is waiting in your office.') : "Hi! Are you here to see Dr. Mom? She's the best.", 3.5));
I(['matt'], near(6.4, -12.45), 1.3, 'Use your PC (cold calls, ranked match, investors) 🖥️', () => actors.matt.seated, pcMenu);
I(['matt'], near(6.4, -11.9), 1.0, 'Sit down at your gaming setup', () => !actors.matt.seated, () => { seatMatt(); refreshHUD(); });
I(['mom', 'matt'], { get x() { return car.pos.x; }, y: 0, get z() { return car.pos.z; } }, 2.9, 'Get in the car 🚗', () => !car.driver, () => enterCar(active));
I(['leah'], near(214.9, 87), 2.4, 'Check in at Maple Dorms', () => !sis.leah.checkin, leahCheckIn);
I(['tori'], near(214.9, 87), 2.4, 'Drop your bags in room 304', () => true, () => sayAs('tori', sis.leah.checkin ? "Leah already hung fairy lights everywhere. It's cute, I'll allow it." : 'Room 304! I have to find my first class first though.', 3.5));
I(['tori'], near(214.9, 50), 2.4, 'Go to your first class (Biology 101)', () => !sis.tori.checkin, toriClass);
I(['leah', 'tori'], near(265.1, 87), 2.4, 'Study at the Library 📖', () => sis[active.id].checkin && !sis[active.id].study, () => studySession(active.id));
I(['leah', 'tori'], near(265.1, 87), 2.4, () => `${active.name} needs to ${active.id === 'leah' ? 'check in at the dorms' : 'go to her first class'} first`, () => !sis[active.id].checkin, () => { });
I(['leah', 'tori'], near(240, 51.5), 3.2, 'Join the peaceful rally ✊', () => sis[active.id].study && !sis[active.id].protest, () => startChant(active.id));
I(['leah', 'tori'], near(214.9, 50), 2.4, 'Take your FINAL EXAM 🎓', () => sis[active.id].checkin && sis[active.id].study && sis[active.id].protest && !sis[active.id].final, () => finalExam(active.id));
I(['leah', 'tori'], near(214.9, 50), 2.4, () => 'Finals open after you study and join the rally', () => sis[active.id].checkin && !(sis[active.id].study && sis[active.id].protest) && !sis[active.id].final, () => { });

// ---------- beacons ----------
const B = (pos, icon, fn, big) => addBeacon(pos, icon, fn, big);
const isA = id => () => active.id === id;
const head = a => () => a.pos.clone().add(new V3(0, 2.25, 0));
B(head(actors.leah), '😴', () => active.id === 'mom' && !sis.leah.talked); B(head(actors.tori), '😴', () => active.id === 'mom' && !sis.tori.talked);
B(new V3(4.2, 3.4, 14.4), '🚌', () => active.id === 'mom' && sis.leah.talked && sis.tori.talked && !state.sentOff);
B(new V3(0, 2.0, -13.0), '🍽️', () => active.id === 'mom' && state.sentOff && state.dishes.washed < 6);
B(new V3(1.4, 2.4, -13.4), '🗄️', () => active.id === 'mom' && state.dishes.washed >= 6 && !state.dishes.putAway);
B(new V3(-1.6, 2.0, -13.2), '🍳', () => active.id === 'mom' && state.sentOff && state.food === 'none' && !state.fed);
B(new V3(6.4, 2.5, -12.3), '🍽️', () => active.id === 'mom' && state.food === 'carry');
B(new V3(7.0, 2.2, -5.2), '🧹', () => active.id === 'mom' && state.sentOff && PHASE_TOOL[state.clean.phase] && state.clean.tool !== PHASE_TOOL[state.clean.phase]);
B(new V3(6, 2.6, -10), '🗑️', () => active.id === 'mom' && state.sentOff && (state.clean.phase === 'trash' || state.clean.tool === PHASE_TOOL[state.clean.phase]));
B(new V3(-1.6, 1.9, -0.5), '🕎', () => active.id === 'mom' && state.sentOff && !judaica.menorah); B(new V3(0, 1.9, -9.5), '🕯️', () => active.id === 'mom' && state.sentOff && !judaica.shabbat);
B(new V3(2.27, 2.5, .6), '📜', () => active.id === 'mom' && state.sentOff && !judaica.mezuzah); B(new V3(2.1, 2.7, -5.4), '✡️', () => active.id === 'mom' && state.sentOff && !judaica.plaque);
B(new V3(-.6, 3.2, 1.4), '🏳️‍🌈', () => active.id === 'mom' && state.flagBought && !state.flagHung);
B(new V3(85, 9, 31), '🛒', () => (active.id === 'mom' && state.sentOff) || (active.id === 'matt' && state.deals >= 2 && !state.mattBought), true);
B(new V3(-97, 8, 30), '🌈', () => active.id === 'mom' && state.sentOff && !state.therapy, true);
B(new V3(-91.9, 2.4, 45), '🛋️', () => active.id === 'mom' && sessionsDone() < 3 && active.pos.distanceTo(new V3(-97, 0, 41)) < 20);
for (const b of BEDS) B(new V3(b.x, 1.6, b.z), '💧', () => active.id === 'mom' && state.sentOff && !b.watered && active.pos.distanceTo(new V3(2, 0, 6)) < 25);
B(new V3(8.5, F2 + 1.8, -6), '🧺', () => active.id === 'mom' && !X.laundry && state.clean.phase !== 'trash');
B(new V3(-1.0, 1.9, -9.5), '🍞', () => active.id === 'mom' && !X.challah && judaica.shabbat);
B(new V3(1.5, 2.4, 8.5), '🏃', () => active.id === 'matt' && state.sofya && !X.jog && !jog.on);
B(new V3(16, 3.2, 32.4), '💕', () => active.id === 'matt' && state.sofya && !X.sofyaPicked);
B(new V3(240, 5, 63.5), '💕', () => active.id === 'matt' && X.sofyaPicked && !X.date, true);
B(new V3(264, 4.5, 50), '🎪', () => (active.id === 'leah' || active.id === 'tori') && sis[active.id].checkin && !X.club[active.id]);
B(new V3(216, 4.5, 50), '🔬', () => active.id === 'tori' && X.leaves >= 6 && !X.leafLab);
LEAF_TREES.forEach(([x, z], i) => B(new V3(x, 5.5, z), '🍃', () => active.id === 'tori' && sis.tori.study && X.leaves < 6 && !leafPicked.has(i)));
B(new V3(1.5, 9.5, -5), '🏠', () => (active.id === 'mom' || active.id === 'matt') && active.pos.distanceTo(new V3(2, 0, -5)) > 35, true);
B(() => car.pos.clone().add(new V3(0, 2.6, 0)), '🚗', () => mode === 'walk' && (active.id === 'mom' || active.id === 'matt') && !car.driver && active.pos.distanceTo(car.pos) > 4 && active.pos.distanceTo(car.pos) < 40 && (active.pos.distanceTo(new V3(2, 0, -5)) > 35 || (active.id === 'mom' && state.sentOff && (!state.therapy || !state.flagBought)) || (active.id === 'matt' && state.deals >= 2 && !state.mattBought)));
B(new V3(6.4, 2.4, -12.6), '💼', () => active.id === 'matt' && state.deals < 2 && !actors.matt.seated);
B(new V3(216, 4.5, 87), '🔑', () => active.id === 'leah' && !sis.leah.checkin); B(new V3(216, 4.5, 50), '📚', () => active.id === 'tori' && !sis.tori.checkin);
B(new V3(264, 4.5, 87), '📖', () => (active.id === 'leah' || active.id === 'tori') && sis[active.id].checkin && !sis[active.id].study);
B(new V3(240, 4.2, 52), '✊', () => (active.id === 'leah' || active.id === 'tori') && sis[active.id].study && !sis[active.id].protest);
B(new V3(216, 4.5, 50), '🎓', () => (active.id === 'leah' || active.id === 'tori') && sis[active.id].protest && sis[active.id].study && !sis[active.id].final);

// ---------- swap (GTA-style character wheel) ----------
const swap = { t: 0, from: null, to: null, camFrom: new V3() };
function buildSwapUI() { const box = $('swapCards'); box.innerHTML = ''; ['mom', 'matt', 'leah', 'tori'].forEach((id, i) => { const a = actors[id]; const d = document.createElement('div'); d.className = 'card' + (a === active ? ' cur' : '') + (a.unlocked ? '' : ' locked');
  const c = document.createElement('canvas'); c.width = c.height = 120; c.getContext('2d').drawImage(PORT[id], 0, 0, 120, 120); d.appendChild(c);
  const l = TASKS[id].filter(x => !x.bonus); const n = l.filter(x => x.d()).length; d.insertAdjacentHTML('beforeend', `<b>${i + 1}. ${a.name}</b><small>${a.unlocked ? `${n}/${l.length} tasks · $${a.money}` : '🔒 after the send-off'}</small>`);
  d.onclick = () => doSwap(id); box.appendChild(d); }); }
function openSwap() { if (mode !== 'walk' && mode !== 'drive') return; buildSwapUI(); $('swapUI').classList.remove('hidden'); document.exitPointerLock?.(); }
function closeSwap() { $('swapUI').classList.add('hidden'); }
function doSwap(id) { closeSwap(); const to = actors[id]; if (!to.unlocked) { toast(`🔒 ${to.name} unlocks after Mom sends the girls off to college.`); sfx.buzzer(); return; } if (to === active || (mode !== 'walk' && mode !== 'drive')) return;
  const from = active; if (car.driver === from) exitCar();
  const far = from.pos.distanceTo(new V3(2, 0, -5)) > 35;
  if (from.id === 'matt') { seatMatt(); if (far) { car.pos.set(-6.6, 0, 6.2); car.rot = 0; car.speed = 0; car.g.position.copy(car.pos); car.g.rotation.y = 0; updCarCol(); toast('🚗 Matthew drove home and went straight back to his PC.', 3); } }
  if (from.id === 'mom' && far && to.id === 'matt') { placeActor(actors.mom, 1.5, 0, 9.5, Math.PI); car.pos.set(-6.6, 0, 6.2); car.rot = 0; car.speed = 0; car.g.position.copy(car.pos); car.g.rotation.y = 0; updCarCol(); toast('🚗 Mom drove home.', 3); }
  swap.from = from; swap.to = to; swap.t = 0; swap.camFrom.copy(camera.position); mode = 'swap'; sfx.whoosh(); }
function updateSwap(dt) { swap.t += dt; const t = swap.t; const f = swap.from.pos, n = swap.to.pos;
  if (t < .7) { const k = t / .7, e = k * k * (3 - 2 * k); camera.position.lerpVectors(swap.camFrom, new V3(f.x, f.y + 55, f.z + 12), e); camera.lookAt(f.x, f.y, f.z); }
  else if (t < 1.25) { if (active !== swap.to) { active = swap.to; refreshHUD(); camYaw = swap.to.facing + Math.PI; } const k = (t - .7) / .55, e = k * k * (3 - 2 * k); const p = new V3().lerpVectors(new V3(f.x, f.y + 55, f.z + 12), new V3(n.x, n.y + 55, n.z + 12), e); camera.position.copy(p); camera.lookAt(p.x, p.y - 55, p.z - 12); }
  else if (t < 1.95) { const k = (t - 1.25) / .7, e = k * k * (3 - 2 * k); camera.position.lerpVectors(new V3(n.x, n.y + 55, n.z + 12), orbitTarget(), e); camera.lookAt(n.x, n.y + 1.4, n.z); }
  else { mode = 'walk'; inputCooldown = .2; sfx.pop(500); sayAs(active.id, pick({ mom: ['Okay. What needs doing?', 'Mom mode: activated.'], matt: ['Back to the grind.', 'CEO mode.'], leah: ['College life!', "Let's do this."], tori: ['Hi! I love it here!', 'Okay, let\'s go!'] }[active.id]), 2); } }

// ---------- input ----------
const keys = {}; let camYaw = 0, camPitch = .32, mouseHeld = false;
addEventListener('keydown', e => {
  if (e.repeat && !['KeyE'].includes(e.code)) { keys[e.code] = true; return; } keys[e.code] = true; sfx.init();
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (mode === 'dialog') { if (['Space', 'Enter', 'KeyE'].includes(e.code) && dlg.resolve && inputCooldown <= 0) dlg.resolve(); const n = parseInt(e.key); if (n >= 1 && n <= 9 && dlg.choose) { const btns = $('dlgChoices').children; if (n <= btns.length) dlg.choose(n - 1); } return; }
  if (mode === 'quiz') { const n = parseInt(e.key); if (n >= 1 && n <= 4) answerQ(n - 1); return; }
  if (mode === 'seq') { if (e.code.startsWith('Arrow')) { e.preventDefault(); seqKey(e.code); } return; }
  if (mode === 'aim') return;
  if (mode === 'chant') { if (e.code === 'Space' && !e.repeat) chantHit(); return; }
  if (mode === 'dish' && e.code === 'Escape') { closeDish(); return; }
  if (mode === 'cook' && e.code === 'Escape') { closeCook(true); return; }
  if (e.code === 'KeyV') { voiceOn = !voiceOn; if (!voiceOn) speechSynthesis.cancel(); toast(voiceOn ? '🔊 Voices ON' : '🔇 Voices OFF', 1.5); }
  if (e.code === 'KeyM') { if (sfx.master) { sfx.master.gain.value = sfx.master.gain.value > 0 ? 0 : .55; toast(sfx.master.gain.value ? '🔊 Sound ON' : '🔇 Sound OFF', 1.5); } }
  if (mode === 'walk' || mode === 'drive') {
    if (e.code === 'Tab') { $('swapUI').classList.contains('hidden') ? openSwap() : closeSwap(); return; }
    if (!$('swapUI').classList.contains('hidden')) { const n = parseInt(e.key); if (n >= 1 && n <= 4) doSwap(['mom', 'matt', 'leah', 'tori'][n - 1]); if (e.code === 'Escape') closeSwap(); return; }
    if (/^Digit[1-4]$/.test(e.code)) { doSwap(['mom', 'matt', 'leah', 'tori'][+e.key - 1]); return; }
  }
  if (mode === 'drive' && e.code === 'KeyE' && inputCooldown <= 0) { exitCar(); return; }
  if (mode === 'walk' && inputCooldown <= 0) {
    if (e.code === 'KeyE' && !e.repeat && curInter) { curInter.onDone(); inputCooldown = .25; }
    if (e.code === 'KeyP') phone();
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });
canvas.addEventListener('click', () => { sfx.init(); if ((mode === 'walk' || mode === 'drive') && document.pointerLockElement !== canvas) canvas.requestPointerLock?.(); });
canvas.addEventListener('mousedown', e => { if (e.button === 0 && document.pointerLockElement === canvas) mouseHeld = true; });
addEventListener('mouseup', () => { mouseHeld = false; });
let dragging = false, lastMX = 0, lastMY = 0;
canvas.addEventListener('pointerdown', e => { if (e.button === 2 || (document.pointerLockElement !== canvas && (mode === 'walk' || mode === 'drive'))) { dragging = true; lastMX = e.clientX; lastMY = e.clientY; } });
addEventListener('pointerup', () => dragging = false); canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => { if (document.pointerLockElement === canvas) { camYaw -= e.movementX * .0026; camPitch = clamp(camPitch + e.movementY * .002, -.25, 1.2); }
  else if (dragging && (mode === 'walk' || mode === 'drive')) { camYaw -= (e.clientX - lastMX) * .005; camPitch = clamp(camPitch + (e.clientY - lastMY) * .004, -.25, 1.2); lastMX = e.clientX; lastMY = e.clientY; } });
addEventListener('wheel', e => { camDist = clamp(camDist + Math.sign(e.deltaY) * .4, 2.2, 8); });
function phone() { const id = active.id;
  if (id === 'matt' && !state.sofya) return callSofya(); if (id === 'leah' && !sis.leah.call) return leahCallsMom(); if (id === 'tori' && !sis.tori.call) return toriCallsMatt();
  if (id === 'mom') return cutscene(async () => { await talk('mom', '*checks phone* 37 unread messages in the family group chat.'); await talk('narrator', state.sentOff ? 'Leah: "Mom, Matthew sent another potato picture."  Tori: "LOL"  Matthew: "it\'s art"' : 'Matthew: "mom can u bring snacks"  (He is 20 feet away.)'); });
  toast('📱 No calls to make right now.'); }

// ---------- camera ----------
let camDist = 4.2; const camRay = new THREE.Raycaster();
function orbitTarget() { const a = active; const tgt = a.pos.clone().add(new V3(0, 1.45, 0)); const ind = indoorInfo(a.pos); const dist = ind ? Math.min(camDist, 3.1) : camDist;
  const dir = new V3(Math.sin(camYaw) * Math.cos(camPitch), Math.sin(camPitch), Math.cos(camYaw) * Math.cos(camPitch)); let d = dist;
  camRay.set(tgt, dir); camRay.far = dist + .3; const hit = camRay.intersectObjects(blockers, false)[0]; if (hit) d = Math.max(.5, hit.distance - .25);
  const p = tgt.clone().addScaledVector(dir, d); if (ind) p.y = Math.min(p.y, ind.c - .25); return p; }
function updateCamera(dt) {
  if (mode === 'cine' || mode === 'fp') return; if (mode === 'swap') return updateSwap(dt); if (mode === 'dish' || mode === 'cook' || mode === 'aim' || mode === 'seq') return;
  if (camOverride && (mode === 'dialog' || mode === 'chant')) { camera.position.lerp(camOverride.pos, Math.min(1, dt * 4)); const l = new V3(); camera.getWorldDirection(l); camera.lookAt(camOverride.look); return; }
  if (mode === 'drive') { const back = new V3(-Math.sin(car.rot), 0, -Math.cos(car.rot)); const want = car.pos.clone().addScaledVector(back, 7.5).add(new V3(0, 3.2, 0)); camera.position.lerp(want, Math.min(1, dt * 5)); camera.lookAt(car.pos.x, 1.2, car.pos.z); camYaw = car.rot + Math.PI; return; }
  const want = orbitTarget(); camera.position.lerp(want, Math.min(1, dt * 12)); camera.lookAt(active.pos.x, active.pos.y + 1.35, active.pos.z);
}

// ---------- intro & finale ----------
async function intro() {
  await cutscene(async () => { camAt(14, 6, 22, 3, 2, -2);
    await narrate("☀️ 7:30 AM. A big day for the family: Leah and Tori are leaving for college this morning!");
    camAt(6.6, 1.7, -10.3, 6.4, 1.2, -13); await talk('matt', '*from his room* NO NO NO NO! WHO IS SHOOTING ME?! I WAS LAGGING!');
    camAt(5, 2.4, 13, 2, 1.6, 8); mom.setMood('smile'); await talk('mom', "Okay. Coffee: check. Patience: ...mostly check. First, the girls need to get up. Then this house needs some serious love.");
    await narrate("You're Mom! WASD to move, mouse to look (click to lock the mouse), E to interact, P for your phone. Follow the floating icons. Later you can play as Matthew, Leah and Tori too: press TAB to swap.");
    camOverride = null; }, { after: 'walk' });
  toast('😴 Wake up Leah and Tori: <b>their rooms are upstairs</b> (stairs are in the living room, by the front door).', 6); refreshHUD();
}
async function finale() {
  if (state.won) return; while (mode !== 'walk' && mode !== 'drive') await wait(.5); if (car.driver) exitCar();
  await cutscene(async () => { await fade(() => { const seat = (a, x, z, r) => { a.ch.root.visible = true; if (a.id === 'matt') { unseatMatt(); } placeActor(a, x, -.38, z, r); sitPose(a.ch); a.seatedAt = 'table'; };
      seat(actors.mom, -.4, -10.75, 0); seat(actors.matt, .4, -10.75, 0); seat(actors.leah, -.4, -8.25, Math.PI); seat(actors.tori, 1.5, -9.5, -Math.PI / 2); for (const f of shabbatFlames) f.visible = true; vase.visible = true; active = actors.mom; refreshHUD(); });
    camAt(-1.9, 2.0, -7.4, .2, .9, -9.6); sfx.chime();
    await talk('mom', "Shabbat shalom, everyone. My whole family, at one table. I could cry.");
    await talk('leah', `I aced my psych final. And we led a peaceful rally! The Dean is hiring more campus counselors.`);
    await talk('tori', "I got an A in Biology! The mitochondria is the powerhouse of the cell. I'll be saying it forever.");
    await talk('matt', `NeuralNest AI closed ${state.deals} deals. $${actors.matt.money + PROSPECTS.filter(p => p.done).reduce((s, p) => 0, 0)} in my account. Also... I ate a vegetable. Willingly.`);
    await talk('leah', "Wait. Matthew. Your room... it doesn't smell anymore?");
    await talk('matt', "Mom deep-cleaned it. Swept, mopped, vacuumed. I found the floor. It's wood! Who knew?");
    await talk('mom', "And I helped someone feel seen at work today. Best day ever.");
    await talk('matt', "Thanks, Mom. For everything. Seriously. You're the GOAT.");
    await talk('tori', "Group hug! Matthew, you're included, even though you ate my pasta.");
    await talk('mom', "I love you all so much. Now, who wants challah?"); });
  state.won = true; sfx.fanfare();
  $('winStats').innerHTML = `🍽️ Dishes sparkling · 🥗 Matthew fed well · 🧹 Room spotless<br>✡️ Jewish home set up · 🏳️‍🌈 Pride flag flying · 🌈 Therapy breakthrough<br>🌷 Garden blooming · 🧺 Laundry done · 🍞 Challah braided · 🛋️ 3 clients helped<br>💼 ${state.deals} AI deals + $1,000 seed round · 🏆 Ranked win · 🏃 Jog · 💕 Fountain date with Sofya<br>🎓 Two A+ finals · ✊ Peaceful rally · 📋 Research survey · 🔬 Leaf lab · 🪀 ${X.dreidels}/${dreidels.length} dreidels<br><br>Finished at ${fmtClock(state.clock)}`;
  $('win').classList.remove('hidden'); document.exitPointerLock?.();
}
$('winClose').onclick = () => { $('win').classList.add('hidden'); for (const a of Object.values(actors)) { a.seatedAt = null; standPose(a.ch); } placeActor(actors.mom, -.4, 0, -11.4, Math.PI); placeActor(actors.leah, -1.2, 0, -8, 0); placeActor(actors.tori, 2.2, 0, -9.5, 0); seatMatt(); mode = 'walk'; };

// ---------- ambient chatter ----------
const COMPLAIN = {
  leah: ["MOM! Matthew is screaming at his game AGAIN!", "Why does the hallway smell like energy drinks?", "He used ALL the hot water. Again.", "Can you tell Matthew to stop recording TikToks in the kitchen?"],
  tori: ["Matthew ate my pasta! It had my NAME on it!", "Mom, his room smells like a science experiment. A bad one.", "He called me 'Tori-Ravioli' in front of my friends!", "I can hear his keyboard through the floor!"],
  matt: ["NO NO NO NO! LAG! IT WAS LAG!", "Mom, can you bring me a snack? ...Please?", "Chat, I'm literally cracked at this game.", "Mom, knock first! I'm in a ranked match!", "NeuralNest AI is going to be worth a billion dollars. Watch."],
  campus: { leah: ["I miss home a little. Not Matthew though. Okay, maybe a little.", "Matthew just texted me 'u good?' That's the nicest thing he's ever said.", "I bet Matthew's room is still disgusting."], tori: ["College is AMAZING!", "Matthew just sent me a meme of a potato in a graduation cap. Rude. Funny, but rude.", "Matthew better not be in my room."] },
};
let chatterT = 6;
function updateChatter(dt) { chatterT -= dt; if (chatterT > 0 || mode !== 'walk') return; chatterT = rand(10, 16); const a = active;
  if (a.id === 'mom') { for (const id of ['leah', 'tori']) if (!state.sentOff && a.pos.distanceTo(actors[id].pos) < 7) { sayAs(id, pick(COMPLAIN[id]), 3.5, true); return; }
    if (a.pos.distanceTo(actors.matt.pos) < 7 && actors.matt.seated && !state.mattBusy) { sayAs('matt', pick(COMPLAIN.matt), 3, Math.random() < .5, { volume: .8 }); return; } }
  if ((a.id === 'leah' || a.id === 'tori') && state.sentOff && Math.random() < .5) sayAs(a.id, pick(COMPLAIN.campus[a.id]), 4); }

// ---------- main loop ----------
const clock = new THREE.Clock(); let GT = 0, curInter = null, frame = 0;
function animateActors(dt) {
  for (const a of Object.values(actors)) { const ch = a.ch; if (a.seatedAt || (a.id === 'matt' && a.seated)) continue; if (!ch.root.visible) continue;
    if (a === active && mode === 'walk') { a.walkT += dt * a.speed * 2.4; animWalk(ch, a.walkT, Math.min(1, a.speed / 3)); }
    else { a.speed = 0; animWalk(ch, 0, 0); if (a !== active) { const d = a.pos.distanceTo(active.pos); if (d < 5) a.facing = lerpAngle(a.facing, Math.atan2(active.pos.x - a.pos.x, active.pos.z - a.pos.z), Math.min(1, dt * 3)); } }
    if (a.id === 'mom' && state.food === 'carry') { ch.arms.l.sh.rotation.x = ch.arms.r.sh.rotation.x = -1.25; ch.arms.l.el.rotation.x = ch.arms.r.el.rotation.x = -.25; }
    if (a.id === 'mom' && state.clean.tool) { ch.arms.l.sh.rotation.x = ch.arms.r.sh.rotation.x = -.85 + (cleaningNow ? Math.sin(GT * 8) * .25 : 0); }
    ch.root.position.copy(a.pos); ch.root.rotation.y = a.facing; }
  // Matthew at his desk
  if (actors.matt.seated) { const ch = matt; actors.matt.pos.set(6.4, 0, -12.55);
    if (state.tantrum > 0) { state.tantrum -= dt; ch.arms.l.sh.rotation.set(-2.6 + Math.sin(GT * 25) * .6, 0, -.4); ch.arms.r.sh.rotation.set(-2.6 + Math.cos(GT * 25) * .6, 0, .4); ch.hips.position.y = .92 + Math.abs(Math.sin(GT * 20)) * .06; chairG.rotation.y = Math.PI + Math.sin(GT * 18) * .15; }
    else if (state.eating > 0) { state.eating -= dt; ch.arms.r.sh.rotation.set(-1.9 + Math.sin(GT * 6) * .4, 0, 0); ch.arms.r.el.rotation.x = -1.6; ch.arms.l.sh.rotation.set(-.9, 0, 0); ch.hips.position.y = .92; chairG.rotation.y = Math.PI; }
    else { ch.arms.l.sh.rotation.set(-1.15 + Math.sin(GT * 14) * .05, 0, .15); ch.arms.r.sh.rotation.set(-1.1 + Math.cos(GT * 11) * .07, 0, -.15); ch.arms.l.el.rotation.x = ch.arms.r.el.rotation.x = -.5; ch.head.rotation.x = Math.sin(GT * 1.3) * .05; ch.hips.position.y = .92; chairG.rotation.y = Math.PI + Math.sin(GT * .4) * .05; } }
}
function updateFlies(t) { for (const f of flies) { if (!f.target || !f.g.visible) continue; const p = f.target.pos; f.g.position.set(p.x + Math.cos(t * f.sp + f.ph) * f.r, f.h + .15 + Math.sin(t * 2.3 + f.ph) * .12, p.z + Math.sin(t * f.sp * 1.3 + f.ph) * f.r); f.g.rotation.y = t * f.sp + f.ph; const s = Math.abs(Math.sin(t * 60 + f.ph)); f.w1.scale.y = f.w2.scale.y = .3 + s; }
  const alive = trash.filter(x => x.alive && x.pos.x > 3 && x.pos.z < -6); for (const s of stinks) { if (!alive.length) { s.s.visible = false; continue; } s.t += .016; if (!s.src || !s.src.alive || s.t > 2) { s.t = 0; s.src = pick(alive); } s.s.visible = true; s.s.position.set(s.src.pos.x, .3 + s.t * .5, s.src.pos.z); s.s.material.opacity = Math.sin(s.t / 2 * Math.PI) * .8; } }
const DOORS = [{ g: frontDoor, x: 1.5, z: 0, y: 0, a: 0 }, { g: mattDoor, x: 5.6, z: -6, y: 0, a: 0 }, { g: leahDoor, x: 5.6, z: -5, y: F2, a: 0, s: -1 }, { g: toriDoor, x: .6, z: -7, y: F2, a: 0 }, { g: momDoor, x: 5.6, z: -7, y: F2, a: 0 }, { g: balconyDoor, x: 3.95, z: 0, y: F2, a: 0, s: -1 }, { g: kitchenDoorL, x: -.6, z: -6, y: 0, a: 0 }, { g: kitchenDoorR, x: .6, z: -6, y: 0, a: 0, s: -1 }];
function loop() {
  requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), .05); GT += dt; frame++; inputCooldown -= dt;
  if (mode === 'title') { const a = GT * .08; camera.position.set(3 + Math.sin(a) * 22, 8, 6 + Math.cos(a) * 22); camera.lookAt(3, 2, -5); renderer.render(scene, camera); return; }
  state.clock += dt * (mode === 'dialog' ? .3 : 1);
  // player movement
  const a = active;
  if (mode === 'walk' && $('swapUI').classList.contains('hidden')) {
    const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    if (a.id === 'matt' && a.seated && (f || s)) { unseatMatt(); sayAs('matt', pick(['Ugh, fine, I\'ll stand up.', 'Stretch break.']), 2, false, { voice: false }); }
    if (!(a.id === 'matt' && a.seated) && !a.seatedAt) { const fw = new V3(-Math.sin(camYaw), 0, -Math.cos(camYaw)), rt = new V3(Math.cos(camYaw), 0, -Math.sin(camYaw)); const dir = fw.multiplyScalar(f).add(rt.multiplyScalar(s));
      const busy = cleaningNow ? .45 : 1; if (dir.lengthSq() > 0) { dir.normalize(); moveActor(a, dir, (keys.ShiftLeft || keys.ShiftRight ? 6.2 : 3.4) * busy, dt); } else moveActor(a, null, 0, dt); }
  } else if (!a.seatedAt && !(a.id === 'matt' && a.seated) && mode !== 'dialog') moveActor(a, null, 0, dt);
  animateActors(dt);
  updateCar(dt, keys); updateTraffic(dt);
  for (const n of npcs) updateNPC(n, dt); if (protestG.visible) updateCrowd(dt, GT, mode === 'chant');
  if (mode === 'dish') updateDish(dt, GT); else water.visible = false; if (mode === 'cook') updateCook(dt, GT); else sfx.set('sizzle', false);
  if (mode === 'quiz') updateQuiz(dt); if (mode === 'chant') updateChant(dt, GT); if (mode === 'aim') updateAim(dt); updateExtras(dt, GT);
  updateCleaning(dt, GT, a, mode === 'walk' && (keys.KeyE || mouseHeld)); updateMattEvents(dt); updateFlies(GT);
  trashBag.visible = state.clean.phase === 'trash' && bagCount > 0;
  carried.visible = state.food === 'carry'; if (carried.visible) for (const s of steam) { s.t += dt; if (s.t > 1.5) s.t = 0; s.s.position.set(Math.sin(s.t * 3) * .03, .05 + s.t * .25, 0); s.s.material.opacity = .45 * (1 - s.t / 1.5); }
  // interaction prompt
  curInter = null; let bestD = 1e9;
  if (mode === 'walk') for (const o of inter) { if (o.who && !o.who.includes(a.id)) continue; if (!o.active()) continue; const dx = o.pos.x - a.pos.x, dz = o.pos.z - a.pos.z, d = Math.hypot(dx, dz); if (d > o.r || Math.abs((o.pos.y || 0) - a.pos.y) > 1.6) continue; if (d < bestD) { bestD = d; curInter = o; } }
  let prompt = curInter ? curInter.label() : '';
  if (mode === 'walk' && state.clean.tool && a.id === 'mom') prompt = inMattRoom(a.pos) ? (state.clean.phase === PHASE_TOOL_INV[state.clean.tool] ? `Hold <kbd>E</kbd> or the mouse to ${TOOLS[state.clean.tool].verb}: ${Math.round(phasePct(state.clean.phase) * 100)}%` : prompt) : (prompt || `Take the ${TOOLS[state.clean.tool].name} into Matthew's room`);
  if (mode === 'walk' && jog.on) prompt = jogPrompt() + (prompt ? '  ·  ' + prompt : '');
  if (mode === 'drive') prompt =`🚗 ${Math.round(Math.abs(car.speed) * 3.6 * .62)} mph  ·  <kbd>E</kbd> get out`;
  $('prompt').innerHTML = prompt; $('prompt').style.opacity = prompt ? 1 : 0;
  updateExpr(dt, GT); updateLife(dt, GT); updateSleepers(dt); updateTrip(dt); updateFP(dt);
  updateCamera(dt);
  // world animation
  for (const d of DOORS) { const open = Object.values(actors).some(x => x.ch.root.visible && Math.hypot(x.pos.x - d.x, x.pos.z - d.z) < 1.9 && Math.abs(x.pos.y - d.y) < 1.5); if (open !== !!d.open) { d.open = open; if (open || d.a > .3) setTimeout(() => sfx.door(open), open ? 0 : 280); } d.a += ((open ? 1.45 : 0) - d.a) * Math.min(1, dt * 6); d.g.rotation.y = d.a * (d.s || 1); }
  { const near2 = a.pos.distanceTo(new V3(85, 0, 34)) < 6 || car.pos.distanceTo(new V3(85, 0, 34)) < 6 || npcs.some(n => n.ch.root.parent === storeG && n.pos.distanceTo(new V3(85, 0, 34)) < 3); const k = storeDoors[0].userData.k = clamp((storeDoors[0].userData.k || 0) + (near2 ? dt : -dt) * 3, 0, 1); storeDoors[0].position.x = 83.5 - 2.6 * k; storeDoors[1].position.x = 86.5 + 2.6 * k; }
  const hue = (GT * .15) % 1; ledMat.color.setHSL(hue, 1, .5); ledWall.color.setHSL((hue + .5) % 1, 1, .5); rgbLight.color.setHSL(hue, 1, .5); for (const f of fans) f.rotation.z += dt * 12;
  if (frame % 3 === 0 && a.pos.distanceTo(new V3(6, 0, -10)) < 30) drawGame(GT);
  for (const f of flames) if (f.visible) { f.scale.set(1 + Math.sin(GT * 17 + f.id) * .12, 1 + Math.sin(GT * 23 + f.id * 2) * .2, 1); }
  fountainJet.scale.y = 1 + Math.sin(GT * 4) * .08; jordan.head.rotation.y = Math.sin(GT * .5) * .1;
  if (frame % 400 === 0 && actors.matt.seated && !state.mattBusy) pushChat(pick(['xX_Gamer_Xx: nice shot', 'MattB: ez clap', 'NeuralNest Bot: new lead!', 'Sofya ❤️: call me later!', 'MattB: brb mom']));
  updateChatter(dt);
  updateTweens(dt); updateParts(dt); updateBubbles(dt, a.pos); updateBeacons(GT);
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0; }
  const inStore = (car.driver ? car.pos : a.pos).x > STORE.x1 && a.pos.x < STORE.x2 && a.pos.z > STORE.z1 && a.pos.z < STORE.z2; if (mode !== 'chant') sfx.set('crowd', inStore || (protestG.visible && a.pos.distanceTo(new V3(240, 0, 52)) < 25), inStore ? .03 : .02);
  if (mode !== 'drive') sfx.set('engine', car.driver ? true : false, 0); sfx.update(car.speed);
  const focus = car.driver ? car.pos : a.pos; storeG.visible = focus.distanceTo(new V3(85, 0, 46)) < 150; clinicG.visible = focus.distanceTo(new V3(-97, 0, 41)) < 130; campusG.visible = focus.distanceTo(new V3(240, 0, 68)) < 170; sunFollow(focus);
  if (frame % 30 === 0) { $('clock').textContent = fmtClock(state.clock); if (mode === 'walk') refreshHUD(); $('money').textContent = `$${a.money}`; }
  renderer.render(scene, camera);
}
const PHASE_TOOL_INV = { broom: 'sweep', mop: 'mop', vacuum: 'vacuum' };
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

// ---------- start ----------
$('play').onclick = () => { sfx.init(); $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); mode = 'walk'; camYaw = 0; camera.position.set(1.5, 3, 14); refreshHUD(); intro(); };
$('loading').classList.add('hidden'); $('play').disabled = false; $('play').textContent = '▶  PLAY';
loop();
