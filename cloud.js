'use strict';
// =====================================================================
// ☁️ CLOUD SAVE: je bolts, skins, pass en records bewaren in de cloud.
//
// Hoe werkt het? Je krijgt een geheime code van 12 tekens. Met die code kun je op een
// ander apparaat (laptop, telefoon) je spullen terughalen.
// We gebruiken de "portier" van Kingdom Defense (/api/cloud-save), maar in een EIGEN vakje
// (game: 'ra'). Daarom werkt je Kingdom Defense-code hier ook, zonder dat er iets door elkaar loopt.
// Er gaat geen naam of e-mail mee: alleen de code en je spelgegevens.
// =====================================================================
const CLOUD_URL = 'https://kingdom-devense.vercel.app/api/cloud-save';
const CLOUD_LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';   // geen 0/O en 1/I/L: die lijken te veel op elkaar
const CLOUD_ELKE = 5 * 60 * 1000;                           // elke 5 minuten automatisch opslaan

let cloudCode = '';
try { cloudCode = localStorage.getItem('robotarena_cloudcode') || ''; } catch (e) { /* */ }

function nieuweCloudCode() {
    let code = '';
    const grens = 256 - (256 % CLOUD_LETTERS.length);   // zo is elke letter even vaak kans
    while (code.length < 12) {
        for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < grens && code.length < 12) code += CLOUD_LETTERS[b % CLOUD_LETTERS.length];
    }
    return code;
}
const mooiCode = code => code.replace(/(.{4})(?=.)/g, '$1-');   // K7QM4XRT9PWB → K7QM-4XRT-9PWB
const getal = sleutel => { try { return Number(localStorage.getItem(sleutel)) || 0; } catch (e) { return 0; } };

/** Alles wat we bewaren. */
function cloudGegevens() {
    return { shop: opslag, beste: getal('robotarena_beste'), endless: getal('robotarena_endless'), prestaties: typeof prestaties !== 'undefined' ? prestaties : null, verhaal: typeof verhaalVrij !== 'undefined' ? verhaalVrij : 0 };
}

/**
 * Twee saves samenvoegen (die van dit apparaat en die uit de cloud).
 * Skins: alles wat je OOIT had. Pass en records: de hoogste. Bolts: van de save waar je het meest mee gespeeld hebt.
 */
