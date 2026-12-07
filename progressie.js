'use strict';
// =====================================================================
// 📈 PROGRESSIE: 📅 seizoenen • 🏅 rangen • ⭐ prestige • 🎄 feestdagskins • 📊 statistieken
// Alles wordt bewaard in `opslag` (shop.js), dus het gaat ook mee met je cloud save.
// =====================================================================

// ⚙️ instellingen
const SEIZOEN_TIER_XP = 400;       // 📅 zoveel XP per seizoens-tier
const SEIZOEN_TIERS = 10;          // 📅 op tier 10 krijg je de seizoensskin
const SEIZOEN_TIER_BOLTS = 25;     // 📅 tier 3 = 3 x 25 = 75 bolts
const SEIZOEN_RANG_HOUDEN = 0.6;   // 🏅 nieuw seizoen: je houdt 60% van je rangpunten
const PRESTIGE_LEVEL = 15;         // ⭐ vanaf dit level kun je prestige doen
const PRESTIGE_MAX = 10;           // ⭐ maximaal 10 sterren
const PRESTIGE_BONUS = 0.05;       // ⭐ elke ster = 5% meer bolts

// 🏅 de rangen: [naam, icoon, kleur, punten nodig]
const RANGEN = [
    ['BRONZE', '🥉', '#d97706', 0], ['SILVER', '🥈', '#cbd5e1', 100], ['GOLD', '🥇', '#facc15', 250], ['PLATINUM', '💠', '#67e8f9', 450],
    ['DIAMOND', '💎', '#60a5fa', 700], ['CHAMPION', '🏆', '#f472b6', 1000], ['LEGEND', '👑', '#c084fc', 1400]
];
// 🏅 rangpunten voor winnen per modus (verliezen kost RANG_VERLIES, behalve in de "rustige" modi)
const RANG_WINST = { campaign: 30, daily: 20, story: 15, gungame: 25, oneshot: 35, voetbal: 20, storm: 25, puzzel: 15, br: 40, admin: 20 };
const RANG_VERLIES = 10;
const RANG_MOEI = { easy: 0.5, normal: 1, hard: 1.5, insane: 2.2 };

// 📅 seizoenen: elke maand een nieuw seizoen (met een eigen skin op tier 10)
const SEIZOENEN = {
    1: ['NEW YEAR NEON', '🎆', '#0f172a', '#facc15', '#f472b6'], 2: ['LOVE BOTS', '💘', '#4c0519', '#fb7185', '#fda4af'],
    3: ['SPRING CIRCUIT', '🌱', '#14532d', '#86efac', '#fde047'], 4: ['EGG HUNT', '🥚', '#fef9c3', '#a78bfa', '#f9a8d4'],
    5: ['SUNNY STEEL', '☀️', '#78350f', '#fde047', '#fb923c'], 6: ['SUMMER BLAST', '🏖️', '#0c4a6e', '#22d3ee', '#fde68a'],
    7: ['HEAT WAVE', '🔥', '#450a0a', '#f97316', '#fde047'], 8: ['DEEP SPACE', '🪐', '#1e1b4b', '#a78bfa', '#22d3ee'],
    9: ['BACK TO SCHOOL', '🎒', '#1e3a8a', '#fde047', '#ef4444'], 10: ['SPOOKY BOTS', '🎃', '#1c1917', '#f97316', '#a3e635'],
    11: ['THUNDER STORM', '⛈️', '#172554', '#fde047', '#93c5fd'], 12: ['FROZEN CIRCUITS', '❄️', '#e0f2fe', '#38bdf8', '#ffffff']
};
// 🎄 feestdagen: [id, naam, icoon, van [maand, dag], tot [maand, dag], skin-kleuren]
const FEESTEN = [
    ['kerst', 'Christmas', '🎄', [12, 1], [12, 26], { metaal: '#b91c1c', donker: '#14532d', accent: '#fde047', accent2: '#ffffff', kleur: '#15803d', fel: '#fef08a' }],
    ['nieuwjaar', 'New Year', '🎆', [12, 27], [1, 6], { metaal: '#0f172a', donker: '#020617', accent: '#facc15', accent2: '#f472b6', kleur: '#7c3aed', fel: '#fde68a' }],
    ['valentijn', 'Valentine', '💘', [2, 7], [2, 15], { metaal: '#fda4af', donker: '#881337', accent: '#f43f5e', accent2: '#ffffff', kleur: '#e11d48', fel: '#fecdd3' }],
    ['pasen', 'Easter', '🐣', [3, 25], [4, 20], { metaal: '#fef9c3', donker: '#4d7c0f', accent: '#a78bfa', accent2: '#f9a8d4', kleur: '#facc15', fel: '#fef08a' }],
    ['halloween', 'Halloween', '🎃', [10, 15], [10, 31], { metaal: '#1c1917', donker: '#0c0a09', accent: '#f97316', accent2: '#a3e635', kleur: '#ea580c', fel: '#fdba74' }]
];

