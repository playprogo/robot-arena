'use strict';
// =====================================================================
// 📖 STORY MODE: 6 hoofdstukken. Elk hoofdstuk = een arena, een paar waves, soms een baas,
// en gesprekjes ervoor en erna. Haal je een hoofdstuk, dan speel je het volgende vrij.
// =====================================================================
const PRATERS = {
    bob:  { icoon: '💚', naam: 'BOB',      kleur: '#4ade80' },
    evil: { icoon: '😈', naam: 'EVIL BOB', kleur: '#f43f5e' },
    nova: { icoon: '🧑‍✈️', naam: 'NOVA',   kleur: '#fb923c' },
    jij:  { icoon: '🤖', naam: 'YOU',      kleur: '#67e8f9' }
};
// 🎯 Elk hoofdstuk heeft STAPPEN (opdrachten). Een stap is klaar → de volgende begint. Alle stappen klaar = hoofdstuk gehaald!
//   doelen   : schiet de oefendoelen kapot          springpad : spring op een springpad
//   kills    : versla zoveel robots                 generatoren: blaas de robot-generatoren op
//   toren    : bescherm de toren zo lang            kernen    : verzamel de energiekernen
//   poort    : schiet de poort kapot                baas      : versla de baas (schild: eerst de zuilen!)
const HOOFDSTUKKEN = [
    { titel: 'WAKE UP', arena: 'neon', soorten: ['scout', 'schutter'], max: 3,
      stappen: [{ type: 'doelen', aantal: 3, tekst: 'Shoot the 3 practice targets', vijanden: false },
                { type: 'springpad', tekst: 'Jump on a green jump pad', vijanden: false },
                { type: 'kills', aantal: 8, tekst: 'Destroy 8 robots' }],
      voor: [['bob', 'Hey! You\'re awake! I\'m Bob, your robot buddy.'], ['bob', 'Evil Bob pulled us into this arena with his robot army.'],
             ['jij', 'Evil Bob?! What does he want?'], ['bob', 'He wants to take over the whole Robot World. First, let\'s test your cannons on those targets!']],
      tijdens: { 1: [['bob', 'Great shooting! Now jump on a green jump pad. Wheee!']], 2: [['bob', 'Here come his robots! Show them what you can do!']] },
      na: [['bob', 'Nice moves! But that was just his warm-up team...'], ['evil', 'Ha! Enjoy it while it lasts, little robot. My factory never stops!']] },
    { titel: 'THE LAVA FACTORY', arena: 'lava', soorten: ['scout', 'schutter', 'rusher'], max: 4,
      stappen: [{ type: 'generatoren', aantal: 4, tekst: 'Blow up the robot generators' },
                { type: 'baas', baas: 'spin', tekst: 'Defeat the SPIDER BOT' }],
      voor: [['bob', 'This is where Evil Bob builds his robots. Careful, don\'t step in the lava!'], ['bob', 'See those glowing machines? They make NEW robots. Blow them up!']],
      tijdens: { 1: [['bob', 'The factory is down! But... I hear EIGHT legs! 😱']] },
      na: [['bob', 'The Spider Bot is scrap! The factory is shutting down!'], ['evil', 'You broke my favorite spider! I\'ll freeze you for that!']] },
    { titel: 'FROZEN SIGNAL', arena: 'ijs', soorten: ['schutter', 'drone', 'sloper'], max: 5,
      stappen: [{ type: 'toren', tijd: 75, hp: 100, tekst: 'Protect Nova\'s signal tower' },
                { type: 'baas', baas: 'draak', tekst: 'Defeat the DRAGON BOT' }],
      voor: [['nova', 'Bob? Can you hear me? It\'s Nova, I\'m a mech pilot! My mech is still being repaired...'], ['nova', 'I put a signal tower in the ice arena to find Evil Bob. Protect it until it\'s done!'],
             ['bob', 'The yellow robots run at the tower. Stop them first!']],
      tijdens: { 1: [['nova', 'Signal found! Warning... something is flying in fast... it\'s a DRAGON!']] },
      na: [['nova', 'The signal goes up... into SPACE!'], ['bob', 'Then we\'re going to space! Beep boop, blast off! 🚀']] },
    { titel: 'LOST IN SPACE', arena: 'ruimte', soorten: ['drone', 'rusher', 'schutter'], max: 5,
      stappen: [{ type: 'kernen', aantal: 5, tekst: 'Collect the energy cores (jump high!)' },
                { type: 'baas', baas: 'baas', tekst: 'Defeat the MEGA BOSS' }],
      voor: [['bob', 'Low gravity! The station needs energy cores to stay alive.'], ['bob', 'They float up high. Jump, use your jetpack and the jump pads!']],
      tijdens: { 1: [['evil', 'You found my cores? Then say hello to my MEGA BOSS!']] },
      na: [['nova', 'You did it! But... Evil Bob escaped to his FORTRESS!'], ['nova', 'And guess what? My MECH is repaired! I\'m coming with you! 🦾'],
           ['bob', 'YES! Team Nova! Let\'s go to that fortress!']] },
    { titel: 'THE EVIL FORTRESS', arena: 'kasteel', soorten: ['schutter', 'rusher', 'tank'], max: 5,
      stappen: [{ type: 'poort', tekst: 'Break the fortress gate' },
                { type: 'kills', aantal: 10, tekst: 'Defeat the fortress guards' },
                { type: 'baas', baas: 'draak', tekst: 'Defeat the DRAGON BOT (again!)' }],
      voor: [['bob', 'This is Evil Bob\'s fortress. Look at that big gate!'], ['nova', 'Nova\'s mech reporting for duty! Let\'s smash that gate together! 🦾']],
      tijdens: { 1: [['nova', 'The gate is down! His guards are coming out!']], 2: [['evil', 'And my dragon is back. Stronger than ever!']] },
      na: [['bob', 'The fortress is ours! Now there\'s only one robot left...'], ['evil', 'Come and find me, Bob. I\'m waiting in the NEON ARENA. Alone. 😈']] },
    { titel: 'EVIL BOB', arena: 'neon', soorten: ['schutter', 'rusher', 'drone'], max: 3,
      stappen: [{ type: 'baas', baas: 'evilbob', schild: true, tekst: 'Destroy the shield pylons, then hit EVIL BOB!' }],
      voor: [['bob', 'This is it. Evil Bob. My evil twin.'], ['nova', 'Careful! He has a SHIELD. Destroy the 3 pylons, then he can be hit!'],
             ['bob', 'Friend... thank you for everything. Let\'s finish this! 💚']],
      tijdens: {},
      na: [['bob', 'WE DID IT! Evil Bob is defeated!'], ['nova', 'The Robot World is safe. You\'re a hero!'], ['bob', 'Best friends forever. Beep boop! 💚 THE END... for now 😉']] }
];
let verhaalNr = 0;   // welk hoofdstuk speel je nu
let verhaalVrij = 0;  // hoeveel hoofdstukken je al gehaald hebt
try { verhaalVrij = Math.max(0, Math.min(HOOFDSTUKKEN.length, Number(localStorage.getItem('robotarena_verhaal')) || 0)); } catch (e) { /* */ }
const H = () => HOOFDSTUKKEN[verhaalNr];
function verhaalGolf() { return []; }   // (story gebruikt geen waves meer, maar opdrachten)

