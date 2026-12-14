'use strict';
// =====================================================================
// 🎲 SPELMODI: ⚽ Robo Soccer • 🔫 Gun Game • 💀 One Shot • ⛈️ Storm Survival • 🧩 Puzzle Levels
// Elke modus zet `modus` op zijn eigen naam. De hoofdcode (index.html) vraagt op een paar plekken
// "heeft de modus hier iets over te zeggen?" (modiSchade, modiKill, modiWapenSlot, updateModi...).
// =====================================================================

// ⚙️ instellingen: verander deze getallen om de modi makkelijker of moeilijker te maken!
const VOETBAL_GOALS = 3;           // ⚽ wie het eerst zoveel goals heeft, wint
const VOETBAL_BOT_SNELHEID = 3.4;  // ⚽ hoe snel de robots naar de bal lopen
const VOETBAL_DOEL_BREED = 3.5;    // ⚽ halve breedte van een doel (meter)
const GUNGAME_WAPENS = ['kanon', 'shotgun', 'minigun', 'vlam', 'sniper', 'raketwerper', 'rail', 'boem', 'grav', 'zwaard'];   // 🔫 de volgorde
const STORM_TIJD = 90;             // ⛈️ zoveel seconden moet je overleven
const STORM_EIND_STRAAL = 3.5;     // ⛈️ zo klein wordt de storm op het eind
const STORM_MAX_ROBOTS = 7;        // ⛈️ zoveel robots tegelijk jagen op je
const STORM_SCHADE = 2.5;          // ⛈️ schade per halve seconde buiten de storm (= 5 per seconde)
const AANVAL_SPECIALS = ['raket', 'schok', 'laser', 'granaat', 'ijs', 'bliksem', 'orbitaal', 'gat'];   // ⛈️ die mogen niet in de storm

const MODI = [
    { id: 'voetbal', icoon: '⚽', naam: 'ROBO SOCCER', uitleg: `Push or shoot the big ball into the robots' goal. First to ${VOETBAL_GOALS} goals wins!` },
    { id: 'gungame', icoon: '🔫', naam: 'GUN GAME', uitleg: `Every kill gives you the next weapon. Get a kill with all ${GUNGAME_WAPENS.length} to win!` },
    { id: 'oneshot', icoon: '💀', naam: 'ONE SHOT', uitleg: 'Everything breaks in one hit... including YOU! 5 waves.' },
    { id: 'storm', icoon: '⛈️', naam: 'STORM SURVIVAL', uitleg: `No weapons! Dodge the robots and stay in the shrinking storm for ${STORM_TIJD} seconds.` },
    { id: 'puzzel', icoon: '🧩', naam: 'PUZZLE LEVELS', uitleg: 'Buttons, doors, keys and targets. Find the way to the exit in 3 levels!' }
];
const modusVanMij = () => MODI.some(m => m.id === modus);
/** in deze modi zijn er geen waves (dan mag de hoofdcode niet "wave klaar" doen) */
function modusZonderGolven() { return modus === 'voetbal' || modus === 'storm' || modus === 'puzzel'; }

let mv = null;   // de toestand van de modus die nu bezig is (score, timer, puzzelstukken...)

