'use strict';
// =====================================================================
// 🕺 EMOTES: 10 nieuwe dansjes en gebaren bovenop de 4 oude (👋 😂 😎 💚).
//   • koop ze in de 🛒 DAILY SHOP (er ligt er elke dag 1)
//   • zet ze in je dans-wiel in de 🎒 LOCKER (max 8)
//   • in het spel: houd J ingedrukt • in de lobby: de 🕺 EMOTE-knop
// Elke emote heeft een nummer. Online sturen we alleen dat nummer, en de anderen spelen dezelfde dans af.
// =====================================================================
const NIEUWE_EMOTES = [
    // [emoji, naam, prijs in bolts, wat Bob zegt]
    ['🤖', '🤖 ROBOT DANCE',  900,  'Beep boop! Nice moves! 🤖'],
    ['🌀', '🌀 TORNADO',      1200, 'Whoa, you\'re making me dizzy! 🌀'],
    ['🤸', '🤸 BACKFLIP',     1500, 'A BACKFLIP?! Teach me! 🤸'],
    ['🙇', '🙇 BOW',          600,  'Thank you, thank you! 🙇'],
    ['👍', '👍 THUMBS UP',    600,  'Thumbs up right back! 👍'],
    ['🎸', '🎸 AIR GUITAR',   1200, 'ROCK AND ROLL! 🎸'],
    ['🥊', '🥊 SHADOW BOX',   900,  'Don\'t punch ME! 🥊'],
    ['💤', '💤 SLEEPY',       900,  'Shhh... friend is sleeping 💤'],
    ['🪩', '🪩 DISCO',        1500, 'Disco time!! 🪩'],
    ['🚁', '🚁 HELICOPTER',   2000, 'Is it a bird? Is it a plane? 🚁']
];
const EMOTE_START = EMOTES.length;   // de nieuwe beginnen bij nummer 4
NIEUWE_EMOTES.forEach(([e, naam, , bob]) => { EMOTES.push(e); DANS_NAMEN.push(naam); BOB_EMOTE.push(bob); });
const EMOTE_PRIJS = {};                                   // nummer -> prijs
NIEUWE_EMOTES.forEach(([, , prijs], i) => { EMOTE_PRIJS[EMOTE_START + i] = prijs; });
const MAX_IN_WIEL = 8;

// 💾 welke emotes je hebt en welke in je wiel zitten (de 4 oude zijn gratis)
opslag.emotes = Array.isArray(opslag.emotes) ? opslag.emotes.filter(n => EMOTES[n]) : [0, 1, 2, 3];
[0, 1, 2, 3].forEach(n => { if (!opslag.emotes.includes(n)) opslag.emotes.push(n); });
opslag.gekozen.emotes = Array.isArray(opslag.gekozen.emotes) ? opslag.gekozen.emotes.filter(n => opslag.emotes.includes(n)).slice(0, MAX_IN_WIEL) : [0, 1, 2, 3];
bewaar();

/** de emotes in je dans-wiel (zonder early access: alleen de 4 oude) */
function emoteWiel() {
    if (typeof vroegeToegang === 'function' && !vroegeToegang()) return [0, 1, 2, 3];
    return opslag.gekozen.emotes.length ? opslag.gekozen.emotes : [0];
}
const heeftEmote = n => n < EMOTE_START || ((typeof vroegeToegang !== 'function' || vroegeToegang()) && opslag.emotes.includes(n));

// 🔒 een emote die je niet hebt kun je niet doen ("inpakken": eerst checken, dan de oude emote-functie)
{ const oud = emote; emote = function (nr) { if (heeftEmote(nr)) oud(nr); }; }

