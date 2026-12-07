'use strict';
// =====================================================================
// 🤖 ECHTE SKINS (een andere robot, niet alleen een andere kleur) • 🏴‍☠️ DE PIRATE TOKEN • 🔄 DAGELIJKSE SHOP
//
// 🏴‍☠️ De Pirate Token: elke kapotte robot heeft een kans van 1 op 10.000 om een gouden piratenmunt te laten vallen.
//    Pak hem op en de HELE shop is van jou (gratis). Alleen door te spelen, nooit met geld!
// 🔄 De dagelijkse shop: elke dag om middernacht een andere selectie (het dagnummer kiest welke).
// =====================================================================

// 🔒 EARLY ACCESS: de lobby, echte skins, de dagelijkse shop en Pirate Tokens zie je alleen met de geheime code
// (of als je ingelogd bent als admin). In de code staat alleen de "vingerafdruk" (SHA-256 hash), niet de code zelf.
const EARLY_HASH = 'fb1aa6104f3c9aa2c1d56f3f79d5c1838af16ec4767da0caaf4e2769d112011b';
let vroegAan = false;
try { vroegAan = localStorage.getItem('robotarena_early') === '1'; } catch (e) { /* */ }
// 🚀 RELEASE: vanaf deze datum is de lobby er voor IEDEREEN (maand 11 = december, want JavaScript telt maanden vanaf 0!)
const LOBBY_RELEASE = new Date(2026, 11, 6, 0, 0, 0);
function vroegeToegang() { return Date.now() >= LOBBY_RELEASE.getTime() || vroegAan || (typeof adminAan !== 'undefined' && adminAan); }
async function probeerCode(tekst) {
    const schoon = String(tekst || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(schoon));
    const hash = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    return hash === EARLY_HASH;
}
// een CODE-rij in SETTINGS
(() => {
    const inst = document.querySelector('#tab-settings .instellingen');
    if (!inst) return;
    const rij = document.createElement('div'); rij.className = 'instRij';
    rij.innerHTML = `<b>🔑 CODE</b><input id="vroegInvoer" maxlength="45" placeholder="CODE / GIFT CARD" autocomplete="off" spellcheck="false" style="font-family:Orbitron;letter-spacing:2px;width:230px"><button class="menuKnop" id="vroegKnop"></button><span id="vroegStatus" style="font-size:13px"></span>`;
    inst.appendChild(rij);
    const inv = rij.querySelector('#vroegInvoer'), knop = rij.querySelector('#vroegKnop'), status = rij.querySelector('#vroegStatus');
    ['click', 'keydown', 'mousedown', 'touchstart'].forEach(t => inv.addEventListener(t, e => e.stopPropagation()));
    const teken = () => { knop.textContent = '🔓 REDEEM'; if (vroegAan && Date.now() < LOBBY_RELEASE.getTime()) { status.textContent = '🧪 Early access is ON'; status.style.color = '#4ade80'; } };
    knop.addEventListener('click', async e => {
        e.stopPropagation();
        const cadeau = typeof probeerCadeau === 'function' ? await probeerCadeau(inv.value) : '';   // 🎁 een giftcard?
        if (cadeau) { status.textContent = cadeau; status.style.color = cadeau.startsWith('⚠️') ? '#fbbf24' : '#4ade80'; inv.value = ''; return; }
        if (!vroegAan && Date.now() < LOBBY_RELEASE.getTime() && await probeerCode(inv.value)) {
            vroegAan = true; try { localStorage.setItem('robotarena_early', '1'); } catch (er) { /* */ }
            status.textContent = '✅ EARLY ACCESS UNLOCKED!'; status.style.color = '#4ade80';
            setTimeout(() => location.reload(), 900);
        } else { status.textContent = '❌ Wrong code'; status.style.color = '#f87171'; }
    });
    teken();
})();

// ⚙️ instellingen
const PIRAAT_KANS = 1 / 10000;     // 🏴‍☠️ de kans per kapotte robot (1 op 10.000)
const PIRAAT_TIJD = 30;            // 🏴‍☠️ zoveel seconden blijft de munt liggen voordat hij verdwijnt
const DAGSHOP_PLEKKEN = 8;         // zoveel dingen liggen er elke dag in de shop (de HELE shop is nu dagelijks)

// 🤖 de vorm-skins: naam, prijs in bolts, beschrijving
const VORM_SKINS = {
    standaard: { naam: 'Classic Bot', prijs: 0, uitleg: 'Your trusty robot (colors from the COLORS tab)' },
    tank:   { naam: 'Tank Bot',   prijs: 3000, uitleg: 'Wide, heavy, with tank treads and a turret head' },
    ninja:  { naam: 'Ninja Bot',  prijs: 3000, uitleg: 'Slim and black, red visor, a sword on its back' },
    piraat: { naam: 'Pirate Bot', prijs: 4000, uitleg: 'Pirate hat, eye patch, a hook and a peg leg. ARRR!' },
    ridder: { naam: 'Knight Bot', prijs: 3500, uitleg: 'Shiny armor, a helmet with a red plume and a shield' },
    alien:  { naam: 'Alien Bot',  prijs: 4000, uitleg: 'A glass dome with a tiny alien pilot inside' },
    dino:   { naam: 'Dino Bot',   prijs: 5000, uitleg: 'A robot T-rex with spikes and a tail. RAWR!' },
    // 🎟️ CHAPTER 1 • SEASON 1: de 2 battle pass-skins (echte robots, en ze horen bij het verhaal!)
    dev:        { naam: 'DEV BOT', dev: true, uitleg: 'Made by the developers! A monitor head with </> and green code. DEV CODE ONLY' },
    riftHunter: { naam: 'Rift Hunter', seizoenPas: '2026-12', uitleg: 'The hooded hunter who tracks the cracks in the sky. PASS LEVEL 10' },
    evilbob:    { naam: 'Evil Bob',    seizoenPas: '2026-12', uitleg: 'Play as the villain himself! Red eyes, evil grin. PASS LEVEL 20' }
};