// ---------------------------------------------------------------------
// 🏠 het menu: een kaartje per modus
// ---------------------------------------------------------------------
function tekenModi() {
    document.getElementById('modiKaartjes').innerHTML = MODI.map(m =>
        `<div class="kaartje hoofdstuk" data-modus="${m.id}"><div class="ico">${m.icoon}</div><div><b>${m.naam}</b><span>${m.uitleg}<br>▶ PLAY</span></div></div>`).join('');
    document.querySelectorAll('[data-modus]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); startModus(k.dataset.modus); }));
}
document.querySelectorAll('[data-tab="modes"]').forEach(k => k.addEventListener('click', tekenModi));

/** een modus starten: de robots van het startscherm weg, Bob even uit, en dan spelen */
function startModus(id) {
    if (gestart) return;
    modus = id;
    vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
    levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
    spawnRij = []; golfPauze = 0; golfTotaal = 0; golf = 0;
    bobAan = false; bob.visible = false;   // deze modi speel je alleen (pas na LEAVE is Bob er weer)
    valstrikken.forEach(v => { if (v.groep && v.groep.parent) v.groep.parent.remove(v.groep); }); valstrikken.length = 0;   // geen lava of stroom
    mv = { tijd: 0 };
    startSpelen();
}

/** wordt aan het eind van begin() aangeroepen: nu staat de camera op zijn startplek */
function modiBegin() {
    if (!modusVanMij()) return;
    const m = MODI.find(x => x.id === modus);
    setTimeout(() => toonBanner(`${m.icoon} ${m.naam}`, m.uitleg.toUpperCase().slice(0, 70)), 700);
    if (modus === 'voetbal') beginVoetbal();
    if (modus === 'gungame') { mv.stap = 0; mv.wissel = true; kiesWapen(GUNGAME_WAPENS[0]); mv.wissel = false; startGolf(1); }
    if (modus === 'oneshot') { leven = 1; toonLeven(); startGolf(1); }
    if (modus === 'storm') beginStorm();
    if (modus === 'puzzel') { mv.level = 0; bouwPuzzel(0); }
}

/** elke frame (vanuit de game loop) */
function updateModi(dt) {
    if (!modusVanMij() || !mv || !gestart || gewonnen || dood) return;
    mv.tijd += dt;
    if (modus === 'voetbal') updateVoetbal(dt);
    if (modus === 'storm') updateStorm(dt);
    if (modus === 'puzzel') updatePuzzel(dt);
}

/** een robot wordt geraakt: hoeveel schade doet het in deze modus? (0 = geen) */
function modiSchade(robot, schade) {
    if (modus === 'voetbal') return 0;   // ⚽ voetballers kun je niet kapotschieten
    if (modus === 'puzzel') { if (robot.userData.puzzelDoel) raakDoelwit(robot); return 0; }   // 🎯 schietschijven
    if (modus === 'oneshot') return robot.userData.soort.eindbaas ? robot.userData.maxLevens / 6 : 9999;   // 💀 (een baas in 6 schoten)
    return schade;
}

/** 🔫 gun game: na elke kill het volgende wapen */
function modiKill(robot) {
    if (modus !== 'gungame' || !mv || gewonnen) return;
    mv.stap++;
    if (mv.stap >= GUNGAME_WAPENS.length) { setTimeout(winnen, 300); return; }
    mv.wissel = true; kiesWapen(GUNGAME_WAPENS[mv.stap]); mv.wissel = false;
    toonPopup(`🔫 ${mv.stap + 1}/${GUNGAME_WAPENS.length}: ${WAPENS[GUNGAME_WAPENS[mv.stap]].icoon} ${WAPENS[GUNGAME_WAPENS[mv.stap]].naam}`, '#fde047');
}

/** mag je dit wapen kiezen? (true = nee, het zit op slot) */
function modiWapenSlot(id) {
    if (modus === 'gungame' && mv && !mv.wissel) { toonPopup('🔫 GUN GAME: get a kill for the next weapon!', '#fde047'); return true; }
    if (typeof versus !== 'undefined' && versus && typeof partyVariant !== 'undefined' && partyVariant === 'gungame' && typeof gunStap !== 'undefined' && id !== GUNGAME_WAPENS[gunStap]) { toonPopup('🔫 GUN GAME: get a kill for the next weapon!', '#fde047'); return true; }   // (ook in Party Gun Game: P1 én P2)
    if (modus === 'storm' && mv && !mv.wissel) { toonPopup('⛈️ NO WEAPONS! Just run!', '#a855f7'); return true; }
    return false;
}

/** de tekst op het GAME OVER-scherm */
function modiVerliesTekst() {
    if (modus === 'voetbal' && mv && mv.goals) return `⚽ The robots won ${mv.goals[1]} - ${mv.goals[0]}... defend your goal better!`;
    if (modus === 'gungame' && mv) return `🔫 You made it to weapon ${mv.stap + 1}/${GUNGAME_WAPENS.length}. So close!`;
    if (modus === 'oneshot') return `💀 One hit... and you were gone. You reached wave ${golf}/5.`;
    if (modus === 'storm' && mv) return `⛈️ You survived ${Math.floor(mv.tijd)} of ${STORM_TIJD} seconds without weapons!`;
    if (modus === 'puzzel' && mv) return `🧩 You got to puzzle level ${mv.level + 1}. Try again!`;
    return '';
}

/** de tekst op het VICTORY-scherm */
function modiWinTekst() {
    if (modus === 'voetbal') return `⚽ You won ${mv.goals[0]} - ${mv.goals[1]}! What a striker!`;
    if (modus === 'gungame') return `🔫 You got a kill with all ${GUNGAME_WAPENS.length} weapons!`;
    if (modus === 'oneshot') return '💀 You survived 5 waves without getting hit once. Legend!';
    if (modus === 'storm') return `⛈️ You survived the storm for ${STORM_TIJD} seconds without weapons!`;
    if (modus === 'puzzel') return '🧩 You solved all 3 puzzle levels!';
    return '';
}

// ---------------------------------------------------------------------
// ⚽ ROBO SOCCER
// Jouw doel is achter je (+z), het doel van de robots is voor je (-z).
// ---------------------------------------------------------------------
function beginVoetbal() {
    kisten.slice().forEach(k => scene.remove(k)); kisten.length = 0;   // een leeg veld
    ballen.forEach(b => scene.remove(b.mesh)); ballen.length = 0;
    // de grote voetbal
    const r = 1.0;
    const bal = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }));
    [0, Math.PI / 2, Math.PI / 4].forEach(dr => { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, 32), neon('#22d3ee')); ring.rotation.y = dr; bal.add(ring); });
    bal.userData.bal = true; bal.castShadow = true; scene.add(bal);
    mv.bal = { mesh: bal, r, v: new THREE.Vector3() };
    ballen.push(mv.bal);
    // de twee doelen: neon palen + lat
    [[-1, '#ef4444'], [1, '#22d3ee']].forEach(([kant, kleur]) => {
        const z = kant * (half - 1.05);
        [-1, 1].forEach(s => { const paal = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.4, 0.3), neon(kleur)); paal.position.set(s * VOETBAL_DOEL_BREED, 1.7, z); decor.add(paal); });
        const lat = new THREE.Mesh(new THREE.BoxGeometry(VOETBAL_DOEL_BREED * 2 + 0.3, 0.3, 0.3), neon(kleur)); lat.position.set(0, 3.4, z); decor.add(lat);
        const net = new THREE.Mesh(new THREE.PlaneGeometry(VOETBAL_DOEL_BREED * 2, 3.4), new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity: 0.15, side: THREE.DoubleSide }));
        net.position.set(0, 1.7, z + kant * 0.1); decor.add(net);
    });
    // de robots: een keeper en twee aanvallers (rood)
    mv.bots = [[0, -(half - 3), 'keeper'], [-4, -5, 'aanval'], [4, -5, 'aanval']].map(([x, z, rol]) => {
        const bot = spawnRobot('dummy', x, z, false);
        bot.userData.materialen[1].color.set('#ef4444');
        bot.userData.voetbal = { rol, startX: x, startZ: z };
        return bot;
    });
    mv.goals = [0, 0];   // [jij, robots]
    mv.pauze = 0;
    zetBalMidden();
    toonVoetbalScore();
}
function zetBalMidden() {
    mv.bal.mesh.position.set(0, 3, 0); mv.bal.v.set(0, 0, 0);
    mv.bots.forEach(b => b.position.set(b.userData.voetbal.startX, 0, b.userData.voetbal.startZ));
}
function toonVoetbalScore() {
    const el = document.getElementById('trainingInfo');   // (het balkje bovenin hergebruiken)
    el.classList.remove('verborgen');
    el.textContent = `⚽ YOU ${mv.goals[0]} - ${mv.goals[1]} ROBOTS • first to ${VOETBAL_GOALS}`;
}
function updateVoetbal(dt) {
    const bp = mv.bal.mesh.position;
    if (mv.pauze > 0) { mv.pauze -= dt; if (mv.pauze <= 0) zetBalMidden(); toonVoetbalScore(); return; }
    // 🤖 de robots: lopen naar een plek achter de bal, en duwen hem dan richting JOUW doel (+z)
    mv.bots.forEach(bot => {
        if (!vijanden.includes(bot)) return;
        const rol = bot.userData.voetbal.rol;
        let doelX, doelZ;
        if (rol === 'keeper') { doelX = Math.max(-VOETBAL_DOEL_BREED, Math.min(VOETBAL_DOEL_BREED, bp.x)); doelZ = -(half - 3); }
        else {
            // de richting van de bal naar JOUW doel (een pijl van 1 meter lang)
            const gx = 0 - bp.x, gz = (half - 1) - bp.z, gd = Math.hypot(gx, gz) || 1;
            const achter = { x: bp.x - gx / gd * 1.9, z: bp.z - gz / gd * 1.9 };   // aan de ANDERE kant van de bal gaan staan...
            const dichtbij = Math.hypot(bot.position.x - achter.x, bot.position.z - achter.z) < 0.9;
            doelX = dichtbij ? bp.x + gx / gd : achter.x; doelZ = dichtbij ? bp.z + gz / gd : achter.z;   // ...en dan erdoorheen lopen = schieten!
        }
        const dx = doelX - bot.position.x, dz = doelZ - bot.position.z, d = Math.hypot(dx, dz);
        if (d > 0.05) {
            const stap = Math.min(d, VOETBAL_BOT_SNELHEID * dt * (rol === 'keeper' ? 0.8 : 1));
            bot.position.x += dx / d * stap; bot.position.z += dz / d * stap;
            bot.rotation.y = Math.atan2(dx, dz);
        }
        bot.position.x = Math.max(-half + 1.5, Math.min(half - 1.5, bot.position.x));
        bot.position.z = Math.max(-half + 1.5, Math.min(half - 1.5, bot.position.z));
    });
    // 🥅 goal? (de bal raakt de achtermuur tussen de palen)
    const lijn = half - 1 - mv.bal.r - 0.05;
    if (Math.abs(bp.x) < VOETBAL_DOEL_BREED && Math.abs(bp.z) >= lijn) {
        const voorJou = bp.z < 0;   // in het doel van de robots
        mv.goals[voorJou ? 0 : 1]++;
        toonBanner(voorJou ? '⚽ GOAAAL!' : '😱 THE ROBOTS SCORE', `YOU ${mv.goals[0]} - ${mv.goals[1]} ROBOTS`, !voorJou);
        vonken(bp.clone(), voorJou ? '#22d3ee' : '#ef4444', 40, 9);
        geluid(voorJou ? 'golf' : 'auw');
        mv.pauze = 2;
        if (mv.goals[0] >= VOETBAL_GOALS) setTimeout(winnen, 1200);
        else if (mv.goals[1] >= VOETBAL_GOALS) setTimeout(gameOver, 1200);
    }
    toonVoetbalScore();
}