// ---------------------------------------------------------------------
// 💾 opslag aanvullen (oude saves hebben dit nog niet)
// ---------------------------------------------------------------------
const nu = () => new Date();
const seizoenId = (d = nu()) => mmSeizoenId(d);   // 🗓️ (seizoenen van 3,5 week: seizoenklok.js)
opslag.rang = opslag.rang || { rp: 0, hoogste: 0 };
opslag.prestige = opslag.prestige || 0;
opslag.seizoen = opslag.seizoen || { id: seizoenId(), xp: 0, tier: 0 };
opslag.stats = { spellen: 0, wins: 0, verloren: 0, tijd: 0, kills: 0, schoten: 0, raak: 0, boltsTotaal: 0, besteEndless: 0, wapens: {}, modi: {}, ...(opslag.stats || {}) };
// nieuw seizoen begonnen? dan zakt je rang een stukje (zo kan iedereen weer opklimmen) en begin je op tier 0
if (opslag.seizoen.id !== seizoenId()) {
    opslag.rang.rp = Math.floor(opslag.rang.rp * SEIZOEN_RANG_HOUDEN);
    opslag.seizoen = { id: seizoenId(), xp: 0, tier: 0 };
    setTimeout(() => toonPopup(`📅 NEW SEASON: ${seizoenNu()[1]} ${seizoenNu()[0]}!`, '#fde047'), 2500);
}
bewaar();

function seizoenNu() { return SEIZOENEN[Number(seizoenId().split('-')[1])]; }   // (elk seizoen-nummer heeft zijn eigen thema)
function dagenTotVolgendSeizoen() { const d = nu(), i = mmSeizoenNr(d); if (i < 0) return Math.ceil((new Date(d.getFullYear(), d.getMonth() + 1, 1) - d) / 86400000); return Math.ceil((mmSeizoenStart(i + 1) - d) / 86400000); }   // 🗓️ tot het volgende seizoen

// 🎨 de skins van dit seizoen en de feestdagen in de shop zetten
(() => {
    Object.entries(SEIZOENEN).forEach(([maand, [naam, , metaal, accent, accent2]]) => {
        const id = `seizoen${maand}`;
        if (Number(maand) === nu().getMonth() + 1 || opslag.spelerSkins.includes(id))   // alleen die van NU (en die je al hebt)
            SPELER_SKINS[id] = { naam: `${naam}`, seizoen: Number(maand), metaal, donker: '#0f172a', accent, accent2, kleur: accent, fel: accent2 };
    });
    FEESTEN.forEach(([id, naam, , , , kleuren]) => { SPELER_SKINS[`feest_${id}`] = { naam: `${naam}`, feest: id, ...kleuren }; });
    BOB_SKINS.feest_kerstbob = { naam: 'Santa Bob', feest: 'kerst', lijf: '#dc2626', donker: '#7f1d1d', gloed: '#ffffff', antenne: '#fde047' };
})();

/** is dit feest nu bezig? (werkt ook als het over nieuwjaar heen loopt) */
function feestBezig(id) {
    const f = FEESTEN.find(x => x[0] === id); if (!f) return false;
    const d = nu(), dag = (d.getMonth() + 1) * 100 + d.getDate(), van = f[3][0] * 100 + f[3][1], tot = f[4][0] * 100 + f[4][1];
    return van <= tot ? dag >= van && dag <= tot : dag >= van || dag <= tot;
}
function feestInfo(id) { return FEESTEN.find(x => x[0] === id); }
/** een feestdagskin ophalen (gratis, maar alleen tijdens het feest) */
function claimFeest(lijstNaam, id) {
    const skin = (lijstNaam === 'bob' ? BOB_SKINS : SPELER_SKINS)[id], bezit = lijstNaam === 'bob' ? opslag.bobSkins : opslag.spelerSkins;
    if (!skin || !skin.feest || !feestBezig(skin.feest) || bezit.includes(id)) return;
    bezit.push(id); bewaar(); geluid('powerup');
    toonPopup(`${feestInfo(skin.feest)[2]} ${skin.naam.toUpperCase()} SKIN IS YOURS!`, '#fde047');
    if (typeof tekenShop === 'function') tekenShop();
}
document.addEventListener('click', e => {
    const k = e.target.closest && e.target.closest('[data-feest]');
    if (!k) return;
    e.stopPropagation();
    const [lijst, id] = k.dataset.feest.split(':');
    claimFeest(lijst, id);
});