// 💾 je vorm-skins en de Pirate Token (in `opslag`, dus ook in je cloud save)
opslag.vormSkins = Array.isArray(opslag.vormSkins) ? opslag.vormSkins : ['standaard'];
opslag.gekozen.vorm = VORM_SKINS[opslag.gekozen.vorm] ? opslag.gekozen.vorm : 'standaard';
opslag.piraatToken = !!opslag.piraatToken;
delete opslag.tokens; delete opslag.tokenWelkom;   // (de oude munt bestaat niet meer)
bewaar();

// ---------------------------------------------------------------------
// 💎 DE MYTHIC BOLT (in de code heet hij nog piraatToken, zodat oude saves blijven werken)
// ---------------------------------------------------------------------
let piraatMunt = null;   // de munt die op de grond ligt: { groep, tijd }
/** na elke kapotte robot: gooi een "dobbelsteen" van 10.000 kanten */
(() => {
    if (typeof ontplof !== 'function') return;
    const oud = ontplof;
    ontplof = function (robot) {
        const plek = robot.position.clone(), oefen = robot.userData.soort && robot.userData.soort.oefen;
        oud(robot);
        if (!vroegeToegang() || opslag.piraatToken || piraatMunt || !gestart || versus || modus === 'training' || oefen) return;
        if (Math.random() < PIRAAT_KANS) laatPiraatMuntVallen(plek);
    };
})();
function laatPiraatMuntVallen(plek) {
    const groep = new THREE.Group();
    const goud = new THREE.MeshStandardMaterial({ color: '#a855f7', metalness: 0.9, roughness: 0.15, emissive: '#6b21a8', emissiveIntensity: 0.8 });
    const munt = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 32), goud); munt.rotation.x = Math.PI / 2; groep.add(munt);
    const doek = document.createElement('canvas'); doek.width = 128; doek.height = 128;
    const c = doek.getContext('2d'); c.font = '96px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('💎', 64, 70);
    [-0.05, 0.05].forEach(z => { const v = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(doek), transparent: true })); v.position.z = z; if (z < 0) v.rotation.y = Math.PI; groep.add(v); });
    const straal = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.6, 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#c084fc', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
    straal.position.y = 6; groep.add(straal);   // een lichtstraal tot in de lucht, zodat je hem ziet liggen
    groep.position.set(Math.max(-half + 1.5, Math.min(half - 1.5, plek.x)), 1.2, Math.max(-half + 1.5, Math.min(half - 1.5, plek.z)));
    scene.add(groep);
    piraatMunt = { groep, tijd: PIRAAT_TIJD };
    toonBanner('💎 A MYTHIC BOLT DROPPED!!!', 'FOLLOW THE LIGHT BEAM AND GRAB IT!', true);
    geluid('powerup');
}
setInterval(() => {
    if (!piraatMunt) return;
    const m = piraatMunt;
    m.tijd -= 0.05;
    m.groep.rotation.y += 0.12;
    m.groep.children[0].position.y = Math.sin(m.tijd * 4) * 0.15;
    if (Math.hypot(camera.position.x - m.groep.position.x, camera.position.z - m.groep.position.z) < 1.3 && !dood) { scene.remove(m.groep); piraatMunt = null; pakPiraatToken(); return; }
    if (m.tijd <= 0 || !gestart) { scene.remove(m.groep); piraatMunt = null; toonPopup('💎 The Mythic Bolt faded away... next time!', '#94a3b8'); }
}, 50);
/** 💎 GEVONDEN! De hele shop is van jou */
function pakPiraatToken() {
    opslag.piraatToken = true;
    Object.entries(SPELER_SKINS).forEach(([id, k]) => { if (k.prijs && !opslag.spelerSkins.includes(id)) opslag.spelerSkins.push(id); });
    Object.entries(BOB_SKINS).forEach(([id, k]) => { if (k.prijs && !opslag.bobSkins.includes(id)) opslag.bobSkins.push(id); });
    Object.entries(LASER_KLEUREN).forEach(([id, k]) => { if (k.prijs && !opslag.fx.lasers.includes(id)) opslag.fx.lasers.push(id); });
    Object.entries(KILL_FX).forEach(([id, k]) => { if (k.prijs && !opslag.fx.kills.includes(id)) opslag.fx.kills.push(id); });
    Object.keys(VORM_SKINS).forEach(id => { if (!VORM_SKINS[id].seizoenPas && !VORM_SKINS[id].dev && !opslag.vormSkins.includes(id)) opslag.vormSkins.push(id); });   // (battle pass-skins niet: die verdien je in de pass)
    if (typeof WAPENS !== 'undefined' && typeof UPGRADE_MAX !== 'undefined') { opslag.upgrades = opslag.upgrades || {}; Object.keys(WAPENS).forEach(w => { opslag.upgrades[w] = UPGRADE_MAX; }); }
    if (!opslag.pas.gekocht) { opslag.pas.gekocht = true; if (typeof pasBeloningen === 'function') pasBeloningen(); }
    bewaar();
    toonBanner('💎 MYTHIC BOLT!!!', 'THE WHOLE SHOP IS YOURS! (1 IN 10,000)');
    geluid('golf');
    for (let i = 0; i < 6; i++) setTimeout(() => vonken(camera.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, 1, (Math.random() - 0.5) * 4)), ['#facc15', '#f472b6', '#22d3ee'][i % 3], 30, 8), i * 250);
    if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
}

