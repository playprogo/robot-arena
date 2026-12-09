'use strict';
// =====================================================================
// 🛠️ ADMIN CHEAT PANEL (alleen als je DEV bent: dev code of je M&M dev-account)
//   Openen: de 🛠️-knop rechtsonder, of de toets - (min).
//   🛡️ GOD MODE met OPTIES (elk los aan/uit): geen schade, insta-kill, oneindige jetpack, super aim assist, autofire,
//                teleport (I), geen oplaadtijd, rapid fire + dubbele schade (+ minigun meteen warm), super snel.
//   In online potjes met vrienden (versus/co-op) werken de cheats NIET: dat zou oneerlijk zijn.
// =====================================================================
let cheatGod = false;
// 🛡️ GOD MODE-OPTIES: elke kracht kun je los aan/uit zetten (wordt bewaard)
const GOD_OPTIES = {
    schade:    ['🛡️', 'NO DAMAGE'],
    instakill: ['💀', 'INSTA-KILL'],
    jetpack:   ['🚀', '∞ JETPACK'],
    aim:       ['🎯', 'AIM ASSIST'],
    autofire:  ['🔫', 'AUTOFIRE'],
    tp:        ['🌀', 'TELEPORT (I)'],
    cooldowns: ['⏱️', 'NO COOLDOWNS'],
    buffs:     ['⚡', 'RAPID + 2x DAMAGE'],
    speed:     ['🏃', 'SUPER SPEED']
};
opslag.godOpties = opslag.godOpties && typeof opslag.godOpties === 'object' ? opslag.godOpties : {};
/** staat god mode aan, mag het (niet online) en staat deze optie aan? */
const god = optie => cheatGod && !versus && !coop && opslag.godOpties[optie] !== false;
{   // 🛡️ geen schade: we "pakken" de schade-functie in
    const oud = auw;
    auw = function (schade, bron) { if (god('schade')) return; return oud(schade, bron); };
}
{   // 💀 insta-kill: elke treffer is genoeg
    const oud = raakRobot;
    raakRobot = function (robot, schade = 1) { if (god('instakill')) schade = 99999; return oud(robot, schade); };
}
{   // 🔁 elke frame
    const oud = updateGeheimen;
    updateGeheimen = function (dt) {
        oud(dt);
        if (!cheatGod || versus || coop) return;
        if (god('jetpack')) brandstof = JET_BRANDSTOF;                                   // 🚀 oneindige jetpack
        if (god('aim')) cheatAim(dt || 1 / 60);                                          // 🎯 super aim
        if (god('autofire')) cheatAutofire();                                            // 🔫 vanzelf schieten
        if (god('cooldowns')) Object.keys(opladen).forEach(k => { opladen[k] = 0; });    // ⏱️ alle vaardigheden meteen weer klaar
        if (god('buffs')) { buffs.snel = Math.max(buffs.snel, 0.5); buffs.kracht = Math.max(buffs.kracht, 0.5); if (actiefWapen === 'minigun') wapenWarm = 1; }   // ⚡💪🌀
    };
}
{   // 🏃 super snel lopen
    const oud = pilootSnelheid;
    pilootSnelheid = function () { return oud() * (god('speed') ? 1.7 : 1); };
}
/** de robot die het dichtst bij je vizier staat (binnen maxHoek), en hoe ver hij ernaast zit */
function robotInVizier(maxHoek) {
    const voor = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    let beste = null, besteHoek = maxHoek;
    vijanden.forEach(r => {
        if (!r.visible) return;
        const doel = r.position.clone(); doel.y += 1.0 * (r.scale.y || 1);
        const naar = doel.sub(camera.position), hoek = voor.angleTo(naar);
        if (hoek < besteHoek && naar.length() < 60) { besteHoek = hoek; beste = naar; }
    });
    return beste ? { naar: beste, hoek: besteHoek } : null;
}
// 🎯 SUPER AIM ASSIST: je camera draait razendsnel naar de robot die het dichtst bij je vizier staat
function cheatAim(dt) {
    if (!spelBezig || dood || (typeof wielOpen === 'function' && wielOpen())) return;
    const doel = robotInVizier(2.1);   // 2.1 radialen = 120 graden: bijna alles wat je ziet (alleen robots achter je laten we met rust)
    if (!doel) return;
    const wilDraai = Math.atan2(-doel.naar.x, -doel.naar.z), wilKantel = Math.atan2(doel.naar.y, Math.hypot(doel.naar.x, doel.naar.z));
    let verschil = wilDraai - draaiing; verschil = Math.atan2(Math.sin(verschil), Math.cos(verschil));   // (de korte kant om draaien)
    draaiing += verschil;   // 🔒 LOCK-ON: meteen precies op de robot (niet meer langzaam ernaartoe draaien)
    kanteling = Math.max(-1.3, Math.min(1.3, wilKantel));
}
// 🔫 AUTOFIRE: staat er een robot (bijna) in je vizier? dan schiet je vanzelf
function cheatAutofire() {
    if (!spelBezig || dood || vuurTimer > 0 || (typeof wielOpen === 'function' && wielOpen())) return;
    if (!robotInVizier(0.09)) return;   // 0.09 radialen = ongeveer 5 graden
    schieten(); vuurTimer = vuurTijd();
}
// 🌀 TELEPORT (toets I): naar de plek waar je naar kijkt
function cheatTeleport() {
    if (!god('tp') || !inPotje()) return false;
    const voor = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    let afstand = 30;
    if (voor.y < -0.05) afstand = Math.min(30, camera.position.y / -voor.y);   // waar je blik de vloer raakt (hoogte ÷ hoe schuin je naar beneden kijkt)
    const van = camera.position.clone();
    camera.position.x = Math.max(-half + 1, Math.min(half - 1, camera.position.x + voor.x * afstand));
    camera.position.z = Math.max(-half + 1, Math.min(half - 1, camera.position.z + voor.z * afstand));
    laserStraal(van, camera.position.clone(), '#a855f7', 0.1, 0.35);
    vonken(camera.position.clone(), '#c084fc', 25, 7); geluid('grijp');
    toonPopup('🌀 TELEPORT!', '#c084fc');
    return true;
}
addEventListener('keydown', e => { if (e.code === 'KeyI' && !e.repeat) cheatTeleport(); });
const inPotje = () => gestart && !dood && !gewonnen;   // (ook als het spel op pauze staat: het paneel laat je muis los, en dan pauzeert het spel)
const eerlijk = () => !versus && !coop;
const CHEATS = [
    ['💰', '+1000 BOLTS', 'altijd', () => { opslag.bolts += 1000; bewaar(); if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk(); return '+1000 ⚙️'; }],
    ['⭐', '+50 SEASON XP', 'altijd', () => { if (typeof seizoenScherven === 'function') seizoenScherven(50); return '+50 ⭐'; }],
    ['🛡️', 'GOD MODE (options below)', 'altijd', () => { cheatGod = !cheatGod; if (cheatGod) toonBanner('🛡️ GOD MODE', Object.keys(GOD_OPTIES).filter(k => opslag.godOpties[k] !== false).map(k => GOD_OPTIES[k][1]).join(' • ')); return cheatGod ? 'GOD MODE ON!' : 'GOD MODE OFF'; }],
    ['❤️', 'FULL HEALTH', 'potje', () => { leven = maxLeven(); toonLeven(); return 'Full health'; }],
    ['💥', 'DESTROY ALL ROBOTS', 'potje', () => { const n = vijanden.length; vijanden.slice().forEach(r => raakRobot(r, 99999)); return `${n} robots destroyed`; }],
    ['⏭️', 'SKIP WAVE', 'potje', () => { spawnRij = []; vijanden.slice().forEach(r => raakRobot(r, 99999)); return 'Wave skipped'; }],
    ['👑', 'SPAWN A BOSS', 'potje', () => { spawnRobot('baas', 0, -half * 0.6); updateInfo(); return 'A boss appeared!'; }],
    ['❄️', 'FREEZE ROBOTS (10s)', 'potje', () => { vijanden.forEach(r => { r.userData.bevroren = 10; }); return 'Everything frozen'; }],
    ['⚡', 'RAPID FIRE (30s)', 'potje', () => { buffs.snel = 30; return 'Rapid fire!'; }],
    ['💪', 'DOUBLE DAMAGE (30s)', 'potje', () => { buffs.kracht = 30; return 'Double damage!'; }],
    ['🌙', 'LOW GRAVITY (30s)', 'potje', () => { if (typeof maanTot === 'undefined') return 'Not in this version'; maanTot = Date.now() + 30000; return 'Moon jump!'; }],
    ['🌀', 'TELEPORT (god mode, I)', 'potje', () => cheatTeleport() ? 'Teleported to where you look' : 'Turn on GOD MODE + the TELEPORT option first'],
    ['🔫', 'SEASON POWER READY', 'potje', () => { if (typeof bobBeamLading !== 'undefined') bobBeamLading = 99; if (typeof terugPauze !== 'undefined') terugPauze = 0; if (typeof tijdStopPauze !== 'undefined') tijdStopPauze = 0; if (typeof glitchDashPauze !== 'undefined') glitchDashPauze = 0; if (typeof torenEnergie !== 'undefined') torenEnergie = 3; return 'Season power charged'; }]
];
// ⏱️ 10-MIN ADMIN PANEL (te koop in de daily shop): dev, OF je hebt nog gekochte admin-tijd
const adminTijdOver = () => Math.max(0, (Number(opslag.adminTot) || 0) - Date.now());
const cheatToegang = () => !!opslag.dev || adminTijdOver() > 0;
const ALLEEN_DEV = [0, 1];   // +1000 bolts en +50 season XP: alleen echte devs (anders koop je de hele shop met cheats!)
function cheat(i) {
    const [icoon, naam, wanneer, doe] = CHEATS[i];
    if (!cheatToegang()) return;
    if (!opslag.dev && ALLEEN_DEV.includes(i)) { toonPopup('🔒 Developers only (no free bolts with the admin panel!)', '#f87171'); return; }
    if (!eerlijk()) { toonPopup('🚫 No cheats in online matches with friends!', '#f87171'); return; }
    if (wanneer === 'potje' && !inPotje()) { toonPopup(`${icoon} ${naam}: start a match first!`, '#94a3b8'); return; }
    const tekst = doe();
    geluid('powerup');
    toonPopup(`🛠️ ${icoon} ${tekst}`, '#4ade80');
    tekenCheats();
}
function tekenCheats() {
    const vak = document.getElementById('cheatVak'); if (!vak) return;
    const over = adminTijdOver(), klok = `${Math.floor(over / 60000)}:${String(Math.floor(over / 1000) % 60).padStart(2, '0')}`;
    vak.innerHTML = `<div class="cheatKop">🛠️ ADMIN CHEATS ${!eerlijk() ? '<small>(off in online matches)</small>' : ''}${!opslag.dev ? `<small style="color:#fde047"> ⏱️ ${klok} LEFT • no rewards while admin</small>` : ''}</div><div class="cheatRaster">${CHEATS.map(([ic, naam, wanneer], i) => {
        const uit = !eerlijk() || (wanneer === 'potje' && !inPotje()) || (!opslag.dev && ALLEEN_DEV.includes(i)), aan = i === 2 && cheatGod;
        return `<button class="cheatKnop ${uit ? 'uit' : ''} ${aan ? 'aan' : ''}" data-cheat="${i}"><span>${ic}</span>${naam}</button>`;
    }).join('')}</div>
        <div class="cheatKop" style="margin-top:10px">🛡️ GOD MODE OPTIONS ${cheatGod ? '' : '<small style="color:#94a3b8">(turn on GOD MODE to use them)</small>'}</div>
        <div class="cheatRaster">${Object.entries(GOD_OPTIES).map(([k, [ic, naam]]) => {
            const aan = opslag.godOpties[k] !== false;
            return `<button class="cheatKnop godOptie ${aan ? 'aan' : ''} ${cheatGod ? '' : 'uit'}" data-godoptie="${k}"><span>${ic}</span>${naam}<b>${aan ? 'ON' : 'OFF'}</b></button>`;
        }).join('')}</div>${inPotje() ? '<button class="cheatKnop cheatVerder" data-verder="1">▶ RESUME PLAYING</button>' : ''}<small class="cheatTip">Tip: press - to open/close (closing = back in the game)</small>`;
    vak.querySelectorAll('[data-cheat]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); cheat(Number(b.dataset.cheat)); }));
    vak.querySelectorAll('[data-godoptie]').forEach(b => b.addEventListener('click', e => {
        e.stopPropagation();
        const k = b.dataset.godoptie; opslag.godOpties[k] = opslag.godOpties[k] === false; bewaar(); geluid('powerup');
        toonPopup(`🛡️ ${GOD_OPTIES[k][0]} ${GOD_OPTIES[k][1]}: ${opslag.godOpties[k] ? 'ON' : 'OFF'}`, '#4ade80'); tekenCheats();
    }));
    const verder = vak.querySelector('[data-verder]'); if (verder) verder.addEventListener('click', e => { e.stopPropagation(); wisselCheats(); });
    if (opslag.dev && window.bobDevKnop) bobDevKnop(vak, 'cheatKnop cheatVerder');   // 🤖 Bob, de dev-assistent (bobdev.js)
}
function wisselCheats() {
    if (!cheatToegang()) return;
    const vak = document.getElementById('cheatVak');
    vak.classList.toggle('verborgen');
    if (!vak.classList.contains('verborgen')) { tekenCheats(); if (document.pointerLockElement) document.exitPointerLock(); }   // 🖱️ muis los, zodat je kunt klikken
    else if (inPotje() && !TOUCH && !document.pointerLockElement) renderer.domElement.requestPointerLock();   // dicht = muis weer vast en verder spelen
}
(() => {
    // (het paneel bestaat altijd, maar de knop zie je alleen als dev of met gekochte admin-tijd)
    const knop = document.createElement('button'); knop.id = 'cheatKnop'; knop.textContent = '🛠️'; knop.title = 'Admin cheats ( - )';
    knop.addEventListener('click', e => { e.stopPropagation(); wisselCheats(); });
    const vak = document.createElement('div'); vak.id = 'cheatVak'; vak.className = 'verborgen';
    vak.addEventListener('click', e => e.stopPropagation());
    document.body.append(knop, vak);
    addEventListener('keydown', e => { if ((e.code === 'Minus' || e.code === 'NumpadSubtract') && !e.repeat && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) wisselCheats(); });
    setInterval(() => {
        const mag = cheatToegang();
        knop.style.display = mag ? '' : 'none';
        if (!mag && !vak.classList.contains('verborgen')) { vak.classList.add('verborgen'); }
        if (!mag && cheatGod) { cheatGod = false; toonPopup('⏱️ ADMIN TIME IS OVER! The panel is closed.', '#fde047'); }   // ⏱️ tijd op: god mode uit
        if (!vak.classList.contains('verborgen')) tekenCheats();
    }, 1000);
    knop.style.display = cheatToegang() ? '' : 'none';
    const st = document.createElement('style');
    st.textContent = `
        #cheatKnop { position: fixed; right: 10px; bottom: 10px; z-index: 300; width: 42px; height: 42px; border-radius: 12px; border: 2px solid #22c55e; background: rgba(2, 20, 8, 0.85); font-size: 20px; cursor: pointer; }
        #cheatVak { position: fixed; right: 10px; bottom: 60px; z-index: 300; width: min(420px, calc(100vw - 20px)); max-height: 70vh; overflow-y: auto; box-sizing: border-box;
            background: rgba(2, 12, 6, 0.95); border: 2px solid #22c55e; border-radius: 14px; padding: 10px; font-family: Orbitron, sans-serif; color: #bbf7d0; }
        #cheatVak.verborgen { display: none; }
        .cheatKop { font-size: 13px; letter-spacing: 3px; color: #4ade80; margin-bottom: 8px; } .cheatKop small { color: #f87171; font-size: 10px; }
        .cheatRaster { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
        .cheatKnop { display: flex; gap: 6px; align-items: center; text-align: left; font-family: inherit; font-size: 10px; letter-spacing: 1px; padding: 7px 8px; border-radius: 9px; cursor: pointer;
            background: #052e16; color: #dcfce7; border: 1px solid #166534; } .cheatKnop span { font-size: 16px; }
        .cheatKnop:hover { border-color: #4ade80; } .cheatKnop.uit { opacity: 0.4; } .cheatKnop.aan { background: #166534; border-color: #4ade80; box-shadow: 0 0 10px #22c55e88; }
        .godOptie b { margin-left: auto; font-size: 9px; color: #f87171; } .godOptie.aan b { color: #4ade80; }
        .cheatVerder { width: 100%; justify-content: center; margin-top: 6px; font-size: 12px; background: #166534; border-color: #4ade80; }
        .cheatTip { display: block; margin-top: 6px; color: #64748b; font-size: 10px; }`;
    document.head.appendChild(st);
})();

// =====================================================================
// 🛍️ DAILY SHOP: soms (ongeveer 1 op de 5 dagen) ligt het ⏱️ 10-MIN ADMIN PANEL in de shop. Super duur!
// =====================================================================
const ADMIN_PRIJS = 25000;
const ADMIN_MINUTEN = 10;
/** ligt het admin panel vandaag in de shop? (voor iedereen dezelfde dagen, uitgerekend met het dagnummer) */
const adminVandaag = () => { const dev = (typeof mmShopVandaag === 'function' ? mmShopVandaag('ra') : null); return dev ? dev.some(i => i.soort === 'admin') : ((vandaagNr() * 2654435761) >>> 0) % 5 === 0; };   // (heeft een dev de shop van vandaag gekozen? dan beslist die)
SOORT_LABEL.admin = '⏱️ RARE!';
{
    const oud = dagShop;
    dagShop = function () {
        const lijst = oud();
        if (adminVandaag() && !opslag.dev) lijst.push({ soort: 'admin', id: 'admin10', naam: `${ADMIN_MINUTEN}-MIN ADMIN PANEL`, prijs: ADMIN_PRIJS, munt: 'bolt', icoon: '🛠️' });
        return lijst;
    };
    const oudHeb = heeftItem;
    heeftItem = function (it) { return it.soort === 'admin' ? adminTijdOver() > 0 : oudHeb(it); };
    const oudKoop = koopItem;
    koopItem = function (soort, id) {
        if (soort !== 'admin') return oudKoop(soort, id);
        if (!adminVandaag() || adminTijdOver() > 0 || opslag.bolts < ADMIN_PRIJS) return;
        opslag.bolts -= ADMIN_PRIJS;
        opslag.adminTot = Date.now() + ADMIN_MINUTEN * 60 * 1000;
        bewaar(); geluid('powerup');
        toonBanner('🛠️ ADMIN PANEL UNLOCKED!', `${ADMIN_MINUTEN} MINUTES • PRESS - OR THE 🛠️ BUTTON`);
        tekenShop();
        if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
    };
    // 🚫 geen beloningen zolang je gekochte admin-tijd loopt (net als een "admin run")
    const oudVerdien = verdien;
    verdien = function (bolts, xp, precies) {
        if (!opslag.dev && adminTijdOver() > 0) return;
        return oudVerdien(bolts, xp, precies);
    };
}