function cloudSamen(cloud) {
    if (!cloud || typeof cloud !== 'object') return;
    const c = cloud.shop && typeof cloud.shop === 'object' ? cloud.shop : null;
    if (c) {
        const lijst = x => Array.isArray(x) ? x.filter(id => typeof id === 'string') : [];
        opslag.spelerSkins = [...new Set([...opslag.spelerSkins, ...lijst(c.spelerSkins)])].filter(id => SPELER_SKINS[id]);
        opslag.bobSkins = [...new Set([...opslag.bobSkins, ...lijst(c.bobSkins)])].filter(id => BOB_SKINS[id]);
        const cp0 = c.pas || {};
        const zelfdeSeizoen = (cp0.seizoen || '2026-12') === opslag.pas.seizoen;   // 🔄 een pass van een OUDE maand telt niet meer mee
        const cp = zelfdeSeizoen ? cp0 : {};
        const cloudMeer = (Number(cp.xp) || 0) > opslag.pas.xp;
        if (cloudMeer) opslag.bolts = Math.max(0, Number(c.bolts) || 0);
        else if ((Number(cp.xp) || 0) === opslag.pas.xp || !zelfdeSeizoen) opslag.bolts = Math.max(opslag.bolts, Number(c.bolts) || 0);
        opslag.pas.gekocht = opslag.pas.gekocht || !!cp.gekocht;
        opslag.pas.xp = Math.max(opslag.pas.xp, Number(cp.xp) || 0);
        opslag.pas.geclaimd = Math.max(opslag.pas.geclaimd, Number(cp.geclaimd) || 0);
        opslag.xpTotaal = Math.max(opslag.xpTotaal || 0, Number(c.xpTotaal) || 0);   // ⭐ het hoogste level
        if (c.bouw && typeof c.bouw === 'object' && !opslag.bouw && HOOFDEN[c.bouw.hoofd] && BENEN[c.bouw.benen]) { opslag.bouw = { hoofd: c.bouw.hoofd, benen: c.bouw.benen }; if (typeof trekBouwAan === 'function') trekBouwAan(); }   // 🔧
        if (c.upgrades && typeof c.upgrades === 'object') { opslag.upgrades = opslag.upgrades || {}; Object.keys(c.upgrades).forEach(id => { if (WAPENS[id]) opslag.upgrades[id] = Math.max(opslag.upgrades[id] || 1, Math.min(5, Number(c.upgrades[id]) || 1)); }); }   // ⬆️
        if (typeof tekenLevel === 'function') tekenLevel();
        if (cloudMeer && c.gekozen) {   // de skins die je op dat apparaat aan had
            if (opslag.spelerSkins.includes(c.gekozen.speler)) opslag.gekozen.speler = c.gekozen.speler;
            if (opslag.bobSkins.includes(c.gekozen.bob)) opslag.gekozen.bob = c.gekozen.bob;
        }
        const cf = c.fx && typeof c.fx === 'object' ? c.fx : {};   // 🎨 laserkleuren en kill-effecten: alles wat je ooit kocht
        opslag.fx.lasers = [...new Set([...opslag.fx.lasers, ...lijst(cf.lasers)])].filter(id => LASER_KLEUREN[id]);
        opslag.fx.kills = [...new Set([...opslag.fx.kills, ...lijst(cf.kills)])].filter(id => KILL_FX[id]);
        bewaar();
        trekSpelerSkinAan(opslag.gekozen.speler);
        trekBobSkinAan(opslag.gekozen.bob);
    }
    const cp = cloud.prestaties;   // 🏆 achievements: alles wat je ooit haalde, en de hoogste tellers
    if (cp && typeof cp === 'object' && typeof prestaties !== 'undefined') {
        Object.keys(cp.behaald || {}).forEach(id => { if (PRESTATIES[id] && !prestaties.behaald[id]) prestaties.behaald[id] = Number(cp.behaald[id]) || 1; });
        Object.keys(cp.tel || {}).forEach(t => { prestaties.tel[t] = Math.max(prestaties.tel[t] || 0, Number(cp.tel[t]) || 0); });
        if (Array.isArray(cp.arenas)) prestaties.arenas = [...new Set([...prestaties.arenas, ...cp.arenas.filter(a => ARENAS[a])])];
        bewaarPrestaties();
    }
    if (typeof verhaalVrij !== 'undefined' && (Number(cloud.verhaal) || 0) > verhaalVrij) {   // 📖 de meeste hoofdstukken
        verhaalVrij = Math.min(HOOFDSTUKKEN.length, Number(cloud.verhaal));
        try { localStorage.setItem('robotarena_verhaal', String(verhaalVrij)); } catch (e) { /* */ }
    }
    try {
        if ((Number(cloud.beste) || 0) > getal('robotarena_beste')) { localStorage.setItem('robotarena_beste', String(cloud.beste)); beste = Number(cloud.beste); }
        if ((Number(cloud.endless) || 0) > getal('robotarena_endless')) localStorage.setItem('robotarena_endless', String(cloud.endless));
    } catch (e) { /* */ }
    const b = document.getElementById('besteScore');
    if (b && beste) b.textContent = `🏆 HIGH SCORE: ${beste}`;
}

async function cloudVraag(actie, data, code = cloudCode) {
    const antwoord = await fetch(CLOUD_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: actie === 'save',
        body: JSON.stringify({ action: actie, code, game: 'ra', data })
    });
    const json = await antwoord.json().catch(() => ({}));
    return { status: antwoord.status, json };
}
function cloudMelding(tekst) { const s = document.getElementById('cloudStatus'); if (s) s.textContent = tekst; }

/** ☁️ opslaan: eerst de cloud ophalen en samenvoegen (zodat een oud apparaat nooit je nieuwe spullen overschrijft) */
async function cloudOpslaan() {
    if (!cloudCode) return;
    try {
        const oud = await cloudVraag('load');
        if (oud.status === 200) cloudSamen(oud.json.data);
        const r = await cloudVraag('save', cloudGegevens());
        cloudMelding(r.status === 200 ? '✅ Saved to the cloud' : `❌ ${r.json.error || 'Could not save'}`);
    } catch (e) { cloudMelding('❌ No connection'); }
}
async function cloudLaden() {
    if (!cloudCode) return;
    try {
        const r = await cloudVraag('load');
        if (r.status === 200) { cloudSamen(r.json.data); cloudMelding('✅ Loaded from the cloud'); }
        else if (r.status === 404) { cloudMelding('☁️ New code: saving your stuff now...'); await cloudOpslaan(); }
        else cloudMelding(`❌ ${r.json.error || 'Could not load'}`);
        haalMMProfiel(cloudCode);   // 👤 (heb je op de website je M&M-profiel veranderd? dan hier ook)
    } catch (e) { cloudMelding('❌ No connection'); }
    tekenCloud();
}

