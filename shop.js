'use strict';
// =====================================================================
// 🛒 SHOP: skins voor jou en voor Bob, en de Arena Pass.
//
// ⚙️ Je betaalt met BOLTS: munten die je ALLEEN in het spel verdient door te spelen.
//    (Geen echt geld! Je kunt niks kopen met echt geld.)
// 💾 Alles wordt onthouden in je browser (localStorage).
// =====================================================================

// 💰 hoe duur de shop is: 1 = de oude prijzen, 3 = alles 3x zo duur (skins, FX, de pass en wapen-upgrades)
const SHOP_DUUR = 3;

// 🤖 skins voor jou: metaal = je armen/romp, donker = gewrichten, accent = lichtlijnen, kleur = borst en schouders (third person)
const SPELER_SKINS = {
    standaard: { naam: 'Standard', prijs: 0,    metaal: '#94a3b8', donker: '#1f2937', accent: '#0891b2', accent2: '#be185d', kleur: '#1d4ed8', fel: '#22d3ee' },
    crimson:   { naam: 'Crimson',  prijs: 250,  metaal: '#7f1d1d', donker: '#1c0a0a', accent: '#ef4444', accent2: '#f97316', kleur: '#b91c1c', fel: '#f87171' },
    frost:     { naam: 'Frost',    prijs: 300,  metaal: '#e0f2fe', donker: '#0c4a6e', accent: '#38bdf8', accent2: '#a5f3fc', kleur: '#0284c7', fel: '#7dd3fc' },
    camo:      { naam: 'Camo',     prijs: 300,  metaal: '#4d7c0f', donker: '#1a2e05', accent: '#a3e635', accent2: '#65a30d', kleur: '#3f6212', fel: '#bef264' },
    neon:      { naam: 'Neon',     prijs: 400,  metaal: '#111827', donker: '#030712', accent: '#f0abfc', accent2: '#22d3ee', kleur: '#a21caf', fel: '#e879f9' },
    goud:      { naam: 'Gold',     prijs: 750,  metaal: '#ca8a04', donker: '#422006', accent: '#fde047', accent2: '#fef08a', kleur: '#a16207', fel: '#fde68a' },
    // 🎟️ alleen via de Arena Pass:
    galaxy:    { naam: 'Galaxy',   pas: 4,      metaal: '#312e81', donker: '#1e1b4b', accent: '#c084fc', accent2: '#f472b6', kleur: '#6d28d9', fel: '#e9d5ff' },
    magma:     { naam: 'Magma',    pas: 8,      metaal: '#1c1917', donker: '#0c0a09', accent: '#f97316', accent2: '#ef4444', kleur: '#c2410c', fel: '#fdba74' },
    diamant:   { naam: 'Diamond',  pas: 10,     metaal: '#cffafe', donker: '#155e75', accent: '#ffffff', accent2: '#67e8f9', kleur: '#06b6d4', fel: '#ecfeff' },
    // 🏰 COLAB met Kingdom Defense: win de Kingdom-arena!
    verhaal:   { naam: 'Story Hero', verhaal: true, metaal: '#e2e8f0', donker: '#14532d', accent: '#4ade80', accent2: '#fde047', kleur: '#16a34a', fel: '#86efac' },
    admin:     { naam: 'ADMIN', adminWereld: true, metaal: '#1c1917', donker: '#0c0a09', accent: '#f43f5e', accent2: '#fde047', kleur: '#9f1239', fel: '#fb7185' },
    geheim:    { naam: 'Secret Egg', geheim: true, metaal: '#fef3c7', donker: '#7c2d12', accent: '#f472b6', accent2: '#a78bfa', kleur: '#facc15', fel: '#fde68a' },
    // 🎬 LIVE SHOW-skins (alleen van het live event aan het einde van elk seizoen)
    frostcore: { naam: 'Frost Core', rift: true, metaal: '#e0f2fe', donker: '#0c4a6e', accent: '#7dd3fc', accent2: '#ffffff', kleur: '#0ea5e9', fel: '#bae6fd' },
    mothership:{ naam: 'Mothership', rift: true, metaal: '#334155', donker: '#052e16', accent: '#4ade80', accent2: '#facc15', kleur: '#15803d', fel: '#86efac' },
    legend:    { naam: 'Saga Legend', rift: true, metaal: '#fef3c7', donker: '#451a03', accent: '#facc15', accent2: '#f472b6', kleur: '#ca8a04', fel: '#fde68a' },
    rift:      { naam: 'Rift Walker', rift: true, metaal: '#1e1b4b', donker: '#0f0a2e', accent: '#a855f7', accent2: '#22d3ee', kleur: '#6d28d9', fel: '#e9d5ff' },   // 🌀 alleen van het live event THE RIFT
    kingdom:   { naam: 'Kingdom Knight', colab: true, metaal: '#d1d5db', donker: '#1e3a8a', accent: '#facc15', accent2: '#22c55e', kleur: '#1d4ed8', fel: '#fde047' }
};
// 🖌️ kleur-skins die een dev in de Dev Hub heeft gemaakt (mmlive.js bewaart ze; zo is je gekozen Hub-skin er meteen bij het opstarten)
try { (JSON.parse(localStorage.getItem('mm_hubskins') || '[]') || []).forEach(k => { if (/^hub[A-Za-z0-9]{1,20}$/.test(k.id)) SPELER_SKINS[k.id] = { naam: k.naam, prijs: k.prijs, metaal: k.metaal, donker: k.donker, accent: k.accent, accent2: k.accent2, kleur: k.kleur, fel: k.fel, hub: true }; }); } catch (e) { /* */ }
window.mmBolts = () => opslag.bolts;
window.mmIsDev = () => !!opslag.dev;   // (devs tellen niet mee in het rapport en de dev-pot)   // 📊 (voor het economie-rapport in mmlive.js)
// 💚 skins voor Bob
const BOB_SKINS = {
    klassiek: { naam: 'Classic Bob', prijs: 0,   lijf: '#22c55e', donker: '#14532d', gloed: '#4ade80', antenne: '#facc15' },
    roze:     { naam: 'Pink Bob',    prijs: 200, lijf: '#ec4899', donker: '#831843', gloed: '#f9a8d4', antenne: '#fde047' },
    cyber:    { naam: 'Cyber Bob',   prijs: 350, lijf: '#111827', donker: '#030712', gloed: '#22d3ee', antenne: '#f472b6' },
    goudbob:  { naam: 'Gold Bob',    prijs: 600, lijf: '#eab308', donker: '#713f12', gloed: '#fef08a', antenne: '#ffffff' },
    // 🎟️ alleen via de Arena Pass:
    hologram: { naam: 'Hologram Bob', pas: 2,    lijf: '#0e7490', donker: '#164e63', gloed: '#a5f3fc', antenne: '#67e8f9' },
    koning:   { naam: 'King Bob',     pas: 6,    lijf: '#7c3aed', donker: '#3b0764', gloed: '#fde047', antenne: '#fde047' },
    diamantbob: { naam: 'Diamond Bob', pas: 10,  lijf: '#a5f3fc', donker: '#0e7490', gloed: '#ffffff', antenne: '#ffffff' }
};
// 🎨 FX: laserkleuren en kill-effecten
const LASER_KLEUREN = {
    standaard: { naam: 'Weapon Color', prijs: 0,   kleur: null,      voorbeeld: '#67e8f9' },
    rood:      { naam: 'Red Laser',    prijs: 150, kleur: '#ef4444', voorbeeld: '#ef4444' },
    groen:     { naam: 'Toxic Green',  prijs: 150, kleur: '#4ade80', voorbeeld: '#4ade80' },
    paars:     { naam: 'Purple',       prijs: 250, kleur: '#c084fc', voorbeeld: '#c084fc' },
    goud:      { naam: 'Gold',         prijs: 300, kleur: '#fde047', voorbeeld: '#fde047' },
    regenboog: { naam: 'RAINBOW',      prijs: 600, kleur: 'regenboog', voorbeeld: 'linear-gradient(90deg,#ef4444,#f97316,#fde047,#4ade80,#22d3ee,#a855f7)' }
};
const KILL_FX = {
    standaard: { naam: 'Explosion',   prijs: 0,   icoon: '💥' },
    confetti:  { naam: 'Confetti',    prijs: 200, icoon: '🎉' },
    pixels:    { naam: 'Pixel Burst', prijs: 250, icoon: '🟪' },
    geest:     { naam: 'Robot Ghost', prijs: 300, icoon: '👻' },
    bliksem:   { naam: 'Thunder',     prijs: 350, icoon: '⚡' }
};