// ---------------------------------------------------------------------
// 🏭 de speciale "robots" van de missies: ze staan stil, maar je kunt ze kapotschieten
// ---------------------------------------------------------------------
Object.assign(ROBOT_SOORTEN, {
    generator: { naam: 'Robot Generator', kleur: '#f97316', levens: 22, snelheid: 0, schaal: 1.3, aanval: 'spawner', herlaad: 7, schade: 0, punten: 300, model: 'generator', grond: true, vast: true, balk: 2.6 },
    pylon:     { naam: 'Shield Pylon',    kleur: '#22d3ee', levens: 10, snelheid: 0, schaal: 1.0, aanval: 'vast', schade: 0, punten: 200, model: 'pylon', grond: true, vast: true, balk: 3.4 },
    poort:     { naam: 'Fortress Gate',   kleur: '#92400e', levens: 70, snelheid: 0, schaal: 1.0, aanval: 'vast', schade: 0, punten: 500, model: 'poort', grond: true, vast: true, balk: 5.2 },
    sloper:    { naam: 'Wrecker',         kleur: '#facc15', levens: 3, snelheid: 3.2, schaal: 0.9, aanval: 'toren', herlaad: 1.2, schade: 6, punten: 150 }
});
Object.assign(BAAS_MODELLEN, {
    generator(deel, kleurMat, metaal, donker, gloei) {
        deel(new THREE.CylinderGeometry(0.9, 1.1, 0.6, 12), donker, 0, 0.3, 0);
        deel(new THREE.CylinderGeometry(0.55, 0.7, 1.6, 12), metaal, 0, 1.4, 0);
        const kern = deel(new THREE.SphereGeometry(0.45, 16, 12), neon('#f97316'), 0, 2.35, 0);
        const ring = deel(new THREE.TorusGeometry(0.7, 0.07, 8, 24), gloei, 0, 2.35, 0);
        return { update(t) { ring.rotation.x = t * 2; ring.rotation.y = t * 1.3; kern.scale.setScalar(1 + Math.sin(t * 6) * 0.1); } };
    },
    pylon(deel, kleurMat, metaal, donker, gloei) {
        deel(new THREE.CylinderGeometry(0.5, 0.6, 0.3, 8), donker, 0, 0.15, 0);
        const kristal = deel(new THREE.OctahedronGeometry(0.55), neon('#22d3ee'), 0, 2.2, 0); kristal.scale.y = 2;
        deel(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 8), metaal, 0, 1.0, 0);
        return { update(t) { kristal.rotation.y = t * 2; kristal.position.y = 2.2 + Math.sin(t * 3) * 0.15; } };
    },
    poort(deel, kleurMat, metaal, donker) {
        const hout = new THREE.MeshStandardMaterial({ color: '#7c4a1e', roughness: 0.8 });
        deel(new THREE.BoxGeometry(5, 4.4, 0.6), hout, 0, 2.2, 0);
        [-1.6, -0.55, 0.55, 1.6].forEach(x => deel(new THREE.BoxGeometry(0.18, 4.5, 0.75), metaal, x, 2.2, 0));   // ijzeren balken
        [1.1, 3.3].forEach(y => deel(new THREE.BoxGeometry(5.1, 0.25, 0.75), metaal, 0, y, 0));
        return { update() {} };
    }
});

