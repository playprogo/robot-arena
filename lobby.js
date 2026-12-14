'use strict';
// =====================================================================
// 🏠 LOBBY: het startmenu als een echte game-lobby.
//   bovenin  = menuknoppen (shop, online, stats...) + je bolts, tokens en level
//   links    = de spelmodi (klik om te kiezen)
//   midden   = JOUW robot op een podium, met je online vrienden ernaast
//   rechtsonder = de grote PLAY-knop
// De nieuwe knoppen "drukken" op de oude (onzichtbare) knoppen, zodat alles wat al werkte blijft werken.
// =====================================================================
const LOBBY_PODIUM = new THREE.Vector3(0, 0, 0);   // waar je robot staat
const LOBBY_MODI = [
    { id: 'campaign', icoon: '▶', naam: 'CAMPAIGN', uitleg: '10 waves • 2 bosses', knop: 'startKnop' },
    { id: 'endless', icoon: '♾️', naam: 'ENDLESS', uitleg: 'How far can you go?', knop: 'endlessKnop' },
    { id: 'daily', icoon: '📅', naam: 'DAILY CHALLENGE', uitleg: 'A new rule every day', knop: 'dailyKnop' },
    { id: 'story', icoon: '📖', naam: 'STORY', uitleg: 'Bob, Nova and Evil Bob', tab: 'story' },
    { id: 'br', icoon: '👑', naam: 'BATTLE ROYALE', uitleg: '20 robots, 1 winner', knop: 'brKnop' },
    { id: 'training', icoon: '🎯', naam: 'TRAINING', uitleg: 'Practice on dummies', knop: 'trainingKnop' },
    // 🎲 de spelmodi uit modi.js staan er gewoon tussen (geen apart scherm meer)
    ...(typeof MODI !== 'undefined' ? MODI.map(m => ({ id: m.id, icoon: m.icoon, naam: m.naam, uitleg: m.uitleg.split('.')[0].split('!')[0], start: () => startModus(m.id) })) : [])
];
const LOBBY_HOOFD = ['lobby', 'seizoen', 'shop', 'pas', 'locker', 'online'];   // ⭐ deze knoppen houden ALTIJD hun naam
const LOBBY_MENU = [['lobby', '🏠', 'LOBBY'], ['seizoen', '🌀', 'SEASON'], ['shop', '🛒', 'SHOP'], ['pas', '🎟️', 'PASS'], ['locker', '🎒', 'LOCKER'], ['online', '👥', 'FRIENDS'], ['stats', '📊', 'STATS'], ['awards', '🏆', 'AWARDS'], ['arcade', '🕹️', 'ARCADE'],
    ['controls', '🎮', 'CONTROLS'], ['enemies', '🤖', 'ENEMIES'], ['attacks', '💥', 'ATTACKS'], ['settings', '⚙️', 'SETTINGS']];
let lobbyKeuze = 'campaign';
try { lobbyKeuze = localStorage.getItem('robotarena_lobbymodus') || 'campaign'; } catch (e) { /* */ }
if (!LOBBY_MODI.some(m => m.id === lobbyKeuze && !m.tab)) lobbyKeuze = 'campaign';

