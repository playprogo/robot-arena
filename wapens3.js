'use strict';
// =====================================================================
// 🔫 WAPENS 3: 16 NIEUWE WAPENS + jouw LOADOUT van 6 wapens
// - 8 wapens speel je vrij door gewoon te spelen (je speler-level ⭐)
// - 8 wapens krijg je met de SEASON PASS 🎟️ (4 per maand, ze wisselen elke maand)
// - In de LOCKER (tab 🔫 LOADOUT) kies je welke 6 wapens je meeneemt (toets 1-6)
// =====================================================================

// 📦 de nieuwe wapens. effect = wat er extra gebeurt als je een robot raakt
// level = vrijspelen op dat speler-level, pas = 'A' of 'B' (de pass van even of oneven maanden)
const NIEUWE_WAPENS = {
    smg:      { naam: 'BUZZ SMG',        icoon: '🐝', vuur: 0.06, schade: 0.35, kogels: 1, spreiding: 0.04,  kleur: '#facc15', bereik: 45, vsSchade: 4,  level: 2,  vorm: 'kort' },
    burst:    { naam: 'BURST RIFLE',     icoon: '🔫', vuur: 0.38, schade: 1.1,  kogels: 3, spreiding: 0.015, kleur: '#38bdf8', bereik: 65, vsSchade: 11, level: 3,  vorm: 'lang' },
    ijs:      { naam: 'FREEZE RAY',      icoon: '❄️', vuur: 0.12, schade: 0.45, kogels: 1, spreiding: 0,     kleur: '#a5f3fc', bereik: 35, vsSchade: 5,  level: 4,  vorm: 'ring', effect: 'ijs' },
    revolver: { naam: 'HAND CANNON',     icoon: '🤠', vuur: 0.65, schade: 3.2,  kogels: 1, spreiding: 0,     kleur: '#fbbf24', bereik: 70, vsSchade: 34, level: 5,  vorm: 'kort' },
    ster:     { naam: 'NINJA STARS',     icoon: '✴️', vuur: 0.32, schade: 1,    kogels: 3, spreiding: 0.06,  kleur: '#e2e8f0', bereik: 40, vsSchade: 10, level: 6,  vorm: 'bol' },
    zuur:     { naam: 'ACID SPLASHER',   icoon: '🧪', vuur: 0.2,  schade: 0.5,  kogels: 2, spreiding: 0.05,  kleur: '#84cc16', bereik: 22, vsSchade: 6,  level: 8,  vorm: 'breed', effect: 'brand' },
    sonic:    { naam: 'SONIC BLASTER',   icoon: '🔊', vuur: 0.8,  schade: 0.7,  kogels: 6, spreiding: 0.12,  kleur: '#f472b6', bereik: 16, vsSchade: 8,  level: 10, vorm: 'breed', duw: 6 },
    tesla:    { naam: 'TESLA COIL',      icoon: '🌩️', vuur: 0.35, schade: 1.2,  kogels: 1, spreiding: 0,     kleur: '#60a5fa', bereik: 30, vsSchade: 14, level: 12, vorm: 'ring', effect: 'keten' },
    plasma:   { naam: 'PLASMA RIFLE',    icoon: '🟣', vuur: 0.15, schade: 0.9,  kogels: 1, spreiding: 0.01,  kleur: '#d946ef', bereik: 60, vsSchade: 9,  pas: 'A', vorm: 'lang' },
    granaat:  { naam: 'GRENADE LAUNCHER', icoon: '💣', vuur: 0.9, schade: 2.5,  kogels: 1, spreiding: 0,     kleur: '#fb7185', bereik: 50, vsSchade: 30, pas: 'A', vorm: 'dik', effect: 'boem' },
    leech:    { naam: 'LIFE LEECH',      icoon: '💚', vuur: 0.18, schade: 0.6,  kogels: 1, spreiding: 0,     kleur: '#4ade80', bereik: 30, vsSchade: 7,  pas: 'A', vorm: 'ring', effect: 'leech' },
    popper:   { naam: 'PARTY POPPER',    icoon: '🎉', vuur: 0.7,  schade: 0.7,  kogels: 10, spreiding: 0.11, kleur: '#f9a8d4', bereik: 17, vsSchade: 8,  pas: 'A', vorm: 'breed', effect: 'confetti', duw: 1.5 },
    bubbel:   { naam: 'BUBBLE BLASTER',  icoon: '🫧', vuur: 0.4,  schade: 0.8,  kogels: 1, spreiding: 0,     kleur: '#7dd3fc', bereik: 35, vsSchade: 8,  pas: 'B', vorm: 'bol', effect: 'bubbel' },
    zwartgat: { naam: 'BLACK HOLE GUN',  icoon: '🕳️', vuur: 1.2,  schade: 2,    kogels: 1, spreiding: 0,     kleur: '#a855f7', bereik: 45, vsSchade: 22, pas: 'B', vorm: 'dik', effect: 'zuig' },
    laser:    { naam: 'BEAM LASER',      icoon: '🔦', vuur: 0.05, schade: 0.28, kogels: 1, spreiding: 0,     kleur: '#ef4444', bereik: 95, vsSchade: 3,  pas: 'B', vorm: 'lang' },
    goud:     { naam: 'GOLDEN BLASTER',  icoon: '🌟', vuur: 1.6,  schade: 9,    kogels: 1, spreiding: 0,     kleur: '#fde047', bereik: 90, vsSchade: 70, pas: 'B', vorm: 'lang', effect: 'goud' }
};
Object.entries(NIEUWE_WAPENS).forEach(([id, w]) => { WAPENS[id] = w; DUW_WAPEN[id] = w.duw || 0.5; });   // in de grote wapenlijst erbij
// 💻 het DEV-WAPEN (alleen voor dev-accounts): rechterhand = beam laser (klik), linkerhand = shotgun (klik met 2 vingers = rechtsklik)
WAPENS.devgun  = { naam: 'DEV DUAL BLASTER', icoon: '💻', vuur: 0.05, schade: 1.5, kogels: 1,  spreiding: 0,    kleur: '#22d3ee', bereik: 95, vsSchade: 12, vorm: 'lang', vormLinks: 'breed' };
WAPENS.devshot = { naam: 'DEV SHOTGUN',      icoon: '💥', vuur: 0.6,  schade: 2.5, kogels: 10, spreiding: 0.1, kleur: '#f472b6', bereik: 25, vsSchade: 15 };   // (de linkerhand, niet los te kiezen)
DUW_WAPEN.devgun = 0.6; DUW_WAPEN.devshot = 3;
WAPENS.devgun.dev = true; WAPENS.devgun.rol = 'PRIMARY';
// 💻 nog 5 DEV-WAPENEN (samen met de Dual Blaster een complete dev-loadout). Wat ze doen staat in devwapens.js
Object.assign(WAPENS, {
    devpierce:  { naam: 'DEV PIERCER',        icoon: '🔱', vuur: 0.16, schade: 3,  kogels: 1, spreiding: 0, kleur: '#a78bfa', bereik: 90, vsSchade: 25, soort: 'rail', laadTijd: 0.01, vorm: 'kort', dev: true, rol: 'SECONDARY' },
    devjump:    { naam: 'DEV ROCKET JUMPER',  icoon: '🛫', vuur: 0.7,  schade: 6,  kogels: 1, spreiding: 0, kleur: '#fb923c', bereik: 0,  vsSchade: 0,  soort: 'devjump',    vorm: 'dik',  dev: true, rol: 'MOVEMENT' },
    devheal:    { naam: 'DEV MEDIGUN',        icoon: '🩹', vuur: 0.1,  schade: 0,  kogels: 1, spreiding: 0, kleur: '#4ade80', bereik: 0,  vsSchade: 0,  soort: 'devheal',    vorm: 'ring', dev: true, rol: 'HEAL' },
    devturret:  { naam: 'DEV TURRET DROPPER', icoon: '🧰', vuur: 0.8,  schade: 1.5, kogels: 1, spreiding: 0, kleur: '#facc15', bereik: 26, vsSchade: 0, soort: 'devturret',  vorm: 'bol',  dev: true, rol: 'GADGET' },
    devorbital: { naam: 'DEV ORBITAL STRIKE', icoon: '🛰️', vuur: 2.5,  schade: 40, kogels: 1, spreiding: 0, kleur: '#ef4444', bereik: 60, vsSchade: 0,  soort: 'devorbital', vorm: 'lang', dev: true, rol: 'ULTIMATE' }
});
Object.assign(DUW_WAPEN, { devpierce: 1.5, devjump: 0, devheal: 0, devturret: 0, devorbital: 0 });
const DEV_LOADOUT = ['devgun', 'devpierce', 'devjump', 'devheal', 'devturret', 'devorbital'];
const OUDE_WAPENS = ['kanon', 'sniper', 'shotgun', 'minigun', 'vlam', 'raketwerper', 'rail', 'boem', 'grav', 'zwaard'];   // die heeft iedereen al
const LOADOUT_MAX = 6;
const PAS_WAPEN_LEVELS = [2, 6, 12, 16];   // op pass-level 3, 7, 13 en 17 (de lijst begint bij 0)