// ---------------------------------------------------------------------
// ⛈️ STORM SURVIVAL: geen wapens, een storm die krimpt, robots die jagen
// ---------------------------------------------------------------------
function beginStorm() {
    const muur = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 14, 64, 1, true), new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    muur.position.y = 7; scene.add(muur);
    mv.muur = muur; mv.spawn = 2; mv.tik = 0; mv.begin = half * 1.3;
    AANVAL_SPECIALS.forEach(k => { const knop = document.getElementById('sp-' + k); if (knop) knop.style.display = 'none'; });   // alleen schild, dash en grijphaak
    mv.wissel = true; kiesWapen('zwaard'); mv.wissel = false;   // (je wapen is weg: je houdt je handen vrij)
    document.getElementById('wapenBalk').classList.add('verborgen');
}
function stormStraal() {
    const k = Math.min(1, mv.tijd / (STORM_TIJD * 0.85));   // na 85% van de tijd is hij op zijn kleinst
    return mv.begin + (STORM_EIND_STRAAL - mv.begin) * k;
}
function updateStorm(dt) {
    AANVAL_SPECIALS.forEach(k => { opladen[k] = 99; });
    const straal = stormStraal();
    mv.muur.scale.set(straal, 1, straal);
    // buiten de storm = schade (2x per seconde)
    mv.tik -= dt;
    if (mv.tik <= 0) {
        mv.tik = 0.5;
        if (Math.hypot(camera.position.x, camera.position.z) > straal) { auw(STORM_SCHADE); toonPopup('⛈️ GET BACK IN THE STORM CIRCLE!', '#a855f7'); }
    }
    // robots blijven komen (aan de rand)
    mv.spawn -= dt;
    if (mv.spawn <= 0 && vijanden.length < STORM_MAX_ROBOTS) {
        mv.spawn = Math.max(1.6, 4 - mv.tijd / 30);   // hoe langer je overleeft, hoe sneller ze komen
        const hoek = Math.random() * Math.PI * 2, r = Math.min(half - 2, straal + 2);
        spawnRobot(Math.random() < 0.6 ? 'rusher' : 'schutter', Math.cos(hoek) * r, Math.sin(hoek) * r);
    }
    const over = Math.max(0, Math.ceil(STORM_TIJD - mv.tijd));
    const el = document.getElementById('trainingInfo');
    el.classList.remove('verborgen');
    el.textContent = `⛈️ SURVIVE: ${over}s • NO WEAPONS • V shield • C dash`;
    if (mv.tijd >= STORM_TIJD) { vijanden.slice().forEach(v => ontplof(v)); winnen(); }
}