// ---------------------------------------------------------------------
// 📅 seizoens-XP (vanuit verdien() in shop.js)
// ---------------------------------------------------------------------
function seizoenXp(xp) {
    const s = opslag.seizoen;
    s.xp += xp;
    while (s.tier < SEIZOEN_TIERS && s.xp >= (s.tier + 1) * SEIZOEN_TIER_XP) {
        s.tier++;
        const id = `seizoen${nu().getMonth() + 1}`;
        if (s.tier === SEIZOEN_TIERS) {
            if (!opslag.spelerSkins.includes(id)) opslag.spelerSkins.push(id);
            setTimeout(() => toonBanner(`${seizoenNu()[1]} SEASON TIER ${s.tier}!`, `${seizoenNu()[0]} SKIN UNLOCKED!`), 900);
        } else {
            opslag.bolts += SEIZOEN_TIER_BOLTS * s.tier;
            setTimeout(() => toonPopup(`${seizoenNu()[1]} SEASON TIER ${s.tier}! +${SEIZOEN_TIER_BOLTS * s.tier} ⚙️`, '#fde047'), 900);
        }
    }
    tekenRangBalk();
}
/** ⭐ prestige: elke ster geeft meer bolts */
function prestigeBonus() { return 1 + opslag.prestige * PRESTIGE_BONUS; }

// ---------------------------------------------------------------------
// 🏅 rangen
// ---------------------------------------------------------------------
function rangVan(rp) { let r = RANGEN[0]; RANGEN.forEach(x => { if (rp >= x[3]) r = x; }); return r; }
function volgendeRang(rp) { return RANGEN.find(x => x[3] > rp) || null; }
function rangPunten(erbij) {
    if (!erbij) return;
    const voor = rangVan(opslag.rang.rp);
    opslag.rang.rp = Math.max(0, opslag.rang.rp + erbij);
    opslag.rang.hoogste = Math.max(opslag.rang.hoogste, opslag.rang.rp);
    const na = rangVan(opslag.rang.rp);
    bewaar();
    setTimeout(() => toonPopup(`🏅 ${erbij > 0 ? '+' : ''}${erbij} RANK POINTS (${opslag.rang.rp} RP)`, erbij > 0 ? '#4ade80' : '#f87171'), 1600);
    if (na !== voor) setTimeout(() => toonBanner(`${na[1]} ${na[0]}!`, erbij > 0 ? 'RANK UP!' : 'RANK DOWN...', erbij < 0), 2600);
    tekenRangBalk();
}

// ---------------------------------------------------------------------
// 📊 statistieken bijhouden
// ---------------------------------------------------------------------
let statsSpel = null, statsBewaarTimer = 0;
function updateProgressie(dt) {
    if (!gestart) return;
    if (statsSpel !== startTijd) {   // een nieuw spel is begonnen
        statsSpel = startTijd;
        opslag.stats.spellen++;
        opslag.stats.modi[modus] = (opslag.stats.modi[modus] || 0) + 1;
    }
    if (spelBezig && !dood && !gewonnen) {
        opslag.stats.tijd += dt;
        statsBewaarTimer += dt;
        if (statsBewaarTimer > 10) { statsBewaarTimer = 0; bewaar(); }
    }
}
function statsKill(robot) {
    if (!gestart || versus || robot.userData.soort.oefen || (robot.userData.brDoder && robot.userData.brDoder !== 'jij')) return;
    opslag.stats.kills++;
    opslag.stats.wapens[actiefWapen] = (opslag.stats.wapens[actiefWapen] || 0) + 1;
}
/** het spel is voorbij (gewonnen of verloren) */
function progressieEinde(gewonnenNu) {
    if (versus || coopGast() || modus === 'training') return;
    if (progressieEinde.laatste === startTijd) return;   // maar 1 keer per spel
    progressieEinde.laatste = startTijd;
    const st = opslag.stats;
    if (gewonnenNu) st.wins++; else st.verloren++;
    st.schoten += schoten; st.raak += raakSchoten;
    if (modus === 'endless') st.besteEndless = Math.max(st.besteEndless, golf);
    // rangpunten
    const moeiMaal = ['campaign', 'endless', 'daily', 'admin'].includes(modus) ? (RANG_MOEI[moeilijkheid] || 1) : 1;
    let erbij = 0;
    if (modus === 'endless') erbij = Math.round(golf * 2 * moeiMaal);   // endless: je kunt niet "winnen", dus punten per wave
    else if (gewonnenNu) erbij = Math.round((RANG_WINST[modus] || 15) * moeiMaal);
    else if (!['story', 'puzzel', 'voetbal'].includes(modus)) erbij = -RANG_VERLIES;
    rangPunten(erbij);
    bewaar();
}
/** ⚙️ alle bolts die je ooit verdiende (vanuit verdien() in shop.js) */
function statsBolts(b) { opslag.stats.boltsTotaal += b; }

