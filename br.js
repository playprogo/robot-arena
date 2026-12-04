'use strict';
// =====================================================================
// 👑 BATTLE ROYALE: jij + 19 bots in één arena. Iedereen vecht tegen iedereen.
// Een storm wordt steeds kleiner: daarbuiten krijg je schade. De laatste robot die overblijft wint!
// (Nu: tegen bots. Later: echte spelers via matchmaking, en de lege plekken worden bots.)
// =====================================================================
const BR_SPELERS = 20;             // jij + 19 bots
const BR_BOT_LEVENS = 8;           // HP van een bot
const BR_BOT_SCHADE = 5;           // schade van een bot-kogel tegen jou
const BR_BOT_VUUR = [0.9, 1.6];    // seconden tussen twee schoten (willekeurig hiertussen)
const BR_BOT_TEGEN_BOT = 2.5;      // schade als een bot een andere bot raakt
const BR_MAP_KEER = 3;              // 🗺️ de Battle Royale-map is 3x zo breed als de gewone arena
const BR_STORM = [                 // de storm: [wachten, krimpen, nieuwe grootte (deel van de map), schade per seconde]
    [25, 25, 0.62, 4], [20, 25, 0.33, 6], [15, 20, 0.12, 9], [999, 1, 0.12, 12]
];
const BR_STRUCTUREN = 16;          // 🏗️ hoeveel bouwsels (muren, torens, huisjes)
const BR_KISTEN = 18;              // 📦 hoeveel loot-kisten
let brWapens = new Set(['kanon']); // 🔫 welke wapens je al gevonden hebt
const BR_NAMEN = ['Zippy', 'Gizmo', 'Bolt', 'Sparky', 'Rusty', 'Turbo', 'Nano', 'Pixel', 'Byte', 'Clank', 'Widget', 'Dynamo', 'Flux', 'Cog', 'Servo', 'Volt', 'Axle', 'Chip', 'Rivet', 'Blip'];

PRESTATIES.brWin = { icoon: '👑', naam: 'Last Robot Standing', uitleg: 'Win a Battle Royale', bolts: 400 };   // 🏆
ROBOT_SOORTEN.brbot = { naam: 'Bot', kleur: '#94a3b8', levens: BR_BOT_LEVENS, snelheid: 3.4, schaal: 0.9, aanval: 'br', herlaad: 1.5, schade: BR_BOT_SCHADE, punten: 200 };

let br = null;   // { storm, fase, kogels, kills, ... } tijdens een Battle Royale
const brKogels = [];

/** 🔎 "matchmaking": eerlijk laten zien wie er meedoet, en dan erin springen */
function brMatchmaking() {
    if (gestart) return;
    const vak = document.getElementById('brVak');
    vak.classList.remove('verborgen');
    let n = 0;
    vak.innerHTML = `<h2>👑 BATTLE ROYALE</h2><div id="brZoek">🔎 MATCHMAKING...</div><div id="brTeller"></div>`;
    const zoek = setInterval(() => {
        n++;
        document.getElementById('brTeller').textContent = n < 6 ? '.'.repeat(n) : '';
        if (n >= 6) {
            clearInterval(zoek);
            vak.innerHTML = `<h2>👑 BATTLE ROYALE</h2>
                <div class="brMatch">👤 1 PLAYER (YOU) + 🤖 ${BR_SPELERS - 1} BOTS</div>
                <div style="color:#94a3b8;max-width:420px">Online matchmaking with real players is coming later. For now you fight ${BR_SPELERS - 1} bots. They fight each other too! Stay inside the storm circle. Last robot standing wins!</div>
                <button class="knop" id="brStart">🪂 DROP IN!</button><button class="terug" id="brTerug">◀ BACK</button>`;
            document.getElementById('brStart').addEventListener('click', e => { e.stopPropagation(); vak.classList.add('verborgen'); startBR(); });
            document.getElementById('brTerug').addEventListener('click', e => { e.stopPropagation(); vak.classList.add('verborgen'); });
        }
    }, 280);
}

