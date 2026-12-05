'use strict';
// =====================================================================
// 🔫 WAPENS 2: zwaartekracht-pistool, laserzwaard, upgrades, kritieke treffers, explosieve tonnen,
// munitie & herladen (optie), afvallende onderdelen, long shots en het wapen-wiel
// =====================================================================

// ---------------------------------------------------------------------
// ⬆️ WAPEN-UPGRADES: elk wapen level 1 t/m 5 (in de shop). Elk level = +15% schade
// ---------------------------------------------------------------------
const UPGRADE_MAX = 5;
const UPGRADE_PRIJS = lvl => 150 * lvl * (typeof SHOP_DUUR !== 'undefined' ? SHOP_DUUR : 1);   // naar level 2 = 150, naar level 3 = 300 ... (keer SHOP_DUUR)
const upgradeLvl = id => Math.max(1, Math.min(UPGRADE_MAX, (opslag.upgrades || {})[id] || 1));
const wapenMaal = (id = actiefWapen) => 1 + (upgradeLvl(id) - 1) * 0.15;
function koopUpgrade(id) {
    opslag.upgrades = opslag.upgrades || {};
    const lvl = upgradeLvl(id);
    if (lvl >= UPGRADE_MAX || opslag.bolts < UPGRADE_PRIJS(lvl)) return;
    opslag.bolts -= UPGRADE_PRIJS(lvl);
    opslag.upgrades[id] = lvl + 1;
    bewaar();
    geluid('powerup');
    tekenShop();
}

// ---------------------------------------------------------------------
// 💥 KRITIEKE TREFFERS: 10% kans op dubbele schade (met een groot rood getal)
// ---------------------------------------------------------------------
const CRIT_KANS = 0.1;
function critRol() { return Math.random() < CRIT_KANS; }

// ---------------------------------------------------------------------
// 🔫 MUNITIE & HERLADEN (optie in Settings, standaard uit)
// ---------------------------------------------------------------------
const MAGAZIJN = { kanon: [30, 1.4], sniper: [5, 2.2], shotgun: [6, 2.0], minigun: [100, 2.8], vlam: [80, 2.0], raketwerper: [3, 2.4], rail: [4, 2.2] };   // [kogels, herlaadtijd]
let munitieAan = false;
try { munitieAan = localStorage.getItem('robotarena_munitie') === 'aan'; } catch (e) { /* */ }
const munitie = {}; let herlaadt = 0;
Object.keys(MAGAZIJN).forEach(id => { munitie[id] = MAGAZIJN[id][0]; });
/** mag je schieten? (zo niet: herladen) — telt ook een kogel af */
function munitieSchot() {
    if (!munitieAan || !MAGAZIJN[actiefWapen]) return true;
    if (herlaadt > 0) return false;
    if (munitie[actiefWapen] <= 0) { herlaad(); return false; }
    munitie[actiefWapen]--;
    if (munitie[actiefWapen] <= 0) setTimeout(herlaad, 150);
    return true;
}
function herlaad() {
    if (!munitieAan || !MAGAZIJN[actiefWapen] || herlaadt > 0 || munitie[actiefWapen] >= MAGAZIJN[actiefWapen][0]) return;
    herlaadt = MAGAZIJN[actiefWapen][1];
    geluid('spring');
    const id = actiefWapen;
    setTimeout(() => { munitie[id] = MAGAZIJN[id][0]; }, herlaadt * 1000);
}
addEventListener('keydown', e => { if (e.code === 'KeyR' && spelBezig) herlaad(); });
function tekenMunitieKnop() { document.getElementById('munitieKnop').textContent = munitieAan ? '🔫 AMMO & RELOAD: ON' : '🔫 AMMO & RELOAD: OFF (unlimited)'; }
document.getElementById('munitieKnop').addEventListener('click', e => {
    e.stopPropagation(); munitieAan = !munitieAan;
    try { localStorage.setItem('robotarena_munitie', munitieAan ? 'aan' : 'uit'); } catch (er) { /* */ }
    tekenMunitieKnop();
});
tekenMunitieKnop();