// ---------------------------------------------------------------------
// ⭐ prestige
// ---------------------------------------------------------------------
function doePrestige() {
    if (gestart || opslag.prestige >= PRESTIGE_MAX || levelVan(opslag.xpTotaal) < PRESTIGE_LEVEL) return;
    opslag.prestige++;
    opslag.xpTotaal = 0;
    bewaar();
    if (typeof tekenLevel === 'function') tekenLevel();
    tekenRangBalk(); tekenStats();
    toonBanner(`⭐ PRESTIGE ${opslag.prestige}!`, `LEVEL RESET • +${Math.round(opslag.prestige * PRESTIGE_BONUS * 100)}% BOLTS FOREVER`);
    geluid('golf');
}

// ---------------------------------------------------------------------
// 🖥️ het menu: een balkje met je rang + seizoen, en het STATS-scherm
// ---------------------------------------------------------------------
function tekenRangBalk() {
    const el = document.getElementById('rangBalk'); if (!el) return;
    const r = rangVan(opslag.rang.rp), s = opslag.seizoen, sz = seizoenNu();
    el.innerHTML = `<span style="color:${r[2]}">${r[1]} ${r[0]} • ${opslag.rang.rp} RP</span>`
        + `<span>${sz[1]} ${sz[0]} • TIER ${s.tier}/${SEIZOEN_TIERS}</span>`
        + (opslag.prestige ? `<span style="color:#fde047">${'⭐'.repeat(Math.min(opslag.prestige, 5))}${opslag.prestige > 5 ? ` x${opslag.prestige}` : ''}</span>` : '');
}
function tijdTekst(sec) { const u = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return u ? `${u}h ${m}m` : `${m}m`; }
function tekenStats() {
    const vak = document.getElementById('statsInhoud'); if (!vak) return;
    const st = opslag.stats, r = rangVan(opslag.rang.rp), volgende = volgendeRang(opslag.rang.rp), s = opslag.seizoen, sz = seizoenNu();
    const lvl = levelVan(opslag.xpTotaal);
    const favoriet = Object.entries(st.wapens).sort((a, b) => b[1] - a[1])[0];
    const favModus = Object.entries(st.modi).sort((a, b) => b[1] - a[1])[0];
    const vak2 = (icoon, titel, waarde) => `<div class="statVak"><span>${icoon}</span><small>${titel}</small><b>${waarde}</b></div>`;
    const balk = (deel, kleur) => `<div class="lvlBalk" style="margin:6px 0"><div style="width:${Math.min(100, deel * 100)}%;background:${kleur}"></div></div>`;
    const prestigeKan = opslag.prestige < PRESTIGE_MAX && lvl >= PRESTIGE_LEVEL;
    vak.innerHTML = `
        <div class="statKaarten">
            <div class="statKaart" style="border-color:${r[2]}"><div class="groot">${r[1]}</div><b style="color:${r[2]}">${r[0]}</b><small>${opslag.rang.rp} RP${volgende ? ` • ${volgende[3] - opslag.rang.rp} to ${volgende[1]} ${volgende[0]}` : ' • MAX RANK!'}</small>
                ${balk(volgende ? (opslag.rang.rp - r[3]) / (volgende[3] - r[3]) : 1, r[2])}<small>Best ever: ${rangVan(opslag.rang.hoogste)[1]} ${opslag.rang.hoogste} RP • Win = RP, lose = -${RANG_VERLIES} RP</small></div>
            <div class="statKaart" style="border-color:#fde047"><div class="groot">${sz[1]}</div><b>SEASON: ${sz[0]}</b><small>Tier ${s.tier}/${SEIZOEN_TIERS} • ${s.xp} XP • ends in ${dagenTotVolgendSeizoen()} days</small>
                ${balk(s.tier >= SEIZOEN_TIERS ? 1 : (s.xp - s.tier * SEIZOEN_TIER_XP) / SEIZOEN_TIER_XP, '#fde047')}<small>Every tier = bolts • Tier ${SEIZOEN_TIERS} = the ${sz[0]} skin!</small></div>
            <div class="statKaart" style="border-color:#c084fc"><div class="groot">${opslag.prestige ? '⭐'.repeat(Math.min(5, opslag.prestige)) : '☆'}</div><b>PRESTIGE ${opslag.prestige}/${PRESTIGE_MAX}</b><small>Level ${lvl} • at level ${PRESTIGE_LEVEL}: reset your level for a ⭐ and +${Math.round(PRESTIGE_BONUS * 100)}% bolts forever (now +${Math.round(opslag.prestige * PRESTIGE_BONUS * 100)}%)</small>
                <button class="skinKnop ${prestigeKan ? 'koop' : 'kies'}" id="prestigeKnop" ${prestigeKan ? '' : 'disabled'}>${opslag.prestige >= PRESTIGE_MAX ? '⭐ MAX PRESTIGE' : prestigeKan ? '⭐ PRESTIGE NOW!' : `🔒 LEVEL ${PRESTIGE_LEVEL}`}</button></div>
        </div>
        <div class="statRaster">
            ${vak2('🎮', 'GAMES', st.spellen)}${vak2('🏆', 'WINS', st.wins)}${vak2('💀', 'LOSSES', st.verloren)}${vak2('⏱️', 'PLAY TIME', tijdTekst(st.tijd))}
            ${vak2('💥', 'ROBOTS DESTROYED', st.kills)}${vak2('🎯', 'HEADSHOTS', (typeof prestaties !== 'undefined' && prestaties.tel.headshots) || 0)}${vak2('🔫', 'ACCURACY', st.schoten ? Math.round(st.raak / st.schoten * 100) + '%' : '-')}${vak2('⚙️', 'BOLTS EARNED', st.boltsTotaal)}
            ${vak2('❤️', 'FAVORITE WEAPON', favoriet ? `${WAPENS[favoriet[0]] ? WAPENS[favoriet[0]].icoon + ' ' + WAPENS[favoriet[0]].naam : favoriet[0]}` : '-')}${vak2('🎲', 'FAVORITE MODE', favModus ? favModus[0].toUpperCase() : '-')}${vak2('♾️', 'BEST ENDLESS', st.besteEndless ? 'WAVE ' + st.besteEndless : '-')}${vak2('🥚', 'SECRETS', (typeof geheimenGevonden === 'function' ? geheimenGevonden().length : 0) + '/5')}
        </div>`;
    const knop = document.getElementById('prestigeKnop');
    if (knop) knop.addEventListener('click', e => { e.stopPropagation(); doePrestige(); });
}
// de stijl van het STATS-scherm
const statsStijl = document.createElement('style');
statsStijl.textContent = `
    #rangBalk { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; font-family: 'Orbitron'; font-size: 11px; letter-spacing: 2px; color: #cbd5e1; margin-top: 4px; }
    .statKaarten { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-bottom: 12px; }
    .statKaart { border: 2px solid; border-radius: 12px; padding: 10px; background: rgba(15, 23, 42, 0.7); display: flex; flex-direction: column; gap: 3px; }
    .statKaart .groot { font-size: 30px; } .statKaart b { font-family: 'Orbitron'; letter-spacing: 2px; } .statKaart small { color: #94a3b8; font-size: 12px; }
    .statRaster { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; }
    .statVak { background: rgba(15, 23, 42, 0.7); border: 1px solid #334155; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; align-items: center; gap: 2px; text-align: center; }
    .statVak span { font-size: 20px; } .statVak small { font-family: 'Orbitron'; font-size: 9px; letter-spacing: 1px; color: #94a3b8; } .statVak b { font-family: 'Orbitron'; font-size: 15px; color: #f1f5f9; }`;
document.head.appendChild(statsStijl);
document.querySelectorAll('[data-tab="stats"]').forEach(k => k.addEventListener('click', tekenStats));
tekenRangBalk();