// ---------------------------------------------------------------------
// 🧱 de lobby-onderdelen maken
// ---------------------------------------------------------------------
(() => {
    const menu = document.getElementById('tab-menu');
    // bovenin: de balk
    const balk = document.createElement('div'); balk.id = 'lobbyBalk';
    balk.innerHTML = `<div class="lobbyLogo">ROBOT <span>ARENA</span></div><div class="lobbyNav">${LOBBY_MENU.map(([id, ic, naam]) => `<button data-lobbynav="${id}" title="${naam}" class="${LOBBY_HOOFD.includes(id) ? 'hoofd' : 'bij'}"><span>${ic}</span>${naam}</button>`).join('')}</div><div id="lobbyGeld"></div>`;
    scherm.appendChild(balk);
    // links: de spelmodi + moeilijkheid + arena
    const links = document.createElement('div'); links.id = 'lobbyLinks';
    links.innerHTML = `<div class="lobbyKop">GAME MODE</div><div id="lobbyModiLijst"></div>`;
    menu.appendChild(links);
    ['dailyInfo', 'keuzes'].forEach(id => { const el = document.getElementById(id); if (el) links.appendChild(el); });   // (ze verhuizen mee naar links)
    // rechtsonder: PLAY
    const play = document.createElement('div'); play.id = 'lobbyPlay';
    play.innerHTML = `<div id="lobbyGekozen"></div><button id="lobbyPlayKnop">▶ PLAY</button>`;
    menu.appendChild(play);
    // onder het podium: jouw naam, rang en level
    const naam = document.createElement('div'); naam.id = 'lobbyNaam'; menu.appendChild(naam);

    balk.querySelectorAll('[data-lobbynav]').forEach(k => k.addEventListener('click', e => {
        e.stopPropagation();
        const id = k.dataset.lobbynav;
        if (id === 'arcade') { document.getElementById('arcadeKnop').click(); return; }
        if (id === 'lobby') { toonTab('menu'); tekenLobbyNav(); return; }   // 🏠 terug naar de lobby
        if (id === 'online') {   // 👥 FRIENDS: alleen je vriendenlijst (online spelen doe je met de ➕ in de lobby)
            vriendenModus = true;
            const oudeKnop = document.querySelector('.menuTegels [data-tab="online"]');
            if (oudeKnop) oudeKnop.click(); else toonTab('online');
            vriendenModus = false;
            tekenLobbyNav(); return;
        }
        if (id === 'pas') {   // 🎟️ meteen de pass (in de shop)
            shopTab = 'pas';
            const shopKnop = document.querySelector('.menuTegels [data-tab="shop"]');
            if (shopKnop) shopKnop.click(); else toonTab('shop');
            shopTab = 'pas'; if (typeof tekenShop === 'function') tekenShop();
            tekenLobbyNav(); return;
        }
        if (id === 'locker') { openLocker(); tekenLobbyNav(); return; }   // 🎒
        if (id === 'seizoen') {   // 🌀 de seizoens-tab
            try { openSeizoen(); } catch (er) { toonPopup('⚠️ Refresh the page (Ctrl/Cmd + Shift + R) to open the season tab', '#fde047'); if (typeof toonFout === 'function') toonFout(er.message, 'seizoen'); }
            tekenLobbyNav(); return;
        }
        const oud = document.querySelector(`.menuTegels [data-tab="${id}"]`);   // de oude knop (die tekent ook het scherm)
        if (oud) oud.click(); else toonTab(id);
        tekenLobbyNav();
    }));
    let logoKlikken = [];
    balk.querySelector('.lobbyLogo').addEventListener('click', e => {   // 1 klik = terug naar de lobby • 5 keer snel = 🛡️ het admin-paneel
        e.stopPropagation();
        toonTab('menu'); tekenLobbyNav();
        const nu = Date.now();
        logoKlikken = logoKlikken.filter(t => nu - t < 1500); logoKlikken.push(nu);
        if (logoKlikken.length >= 5 && typeof tekenAdmin === 'function') { logoKlikken = []; tekenAdmin(); document.getElementById('adminVak').classList.remove('verborgen'); }
    });
    document.getElementById('lobbyPlayKnop').addEventListener('click', e => { e.stopPropagation(); lobbySpelen(); });
    tekenLobbyModi(); tekenLobbyBalk();
})();

