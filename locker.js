'use strict';
// =====================================================================
// 🎒 LOCKER: hier trek je alles aan wat je hebt (in de shop koop je alleen nog).
//   🤖 skins • 🎨 kleuren • 💚 Bob • 🔫 wapenskins • ✨ laserkleuren • 💥 kill-effecten • 🔧 onderdelen
// Je ziet alleen wat je HEBT (plus de gratis standaard-spullen).
// =====================================================================
const LOCKER_TABS = [['vorm', '🤖 SKINS'], ['kleur', '🎨 COLORS'], ['bob', '💚 BOB'], ['wapen', '🔫 WEAPONS'], ['laser', '✨ LASERS'], ['kill', '💥 KILL FX'], ['emote', '🕺 EMOTES'], ['bouw', '🔧 PARTS']];
let lockerTab = 'vorm';

(() => {
    const tab = document.createElement('div');
    tab.className = 'tab verborgen'; tab.id = 'tab-locker';
    scherm.appendChild(tab);
})();

function lockerKaart(voorbeeld, naam, aan, data, extra = '') {
    return `<div class="skinKaart ${aan ? 'gekozen' : ''} ${extra}">${voorbeeld}<b>${naam}</b>${aan ? '<button class="skinKnop kies" disabled>✅ EQUIPPED</button>' : `<button class="skinKnop kies" data-lockerkies="${data}">EQUIP</button>`}</div>`;
}
function tekenLocker() {
    const vak = document.getElementById('tab-locker');
    let kaarten = '';
    if (lockerTab === 'vorm') kaarten = Object.entries(VORM_SKINS).filter(([id]) => opslag.vormSkins.includes(id))
        .map(([id, s]) => lockerKaart(`<div class="dagIcoon">${VORM_ICOON[id]}</div>`, s.naam, opslag.gekozen.vorm === id, `vorm:${id}`, id !== 'standaard' ? 'episch' : '')).join('');
    if (lockerTab === 'kleur') kaarten = Object.entries(SPELER_SKINS).filter(([id]) => opslag.spelerSkins.includes(id))
        .map(([id, k]) => lockerKaart(`<div class="skinVoorbeeld" style="background: linear-gradient(135deg, ${k.metaal}, ${k.donker});"><i style="top:18px;background:${k.accent};box-shadow:0 0 8px ${k.accent}"></i><i style="top:32px;background:${k.kleur}"></i></div>`,
            `${k.cadeau ? '🎁 ' : ''}${k.naam}`, opslag.gekozen.speler === id, `kleur:${id}`, k.cadeau ? 'episch' : '')).join('');
    if (lockerTab === 'bob') kaarten = Object.entries(BOB_SKINS).filter(([id]) => opslag.bobSkins.includes(id))
        .map(([id, k]) => lockerKaart(`<div class="skinVoorbeeld" style="background: linear-gradient(135deg, ${k.lijf}, ${k.donker});"><i style="top:20px;left:30%;right:55%;background:${k.gloed}"></i><i style="top:20px;left:55%;right:30%;background:${k.gloed}"></i></div>`, k.naam, opslag.gekozen.bob === id, `bob:${id}`)).join('');
    if (lockerTab === 'wapen') kaarten = Object.entries(WAPEN_SKINS).filter(([id]) => opslag.wapenSkins.includes(id))
        .map(([id, s]) => lockerKaart(wapenVoorbeeld(id), s.naam, opslag.gekozen.wapen === id, `wapen:${id}`)).join('');
    if (lockerTab === 'laser') kaarten = Object.entries(LASER_KLEUREN).filter(([id]) => opslag.fx.lasers.includes(id))
        .map(([id, k]) => lockerKaart(`<div class="skinVoorbeeld" style="background:#020617;display:flex;align-items:center;justify-content:center"><i style="position:static;width:80%;height:6px;background:${k.voorbeeld}"></i></div>`, k.naam, opslag.fx.laser === id, `laser:${id}`)).join('');
    if (lockerTab === 'kill') kaarten = Object.entries(KILL_FX).filter(([id]) => opslag.fx.kills.includes(id))
        .map(([id, k]) => lockerKaart(`<div class="dagIcoon">${k.icoon}</div>`, k.naam, opslag.fx.kill === id, `kill:${id}`)).join('');
    if (lockerTab === 'emote' && typeof EMOTES !== 'undefined') {   // 🕺 kies welke emotes in je dans-wiel zitten (max 8)
        const wiel = opslag.gekozen.emotes;
        kaarten = `</div><div class="fxKop">🕺 YOUR DANCE WHEEL: ${wiel.length}/${MAX_IN_WIEL} • hold J in a game • ▶ = try it on the podium</div><div class="kaartjes">` +
            opslag.emotes.slice().sort((a, b) => a - b).map(n => {
                const aan = wiel.includes(n);
                return `<div class="skinKaart ${aan ? 'gekozen' : ''}"><div class="dagIcoon">${EMOTES[n]}</div><b>${DANS_NAMEN[n]}</b>
                    <button class="skinKnop kies" data-lockerkies="emote:${n}">${aan ? '✖ REMOVE' : (wiel.length >= MAX_IN_WIEL ? 'WHEEL FULL' : '➕ ADD')}</button>
                    <button class="skinKnop" data-lockerprobeer="${n}">▶ TRY</button></div>`;
            }).join('');
    }
    if (lockerTab === 'bouw') {
        const keuze = opslag.bouw || { hoofd: 'standaard', benen: 'benen' };
        const rij = (soort, lijst) => Object.entries(lijst).map(([id, d]) => lockerKaart(`<div class="dagIcoon">${d.icoon}</div>`, d.naam, keuze[soort] === id, `bouw:${soort}:${id}`)).join('');
        kaarten = `</div><div class="fxKop">🔧 HEAD (works on every skin!)</div><div class="kaartjes">${rij('hoofd', HOOFDEN)}</div><div class="fxKop">🦿 LEGS</div><div class="kaartjes">${rij('benen', BENEN)}`;
    }
    vak.innerHTML = `<h2>🎒 LOCKER</h2>
        <div class="shopKop"><div class="bolts">Equip everything you own here • buy new stuff in the 🛒 SHOP</div>
            <div class="shopTabs">${LOCKER_TABS.map(([id, t]) => `<button class="shopTab ${lockerTab === id ? 'aan' : ''}" data-lockertab="${id}">${t}</button>`).join('')}</div></div>
        <div class="tabInhoud"><div class="kaartjes">${kaarten}</div></div>
        <button class="terug" data-lockerterug="1">◀ BACK</button>`;
    vak.querySelectorAll('[data-lockertab]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); lockerTab = k.dataset.lockertab; tekenLocker(); geluid('raak'); }));
    vak.querySelectorAll('[data-lockerkies]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); lockerKies(k.dataset.lockerkies); }));
    vak.querySelectorAll('[data-lockerprobeer]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); if (typeof lobbyEmote === 'function') lobbyEmote(Number(k.dataset.lockerprobeer)); }));
    vak.querySelector('[data-lockerterug]').addEventListener('click', e => { e.stopPropagation(); toonTab('menu'); if (typeof tekenLobbyNav === 'function') tekenLobbyNav(); });
}
/** iets aantrekken */
function lockerKies(data) {
    const [soort, a, b] = data.split(':');
    if (soort === 'vorm' && opslag.vormSkins.includes(a)) opslag.gekozen.vorm = a;
    if (soort === 'kleur' && opslag.spelerSkins.includes(a)) { opslag.gekozen.speler = a; trekSpelerSkinAan(a); }
    if (soort === 'bob' && opslag.bobSkins.includes(a)) { opslag.gekozen.bob = a; trekBobSkinAan(a); }
    if (soort === 'wapen' && opslag.wapenSkins.includes(a)) { opslag.gekozen.wapen = a; trekWapenSkinAan(a); }
    if (soort === 'laser' && opslag.fx.lasers.includes(a)) opslag.fx.laser = a;
    if (soort === 'kill' && opslag.fx.kills.includes(a)) opslag.fx.kill = a;
    if (soort === 'bouw') kiesBouw(a, b);
    if (soort === 'emote') {   // 🕺 in of uit je wiel (minstens 1 moet erin blijven)
        const n = Number(a), wiel = opslag.gekozen.emotes;
        if (wiel.includes(n)) { if (wiel.length > 1) wiel.splice(wiel.indexOf(n), 1); }
        else if (wiel.length < MAX_IN_WIEL && opslag.emotes.includes(n)) wiel.push(n);
    }
    bewaar(); geluid('powerup');
    tekenLocker();
}
function openLocker() { toonTab('locker'); tekenLocker(); }
