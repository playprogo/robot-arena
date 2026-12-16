'use strict';
// =====================================================================
// 💻 DEV CODE + 🔓 UNRELEASED UPDATES
//   De DEV CODE (in SETTINGS → 🔑 CODE) geeft: een dev-robot, een dev-emote, een dev-kleur, Dev Bob,
//   een dev-wapenskin, een dev-laser, een dev-kill-effect, ALLES uit de shop en early access.
//   (Alleen de hash van de code staat hier. De echte code staat buiten deze map, in giftcards/.)
//
//   🔓 UNRELEASED UPDATES (knop in SETTINGS, alleen als je early access of de dev code hebt):
//      ON  = je speelt de nieuwste versie, met dingen die nog niet uit zijn
//      OFF = je ziet het spel zoals iedereen het nu speelt
//   (Nieuwe dingen die nog geheim zijn, zet je achter vroegeToegang(); die volgt deze knop.)
// =====================================================================
const DEV_HASH = 'c65bfabd369a07c2c7a56877d3216e5a82b95ca2fae42d7cd4ada9d787edd3a1';

// 🎁 de dev-spullen (alleen met de dev code: ze staan niet in de shop)
SPELER_SKINS.dev = { naam: 'DEV', dev: true, metaal: '#0a0a0a', donker: '#000000', accent: '#22c55e', accent2: '#86efac', kleur: '#14532d', fel: '#4ade80' };
BOB_SKINS.devbob = { naam: 'Dev Bob', dev: true, lijf: '#0a0a0a', donker: '#000000', gloed: '#4ade80', antenne: '#22c55e' };
if (typeof WAPEN_SKINS !== 'undefined') WAPEN_SKINS.dev = { naam: 'DEV CODE', dev: true, kleur: '#022c22', metaal: 0.5, ruw: 0.3, gloed: '#22c55e' };
LASER_KLEUREN.dev = { naam: 'Dev Green', dev: true, kleur: '#22c55e', voorbeeld: 'repeating-linear-gradient(90deg,#22c55e 0 6px,#052e16 6px 9px)' };
KILL_FX.codecrash = { naam: 'Code Crash', dev: true, icoon: '👾' };
// 🕺 de dev-emote: razendsnel typen op een onzichtbaar toetsenbord
const DEV_EMOTE = EMOTES.length;
EMOTES.push('💻'); DANS_NAMEN.push('💻 DEV MODE'); BOB_EMOTE.push('Beep boop... compiling... 💻');
{
    const oud = dansPose;
    dansPose = function (model, kanonnen, dans) {
        if (!dans || dans.nr !== DEV_EMOTE) return oud(model, kanonnen, dans);
        const k = kanonnen || [], t = dans.t;
        model.rotation.x = 0.15; model.rotation.z = Math.sin(t * 3) * 0.04;
        k.forEach((kan, i) => { kan.rotation.set(Math.PI / 2 + 0.5 + Math.abs(Math.sin(t * 24 + i * 1.7)) * 0.35, 0, 0); kan.position.y = 1.05; });   // tik tik tik
        if (!dans.code) { dans.code = true; if (typeof zweefEmoji === 'function') { zweefEmoji(model, '💻', 3); zweefEmoji(model, '👾', 3); } }
        return 0;
    };
}
// 💥 het dev-kill-effect: groene </> en 0/1-blokjes
{
    const oud = killEffect;
    killEffect = function (plek, kleur) {
        if (opslag.fx.kill !== 'codecrash') return oud(plek, kleur);
        ['</>', '0', '1', '{ }', '1', '0'].forEach((tekst, i) => {
            const doek = document.createElement('canvas'); doek.width = 128; doek.height = 64;
            const c = doek.getContext('2d'); c.fillStyle = '#4ade80'; c.font = 'bold 48px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tekst, 64, 34);
            const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true }));
            s.scale.set(0.9, 0.45, 1); s.position.copy(plek);
            scene.add(s);
            stukjes.push({ mesh: s, snelheid: new THREE.Vector3((Math.random() - 0.5) * 6, 2 + Math.random() * 4, (Math.random() - 0.5) * 6), tijd: 1.5, rook: true });
        });
        vonken(plek, '#22c55e', 14, 6);
    };
}