// 🎟️ ARENA PASS: kost bolts, en elk level (elke PAS_XP xp) geeft een beloning
const PAS_PRIJS = 800 * SHOP_DUUR;
const PAS_XP = 500;
const PAS_DUBBEL = 300;   // heb je een pass-beloning al? dan krijg je zoveel bolts in plaats daarvan
// ⚙️ hoe snel je bolts verdient: 1 = zoals vroeger, 0.4 = 40% (zo duurt het langer voor je alles hebt)
const BOLT_TEMPO = 0.4;

// 🔄 PASS REFRESH (net als Kingdom Defense): elke maand een NIEUW pass-seizoen.
//   Je XP en levels beginnen weer bij 0, je moet de nieuwe pass opnieuw kopen,
//   en elk seizoen zitten er ANDERE beloningen in (gekozen met het seizoen als "seed").
function pasSeizoenId(d = new Date()) { return mmSeizoenId(d); }   // 🗓️ (seizoenen van 3,5 week: seizoenklok.js)
function pasSeizoenNaam(id) {
    const ls = typeof LIVE_SEASONS !== 'undefined' && LIVE_SEASONS[id];
    if (ls) return `CHAPTER ${ls.chapter} SEASON ${ls.season}: ${ls.name}`;   // (de naam van het seizoen, niet meer een maand)
    const [j, m] = id.split('-').map(Number);
    return `${['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'][m - 1]} ${j}`;
}
/** de 20 beloningen van een seizoen ("2026-12") */
function maakPasBeloningen(seizoen) {
    const [j, m] = seizoen.split('-').map(Number);
    let x = j * 12 + m;   // het startgetal (seed): elke maand anders, maar voor iedereen hetzelfde
    const r = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
    const schud = lijst => lijst.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    const exclusief = ['galaxy', 'magma', 'diamant'][m % 3];   // level 20: een van de pass-only skins (wisselt per maand)
    const spelers = schud(Object.keys(SPELER_SKINS).filter(id => (SPELER_SKINS[id].prijs || SPELER_SKINS[id].pas) && id !== exclusief));
    const bobs = schud(Object.keys(BOB_SKINS).filter(id => (BOB_SKINS[id].prijs || BOB_SKINS[id].pas) && id !== 'diamantbob'));
    const emotes = typeof EMOTE_PRIJS !== 'undefined' ? schud(Object.keys(EMOTE_PRIJS).map(Number)) : [];
    const wapens = typeof WAPEN_SKINS !== 'undefined' ? schud(Object.keys(WAPEN_SKINS).filter(id => WAPEN_SKINS[id].prijs)) : [];
    const L = [
        { bolts: 100 }, { bob: bobs[0] }, { bolts: 150 }, { speler: spelers[0] }, { bolts: 200 },
        emotes[0] !== undefined ? { emote: emotes[0] } : { bolts: 300 }, { bolts: 250 }, { bob: bobs[1] }, { bolts: 300 }, { speler: spelers[1] },
        { bolts: 350 }, wapens[0] ? { wapen: wapens[0] } : { bolts: 400 }, { bolts: 400 }, { speler: spelers[2] }, { bolts: 450 },
        { bob: bobs[2] }, { bolts: 500 }, emotes[1] !== undefined ? { emote: emotes[1] } : { bolts: 500 }, { bolts: 600 },
        { speler: exclusief, bob: 'diamantbob' }
    ];
    // 🎟️ heeft dit seizoen eigen unieke skins? Die komen op level 10 en level 20 (de grote beloningen)
    const eigen = typeof VORM_SKINS !== 'undefined' ? Object.keys(VORM_SKINS).filter(id => VORM_SKINS[id].seizoenPas === seizoen) : [];   // (echte robot-skins)
    if (eigen[0]) L[9] = { vorm: eigen[0] };
    if (eigen[1]) L[19] = { vorm: eigen[1], bob: 'diamantbob' };
    return L;
}
let pasLijstVoor = '', pasLijstCache = [];
/** de beloningen van het seizoen van jouw pass (pas uitgerekend als we ze nodig hebben, dan bestaan emotes en wapenskins al) */
function pasLijst() {
    const sleutel = `${opslag.pas.seizoen}|${typeof EMOTE_PRIJS}|${typeof WAPEN_SKINS}|${typeof VORM_SKINS}`;
    if (pasLijstVoor !== sleutel) { pasLijstVoor = sleutel; pasLijstCache = maakPasBeloningen(opslag.pas.seizoen); }
    return pasLijstCache;
}