function tekenLobbyModi() {
    const lijst = document.getElementById('lobbyModiLijst');
    lijst.innerHTML = LOBBY_MODI.map(m => `<button class="lobbyModus ${lobbyKeuze === m.id ? 'aan' : ''}" data-lobbymodus="${m.id}"><span class="ic">${m.icoon}</span><span><b>${m.naam}</b><small>${m.uitleg}</small></span>${m.tab ? '<span class="pijl">›</span>' : ''}</button>`).join('');
    lijst.querySelectorAll('[data-lobbymodus]').forEach(k => k.addEventListener('click', e => {
        e.stopPropagation();
        const m = LOBBY_MODI.find(x => x.id === k.dataset.lobbymodus);
        geluid('raak');
        if (m.tab) {   // story en game modes hebben hun eigen scherm om te kiezen
            const oud = document.querySelector(`.modusRij [data-tab="${m.tab}"]`);
            if (oud) oud.click(); else toonTab(m.tab);
            return;
        }
        lobbyKeuze = m.id;
        try { localStorage.setItem('robotarena_lobbymodus', lobbyKeuze); } catch (er) { /* */ }
        tekenLobbyModi();
    }));
    const m = LOBBY_MODI.find(x => x.id === lobbyKeuze);
    document.getElementById('lobbyGekozen').innerHTML = `${m.icoon} ${m.naam}`;
    // moeilijkheid en arena horen alleen bij de wave-modi
    const keuzes = document.getElementById('keuzes');
    if (keuzes) keuzes.style.display = ['campaign', 'endless'].includes(lobbyKeuze) ? '' : 'none';
    const daily = document.getElementById('dailyInfo');
    if (daily) daily.style.display = lobbyKeuze === 'daily' ? '' : 'none';
}
function lobbySpelen() {
    const m = LOBBY_MODI.find(x => x.id === lobbyKeuze);
    const knop = m && m.knop && document.getElementById(m.knop);
    geluid('golf');
    if (m && m.start) m.start();   // 🎲 een spelmodus
    else if (knop) knop.click();
}
function tekenLobbyBalk() {
    const el = document.getElementById('lobbyGeld'); if (!el) return;
    const lvl = levelVan(opslag.xpTotaal);
    el.innerHTML = `<span class="geld">⚙️ ${opslag.bolts}</span>${opslag.piraatToken ? '<span class="geld tokens" title="You found the Mythic Bolt!">💎 MYTHIC</span>' : ''}<span class="geld lvl">⭐ ${lvl}</span>`;
    const naam = document.getElementById('lobbyNaam');
    if (naam) {
        const r = typeof rangVan === 'function' ? rangVan(opslag.rang.rp) : null;
        const wie = typeof vr !== 'undefined' && vr.profiel ? `${(typeof mmProfiel === 'function' ? mmProfiel(icoonVan(vr.profiel.i)) : icoonVan(vr.profiel.i))} ${bijnaam(vr.profiel.n)}` : '🤖 YOU';
        naam.innerHTML = `<b>${wie}</b><span>${r ? `<span style="color:${r[2]}">${r[1]} ${r[0]}</span> • ` : ''}LVL ${lvl}${opslag.prestige ? ' • ' + '⭐'.repeat(Math.min(5, opslag.prestige)) : ''}</span>`;
    }
}
/** 📏 past de balk niet? dan eerst compacter, en anders alleen icoontjes (de naam zie je als je eroverheen gaat) */
function pasLobbyNavAan() {
    const nav = document.querySelector('.lobbyNav'); if (!nav || !nav.clientWidth) return;
    nav.classList.remove('krap', 'halfIcoon', 'dicht'); document.body.classList.remove('navDicht', 'navGeenLogo');
    ['krap', 'halfIcoon', 'dicht'].forEach(stap => { if (nav.scrollWidth > nav.clientWidth + 2) nav.classList.add(stap); });   // stap voor stap: compacter → emoji-icoontjes → dichter op elkaar
    if (nav.classList.contains('dicht') && nav.scrollWidth > nav.clientWidth + 2) document.body.classList.add('navDicht');   // nog steeds krap? logo + bolts kleiner
    if (document.body.classList.contains('navDicht') && nav.scrollWidth > nav.clientWidth + 2) document.body.classList.add('navGeenLogo');   // héél klein scherm: het logo weg (🏠 LOBBY doet hetzelfde)
}
addEventListener('resize', pasLobbyNavAan);
function tekenLobbyNav() {
    pasLobbyNavAan();
    const open = ['seizoen', 'shop', 'locker', 'online', 'stats', 'awards', 'controls', 'enemies', 'attacks', 'settings'].find(t => { const el = document.getElementById('tab-' + t); return el && !el.classList.contains('verborgen'); });
    let aan = open;
    if (open === 'shop' && typeof shopTab !== 'undefined' && shopTab === 'pas') aan = 'pas';   // 🎟️ in de shop op de pass-tab = PASS licht op
    if (!open) aan = 'lobby';                                                              // 🏠 niks open = je bent in de lobby
    document.querySelectorAll('[data-lobbynav]').forEach(k => k.classList.toggle('aan', k.dataset.lobbynav === aan));
}
setInterval(() => { if (document.body.classList.contains('lobby')) { tekenLobbyBalk(); tekenLobbyNav(); } }, 1000);