// 💾 welke wapens heb je, en welke 6 neem je mee?
opslag.nieuweWapens = Array.isArray(opslag.nieuweWapens) ? opslag.nieuweWapens.filter(id => NIEUWE_WAPENS[id]) : [];
const hebWapen = id => OUDE_WAPENS.includes(id) || opslag.nieuweWapens.includes(id) || (!!opslag.dev && (!!NIEUWE_WAPENS[id] || !!(WAPENS[id] && WAPENS[id].dev)));   // 💻 dev heeft alles (ook de DEV-wapens)
function geldigeLoadout(l) {
    const lijst = (Array.isArray(l) ? l : []).filter((id, i, a) => WAPENS[id] && hebWapen(id) && a.indexOf(id) === i).slice(0, LOADOUT_MAX);
    for (const id of ['kanon', 'shotgun', 'sniper', 'minigun', 'raketwerper', 'rail', 'zwaard']) if (lijst.length < LOADOUT_MAX && !lijst.includes(id)) lijst.push(id);
    return lijst;
}
/** de wapenbalk (toets 1-6) = jouw loadout. WAPEN_VOLGORDE is een const-lijst, maar de INHOUD mag veranderen */
function zetLoadout(lijst) {
    opslag.loadout = geldigeLoadout(lijst);
    WAPEN_VOLGORDE.splice(0, WAPEN_VOLGORDE.length, ...opslag.loadout);
}
zetLoadout(opslag.loadout);