// ---------------------------------------------------------------------
// 🔨 de modellen bouwen (alle robots kijken naar -z, hun voeten staan op y = 0)
// ---------------------------------------------------------------------
function maakVormModel(id, kleur) {
    const g = new THREE.Group(), benen = [];
    const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.5, roughness: 0.45, ...extra });
    const gloei = c => new THREE.MeshBasicMaterial({ color: c });
    const deel = (geo, m, x, y, z, ouder = g) => { const d = new THREE.Mesh(geo, m); d.position.set(x, y, z); d.castShadow = true; ouder.add(d); return d; };
    const been = (x, m, lengte = 0.75, breed = 0.22) => {   // een been dat om de heup draait (zo kan hij lopen)
        const heup = new THREE.Group(); heup.position.set(x, lengte + 0.05, 0); g.add(heup);
        deel(new THREE.BoxGeometry(breed, lengte, breed), m, 0, -lengte / 2, 0, heup);
        deel(new THREE.BoxGeometry(breed + 0.06, 0.1, breed + 0.2), m, 0, -lengte, -0.06, heup);
        benen.push({ heup, kant: Math.sign(x) || 1 });
        return heup;
    };
    if (id === 'tank') {
        const groen = mat(kleur || '#4d7c0f'), donker = mat('#1c1917');
        const rups = new THREE.Group(); g.add(rups); g.userData.onderstel = [rups];
        [-0.55, 0.55].forEach(x => { deel(new THREE.BoxGeometry(0.35, 0.45, 1.3), donker, x, 0.23, 0, rups); for (let i = -2; i <= 2; i++) deel(new THREE.CylinderGeometry(0.16, 0.16, 0.38, 10), mat('#57534e'), x, 0.2, i * 0.26, rups).rotation.z = Math.PI / 2; });
        deel(new THREE.BoxGeometry(1.0, 0.7, 1.0), groen, 0, 0.8, 0);
        const toren = deel(new THREE.CylinderGeometry(0.38, 0.45, 0.4, 14), groen, 0, 1.35, 0);
        deel(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 10), donker, 0, 1.38, -0.6).rotation.x = Math.PI / 2;
        deel(new THREE.BoxGeometry(0.4, 0.08, 0.05), gloei('#facc15'), 0, 1.45, -0.42);
        toren.userData.toren = true;
    } else if (id === 'ninja') {
        const zwart = mat(kleur || '#111827', { roughness: 0.6 }), rood = gloei('#ef4444');
        been(-0.15, zwart, 0.8, 0.16); been(0.15, zwart, 0.8, 0.16);
        deel(new THREE.BoxGeometry(0.5, 0.65, 0.3), zwart, 0, 1.2, 0);
        deel(new THREE.BoxGeometry(0.52, 0.08, 0.32), rood, 0, 0.95, 0);                    // rode band
        deel(new THREE.SphereGeometry(0.22, 14, 12), zwart, 0, 1.7, 0);
        deel(new THREE.BoxGeometry(0.36, 0.06, 0.1), rood, 0, 1.72, -0.18);                // rood vizier
        const zwaard = deel(new THREE.BoxGeometry(0.05, 0.9, 0.03), mat('#e5e7eb', { metalness: 0.9 }), 0.18, 1.35, 0.2); zwaard.rotation.z = 0.6;   // zwaard op de rug
        deel(new THREE.BoxGeometry(0.16, 0.05, 0.05), mat('#78350f'), 0.38, 1.05, 0.2).rotation.z = 0.6;
        [-0.32, 0.32].forEach(x => deel(new THREE.BoxGeometry(0.12, 0.5, 0.12), zwart, x, 1.2, 0));
    } else if (id === 'piraat') {
        const bruin = mat(kleur || '#78350f'), metaal = mat('#9ca3af', { metalness: 0.8 }), zwart = mat('#111827');
        been(-0.17, bruin); const hout = been(0.17, mat('#a16207'), 0.75, 0.1);              // houten been!
        deel(new THREE.BoxGeometry(0.62, 0.7, 0.4), bruin, 0, 1.15, 0);
        deel(new THREE.BoxGeometry(0.64, 0.1, 0.42), mat('#111827'), 0, 0.9, 0);             // riem
        deel(new THREE.BoxGeometry(0.12, 0.1, 0.05), gloei('#facc15'), 0, 0.9, -0.22);       // gouden gesp
        deel(new THREE.BoxGeometry(0.42, 0.38, 0.38), metaal, 0, 1.72, 0);                   // hoofd
        deel(new THREE.BoxGeometry(0.12, 0.1, 0.03), zwart, -0.1, 1.76, -0.2);               // ooglapje
        deel(new THREE.BoxGeometry(0.44, 0.02, 0.02), zwart, 0, 1.8, -0.2);
        deel(new THREE.SphereGeometry(0.05, 8, 8), gloei('#22d3ee'), 0.1, 1.76, -0.2);       // het andere oog gloeit
        deel(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 3), zwart, 0, 1.94, 0).rotation.y = Math.PI;   // driehoekige piratenhoed
        deel(new THREE.ConeGeometry(0.24, 0.25, 3), zwart, 0, 2.08, 0);
        deel(new THREE.BoxGeometry(0.1, 0.08, 0.02), gloei('#f5f5f4'), 0, 2.05, -0.17);      // doodshoofdje op de hoed
        deel(new THREE.BoxGeometry(0.12, 0.5, 0.12), bruin, -0.4, 1.15, 0);
        const haak = deel(new THREE.TorusGeometry(0.1, 0.025, 6, 12, Math.PI * 1.4), metaal, 0.42, 0.82, -0.05); haak.rotation.y = Math.PI / 2;   // haak
        deel(new THREE.BoxGeometry(0.12, 0.4, 0.12), bruin, 0.42, 1.2, 0);
    } else if (id === 'ridder') {
        const zilver = mat(kleur || '#d1d5db', { metalness: 0.9, roughness: 0.25 }), rood = mat('#b91c1c');
        been(-0.17, zilver); been(0.17, zilver);
        deel(new THREE.BoxGeometry(0.66, 0.72, 0.42), zilver, 0, 1.15, 0);
        deel(new THREE.BoxGeometry(0.3, 0.3, 0.02), rood, 0, 1.2, -0.22);                     // rood kruis-schildje op de borst
        deel(new THREE.CylinderGeometry(0.24, 0.24, 0.45, 14), zilver, 0, 1.75, 0);           // helm
        deel(new THREE.BoxGeometry(0.34, 0.04, 0.02), gloei('#22d3ee'), 0, 1.76, -0.24);      // kijkspleet
        const pluim = deel(new THREE.ConeGeometry(0.08, 0.5, 8), rood, 0, 2.15, 0.05); pluim.rotation.x = 0.4;
        deel(new THREE.BoxGeometry(0.06, 0.62, 0.5), mat('#1d4ed8', { metalness: 0.4 }), -0.45, 1.15, -0.05);   // schild
        deel(new THREE.BoxGeometry(0.07, 0.3, 0.06), gloei('#facc15'), -0.49, 1.15, -0.05);
        deel(new THREE.BoxGeometry(0.12, 0.5, 0.12), zilver, 0.4, 1.15, 0);
    } else if (id === 'alien') {
        const groen = mat(kleur || '#16a34a'), paars = mat('#7c3aed');
        been(-0.16, paars, 0.7, 0.18); been(0.16, paars, 0.7, 0.18);
        deel(new THREE.SphereGeometry(0.4, 16, 12), groen, 0, 1.05, 0).scale.set(1, 0.9, 0.8);
        deel(new THREE.CylinderGeometry(0.3, 0.38, 0.1, 18), mat('#334155', { metalness: 0.8 }), 0, 1.42, 0);
        deel(new THREE.SphereGeometry(0.34, 18, 14), new THREE.MeshStandardMaterial({ color: '#a5f3fc', transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 1.7, 0);   // glazen koepel
        deel(new THREE.SphereGeometry(0.14, 12, 10), mat('#4ade80'), 0, 1.62, 0);              // het kleine alientje
        [-0.06, 0.06].forEach(x => deel(new THREE.SphereGeometry(0.04, 8, 8), gloei('#111827'), x, 1.66, -0.12));
        [-0.15, 0.15].forEach(x => { const a = deel(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), mat('#e5e7eb'), x, 2.1, 0); a.rotation.z = -x * 2; deel(new THREE.SphereGeometry(0.05, 8, 8), gloei('#f472b6'), x * 1.6, 2.28, 0); });
    } else if (id === 'dino') {
        const groen = mat(kleur || '#15803d'), oranje = mat('#ea580c'), wit = mat('#f5f5f4');
        been(-0.22, groen, 0.65, 0.26); been(0.22, groen, 0.65, 0.26);
        deel(new THREE.BoxGeometry(0.7, 0.75, 0.9), groen, 0, 1.05, 0.1);
        const kop = deel(new THREE.BoxGeometry(0.5, 0.42, 0.7), groen, 0, 1.65, -0.45);
        deel(new THREE.BoxGeometry(0.46, 0.12, 0.6), groen, 0, 1.36, -0.5);                   // onderkaak
        for (let i = 0; i < 4; i++) deel(new THREE.ConeGeometry(0.03, 0.08, 4), wit, -0.18 + i * 0.12, 1.43, -0.75).rotation.x = Math.PI;   // tanden
        [-0.15, 0.15].forEach(x => deel(new THREE.SphereGeometry(0.05, 8, 8), gloei('#facc15'), x, 1.75, -0.8));
        for (let i = 0; i < 4; i++) deel(new THREE.ConeGeometry(0.08, 0.22, 4), oranje, 0, 1.5 - i * 0.1, 0.25 + i * 0.18);   // stekels
        const staart = deel(new THREE.ConeGeometry(0.2, 0.9, 8), groen, 0, 0.8, 0.85); staart.rotation.x = -1.2;
        [-0.36, 0.36].forEach(x => deel(new THREE.BoxGeometry(0.1, 0.25, 0.1), groen, x, 1.2, -0.3));   // kleine armpjes
        kop.userData.kop = true;
    } else if (id === 'dev') {   // 💻 DEV BOT: zwart met groene neonranden en een monitor als hoofd, met </> erop
        const zwart = mat(kleur || '#0a0a0a', { metalness: 0.7, roughness: 0.3 }), groen = gloei('#22c55e');
        been(-0.16, zwart, 0.75, 0.18); been(0.16, zwart, 0.75, 0.18);
        deel(new THREE.BoxGeometry(0.6, 0.66, 0.38), zwart, 0, 1.15, 0);
        [[-0.31, 1.15], [0.31, 1.15]].forEach(([x, y]) => deel(new THREE.BoxGeometry(0.03, 0.66, 0.4), groen, x, y, 0));   // groene randen
        deel(new THREE.BoxGeometry(0.62, 0.03, 0.4), groen, 0, 0.83, 0);
        deel(new THREE.BoxGeometry(0.7, 0.5, 0.12), zwart, 0, 1.76, 0);                       // de monitor
        const doek = document.createElement('canvas'); doek.width = 128; doek.height = 90;
        const c = doek.getContext('2d'); c.fillStyle = '#021a0b'; c.fillRect(0, 0, 128, 90); c.fillStyle = '#4ade80'; c.font = 'bold 44px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('</>', 64, 48);
        deel(new THREE.PlaneGeometry(0.62, 0.42), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(doek) }), 0, 1.76, -0.065).rotation.y = Math.PI;
        deel(new THREE.BoxGeometry(0.12, 0.14, 0.06), zwart, 0, 1.46, 0);                     // de voet van de monitor
        deel(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), mat('#52525b'), 0.25, 2.12, 0);
        deel(new THREE.SphereGeometry(0.05, 8, 8), groen, 0.25, 2.28, 0);
        [-0.4, 0.4].forEach(x => deel(new THREE.BoxGeometry(0.13, 0.48, 0.13), zwart, x, 1.15, 0));
        const ring = deel(new THREE.TorusGeometry(0.55, 0.015, 6, 40), groen, 0, 1.15, 0); ring.rotation.x = Math.PI / 2;   // een ring van code om hem heen
    } else if (id === 'riftHunter') {   // 🎯 RIFT HUNTER: capuchon, lange jas, vizier, scanner en een rift-kristal op zijn rug
        const jas = mat(kleur || '#1e293b', { roughness: 0.7 }), donker = mat('#020617'), cyaan = gloei('#22d3ee'), paars = gloei('#c084fc');
        been(-0.14, donker, 0.82, 0.16); been(0.14, donker, 0.82, 0.16);
        deel(new THREE.BoxGeometry(0.52, 0.7, 0.32), jas, 0, 1.22, 0);
        const slip = deel(new THREE.CylinderGeometry(0.3, 0.42, 0.55, 8, 1, true), new THREE.MeshStandardMaterial({ color: '#0f172a', side: THREE.DoubleSide, roughness: 0.8 }), 0, 0.72, 0.02);   // de lange jas
        slip.castShadow = true;
        deel(new THREE.BoxGeometry(0.54, 0.06, 0.34), cyaan, 0, 0.98, 0);                      // gloeiende riem
        deel(new THREE.SphereGeometry(0.21, 14, 12), donker, 0, 1.72, 0);                       // hoofd
        const kap = deel(new THREE.ConeGeometry(0.3, 0.55, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#0f172a', side: THREE.DoubleSide, roughness: 0.8 }), 0, 1.86, 0.04); kap.rotation.x = 0.25;   // capuchon
        deel(new THREE.BoxGeometry(0.32, 0.06, 0.06), cyaan, 0, 1.72, -0.2);                   // vizier
        [-0.33, 0.33].forEach(x => deel(new THREE.BoxGeometry(0.12, 0.5, 0.12), jas, x, 1.2, 0));
        deel(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 10), mat('#334155', { metalness: 0.9 }), 0.36, 0.98, -0.12).rotation.x = Math.PI / 2;   // scanner op zijn arm
        const ring = deel(new THREE.TorusGeometry(0.1, 0.02, 6, 16), cyaan, 0.36, 0.98, -0.34); ring.userData.draai = true;
        const kristal = deel(new THREE.OctahedronGeometry(0.16, 0), paars, 0, 1.3, 0.28); kristal.scale.y = 1.6;   // het rift-kristal op zijn rug
        deel(new THREE.TorusGeometry(0.2, 0.015, 6, 20), paars, 0, 1.3, 0.28);
    } else if (id === 'evilbob') {   // 😈 EVIL BOB: Bob, maar dan gemeen
        const zwart = mat(kleur || '#18181b', { metalness: 0.8, roughness: 0.3 }), rood = gloei('#ef4444');
        been(-0.16, zwart, 0.7, 0.2); been(0.16, zwart, 0.7, 0.2);
        deel(new THREE.BoxGeometry(0.62, 0.6, 0.42), zwart, 0, 1.05, 0);
        deel(new THREE.SphereGeometry(0.1, 12, 10), rood, 0, 1.08, -0.22);                     // rode kern
        deel(new THREE.BoxGeometry(0.78, 0.6, 0.62), zwart, 0, 1.68, 0);                       // groot hoofd (net als Bob)
        [-1, 1].forEach(k => { const oog = deel(new THREE.BoxGeometry(0.2, 0.07, 0.03), rood, k * 0.17, 1.74, -0.32); oog.rotation.z = k * 0.35; });   // boze ogen
        for (let i = 0; i < 5; i++) deel(new THREE.BoxGeometry(0.05, i % 2 ? 0.08 : 0.04, 0.03), gloei('#fca5a5'), -0.12 + i * 0.06, 1.54, -0.32);   // gemene grijns
        deel(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6), mat('#52525b'), 0, 2.1, 0);
        deel(new THREE.SphereGeometry(0.07, 10, 10), rood, 0, 2.25, 0);                        // rode antenne
        [-0.42, 0.42].forEach(x => { deel(new THREE.BoxGeometry(0.16, 0.45, 0.16), zwart, x, 1.05, 0); deel(new THREE.ConeGeometry(0.07, 0.22, 6), rood, x, 1.38, 0); });   // armen met stekels
    } else {   // 'standaard' (voor vrienden in de lobby): een simpel robotje in hun kleur
        const k = mat(kleur || '#94a3b8');
        been(-0.17, k); been(0.17, k);
        deel(new THREE.BoxGeometry(0.62, 0.7, 0.4), k, 0, 1.15, 0);
        deel(new THREE.BoxGeometry(0.4, 0.34, 0.36), mat('#1f2937'), 0, 1.7, 0);
        deel(new THREE.BoxGeometry(0.3, 0.07, 0.02), gloei('#22d3ee'), 0, 1.72, -0.19);
        [-0.42, 0.42].forEach(x => deel(new THREE.BoxGeometry(0.14, 0.5, 0.14), k, x, 1.15, 0));
    }
    g.userData.benen = benen;
    if (!g.userData.onderstel) g.userData.onderstel = benen.map(b => b.heup);   // wat weg moet als je andere benen kiest
    return g;
}