// ---------------------------------------------------------------------
// 🎯 de missie zelf
// ---------------------------------------------------------------------
let missie = null;   // { stap, data } van het hoofdstuk dat je nu speelt
const STAP = () => missie && H().stappen[missie.stap];
const GENERATOR_PLEKKEN = [[-10, -10], [10, -10], [-10, 6], [10, 6]];
const KERN_PLEKKEN = [[-9, 5, -9], [9, 6.5, -6], [0, 7, 0], [-8, 4.5, 9], [10, 5.5, 9]];
const PYLON_PLEKKEN = [[-8, -6], [8, -6], [0, 9]];

function startMissie() {
    missie = { stap: -1, spawnTimer: 2, objecten: [] };
    volgendeStap();
}
function volgendeStap() {
    missie.objecten.forEach(o => scene.remove(o)); missie.objecten = [];
    missie.stap++;
    golf = missie.stap + 1; updateInfo();   // (bovenin: stap 1/3 enz.)
    const st = STAP();
    if (!st) { missie.klaar = true; winnen(); return; }
    missie.teller = 0;
    missie.reactie = {};   // welke radio-reacties al geweest zijn (zodat ze niet steeds herhalen)
    if (st.type === 'doelen') [[-4, -4], [0, -7], [4, -4]].forEach(([x, z]) => { const d = spawnRobot('dummy', x, z); d.userData.missie = true; });
    if (st.type === 'generatoren') GENERATOR_PLEKKEN.slice(0, st.aantal).forEach(([x, z]) => { const g = spawnRobot('generator', x, z); g.userData.missie = true; });
    if (st.type === 'poort') { const p = spawnRobot('poort', 0, -half + 2); p.userData.missie = true; }
    if (st.type === 'baas') { const b = spawnRobot(st.baas, 0, -10); b.userData.missie = true; missie.baas = b; if (st.schild) maakPylonen(); }
    if (st.type === 'toren') {
        missie.torenHP = st.hp; missie.tijd = st.tijd;
        const toren = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.7, roughness: 0.3 });
        const voet = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 1, 10), mat); voet.position.y = 0.5;
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 5, 8), mat); mast.position.y = 3.5;
        const schotel = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e2e8f0', side: THREE.DoubleSide }));
        schotel.position.y = 5.6; schotel.rotation.x = Math.PI;
        missie.torenLamp = neon('#fb923c');
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), missie.torenLamp); lamp.position.y = 6.2;
        toren.add(voet, mast, schotel, lamp);
        scene.add(toren);
        missie.objecten.push(toren);
    }
    // 🎬 cutscene: de camera laat de nieuwe opdracht zien, terwijl de personages praten
    const regels = (H().tijdens && H().tijdens[missie.stap]) || [['bob', `Objective: ${st.tekst}!`]];
    setTimeout(() => startCutscene(regels, cutsceneFocus(st), () => toonBanner(`🎯 OBJECTIVE ${missie.stap + 1}/${H().stappen.length}`, st.tekst.toUpperCase())), 50);
    if (st.type === 'kernen') {
        missie.kernen = KERN_PLEKKEN.slice(0, st.aantal).map(([x, y, z]) => {
            const kern = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), neon('#a78bfa'));
            kern.position.set(x, y, z);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 6, 24), neon('#e9d5ff')); kern.add(ring);
            scene.add(kern); missie.objecten.push(kern);
            return kern;
        });
    }
}
function maakPylonen() {
    missie.pylonen = PYLON_PLEKKEN.map(([x, z]) => { const p = spawnRobot('pylon', x, z); p.userData.missie = true; return p; });
    toonPopup('🛡️ EVIL BOB IS SHIELDED! Destroy the 3 pylons!', '#22d3ee');
}
const schildAan = () => !!(missie && missie.pylonen && missie.pylonen.some(p => vijanden.includes(p)));

