'use strict';
// =====================================================================
// 🎉 PARTY: samen in de LOBBY (zoals in grote games)
//   1. Je nodigt een vriend uit (👥 vriendenlijst of ➕ cirkel): het spel maakt onzichtbaar een kamer.
//   2. Je vriend krijgt een pop-up en drukt JOIN: hij blijft in de lobby en jullie zien elkaar op de podiums.
//   3. De PARTY-LEIDER kiest rechts de modus (Versus, Team, King of the Hill of Co-op).
//   4. De leider drukt PLAY → bij de anderen wordt de knop ⚔ FIGHT! → samen spelen.
//   (onder de motorkap is het gewoon de online-kamer uit online.js)
// =====================================================================
const inParty = () => !!kamerCode && !versus && !coop;
// 🎮 ALLE PARTY-MODI: de 4 echte online-modi + 4 varianten die bovenop versus of co-op draaien
const PARTY_MODI = [
    ...VERSUS_MODI.map(m => ({ id: m.id, basis: m.id, variant: '', naam: m.naam, uitleg: m.uitleg })),
    { id: 'oneshot', basis: 'ffa', variant: 'oneshot', naam: '💀 ONE SHOT', uitleg: 'Free for all, but ONE hit is enough! First to 10 kills wins.' },
    { id: 'gungame', basis: 'ffa', variant: 'gungame', naam: '🔫 GUN GAME', uitleg: 'Every kill = the next weapon. First to get through all the weapons wins!' },
    { id: 'endless', basis: 'coop', variant: 'endless', naam: '♾️ ENDLESS CO-OP', uitleg: 'Robot waves that never stop. How far does your party get?' },
    { id: 'daily', basis: 'coop', variant: 'daily', naam: '📅 DAILY CO-OP', uitleg: 'Today\'s daily challenge rule, together against the robots!' }
];
let partyVariant = '';
const partyModusNu = () => PARTY_MODI.find(m => m.basis === versusModus && m.variant === partyVariant) || PARTY_MODI.find(m => m.id === versusModus);
const partyLeden = () => Object.keys(typeof laatsteSpelers !== 'undefined' ? laatsteSpelers : {}).length;
let partyGestart = false;   // heeft de leider op PLAY gedrukt?

/** 🎉 meedoen met de party van een vriend (je blijft in de lobby) */
async function partyJoin(code, naam) {
    if (gestart) { toonPopup('Finish or LEAVE your game first, then join!', '#fde047'); return; }
    if (kamerCode) await partyVerlaat(true);
    document.getElementById('codeInvoer').value = code;
    await doeMee();
    if (kamerCode) { geluid('powerup'); toonBanner('🎉 YOU JOINED THE PARTY!', `${naam ? naam.toUpperCase() + ' IS THE LEADER' : 'WAIT FOR THE LEADER'} • YOU SEE EACH OTHER IN THE LOBBY`); toonTab('menu'); }
}
/** 🚪 de party verlaten */
async function partyVerlaat(stil) {
    if (!kamerRef) return;
    try {
        kamerRef.child('players').off(); kamerRef.child('meta').off(); kamerRef.child('robots').off(); kamerRef.child('events').off();
        await kamerRef.child(`players/${mijnId}`).remove();
        if (isHost) await kamerRef.remove();   // de leider weg = de party is klaar
    } catch (e) { /* */ }
    kamerCode = ''; kamerRef = null; isHost = false; partyGestart = false; laatsteSpelers = {};
    if (!stil) toonPopup('🚪 You left the party', '#94a3b8');
    tekenLobbyModi();
}
// 📨 uitnodigen vanuit de lobby: als je nog geen party hebt, wordt er eentje gemaakt (en je blijft in de lobby)
{
    const oud = nodigUit;
    nodigUit = async function (code) {
        if (kamerCode && !isHost) { toonPopup('Only the party leader can invite. (Or leave this party first.)', '#fde047'); return; }
        await oud(code);
        if (kamerCode) toonPopup(`📨 Invite sent to ${bijnaam((vr.lijst.find(f => f.c === code) || {}).n)}! They get a pop-up.`, '#a78bfa');
        tekenLobbyModi();
    };
}
// 🗨️ meldingen van de kamer: in de lobby als pop-up (het oude online-scherm zie je daar niet)
{
    const oud = lobbyStatus;
    lobbyStatus = function (tekst) { oud(tekst); if (document.body.classList.contains('lobby') && /❌|❓|⏳|🚫|left/.test(tekst)) toonPopup(tekst, '#fca5a5'); };
}