/** een nieuw wapen krijgen (met feestje) */
function geefWapen(id, waarom) {
    if (!NIEUWE_WAPENS[id] || opslag.nieuweWapens.includes(id)) return;
    opslag.nieuweWapens.push(id);
    bewaar();
    const w = NIEUWE_WAPENS[id];
    setTimeout(() => { if (typeof toonBanner === 'function') toonBanner(`🔓 NEW WEAPON: ${w.icoon} ${w.naam}`, `${waarom} • EQUIP IT IN LOCKER → 🔫 LOADOUT`); geluid('powerup'); }, 1400);
}

// ⭐ GEWOON SPELEN: elk level kan een wapen vrijspelen (blijft van jou, ook na prestige)
function checkLevelWapens(stil) {
    const lvl = typeof levelVan === 'function' ? levelVan(opslag.xpTotaal) : 1;
    Object.entries(NIEUWE_WAPENS).forEach(([id, w]) => {
        if (!w.level || lvl < w.level || opslag.nieuweWapens.includes(id)) return;
        if (stil) { opslag.nieuweWapens.push(id); bewaar(); } else geefWapen(id, `PLAYER LEVEL ${w.level}`);
    });
}
checkLevelWapens(true);
{
    const oud = xpErbij;
    xpErbij = function (xp) { oud(xp); checkLevelWapens(false); };
}

// 🎟️ PASS: 4 wapens per maand (even maanden pakket A, oneven maanden pakket B)
const pasPakket = seizoen => (Number(String(seizoen || '').split('-')[1]) || 0) % 2 === 0 ? 'A' : 'B';
{
    const oud = maakPasBeloningen;
    maakPasBeloningen = function (seizoen) {
        const L = oud(seizoen);
        const lijst = Object.keys(NIEUWE_WAPENS).filter(id => NIEUWE_WAPENS[id].pas === pasPakket(seizoen));
        PAS_WAPEN_LEVELS.forEach((plek, i) => { if (lijst[i] && L[plek]) L[plek] = { nieuwWapen: lijst[i] }; });
        return L;
    };
    pasLijstVoor = '';   // (opnieuw uitrekenen, nu met wapens)
    const oudTekst = beloningTekst;
    beloningTekst = function (b) { return b.nieuwWapen ? `🔫 ${NIEUWE_WAPENS[b.nieuwWapen].icoon} ${NIEUWE_WAPENS[b.nieuwWapen].naam} (NEW WEAPON)` : oudTekst(b); };
    const oudPas = pasBeloningen;
    pasBeloningen = function () {
        oudPas();
        if (!opslag.pas.gekocht) return;
        pasLijst().slice(0, opslag.pas.geclaimd).forEach(b => { if (b.nieuwWapen) geefWapen(b.nieuwWapen, '🎟️ SEASON PASS'); });
    };
    if (opslag.pas.gekocht) setTimeout(pasBeloningen, 1200);
}
// 💻 dev: alles
if (typeof devAlles === 'function') {
    const oud = devAlles;
    devAlles = function () { oud(); Object.keys(NIEUWE_WAPENS).forEach(id => { if (!opslag.nieuweWapens.includes(id)) opslag.nieuweWapens.push(id); }); bewaar(); };
}

