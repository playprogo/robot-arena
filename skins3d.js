'use strict';
// =====================================================================
// 🤖 ECHTE SKINS (een andere robot, niet alleen een andere kleur) • 🏴‍☠️ PIRATE TOKENS • 🔄 DAGELIJKSE SHOP
//
// 🏴‍☠️ Pirate Tokens zijn een tweede munt. Je verdient ze ALLEEN door te spelen
//    (winnen, levels, achievements, seizoens-tiers, geheimen). Nooit met echt geld!
// 🔄 De dagelijkse shop: elke dag om middernacht een andere selectie (het dagnummer kiest welke).
// =====================================================================

// 🔒 EARLY ACCESS: de lobby, echte skins, de dagelijkse shop en Pirate Tokens zie je alleen met de geheime code
// (of als je ingelogd bent als admin). In de code staat alleen de "vingerafdruk" (SHA-256 hash), niet de code zelf.
const EARLY_HASH = 'fb1aa6104f3c9aa2c1d56f3f79d5c1838af16ec4767da0caaf4e2769d112011b';
let vroegAan = false;
try { vroegAan = localStorage.getItem('robotarena_early') === '1'; } catch (e) { /* */ }
function vroegeToegang() { return vroegAan || (typeof adminAan !== 'undefined' && adminAan); }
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
    rij.innerHTML = `<b>🔑 CODE</b><input id="vroegInvoer" maxlength="20" placeholder="CODE" autocomplete="off" spellcheck="false" style="font-family:Orbitron;letter-spacing:3px;width:140px"><button class="menuKnop" id="vroegKnop"></button><span id="vroegStatus" style="font-size:13px"></span>`;
    inst.appendChild(rij);
    const inv = rij.querySelector('#vroegInvoer'), knop = rij.querySelector('#vroegKnop'), status = rij.querySelector('#vroegStatus');
    ['click', 'keydown', 'mousedown', 'touchstart'].forEach(t => inv.addEventListener(t, e => e.stopPropagation()));
    const teken = () => { knop.textContent = vroegAan ? '🧪 EARLY ACCESS: ON (turn off)' : '🔓 REDEEM'; inv.style.display = vroegAan ? 'none' : ''; };
    knop.addEventListener('click', async e => {
        e.stopPropagation();
        if (vroegAan) { vroegAan = false; try { localStorage.removeItem('robotarena_early'); } catch (er) { /* */ } location.reload(); return; }
        if (await probeerCode(inv.value)) {
            vroegAan = true; try { localStorage.setItem('robotarena_early', '1'); } catch (er) { /* */ }
            status.textContent = '✅ EARLY ACCESS UNLOCKED!'; status.style.color = '#4ade80';
            setTimeout(() => location.reload(), 900);
        } else { status.textContent = '❌ Wrong code'; status.style.color = '#f87171'; }
    });
    teken();
})();

// ⚙️ instellingen
const TOKEN_WELKOM = 100;          // zoveel tokens krijg je de eerste keer cadeau
const TOKEN_WIN = 5;               // per gewonnen potje (op HARD/INSANE het dubbele)
const TOKEN_LEVEL = 10;            // per speler-level omhoog
const TOKEN_PRESTATIE = 5;         // per achievement
const TOKEN_TIER = 5;              // per seizoens-tier
const TOKEN_GEHEIM = 10;           // per gevonden geheim
const DAGSHOP_PLEKKEN = 6;         // zoveel dingen liggen er elke dag in de shop

// 🤖 de vorm-skins: [naam, prijs in tokens, beschrijving]
const VORM_SKINS = {
    standaard: { naam: 'Classic Bot', prijs: 0, uitleg: 'Your trusty robot (colors from the COLORS tab)' },
    tank:   { naam: 'Tank Bot',   prijs: 150, uitleg: 'Wide, heavy, with tank treads and a turret head' },
    ninja:  { naam: 'Ninja Bot',  prijs: 150, uitleg: 'Slim and black, red visor, a sword on its back' },
    piraat: { naam: 'Pirate Bot', prijs: 200, uitleg: 'Pirate hat, eye patch, a hook and a peg leg. ARRR!' },
    ridder: { naam: 'Knight Bot', prijs: 175, uitleg: 'Shiny armor, a helmet with a red plume and a shield' },
    alien:  { naam: 'Alien Bot',  prijs: 200, uitleg: 'A glass dome with a tiny alien pilot inside' },
    dino:   { naam: 'Dino Bot',   prijs: 250, uitleg: 'A robot T-rex with spikes and a tail. RAWR!' }
};

// ---------------------------------------------------------------------
// 💾 tokens en je vorm-skins (in `opslag`, dus ook in je cloud save)
// ---------------------------------------------------------------------
if (typeof opslag.tokens !== 'number') { opslag.tokens = TOKEN_WELKOM; opslag.tokenWelkom = true; }
opslag.vormSkins = Array.isArray(opslag.vormSkins) ? opslag.vormSkins : ['standaard'];
opslag.gekozen.vorm = VORM_SKINS[opslag.gekozen.vorm] ? opslag.gekozen.vorm : 'standaard';
bewaar();
if (opslag.tokenWelkom && vroegeToegang()) { setTimeout(() => toonPopup(`🏴‍☠️ WELCOME GIFT: ${TOKEN_WELKOM} PIRATE TOKENS! Check the DAILY SHOP`, '#fbbf24'), 3500); delete opslag.tokenWelkom; bewaar(); }