// ---------------------------------------------------------------------
// 💃 de bewegingen van de nieuwe emotes (de oude 4 doet de oude dansPose)
//   model = de hele robot • k = de twee armen/kanonnen (als we die hebben) • t = hoe lang hij al danst
//   Een arm met rotation (PI/2, 0, 0) wijst naar voren; rotation (0, 0, 0) wijst omhoog.
// ---------------------------------------------------------------------
{
    const oudePose = dansPose;
    dansPose = function (model, kanonnen, dans) {
        if (!dans || dans.nr < EMOTE_START) return oudePose(model, kanonnen, dans);
        const k = kanonnen || [], t = dans.t, nr = dans.nr - EMOTE_START;
        const arm = (i, rx, rz, y = 1.2) => { if (k[i]) { k[i].rotation.set(rx, 0, rz); k[i].position.y = y; } };
        let hoogte = 0;
        model.rotation.x = 0; model.rotation.z = 0;
        if (nr === 0) {          // 🤖 robotdans: schokkerig, in stapjes (Math.floor = afronden naar beneden = "hakkelen")
            const stap = Math.floor(t * 4);
            model.rotation.y += (stap % 4 < 2 ? 0.4 : -0.4);
            arm(0, stap % 2 ? 0.3 : Math.PI / 2, 0); arm(1, stap % 2 ? Math.PI / 2 : 0.3, 0);
            hoogte = stap % 2 ? 0.06 : 0;
        } else if (nr === 1) {   // 🌀 tornado: steeds sneller rondtollen en opstijgen
            model.rotation.y += t * t * 3;
            hoogte = Math.sin(Math.min(1, t / DANS_DUUR) * Math.PI) * 0.7;
            arm(0, 0, 1.5, 1.4); arm(1, 0, -1.5, 1.4);
        } else if (nr === 2) {   // 🤸 backflip: omhoog springen en een hele rondje achterover
            const f = Math.min(1, Math.max(0, (t - 0.3) / 0.9));
            hoogte = Math.sin(f * Math.PI) * 1.4;
            model.rotation.x = f * Math.PI * 2;
            arm(0, 0, 0.3, 1.6); arm(1, 0, -0.3, 1.6);
        } else if (nr === 3) {   // 🙇 buigen: naar voren buigen en weer omhoog
            model.rotation.x = -Math.sin(Math.min(1, t / 1.6) * Math.PI) * 0.7;
            arm(0, Math.PI, 0, 1.0); arm(1, Math.PI, 0, 1.0);
        } else if (nr === 4) {   // 👍 duim omhoog: één arm hoog in de lucht
            arm(0, 0, -0.2, 1.7 + Math.sin(t * 8) * 0.05);
            model.rotation.z = -0.1;
        } else if (nr === 5) {   // 🎸 luchtgitaar: achterover hangen en "tokkelen"
            model.rotation.x = 0.25;
            arm(0, Math.PI / 2 + Math.sin(t * 20) * 0.5, 0.6, 1.0); arm(1, 0.8, -0.4, 1.4);
            hoogte = Math.abs(Math.sin(t * 5)) * 0.1;
        } else if (nr === 6) {   // 🥊 schaduwboksen: links, rechts, links...
            const slag = Math.floor(t * 5) % 2;   // 0 of 1: welke arm stoot er nu
            arm(slag, Math.PI / 2, 0, 1.45); arm(1 - slag, Math.PI / 2 - 0.9, 0, 1.55);
            hoogte = Math.abs(Math.sin(t * 10)) * 0.08;
            model.rotation.y += Math.sin(t * 10) * 0.15;
        } else if (nr === 7) {   // 💤 slaperig: langzaam scheef zakken en "zzz" boven je hoofd
            model.rotation.z = Math.min(1, t) * 0.35;
            arm(0, Math.PI * 0.9, 0, 1.0); arm(1, Math.PI * 0.9, 0, 1.0);
            if (!dans.zzz) { dans.zzz = true; zweefEmoji(model, '💤', 4); }
        } else if (nr === 8) {   // 🪩 disco: wijzen naar boven, dan naar beneden, en heupen schudden
            const op = Math.floor(t * 2.5) % 2;
            arm(0, op ? 0 : Math.PI * 0.8, op ? -0.5 : 0.4, op ? 1.7 : 1.1);
            arm(1, Math.PI, 0, 1.0);
            model.rotation.z = Math.sin(t * 10) * 0.12;
            if (!dans.disco) { dans.disco = true; zweefEmoji(model, '✨', 6); }
        } else {                 // 🚁 helikopter: armen wijd, draaien en zweven
            arm(0, 0, Math.PI / 2, 1.5); arm(1, 0, -Math.PI / 2, 1.5);
            model.rotation.y += t * 14;
            hoogte = Math.min(1, t) * 0.8 + Math.sin(t * 6) * 0.08;
        }
        return hoogte;
    };
}
/** ✨ een paar emoji's die omhoog zweven (zoals de 💚 hartjes) */
function zweefEmoji(model, emoji, aantal) {
    for (let i = 0; i < aantal; i++) setTimeout(() => {
        const doek = document.createElement('canvas'); doek.width = 64; doek.height = 64;
        const c = doek.getContext('2d'); c.font = '52px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(emoji, 32, 36);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true }));
        s.scale.set(0.5, 0.5, 1);
        s.position.copy(model.position).add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 2.2, (Math.random() - 0.5) * 1.2));
        scene.add(s);
        stukjes.push({ mesh: s, snelheid: new THREE.Vector3(0, 1.2, 0), tijd: 1.4, rook: true });
    }, i * 380);
}
// 🤖 echte skins (Ninja, Dino...) dansen ook mee: ze nemen de draaiing van de gewone robot over
if (typeof vormModel === 'function') {
    const oud = vormModel;
    vormModel = function () {
        oud();
        if (typeof mijnDans === 'undefined' || !mijnDans) return;
        Object.values(vormModellen).forEach(m => { if (m.visible) m.rotation.copy(spelerRobot.rotation); });
    };
}
// 💎 de Mythic Bolt geeft ook alle emotes (en wapenskins)
if (typeof pakPiraatToken === 'function') {
    const oud = pakPiraatToken;
    pakPiraatToken = function () {
        Object.keys(EMOTE_PRIJS).forEach(n => { if (!opslag.emotes.includes(Number(n))) opslag.emotes.push(Number(n)); });
        if (typeof WAPEN_SKINS !== 'undefined') Object.keys(WAPEN_SKINS).forEach(id => { if (WAPEN_SKINS[id].prijs && !opslag.wapenSkins.includes(id)) opslag.wapenSkins.push(id); });   // (alleen wat in de shop zit)
        oud();
    };
}