// ---------------------------------------------------------------------
// 🎭 het podium in 3D: jouw robot + je online vrienden
// ---------------------------------------------------------------------
const podium = new THREE.Group();
(() => {
    const plaat = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.18, 40), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.3 }));
    plaat.position.y = 0.09; plaat.receiveShadow = true; podium.add(plaat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.035, 8, 60), neon('#22d3ee')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.18; podium.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.02, 8, 60), neon('#a855f7')); ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.05; podium.add(ring2);
    podium.position.copy(LOBBY_PODIUM);
    podium.visible = false;
    scene.add(podium);
})();
// 👥 4 kleinere podiums voor je vrienden: 2 links en 2 rechts van jou (de buitenste staan iets naar achteren)
const VRIEND_PLEKKEN = [[-2.2, -1.0], [2.2, -1.0], [-4.1, -2.3], [4.1, -2.3]];
const vriendPodiums = VRIEND_PLEKKEN.map(([x, z]) => {
    const g = new THREE.Group();
    const plaat = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.12, 32), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.3 }));
    plaat.position.y = 0.06; g.add(plaat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.025, 8, 48), neon('#a855f7')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; g.add(ring);
    g.position.set(LOBBY_PODIUM.x + x, 0, LOBBY_PODIUM.z + z);
    podium.add(g);   // (hoort bij het grote podium, dus is alleen zichtbaar in de lobby)
    g.position.sub(LOBBY_PODIUM);
    return g;
});
const lobbyVrienden = [];   // [{ code, model, plek }]
function naamSprite(tekst, kleur) {
    const doek = document.createElement('canvas'); doek.width = 512; doek.height = 96;
    const c = doek.getContext('2d'); c.fillStyle = 'rgba(2, 6, 23, 0.7)'; c.fillRect(0, 10, 512, 76);
    c.font = 'bold 44px Orbitron, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = kleur; c.fillText(tekst, 256, 50);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, depthTest: false }));
    s.scale.set(1.8, 0.34, 1);
    return s;
}
function updateLobbyVrienden() {
    const online = typeof vr !== 'undefined' && typeof isOnline === 'function' ? vr.lijst.filter(f => isOnline(f.c)).slice(0, VRIEND_PLEKKEN.length) : [];
    lobbyVrienden.slice().forEach(v => { if (!online.some(f => f.c === v.code)) { scene.remove(v.model); lobbyVrienden.splice(lobbyVrienden.indexOf(v), 1); } });
    online.forEach(f => {
        if (lobbyVrienden.some(v => v.code === f.c)) return;
        const vrij = VRIEND_PLEKKEN.findIndex((_, i) => !lobbyVrienden.some(v => v.plek === i));   // de eerste lege cirkel
        const kleur = `hsl(${(f.i * 47) % 360}, 70%, 55%)`;
        const model = maakVormModel('standaard', kleur);
        const bordje = naamSprite(`${icoonVan(f.i)} ${bijnaam(f.n)}`, '#86efac'); bordje.position.y = 2.25; model.add(bordje);
        model.scale.setScalar(0.85);
        model.visible = document.body.classList.contains('lobby');
        scene.add(model);
        lobbyVrienden.push({ code: f.c, model, plek: vrij });
    });
    lobbyVrienden.forEach(v => {
        const [x, z] = VRIEND_PLEKKEN[v.plek];
        v.model.position.set(LOBBY_PODIUM.x + x, 0.12, LOBBY_PODIUM.z + z);
    });
}