// 🔧 de onderdelen uit de ROBOT-BOUWER (SHOP → BUILD) op elke skin: [hoogte van de bovenkant van het hoofd, hoofd naar voren]
const VORM_KOP = { dev: [2.02, 0], riftHunter: [2.05, 0], evilbob: [2.0, 0], standaard: [1.88, 0], tank: [1.58, 0], ninja: [1.93, 0], piraat: [2.2, 0], ridder: [1.98, 0], alien: [2.05, 0], dino: [1.87, -0.45] };
function bouwOpVorm(model, id) {
    (model.userData.bouwKopie || []).forEach(d => model.remove(d));
    model.userData.bouwKopie = [];
    if (typeof bouwDelen === 'undefined') return;
    const keuze = opslag.bouw || { hoofd: 'standaard', benen: 'benen' };
    const [kopY, kopZ] = VORM_KOP[id] || [1.9, 0];
    const kop = bouwDelen.hoofd[keuze.hoofd];
    if (kop) {   // een kopie van het hoofd-onderdeel, op de juiste hoogte voor deze skin (de bouwer is gemaakt voor een hoofd op 2.0 meter)
        const kopie = kop.clone(); kopie.visible = true; kopie.position.set(0, kopY - 2.0, kopZ);
        model.add(kopie); model.userData.bouwKopie.push(kopie);
    }
    const benen = bouwDelen.benen[keuze.benen];
    (model.userData.onderstel || []).forEach(o => { o.visible = !benen; });   // andere benen gekozen? dan gaan de eigen benen van de skin weg
    if (benen) { const kopie = benen.clone(); kopie.visible = true; model.add(kopie); model.userData.bouwKopie.push(kopie); }
}
// verander je iets in de bouwer? dan krijgen alle skins het meteen ook
if (typeof kiesBouw === 'function') {
    const oud = kiesBouw;
    kiesBouw = function (soort, id) { oud(soort, id); Object.entries(vormModellen).forEach(([vid, m]) => bouwOpVorm(m, vid)); };
}
/** de benen laten lopen (stap = een teller die omhoog gaat als je loopt) */
function loopAnimatie(model, loopt, stap) {
    (model.userData.benen || []).forEach(b => { b.heup.rotation.x = loopt ? Math.sin(stap + (b.kant > 0 ? Math.PI : 0)) * 0.55 : 0; });
}