// 💰 alle prijzen keer SHOP_DUUR (gratis dingen blijven gratis: 0 x 3 = 0)
[SPELER_SKINS, BOB_SKINS, LASER_KLEUREN, KILL_FX].forEach(lijst => Object.values(lijst).forEach(k => { if (k.prijs) k.prijs *= SHOP_DUUR; }));

// 💾 opslag
let opslag = { bolts: 0, spelerSkins: ['standaard'], bobSkins: ['klassiek'], gekozen: { speler: 'standaard', bob: 'klassiek' }, pas: { gekocht: false, xp: 0, geclaimd: 0 },
    fx: { lasers: ['standaard'], kills: ['standaard'], laser: 'standaard', kill: 'standaard' } };
try {
    const oud = JSON.parse(localStorage.getItem('robotarena_shop') || 'null');
    if (oud && typeof oud === 'object') opslag = { ...opslag, ...oud, gekozen: { ...opslag.gekozen, ...(oud.gekozen || {}) }, pas: { ...opslag.pas, ...(oud.pas || {}) }, fx: { ...opslag.fx, ...(oud.fx || {}) } };
} catch (e) { /* geen opslag beschikbaar */ }
function bewaar() { try { localStorage.setItem('robotarena_shop', JSON.stringify(opslag)); } catch (e) { /* */ } }
// 📸 een kopie van je opgeslagen keuzes zoals ze bij het opstarten waren (opslagherstel.js zet ze aan het einde terug,
//    want sommige skins bestaan pas in latere bestanden en werden anders te vroeg teruggezet naar standaard)
const opslagBijStart = JSON.parse(JSON.stringify(opslag));

/** 🔄 is er een nieuwe maand begonnen? Dan een nieuwe pass (oude spelers zonder seizoen houden hun voortgang deze maand) */
function pasSeizoenCheck() {
    const nu = pasSeizoenId();
    if (!opslag.pas.seizoen) { opslag.pas.seizoen = nu; bewaar(); return; }
    if (opslag.pas.seizoen === nu) return;
    opslag.pas = { gekocht: false, xp: 0, geclaimd: 0, seizoen: nu };
    bewaar();
    setTimeout(() => { if (typeof toonBanner === 'function') toonBanner(`🎟️ NEW PASS: ${pasSeizoenNaam(nu)}!`, 'NEW REWARDS • YOUR PASS LEVEL STARTS AT 0'); }, 2500);
}
pasSeizoenCheck();
setInterval(pasSeizoenCheck, 60000);
// 🎟️ al voorbij level 10/20 voordat de seizoensskins bestonden? Dan krijg je ze alsnog
setTimeout(() => {
    if (!opslag.pas.gekocht) return;
    pasLijst().slice(0, opslag.pas.geclaimd).forEach(b => { if (b.vorm && opslag.vormSkins && !opslag.vormSkins.includes(b.vorm)) opslag.vormSkins.push(b.vorm); });
    opslag.spelerSkins = opslag.spelerSkins.filter(id => SPELER_SKINS[id]);   // (de oude kleur-versies bestaan niet meer)
    bewaar();
}, 3000);   // (ook als je om middernacht op de 1e nog aan het spelen bent)