/** wordt elke frame aangeroepen (tijdens Story Mode) */
function updateMissie(dt) {
    if (modus !== 'story' || !missie || missie.klaar || !gestart || dood || gewonnen) { tekenMissie(); return; }
    const st = STAP();
    if (!st) return;
    // 1. robots blijven komen (behalve bij de rustige stappen)
    if (st.vijanden !== false) {
        missie.spawnTimer -= dt;
        const gewone = vijanden.filter(v => !v.userData.missie).length;
        if (missie.spawnTimer <= 0 && gewone < H().max + missie.stap) {
            missie.spawnTimer = st.type === 'baas' ? 5 : 2.5;
            const [px, pz] = verPortaal();
            spawnRobot(H().soorten[Math.floor(Math.random() * H().soorten.length)], px + (Math.random() - 0.5) * 2, pz + (Math.random() - 0.5) * 2);
        }
    }
    // 2. is de opdracht klaar?
    if (cutsceneBezig()) return;   // 🎬 tijdens een cutscene staat alles even stil
    if (st.type === 'doelen' || st.type === 'generatoren' || st.type === 'poort') {
        const over = vijanden.filter(v => v.userData.missie).length;
        const was = missie.teller;
        missie.teller = (st.aantal || 1) - over;
        if (st.type === 'generatoren' && missie.teller > was && over > 0) radioZegt('bob', `Generator down! ${over} to go! 💥`);
        if (st.type === 'doelen' && missie.teller > was && over > 0) radioZegt('bob', ['Bullseye! 🎯', 'Nice shot!', 'You\'re good at this!'][missie.teller % 3]);
        if (over === 0) volgendeStap();
    } else if (st.type === 'kills') {
        if (missie.teller === Math.floor(st.aantal / 2) && !missie.reactie.helft) { missie.reactie.helft = true; radioZegt('bob', `Halfway! ${st.aantal - missie.teller} more! 🔥`); }
        if (missie.teller >= st.aantal) volgendeStap();
    } else if (st.type === 'baas') {
        if (missie.baas && !vijanden.includes(missie.baas)) volgendeStap();
        else if (st.schild && missie.pylonen && !schildAan()) {   // schild uit: 15 seconden kun je hem raken, dan komen de zuilen terug
            if (!missie.schildWasUit) { missie.schildWasUit = true; radioZegt('nova', 'His shield is DOWN! Hit him NOW! 💥'); }
            missie.schildTimer = (missie.schildTimer ?? 15) - dt;
            if (missie.schildTimer <= 0) { missie.schildTimer = 15; missie.schildWasUit = false; maakPylonen(); radioZegt('evil', 'Ha! My shield is back! You\'ll never beat me!'); }
        }
        if (missie.baas && missie.baas.userData.levens < missie.baas.userData.maxLevens / 2 && !missie.reactie.half) {
            missie.reactie.half = true;
            radioZegt(st.baas === 'evilbob' ? 'evil' : 'bob', st.baas === 'evilbob' ? 'Grrr! How are you THIS strong?!' : 'It\'s at half health! Keep going! 💪');
        }
    } else if (st.type === 'toren') {
        missie.tijd -= dt;
        missie.torenLamp.color.set(Math.sin(performance.now() / 150) > 0 ? '#fb923c' : '#fde047');
        if (missie.torenHP < 50 && !missie.reactie.toren) { missie.reactie.toren = true; radioZegt('nova', 'The tower is taking damage! Stop the YELLOW robots!'); }
        if (missie.tijd < 30 && !missie.reactie.dertig) { missie.reactie.dertig = true; radioZegt('nova', '30 seconds left! Hold on! ⏱️'); }
        if (missie.torenHP <= 0) { missie.klaar = true; toonBanner('📡 THE TOWER WAS DESTROYED', 'TRY AGAIN!', true); gameOver(); return; }
        if (missie.tijd <= 0) volgendeStap();
    } else if (st.type === 'kernen') {
        missie.kernen.forEach(k => {
            if (!k.visible) return;
            k.rotation.y += dt * 2;
            if (k.position.distanceTo(camera.position) < 1.8) {   // gepakt!
                k.visible = false; missie.teller++;
                vonken(k.position.clone(), '#c4b5fd', 20, 6); geluid('powerup');
                toonPopup(`⚡ ENERGY CORE ${missie.teller}/${st.aantal}`, '#c4b5fd');
                if (missie.teller < st.aantal) radioZegt('bob', ['Got one! ⚡', 'Nice jump!', 'Almost there!', 'One more!'][Math.min(3, missie.teller - 1)]);
            }
        });
        if (missie.teller >= st.aantal) volgendeStap();
    }
    tekenMissie();
}
function tekenMissie() {
    const el = document.getElementById('missieVak');
    const st = STAP();
    el.classList.toggle('verborgen', modus !== 'story' || !gestart || !st || !spelBezig);
    if (!st) return;
    let voortgang = '';
    if (st.aantal) voortgang = ` ${Math.min(missie.teller, st.aantal)}/${st.aantal}`;
    if (st.type === 'toren') voortgang = ` • ⏱️ ${Math.max(0, Math.ceil(missie.tijd))}s • 📡 ${Math.max(0, Math.round(missie.torenHP))}%`;
    if (st.type === 'baas' && st.schild) voortgang = schildAan() ? ' • 🛡️ SHIELD ON' : ' • 💥 SHIELD DOWN, HIT HIM!';
    el.textContent = `📖 ${missie.stap + 1}/${H().stappen.length} • 🎯 ${st.tekst}${voortgang}`;
}
/** hooks vanuit het spel */
function missieKill(robot) { if (modus === 'story' && missie && !robot.userData.missie) missie.teller = (missie.teller || 0) + 1; }
function missieSpringpad() { const st = STAP(); if (modus === 'story' && st && st.type === 'springpad') volgendeStap(); }
function missieTorenRaak(schade) { if (missie) missie.torenHP -= schade; }
// 💬 het gespreksvenster: klik (of spatie) = volgende zin
let gesprek = null;
function toonGesprek(regels, klaar) {
    gesprek = { regels, i: 0, klaar };
    document.getElementById('gesprekVak').classList.remove('verborgen');
    tekenGesprek();
}
function tekenGesprek() {
    const [wie, tekst] = gesprek.regels[gesprek.i], p = PRATERS[wie];
    document.getElementById('gesprekVak').innerHTML = `<div class="gesprekIcoon" style="border-color:${p.kleur}">${p.icoon}</div>
        <div class="gesprekTekst"><b style="color:${p.kleur}">${p.naam}</b><div>${tekst}</div><span>${gesprek.i < gesprek.regels.length - 1 ? 'CLICK / SPACE ▶' : 'CLICK / SPACE TO CONTINUE ▶'}</span></div>`;
    geluid('raak');
}
function volgendeZin() {
    if (!gesprek) return;
    if (gesprek.cutscene) { volgendeCutsceneZin(); return; }   // 🎬
    gesprek.i++;
    if (gesprek.i < gesprek.regels.length) { tekenGesprek(); return; }
    document.getElementById('gesprekVak').classList.add('verborgen');
    const klaar = gesprek.klaar;
    gesprek = null;
    if (klaar) klaar();
}
document.getElementById('gesprekVak').addEventListener('click', e => { e.stopPropagation(); volgendeZin(); });
addEventListener('keydown', e => { if (gesprek && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); volgendeZin(); } });

