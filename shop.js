'use strict';
// =====================================================================
// 🛒 SHOP: skins voor jou en voor Bob, en de Arena Pass.
//
// ⚙️ Je betaalt met BOLTS: munten die je ALLEEN in het spel verdient door te spelen.
//    (Geen echt geld! Je kunt niks kopen met echt geld.)
// 💾 Alles wordt onthouden in je browser (localStorage).
// =====================================================================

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
    kingdom:   { naam: 'Kingdom Knight', colab: true, metaal: '#d1d5db', donker: '#1e3a8a', accent: '#facc15', accent2: '#22c55e', kleur: '#1d4ed8', fel: '#fde047' }
};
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
// 🎟️ ARENA PASS: kost bolts, en elk level (elke PAS_XP xp) geeft een beloning
const PAS_PRIJS = 800;
const PAS_XP = 500;
const PAS_BELONINGEN = [
    { bolts: 100 },
    { bob: 'hologram' },
    { bolts: 150 },
    { speler: 'galaxy' },
    { bolts: 200 },
    { bob: 'koning' },
    { bolts: 250 },
    { speler: 'magma' },
    { bolts: 300 },
    { speler: 'diamant', bob: 'diamantbob' }
];

// 💾 opslag
let opslag = { bolts: 0, spelerSkins: ['standaard'], bobSkins: ['klassiek'], gekozen: { speler: 'standaard', bob: 'klassiek' }, pas: { gekocht: false, xp: 0, geclaimd: 0 } };
try {
    const oud = JSON.parse(localStorage.getItem('robotarena_shop') || 'null');
    if (oud && typeof oud === 'object') opslag = { ...opslag, ...oud, gekozen: { ...opslag.gekozen, ...(oud.gekozen || {}) }, pas: { ...opslag.pas, ...(oud.pas || {}) } };
} catch (e) { /* geen opslag beschikbaar */ }
function bewaar() { try { localStorage.setItem('robotarena_shop', JSON.stringify(opslag)); } catch (e) { /* */ } }

// ⚙️ verdienen (wordt vanuit het spel aangeroepen)
function verdien(bolts, xp) {
    if (typeof moei === 'function') bolts = Math.round(bolts * moei().bolts);   // ⚙️ moeilijker = meer bolts
    if (typeof dubbelTot !== 'undefined' && Date.now() < dubbelTot) { bolts *= 2; xp *= 2; }   // 📡 admin event: Double XP
    opslag.bolts += bolts;
    opslag.pas.xp += xp;
    pasBeloningen();
    bewaar();
}