// ⚙️ verdienen (wordt vanuit het spel aangeroepen)
function verdien(bolts, xp, precies = false) {   // precies = true: admin-cadeaus (die tellen we niet langzamer)
    if (typeof modus !== 'undefined' && modus === 'training') return;   // 🎯 oefenen = geen beloningen
    pasSeizoenCheck();
    if (!precies) bolts = Math.max(bolts > 0 ? 1 : 0, Math.round(bolts * BOLT_TEMPO));   // ⚙️ langzamer bolts verdienen
    if (typeof moei === 'function') bolts = Math.round(bolts * moei().bolts);   // ⚙️ moeilijker = meer bolts
    if (typeof prestigeBonus === 'function') bolts = Math.round(bolts * prestigeBonus());   // ⭐ prestige-sterren
    if (typeof dubbelTot !== 'undefined' && Date.now() < dubbelTot) { bolts *= 2; xp *= 2; }   // 📡 admin event: Double XP
    if (typeof modus !== 'undefined' && modus === 'admin') bolts *= 2;   // 📡 Admin World: dubbele bolts
    opslag.bolts += bolts;
    opslag.pas.xp += xp;
    if (typeof xpErbij === 'function' && xp > 0) xpErbij(xp);   // ⭐ speler-level
    if (typeof seizoenXp === 'function' && xp > 0) seizoenXp(xp);   // 📅 seizoens-tiers
    if (typeof statsBolts === 'function') statsBolts(bolts);   // 📊
    pasBeloningen();
    bewaar();
}

/** Nieuwe pass-levels gehaald? Dan krijg je de beloningen (alleen als je de pass hebt). */
function pasBeloningen() {
    if (!opslag.pas.gekocht) return;
    const lijst = pasLijst();
    const level = Math.min(lijst.length, Math.floor(opslag.pas.xp / PAS_XP));
    while (opslag.pas.geclaimd < level) {
        const b = lijst[opslag.pas.geclaimd];
        let dubbel = 0;   // dingen die je al had worden bolts
        if (b.bolts) opslag.bolts += b.bolts;
        if (b.speler) { if (opslag.spelerSkins.includes(b.speler)) dubbel++; else opslag.spelerSkins.push(b.speler); }
        if (b.bob) { if (opslag.bobSkins.includes(b.bob)) dubbel++; else opslag.bobSkins.push(b.bob); }
        if (b.emote !== undefined && opslag.emotes) { if (opslag.emotes.includes(b.emote)) dubbel++; else opslag.emotes.push(b.emote); }
        if (b.vorm) { opslag.vormSkins = opslag.vormSkins || ['standaard']; if (opslag.vormSkins.includes(b.vorm)) dubbel++; else opslag.vormSkins.push(b.vorm); }   // 🤖 een echte robot-skin
        if (b.wapen && opslag.wapenSkins) { if (opslag.wapenSkins.includes(b.wapen)) dubbel++; else opslag.wapenSkins.push(b.wapen); }
        opslag.bolts += dubbel * PAS_DUBBEL;
        opslag.pas.geclaimd++;
        if (typeof toonPopup === 'function' && gestart) toonPopup(`🎟️ PASS LEVEL ${opslag.pas.geclaimd}! ${beloningTekst(b)}`, '#c084fc');
    }
}
function beloningTekst(b) {
    return [b.bolts ? `⚙️ ${b.bolts}` : '', b.speler ? `🤖 ${SPELER_SKINS[b.speler].naam}` : '', b.bob ? `💚 ${BOB_SKINS[b.bob].naam}` : '',
        b.emote !== undefined && typeof DANS_NAMEN !== 'undefined' ? `🕺 ${DANS_NAMEN[b.emote]}` : '', b.wapen && typeof WAPEN_SKINS !== 'undefined' ? `🔫 ${WAPEN_SKINS[b.wapen].naam}` : '',
        b.vorm && typeof VORM_SKINS !== 'undefined' ? `${VORM_ICOON[b.vorm] || '🤖'} ${VORM_SKINS[b.vorm].naam} SKIN` : ''].filter(Boolean).join(' + ');
}

// 🎨 een skin aantrekken = de kleuren van de materialen veranderen
function trekSpelerSkinAan(id) {
    const k = SPELER_SKINS[id] || SPELER_SKINS.standaard;
    armMetaal.color.set(k.metaal); armDonker.color.set(k.donker);
    skinAccent.color.set(k.accent); skinAccent2.color.set(k.accent2);
    skinKleur.color.set(k.kleur); skinFel.color.set(k.fel);
}
function trekBobSkinAan(id) {
    const k = BOB_SKINS[id] || BOB_SKINS.klassiek;
    bobMat.lijf.color.set(k.lijf); bobMat.donker.color.set(k.donker); bobMat.gloed.color.set(k.gloed); bobMat.antenne.color.set(k.antenne);
}
trekSpelerSkinAan(opslag.gekozen.speler);
trekBobSkinAan(opslag.gekozen.bob);