// ---------------------------------------------------------------------
// 🧩 PUZZLE LEVELS
// Een muur is een rij blokken van 2x2 meter. Een deur is een stukje muur dat open kan.
// Knop = erop gaan staan (of er een bal op duwen). Doelwit = erop schieten. Sleutel = oppakken.
// ---------------------------------------------------------------------
const PUZZELS = [
    {   // level 1: een knop opent de deur
        naam: 'THE BUTTON', tip: 'Stand on the green button to open the door!',
        muren: [{ z: 0, deuren: [0] }],
        knoppen: [{ x: 9, z: 8, deur: 0 }],
        uitgang: [0, -10]
    },
    {   // level 2: een schietschijf + een sleutel
        naam: 'KEY & TARGET', tip: 'Shoot the target, grab the key, open the golden door!',
        muren: [{ z: 2, deuren: [8] }, { z: -6, deuren: [0], goud: true }],
        doelwitten: [{ x: -10, z: 10, deur: 0 }],
        sleutel: [-9, -2],
        uitgang: [0, -11]
    },
    {   // level 3: een knop met een timer + een bal op een knop duwen
        naam: 'RACE & ROLL', tip: 'The yellow button opens the door for 6 seconds. Then push the ball onto the button!',
        muren: [{ z: 2, deuren: [-10] }, { z: -6, deuren: [10] }],
        knoppen: [{ x: 10, z: 10, deur: 0, tijd: 6 }, { x: -6, z: -3, deur: 1, bal: true }],
        bal: [2, -2],
        uitgang: [10, -11]
    }
];
function bouwPuzzel(nr) {
    const P = PUZZELS[nr];
    // het oude level weghalen
    (mv.stukken || []).forEach(o => scene.remove(o));
    kisten.slice().forEach(k => scene.remove(k)); kisten.length = 0;
    ballen.forEach(b => scene.remove(b.mesh)); ballen.length = 0;
    vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
    levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
    mv.stukken = []; mv.deuren = []; mv.knoppen = []; mv.heeftSleutel = false; mv.klaar = false;
    const voeg = o => { scene.add(o); mv.stukken.push(o); return o; };
    const muurMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.4, roughness: 0.6 });
    // muren en deuren
    P.muren.forEach((m, i) => {
        const deur = { blokken: [], open: false, goud: !!m.goud, dicht: 0 };
        const deurMat = new THREE.MeshStandardMaterial({ color: m.goud ? '#facc15' : '#22d3ee', emissive: m.goud ? '#a16207' : '#0e7490', emissiveIntensity: 0.6 });
        for (let x = -(half - 1); x <= half - 1; x += 2) {   // blokjes van 2 meter: -14, -12 ... 12, 14
            const isDeur = m.deuren.includes(x);
            const blok = voeg(new THREE.Mesh(new THREE.BoxGeometry(2, 13, 2), isDeur ? deurMat : muurMat));   // 13 hoog: met je jetpack kom je tot 12,4 meter
            blok.position.set(x, 6.5, m.z); blok.castShadow = true; blok.receiveShadow = true;
            blok.userData = { vast: true, hp: 99999 };
            kisten.push(blok);
            if (isDeur) deur.blokken.push(blok);
        }
        mv.deuren[i] = deur;
    });
    // knoppen (op de grond)
    (P.knoppen || []).forEach(k => {
        const kleur = k.bal ? '#f472b6' : k.tijd ? '#facc15' : '#4ade80';
        const plaat = voeg(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.2, 24), neon(kleur)));
        plaat.position.set(k.x, 0.1, k.z);
        mv.knoppen.push({ ...k, plaat, kleur, aan: false, timer: 0 });
    });
    // schietschijven (een oefenpop die niet kapot kan)
    (P.doelwitten || []).forEach(dw => {
        const pop = spawnRobot('dummy', dw.x, dw.z, false);
        pop.userData.puzzelDoel = dw;
        pop.userData.materialen[1].color.set('#f43f5e');
    });
    // de sleutel
    if (P.sleutel) {
        mv.sleutel = voeg(new THREE.Group());
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.09, 8, 20), neon('#facc15')); mv.sleutel.add(ring);
        const staaf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), neon('#facc15')); staaf.position.y = -0.7; mv.sleutel.add(staaf);
        mv.sleutel.position.set(P.sleutel[0], 1.4, P.sleutel[1]);
    } else mv.sleutel = null;
    // een bal (voor de bal-knop)
    if (P.bal) {
        const bal = new THREE.Mesh(new THREE.SphereGeometry(0.8, 20, 16), new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.4 }));
        bal.userData.bal = true; scene.add(bal); mv.stukken.push(bal);
        bal.position.set(P.bal[0], 0.8, P.bal[1]);
        ballen.push({ mesh: bal, r: 0.8, v: new THREE.Vector3() });
    }
    // de uitgang: een draaiend portaal
    mv.uitgang = voeg(new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.15, 10, 40), neon('#a855f7')));
    mv.uitgang.position.set(P.uitgang[0], 1.6, P.uitgang[1]);
    camera.position.set(0, ooghoogte, 12); draaiing = 0; kanteling = 0;
    toonBanner(`🧩 LEVEL ${nr + 1}: ${P.naam}`, P.tip.toUpperCase());
}
function openDeur(i, open) {
    const deur = mv.deuren[i];
    if (!deur || deur.open === open) return;
    deur.open = open;
    deur.blokken.forEach(b => {
        const idx = kisten.indexOf(b);
        if (open && idx >= 0) kisten.splice(idx, 1);   // niet meer botsen
        if (!open && idx < 0) kisten.push(b);
    });
    geluid(open ? 'powerup' : 'schok');
    toonPopup(open ? '🚪 A DOOR OPENED!' : '🚪 THE DOOR CLOSED!', open ? '#4ade80' : '#f87171');
}
function raakDoelwit(pop) {
    const dw = pop.userData.puzzelDoel;
    if (dw.geraakt) return;
    dw.geraakt = true;
    pop.userData.materialen[1].color.set('#4ade80');
    vonken(pop.position.clone().add(new THREE.Vector3(0, 1.5, 0)), '#4ade80', 20, 6);
    openDeur(dw.deur, true);
}
function updatePuzzel(dt) {
    const p = camera.position, P = PUZZELS[mv.level];
    // deuren schuiven langzaam omhoog / omlaag
    mv.deuren.forEach(d => d.blokken.forEach(b => { const doel = d.open ? 19.5 : 6.5; b.position.y += (doel - b.position.y) * Math.min(1, dt * 4); }));
    // knoppen
    mv.knoppen.forEach(k => {
        const opKnop = k.bal ? ballen.some(b => Math.hypot(b.mesh.position.x - k.x, b.mesh.position.z - k.z) < 1.2)
            : Math.hypot(p.x - k.x, p.z - k.z) < 1.2 && p.y < ooghoogte + 0.5;
        k.plaat.position.y = opKnop ? 0.02 : 0.1;
        if (opKnop && !k.aan) { k.aan = true; openDeur(k.deur, true); if (k.tijd) { k.timer = k.tijd; toonPopup(`⏱️ ${k.tijd} SECONDS... RUN!`, '#facc15'); } }
        if (k.tijd && k.aan && !opKnop) {   // een timer-knop: na een paar seconden gaat de deur weer dicht
            k.timer -= dt;
            if (k.timer <= 0) {
                k.aan = false;
                const deur = mv.deuren[k.deur], rij = P.muren[k.deur].z;
                const achterDeDeur = Math.sign(p.z - rij) !== Math.sign(12 - rij);   // ben je er al doorheen?
                if (!achterDeDeur || deur.blokken.every(b => Math.hypot(p.x - b.position.x, p.z - b.position.z) > 1.6)) openDeur(k.deur, false);
                else k.timer = 0.3;   // je staat nog IN de deur: even wachten
            }
        }
        if (k.bal && !opKnop && k.aan) { k.aan = false; openDeur(k.deur, false); }
    });
    // de sleutel oppakken en de gouden deur openen
    if (mv.sleutel && mv.sleutel.visible) {
        mv.sleutel.rotation.y += dt * 2; mv.sleutel.position.y = 1.4 + Math.sin(mv.tijd * 3) * 0.2;
        if (Math.hypot(p.x - mv.sleutel.position.x, p.z - mv.sleutel.position.z) < 1.3) { mv.sleutel.visible = false; mv.heeftSleutel = true; toonPopup('🔑 YOU GOT THE KEY!', '#facc15'); geluid('powerup'); }
    }
    if (mv.heeftSleutel) mv.deuren.forEach((d, i) => { if (d.goud && !d.open && d.blokken.some(b => Math.hypot(p.x - b.position.x, p.z - b.position.z) < 3.5)) openDeur(i, true); });
    // de uitgang
    mv.uitgang.rotation.y += dt * 1.5;
    const tekst = document.getElementById('trainingInfo');
    tekst.classList.remove('verborgen');
    tekst.textContent = `🧩 LEVEL ${mv.level + 1}/${PUZZELS.length} • ${P.naam}${mv.heeftSleutel ? ' • 🔑' : ''}`;
    if (!mv.klaar && Math.hypot(p.x - mv.uitgang.position.x, p.z - mv.uitgang.position.z) < 1.4) {
        mv.klaar = true;
        vonken(mv.uitgang.position.clone(), '#a855f7', 40, 8); geluid('golf');
        if (mv.level + 1 >= PUZZELS.length) { setTimeout(winnen, 500); return; }
        toonBanner(`🧩 LEVEL ${mv.level + 1} SOLVED!`, 'NEXT LEVEL...');
        setTimeout(() => { mv.level++; mv.tijd = 0; bouwPuzzel(mv.level); }, 1500);
    }
}