function verdienTokens(aantal, waarom) {
    if (!aantal || (typeof modus !== 'undefined' && modus === 'training') || (typeof versus !== 'undefined' && versus && waarom !== 'online')) return;
    opslag.tokens += aantal;
    bewaar();
    if (vroegeToegang()) setTimeout(() => toonPopup(`🏴‍☠️ +${aantal} PIRATE TOKENS (${waarom})`, '#fbbf24'), 2200);
    if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
}
// tokens verdienen door bestaande dingen "in te pakken": eerst het oude doen, dan kijken of er iets nieuws gebeurde
(() => {
    if (typeof prestatie === 'function') {
        const oud = prestatie;
        prestatie = function (id) { const had = prestaties.behaald[id]; oud(id); if (!had && prestaties.behaald[id]) verdienTokens(TOKEN_PRESTATIE, 'achievement'); };
    }
    if (typeof xpErbij === 'function') {
        const oud = xpErbij;
        xpErbij = function (xp) { const voor = levelVan(opslag.xpTotaal); oud(xp); const na = levelVan(opslag.xpTotaal); if (na > voor) verdienTokens(TOKEN_LEVEL * (na - voor), `level ${na}`); };
    }
    if (typeof progressieEinde === 'function') {
        const oud = progressieEinde;
        progressieEinde = function (gewonnenNu) {
            const al = progressieEinde.laatste === startTijd;   // (de originele functie onthoudt "laatste" op de nieuwe functie: die heet nu zo)
            oud(gewonnenNu);
            if (!al && gewonnenNu && !(typeof coopGast === 'function' && coopGast()) && modus !== 'training') verdienTokens(TOKEN_WIN * (moeilijkheid === 'hard' || moeilijkheid === 'insane' ? 2 : 1), 'victory');
        };
    }
    if (typeof seizoenXp === 'function') {
        const oud = seizoenXp;
        seizoenXp = function (xp) { const voor = opslag.seizoen.tier; oud(xp); if (opslag.seizoen.tier > voor) verdienTokens(TOKEN_TIER * (opslag.seizoen.tier - voor), 'season tier'); };
    }
    if (typeof vindGeheim === 'function') {
        const oud = vindGeheim;
        vindGeheim = function (id) { const nieuw = !geheimenGevonden().includes(id); oud(id); if (nieuw) verdienTokens(TOKEN_GEHEIM, 'secret'); };
    }
})();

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
        [-0.55, 0.55].forEach(x => { deel(new THREE.BoxGeometry(0.35, 0.45, 1.3), donker, x, 0.23, 0); for (let i = -2; i <= 2; i++) deel(new THREE.CylinderGeometry(0.16, 0.16, 0.38, 10), mat('#57534e'), x, 0.2, i * 0.26).rotation.z = Math.PI / 2; });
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
    } else {   // 'standaard' (voor vrienden in de lobby): een simpel robotje in hun kleur
        const k = mat(kleur || '#94a3b8');
        been(-0.17, k); been(0.17, k);
        deel(new THREE.BoxGeometry(0.62, 0.7, 0.4), k, 0, 1.15, 0);
        deel(new THREE.BoxGeometry(0.4, 0.34, 0.36), mat('#1f2937'), 0, 1.7, 0);
        deel(new THREE.BoxGeometry(0.3, 0.07, 0.02), gloei('#22d3ee'), 0, 1.72, -0.19);
        [-0.42, 0.42].forEach(x => deel(new THREE.BoxGeometry(0.14, 0.5, 0.14), k, x, 1.15, 0));
    }
    g.userData.benen = benen;
    return g;
}
/** de benen laten lopen (stap = een teller die omhoog gaat als je loopt) */
function loopAnimatie(model, loopt, stap) {
    (model.userData.benen || []).forEach(b => { b.heup.rotation.x = loopt ? Math.sin(stap + (b.kant > 0 ? Math.PI : 0)) * 0.55 : 0; });
}