// ---------------------------------------------------------------------
// 🧲 ZWAARTEKRACHT-PISTOOL: ingedrukt = een robot (of bal) oppakken, loslaten = hem wegsmijten!
// ---------------------------------------------------------------------
let vastgepakt = null;   // { robot } of { bal }
function grijpZwaartekracht() {
    if (vastgepakt) return;
    const vooruit = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    let beste = null, besteScore = 0.9;   // hoe recht voor je (1 = precies in het midden)
    const kijk = (plek, wat) => {
        const naar = plek.clone().sub(camera.position), d = naar.length();
        if (d > 14) return;
        const recht = naar.normalize().dot(vooruit);
        if (recht > besteScore) { besteScore = recht; beste = wat; }
    };
    vijanden.forEach(r => kijk(r.position.clone().add(new THREE.Vector3(0, 1.2 * r.userData.soort.schaal, 0)), { robot: r }));
    if (typeof ballen !== 'undefined') ballen.forEach(b => kijk(b.mesh.position, { bal: b }));
    if (!beste) return;
    if (beste.robot && (beste.robot.userData.soort.eindbaas || beste.robot.userData.soort.vast || beste.robot.userData.soort.schaal > 1.4)) { toonPopup('🧲 TOO HEAVY!', '#94a3b8'); return; }
    vastgepakt = beste;
    geluid('megalaser');
    toonPopup('🧲 GRABBED! Release to THROW', '#c084fc');
}
function updateZwaartekracht(dt) {
    const balk = document.getElementById('gravStraal');
    if (actiefWapen !== 'grav') { if (vastgepakt) laatLos(false); balk.style.opacity = 0; return; }
    if (muisIngedrukt && spelBezig && !dood) grijpZwaartekracht();
    else if (vastgepakt) laatLos(true);
    if (!vastgepakt) { balk.style.opacity = 0; return; }
    const doel = camera.position.clone().add(new THREE.Vector3(0, 0, -3.5).applyQuaternion(camera.quaternion));
    if (vastgepakt.robot) {
        const r = vastgepakt.robot;
        if (!vijanden.includes(r)) { vastgepakt = null; return; }
        r.userData.bevroren = 0.3;   // hij kan niks terwijl je hem vasthoudt
        r.position.lerp(new THREE.Vector3(doel.x, Math.max(0, doel.y - 1.2), doel.z), Math.min(1, dt * 10));
        r.rotation.z = Math.sin(performance.now() / 150) * 0.3;   // hij spartelt
    } else {
        vastgepakt.bal.mesh.position.lerp(doel, Math.min(1, dt * 10));
        vastgepakt.bal.v.set(0, 0, 0);
    }
    balk.style.opacity = 1;
}
function laatLos(gooien) {
    const g = vastgepakt;
    vastgepakt = null;
    if (!g || !gooien) return;
    const richting = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    geluid('raket'); terugslagAlles(2);
    if (g.bal) { g.bal.v.copy(richting.multiplyScalar(28)); return; }
    const r = g.robot;
    if (!vijanden.includes(r)) return;
    r.rotation.z = 0;
    r.userData.duw = { x: richting.x * 30, z: richting.z * 30, y: 4 };
    r.userData.gegooid = 1.2;   // tijdens het vliegen: wie hij raakt krijgt schade
    toonPopup('🧲 YEET!', '#c084fc');
}
/** een gegooide robot raakt andere robots of een kist/muur */
function updateGegooid(dt) {
    vijanden.slice().forEach(r => {
        const u = r.userData;
        if (!(u.gegooid > 0)) return;
        u.gegooid -= dt;
        const snel = u.duw ? Math.hypot(u.duw.x, u.duw.z) : 0;
        if (snel < 4) { u.gegooid = 0; return; }
        if (u.gegooid > 1.08) return;   // de eerste 0,1 seconde: eerst wegvliegen (anders bots je meteen tegen wat naast je staat)
        const tegen = vijanden.find(o => o !== r && o.position.distanceTo(r.position) < 1.4 * Math.max(1, o.userData.soort.schaal));
        const muur = Math.abs(r.position.x) > half - 1.4 || Math.abs(r.position.z) > half - 1.4 || kisten.some(k => Math.abs(k.position.x - r.position.x) < 1.6 && Math.abs(k.position.z - r.position.z) < 1.6);
        if (tegen || muur) {
            const schade = 4 * wapenMaal('grav');
            if (tegen) { raakRobot(tegen, schade); if (typeof duwRobot === 'function') duwRobot(tegen, { x: u.duw.x / snel, z: u.duw.z / snel }, 6); }
            vonken(r.position.clone().add(new THREE.Vector3(0, 1, 0)), '#c084fc', 14, 6);
            geluid('schok'); schud = Math.max(schud, 0.15);
            u.gegooid = 0; u.duw.x *= -0.2; u.duw.z *= -0.2;
            raakRobot(r, schade);
        }
    });
}