// 👥 de podiums: in een party staan je PARTY-LEDEN er (met naam en icoon), anders je online vrienden
{
    const oud = updateLobbyVrienden;
    updateLobbyVrienden = function () {
        if (!inParty()) return oud();
        const leden = Object.entries(laatsteSpelers).filter(([id]) => id !== mijnId).slice(0, VRIEND_PLEKKEN.length);
        lobbyVrienden.slice().forEach(v => { if (!leden.some(([id]) => 'p:' + id === v.code)) { scene.remove(v.model); lobbyVrienden.splice(lobbyVrienden.indexOf(v), 1); } });
        leden.forEach(([id, st]) => {
            const code = 'p:' + id;
            if (lobbyVrienden.some(v => v.code === code)) return;
            const f = vr.lijst.find(x => x.u === id);
            const vrij = VRIEND_PLEKKEN.findIndex((_, i) => !lobbyVrienden.some(v => v.plek === i));
            const kleur = SPELER_KLEUREN[st.n] || '#4ade80';
            const model = maakVormModel('standaard', kleur);
            const bordje = naamSprite(`${f ? icoonVan(f.i) + ' ' + bijnaam(f.n) : '🎮 Player ' + st.n}${id === (laatsteMeta && laatsteMeta.host) ? ' 👑' : ''}`, '#fde047'); bordje.position.y = 2.25; model.add(bordje);
            model.scale.setScalar(0.85); model.visible = document.body.classList.contains('lobby');
            scene.add(model); lobbyVrienden.push({ code, model, plek: vrij });
        });
        lobbyVrienden.forEach(v => { const [x, z] = VRIEND_PLEKKEN[v.plek]; v.model.position.set(LOBBY_PODIUM.x + x, 0.12, LOBBY_PODIUM.z + z); });
    };
    setInterval(() => { if (document.body.classList.contains('lobby') && inParty()) updateLobbyVrienden(); }, 700);
}
// 👑 wie is de leider en is het potje begonnen?
let laatsteMeta = null;
{
    const oud = metaBijwerken;
    metaBijwerken = function (meta) {
        laatsteMeta = meta;
        oud(meta);
        if (!meta) { if (kamerCode && !versus && !coop) { toonPopup('👑 The party leader left. The party is over.', '#fca5a5'); kamerCode = ''; kamerRef = null; isHost = false; laatsteSpelers = {}; tekenLobbyModi(); } return; }
        if (meta.state === 'play' && !versus && !coop && !isHost && document.body.classList.contains('lobby')) {   // ⚔ de leider drukte PLAY
            partyGestart = true; geluid('golf');
            toonBanner('⚔ THE LEADER PRESSED PLAY!', 'CLICK ⚔ FIGHT! TO JOIN THE BATTLE');
            tekenLobbyModi();
        }
    };
    const oudSpelers = spelersBijwerken;
    spelersBijwerken = function (lijst) {
        const voor = partyLeden();
        oudSpelers(lijst);
        if (inParty() && document.body.classList.contains('lobby')) {
            const na = Object.keys(lijst).length;
            if (na > voor && voor > 0) { geluid('powerup'); toonPopup('🎉 A friend joined your party!', '#4ade80'); }
            if (na < voor) toonPopup('👋 Someone left the party', '#94a3b8');
            tekenLobbyModi();
        }
    };
}