// ---------------------------------------------------------------------
// 🎮 in het spel: in third person zie je je vorm-skin in plaats van de gewone robot
// ---------------------------------------------------------------------
const vormModellen = {};
function vormVan(id) { if (!vormModellen[id]) { vormModellen[id] = maakVormModel(id); bouwOpVorm(vormModellen[id], id); vormModellen[id].visible = false; scene.add(vormModellen[id]); } return vormModellen[id]; }
let vormStap = 0, vormVorige = null;
function vormModel() {
    const id = vroegeToegang() ? opslag.gekozen.vorm : 'standaard';   // 🔒
    Object.entries(vormModellen).forEach(([k, m]) => { if (k !== id) m.visible = false; });
    if (id === 'standaard' || !spelerRobot.visible || (typeof isNova === 'function' && isNova())) { if (vormModellen[id]) vormModellen[id].visible = false; return; }
    const m = vormVan(id);
    spelerRobot.visible = false;
    m.visible = true;
    m.position.copy(spelerRobot.position);
    m.rotation.y = draaiing;
    const loopt = vormVorige && Math.hypot(m.position.x - vormVorige.x, m.position.z - vormVorige.z) > 0.01;
    if (loopt) vormStap += 0.25;
    loopAnimatie(m, loopt, vormStap);
    vormVorige = m.position.clone();
}