// ---------------------------------------------------------------------
// ⚔️ LASERZWAARD: zwaai! Robots vlak voor je krijgen schade, en je springt een stukje naar voren
// ---------------------------------------------------------------------
let zwaaiTijd = 0, zwaaiArm = 0;
function zwaardSlag() {
    if (!munitieSchot()) return;
    schoten++;
    zwaaiTijd = 0.28; zwaaiArm = 1 - zwaaiArm;
    geluid('dash');
    const vooruit = new THREE.Vector3(-Math.sin(draaiing), 0, -Math.cos(draaiing));
    // ⚡ lunge: is er een robot binnen 7 meter voor je? dan schiet je ernaartoe
    const dichtbij = vijanden.find(r => { const n = r.position.clone().sub(camera.position); n.y = 0; const d = n.length(); return d < 7 && d > 2.5 && n.normalize().dot(vooruit) > 0.8; });
    if (dichtbij && typeof spelerDuw !== 'undefined') { spelerDuw.x += vooruit.x * 14; spelerDuw.z += vooruit.z * 14; }
    let raak = 0;
    setTimeout(() => vijanden.slice().forEach(r => {
        const n = r.position.clone().sub(camera.position); n.y = 0;
        const d = n.length();
        if (d > 3.2 + r.userData.soort.schaal * 0.6 || n.normalize().dot(vooruit) < 0.35) return;   // niet dichtbij of niet voor je
        const crit = critRol();
        raakRobot(r, WAPENS.zwaard.schade * wapenMaal('zwaard') * (crit ? 2 : 1));
        if (crit) critTekst();
        if (typeof duwRobot === 'function') duwRobot(r, vooruit, 5);
        vonken(r.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#67e8f9', 12, 5);
        raak++;
        if (raak === 1) raakSchoten++;
    }), 90);
}

// ---------------------------------------------------------------------
// 🛢️ EXPLOSIEVE TONNEN: schiet erop (of laat ze raken door een explosie) en BOEM!
// ---------------------------------------------------------------------
const tonnen = [];
function spawnTonnen() {
    if (versus || coop || tonnen.length || modus === 'training') return;
    const aantal = modus === 'br' ? 12 : 4;
    for (let i = 0; i < aantal; i++) {
        const ton = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.1, 14), new THREE.MeshStandardMaterial({ color: '#b91c1c', metalness: 0.6, roughness: 0.4 }));
        [0.25, -0.25].forEach(y => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.1, 14), new THREE.MeshBasicMaterial({ color: '#facc15' })); b.position.y = y; ton.add(b); });
        let x, z;
        for (let p = 0; p < 20; p++) {
            const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * (half - 8);
            x = Math.cos(a) * r; z = Math.sin(a) * r;
            if (!kisten.some(k => Math.abs(k.position.x - x) < 1.8 && Math.abs(k.position.z - z) < 1.8)) break;
        }
        ton.position.set(x, 0.55, z); ton.castShadow = true;
        ton.userData.ton = true;
        scene.add(ton);
        tonnen.push(ton);
    }
}
const tonVan = obj => { while (obj && !tonnen.includes(obj)) obj = obj.parent; return obj; };
function ontplofTon(ton) {
    const i = tonnen.indexOf(ton);
    if (i < 0) return;
    tonnen.splice(i, 1);
    const plek = ton.position.clone().add(new THREE.Vector3(0, 0.6, 0));
    scene.remove(ton);
    setTimeout(() => ontploffing(plek, 5, 4 * wapenMaal('raketwerper')), 120);   // kettingreactie met andere tonnen!
}
/** een explosie in de buurt laat tonnen ook ontploffen */
function tonnenBijExplosie(plek, straal) {
    tonnen.slice().forEach(t => { if (t.position.distanceTo(plek) < straal + 0.8) ontplofTon(t); });
}