function zetCloudCode(code) {
    cloudCode = code;
    try { localStorage.setItem('robotarena_cloudcode', code); } catch (e) { /* */ }
}
function tekenCloud() {
    const tekst = document.getElementById('cloudTekst'), knop = document.getElementById('cloudAan');
    if (!tekst) return;
    tekst.innerHTML = cloudCode ? `Your code: <b style="letter-spacing:3px;color:#fff">${mooiCode(cloudCode)}</b>` : 'Off. Turn it on, or type your code (your Kingdom Defense code works too!)';
    knop.style.display = cloudCode ? 'none' : '';
}

document.getElementById('cloudAan').addEventListener('click', e => {
    e.stopPropagation();
    if (cloudCode) return;
    zetCloudCode(nieuweCloudCode());
    tekenCloud();
    cloudOpslaan();
});
document.getElementById('cloudLaad').addEventListener('click', e => {
    e.stopPropagation();
    const code = String(document.getElementById('cloudInvoer').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/.test(code)) { cloudMelding('❌ A code has 12 letters/numbers'); return; }
    zetCloudCode(code);
    cloudLaden().then(() => haalKdProfiel(code));   // 👥 en je naam + icoontje uit Kingdom Defense
});
['click', 'mousedown', 'keydown', 'touchstart'].forEach(t => document.getElementById('cloudInvoer').addEventListener(t, e => e.stopPropagation()));

// ---------------------------------------------------------------------
// 👥 DEZELFDE NAAM ALS IN KINGDOM DEFENSE
// Typ je je Kingdom Defense-code? Dan vraagt de portier ALLEEN je bijnaam (3 getallen) en je icoon-nummer op.
// De icoontjes van KD en Robot Arena zijn verschillend: we kiezen hetzelfde, of de beste lijker.
// ---------------------------------------------------------------------
const KD_NAAR_RA_ICOON = ['👑', '💚', '🤖', '🐉', '🦄', '🐱', '🐶', '🦊', '🐼', '🐸', '🦁', '🐧',      // 🏰→👑 🟢→💚
    '👑', '🎯', '🛡️', '🎯', '💥', '❄️', '🔥', '⚡', '🌈', '🌟', '🚀', '🌟', '🎮', '🌟', '🕷️', '👻', '🎃', '🛸'];   // ⚔️→🎯 🏹→🎯 💣→💥 🍕→🌟 🧙→🌟 🥷→🕷️ 🌌→🛸
/** 👤 M&M ACCOUNT: de bijnaam + emoji die je op onze website koos (zelfde code) worden je profiel hier. */
async function haalMMProfiel(code) {
    if (typeof vr === 'undefined' || !code) return false;
    try {
        const antwoord = await fetch(CLOUD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'load', code, game: 'mm' }) });
        if (antwoord.status !== 200) return false;
        const p = (await antwoord.json()).data, ra = p ? RA_ICONEN.indexOf(p.icon) : -1;
        if (ra < 0 || !geldigeBijnaam(p.nick)) return false;
        if (vr.profiel && vr.profiel.n === p.nick && vr.profiel.i === ra + ICOON_START) return true;
        vr.profiel = { n: p.nick, i: ra + ICOON_START };
        bewaarVrienden();
        if (typeof tekenVrienden === 'function') tekenVrienden();
        if (typeof vriendenKlaar !== 'undefined' && vriendenKlaar && typeof ping === 'function') ping(); else if (typeof startVrienden === 'function') startVrienden();
        cloudMelding(`👤 M&M account: you are ${p.icon} ${bijnaam(p.nick)}!`);
        return true;
    } catch (e) { return false; }
}
async function haalKdProfiel(code) {
    if (typeof vr === 'undefined') return;
    if (await haalMMProfiel(code)) return;   // 👤 een M&M-account gaat voor
    try {
        const r = await cloudVraag('profile', undefined, code);
        if (r.status !== 200 || !r.json.profile) return;
        const { nick, icon } = r.json.profile;
        const ra = RA_ICONEN.indexOf(KD_NAAR_RA_ICOON[icon]);
        if (!geldigeBijnaam(nick) || ra < 0) return;
        vr.profiel = { n: nick, i: ra + ICOON_START };
        bewaarVrienden();
        if (typeof tekenVrienden === 'function') tekenVrienden();
        if (typeof ping === 'function' && typeof vriendenKlaar !== 'undefined' && vriendenKlaar) ping(); else if (typeof startVrienden === 'function') startVrienden();
        cloudMelding(`✅ Loaded! You are ${KD_NAAR_RA_ICOON[icon]} ${bijnaam(nick)}, just like in Kingdom Defense`);
    } catch (e) { /* geen KD-profiel: dan houd je je eigen Robot Arena-naam */ }
}