// ---------------------------------------------------------------------
// 🦾 MODELLEN: elk nieuw wapen krijgt een eigen vorm op je arm
// ---------------------------------------------------------------------
function maakNieuwWapenModel(arm, id) {
    const w = WAPENS[id], kant = arm.kant;
    const g = new THREE.Group(); g.visible = false; g.scale.setScalar(1.25); g.position.set(0, 0.04, 0.08); arm.arm.add(g);
    const metaal = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.8, roughness: 0.3 });
    const kleur = new THREE.MeshStandardMaterial({ color: w.kleur, emissive: w.kleur, emissiveIntensity: 0.9 });
    const stuk = (geo, mat, x, y, z, rx = 0) => { const d = new THREE.Mesh(geo, mat); d.position.set(x * kant, y, z); d.rotation.x = rx; g.add(d); return d; };
    const buis = (r1, r2, l, mat, y, z) => stuk(new THREE.CylinderGeometry(r1, r2, l, 12), mat, 0, y, z, Math.PI / 2);
    stuk(new THREE.BoxGeometry(0.12, 0.1, 0.3), metaal, 0, 0.02, -0.3);   // het lijf
    const vorm = kant < 0 && w.vormLinks ? w.vormLinks : w.vorm;   // (het DEV-wapen heeft in elke hand iets anders)
    if (vorm === 'kort') { buis(0.035, 0.035, 0.3, metaal, 0.03, -0.55); stuk(new THREE.BoxGeometry(0.03, 0.03, 0.3), kleur, 0, 0.09, -0.35); }
    if (vorm === 'lang') { buis(0.03, 0.03, 0.7, metaal, 0.03, -0.75); stuk(new THREE.BoxGeometry(0.02, 0.02, 0.6), kleur, 0, 0.09, -0.6); stuk(new THREE.BoxGeometry(0.04, 0.05, 0.2), metaal, 0, 0.11, -0.3); }
    if (vorm === 'breed') { buis(0.1, 0.04, 0.35, metaal, 0.03, -0.6); stuk(new THREE.TorusGeometry(0.1, 0.014, 6, 18), kleur, 0, 0.03, -0.78); }
    if (vorm === 'dik') { buis(0.09, 0.09, 0.5, metaal, 0.04, -0.6); stuk(new THREE.SphereGeometry(0.07, 12, 12), kleur, 0, 0.04, -0.86); }
    if (vorm === 'ring') { buis(0.04, 0.05, 0.4, metaal, 0.03, -0.55); [-0.55, -0.68, -0.81].forEach((z, i) => stuk(new THREE.TorusGeometry(0.06 + i * 0.015, 0.012, 6, 18), kleur, 0, 0.03, z)); }
    if (vorm === 'bol') { buis(0.035, 0.05, 0.25, metaal, 0.03, -0.5); stuk(new THREE.SphereGeometry(0.1, 14, 14), kleur, 0, 0.05, -0.7); }
    arm.modellen[id] = g;
    return g;
}
{
    const oud = toonWapenModel;
    toonWapenModel = function (id) {
        armen.forEach(a => { if ((NIEUWE_WAPENS[id] || (WAPENS[id] && WAPENS[id].dev)) && !a.modellen[id]) maakNieuwWapenModel(a, id); });
        oud(id);
        armen.forEach(a => {   // ook modellen die NIET in je loadout zitten netjes verstoppen (gun game wisselt naar andere wapens)
            Object.keys(a.modellen).forEach(w => { if (WAPENS[w] && a.modellen[w] && a.modellen[w].isObject3D) a.modellen[w].visible = w === id; });   // (alleen echte wapens! niet de onderdelen zoals de minigun-rotor of het zwaard-lemmet)
            if (NIEUWE_WAPENS[id] || (WAPENS[id] && WAPENS[id].dev)) a.flits.position.z = -0.9;
        });
    };
}

// ---------------------------------------------------------------------
// 💥 EFFECTEN: wat er gebeurt als je een robot raakt met een nieuw wapen
// ---------------------------------------------------------------------
let effectBezig = false;   // (zodat een kettingbliksem niet eindeloos doorgaat)
let leechPauze = 0;
const robotsBij = (plek, afstand, behalve) => vijanden.filter(r => r !== behalve && r.position.distanceTo(plek) < afstand);
function wapenEffect(robot, schade) {
    const w = NIEUWE_WAPENS[actiefWapen];
    if (!w || !w.effect) return;
    const plek = robot.position.clone().add(new THREE.Vector3(0, 1.3, 0));
    effectBezig = true;
    try {
        if (w.effect === 'ijs') { robot.userData.bevroren = Math.max(robot.userData.bevroren || 0, 0.6); if (Math.random() < 0.3) vonken(plek, '#e0f2fe', 4, 2); }
        if (w.effect === 'brand') robot.userData.brand = BRAND_TIJD;   // 🔥 (groen zuur brandt net zo)
        if (w.effect === 'keten') {   // 🌩️ de bliksem springt naar 2 robots in de buurt
            robotsBij(robot.position, 7, robot).slice(0, 2).forEach(r => {
                const naar = r.position.clone().add(new THREE.Vector3(0, 1.3, 0));
                laserStraal(plek, naar, '#93c5fd', 0.03, 0.15);
                raakRobot(r, schade * 0.6);
            });
        }
        if (w.effect === 'boem') {   // 💣 ontploffing: robots in de buurt krijgen ook schade
            ontploffingsEffect(plek, 2.5, '#fb7185'); geluid('ontploffing'); schud = Math.max(schud, 0.15);
            robotsBij(robot.position, 4, robot).forEach(r => raakRobot(r, schade * 0.6));
        }
        if (w.effect === 'zuig') {   // 🕳️ zwart gat: alles in de buurt wordt naar deze robot toe getrokken
            ontploffingsEffect(plek, 2, '#581c87');
            robotsBij(robot.position, 9, robot).forEach(r => {
                const richting = robot.position.clone().sub(r.position).setY(0).normalize();
                if (typeof duwRobot === 'function') duwRobot(r, richting, 7);
                r.userData.bevroren = Math.max(r.userData.bevroren || 0, 1);
            });
        }
        if (w.effect === 'bubbel') {   // 🫧 in een bubbel: hij zweeft even en kan niks
            robot.userData.bevroren = Math.max(robot.userData.bevroren || 0, 1.5);
            if (typeof duwRobot === 'function') duwRobot(robot, new THREE.Vector3(0, 1, 0), 3);
            vonken(plek, '#bae6fd', 6, 2);
        }
        if (w.effect === 'leech' && leechPauze <= 0 && !dood) {   // 💚 schade doen = zelf beter worden
            leven = Math.min(SPELER_LEVENS, leven + 2); toonLeven(); leechPauze = 0.2;
        }
        if (w.effect === 'confetti') ['#f472b6', '#fde047', '#4ade80', '#60a5fa'].forEach(k => vonken(plek, k, 2, 4));   // 🎉
        if (w.effect === 'goud') { vonken(plek, '#fde047', 20, 6); fovSchok = Math.max(fovSchok, 3); }
    } finally { effectBezig = false; }
}
{
    const oud = raakRobot;
    raakRobot = function (robot, schade = 1) {
        const leefde = vijanden.includes(robot);
        oud(robot, schade);
        if (leefde && !effectBezig && NIEUWE_WAPENS[actiefWapen] && schietBezig) wapenEffect(robot, schade);
    };
}
let schietBezig = false;   // (alleen effecten bij jouw eigen schoten, niet bij bijvoorbeeld een ontploffende ton)
{
    const oud = schieten;
    schieten = function () {
        schietBezig = true;
        try { oud(); } finally { schietBezig = false; }
        const w = NIEUWE_WAPENS[actiefWapen];
        if (w && w.effect === 'goud') { terugslagAlles(2.2); geluid('sniper'); }
    };
}
setInterval(() => { leechPauze -= 0.1; }, 100);