// ---------------------------------------------------------------------
// 🔩 AFVALLENDE ONDERDELEN: bij 66% en 33% HP valt er een stuk van de robot af
// ---------------------------------------------------------------------
function onderdeelAf(robot) {
    const u = robot.userData;
    const delen = robot.children.filter(c => c.isMesh && !c.userData.hoofd && c.geometry && c.geometry.boundingSphere !== undefined);
    const kandidaten = robot.children.filter(c => c.isMesh && !c.userData.hoofd);
    const deel = kandidaten[Math.floor(Math.random() * kandidaten.length)];
    if (!deel || kandidaten.length < 6) return;
    const plek = new THREE.Vector3(); deel.getWorldPosition(plek);
    robot.remove(deel);
    deel.position.copy(plek);
    deel.scale.multiplyScalar(u.soort.schaal);
    scene.add(deel);
    stukjes.push({ mesh: deel, snelheid: new THREE.Vector3((Math.random() - 0.5) * 6, 3 + Math.random() * 3, (Math.random() - 0.5) * 6), draai: new THREE.Vector3(6, 6, 0), tijd: 3 });
    vonken(plek, '#fde047', 10, 5);
}
function checkOnderdelen(robot) {
    const u = robot.userData;
    if (u.soort.vast || u.soort.blob) return;
    const deel = u.levens / u.maxLevens;
    if (deel < 0.66 && !u.af1) { u.af1 = true; onderdeelAf(robot); }
    if (deel < 0.33 && !u.af2) { u.af2 = true; onderdeelAf(robot); }
}

// ---------------------------------------------------------------------
// 🎯 LONG SHOT: een robot slopen van ver weg = bonus
// ---------------------------------------------------------------------
function longShot(robot) {
    const d = robot.position.distanceTo(camera.position);
    if (d < 25 || modus === 'training') return;
    toonPopup(`🎯 LONG SHOT! ${Math.round(d)}m +${Math.round(d)} ⚙️`, '#38bdf8');
    if (typeof verdien === 'function') verdien(Math.round(d / 2), 10);
    score += Math.round(d) * 10;
}