// ---------------------------------------------------------------------
// 🔀 CLOUD MERGE: twee codes samenvoegen.
// Je spullen van de ANDERE code komen erbij in je HUIDIGE code (skins: alles wat je ooit had, pass en records: de hoogste).
// Daarna gebruik je gewoon je huidige code; de andere code verandert niet.
// ---------------------------------------------------------------------
(() => {
    const rij = document.getElementById('cloudInvoer').parentElement;
    const nieuw = document.createElement('div'); nieuw.className = 'instRij';
    nieuw.innerHTML = '<b>🔀 MERGE</b><input id="cloudMergeInvoer" maxlength="14" placeholder="OTHER CODE"><button class="menuKnop" id="cloudMerge">🔀 MERGE INTO MY CODE</button>';
    rij.after(nieuw);
    const inv = document.getElementById('cloudMergeInvoer');
    ['click', 'mousedown', 'keydown', 'touchstart'].forEach(t => inv.addEventListener(t, e => e.stopPropagation()));
    document.getElementById('cloudMerge').addEventListener('click', async e => {
        e.stopPropagation();
        const ander = String(inv.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (!cloudCode) { cloudMelding('☁️ Turn on Cloud Save first (or load your main code)'); return; }
        if (!/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/.test(ander)) { cloudMelding('❌ A code has 12 letters/numbers'); return; }
        if (ander === cloudCode) { cloudMelding('😄 That is already your code!'); return; }
        cloudMelding('🔀 Merging...');
        try {
            const r = await cloudVraag('load', undefined, ander);
            if (r.status === 404) { cloudMelding('❓ No Robot Arena save found for that code'); return; }
            if (r.status !== 200) { cloudMelding(`❌ ${r.json.error || 'Could not load that code'}`); return; }
            cloudSamen(r.json.data);   // de andere save erbij (dezelfde slimme samenvoeg-regels als altijd)
            await cloudOpslaan();      // en opslaan in JOUW code
            inv.value = '';
            cloudMelding(`✅ Merged! Everything from ${mooiCode(ander)} is now in ${mooiCode(cloudCode)}`);
            if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
        } catch (er) { cloudMelding('❌ No connection'); }
    });
})();

// 🚪 UITLOGGEN OP DIT APPARAAT: je code wordt hier vergeten (handig op een computer van iemand anders).
//   Je spullen in de cloud blijven gewoon bewaard: met je code log je later weer in.
(() => {
    const knop = document.createElement('button'); knop.className = 'menuKnop'; knop.id = 'cloudUitlog';
    knop.textContent = '🚪 LOG OUT ON THIS DEVICE';
    document.getElementById('cloudAan').after(knop);
    knop.addEventListener('click', async e => {
        e.stopPropagation();
        if (!cloudCode) return;
        if (!confirm(`Log out on this device?\n\nWrite your code down first: ${mooiCode(cloudCode)}\nYour stuff stays safe in the cloud, log in again with your code.`)) return;
        try { await cloudOpslaan(); } catch (er) { /* */ }   // (eerst je nieuwste spullen nog even opslaan)
        cloudCode = ''; try { localStorage.removeItem('robotarena_cloudcode'); } catch (er) { /* */ }
        tekenCloud(); cloudMelding('🚪 Logged out on this device');
    });
    const oudTeken = tekenCloud;
    tekenCloud = function () { oudTeken(); knop.style.display = cloudCode ? '' : 'none'; };
})();

tekenCloud();
if (cloudCode) setTimeout(cloudLaden, 2500);                 // bij het opstarten: je nieuwste spullen ophalen
setInterval(() => { if (cloudCode && gestart) cloudOpslaan(); }, CLOUD_ELKE);