// ---------------------------------------------------------------------
// 🎮 in het spel: in third person zie je je vorm-skin in plaats van de gewone robot
// ---------------------------------------------------------------------
const vormModellen = {};
function vormVan(id) { if (!vormModellen[id]) { vormModellen[id] = maakVormModel(id); vormModellen[id].visible = false; scene.add(vormModellen[id]); } return vormModellen[id]; }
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
    Object.entries(VORM_SKINS).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'vorm', id, naam: s.naam, prijs: s.prijs, munt: 'token' }); });
    Object.entries(SPELER_SKINS).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'kleur', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    Object.entries(BOB_SKINS).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'bob', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    Object.entries(KILL_FX).forEach(([id, s]) => { if (s.prijs) pool.push({ soort: 'kill', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }); });
    return pool;
}
/** "willekeurig", maar voor iedereen op dezelfde dag hetzelfde (een "seed" = een startgetal) */
function dagRandom(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
function dagShop() {
    const dag = vandaagNr(), r = dagRandom(dag * 7 + 3), pool = shopPool();
    const vormen = pool.filter(p => p.soort === 'vorm').sort(() => r() - 0.5).slice(0, 2);   // altijd 2 echte skins
    const rest = pool.filter(p => p.soort !== 'vorm').sort(() => r() - 0.5).slice(0, DAGSHOP_PLEKKEN - 2);
    return [...vormen, ...rest];
}
function heeftItem(it) {
    if (it.soort === 'vorm') return opslag.vormSkins.includes(it.id);
    if (it.soort === 'kleur') return opslag.spelerSkins.includes(it.id);
    if (it.soort === 'bob') return opslag.bobSkins.includes(it.id);
    if (it.soort === 'kill') return opslag.fx.kills.includes(it.id);
    return false;
}
function koopItem(soort, id) {
    const it = dagShop().find(x => x.soort === soort && x.id === id);
    if (!it || heeftItem(it)) return;
    const geld = it.munt === 'token' ? 'tokens' : 'bolts';
    if (opslag[geld] < it.prijs) return;
    opslag[geld] -= it.prijs;
    if (soort === 'vorm') opslag.vormSkins.push(id);
    if (soort === 'kleur') opslag.spelerSkins.push(id);
    if (soort === 'bob') opslag.bobSkins.push(id);
    if (soort === 'kill') opslag.fx.kills.push(id);
    bewaar(); geluid('powerup');
    toonPopup(`✅ ${it.naam.toUpperCase()} IS YOURS!`, '#4ade80');
    tekenShop();
    if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
}
function tijdTotMorgen() { const nu = new Date(), morgen = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + 1); const s = Math.floor((morgen - nu) / 1000); return `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m`; }
const SOORT_LABEL = { vorm: '🤖 SKIN', kleur: '🎨 COLOR', bob: '💚 BOB', kill: '💥 KILL FX' };
const VORM_ICOON = { tank: '🛡️', ninja: '🥷', piraat: '🏴‍☠️', ridder: '⚔️', alien: '👽', dino: '🦖', standaard: '🤖' };
/** de HTML van het tabblad DAILY SHOP */
function dagShopHtml() {
    const items = dagShop();
    return `<div class="tabInhoud"><div class="dagKop">🔄 NEW ITEMS IN <b>${tijdTotMorgen()}</b></div><div class="kaartjes dagRaster">` + items.map(it => {
        const heb = heeftItem(it), geld = it.munt === 'token' ? opslag.tokens : opslag.bolts, teken = it.munt === 'token' ? '🏴‍☠️' : '⚙️';
        let plaatje = '';
        if (it.soort === 'vorm') plaatje = `<div class="dagIcoon">${VORM_ICOON[it.id]}</div>`;
        else if (it.soort === 'kleur') { const k = SPELER_SKINS[it.id]; plaatje = `<div class="skinVoorbeeld" style="background: linear-gradient(135deg, ${k.metaal}, ${k.donker});"><i style="top:18px;background:${k.accent};box-shadow:0 0 8px ${k.accent}"></i><i style="top:32px;background:${k.kleur}"></i></div>`; }
        else if (it.soort === 'bob') { const k = BOB_SKINS[it.id]; plaatje = `<div class="skinVoorbeeld" style="background: linear-gradient(135deg, ${k.lijf}, ${k.donker});"></div>`; }
        else plaatje = `<div class="dagIcoon">${KILL_FX[it.id].icoon}</div>`;
        return `<div class="skinKaart dagKaart ${it.soort === 'vorm' ? 'episch' : ''}"><small>${SOORT_LABEL[it.soort]}</small>${plaatje}<b>${it.naam}</b>
            ${heb ? '<button class="skinKnop kies" disabled>✅ OWNED</button>' : `<button class="skinKnop koop" data-dagkoop="${it.soort}:${it.id}" ${geld < it.prijs ? 'disabled' : ''}>${teken} ${it.prijs}</button>`}</div>`;
    }).join('') + `</div><div style="color:#94a3b8;font-size:13px;margin-top:8px">🏴‍☠️ Pirate Tokens: win games, level up, get achievements, season tiers and secrets. In-game only, never real money!</div></div>`;
}
/** de HTML van het tabblad SKINS (de vorm-skins die je hebt: kiezen) */
function vormSkinsHtml() {
    return `<div class="kaartjes tabInhoud">` + Object.entries(VORM_SKINS).map(([id, s]) => {
        const heb = opslag.vormSkins.includes(id), aan = opslag.gekozen.vorm === id;
        const knop = heb ? (aan ? '<button class="skinKnop kies" disabled>✅ EQUIPPED</button>' : `<button class="skinKnop kies" data-vormkies="${id}">EQUIP</button>`) : '<button class="skinKnop kies" disabled>🔄 IN THE DAILY SHOP</button>';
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