// =====================================================================
// 🖥️ het shop-scherm
// =====================================================================
const shopStijl = document.createElement('style');
shopStijl.textContent = `
    .shopKop { display: flex; gap: 14px; align-items: center; margin-bottom: 10px; flex-wrap: wrap; justify-content: center; }
    .bolts { font-family: 'Orbitron'; font-weight: 900; font-size: 20px; color: #fde047; text-shadow: 0 0 10px #f59e0b; }
    .shopTabs { display: flex; gap: 6px; }
    .shopTab { font-family: 'Orbitron'; font-size: 13px; letter-spacing: 2px; padding: 8px 14px; border-radius: 10px; cursor: pointer; color: #cbd5e1; background: var(--paneel); border: 1px solid #334155; }
    .shopTab.aan { border-color: var(--cyaan); color: #fff; box-shadow: 0 0 12px rgba(34,211,238,0.35); }
    .skinKaart { display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 12px; background: rgba(15,23,42,0.75); border: 1px solid #334155; text-align: center; }
    .skinKaart.gekozen { border-color: #22c55e; box-shadow: 0 0 14px rgba(34,197,94,0.4); }
    .skinKaart.pas { border-color: #a855f7; }
    .skinVoorbeeld { height: 54px; border-radius: 8px; position: relative; overflow: hidden; }
    .skinVoorbeeld i { position: absolute; left: 10%; right: 10%; height: 4px; border-radius: 2px; }
    .skinKaart b { font-family: 'Orbitron'; font-size: 13px; letter-spacing: 1px; color: #fff; }
    .skinKnop { font-family: 'Orbitron'; font-size: 12px; font-weight: 700; padding: 8px; border-radius: 8px; cursor: pointer; border: none; }
    .skinKnop.koop { background: linear-gradient(90deg, #f59e0b, #fde047); color: #1c1917; }
    .skinKnop.kies { background: #1e293b; color: #e2e8f0; border: 1px solid #475569; }
    .skinKnop:disabled { opacity: 0.45; cursor: not-allowed; }
    .pasBalk { width: min(560px, 80vw); height: 14px; border-radius: 7px; background: #1e293b; overflow: hidden; border: 1px solid #a855f7; }
    .pasBalk div { height: 100%; background: linear-gradient(90deg, #7c3aed, #f472b6); box-shadow: 0 0 12px #a855f7; }
    .pasLevels { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; width: min(620px, 86vw); }
    .pasLevel { padding: 8px 6px; border-radius: 10px; background: rgba(15,23,42,0.75); border: 1px solid #334155; font-size: 13px; color: #cbd5e1; text-align: center; }
    .pasLevel.gehaald { border-color: #a855f7; background: rgba(88,28,135,0.35); color: #fff; }
    .fxKop { font-family: 'Orbitron'; letter-spacing: 3px; color: #67e8f9; margin: 4px 0 8px; }
    .kaartjes + .fxKop { margin-top: 16px; }
    .pasLevel .nr { font-family: 'Orbitron'; font-weight: 900; color: #c084fc; display: block; }
`;
document.head.appendChild(shopStijl);