function startBR() {
    modus = 'br';
    document.body.classList.add('br');   // (de HUD een beetje anders: geen WAVE/SCORE, de killfeed rechtsboven)
    // de arena leeg, dan 19 bots op willekeurige plekken
    vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
    levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
    spawnRij = []; golfPauze = 0; golfTotaal = 0;
    const namen = BR_NAMEN.slice().sort(() => Math.random() - 0.5);
    maakGroteMap();
    for (let i = 0; i < BR_SPELERS - 1; i++) {
        const hoek = (i / (BR_SPELERS - 1)) * Math.PI * 2, r = 10 + Math.random() * (half - 16);
        const bot = spawnRobot('brbot', Math.cos(hoek) * r, Math.sin(hoek) * r, false);
        bot.userData.brNaam = namen[i];
        bot.userData.materialen[1].color.setHSL(Math.random(), 0.75, 0.5);   // elke bot een eigen kleur
        bot.userData.herlaad = 3 + Math.random() * 2;   // even wachten bij de start
        naamBordje(bot, namen[i]);
    }
    // de storm (een paarse muur van licht)
    const muur = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 14, 64, 1, true), new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    muur.position.y = 7;
    scene.add(muur);
    br = { straal: half * 1.45, vanStraal: half * 1.45, fase: 0, tijd: BR_STORM[0][0], krimpt: false, muur, kills: 0, lootTimer: 6, stormTik: 0 };
    muur.scale.set(br.straal, 1, br.straal);
    camera.position.set((Math.random() - 0.5) * (half - 6), 1.6, (Math.random() - 0.5) * (half - 6));
    bob.visible = false;   // geen Bob in Battle Royale: eerlijk is eerlijk
    startSpelen();
    setTimeout(() => toonBanner('👑 BATTLE ROYALE', `${BR_SPELERS} ROBOTS • LAST ROBOT STANDING WINS`), 600);
}
function naamBordje(bot, naam) {
    const doek = document.createElement('canvas'); doek.width = 256; doek.height = 64;
    const c = doek.getContext('2d'); c.font = 'bold 34px Orbitron, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e2e8f0'; c.fillText(naam, 128, 34);
    const bord = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, depthTest: false }));
    bord.raycast = () => {};
    bord.scale.set(2, 0.5, 1); bord.position.y = 3.5;
    bot.add(bord);
}
const brLevend = () => vijanden.filter(v => v.userData.soort.aanval === 'br');

/** 🧠 het brein van een bot: kies het dichtstbijzijnde doelwit (een andere bot OF jij), ga op afstand staan en schiet */
function brDenkt(robot, dt) {
    const u = robot.userData, s = u.soort;
    u.zoekTimer = (u.zoekTimer || 0) - dt;
    if (u.zoekTimer <= 0 || (u.doelwit && u.doelwit !== 'jij' && !vijanden.includes(u.doelwit))) {
        u.zoekTimer = 1;
        let beste = 24, doelwit = null;
        if (!dood) { const d = Math.hypot(camera.position.x - robot.position.x, camera.position.z - robot.position.z); if (d < beste) { beste = d; doelwit = 'jij'; } }
        brLevend().forEach(b => { if (b === robot) return; const d = b.position.distanceTo(robot.position); if (d < beste) { beste = d; doelwit = b; } });
        u.doelwit = doelwit;
    }
    // buiten de storm? dan eerst naar binnen!
    const vanMidden = Math.hypot(robot.position.x, robot.position.z);
    if (br && vanMidden > br.straal - 1.5) { u.kijkRichting = null; return { x: -robot.position.x / vanMidden, z: -robot.position.z / vanMidden }; }
    if (!u.doelwit) {   // niemand in de buurt: rondlopen
        if (!u.dwaal || Math.hypot(u.dwaal.x - robot.position.x, u.dwaal.z - robot.position.z) < 1) {
            const r = Math.random() * Math.max(2, (br ? br.straal : 12) - 3), a = Math.random() * Math.PI * 2;
            u.dwaal = { x: Math.cos(a) * r, z: Math.sin(a) * r };
        }
        const dx = u.dwaal.x - robot.position.x, dz = u.dwaal.z - robot.position.z, d = Math.hypot(dx, dz) || 1;
        u.kijkRichting = { x: dx / d, z: dz / d };
        return { x: dx / d, z: dz / d };
    }
    const doel = u.doelwit === 'jij' ? camera.position : u.doelwit.position;
    const dx = doel.x - robot.position.x, dz = doel.z - robot.position.z, d = Math.hypot(dx, dz) || 1;
    const naar = { x: dx / d, z: dz / d };
    u.kijkRichting = naar;
    let beweeg;
    if (d > 10) beweeg = naar;
    else if (d < 5) beweeg = { x: -naar.x, z: -naar.z };
    else beweeg = { x: -naar.z * u.kant * 0.8, z: naar.x * u.kant * 0.8 };   // zijwaarts
    if (Math.random() < dt * 0.4) u.kant *= -1;
    if (u.herlaad <= 0 && d < 16 && (u.doelwit !== 'jij' || kanZien(robot))) {
        u.herlaad = BR_BOT_VUUR[0] + Math.random() * (BR_BOT_VUUR[1] - BR_BOT_VUUR[0]);
        brSchiet(robot, doel);
    }
    return beweeg;
}
function brSchiet(robot, doel) {
    const van = robot.position.clone().add(new THREE.Vector3(0, 1.0, 0));
    const naar = new THREE.Vector3(doel.x, doel === camera.position ? doel.y - 0.3 : 1.0, doel.z);
    const richting = naar.sub(van).normalize();
    richting.x += (Math.random() - 0.5) * 0.12; richting.z += (Math.random() - 0.5) * 0.12;   // bots missen soms
    richting.normalize();
    van.addScaledVector(richting, 0.8);
    const bol = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), neon('#' + robot.userData.materialen[1].color.getHexString()));
    bol.position.copy(van);
    scene.add(bol);
    brKogels.push({ mesh: bol, snelheid: richting.multiplyScalar(14), van: robot, tijd: 2.5 });
}
/** een bot raakt een andere bot */
function brRaak(robot, schade, doder) {
    if (!vijanden.includes(robot)) return;
    robot.userData.levens -= schade;
    robot.userData.flits = 0.08;
    if (robot.userData.levens <= 0) { robot.userData.brDoder = doder; ontplof(robot); }
}
/** wordt aangeroepen als er een bot kapotgaat (door jou, een andere bot of de storm) */
function brBotWeg(robot) {
    if (modus !== 'br' || robot.userData.soort.aanval !== 'br') return;
    const doder = robot.userData.brDoder || 'jij';
    const naam = doder === 'jij' ? 'YOU' : doder === 'storm' ? '⛈️ STORM' : doder.userData.brNaam;
    if (doder === 'jij') { br.kills++; toonPopup(`💥 YOU DESTROYED ${robot.userData.brNaam.toUpperCase()}!`, '#fde047'); }
    killRegel(naam, robot.userData.brNaam, doder === 'jij');
    if (Math.random() < 0.5) maakPowerUp(robot.position.clone());   // loot!
    setTimeout(() => { if (modus === 'br' && !dood && !gewonnen && brLevend().length === 0) brEindScherm(true); }, 400);
}
function killRegel(doder, slachtoffer, jij) {
    const feed = document.getElementById('killFeed');
    const regel = document.createElement('div');
    regel.innerHTML = `<span style="color:${jij ? '#fde047' : '#e2e8f0'}">${doder}</span> 💥 <span style="color:#94a3b8">${slachtoffer}</span>`;
    feed.prepend(regel);
    while (feed.children.length > 5) feed.lastChild.remove();
    setTimeout(() => regel.remove(), 6000);
}