// 🎮 rechts in de lobby: in een party de PARTY-MODI (de leider kiest), anders de gewone modi
{
    const oud = tekenLobbyModi;
    tekenLobbyModi = function () {
        oud();
        if (!inParty()) { const k = document.getElementById('lobbyPlayKnop'); if (k && k.dataset.party) { k.textContent = '▶ PLAY'; delete k.dataset.party; } return; }
        const lijst = document.getElementById('lobbyModiLijst');
        const n = partyLeden();
        lijst.innerHTML = `<div class="partyKop">🎉 PARTY ${isHost ? '• YOU ARE THE LEADER 👑' : '• the leader picks the mode'}<br><small>${n} / 4 players ${n < 2 ? '• invite a friend with ➕' : ''}</small></div>`
            + PARTY_MODI.map(m => `<button class="lobbyModus ${partyModusNu() && partyModusNu().id === m.id ? 'aan' : ''}" data-partymodus="${m.id}" ${isHost ? '' : 'disabled'}><span class="ic">${m.naam.split(' ')[0]}</span><span><b>${m.naam.split(' ').slice(1).join(' ') || m.naam}</b><small>${m.uitleg}</small></span></button>`).join('')
            + `<button class="lobbyModus" id="partyWeg" style="border-color:#7f1d1d"><span class="ic">🚪</span><span><b>LEAVE PARTY</b><small>Back to playing alone</small></span></button>`;
        lijst.querySelectorAll('[data-partymodus]').forEach(k => k.addEventListener('click', e => {
            e.stopPropagation(); if (!isHost) return;
            const pm = PARTY_MODI.find(m => m.id === k.dataset.partymodus); if (!pm) return;
            versusModus = pm.basis; partyVariant = pm.variant;
            stuur('modus', { a: VERSUS_MODI.findIndex(m => m.id === versusModus), v: partyVariant }); stuur('variant', { v: partyVariant }); geluid('raak'); tekenLobbyModi();
        }));
        lijst.querySelector('#partyWeg').addEventListener('click', e => { e.stopPropagation(); partyVerlaat(); });
        const m = partyModusNu();
        document.getElementById('lobbyGekozen').innerHTML = `🎉 PARTY • ${m ? m.naam : ''}`;
        const k = document.getElementById('lobbyPlayKnop');
        if (k) { k.dataset.party = '1'; k.textContent = isHost ? (n < 2 ? '⏳ WAITING...' : '▶ PLAY') : (partyGestart ? '⚔ FIGHT!' : '⏳ LEADER...'); }
    };
}
// ▶ PLAY in een party: de leider start voor iedereen, de anderen springen erin met ⚔ FIGHT!
{
    const oud = lobbySpelen;
    lobbySpelen = function () {
        if (!inParty()) return oud();
        if (isHost) {
            if (partyLeden() < 2) { toonPopup('⏳ Invite a friend first (➕ on a circle)!', '#fde047'); return; }
            hostStart(); startVersus();   // (PLAY is een klik: dan mag het spel meteen je muis vastzetten)
        } else if (partyGestart) startVersus();
        else toonPopup('⏳ Waiting for the party leader to press PLAY...', '#fde047');
    };
}
// de modus-keuze van de leider komt binnen → de lobby bijwerken
{
    const oud = gebeurtenis;
    gebeurtenis = function (e) {
        if (e && e.type === 'variant' && e.from !== mijnId) {   // 🎮 de leider koos een variant (One Shot, Gun Game, Endless, Daily)
            partyVariant = ['', 'oneshot', 'gungame', 'endless', 'daily'].includes(e.v) ? e.v : '';
            if (inParty()) tekenLobbyModi(); return;
        }
        const r = oud(e);
        if (e && e.type === 'modus' && e.from !== mijnId) { partyVariant = ['', 'oneshot', 'gungame', 'endless', 'daily'].includes(e.v) ? e.v : ''; if (inParty()) tekenLobbyModi(); }   // 🐛 fix: de variant zit nu in het modus-bericht (vroeger wiste dit bericht de Gun Game van P2)
        if (e && e.type === 'dood' && e.to === mijnId && versus && partyVariant === 'gungame') gunGameVolgende();   // 🔫 een kill: volgend wapen
        return r;
    };
}
// na een potje: weer terug in de party-lobby (klaar voor het volgende potje)
setInterval(() => { if (inParty() && partyGestart && !gestart && laatsteMeta && laatsteMeta.state !== 'play') { partyGestart = false; tekenLobbyModi(); } }, 1000);