/** Nieuwe pass-levels gehaald? Dan krijg je de beloningen (alleen als je de pass hebt). */
function pasBeloningen() {
    if (!opslag.pas.gekocht) return;
    const level = Math.min(PAS_BELONINGEN.length, Math.floor(opslag.pas.xp / PAS_XP));
    while (opslag.pas.geclaimd < level) {
        const b = PAS_BELONINGEN[opslag.pas.geclaimd];
        if (b.bolts) opslag.bolts += b.bolts;
        if (b.speler && !opslag.spelerSkins.includes(b.speler)) opslag.spelerSkins.push(b.speler);
        if (b.bob && !opslag.bobSkins.includes(b.bob)) opslag.bobSkins.push(b.bob);
        opslag.pas.geclaimd++;
        if (typeof toonPopup === 'function' && gestart) toonPopup(`🎟️ PASS LEVEL ${opslag.pas.geclaimd}! ${beloningTekst(b)}`, '#c084fc');
    }
}
function beloningTekst(b) {
    return [b.bolts ? `⚙️ ${b.bolts}` : '', b.speler ? `🤖 ${SPELER_SKINS[b.speler].naam}` : '', b.bob ? `💚 ${BOB_SKINS[b.bob].naam}` : ''].filter(Boolean).join(' + ');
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
    .pasLevel .nr { font-family: 'Orbitron'; font-weight: 900; color: #c084fc; display: block; }
`;
document.head.appendChild(shopStijl);

let shopTab = 'robot';
function tekenShop() {
    const vak = document.getElementById('tab-shop');
    const tabKnop = (id, tekst) => `<button class="shopTab ${shopTab === id ? 'aan' : ''}" data-shoptab="${id}">${tekst}</button>`;
    let inhoud = '';
    if (shopTab === 'robot' || shopTab === 'bob') {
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
            else knop = `<button class="skinKnop koop" data-koop="${id}" ${opslag.bolts < k.prijs ? 'disabled' : ''}>⚙️ ${k.prijs}</button>`;
            return `<div class="skinKaart ${heb && gekozen === id ? 'gekozen' : ''} ${k.pas ? 'pas' : ''}"><div class="skinVoorbeeld" style="${voorbeeld}</div><b>${k.naam}</b>${knop}</div>`;
        }).join('') + `</div>`;
    } else {
        const level = Math.min(PAS_BELONINGEN.length, Math.floor(opslag.pas.xp / PAS_XP));
        const binnenLevel = level >= PAS_BELONINGEN.length ? 1 : (opslag.pas.xp % PAS_XP) / PAS_XP;
        inhoud = `<div class="tabInhoud" style="display:flex;flex-direction:column;align-items:center;gap:12px">
            <div style="font-family:Orbitron;letter-spacing:3px;color:#e9d5ff">LEVEL ${level}/${PAS_BELONINGEN.length} • ${opslag.pas.xp} XP</div>
            <div class="pasBalk"><div style="width:${binnenLevel * 100}%"></div></div>
            ${opslag.pas.gekocht ? '<div style="color:#86efac">✅ You own the Arena Pass! Rewards come in automatically while you play.</div>'
                : `<button class="knop" data-koopPas="1" ${opslag.bolts < PAS_PRIJS ? 'disabled' : ''}>🎟️ GET PASS • ⚙️ ${PAS_PRIJS}</button>
                   <div style="color:#94a3b8;font-size:14px">Your XP already counts! Levels you reached are given right away when you get the pass.</div>`}
            <div class="pasLevels">${PAS_BELONINGEN.map((b, i) => `<div class="pasLevel ${opslag.pas.gekocht && i < opslag.pas.geclaimd ? 'gehaald' : ''}"><span class="nr">${i + 1}</span>${beloningTekst(b)}</div>`).join('')}</div>
        </div>`;
    }
    vak.innerHTML = `<h2>SHOP</h2>
        <div class="shopKop"><div class="bolts">⚙️ ${opslag.bolts} BOLTS</div>
            <div class="shopTabs">${tabKnop('robot', '🤖 ROBOT')}${tabKnop('bob', '💚 BOB')}${tabKnop('pas', '🎟️ PASS')}</div></div>
        ${inhoud}
        <div style="color:#64748b;font-size:13px;margin-bottom:8px">Earn bolts by playing: destroy robots, clear waves, win! (In-game only, no real money.)</div>
        <button class="terug" data-tab="menu">◀ BACK</button>`;
    // knoppen
    vak.querySelectorAll('[data-shoptab]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); shopTab = k.dataset.shoptab; tekenShop(); }));
    vak.querySelectorAll('[data-tab]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); toonTab(k.dataset.tab); }));
    vak.querySelectorAll('[data-koop]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); koop(k.dataset.koop); }));
    vak.querySelectorAll('[data-kies]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); kies(k.dataset.kies); }));
    vak.querySelectorAll('[data-kooppas]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); koopPas(); }));
}

function koop(id) {
    const lijst = shopTab === 'robot' ? SPELER_SKINS : BOB_SKINS;
    const bezit = shopTab === 'robot' ? opslag.spelerSkins : opslag.bobSkins;
    const k = lijst[id];
    if (!k || k.pas || k.colab || bezit.includes(id) || opslag.bolts < k.prijs) return;
    opslag.bolts -= k.prijs;
    bezit.push(id);
    bewaar();
    geluid('powerup');
    kies(id);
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