// ---------------------------------------------------------------------
// 🏠 emotes in de LOBBY: jouw robot op het podium danst, en je vrienden doen soms ook een dansje
// ---------------------------------------------------------------------
let lobbyDans = null;   // { nr, t } terwijl je robot in de lobby danst
function lobbyEmote(nr) {
    if (!heeftEmote(nr)) return;
    lobbyDans = { nr, t: 0 };
    geluid('raak');
    if (nr === 3 && typeof hartjes === 'function') hartjes(lobbyModel());
}
function lobbyModel() {
    const vorm = opslag.gekozen.vorm || 'standaard';
    return vorm !== 'standaard' && typeof vormVan === 'function' ? vormVan(vorm) : spelerRobot;
}
(() => {
    const knop = document.createElement('div'); knop.id = 'lobbyEmote';
    knop.innerHTML = `<button id="lobbyEmoteKnop">🕺 EMOTE</button><div id="lobbyEmoteLijst" class="verborgen"></div>`;
    document.getElementById('tab-menu').appendChild(knop);
    document.getElementById('lobbyEmoteKnop').addEventListener('click', e => {
        e.stopPropagation();
        const lijst = document.getElementById('lobbyEmoteLijst');
        lijst.innerHTML = emoteWiel().map(n => `<button data-lemote="${n}" title="${DANS_NAMEN[n]}">${EMOTES[n]}</button>`).join('');
        lijst.querySelectorAll('[data-lemote]').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); lobbyEmote(Number(b.dataset.lemote)); lijst.classList.add('verborgen'); }));
        lijst.classList.toggle('verborgen');
    });
})();
{
    const oud = lobbyFrame;
    lobbyFrame = function (dt) {
        oud(dt);
        if (!document.body.classList.contains('lobby')) { lobbyDans = null; return; }
        dt = dt || 1 / 60;
        const model = lobbyModel(), kanonnen = model === spelerRobot ? spelerKanonnen : null;
        if (lobbyDans) {
            lobbyDans.t += dt;
            if (lobbyDans.t > DANS_DUUR) { lobbyDans = null; dansPose(model, kanonnen, null); }
            else model.position.y += dansPose(model, kanonnen, lobbyDans);
        }
        // 👥 je vrienden op het podium doen af en toe zelf een dansje
        (typeof lobbyVrienden !== 'undefined' ? lobbyVrienden : []).forEach(v => {
            const d = v.model.userData.dans;
            if (!d) { if (Math.random() < dt / 9) v.model.userData.dans = { nr: Math.floor(Math.random() * EMOTES.length), t: 0 }; return; }
            d.t += dt;
            if (d.t > DANS_DUUR) { v.model.userData.dans = null; dansPose(v.model, null, null); }
            else v.model.position.y += dansPose(v.model, null, d);
        });
    };
}
const emoteStijl = document.createElement('style');
emoteStijl.textContent = `
    #lobbyEmote { display: none; position: fixed; left: 26px; bottom: 132px; z-index: 4; flex-direction: column; align-items: flex-start; gap: 6px; }
    body.lobby #lobbyEmote { display: flex; }
    #lobbyEmoteKnop { font-family: 'Orbitron'; font-weight: 700; font-size: 13px; letter-spacing: 2px; padding: 8px 14px; border-radius: 10px; cursor: pointer;
        color: #f0abfc; background: rgba(15, 23, 42, 0.85); border: 2px solid #a855f7; }
    #lobbyEmoteKnop:hover { background: rgba(88, 28, 135, 0.6); }
    #lobbyEmoteLijst { display: grid; grid-template-columns: repeat(4, 44px); gap: 4px; padding: 6px; border-radius: 12px; background: rgba(2, 6, 23, 0.9); border: 1px solid #a855f7; order: -1; }
    #lobbyEmoteLijst.verborgen { display: none; }
    #lobbyEmoteLijst button { font-size: 24px; height: 44px; border-radius: 8px; border: 1px solid #334155; background: #0f172a; cursor: pointer; }
    #lobbyEmoteLijst button:hover { background: #581c87; transform: scale(1.1); }
    #tEmote { left: calc(50% + 34px); top: 64px; width: 44px; height: 44px; font-size: 20px; border-color: #a855f7; }
    @media (max-width: 900px), (max-height: 560px) {
        #lobbyEmote { bottom: 112px; left: 16px; } #lobbyEmoteKnop { font-size: 11px; padding: 6px 10px; }
        #lobbyEmoteLijst { grid-template-columns: repeat(4, 38px); } #lobbyEmoteLijst button { height: 38px; font-size: 20px; }
        #tEmote { top: 52px; width: 38px; height: 38px; font-size: 17px; left: calc(50% + 28px); } }`;
document.head.appendChild(emoteStijl);

// 📱 op de telefoon: een 🕺-knop (je hebt daar geen J-toets). Tik = het dans-wiel open, tik op een dansje = dansen
(() => {
    const ui = document.getElementById('touchUI'); if (!ui) return;
    const k = document.createElement('div'); k.className = 'tKnop'; k.id = 'tEmote'; k.textContent = '🕺';
    ui.appendChild(k);
    k.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); if (wielOpen()) sluitWiel(); else openWiel('dans'); });
    // naast het wiel tikken = dicht (zonder te dansen)
    const vak = document.getElementById('wielVak');
    if (vak) vak.addEventListener('touchstart', e => { if (e.target === vak && wielOpen()) { e.preventDefault(); wiel.gekozen = -1; sluitWiel(); } });
})();