// ➕ de plusjes op de lege cirkels (HTML-knoppen die we elke frame op de goede plek op het scherm zetten)
const plusKnoppen = VRIEND_PLEKKEN.map((_, i) => {
    const k = document.createElement('button');
    k.className = 'lobbyPlus'; k.textContent = '+'; k.title = 'Invite a friend';
    k.addEventListener('click', e => { e.stopPropagation(); openUitnodigKeuze(); });
    scherm.appendChild(k);   // (in het menu-scherm, anders ligt hij eronder en kun je er niet op klikken)
    return k;
});
/** van een 3D-plek naar een plek op het scherm ("projecteren": zoals de schaduw van een bal op de muur) */
function zetPlusjes(aan) {
    plusKnoppen.forEach((k, i) => {
        const bezet = lobbyVrienden.some(v => v.plek === i);
        if (!aan || bezet) { k.style.display = 'none'; return; }
        const [x, z] = VRIEND_PLEKKEN[i];
        const p = new THREE.Vector3(LOBBY_PODIUM.x + x, 1.0, LOBBY_PODIUM.z + z).project(camera);   // -1..1 op het scherm
        k.style.display = 'block';
        k.style.left = `${(p.x + 1) / 2 * innerWidth}px`;
        k.style.top = `${(1 - p.y) / 2 * innerHeight}px`;
    });
}
/** 📨 het uitnodig-venster: kies een vriend (online vrienden hebben een groen bolletje) */
function openUitnodigKeuze() {
    geluid('raak');
    let vak = document.getElementById('uitnodigKeuze');
    if (!vak) { vak = document.createElement('div'); vak.id = 'uitnodigKeuze'; document.body.appendChild(vak); vak.addEventListener('click', e => e.stopPropagation()); }
    const heeftProfiel = typeof vr !== 'undefined' && vr.profiel;
    const lijst = heeftProfiel ? vr.lijst : [];
    vak.innerHTML = `<h3>👥 INVITE A FRIEND</h3>` + (!heeftProfiel
        ? `<p>First make your robot profile in 🌐 ONLINE → FRIENDS.</p><button class="uitKnop" data-ga="online">🌐 GO TO FRIENDS</button>`
        : `<p>Your friend code: <b style="color:#fde047;letter-spacing:2px">${mooi(mijnVriendcode())}</b></p>` +
          (lijst.length ? lijst.map(f => `<div class="vriendRij"><span class="stip ${isOnline(f.c) ? 'aan' : ''}"></span><span>${(typeof mmProfiel === 'function' ? mmProfiel(icoonVan(f.i)) : icoonVan(f.i))}</span><span class="naam">${bijnaam(f.n)}</span>
              ${isOnline(f.c) ? (f.i < ICOON_START ? '<small style="color:#fde047">🏰 in Kingdom Defense</small>' : `<button class="uitKnop" data-nodig="${f.c}">📨 INVITE</button>`) : '<small style="color:#64748b">offline</small>'}</div>`).join('')
            : '<p style="color:#94a3b8">No friends yet. Add a friend code in 🌐 ONLINE → FRIENDS.</p><button class="uitKnop" data-ga="online">➕ ADD FRIENDS</button>')) +
        `<div id="uitnodigMelding"></div><button class="uitKnop sluit" data-ga="sluit">✖ CLOSE</button>`;
    vak.classList.remove('verborgen');
    vak.querySelectorAll('[data-ga]').forEach(b => b.addEventListener('click', () => {
        vak.classList.add('verborgen');
        if (b.dataset.ga === 'online') { const oud = document.querySelector('.menuTegels [data-tab="online"]'); if (oud) oud.click(); else toonTab('online'); tekenLobbyNav(); }
    }));
    vak.querySelectorAll('[data-nodig]').forEach(b => b.addEventListener('click', async () => {
        const melding = document.getElementById('uitnodigMelding');
        melding.textContent = '📨 ...'; b.disabled = true;
        await nodigUit(b.dataset.nodig);   // (uit vrienden.js: maakt een kamer en stuurt je vriend een popup)
        const m = document.getElementById('vriendMelding');
        melding.textContent = m ? (window.mmTekst ? mmTekst(m) : m.textContent) : '';
        if (typeof kamerCode !== 'undefined' && kamerCode && m && (window.mmTekst ? mmTekst(m) : m.textContent).startsWith('📨')) {   // gelukt? dan ga je naar je kamer om op je vriend te wachten
            melding.textContent += ' Taking you to your room...';
            setTimeout(() => { vak.classList.add('verborgen'); const oud = document.querySelector('.menuTegels [data-tab="online"]'); if (oud) oud.click(); else toonTab('online'); tekenLobbyNav(); }, 1500);
        } else b.disabled = false;
    }));
}
setInterval(() => { if (document.body.classList.contains('lobby')) updateLobbyVrienden(); }, 2000);