const partyStijl = document.createElement('style');
partyStijl.textContent = `.partyKop { font-family: Orbitron; font-size: 12px; letter-spacing: 2px; color: #fde047; background: rgba(120, 53, 15, 0.5); border: 2px solid #facc15; border-radius: 12px; padding: 8px 10px; margin-bottom: 4px; }
    .partyKop small { color: #fef3c7; letter-spacing: 1px; } .lobbyModus:disabled { opacity: 0.75; cursor: default; }`;
document.head.appendChild(partyStijl);

// ---------------------------------------------------------------------
// 🔁 NA EEN POTJE: samen terug in de party-lobby (de pagina herlaadt, maar de party blijft bestaan)
// ---------------------------------------------------------------------
let partyNaPotje = false;
{
    const oudEind = eindScherm;
    eindScherm = function (winnaar, reden) { if (kamerCode) partyNaPotje = true; return oudEind(winnaar, reden); };
    const oudWin = winnen; winnen = function () { if (coop && kamerCode) partyNaPotje = true; return oudWin.apply(this, arguments); };
    const oudOver = gameOver; gameOver = function () { if (coop && kamerCode) partyNaPotje = true; return oudOver.apply(this, arguments); };
}
addEventListener('beforeunload', () => {
    if (!partyNaPotje || !kamerCode || !kamerRef) return;
    try {
        sessionStorage.setItem('ra_party', JSON.stringify({ code: kamerCode, host: isHost, n: mijnNummer, t: Date.now() }));
        if (isHost) { kamerRef.onDisconnect().cancel(); kamerRef.child('meta/state').set('lobby'); }   // 👑 de leider houdt de kamer open
    } catch (e) { /* */ }
});
(async () => {   // na het herladen: weer meedoen
    let p = null;
    try { p = JSON.parse(sessionStorage.getItem('ra_party') || 'null'); sessionStorage.removeItem('ra_party'); } catch (e) { /* */ }
    if (!p || Date.now() - p.t > 90000 || !/^[A-Z]{4}$/.test(p.code || '')) return;
    await new Promise(ok => setTimeout(ok, 2500));
    try {
        await verbind();
        if (p.host) {
            const meta = (await db.ref(`ra/${p.code}/meta`).once('value')).val();
            if (!meta) return;
            kamerCode = p.code; isHost = true; kamerRef = db.ref(`ra/${p.code}`);
            await kamerRef.child('meta').update({ state: 'lobby', host: mijnId });
            kamerRef.onDisconnect().remove();
            await meldAan(p.n || 1);
        } else {
            for (let poging = 0; poging < 8 && !kamerCode; poging++) {
                const meta = (await db.ref(`ra/${p.code}/meta`).once('value')).val();
                if (meta && meta.state === 'lobby') { document.getElementById('codeInvoer').value = p.code; await doeMee(); }
                if (!kamerCode) await new Promise(ok => setTimeout(ok, 2000));
            }
        }
        if (kamerCode) { toonPopup('🎉 Back in your party!', '#4ade80'); tekenLobbyModi(); }
    } catch (e) { /* */ }
})();