// 🔫 bij de start van een potje: zit je wapen niet in je loadout? dan pak je het eerste wapen uit je loadout
{
    const oud = begin;
    begin = function () {
        const r = oud.apply(this, arguments);
        const gungame = modus === 'gungame' || (typeof partyVariant !== 'undefined' && partyVariant === 'gungame' && typeof inParty !== 'undefined' && inParty);
        if (!gungame && modus !== 'br' && modus !== 'storm' && !WAPEN_VOLGORDE.includes(actiefWapen) && WAPEN_VOLGORDE[0]) {
            actiefWapen = WAPEN_VOLGORDE[0]; wapenWarm = 0; zoomt = false; toonWapenModel(actiefWapen); tekenWapenBalk();
            if (typeof updateVizier === 'function') updateVizier();
        }
        return r;
    };
}

// ---------------------------------------------------------------------
// 🎒 LOCKER: tab 🔫 LOADOUT (kies 6 wapens)
// ---------------------------------------------------------------------
LOCKER_TABS.splice(1, 0, ['loadout', '🔫 LOADOUT']);
{
    const oud = tekenLocker;
    tekenLocker = function () {
        oud();
        if (lockerTab !== 'loadout') return;
        const lijst = document.querySelector('#tab-locker .tabInhoud .kaartjes'); if (!lijst) return;
        const hoe = w => w.level ? `⭐ PLAYER LEVEL ${w.level}` : `🎟️ SEASON PASS (${w.pas === 'A' ? 'EVEN' : 'ODD'} MONTHS)`;
        const kaart = id => {
            const w = WAPENS[id], heb = hebWapen(id), plek = opslag.loadout.indexOf(id), nieuw = !!NIEUWE_WAPENS[id];
            const knop = !heb ? `<button class="skinKnop kies" disabled>🔒 ${hoe(w)}</button>`
                : plek >= 0 ? `<button class="skinKnop kies" data-loadweg="${id}">✅ SLOT ${plek + 1} • REMOVE</button>`
                : `<button class="skinKnop kies" data-loadaan="${id}" ${opslag.loadout.length >= LOADOUT_MAX ? 'title="Remove a weapon first"' : ''}>➕ EQUIP</button>`;
            return `<div class="skinKaart ${plek >= 0 ? 'gekozen' : ''} ${heb ? '' : 'opslot'}" style="${heb ? '' : 'opacity:0.55'}"><div class="dagIcoon">${w.icoon}</div><b>${w.naam}</b>${w.rol ? `<small style="color:#4ade80">💻 ${w.rol}</small>` : nieuw ? '<small style="color:#fde047">NEW</small>' : ''}${knop}</div>`;
        };
        const balk = opslag.loadout.map((id, i) => `<span style="display:inline-block;margin:2px 4px;padding:4px 8px;border:1px solid #22d3ee;border-radius:8px">${i + 1} ${WAPENS[id].icoon}</span>`).join('');
        const aantal = Object.keys(WAPENS).filter(hebWapen).length;
        lijst.innerHTML = `<div style="grid-column:1/-1;text-align:center;margin-bottom:6px"><b>🎒 YOUR LOADOUT (${opslag.loadout.length}/${LOADOUT_MAX})</b> • keys 1-6<br>${balk}<br><small>${aantal}/${OUDE_WAPENS.length + Object.keys(NIEUWE_WAPENS).length + (opslag.dev ? DEV_LOADOUT.length : 0)} weapons unlocked</small>${opslag.dev ? '<br><button class="skinKnop koop" data-devloadout="1" style="margin-top:6px">💻 EQUIP DEV LOADOUT (all 6 dev weapons)</button>' : ''}</div>`
            + [...(opslag.dev ? DEV_LOADOUT : []), ...OUDE_WAPENS, ...Object.keys(NIEUWE_WAPENS)].map(kaart).join('');
        const devKnop = lijst.querySelector('[data-devloadout]');
        if (devKnop) devKnop.addEventListener('click', e => { e.stopPropagation(); zetLoadout(DEV_LOADOUT); bewaar(); geluid('powerup'); toonPopup('💻 DEV LOADOUT EQUIPPED!', '#4ade80'); tekenLocker(); });
        lijst.querySelectorAll('[data-loadaan]').forEach(b => b.addEventListener('click', e => {
            e.stopPropagation();
            if (opslag.loadout.length >= LOADOUT_MAX) { if (typeof toonPopup === 'function') toonPopup('🎒 Loadout full! Remove a weapon first', '#fca5a5'); geluid('raak'); return; }
            opslag.loadout.push(b.dataset.loadaan); zetLoadout(opslag.loadout); bewaar(); geluid('powerup'); tekenLocker();
        }));
        lijst.querySelectorAll('[data-loadweg]').forEach(b => b.addEventListener('click', e => {
            e.stopPropagation();
            if (opslag.loadout.length <= 1) return;
            opslag.loadout = opslag.loadout.filter(id => id !== b.dataset.loadweg);
            WAPEN_VOLGORDE.splice(0, WAPEN_VOLGORDE.length, ...opslag.loadout);   // (bewust minder dan 6 toegestaan tijdens het kiezen)
            bewaar(); geluid('raak'); tekenLocker();
        }));
    };
}
// (een loadout van minder dan 6 vullen we niet stiekem aan: alleen bij het opstarten als hij leeg/kapot is)
function zetLoadoutStart() {
    const l = (Array.isArray(opslag.loadout) ? opslag.loadout : []).filter((id, i, a) => WAPENS[id] && hebWapen(id) && a.indexOf(id) === i).slice(0, LOADOUT_MAX);
    if (l.length) { opslag.loadout = l; WAPEN_VOLGORDE.splice(0, WAPEN_VOLGORDE.length, ...l); } else zetLoadout([]);
}
zetLoadoutStart();