let lobbyWasAan = false, lobbyTijd = 0;
/** elke frame (vlak voor het tekenen): in de lobby zetten we de camera voor het podium */
function lobbyFrame(dt) {
    const aan = vroegeToegang() && !gestart && !(typeof kijker !== 'undefined' && kijker) && !(typeof arcadeBezig !== 'undefined' && arcadeBezig) && !scherm.classList.contains('verborgen');
    document.body.classList.toggle('lobby', aan);
    if (aan !== lobbyWasAan) {   // net de lobby in of uit
        lobbyWasAan = aan;
        podium.visible = aan;
        vijanden.forEach(v => { v.visible = !aan; });   // de robots van het startscherm even weg (ze staan klaar voor als je speelt)
        levensBalken.forEach(b => { b.visible = !aan; });
        if (!aan) { lobbyVrienden.forEach(v => { v.model.visible = false; }); Object.values(typeof vormModellen !== 'undefined' ? vormModellen : {}).forEach(m => { m.visible = false; }); spelerRobot.visible = false; }
        else { lobbyVrienden.forEach(v => { v.model.visible = true; }); tekenLobbyBalk(); }
    }
    if (!aan) { zetPlusjes(false); return; }
    lobbyTijd += dt || 1 / 60;
    // jouw robot (met je vorm-skin, of de gewone robot met je kleuren en onderdelen)
    const vorm = opslag.gekozen.vorm || 'standaard';
    let model = spelerRobot;
    if (vorm !== 'standaard' && typeof vormVan === 'function') { model = vormVan(vorm); spelerRobot.visible = false; }
    Object.entries(typeof vormModellen !== 'undefined' ? vormModellen : {}).forEach(([k, m]) => { m.visible = k === vorm && vorm !== 'standaard'; });
    model.visible = true;
    model.position.set(LOBBY_PODIUM.x, 0.18, LOBBY_PODIUM.z);
    model.rotation.y = Math.PI + Math.sin(lobbyTijd * 0.6) * 0.45;   // naar de camera, een beetje heen en weer draaiend
    if (model === spelerRobot) spelerRobot.scale.set(1, 1, 1);
    if (typeof loopAnimatie === 'function') loopAnimatie(model, false, 0);
    lobbyVrienden.forEach((v, i) => { v.model.rotation.y = Math.PI + Math.sin(lobbyTijd * 0.8 + i) * 0.3; v.model.position.y = 0.12 + Math.abs(Math.sin(lobbyTijd * 2 + i)) * 0.05; });
    // de camera: schuin voor het podium, zodat je robot links van het midden staat (rechts zijn de modi en PLAY)
    camera.position.set(LOBBY_PODIUM.x + 0.4, 1.55, LOBBY_PODIUM.z + 4.6);
    camera.lookAt(LOBBY_PODIUM.x + 1.25, 1.05, LOBBY_PODIUM.z);
    camera.updateMatrixWorld();
    zetPlusjes(!document.getElementById('tab-menu').classList.contains('verborgen'));   // ➕ alleen op het lobby-scherm zelf (niet in de shop enzo)
}