// ---------------------------------------------------------------------
// ⭕ WAPEN-WIEL (Tab ingedrukt) en 🕺 DANS-WIEL (J ingedrukt): beweeg je muis naar een vakje en laat los
// ---------------------------------------------------------------------
let wiel = null;   // { soort: 'wapen'|'dans', keuzes, x, y, gekozen }
function openWiel(soort) {
    if (wiel || !spelBezig || dood) return;
    const keuzes = soort === 'wapen'
        ? WAPEN_VOLGORDE.filter(id => !(modus === 'br' && typeof brWapens !== 'undefined' && !brWapens.has(id))).map(id => ({ id, icoon: WAPENS[id].icoon, naam: WAPENS[id].naam }))
        : (typeof emoteWiel === 'function' ? emoteWiel() : EMOTES.map((e, i) => i)).map(i => ({ id: i, icoon: EMOTES[i], naam: DANS_NAMEN[i] }));   // 🕺 de emotes die je in de LOCKER in je wiel zette
    wiel = { soort, keuzes, x: 0, y: 0, gekozen: -1 };
    const vak = document.getElementById('wielVak');
    vak.innerHTML = keuzes.map((k, i) => {
        const a = i / keuzes.length * Math.PI * 2 - Math.PI / 2;
        return `<div class="wielVakje" data-i="${i}" style="left:calc(50% + ${Math.cos(a) * 130}px);top:calc(50% + ${Math.sin(a) * 130}px)"><span>${k.icoon}</span><small>${k.naam}</small></div>`;
    }).join('') + `<div class="wielMidden">${soort === 'wapen' ? '🔫 WEAPON' : '🕺 DANCE'}</div>`;
    vak.classList.remove('verborgen');
    vak.querySelectorAll('.wielVakje').forEach(el => {
        const kies = e => { e.preventDefault(); e.stopPropagation(); wiel.gekozen = Number(el.dataset.i); sluitWiel(); };
        el.addEventListener('mousedown', kies); el.addEventListener('touchstart', kies);
    });
}
function sluitWiel() {
    if (!wiel) return;
    const w = wiel; wiel = null;
    document.getElementById('wielVak').classList.add('verborgen');
    const k = w.keuzes[w.gekozen];
    if (!k) return;
    if (w.soort === 'wapen') kiesWapen(k.id); else emote(k.id);
}
addEventListener('keydown', e => {
    if (e.code === 'Tab' && spelBezig) { e.preventDefault(); openWiel('wapen'); }
    if (e.code === 'KeyJ' && spelBezig) openWiel('dans');
});
addEventListener('keyup', e => { if ((e.code === 'Tab' && wiel && wiel.soort === 'wapen') || (e.code === 'KeyJ' && wiel && wiel.soort === 'dans')) sluitWiel(); });
addEventListener('mousemove', e => {
    if (!wiel) return;
    wiel.x += e.movementX; wiel.y += e.movementY;
    const d = Math.hypot(wiel.x, wiel.y);
    if (d > 140) { wiel.x *= 140 / d; wiel.y *= 140 / d; }
    if (d > 30) {
        let a = Math.atan2(wiel.y, wiel.x) + Math.PI / 2;
        if (a < 0) a += Math.PI * 2;
        wiel.gekozen = Math.round(a / (Math.PI * 2) * wiel.keuzes.length) % wiel.keuzes.length;
    }
    document.querySelectorAll('.wielVakje').forEach(el => el.classList.toggle('aan', Number(el.dataset.i) === wiel.gekozen));
});
const wielOpen = () => !!wiel;

/** 💥 groot rood CRIT-tekstje */
function critTekst() { toonPopup('💥 CRIT!', '#ef4444'); }

/** elke frame */
function updateWapens2(dt) {
    updateZwaartekracht(dt);
    updateGegooid(dt);
    if (herlaadt > 0) herlaadt = Math.max(0, herlaadt - dt);
    zwaaiTijd = Math.max(0, zwaaiTijd - dt);
    // 🔫 munitie-teller
    const el = document.getElementById('munitieInfo');
    const toon = munitieAan && MAGAZIJN[actiefWapen] && gestart && spelBezig;
    el.classList.toggle('verborgen', !toon);
    if (toon) el.textContent = herlaadt > 0 ? '🔄 RELOADING...' : `🔫 ${munitie[actiefWapen]} / ${MAGAZIJN[actiefWapen][0]}${munitie[actiefWapen] <= MAGAZIJN[actiefWapen][0] * 0.2 ? '  [R]' : ''}`;
    el.classList.toggle('laag', toon && herlaadt <= 0 && munitie[actiefWapen] <= MAGAZIJN[actiefWapen][0] * 0.2);
}