/** een hoofdstuk beginnen: eerst het gesprek, dan spelen */
function startHoofdstuk(nr) {
    if (gestart || nr > verhaalVrij) return;
    verhaalNr = nr;
    modus = 'story';
    zetArena(H().arena);
    toonGesprek(H().voor, () => {
        vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;   // de robots van het startscherm weg
        levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
        spawnRij = []; golfPauze = 0; golf = 0; missie = null;
        startSpelen();
        setTimeout(() => toonBanner(`📖 CHAPTER ${nr + 1}`, H().titel), 600);
        setTimeout(startMissie, 3500);   // na 3,5 seconden begint de eerste opdracht
    });
}
/** hoofdstuk gehaald! */
function verhaalGewonnen() {
    const eersteKeer = verhaalNr >= verhaalVrij;
    if (eersteKeer) {
        verhaalVrij = verhaalNr + 1;
        try { localStorage.setItem('robotarena_verhaal', String(verhaalVrij)); } catch (e) { /* */ }
        const bolts = 150 * (verhaalNr + 1);
        if (typeof verdien === 'function') verdien(bolts, 150);
        setTimeout(() => toonPopup(`📖 CHAPTER ${verhaalNr + 1} COMPLETE! +${bolts} ⚙️`, '#fde047'), 1200);
        if (verhaalVrij >= HOOFDSTUKKEN.length && typeof ontgrendelVerhaalSkin === 'function') ontgrendelVerhaalSkin();
    }
    setTimeout(() => toonGesprek(H().na, null), 1000);
}
function verhaalOverwinningTekst() {
    return verhaalNr + 1 >= HOOFDSTUKKEN.length ? '📖 YOU FINISHED STORY MODE! You saved the Robot World! 💚' : `📖 Chapter ${verhaalNr + 1} complete! Chapter ${verhaalNr + 2} is unlocked.`;
}