// ---------------------------------------------------------------------
// 🎨 hoe de lobby eruitziet
// ---------------------------------------------------------------------
const lobbyStijl = document.createElement('style');
lobbyStijl.textContent = `
    #lobbyBalk, #lobbyLinks, #lobbyPlay, #lobbyNaam { display: none; }
    body.lobby #lobbyBalk, body.lobby #lobbyLinks, body.lobby #lobbyPlay, body.lobby #lobbyNaam { display: flex; }
    body.lobby #scherm { background: linear-gradient(270deg, rgba(2, 6, 23, 0.88) 0%, rgba(2, 6, 23, 0.35) 30%, rgba(2, 6, 23, 0) 55%, rgba(2, 6, 23, 0.25) 100%); justify-content: center; padding-top: 70px; box-sizing: border-box; }
    body.lobby #scherm > h1, body.lobby #scherm > .sub, body.lobby #besteScore, body.lobby #levelBalk, body.lobby #rangBalk { display: none; }
    body.lobby #tab-menu > .menuLinks, body.lobby #tab-menu > .menuTegels { display: none; }
    #lobbyBalk { position: fixed; top: 0; left: 0; right: 0; height: 58px; align-items: center; gap: 14px; padding: 0 16px; z-index: 5;
        background: linear-gradient(180deg, rgba(2, 6, 23, 0.95), rgba(2, 6, 23, 0.6)); border-bottom: 1px solid rgba(34, 211, 238, 0.35); }
    .lobbyLogo { font-family: 'Orbitron'; font-weight: 900; font-size: 18px; letter-spacing: 3px; color: #22d3ee; cursor: pointer; white-space: nowrap; }
    .lobbyLogo span { color: #f472b6; }
    .lobbyNav { display: flex; gap: 2px; flex: 1; justify-content: flex-start; overflow-x: auto; min-width: 0; scrollbar-width: none; }
    .lobbyNav button { font-family: 'Orbitron'; font-weight: 700; font-size: 11px; letter-spacing: 2px; color: #cbd5e1; background: none; border: none; border-bottom: 3px solid transparent;
        padding: 18px 10px 14px; cursor: pointer; white-space: nowrap; display: flex; gap: 6px; align-items: center; }
    .lobbyNav.krap button { letter-spacing: 0.5px; padding: 18px 6px 14px; gap: 4px; font-size: 10px; }
    .lobbyNav.halfIcoon button:not([data-lobbynav="lobby"]):not([data-lobbynav="seizoen"]):not([data-lobbynav="shop"]):not([data-lobbynav="pas"]):not([data-lobbynav="locker"]):not([data-lobbynav="online"]) { font-size: 0; padding: 16px 6px 12px; }
    .lobbyNav.halfIcoon button span { font-size: 17px; }   /* (de belangrijkste knoppen houden hun naam) */
    .lobbyNav.dicht { gap: 0 !important; } .lobbyNav.dicht button:not(.hoofd) { padding: 16px 3px 12px !important; font-size: 0 !important; } .lobbyNav.dicht button:not(.hoofd) span { font-size: 15px !important; }
    .lobbyNav.dicht button.hoofd { padding: 18px 4px 14px !important; gap: 3px !important; letter-spacing: 0 !important; }
    body.navGeenLogo .lobbyLogo { display: none !important; }
    body.navDicht .lobbyLogo { font-size: 12px !important; letter-spacing: 1px !important; } body.navDicht #lobbyGeld .geld { font-size: 10px !important; padding: 4px 6px !important; }   /* krap: ook logo + bolts iets kleiner */
    .lobbyNav button.hoofd { font-size: 10px !important; } .lobbyNav.krap button.hoofd { letter-spacing: 0.5px; }   /* ⭐ (ook op kleine schermen: de naam blijft) */
    .lobbyNav button:hover { color: #fff; } .lobbyNav button.aan { color: #fde047; border-bottom-color: #fde047; }
    #lobbyGeld { display: flex; gap: 8px; } #lobbyGeld .geld { font-family: 'Orbitron'; font-weight: 700; font-size: 13px; padding: 6px 10px; border-radius: 10px; background: rgba(15, 23, 42, 0.85); border: 1px solid #334155; color: #e2e8f0; white-space: nowrap; }
    #lobbyGeld .tokens { color: #fbbf24; border-color: #a16207; } #lobbyGeld .lvl { color: #fde047; }
    #lobbyLinks { position: fixed; right: 18px; top: 70px; bottom: 18px; width: 300px; flex-direction: column; gap: 4px; z-index: 4; overflow-y: auto; text-align: left; }
    .lobbyKop { font-family: 'Orbitron'; font-size: 12px; letter-spacing: 4px; color: #94a3b8; margin-bottom: 2px; }
    .lobbyModus { display: flex; width: 100%; align-items: center; gap: 10px; padding: 5px 12px; border-radius: 12px; cursor: pointer; text-align: left; color: #e2e8f0;
        background: rgba(15, 23, 42, 0.75); border: 2px solid #1e293b; transition: transform 0.1s, border-color 0.1s; }
    .lobbyModus:hover { transform: translateX(-4px); border-color: #475569; }
    .lobbyModus.aan { border-color: #fde047; background: linear-gradient(90deg, rgba(253, 224, 71, 0.2), rgba(15, 23, 42, 0.8)); }
    .lobbyModus .ic { font-size: 18px; width: 26px; text-align: center; } .lobbyModus b { display: block; font-family: 'Orbitron'; font-size: 12px; letter-spacing: 2px; }
    .lobbyModus small { color: #94a3b8; font-size: 11px; } .lobbyModus .pijl { margin-left: auto; color: #64748b; font-size: 22px; }
    #lobbyLinks #keuzes, #lobbyLinks #dailyInfo { margin-top: 4px; } #lobbyLinks .rijLabel { margin: 4px 0 2px; } #lobbyLinks .moeiKnop { padding: 5px 10px; } #lobbyLinks .moeiRij { flex-wrap: wrap; justify-content: flex-start; }
    #lobbyPlay { position: fixed; left: 26px; bottom: 26px; flex-direction: column; align-items: flex-start; gap: 6px; z-index: 4; }
    #lobbyGekozen { font-family: 'Orbitron'; font-size: 13px; letter-spacing: 3px; color: #cbd5e1; background: rgba(2, 6, 23, 0.7); padding: 5px 12px; border-radius: 8px; }
    #lobbyPlayKnop { font-family: 'Orbitron'; font-weight: 900; font-size: 34px; letter-spacing: 6px; padding: 16px 56px; border-radius: 16px; border: none; cursor: pointer; color: #0f172a;
        background: linear-gradient(135deg, #fde047, #f59e0b); box-shadow: 0 0 30px rgba(253, 224, 71, 0.55), inset 0 -5px 0 rgba(0, 0, 0, 0.2); transition: transform 0.1s; }
    #lobbyPlayKnop:hover { transform: scale(1.05); }
    #lobbyNaam { position: fixed; left: 42%; bottom: 30px; transform: translateX(-50%); flex-direction: column; align-items: center; gap: 2px; z-index: 3; pointer-events: none;
        font-family: 'Orbitron'; letter-spacing: 2px; text-shadow: 0 2px 6px #000; }
    #lobbyNaam b { font-size: 16px; color: #fff; } #lobbyNaam > span { font-size: 12px; color: #cbd5e1; }
    .lobbyPlus { position: fixed; z-index: 3; width: 52px; height: 52px; margin: -26px 0 0 -26px; border-radius: 50%; cursor: pointer; display: none;
        font-family: 'Orbitron'; font-weight: 900; font-size: 32px; line-height: 1; color: #e9d5ff; background: rgba(88, 28, 135, 0.45); border: 2px dashed #a855f7;
        box-shadow: 0 0 18px rgba(168, 85, 247, 0.5); animation: plusPuls 1.6s ease-in-out infinite; }
    .lobbyPlus:hover { background: rgba(147, 51, 234, 0.8); color: #fff; }
    @keyframes plusPuls { 50% { transform: scale(1.12); } }
    #uitnodigKeuze { position: fixed; z-index: 60; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(420px, calc(100vw - 32px)); max-height: 80vh; overflow-y: auto;
        background: rgba(2, 6, 23, 0.96); border: 2px solid #a855f7; border-radius: 16px; padding: 16px; font-family: 'Rajdhani', sans-serif; color: #f1f5f9; text-align: center; box-sizing: border-box; }
    #uitnodigKeuze.verborgen { display: none; } #uitnodigKeuze h3 { margin: 0 0 6px; font-family: 'Orbitron'; letter-spacing: 3px; color: #c084fc; }
    #uitnodigKeuze p { margin: 6px 0; } #uitnodigMelding { color: #fde047; min-height: 20px; margin: 6px 0; }
    .uitKnop { font-family: 'Orbitron'; font-size: 11px; background: #1e293b; color: #f1f5f9; border: 1px solid #475569; border-radius: 8px; padding: 6px 10px; cursor: pointer; }
    .uitKnop:hover { border-color: #a855f7; } .uitKnop.sluit { margin-top: 6px; }
    @media (max-width: 900px), (max-height: 560px) {
        .lobbyPlus { width: 40px; height: 40px; margin: -20px 0 0 -20px; font-size: 24px; }
        .lobbyNav button { font-size: 0; padding: 14px 8px; } .lobbyNav button span { font-size: 18px; }
        #lobbyLinks { width: 220px; top: 66px; bottom: 12px; } .lobbyModus small { display: none; } .lobbyModus { padding: 6px 10px; }
        #lobbyPlayKnop { font-size: 24px; padding: 12px 34px; } .lobbyLogo { font-size: 13px; } #lobbyGeld .geld { font-size: 11px; padding: 4px 7px; }
        #lobbyNaam { left: 43%; bottom: 6px; } #lobbyNaam b { font-size: 13px; } #lobbyNaam > span { font-size: 10px; }
        #lobbyPlay { left: 16px; bottom: 14px; } #lobbyGekozen { font-size: 11px; padding: 4px 10px; } }`;
document.head.appendChild(lobbyStijl);

// ---------------------------------------------------------------------
// 👥 FRIENDS-scherm: hetzelfde scherm als ONLINE, maar zonder "create room / join" en de kamer
// ---------------------------------------------------------------------
let vriendenModus = false;
{
    const oud = toonTab;
    toonTab = function (naam) {
        const tab = document.getElementById('tab-online'), titel = tab && tab.querySelector('h2');
        if (tab) {
            const alleen = naam === 'online' && vriendenModus;
            tab.classList.toggle('alleenVrienden', alleen);
            if (titel) titel.textContent = alleen ? '👥 FRIENDS' : 'ONLINE VERSUS';
        }
        return oud.apply(this, arguments);
    };
    const st = document.createElement('style');
    st.textContent = '#tab-online.alleenVrienden #onlineKeuze, #tab-online.alleenVrienden #lobby { display: none !important; } #tab-online.alleenVrienden #vriendenPaneel { margin-top: 0; }';
    document.head.appendChild(st);
}