// ---------------------------------------------------------------------
// 🔄 DE DAGELIJKSE SHOP
// ---------------------------------------------------------------------
/** alles wat in de dagelijkse shop kan liggen: { soort, id, naam, prijs, munt } */
function shopPool() {
    const pool = [];
    Object.entries(VORM_SKINS).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'vorm', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    Object.entries(SPELER_SKINS).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'kleur', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    Object.entries(BOB_SKINS).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'bob', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    Object.entries(KILL_FX).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'kill', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    Object.entries(LASER_KLEUREN).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'laser', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    if (typeof WAPEN_SKINS !== 'undefined') Object.entries(WAPEN_SKINS).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'wapen', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    if (typeof EMOTE_PRIJS !== 'undefined') Object.entries(EMOTE_PRIJS).forEach(([nr, prijs]) => pool.push({ soort: 'emote', id: nr, naam: DANS_NAMEN[nr].slice(DANS_NAMEN[nr].indexOf(' ') + 1), prijs, munt: 'bolt' }));   // 🕺
    return pool;
}
/** "willekeurig", maar voor iedereen op dezelfde dag hetzelfde (een "seed" = een startgetal) */
function dagRandom(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
function dagShop() {
    const dag = vandaagNr(), r = dagRandom(dag * 7 + 3), pool = shopPool();
    const vormen = pool.filter(p => p.soort === 'vorm').sort(() => r() - 0.5).slice(0, 2);   // altijd 2 echte skins
    const wapens = pool.filter(p => p.soort === 'wapen').sort(() => r() - 0.5).slice(0, 1);  // altijd 1 wapenskin
    const emotes = pool.filter(p => p.soort === 'emote').sort(() => r() - 0.5).slice(0, 1);  // altijd 1 emote 🕺
    const rest = pool.filter(p => !['vorm', 'wapen', 'emote'].includes(p.soort)).sort(() => r() - 0.5).slice(0, DAGSHOP_PLEKKEN - 3 - emotes.length);
    return [...vormen, ...wapens, ...emotes, ...rest];
}
function heeftItem(it) {
    if (it.soort === 'vorm') return opslag.vormSkins.includes(it.id);
    if (it.soort === 'kleur') return opslag.spelerSkins.includes(it.id);
    if (it.soort === 'bob') return opslag.bobSkins.includes(it.id);
    if (it.soort === 'kill') return opslag.fx.kills.includes(it.id);
    if (it.soort === 'laser') return opslag.fx.lasers.includes(it.id);
    if (it.soort === 'wapen') return (opslag.wapenSkins || []).includes(it.id);
    if (it.soort === 'emote') return (opslag.emotes || []).includes(Number(it.id));
    if (it.soort === 'sidekick') return (opslag.sidekicks || []).includes(it.id);   // 🐾
    return false;
}
function koopItem(soort, id) {
    const it = dagShop().find(x => x.soort === soort && x.id === id);
    if (!it || heeftItem(it)) return;
    if (opslag.bolts < it.prijs) return;
    opslag.bolts -= it.prijs;
    if (soort === 'vorm') opslag.vormSkins.push(id);
    if (soort === 'kleur') opslag.spelerSkins.push(id);
    if (soort === 'bob') opslag.bobSkins.push(id);
    if (soort === 'kill') opslag.fx.kills.push(id);
    if (soort === 'laser') opslag.fx.lasers.push(id);
    if (soort === 'wapen') opslag.wapenSkins.push(id);
    if (soort === 'sidekick') { opslag.sidekicks.push(id); if (!opslag.gekozen.sidekick) opslag.gekozen.sidekick = id; }   // 🐾 (en meteen mee als je er nog geen had)
    if (soort === 'emote') { opslag.emotes.push(Number(id)); if (opslag.gekozen.emotes.length < MAX_IN_WIEL) opslag.gekozen.emotes.push(Number(id)); }   // 🕺 (en meteen in je wiel als er plek is)
    bewaar(); geluid('powerup');
    toonPopup(`✅ ${it.naam.toUpperCase()} IS YOURS! Equip it in the 🎒 LOCKER`, '#4ade80');
    tekenShop();
    if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
}
function tijdTotMorgen() { const nu = new Date(), morgen = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + 1); const s = Math.floor((morgen - nu) / 1000); return `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m`; }
const SOORT_LABEL = { vorm: '🤖 SKIN', kleur: '🎨 COLOR', bob: '💚 BOB', kill: '💥 KILL FX', laser: '🔫 LASER', wapen: '🔫 WEAPON SKIN', emote: '🕺 EMOTE' };
const VORM_ICOON = { dev: '💻', riftHunter: '🎯', evilbob: '😈', tank: '🛡️', ninja: '🥷', piraat: '🏴‍☠️', ridder: '⚔️', alien: '👽', dino: '🦖', standaard: '🤖' };
/** de HTML van het tabblad DAILY SHOP */
function dagShopHtml() {
    const items = dagShop();
    return `<div class="tabInhoud"><div class="dagKop">🔄 NEW ITEMS IN <b>${tijdTotMorgen()}</b></div><div class="kaartjes dagRaster">` + items.map(it => {
        const heb = heeftItem(it), geld = opslag.bolts, teken = '⚙️';
        let plaatje = '';
        if (it.soort === 'vorm') plaatje = `<div class="dagIcoon">${VORM_ICOON[it.id]}</div>`;
        else if (it.soort === 'kleur') { const k = SPELER_SKINS[it.id]; plaatje = `<div class="skinVoorbeeld" style="background: linear-gradient(135deg, ${k.metaal}, ${k.donker});"><i style="top:18px;background:${k.accent};box-shadow:0 0 8px ${k.accent}"></i><i style="top:32px;background:${k.kleur}"></i></div>`; }
        else if (it.soort === 'bob') { const k = BOB_SKINS[it.id]; plaatje = `<div class="skinVoorbeeld" style="background: linear-gradient(135deg, ${k.lijf}, ${k.donker});"></div>`; }
        else if (it.soort === 'laser') plaatje = `<div class="skinVoorbeeld" style="background:#020617;display:flex;align-items:center;justify-content:center"><i style="position:static;width:80%;height:6px;background:${LASER_KLEUREN[it.id].voorbeeld};box-shadow:0 0 10px ${LASER_KLEUREN[it.id].kleur === 'regenboog' ? '#fff' : LASER_KLEUREN[it.id].kleur}"></i></div>`;
        else if (it.soort === 'wapen') plaatje = wapenVoorbeeld(it.id);
        else if (it.soort === 'emote') plaatje = `<div class="dagIcoon">${EMOTES[it.id]}</div>`;
        else if (it.soort === 'sidekick') plaatje = `<div class="dagIcoon">${SIDEKICKS[it.id].icoon}</div>`;   // 🐾
        else plaatje = `<div class="dagIcoon">${(KILL_FX[it.id] || { icoon: it.icoon || '🎁' }).icoon}</div>`;   // (⏱️ het admin panel heeft zijn eigen icoon)
        return `<div class="skinKaart dagKaart ${it.soort === 'vorm' ? 'episch' : ''}"><small>${SOORT_LABEL[it.soort]}</small>${plaatje}<b>${it.naam}</b>
            ${heb ? '<button class="skinKnop kies" disabled>✅ OWNED</button>' : `<button class="skinKnop koop" data-dagkoop="${it.soort}:${it.id}" ${geld < it.prijs ? 'disabled' : ''}>${teken} ${it.prijs}</button>`}</div>`;
    }).join('') + feestKaarten() + `</div><div style="color:#94a3b8;font-size:13px;margin-top:8px">💎 Rumor says some robots drop a MYTHIC BOLT (1 in 10,000)... and then the WHOLE shop is free! Bolts are in-game only, never real money.</div></div>`;
}
/** 🎄 gratis feestdagskins (alleen tijdens het feest) staan er als extra kaarten bij */
function feestKaarten() {
    if (typeof feestBezig !== 'function') return '';
    const kaarten = [];
    Object.entries(SPELER_SKINS).forEach(([id, k]) => { if (k.feest && feestBezig(k.feest) && !opslag.spelerSkins.includes(id)) kaarten.push(['speler', id, k, `background: linear-gradient(135deg, ${k.metaal}, ${k.donker});`]); });
    Object.entries(BOB_SKINS).forEach(([id, k]) => { if (k.feest && feestBezig(k.feest) && !opslag.bobSkins.includes(id)) kaarten.push(['bob', id, k, `background: linear-gradient(135deg, ${k.lijf}, ${k.donker});`]); });
    return kaarten.map(([lijst, id, k, stijl]) => `<div class="skinKaart dagKaart episch"><small>${feestInfo(k.feest)[2]} ${feestInfo(k.feest)[1].toUpperCase()} • FREE</small><div class="skinVoorbeeld" style="${stijl}"></div><b>${k.naam}</b><button class="skinKnop koop" data-feest="${lijst}:${id}">🎁 CLAIM FREE</button></div>`).join('');
}
/** een plaatje van een wapenskin (een kanonnetje in die kleur) */
function wapenVoorbeeld(id) {
    const s = WAPEN_SKINS[id] || {}, kleur = s.regenboog ? 'linear-gradient(90deg,#ef4444,#f97316,#fde047,#4ade80,#22d3ee,#a855f7)' : (s.kleur || '#94a3b8');
    return `<div class="dagIcoon" style="gap:0"><div style="width:62px;height:16px;border-radius:4px;background:${kleur};box-shadow:0 0 10px ${s.gloed || 'rgba(255,255,255,0.2)'}"></div><div style="width:14px;height:22px;border-radius:3px;background:${kleur};margin-top:14px;margin-left:-58px"></div></div>`;
}
/** de HTML van het tabblad SKINS (de vorm-skins die je hebt: kiezen) */
function vormSkinsHtml() {
    return `<div class="kaartjes tabInhoud">` + Object.entries(VORM_SKINS).map(([id, s]) => {
        const heb = opslag.vormSkins.includes(id), aan = opslag.gekozen.vorm === id;
        const knop = heb ? (aan ? '<button class="skinKnop kies" disabled>✅ EQUIPPED</button>' : `<button class="skinKnop kies" data-vormkies="${id}">EQUIP</button>`) : (s.dev ? '<button class="skinKnop kies" disabled>💻 DEV CODE ONLY</button>' : s.seizoenPas ? '<button class="skinKnop kies" disabled>🎟️ SEASON 1 PASS</button>' : '<button class="skinKnop kies" disabled>🔄 IN THE DAILY SHOP</button>');
        return `<div class="skinKaart ${aan ? 'gekozen' : ''} ${id !== 'standaard' ? 'episch' : ''}"><div class="dagIcoon">${VORM_ICOON[id]}</div><b>${s.naam}</b><small style="color:#94a3b8">${s.uitleg}</small>${knop}</div>`;
    }).join('') + `</div>`;
}
function shopExtraKnoppen(vak) {
    vak.querySelectorAll('[data-dagkoop]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); koopItem(...k.dataset.dagkoop.split(':')); }));
    vak.querySelectorAll('[data-vormkies]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); opslag.gekozen.vorm = k.dataset.vormkies; bewaar(); geluid('raak'); tekenShop(); }));
}
const dagStijl = document.createElement('style');
dagStijl.textContent = `.dagKop { font-family: 'Orbitron'; letter-spacing: 2px; color: #cbd5e1; margin-bottom: 8px; } .dagKop b { color: #fbbf24; }
    .dagIcoon { font-size: 54px; height: 70px; display: flex; align-items: center; justify-content: center; }
    .skinKaart.episch { border-color: #fbbf24 !important; background: linear-gradient(160deg, rgba(251, 191, 36, 0.18), rgba(15, 23, 42, 0.8)) !important; }
    .dagKaart small { font-family: 'Orbitron'; font-size: 9px; letter-spacing: 2px; color: #94a3b8; }
    .tokens { color: #fbbf24; font-family: 'Orbitron'; font-weight: 700; letter-spacing: 2px; }`;
document.head.appendChild(dagStijl);