function tekenVerhaal() {
    // 📖 het verhaal van dit seizoen (Chapter 1 • Season ...): het gaat verder waar Story Mode ophoudt
    let blok = document.getElementById('seizoenVerhaal');
    if (!blok) { blok = document.createElement('div'); blok.id = 'seizoenVerhaal'; const t = document.getElementById('verhaalTeller'); t.parentNode.insertBefore(blok, t); }
    blok.innerHTML = typeof liveSeasonHtml === 'function' ? liveSeasonHtml() : '';
    document.getElementById('verhaalKaartjes').innerHTML = HOOFDSTUKKEN.map((h, i) => {
        const gehaald = i < verhaalVrij, open = i <= verhaalVrij, a = ARENAS[h.arena];
        return `<div class="kaartje hoofdstuk ${gehaald ? 'gehaald' : open ? '' : 'opslot'}" data-hoofdstuk="${i}">
            <div class="ico">${open ? a.icoon : '🔒'}</div>
            <div><b>CHAPTER ${i + 1} • ${h.titel}</b><span>${a.naam} • ${h.golven} waves${h.baas ? ` • boss: ${ROBOT_SOORTEN[h.baas].naam}` : ''}<br>${gehaald ? '✅ Done (play again)' : open ? `▶ PLAY • reward ${150 * (i + 1)} ⚙️` : '🔒 Beat the chapter before'}</span></div></div>`;
    }).join('');
    document.querySelectorAll('[data-hoofdstuk]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); startHoofdstuk(Number(k.dataset.hoofdstuk)); }));
    document.getElementById('verhaalTeller').textContent = `${verhaalVrij} / ${HOOFDSTUKKEN.length} CHAPTERS DONE`;
}
document.querySelectorAll('[data-tab="story"]').forEach(k => k.addEventListener('click', tekenVerhaal));

// =====================================================================
// 🦾 NOVA'S MECH: vanaf hoofdstuk 5 loopt Nova in haar mech naast je en vecht mee (net als Bob)
// =====================================================================
const NOVA_VANAF = 4;          // hoofdstuk-nummer (0 = hoofdstuk 1), dus 4 = hoofdstuk 5
const NOVA_VUUR = 0.55;        // seconden tussen twee schoten
const NOVA_SCHADE = 0.7;       // schade per schot
const NOVA_RAKET = 7;          // elke zoveel seconden een raket
const NOVA_BEREIK = 20;
const novaMech = new THREE.Group();
const novaBenen = [];
(() => {
    const grijs = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.7, roughness: 0.35 });
    const donker = new THREE.MeshStandardMaterial({ color: '#1f2937', metalness: 0.7, roughness: 0.4 });
    const oranje = new THREE.MeshStandardMaterial({ color: '#f97316', metalness: 0.4, roughness: 0.4 });
    const deel = (geo, mat, x, y, z, ouder = novaMech) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; ouder.add(m); return m; };
    [-1, 1].forEach(k => {   // benen (ze draaien om de heup, zo kan de mech lopen)
        const heup = new THREE.Group(); heup.position.set(k * 0.45, 1.3, 0); novaMech.add(heup);
        deel(new THREE.BoxGeometry(0.3, 1.1, 0.35), grijs, 0, -0.55, 0, heup);
        deel(new THREE.BoxGeometry(0.45, 0.18, 0.7), oranje, 0, -1.2, 0.1, heup);   // voet
        novaBenen.push({ heup, kant: k });
    });
    deel(new THREE.BoxGeometry(1.4, 0.9, 1.0), grijs, 0, 1.75, 0);                  // lijf
    deel(new THREE.BoxGeometry(1.42, 0.14, 1.02), oranje, 0, 1.55, 0);              // oranje streep
    const cockpit = deel(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.55, metalness: 0.2, roughness: 0.05 }), 0, 2.3, 0.25);
    cockpit.scale.set(1, 0.8, 1);
    deel(new THREE.SphereGeometry(0.17, 12, 10), oranje, 0, 2.3, 0.25);             // Nova's helm in de cockpit
    const kanon = deel(new THREE.CylinderGeometry(0.11, 0.14, 1.1, 10), donker, 0.9, 1.8, 0.45); kanon.rotation.x = Math.PI / 2;   // kanon-arm (rechts)
    deel(new THREE.BoxGeometry(0.45, 0.45, 0.6), donker, -0.95, 2.0, 0.05);         // raketten (links)
    [-0.1, 0.1].forEach(y => deel(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 8), oranje, -0.95, 2.0 + y, 0.36).rotation.x = Math.PI / 2);
    novaMech.scale.setScalar(0.9);
    novaMech.visible = false;
    scene.add(novaMech);
})();
let novaHerlaad = 1, novaRaket = 4, novaStap = 0;
const novaMag = () => modus === 'story' && verhaalNr >= NOVA_VANAF && gestart && !versus && !(typeof isNova === 'function' && isNova());   // (ben JIJ Nova? dan geen tweede Nova)
function updateNovaMech(dt, tijd) {
    novaMech.visible = novaMag();
    if (!novaMech.visible) return;
    // 1. naast je lopen (links-achter)
    const links = new THREE.Vector3(-Math.cos(draaiing), 0, Math.sin(draaiing)), achter = new THREE.Vector3(Math.sin(draaiing), 0, Math.cos(draaiing));
    const doel = camera.position.clone().addScaledVector(links, 4.5).addScaledVector(achter, 0.5);   // naast je, niet bovenop je
    doel.x = Math.max(-half + 1.5, Math.min(half - 1.5, doel.x)); doel.z = Math.max(-half + 1.5, Math.min(half - 1.5, doel.z));
    const dx = doel.x - novaMech.position.x, dz = doel.z - novaMech.position.z, afstand = Math.hypot(dx, dz);
    const loopt = afstand > 0.6;
    if (loopt) { const stap = Math.min(afstand, 7 * dt); novaMech.position.x += dx / afstand * stap; novaMech.position.z += dz / afstand * stap; novaStap += dt * 9; }
    novaMech.position.y = 0;
    novaBenen.forEach(b => { b.heup.rotation.x = loopt ? Math.sin(novaStap + (b.kant > 0 ? Math.PI : 0)) * 0.5 : 0; });   // benen om de beurt
    // 2. de dichtstbijzijnde robot zoeken
    let doelwit = null, dichtst = NOVA_BEREIK;
    vijanden.forEach(v => { const d = v.position.distanceTo(novaMech.position); if (d < dichtst) { dichtst = d; doelwit = v; } });
    if (doelwit) novaMech.lookAt(doelwit.position.x, 0, doelwit.position.z);
    else if (loopt) novaMech.lookAt(doel.x, 0, doel.z);
    if (!spelBezig || dood || gewonnen) return;
    // 3. schieten en raketten
    novaHerlaad -= dt; novaRaket -= dt;
    if (doelwit && novaHerlaad <= 0) {
        novaHerlaad = NOVA_VUUR;
        const van = novaMech.localToWorld(new THREE.Vector3(0.9, 1.8, 1.0));
        const naar = doelwit.position.clone().add(new THREE.Vector3(0, 1.1 * doelwit.userData.soort.schaal, 0));
        laserStraal(van, naar, '#fb923c', 0.035, 0.1);
        vonken(naar, '#fdba74', 5, 3);
        raakRobot(doelwit, NOVA_SCHADE);
    }
    if (doelwit && novaRaket <= 0) {
        novaRaket = NOVA_RAKET;
        const van = novaMech.localToWorld(new THREE.Vector3(-0.95, 2.0, 0.4)), plek = doelwit.position.clone().add(new THREE.Vector3(0, 1, 0));
        laserStraal(van, plek, '#f97316', 0.07, 0.35);
        geluid('raket');
        setTimeout(() => ontploffing(plek, 3.5, 2), 300);
        if (Math.random() < 0.4) toonPopup(`🧑‍✈️ NOVA: "${['Rocket away! 🚀', 'Mech power! 🦾', 'Got your back!', 'Boom! Next!'][Math.floor(Math.random() * 4)]}"`, '#fb923c');
    }
}