// =====================================================================
// 💻 DEV DUAL BLASTER: klik = beam laser rechts, 2 vingers (rechtsklik) = shotgun links, elke treffer = bonus schade + ontploffing
// =====================================================================
const DEV_BONUS = 1.5;        // bonus schade (x1.5)
let devShotKlaar = 0, devBoemPauze = 0;
const devMag = () => !!opslag.dev;   // (alleen voor devs, ook online: een wapen net als de andere, maar dan OP)
/** 💥 de shotgun in je linkerhand */
function devShotgun() {
    const nu = performance.now() / 1000;
    if (nu < devShotKlaar) return;
    devShotKlaar = nu + WAPENS.devshot.vuur;
    const oudWapen = actiefWapen;
    actiefWapen = 'devshot'; volgendeArm = 1;   // 1 = de linkerarm
    try { schieten(); } finally { actiefWapen = oudWapen; }
    fovSchok = Math.max(fovSchok, 3); schud = Math.max(schud, 0.12); geluid('shotgun');
}
// ✌️ klikken met 2 vingers op je trackpad = rechtermuisklik = SHOTGUN (in plaats van de raket die je normaal met rechts afvuurt)
addEventListener('mousedown', e => {
    if (e.button !== 2 || !spelBezig || actiefWapen !== 'devgun') return;
    e.stopImmediatePropagation();   // (zo komt de klik niet bij de gewone 'rechtsklik = raket' code)
    devShotgun();
}, true);   // true = wij horen de klik als EERSTE
{
    const oud = schieten;
    schieten = function () {
        if (actiefWapen === 'devgun') volgendeArm = 0;   // de beam komt altijd uit je rechterhand
        oud();
    };
}
// 💥 bonus schade + ontploffing bij elke treffer (ontploffing-plaatje max ~8x per seconde, anders wordt alles wit)
{
    const oud = raakRobot;
    raakRobot = function (robot, schade = 1) {
        const dev = schietBezig && !effectBezig && (actiefWapen === 'devgun' || actiefWapen === 'devshot') && vijanden.includes(robot);
        if (!dev) return oud(robot, schade);
        const plek = robot.position.clone();
        oud(robot, schade * DEV_BONUS);
        effectBezig = true;
        try {
            robotsBij(plek, 3.5, robot).forEach(r => oud(r, schade * 0.7));   // de ontploffing raakt robots eromheen
            if (devBoemPauze <= 0) { ontploffingsEffect(plek.add(new THREE.Vector3(0, 1.3, 0)), 2, actiefWapen === 'devshot' ? '#f472b6' : '#22d3ee'); geluid('ontploffing'); devBoemPauze = 0.12; }
        } finally { effectBezig = false; }
    };
}
setInterval(() => { devBoemPauze -= 0.05; }, 50);
// 🚫 niet kiezen als je geen dev bent
{
    const oud = kiesWapen;
    kiesWapen = function (id) {
        if (WAPENS[id] && WAPENS[id].dev && !devMag()) { if (spelBezig) toonPopup('🔒 Developers only', '#f87171'); return; }
        oud(id);
    };
}
{
    const oud = begin;
    begin = function () {
        const r = oud.apply(this, arguments);
        if (actiefWapen === 'devgun' && !devMag()) { const ander = WAPEN_VOLGORDE.find(w => w !== 'devgun') || 'kanon'; actiefWapen = ander; toonWapenModel(ander); tekenWapenBalk(); }
        return r;
    };
}