let shopTab = 'dagelijks';   // 🔄 de shop opent op de dagelijkse shop
function tekenShop() {
    const vak = document.getElementById('tab-shop');
    const tabKnop = (id, tekst) => `<button class="shopTab ${shopTab === id ? 'aan' : ''}" data-shoptab="${id}">${tekst}</button>`;
    let inhoud = '';
    const vroeg = typeof vroegeToegang === 'function' && vroegeToegang();   // 🔒 early access
    if (!vroeg && (shopTab === 'dagelijks' || shopTab === 'vorm')) shopTab = 'robot';
    if (vroeg && !['dagelijks', 'up', 'pas'].includes(shopTab)) shopTab = 'dagelijks';   // 🔄 de hele shop is nu dagelijks (aantrekken doe je in de 🎒 LOCKER)
    if (shopTab === 'dagelijks' && typeof dagShopHtml === 'function') inhoud = dagShopHtml();   // 🔄 (skins3d.js)
    else if (shopTab === 'vorm' && typeof vormSkinsHtml === 'function') inhoud = vormSkinsHtml();   // 🤖
    else if (shopTab === 'bouw') {   // 🔧 robot-bouwer (gratis!)
        const keuze = opslag.bouw || { hoofd: 'standaard', benen: 'benen' };
        const rij = (soort, lijst) => Object.entries(lijst).map(([id, d]) => `<div class="skinKaart ${keuze[soort] === id ? 'gekozen' : ''}"><div class="skinVoorbeeld" style="background:#020617;font-size:30px;line-height:54px">${d.icoon}</div><b>${d.naam}</b>
            ${keuze[soort] === id ? '<button class="skinKnop kies" disabled>✅ ON</button>' : `<button class="skinKnop kies" data-bouw="${soort}:${id}">CHOOSE</button>`}</div>`).join('');
        inhoud = `<div class="tabInhoud"><div class="fxKop">🔧 HEAD (see it in third person: T)</div><div class="kaartjes">${rij('hoofd', HOOFDEN)}</div>
            <div class="fxKop">🦿 LEGS</div><div class="kaartjes">${rij('benen', BENEN)}</div></div>`;
    } else if (shopTab === 'up') {   // ⬆️ wapen-upgrades
        inhoud = `<div class="tabInhoud"><div class="fxKop">⬆️ WEAPON UPGRADES • every level = +15% damage</div><div class="kaartjes">` + (typeof hebWapen === "function" ? Object.keys(WAPENS).filter(hebWapen) : WAPEN_VOLGORDE).filter(id => WAPENS[id].schade > 0).map(id => {
            const lvl = upgradeLvl(id), max = lvl >= UPGRADE_MAX;
            return `<div class="skinKaart"><div class="skinVoorbeeld" style="background:#020617;font-size:30px;line-height:54px">${WAPENS[id].icoon}</div><b>${WAPENS[id].naam}</b>
                <div style="color:#fde047;letter-spacing:3px">${'★'.repeat(lvl)}${'☆'.repeat(UPGRADE_MAX - lvl)}</div>
                ${max ? '<button class="skinKnop kies" disabled>✅ MAX</button>' : `<button class="skinKnop koop" data-upgrade="${id}" ${opslag.bolts < UPGRADE_PRIJS(lvl) ? 'disabled' : ''}>⬆️ LVL ${lvl + 1} • ⚙️ ${UPGRADE_PRIJS(lvl)}</button>`}</div>`;
        }).join('') + `</div></div>`;
    } else if (shopTab === 'robot' || shopTab === 'bob') {
        const lijst = shopTab === 'robot' ? SPELER_SKINS : BOB_SKINS;
        const bezit = shopTab === 'robot' ? opslag.spelerSkins : opslag.bobSkins;
        const gekozen = shopTab === 'robot' ? opslag.gekozen.speler : opslag.gekozen.bob;
        inhoud = `<div class="kaartjes tabInhoud">` + Object.entries(lijst).map(([id, k]) => {
            const heb = bezit.includes(id);
            const voorbeeld = shopTab === 'robot'
                ? `background: linear-gradient(135deg, ${k.metaal}, ${k.donker});"><i style="top:18px;background:${k.accent};box-shadow:0 0 8px ${k.accent}"></i><i style="top:32px;background:${k.kleur}"></i>`
                : `background: linear-gradient(135deg, ${k.lijf}, ${k.donker});"><i style="top:20px;left:30%;right:55%;background:${k.gloed};box-shadow:0 0 8px ${k.gloed}"></i><i style="top:20px;left:55%;right:30%;background:${k.gloed};box-shadow:0 0 8px ${k.gloed}"></i>`;
            let knop;
            if (heb) knop = gekozen === id ? `<button class="skinKnop kies" disabled>✅ EQUIPPED</button>` : `<button class="skinKnop kies" data-kies="${id}">EQUIP</button>`;
            else if (k.pas) knop = `<button class="skinKnop kies" disabled>🎟️ PASS LEVEL ${k.pas}</button>`;
            else if (k.colab) knop = `<button class="skinKnop kies" disabled>🏰 WIN KINGDOM ARENA</button>`;
            else if (k.verhaal) knop = `<button class="skinKnop kies" disabled>📖 FINISH STORY MODE</button>`;
            else if (k.cadeau) knop = `<button class="skinKnop kies" disabled>🎁 GIFT CARD ONLY</button>`;
            else if (k.dev) knop = `<button class="skinKnop kies" disabled>💻 DEV CODE ONLY</button>`;
            else if (k.seizoenPas) knop = `<button class="skinKnop kies" disabled>🎟️ SEASON PASS</button>`;
            else if (k.rift) knop = `<button class="skinKnop kies" disabled>🌀 LIVE EVENT ONLY</button>`;
            else if (k.feest) { const f = feestInfo(k.feest); knop = feestBezig(k.feest) ? `<button class="skinKnop koop" data-feest="${shopTab === 'robot' ? 'speler' : 'bob'}:${id}">${f[2]} FREE! CLAIM</button>` : `<button class="skinKnop kies" disabled>${f[2]} ONLY AT ${f[1].toUpperCase()}</button>`; }
            else if (k.seizoen) knop = `<button class="skinKnop kies" disabled>📅 SEASON TIER 10</button>`;
            else if (k.geheim) knop = `<button class="skinKnop kies" disabled>🥚 FIND ALL 5 SECRETS (${typeof geheimenGevonden === 'function' ? geheimenGevonden().length : 0}/5)</button>`;
            else if (k.adminWereld) knop = `<button class="skinKnop kies" disabled>📡 WAVE 10 IN ADMIN WORLD</button>`;
            else knop = `<button class="skinKnop koop" data-koop="${id}" ${opslag.bolts < k.prijs ? 'disabled' : ''}>⚙️ ${k.prijs}</button>`;
            return `<div class="skinKaart ${heb && gekozen === id ? 'gekozen' : ''} ${k.pas ? 'pas' : ''}"><div class="skinVoorbeeld" style="${voorbeeld}</div><b>${k.naam}</b>${knop}</div>`;
        }).join('') + `</div>`;
    } else if (shopTab === 'fx') {
        const kaart = (soort, id, k, voorbeeld) => {
            const lijst = soort === 'laser' ? opslag.fx.lasers : opslag.fx.kills, gekozen = opslag.fx[soort] === id;
            const knop = lijst.includes(id) ? (gekozen ? `<button class="skinKnop kies" disabled>✅ EQUIPPED</button>` : `<button class="skinKnop kies" data-fxkies="${soort}:${id}">EQUIP</button>`)
                : `<button class="skinKnop koop" data-fxkoop="${soort}:${id}" ${opslag.bolts < k.prijs ? 'disabled' : ''}>⚙️ ${k.prijs}</button>`;
            return `<div class="skinKaart ${gekozen ? 'gekozen' : ''}">${voorbeeld}<b>${k.naam}</b>${knop}</div>`;
        };
        inhoud = `<div class="tabInhoud"><div class="fxKop">🔫 LASER COLOR</div><div class="kaartjes">`
            + Object.entries(LASER_KLEUREN).map(([id, k]) => kaart('laser', id, k, `<div class="skinVoorbeeld" style="background:#020617;display:flex;align-items:center;justify-content:center"><i style="position:static;width:80%;height:6px;background:${k.voorbeeld};box-shadow:0 0 10px ${k.kleur && k.kleur !== 'regenboog' ? k.kleur : '#a855f7'}"></i></div>`)).join('')
            + `</div><div class="fxKop">💥 KILL EFFECT</div><div class="kaartjes">`
            + Object.entries(KILL_FX).map(([id, k]) => kaart('kill', id, k, `<div class="skinVoorbeeld" style="background:#020617;font-size:34px;line-height:54px">${k.icoon}</div>`)).join('')
            + `</div></div>`;
    } else {
        const lijst = pasLijst();
        const level = Math.min(lijst.length, Math.floor(opslag.pas.xp / PAS_XP));
        const binnenLevel = level >= lijst.length ? 1 : (opslag.pas.xp % PAS_XP) / PAS_XP;
        const nu = new Date(), dagen = Math.max(1, Math.ceil((mmSeizoenStart(mmSeizoenNr(nu) + 1) - nu) / 86400000));   // 🗓️ tot het volgende seizoen (3,5 week)
        inhoud = `<div class="tabInhoud" style="display:flex;flex-direction:column;align-items:center;gap:12px">
            ${typeof liveSeasonHtml === 'function' ? liveSeasonHtml(opslag.pas.seizoen) : ''}
            <div style="font-family:Orbitron;letter-spacing:3px;color:#fde047">🎟️ ${pasSeizoenNaam(opslag.pas.seizoen)} PASS • 🔄 NEW PASS IN ${dagen} DAY${dagen === 1 ? '' : 'S'}</div>
            <div style="font-family:Orbitron;letter-spacing:3px;color:#e9d5ff">LEVEL ${level}/${lijst.length} • ${opslag.pas.xp} XP</div>
            <div class="pasBalk"><div style="width:${binnenLevel * 100}%"></div></div>
            ${opslag.pas.gekocht ? '<div style="color:#86efac">✅ You own the Arena Pass! Rewards come in automatically while you play.</div>'
                : `<button class="knop" data-koopPas="1" ${opslag.bolts < PAS_PRIJS ? 'disabled' : ''}>🎟️ GET PASS • ⚙️ ${PAS_PRIJS}</button>
                   <div style="color:#94a3b8;font-size:14px">Your XP already counts! Levels you reached are given right away when you get the pass.</div>`}
            <div style="color:#94a3b8;font-size:13px">Every season (3.5 weeks) a NEW pass with new rewards. Already own a reward? You get ⚙️ ${PAS_DUBBEL} instead.</div>
            <div class="pasLevels">${lijst.map((b, i) => `<div class="pasLevel ${opslag.pas.gekocht && i < opslag.pas.geclaimd ? 'gehaald' : ''}"><span class="nr">${i + 1}</span>${beloningTekst(b)}</div>`).join('')}</div>
        </div>`;
    }
    vak.innerHTML = `<h2>SHOP</h2>
        <div class="shopKop"><div class="bolts">⚙️ ${opslag.bolts} BOLTS${vroeg && opslag.piraatToken ? ' <span class="tokens">• 💎 MYTHIC BOLT OWNER</span>' : ''}</div>
            <div class="shopTabs">${vroeg ? tabKnop('dagelijks', '🔄 DAILY SHOP') + tabKnop('up', '⬆️ UPGRADES') + tabKnop('pas', '🎟️ PASS') : tabKnop('robot', '🤖 ROBOT') + tabKnop('bob', '💚 BOB') + tabKnop('fx', '🎨 FX') + tabKnop('up', '⬆️ UPGRADES') + tabKnop('bouw', '🔧 BUILD') + tabKnop('pas', '🎟️ PASS')}</div></div>
        ${inhoud}
        <div style="color:#64748b;font-size:13px;margin-bottom:8px">Earn bolts by playing: destroy robots, clear waves, win! (In-game only, no real money.)</div>
        <button class="terug" data-tab="menu">◀ BACK</button>`;
    // knoppen
    if (typeof shopExtraKnoppen === 'function') shopExtraKnoppen(vak);   // 🔄🤖
    vak.querySelectorAll('[data-shoptab]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); shopTab = k.dataset.shoptab; tekenShop(); }));
    vak.querySelectorAll('[data-tab]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); toonTab(k.dataset.tab); }));
    vak.querySelectorAll('[data-koop]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); koop(k.dataset.koop); }));
    vak.querySelectorAll('[data-kies]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); kies(k.dataset.kies); }));
    vak.querySelectorAll('[data-kooppas]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); koopPas(); }));
    vak.querySelectorAll('[data-bouw]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); const [s, id] = k.dataset.bouw.split(':'); kiesBouw(s, id); }));
    vak.querySelectorAll('[data-upgrade]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); koopUpgrade(k.dataset.upgrade); }));
    vak.querySelectorAll('[data-fxkoop]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); koopFx(...k.dataset.fxkoop.split(':')); }));
    vak.querySelectorAll('[data-fxkies]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); const [s, id] = k.dataset.fxkies.split(':'); opslag.fx[s] = id; bewaar(); tekenShop(); }));
}

function koop(id) {
    const lijst = shopTab === 'robot' ? SPELER_SKINS : BOB_SKINS;
    const bezit = shopTab === 'robot' ? opslag.spelerSkins : opslag.bobSkins;
    const k = lijst[id];
    if (!k || !k.prijs || k.pas || k.colab || k.adminWereld || k.verhaal || k.feest || k.seizoen || k.geheim || k.cadeau || k.rift || k.seizoenPas || k.dev || bezit.includes(id) || opslag.bolts < k.prijs) return;
    opslag.bolts -= k.prijs;
    bezit.push(id);
    bewaar();
    geluid('powerup');
    kies(id);
}
function koopFx(soort, id) {
    const k = (soort === 'laser' ? LASER_KLEUREN : KILL_FX)[id], lijst = soort === 'laser' ? opslag.fx.lasers : opslag.fx.kills;
    if (!k || lijst.includes(id) || opslag.bolts < k.prijs) return;
    opslag.bolts -= k.prijs;
    lijst.push(id);
    opslag.fx[soort] = id;
    bewaar();
    geluid('powerup');
    tekenShop();
}
/** 🔫 de kleur van jouw laser (null = de normale kleur van het wapen) */
function laserKleur() {
    const k = LASER_KLEUREN[opslag.fx.laser];
    if (!k || !k.kleur) return null;
    if (k.kleur === 'regenboog') return `hsl(${Math.floor(performance.now() / 6) % 360}, 95%, 60%)`;   // de kleur draait rond: regenboog!
    return k.kleur;
}
/** 💥 het kill-effect dat je in de shop gekozen hebt (komt bovenop de normale ontploffing) */
function killEffect(plek, kleur) {
    const fx = opslag.fx.kill;
    if (fx === 'confetti') {
        ['#f472b6', '#fde047', '#4ade80', '#22d3ee', '#a78bfa'].forEach(c => vonken(plek, c, 8, 7));
    } else if (fx === 'pixels') {
        for (let i = 0; i < 18; i++) {
            const blok = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), new THREE.MeshBasicMaterial({ color: i % 2 ? '#e879f9' : '#22d3ee' }));
            blok.position.copy(plek);
            scene.add(blok);
            stukjes.push({ mesh: blok, snelheid: new THREE.Vector3((Math.random() - 0.5) * 9, Math.random() * 7 + 2, (Math.random() - 0.5) * 9), draai: new THREE.Vector3(8, 8, 0), tijd: 1.6 });
        }
    } else if (fx === 'geest') {
        const doek = document.createElement('canvas'); doek.width = 128; doek.height = 128;
        const c = doek.getContext('2d'); c.font = '100px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('👻', 64, 70);
        const geest = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, opacity: 0.9 }));
        geest.scale.set(1.6, 1.6, 1); geest.position.copy(plek);
        scene.add(geest);
        stukjes.push({ mesh: geest, snelheid: new THREE.Vector3(0, 1.6, 0), tijd: 1.8, rook: true });
    } else if (fx === 'bliksem') {
        laserStraal(plek.clone().add(new THREE.Vector3(0, 22, 0)), plek, '#e0f2fe', 0.14, 0.3);
        vonken(plek, '#bae6fd', 16, 6);
    }
}
function kies(id) {
    if (shopTab === 'robot') { if (!opslag.spelerSkins.includes(id)) return; opslag.gekozen.speler = id; trekSpelerSkinAan(id); }
    else { if (!opslag.bobSkins.includes(id)) return; opslag.gekozen.bob = id; trekBobSkinAan(id); }
    bewaar();
    tekenShop();
}
function koopPas() {
    if (opslag.pas.gekocht || opslag.bolts < PAS_PRIJS) return;
    opslag.bolts -= PAS_PRIJS;
    opslag.pas.gekocht = true;
    pasBeloningen();   // levels die je al gehaald had krijg je meteen
    bewaar();
    geluid('golf');
    tekenShop();
}

/** 📖 Story Hero-skin: alle hoofdstukken gehaald */
function ontgrendelVerhaalSkin() {
    if (opslag.spelerSkins.includes('verhaal')) return;
    opslag.spelerSkins.push('verhaal');
    bewaar();
    setTimeout(() => toonPopup('📖 EXCLUSIVE SKIN UNLOCKED: STORY HERO!', '#4ade80'), 2500);
}
/** 📡 Admin-skin: wave 10 halen in een Admin World */
function ontgrendelAdminSkin() {
    if (opslag.spelerSkins.includes('admin')) return;
    opslag.spelerSkins.push('admin');
    bewaar();
    setTimeout(() => toonPopup('📡 EXCLUSIVE SKIN UNLOCKED: ADMIN!', '#f43f5e'), 700);
}
/** 👑 colab-skin vrijspelen (als je de Kingdom-arena wint) */
function ontgrendelColab() {
    if (opslag.spelerSkins.includes('kingdom')) return;
    opslag.spelerSkins.push('kingdom');
    bewaar();
    setTimeout(() => toonPopup('👑 COLAB SKIN UNLOCKED: KINGDOM KNIGHT!', '#facc15'), 700);
}

// de shop opnieuw tekenen als je hem opent (zodat je bolts kloppen)
document.querySelector('[data-tab="shop"]').addEventListener('click', () => tekenShop());
tekenShop();