/** 💻 alles geven: de dev-spullen + alles uit de shop */
function devAlles() {
    const erbij = (lijst, id) => { if (!lijst.includes(id)) lijst.push(id); };
    Object.entries(SPELER_SKINS).forEach(([id, k]) => { if (k.prijs || k.dev) erbij(opslag.spelerSkins, id); });
    Object.entries(BOB_SKINS).forEach(([id, k]) => { if (k.prijs || k.dev) erbij(opslag.bobSkins, id); });
    Object.entries(LASER_KLEUREN).forEach(([id, k]) => { if (k.prijs || k.dev) erbij(opslag.fx.lasers, id); });
    Object.entries(KILL_FX).forEach(([id, k]) => { if (k.prijs || k.dev) erbij(opslag.fx.kills, id); });
    opslag.vormSkins = opslag.vormSkins || ['standaard'];
    Object.entries(VORM_SKINS).forEach(([id, k]) => { if (k.prijs || k.dev) erbij(opslag.vormSkins, id); });
    if (typeof WAPEN_SKINS !== 'undefined') Object.entries(WAPEN_SKINS).forEach(([id, k]) => { if (k.prijs || k.dev) erbij(opslag.wapenSkins, id); });
    if (typeof EMOTE_PRIJS !== 'undefined') Object.keys(EMOTE_PRIJS).forEach(n => erbij(opslag.emotes, Number(n)));
    erbij(opslag.emotes, DEV_EMOTE);
    if (opslag.gekozen.emotes.length < 8) erbij(opslag.gekozen.emotes, DEV_EMOTE);
    if (typeof WAPENS !== 'undefined' && typeof UPGRADE_MAX !== 'undefined') { opslag.upgrades = opslag.upgrades || {}; Object.keys(WAPENS).forEach(w => { opslag.upgrades[w] = UPGRADE_MAX; }); }
    if (!opslag.pas.gekocht) { opslag.pas.gekocht = true; if (typeof pasBeloningen === 'function') pasBeloningen(); }
    opslag.dev = true;
    bewaar();
}
// dev? dan krijg je nieuwe dev-spullen er later ook automatisch bij
if (opslag.dev) setTimeout(devAlles, 1500);

// 🔑 de dev code inwisselen (via hetzelfde CODE-vakje: we "pakken" de giftcard-check in)
{
    const oud = probeerCadeau;
    probeerCadeau = async function (tekst) {
        const schoon = String(tekst || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (schoon.startsWith('DEV') && schoon.length === 15 && await hashVan(schoon) === DEV_HASH) {
            devAlles();
            try { localStorage.setItem('robotarena_early', '1'); localStorage.setItem('robotarena_ontgrendeld', '1'); } catch (e) { /* */ }
            toonBanner('💻 DEV MODE UNLOCKED!', 'DEV BOT • DEV EMOTE • DEV COLOR • DEV BOB • DEV WEAPON • DEV LASER • CODE CRASH • THE WHOLE SHOP');
            geluid('powerup');
            if (typeof cloudOpslaan === 'function') setTimeout(cloudOpslaan, 500);
            setTimeout(() => location.reload(), 2500);   // (opnieuw laden: dan staat early access meteen aan)
            return '💻 DEV CODE: everything unlocked! Reloading...';
        }
        return oud(tekst);
    };
}

// 👤💻 het M&M DEV-ACCOUNT: staat die cloud-code in je Cloud Save? dan word je vanzelf dev
async function isMMDev(code) {   // 💻 is dit het DEV-account? (alleen de hash staat hier, nooit de code zelf)
    try {
        const c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (c.length !== 12 || !(window.crypto && crypto.subtle)) return false;
        const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('MMDEV:' + c));
        return ['f686f089a9b947e4881dc691c71b44b3c0d0469601cf370d8c76cb45abe473ce', '5c0090c7f99e6046f4b6ff056134ecf012c6f18c3e1912eda9549ff24dc164d3', '5d26158c49626c38f56ac63e43f3cf12f2b1afd2657b926dc1d46f660cb56cb3', 'c3d082d6cd64f41f54fefe72c9a5f097943d3db041d91e0057c87dd478401f89', 'da45dc46972c36f1d7206f748a1af272cb24180f9e5dfe79a3fa159f6b745caf'].includes(Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join(''));   // 2 dev-accounts
    } catch (e) { return false; }
}
async function checkMMDev() {
    if (opslag.dev || !cloudCode || !(await isMMDev(cloudCode))) return;
    devAlles();
    try { localStorage.setItem('robotarena_early', '1'); localStorage.setItem('robotarena_ontgrendeld', '1'); } catch (e) { /* */ }
    toonBanner('💻 M&M DEV ACCOUNT!', 'DEV MODE UNLOCKED • THE WHOLE SHOP • EARLY ACCESS');
    if (typeof cloudOpslaan === 'function') setTimeout(cloudOpslaan, 500);
    setTimeout(() => location.reload(), 2500);
}
setTimeout(checkMMDev, 2500); setInterval(checkMMDev, 5000);