setInterval(() => { if (typeof missie !== 'undefined') tekenMissie(); }, 500);

// ---------------------------------------------------------------------
// 📻 RADIO: tekstwolkjes tijdens het spelen (Bob, Nova of Evil Bob)
// ---------------------------------------------------------------------
let radioTimer = null;
function radioZegt(wie, tekst) {
    const p = PRATERS[wie], vak = document.getElementById('radioVak');
    vak.innerHTML = `<div class="ri" style="border-color:${p.kleur}">${p.icoon}</div><div><b style="color:${p.kleur}">${p.naam}</b><span>${tekst}</span></div>`;
    vak.classList.remove('verborgen');
    vak.style.animation = 'none'; void vak.offsetWidth; vak.style.animation = '';   // het in-schuif-effect opnieuw
    clearTimeout(radioTimer);
    radioTimer = setTimeout(() => vak.classList.add('verborgen'), 3800);
}

// ---------------------------------------------------------------------
// 🎬 CUTSCENES: filmbalken, de camera vliegt rond iets, en de personages praten (het gaat vanzelf verder)
// ---------------------------------------------------------------------
let cutscene = null;
const cutsceneBezig = () => !!cutscene;
function cutsceneFocus(st) {
    if (st.type === 'baas' && missie.baas) return { doel: missie.baas, afstand: 13, hoogte: 5 };
    if (st.type === 'poort') return { plek: new THREE.Vector3(0, 2, -half + 2), afstand: 10, hoogte: 3 };
    if (st.type === 'toren') return { plek: new THREE.Vector3(0, 3, 0), afstand: 9, hoogte: 4 };
    if (st.type === 'kernen') return { plek: new THREE.Vector3(0, 5, 0), afstand: 14, hoogte: 4 };
    if (st.type === 'springpad') return { plek: new THREE.Vector3(SPRINGPAD_PLEKKEN[0][0], 0.5, SPRINGPAD_PLEKKEN[0][1]), afstand: 6, hoogte: 3 };
    if (st.type === 'doelen') return { plek: new THREE.Vector3(0, 1, -5), afstand: 8, hoogte: 3 };
    return { plek: new THREE.Vector3(0, 1, -2), afstand: 15, hoogte: 7 };   // generatoren, kills: de hele arena
}
function startCutscene(regels, focus, klaar) {
    if (cutscene || modus !== 'story' || gewonnen || dood || !missie || missie.klaar) return;   // geen cutscene als het hoofdstuk al voorbij is
    cutscene = { t: 0, focus, klaar, oud: { pos: camera.position.clone(), draaiing, kanteling }, regels, i: -1, zinTijd: 0 };
    document.body.classList.add('cutscene');
    armen.forEach(a => { a.arm.visible = false; });
    volgendeCutsceneZin();
}
function volgendeCutsceneZin() {
    if (!cutscene) return;
    cutscene.i++;
    cutscene.zinTijd = 0;
    if (cutscene.i >= cutscene.regels.length) { stopCutscene(); return; }
    gesprek = { regels: cutscene.regels, i: cutscene.i, klaar: null, cutscene: true };
    document.getElementById('gesprekVak').classList.remove('verborgen');
    tekenGesprek();
}
function stopCutscene() {
    const c = cutscene;
    if (!c) return;
    cutscene = null;
    gesprek = null;
    document.getElementById('gesprekVak').classList.add('verborgen');
    document.body.classList.remove('cutscene');
    armen.forEach(a => { a.arm.visible = true; });
    camera.position.copy(c.oud.pos); draaiing = c.oud.draaiing; kanteling = c.oud.kanteling;   // terug naar waar je stond
    if (c.klaar) c.klaar();
}
/** elke frame: de camera rond het onderwerp laten vliegen. Geeft true terug = de cutscene bestuurt de camera. */
function updateCutscene(dt) {
    if (!cutscene) return false;
    cutscene.t += dt; cutscene.zinTijd += dt;
    if (cutscene.zinTijd > 2.8) volgendeCutsceneZin();   // elke 2,8 seconden de volgende zin (klikken = sneller)
    if (!cutscene) return false;
    const f = cutscene.focus, p = f.doel ? f.doel.position.clone().add(new THREE.Vector3(0, 1.5, 0)) : f.plek;
    const hoek = cutscene.t * 0.45 + 0.6;
    camera.position.set(p.x + Math.sin(hoek) * f.afstand, p.y + f.hoogte, p.z + Math.cos(hoek) * f.afstand);
    camera.lookAt(p);
    return true;
}