/** elke frame: storm, kogels, loot en de HUD */
function updateBR(dt) {
    if (modus !== 'br' || !br) return;
    // ⛈️ de storm
    const fase = BR_STORM[Math.min(br.fase, BR_STORM.length - 1)];
    br.tijd -= dt;
    const fGrootte = fase[2] * half;   // (de grootte is een deel van de map)
    if (!br.krimpt && br.tijd <= 0) { br.krimpt = true; br.tijd = fase[1]; br.vanStraal = br.straal; toonBanner('⛈️ THE STORM IS CLOSING IN!', 'GET INSIDE THE CIRCLE!', true); }
    else if (br.krimpt) {
        br.straal = fGrootte + (br.vanStraal - fGrootte) * Math.max(0, br.tijd / fase[1]);
        if (br.tijd <= 0) { br.krimpt = false; br.fase++; br.tijd = BR_STORM[Math.min(br.fase, BR_STORM.length - 1)][0]; }
    }
    br.muur.scale.set(br.straal, 1, br.straal);
    br.muur.material.opacity = 0.18 + Math.sin(performance.now() / 300) * 0.05;
    br.stormTik -= dt;
    if (br.stormTik <= 0) {
        br.stormTik = 0.5;
        const schade = fase[3] * 0.5;
        if (gestart && !dood && Math.hypot(camera.position.x, camera.position.z) > br.straal) { auw(schade / (VIJAND_SCHADE * moei().schade)); toonPopup('⛈️ YOU ARE IN THE STORM!', '#c084fc'); }
        brLevend().forEach(b => { if (Math.hypot(b.position.x, b.position.z) > br.straal) brRaak(b, schade * 0.15, 'storm'); });
    }
    // 🔴 bot-kogels: raken andere bots of jou
    for (let i = brKogels.length - 1; i >= 0; i--) {
        const k = brKogels[i];
        k.mesh.position.addScaledVector(k.snelheid, dt);
        k.tijd -= dt;
        const p = k.mesh.position;
        let weg = k.tijd <= 0 || Math.abs(p.x) > half - 0.5 || Math.abs(p.z) > half - 0.5 || p.y < 0;
        if (!weg && kisten.some(kist => Math.abs(kist.position.x - p.x) < 1.05 && Math.abs(kist.position.z - p.z) < 1.05 && p.y < 2.05)) weg = true;
        if (!weg && !dood && p.distanceTo(camera.position) < 0.7) { auw(BR_BOT_SCHADE, vijanden.includes(k.van) ? k.van : null); weg = true; }
        if (!weg) {
            const geraakt = brLevend().find(b => b !== k.van && Math.hypot(b.position.x - p.x, b.position.z - p.z) < 0.8 && p.y < 2.4);
            if (geraakt) { brRaak(geraakt, BR_BOT_TEGEN_BOT, vijanden.includes(k.van) ? k.van : 'storm'); vonken(p.clone(), '#fde047', 4, 3); weg = true; }
        }
        if (weg) { scene.remove(k.mesh); brKogels.splice(i, 1); }
    }
    // 📦 loot-kisten openen: loop ertegenaan
    lootKisten.forEach(k => {
        if (k.open) return;
        k.mesh.children[0].rotation.x = Math.sin(performance.now() / 400 + k.fase) * 0.05;   // het deksel wiebelt een beetje
        if (!dood && Math.hypot(k.mesh.position.x - camera.position.x, k.mesh.position.z - camera.position.z) < 1.8) openKist(k);
    });
    // 🎁 loot in de cirkel
    br.lootTimer -= dt;
    if (br.lootTimer <= 0) { br.lootTimer = 8; const a = Math.random() * Math.PI * 2, r = Math.random() * Math.max(1, br.straal - 2); maakPowerUp(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
    // 📊 HUD
    const el = document.getElementById('brInfo');
    el.classList.toggle('verborgen', !gestart || !spelBezig);
    const levend = brLevend().length + (dood ? 0 : 1);
    el.textContent = `👥 ${levend} ALIVE • 💀 ${br.kills} KILLS • ⛈️ ${br.krimpt ? 'CLOSING!' : `STORM IN ${Math.ceil(br.tijd)}s`}`;
}

/** 🏁 einde: gewonnen of je plek */
function brEindScherm(gewonnenBR) {
    if (!br || br.klaar) return;
    br.klaar = true;
    const plek = gewonnenBR ? 1 : brLevend().length + 1;
    if (gewonnenBR) { gewonnen = true; if (typeof progressieEinde === 'function') progressieEinde(true); }   // 🏅
    const bolts = gewonnenBR ? 500 : Math.max(20, (BR_SPELERS - plek) * 15);
    if (typeof verdien === 'function') verdien(bolts + br.kills * 20, 150);
    if (gewonnenBR && typeof prestatie === 'function') prestatie('brWin');
    setTimeout(() => {
        scherm.innerHTML = `<h1>${gewonnenBR ? '👑 VICTORY!' : `#${plek}`}</h1>
            <div class="sub">${gewonnenBR ? 'LAST ROBOT STANDING! You beat all the bots! 🏆' : `You placed #${plek} of ${BR_SPELERS}. Try again!`}</div>
            <div class="stats">
                <div class="stat paneel"><div class="label">PLACE</div><div class="getal">#${plek}</div></div>
                <div class="stat paneel"><div class="label">KILLS</div><div class="getal">${br.kills}</div></div>
                <div class="stat paneel"><div class="label">BOLTS</div><div class="getal">+${bolts + br.kills * 20}</div></div>
            </div>
            <button class="knop" onclick="location.reload()">↻ MENU</button>`;
        scherm.classList.remove('verborgen');
        stopSpelen();
        if (typeof stopKillcam === 'function') stopKillcam();
        document.getElementById('brInfo').classList.add('verborgen');
    }, gewonnenBR ? 900 : (typeof killcam !== 'undefined' && killcam ? 3200 : 700));
}
document.getElementById('brKnop').addEventListener('click', e => { e.stopPropagation(); brMatchmaking(); });

// =====================================================================
// 🗺️ DE GROTE BATTLE ROYALE-MAP: 3x zo breed, met bouwsels en loot-kisten
// =====================================================================
const lootKisten = [];
function maakGroteMap() {
    half = ARENA_GROOTTE / 2 * BR_MAP_KEER;
    arenaGroep.scale.set(BR_MAP_KEER, 1, BR_MAP_KEER);   // vloer, muren en pilaren: 3x zo breed
    zetArena(arena);                                     // de versiering opnieuw neerzetten (nu verder weg)
    scene.fog.density *= 0.45;                           // minder mist, anders zie je niks op een grote map
    Object.assign(zon.shadow.camera, { left: -half, right: half, top: half, bottom: -half, far: 140 });
    zon.shadow.camera.updateProjectionMatrix();
    brWapens = new Set(['kanon']);
    actiefWapen = 'kanon';
    // 🏗️ bouwsels van blokken (je kunt erachter schuilen, ze gaan niet kapot)
    const blok = (x, z, hoog = 2) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(2, hoog, 2), muurMat);
        m.position.set(x, hoog / 2, z); m.castShadow = true; m.receiveShadow = true;
        const rand = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.08, 2.04), neon(ARENAS[arena].raster)); rand.position.y = hoog / 2 - 0.3; m.add(rand);   // een dun lichtrandje rondom (net onder de bovenkant)
        m.userData = { vast: true, hp: 9999 };
        scene.add(m); kisten.push(m);
    };
    const VORMEN = {
        muur:  [[0, 0], [2, 0], [4, 0], [6, 0]],
        L:     [[0, 0], [2, 0], [4, 0], [0, 2], [0, 4]],
        huis:  [[0, 0], [2, 0], [4, 0], [0, 2], [4, 2], [0, 4], [4, 4]],   // een huisje met een open kant
        kruis: [[2, 0], [0, 2], [2, 2], [4, 2], [2, 4]],
        toren: [[0, 0, 6]]
    };
    const namen = Object.keys(VORMEN), plekken = [];
    for (let i = 0, poging = 0; i < BR_STRUCTUREN && poging < 400; poging++) {
        const x = (Math.random() - 0.5) * (half * 2 - 14), z = (Math.random() - 0.5) * (half * 2 - 14);
        if (Math.hypot(x, z) < 7 || plekken.some(([px, pz]) => Math.hypot(px - x, pz - z) < 11)) continue;   // niet in het midden, niet te dicht op elkaar
        plekken.push([x, z]);
        const vorm = VORMEN[namen[i % namen.length]], draai = Math.random() < 0.5;
        vorm.forEach(([dx, dz, hoog]) => blok(x + (draai ? dz : dx), z + (draai ? dx : dz), hoog || 2));
        i++;
    }
    // 📦 loot-kisten, verspreid (vaak bij een bouwsel)
    for (let i = 0; i < BR_KISTEN; i++) {
        let x, z;
        if (i < plekken.length && Math.random() < 0.7) { x = plekken[i][0] + 3; z = plekken[i][1] - 2.5; }
        else { x = (Math.random() - 0.5) * (half * 2 - 10); z = (Math.random() - 0.5) * (half * 2 - 10); }
        maakLootKist(x, z);
    }
}
function maakLootKist(x, z) {
    const goud = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.8, roughness: 0.3, emissive: '#78350f' });
    const kist = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.8), goud);
    const deksel = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.25, 0.85), goud); deksel.position.y = 0.45; kist.add(deksel);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.05), neon('#fde047')); slot.position.set(0, 0.25, 0.42); kist.add(slot);
    kist.position.set(x, 0.35, z);
    kist.castShadow = true;
    scene.add(kist);
    lootKisten.push({ mesh: kist, open: false, fase: Math.random() * 6 });
}
/** 📦 een kist openen: eerst wapens die je nog niet hebt, anders power-ups en health */
function openKist(k) {
    k.open = true;
    const plek = k.mesh.position.clone();
    k.mesh.children[0].rotation.x = -1.2;   // deksel open!
    k.mesh.children[0].position.set(0, 0.6, -0.3);
    vonken(plek.clone().add(new THREE.Vector3(0, 0.8, 0)), '#fde047', 20, 5);
    geluid('powerup');
    const nogNiet = WAPEN_VOLGORDE.filter(id => !brWapens.has(id));
    if (nogNiet.length && Math.random() < 0.75) {
        const id = nogNiet[Math.floor(Math.random() * nogNiet.length)];
        brWapens.add(id);
        tekenWapenBalk();
        toonPopup(`📦 NEW WEAPON: ${WAPENS[id].icoon} ${WAPENS[id].naam}! (press ${WAPEN_VOLGORDE.indexOf(id) + 1})`, '#fde047');
    } else {
        maakPowerUp(plek.clone().add(new THREE.Vector3(1, 0, 0)));
        leven = Math.min(maxLeven(), leven + 25); toonLeven();
        toonPopup('📦 +25 HEALTH + POWER-UP!', '#4ade80');
    }
    setTimeout(() => scene.remove(k.mesh), 4000);
}