// 💰 DE DEV-POT: alle bolts die gewone spelers uitgeven gaan in een pot op de server. Elke dev-code krijgt een eerlijk deel.
//    (Alleen voor dev-accounts met een cloud code. Spelers verliezen er niks extra door: die bolts verdwenen vroeger gewoon.)
async function haalDevPot() {
    if (!opslag.dev || !cloudCode || (typeof modus !== 'undefined' && modus === 'training' && gestart)) return;
    try {
        const r = await fetch('https://kingdom-devense.vercel.app/api/cloud-save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'devpot', code: cloudCode }) });
        const d = await r.json();
        if (!r.ok || !(d.amount > 0)) return;
        opslag.bolts += d.amount; bewaar();
        if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
        toonBanner(`💰 DEV POT: +${d.amount.toLocaleString()} ⚙️`, `YOUR SHARE OF THE BOLTS PLAYERS SPENT (SPLIT BETWEEN ${d.devs} DEVS)`);
    } catch (e) { /* geen internet: dan de volgende keer */ }
}
setTimeout(haalDevPot, 8000); setInterval(haalDevPot, 10 * 60 * 1000);

// 🔓 de knop UNRELEASED UPDATES in SETTINGS
(() => {
    let ontgrendeld = false;
    try { ontgrendeld = localStorage.getItem('robotarena_ontgrendeld') === '1' || localStorage.getItem('robotarena_early') === '1' || !!opslag.dev; } catch (e) { /* */ }
    if (ontgrendeld) try { localStorage.setItem('robotarena_ontgrendeld', '1'); } catch (e) { /* */ }   // (oude early access-spelers ook)
    const inst = document.querySelector('#tab-settings .instellingen');
    if (!inst || !ontgrendeld) return;
    const rij = document.createElement('div'); rij.className = 'instRij';
    rij.innerHTML = `<b>🔓 UNRELEASED UPDATES</b><button class="menuKnop" id="nieuwKnop"></button><span style="font-size:13px;color:#94a3b8" id="nieuwUitleg"></span>`;
    inst.appendChild(rij);
    const knop = rij.querySelector('#nieuwKnop'), uitleg = rij.querySelector('#nieuwUitleg');
    knop.textContent = vroegAan ? '🧪 ON' : '👥 OFF';
    knop.style.color = vroegAan ? '#4ade80' : '#cbd5e1';
    uitleg.textContent = vroegAan ? 'You play the NEWEST version (not out yet)' : 'You see the game like everybody plays it now';
    knop.addEventListener('click', e => {
        e.stopPropagation();
        try { localStorage.setItem('robotarena_early', vroegAan ? '0' : '1'); } catch (er) { /* */ }
        toonPopup(vroegAan ? '👥 Switching to the version everybody plays...' : '🧪 Switching to the UNRELEASED version...', '#fde047');
        setTimeout(() => location.reload(), 700);
    });
})();

// 💚 DEVELOPERS HEBBEN BOB IN HUN VRIENDENLIJST (een nep-vriend: hij bestaat alleen in jouw spel, niet op de vriendenserver)
const BOB_VRIEND_ZINNEN = ['Beep boop! Hi developer! 💚', 'Did you fix all the bugs yet? 🐛', 'I tested the new update. It is AWESOME!', 'Friend! Let\'s smash some robots!', 'Psst... try the cheat panel with the - key 🛠️', 'I am always online. Robots don\'t sleep! 🤖', 'Thank you for making me! 💚'];
{
    const oud = tekenVrienden;
    tekenVrienden = function () {
        oud();
        const p = document.getElementById('vriendenPaneel');
        if (!opslag.dev || !p || !vr.profiel) return;
        const lijst = p.querySelector('.vriendRij') ? p.querySelector('.vriendRij').parentNode : p.lastElementChild;
        const rij = document.createElement('div'); rij.className = 'vriendRij';
        rij.innerHTML = `<span class="stip aan"></span><span>💚</span><span class="naam">Bob <small style="color:#4ade80">(Dev Buddy)</small></span><small style="color:#4ade80">${bobInSquad ? '✅ in your squad' : 'always online'}</small><button class="klein" id="uitnodigBob">${bobInSquad ? '❌ LEAVE SQUAD' : '📨 INVITE'}</button><button class="klein" id="zwaaiBob">👋</button>`;
        lijst.insertBefore(rij, lijst.firstChild);
        const leeg = [...lijst.children].find(d => /No friends yet/.test(d.textContent)); if (leeg) leeg.remove();
        rij.querySelector('#uitnodigBob').addEventListener('click', e => { e.stopPropagation(); zetBobSquad(!bobInSquad); tekenVrienden(); });
        rij.querySelector('#zwaaiBob').addEventListener('click', e => { e.stopPropagation(); geluid('powerup'); toonPopup(`💚 Bob: ${BOB_VRIEND_ZINNEN[Math.floor(Math.random() * BOB_VRIEND_ZINNEN.length)]}`, '#4ade80'); });
    };
}

// 📨 BOB IN JE SQUAD: hij staat naast je in de lobby en speelt mee (sterker: hij schiet 3x zo snel)
let bobInSquad = false;
try { bobInSquad = localStorage.getItem('robotarena_bobsquad') === '1'; } catch (e) { /* */ }
function zetBobSquad(aan) {
    bobInSquad = aan;
    try { localStorage.setItem('robotarena_bobsquad', aan ? '1' : '0'); } catch (e) { /* */ }
    if (aan && typeof zetBob === 'function') zetBob(true);   // Bob moet natuurlijk aan staan
    geluid('powerup');
    toonPopup(aan ? '💚 Bob: "YES! Let\'s go, squad!" Bob joins your squad!' : '💚 Bob: "OK, see you later, friend!"', '#4ade80');
}
// in het uitnodig-menuutje van de lobby (de ➕ cirkels) staat Bob ook
if (typeof openUitnodigKeuze === 'function') {
    const oud = openUitnodigKeuze;
    openUitnodigKeuze = function () {
        oud();
        const vak = document.getElementById('uitnodigKeuze');
        if (!opslag.dev || !vak || vak.querySelector('#uitnodigBobLobby')) return;
        const k = document.createElement('button'); k.className = 'uitKnop'; k.id = 'uitnodigBobLobby'; k.style.cssText = 'display:block;margin:6px auto;border-color:#22c55e';
        k.textContent = bobInSquad ? '💚 Bob is in your squad (❌ leave)' : '💚 Invite Bob (Dev Buddy)';
        k.addEventListener('click', e => { e.stopPropagation(); zetBobSquad(!bobInSquad); vak.classList.add('verborgen'); });
        const h = vak.querySelector('h3'); if (h) h.after(k); else vak.prepend(k);
    };
}
// 🏠 in de lobby: Bob staat op de laatste vriendencirkel
let squadBobModel = null;
{
    const oud = lobbyFrame;
    lobbyFrame = function (dt) {
        oud(dt);
        const aan = opslag.dev && bobInSquad && document.body.classList.contains('lobby');
        if (aan && !squadBobModel) {
            squadBobModel = bob.clone(); squadBobModel.scale.setScalar(0.9);
            const bord = naamSprite('💚 Bob (squad)', '#86efac'); bord.position.y = 2.0; squadBobModel.add(bord);
            scene.add(squadBobModel);
        }
        if (!squadBobModel) return;
        squadBobModel.visible = aan;
        if (!aan) return;
        const [x, z] = VRIEND_PLEKKEN[VRIEND_PLEKKEN.length - 1], t = performance.now() / 1000;
        squadBobModel.position.set(LOBBY_PODIUM.x + x, 0.5 + Math.sin(t * 2.5) * 0.1, LOBBY_PODIUM.z + z);
        squadBobModel.rotation.set(0, Math.PI + Math.sin(t * 0.7) * 0.4, 0);
    };
}
// ⚔️ in een potje: Bob vecht mee en schiet 3x zo snel (we gebruiken de "Bob Army"-boost)
setInterval(() => {
    if (!opslag.dev || !bobInSquad || !gestart) return;
    if (!bobAan && typeof zetBob === 'function') zetBob(true);
    if (typeof bobLegerTot !== 'undefined') bobLegerTot = Math.max(bobLegerTot, Date.now() + 600);
}, 250);