// ---------------------------------------------------------------------
// 💀 ONE SHOT, 🔫 GUN GAME, ♾️ ENDLESS CO-OP, 📅 DAILY CO-OP
// ---------------------------------------------------------------------
{
    const oud = hostStart;
    hostStart = function () { oud(); if (isHost) stuur('variant', { v: partyVariant }); };   // (NA de start: dan komt de variant als laatste binnen)   // (nog één keer, voor de zekerheid)
    const oudRaak = raakMij;
    raakMij = function (schade, van) { return oudRaak(versus && partyVariant === 'oneshot' ? 9999 : schade, van); };   // 💀 één treffer = af
    const oudCoop = startCoop;
    startCoop = function () {
        oudCoop();
        if (partyVariant === 'endless') { modus = 'endless'; toonBanner('♾️ ENDLESS CO-OP', 'THE WAVES NEVER STOP • HOW FAR DO YOU GET?'); }
        if (partyVariant === 'daily') { modus = 'daily'; const r = typeof regelVanVandaag === 'function' ? regelVanVandaag() : null; toonBanner('📅 DAILY CO-OP', r ? String(r.naam || r.tekst || '').toUpperCase() : 'TODAY\'S RULE FOR EVERYONE'); }
    };
    const oudVersus = startVersus;
    startVersus = function () {
        oudVersus();
        if (!versus) return;
        if (partyVariant === 'oneshot') setTimeout(() => toonBanner('💀 ONE SHOT', 'ONE HIT IS ENOUGH • FIRST TO 10 KILLS'), 1200);
        if (partyVariant === 'gungame') { gunStap = 0; kiesWapen(GUNGAME_WAPENS[0]); setTimeout(() => toonBanner('🔫 GUN GAME', `EVERY KILL = NEXT WEAPON • ${GUNGAME_WAPENS.length} WEAPONS`), 1200); }
    };
}
let gunStap = 0;
function gunGameVolgende() {
    gunStap++;
    if (gunStap >= GUNGAME_WAPENS.length) { if (kamerRef) kamerRef.child('meta').update({ state: 'end', winner: mijnNummer }); return; }   // 🏆 alle wapens gehad!
    kiesWapen(GUNGAME_WAPENS[gunStap]);
    toonPopup(`🔫 NEXT WEAPON ${gunStap + 1}/${GUNGAME_WAPENS.length}: ${(WAPENS[GUNGAME_WAPENS[gunStap]] || {}).naam || GUNGAME_WAPENS[gunStap]}`, '#fde047');
}
setInterval(() => {   // 🔫 in Gun Game kun je niet zelf van wapen wisselen
    if (versus && partyVariant === 'gungame' && GUNGAME_WAPENS[gunStap] && actiefWapen !== GUNGAME_WAPENS[gunStap]) kiesWapen(GUNGAME_WAPENS[gunStap]);
}, 300);


// ---------------------------------------------------------------------
// 🧪 ALT-ACCOUNT (?alt=1): een knop in je vriendenlijst om een tweede account te openen (zelfde laptop)
//    Het alt-account BEWAART GEEN spelvoortgang: anders overschrijven de twee tabbladen elkaars bolts en skins.
// ---------------------------------------------------------------------
if (ALT_ACCOUNT) {
    bewaar = function () { /* 🧪 alt-account: niks opslaan (je echte account blijft veilig) */ };
    if (typeof cloudOpslaan === 'function') cloudOpslaan = async function () { /* 🧪 */ };
    const b = document.createElement('div'); b.textContent = `🧪 ALT ACCOUNT ${ALT_ACCOUNT} • progress is not saved`;
    b.style.cssText = 'position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:96;background:#7c3aed;color:#fff;font:bold 12px Orbitron,sans-serif;letter-spacing:2px;padding:4px 12px;border-radius:10px;pointer-events:none';
    document.body.appendChild(b);
    document.title = '🧪 ALT • ' + document.title;
}
{
    const oud = tekenVrienden;
    tekenVrienden = function () {
        oud();
        const p = document.getElementById('vriendenPaneel'); if (!p || !vr.profiel) return;
        const k = document.createElement('button'); k.className = 'klein'; k.style.marginTop = '6px';
        k.textContent = ALT_ACCOUNT ? `🧪 You are ALT account ${ALT_ACCOUNT}` : '🧪 OPEN ALT ACCOUNT (new tab)';
        k.title = 'A second account on this laptop, so you can party with yourself';
        if (!ALT_ACCOUNT) k.addEventListener('click', e => { e.stopPropagation(); window.open(location.pathname + '?alt=1', '_blank'); toonPopup('🧪 Alt account opened in a new tab! Make a profile there, then add each other\'s friend codes.', '#c4b5fd'); });
        else k.disabled = true;
        p.appendChild(k);
    };
    if (document.getElementById('vriendenPaneel')) tekenVrienden();
}