// =====================================================================
// 🎯 CROSSHAIRS voor de nieuwe wapens (zie vizier.js: --open = streepjes, --ring = cirkel, ::after = extra vormpje)
// =====================================================================
if (typeof VIZIER_STIJL !== 'undefined') Object.assign(VIZIER_STIJL, {
    smg: { open: 5, ring: 22 }, burst: { open: 9, ring: 0 }, ijs: { open: 6, ring: 0 }, revolver: { open: 0, ring: 30 },
    ster: { open: 5, ring: 0 }, zuur: { open: 0, ring: 44 }, sonic: { open: 0, ring: 26 }, tesla: { open: 6, ring: 34 },
    plasma: { open: 6, ring: 24 }, granaat: { open: 10, ring: 40 }, leech: { open: 6, ring: 28 }, popper: { open: 0, ring: 58 },
    bubbel: { open: 0, ring: 34 }, zwartgat: { open: 0, ring: 40 }, laser: { open: 3, ring: 0 }, goud: { open: 10, ring: 50 },
    devgun: { open: 4, ring: 62 }
});
{
    const v = w => `#vizier[data-wapen="${w}"]`;
    const geenStreepjes = w => `${v(w)} .b, ${v(w)} .o, ${v(w)} .l, ${v(w)} .r { display: none; }`;
    const kort = (w, px) => `${v(w)} .b, ${v(w)} .o { height: ${px}px; } ${v(w)} .b { top: calc(-${px}px - var(--open)); } ${v(w)} .l, ${v(w)} .r { width: ${px}px; } ${v(w)} .l { left: calc(-${px}px - var(--open)); }`;
    const dun = (w, px) => `${v(w)} .b, ${v(w)} .o { width: 1px; height: ${px}px; } ${v(w)} .b { top: calc(-${px}px - var(--open)); } ${v(w)} .l, ${v(w)} .r { height: 1px; width: ${px}px; } ${v(w)} .l { left: calc(-${px}px - var(--open)); }`;
    const css = document.createElement('style');
    css.textContent = `
    /* 🐝 SMG: kleine streepjes + snel draaiende stippelring */
    ${kort('smg', 5)} ${v('smg')}::before { border-style: dashed; animation: vizierDraai 0.4s linear infinite; }
    /* 🔫 BURST: kruis + 3 puntjes eronder (3 kogels) */
    ${v('burst')}::after { width: 4px; height: 4px; top: 25px; background: var(--kleur); box-shadow: -8px 0 var(--kleur), 8px 0 var(--kleur), 0 0 6px var(--kleur); }
    /* ❄️ FREEZE RAY: een sneeuwvlok (kruis + schuin kruis) */
    ${v('ijs')}::after { width: 30px; height: 30px; border-radius: 0; background: linear-gradient(45deg, transparent 47%, var(--kleur) 47%, var(--kleur) 53%, transparent 53%), linear-gradient(-45deg, transparent 47%, var(--kleur) 47%, var(--kleur) 53%, transparent 53%); opacity: 0.8; }
    /* 🤠 HAND CANNON: de trommel van een revolver (6 dikke stippen) */
    ${geenStreepjes('revolver')} ${v('revolver')}::before { border-style: dotted; border-width: 5px; } ${v('revolver')} .punt { width: 5px; height: 5px; left: -2.5px; top: -2.5px; }
    /* ✴️ NINJA STARS: schuin kruis + draaiend sterretje */
    ${kort('ster', 6)} ${v('ster')} { transform: rotate(45deg); } ${v('ster')}::after { width: 12px; height: 12px; border: 2px solid var(--kleur); border-radius: 2px; animation: vizierDraai 0.7s linear infinite; }
    /* 🧪 ACID: een stippelring met een druppel eronder */
    ${geenStreepjes('zuur')} ${v('zuur')}::before { border-style: dotted; border-width: 3px; } ${v('zuur')}::after { width: 8px; height: 11px; top: 30px; background: var(--kleur); border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; box-shadow: 0 0 6px var(--kleur); }
    /* 🔊 SONIC: geluidsgolven die naar buiten gaan */
    ${geenStreepjes('sonic')} ${v('sonic')}::after { width: 20px; height: 20px; border: 2px solid var(--kleur); animation: vizierGolf 0.9s ease-out infinite; }
    /* 🌩️ TESLA: twee bliksem-boogjes die snel draaien */
    ${kort('tesla', 6)} ${v('tesla')}::before { border-width: 3px; border-color: var(--kleur) transparent var(--kleur) transparent; animation: vizierDraai 0.35s linear infinite; }
    /* 🟣 PLASMA: gloeiende bol in een ring */
    ${kort('plasma', 6)} ${v('plasma')}::after { width: 10px; height: 10px; background: var(--kleur); opacity: 0.5; box-shadow: 0 0 12px var(--kleur); animation: vizierPuls2 0.8s ease-in-out infinite; }
    /* 💣 GRENADE: ring + bommetje dat valt (granaten vallen een beetje) */
    ${kort('granaat', 7)} ${v('granaat')}::before { border-style: dashed; } ${v('granaat')}::after { width: 9px; height: 9px; top: 32px; background: var(--kleur); box-shadow: 0 0 6px var(--kleur); }
    /* 💚 LIFE LEECH: ring + plusje (je wordt beter) */
    ${kort('leech', 6)} ${v('leech')}::after { content: '+'; left: 24px; top: -14px; transform: none; color: var(--kleur); font: 900 18px sans-serif; text-shadow: 0 0 6px var(--kleur); }
    /* 🎉 PARTY POPPER: een regenboog-stippelring */
    ${geenStreepjes('popper')} ${v('popper')}::before { border-style: dashed; border-width: 3px; border-color: #f472b6 #fde047 #4ade80 #60a5fa; animation: vizierDraai 2s linear infinite; }
    /* 🫧 BUBBLE: een bubbel met een glimmertje */
    ${geenStreepjes('bubbel')} ${v('bubbel')}::before { background: radial-gradient(circle at 35% 35%, rgba(255,255,255,0.35), rgba(125,211,252,0.08) 60%); } ${v('bubbel')}::after { width: 7px; height: 7px; left: -7px; top: -7px; background: #fff; opacity: 0.8; }
    /* 🕳️ BLACK HOLE: een draaiende draaikolk met een zwart gat in het midden */
    ${geenStreepjes('zwartgat')} ${v('zwartgat')}::before { border-width: 4px; border-style: dashed; animation: vizierDraai 1.2s linear infinite reverse; } ${v('zwartgat')}::after { width: 14px; height: 14px; background: #000; border: 2px solid var(--kleur); box-shadow: 0 0 10px var(--kleur); } ${v('zwartgat')} .punt { display: none; }
    /* 🔦 BEAM LASER: super dunne lange lijnen + rode stip */
    ${dun('laser', 18)} ${v('laser')} .punt { width: 5px; height: 5px; left: -2.5px; top: -2.5px; background: var(--kleur); box-shadow: 0 0 8px var(--kleur); }
    /* 🌟 GOLDEN BLASTER: dubbele gouden ring + ster */
    ${dun('goud', 12)} ${v('goud')}::before { border-style: double; border-width: 5px; } ${v('goud')}::after { content: '★'; color: var(--kleur); font: 16px sans-serif; text-shadow: 0 0 8px var(--kleur); top: -26px; }
    /* 💻 DEV DUAL BLASTER: 2 crosshairs in 1!  midden = cyaan beam (rechterhand), buiten = roze shotgun-ring (linkerhand) */
    ${dun('devgun', 10)} ${v('devgun')}::before { border: 2px dashed #f472b6; box-shadow: 0 0 8px #f472b6; animation: vizierDraai 3s linear infinite; }
    ${v('devgun')}::after { width: 16px; height: 16px; border: 2px solid #22d3ee; border-radius: 3px; transform: translate(-50%, -50%) rotate(45deg); box-shadow: 0 0 8px #22d3ee; }
    ${v('devgun')} .punt { background: #22d3ee; box-shadow: 0 0 6px #22d3ee; }
    #vizier .devLabel { display: none; position: absolute; top: 36px; left: 0; transform: translateX(-50%); white-space: nowrap; font: 700 9px sans-serif; letter-spacing: 1px; background: none; box-shadow: none; }
    ${v('devgun')} .devLabel { display: block; } .devLabel b { color: #22d3ee; } .devLabel em { color: #f472b6; font-style: normal; }
    @keyframes vizierGolf { from { width: 14px; height: 14px; opacity: 1; } to { width: 60px; height: 60px; opacity: 0; } }
    @keyframes vizierPuls2 { 50% { width: 16px; height: 16px; opacity: 0.85; } }`;
    document.head.appendChild(css);
    const vz = document.getElementById('vizier');
    if (vz && !vz.querySelector('.devLabel')) { const s = document.createElement('span'); s.className = 'devLabel'; s.innerHTML = '<b>◆ CLICK</b> &nbsp; <em>✌️ 2 FINGERS</em>'; vz.appendChild(s); }
}

// ⚡💥 DEV DUAL BLASTER: rapid fire + double damage staan ALTIJD aan zolang je hem vasthoudt
// (we houden de power-up-timers steeds vol, net als een power-up die nooit opraakt)
if (typeof updateRobotPOV === 'function') {
    const oud = updateRobotPOV;
    updateRobotPOV = function (dt) {
        if (actiefWapen === 'devgun' && opslag.dev && gestart && !dood) {
            buffs.snel = Math.max(buffs.snel, 0.3); buffs.kracht = Math.max(buffs.kracht, 0.3);
            const vak = document.getElementById('buffs');   // en in het lijstje: ∞ in plaats van seconden
            if (vak) vak.innerHTML = vak.innerHTML.replace(/RAPID FIRE \d+s/, 'RAPID FIRE ∞').replace(/DOUBLE DAMAGE \d+s/, 'DOUBLE DAMAGE ∞');
        }
        oud(dt);
    };
}
