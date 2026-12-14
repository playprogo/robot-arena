'use strict';
// =====================================================================
// 🌐 ONLINE VERSUS: 2-4 spelers in dezelfde arena, robots tegen robots!
//
// Hoe werkt het? Alle spelers praten via Firebase (dezelfde database als Kingdom Defense):
//   ra/CODE/meta            = { host, state ('lobby' / 'play' / 'end'), winner }
//   ra/CODE/players/ID      = waar jij bent, je leven en je kills (10 keer per seconde)
//   ra/CODE/events/...      = dingen die gebeuren: een schot, een raak, een ontploffing...
// Iedereen bepaalt zelf of HIJ geraakt wordt, en telt zelf zijn eigen kills.
// Geen namen, geen chat: alleen P1, P2, P3 en P4.
// =====================================================================
// de Firebase-instellingen (niet geheim: de beveiligingsregels in Firebase beschermen alles)
const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyASQ-Xcd-Rvr9t3hx65AHGedX5l3tHf-OM',
    authDomain: 'kingdom-devense.firebaseapp.com',
    databaseURL: 'https://kingdom-devense-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'kingdom-devense',
    storageBucket: 'kingdom-devense.firebasestorage.app',
    messagingSenderId: '1015479466658',
    appId: '1:1015479466658:web:458271fb753c5b1d4375fb'
};
const VERSUS_KILLS = 10;          // wie eerst zoveel kills heeft, wint
// 🎮 SPELMODI (de host kiest)
const VERSUS_MODI = [
    { id: 'ffa',  naam: '⚔ FREE FOR ALL', uitleg: 'Everybody against everybody. First to 10 kills wins!' },
    { id: 'team', naam: '👥 2 VS 2',       uitleg: 'Team BLUE (P1 + P3) against team RED (P2 + P4). Your team needs 10 kills. You can\'t hurt your teammate!' },
    { id: 'coop', naam: '🤝 CO-OP', uitleg: 'Fight the robot waves TOGETHER! Beat all 10 waves as a team. Down? You come back after 5 seconds.' },
    { id: 'brduo', naam: '🪂 BR DUO', uitleg: 'Battle Royale WITH your friends! Your team against the bots on the big BR map. Down? A teammate can revive you (stand next to them for 3 seconds). Last team standing wins!' },
    { id: 'koth', naam: '👑 KING OF THE HILL', uitleg: 'Stand in the golden circle in the middle. Alone in the circle = 1 point per second. First to 60 wins!' }
];
const KOTH_DOEL = 60;             // King of the Hill: zoveel seconden op de heuvel = winnen
const HEUVEL_STRAAL = 4;          // hoe groot de gouden cirkel is
const TEAM_KLEUR = { 1: '#3b82f6', 2: '#ef4444' };
let versusModus = 'ffa', heuvelTijd = 0, heuvel = null;
const teamVan = n => (n % 2 === 1 ? 1 : 2);   // P1 en P3 = team 1 (blauw), P2 en P4 = team 2 (rood)
function tekenModusKeuze() {
    const rij = document.getElementById('modusKeuze');
    rij.innerHTML = VERSUS_MODI.map(m => `<button class="moeiKnop ${versusModus === m.id ? 'aan' : ''}" data-vmodus="${m.id}" ${isHost ? '' : 'disabled'}>${m.naam}</button>`).join('');
    document.getElementById('modusUitleg').textContent = VERSUS_MODI.find(m => m.id === versusModus).uitleg + (isHost ? '' : ' (the host picks the mode)');
    rij.querySelectorAll('[data-vmodus]').forEach(k => k.addEventListener('click', e => {
        e.stopPropagation();
        if (!isHost) return;
        versusModus = k.dataset.vmodus;
        stuur('modus', { a: VERSUS_MODI.findIndex(m => m.id === versusModus), v: typeof partyVariant !== 'undefined' ? partyVariant : '' });   // (v = de party-variant zit in HETZELFDE bericht, anders kan hij wegvallen)   // de anderen horen welke modus het wordt
        tekenModusKeuze();
    }));
}
const VERSUS_RESPAWN = 3;         // seconden voordat je terugkomt
const VERSUS_SCHADE = { laser: 10, raket: 35, granaat: 40, schok: 25, mega: 40 };   // schade tegen spelers
const SPELER_KLEUREN = { 1: '#3b82f6', 2: '#ef4444', 3: '#eab308', 4: '#22c55e' };
const SPAWNPLEKKEN = [[-11, 11], [11, -11], [11, 11], [-11, -11]];
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

// 🧪 ALT-ACCOUNT: met ?alt=1 achter het adres krijg je in dit tabblad een eigen vriendcode, profiel en online-ID (om met jezelf in een party te kunnen)
const ALT_ACCOUNT = (new URLSearchParams(location.search).get('alt') || '').replace(/[^1-9]/g, '').slice(0, 1);
const altSleutel = k => ALT_ACCOUNT ? `${k}_alt${ALT_ACCOUNT}` : k;
let fb = null, db = null, mijnId = '', kamerCode = '', kamerRef = null, isHost = false, mijnNummer = 0;
const spelers = {};   // de andere spelers: id -> { n, model, hitbox, doel, hp, k, d }
let mijnKills = 0, mijnDoden = 0, laatsteAanvaller = '', bevrorenTot = 0, verstuurTimer = 0, aanmeldTijd = 0;

// ---------------------------------------------------------------------
// 🔌 verbinden met Firebase (anoniem: je krijgt een willekeurig ID, zonder naam)
// ---------------------------------------------------------------------
async function verbind() {
    if (db) return;
    const basis = 'https://www.gstatic.com/firebasejs/10.12.2/';
    for (const bestand of ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js']) {
        if (window.firebase && (bestand === 'firebase-app-compat.js' || (bestand.includes('auth') && window.firebase.auth) || (bestand.includes('database') && window.firebase.database))) continue;   // (al geladen, bijv. door mmonline.js)
        await new Promise((ok, fout) => {
            const s = document.createElement('script');
            s.src = basis + bestand; s.onload = ok; s.onerror = () => fout(new Error('Could not load Firebase'));
            document.head.appendChild(s);
        });
    }
    fb = window.firebase;
    if (!fb.apps.some(a => a.name === '[DEFAULT]')) fb.initializeApp(FIREBASE_CONFIG);
    // 🧪 een alt-account gebruikt een tweede "app": die onthoudt een eigen login, dus je krijgt een ander ID
    const app = ALT_ACCOUNT ? (fb.apps.find(a => a.name === 'alt' + ALT_ACCOUNT) || fb.initializeApp(FIREBASE_CONFIG, 'alt' + ALT_ACCOUNT)) : fb.app();
    if (!app.auth().currentUser) await app.auth().signInAnonymously();
    mijnId = app.auth().currentUser.uid;
    db = app.database();
}

function lobbyStatus(tekst) { document.getElementById('lobbyStatus').textContent = tekst; }

// ---------------------------------------------------------------------
// 🏠 kamer maken / meedoen
// ---------------------------------------------------------------------
async function maakKamer() {
    try {
        lobbyStatus('Connecting...');
        await verbind();
        let code = '';
        for (let poging = 0; poging < 10; poging++) {
            code = Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('');
            if (!(await db.ref(`ra/${code}/meta`).once('value')).exists()) break;
        }
        kamerCode = code; isHost = true;
        kamerRef = db.ref(`ra/${code}`);
        await kamerRef.child('meta').set({ host: mijnId, state: 'lobby', winner: 0, created: fb.database.ServerValue.TIMESTAMP });
        kamerRef.onDisconnect().remove();   // gaat de host weg? dan verdwijnt de hele kamer
        await meldAan(1);
    } catch (e) { lobbyStatus(`❌ ${e.message || 'Could not create a room'} (are the Firebase rules added?)`); }
}

async function doeMee() {
    const code = document.getElementById('codeInvoer').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (code.length !== 4) { lobbyStatus('A room code has 4 letters'); return; }
    try {
        lobbyStatus('Joining...');
        await verbind();
        const meta = (await db.ref(`ra/${code}/meta`).once('value')).val();
        if (!meta) { lobbyStatus('❓ That room does not exist'); return; }
        if (meta.state !== 'lobby') { lobbyStatus('⏳ That game already started'); return; }
        const bezet = Object.values((await db.ref(`ra/${code}/players`).once('value')).val() || {}).map(p => p.n);
        const vrij = [1, 2, 3, 4].find(n => !bezet.includes(n));
        if (!vrij) { lobbyStatus('🚫 That room is full (max 4)'); return; }
        kamerCode = code; isHost = false;
        kamerRef = db.ref(`ra/${code}`);
        await meldAan(vrij);
    } catch (e) { lobbyStatus(`❌ ${e.message || 'Could not join'}`); }
}

async function meldAan(nummer) {
    mijnNummer = nummer;
    aanmeldTijd = Date.now();
    const ik = kamerRef.child(`players/${mijnId}`);
    ik.onDisconnect().remove();
    await ik.set(mijnStaat());
    toonLobby();
    // luisteren naar de andere spelers, de kamer-status en de gebeurtenissen
    kamerRef.child('players').on('value', snap => spelersBijwerken(snap.val() || {}));
    kamerRef.child('meta').on('value', snap => metaBijwerken(snap.val()));
    kamerRef.child('robots').on('value', snap => coopRobots(snap.val()), () => {});   // 🤝 co-op: de robots van de host
    kamerRef.child('events').orderByChild('t').startAt(aanmeldTijd - 2000).on('child_added', snap => gebeurtenis(snap.val()));
}

function mijnStaat() {
    const r = n => Math.round(n * 100) / 100;
    return { n: mijnNummer, x: r(camera.position.x), y: r(camera.position.y), z: r(camera.position.z), r: r(draaiing),
             hp: Math.max(0, Math.round(leven)), k: mijnKills, d: mijnDoden, t: fb.database.ServerValue.TIMESTAMP };
}

function stuur(type, data = {}) {
    if (!kamerRef) return;
    kamerRef.child('events').push({ from: mijnId, type, t: fb.database.ServerValue.TIMESTAMP, ...data }).catch(() => {});
}

// ---------------------------------------------------------------------
// 🧑‍🤝‍🧑 lobby
// ---------------------------------------------------------------------
function toonLobby() {
    tekenModusKeuze();
    document.getElementById('onlineKeuze').classList.add('verborgen');
    document.getElementById('lobby').classList.remove('verborgen');
    document.getElementById('kamerCode').textContent = kamerCode;
    lobbyStatus(isHost ? 'Give this code to your friends. Press START when everybody is in!' : 'Waiting for the host to start...');
    document.getElementById('lobbyStart').classList.toggle('verborgen', !isHost);
}

let laatsteSpelers = {};
function spelersBijwerken(lijst) {
    laatsteSpelers = lijst;
    const plekken = [1, 2, 3, 4].map(n => {
        const p = Object.entries(lijst).find(([, s]) => s.n === n);
        const ikBen = p && p[0] === mijnId;
        return `<div class="lobbyPlek" style="border-color:${SPELER_KLEUREN[n]}"><span style="color:${SPELER_KLEUREN[n]}">P${n}</span>${p ? (ikBen ? ' YOU' : ' READY') : ' ...'}</div>`;
    }).join('');
    document.getElementById('lobbySpelers').innerHTML = plekken;
    document.getElementById('lobbyStart').disabled = Object.keys(lijst).length < 2;
    if (versus || coop) {
        Object.entries(lijst).forEach(([id, s]) => { if (id !== mijnId) spelerBijwerken(id, s); });
        Object.keys(spelers).forEach(id => { if (!lijst[id]) spelerWeg(id); });
        if (versus) scorebord();
    }
}

function metaBijwerken(meta) {
    if (!meta) {   // de kamer is weg (de host is weggegaan)
        if (kamerCode) { lobbyStatus('The host left the room.'); if (versus) eindScherm(0, 'The host left the game'); if (coop && !dood && !gewonnen) { toonBanner('THE HOST LEFT', 'THE CO-OP GAME IS OVER'); coop = null; setTimeout(gameOver, 1500); } }
        return;
    }
    if (meta.state === 'play' && !versus) {
        // klaar voor de strijd: één klik nodig om de muis vast te zetten
        lobbyStatus('⚔ The battle is starting!');
        document.getElementById('lobbyStart').classList.add('verborgen');
        document.getElementById('lobbyVecht').classList.remove('verborgen');
    }
    if (meta.state === 'end' && versus && !versus.klaar) eindScherm(meta.winner);
    if (meta.state === 'end' && coop && !gewonnen) winnen();   // 🤝 de host heeft wave 10 gehaald: iedereen wint
}

function hostStart() {
    if (!isHost || Object.keys(laatsteSpelers).length < 2) return;
    stuur('modus', { a: VERSUS_MODI.findIndex(m => m.id === versusModus), v: typeof partyVariant !== 'undefined' ? partyVariant : '' });   // (v = de party-variant zit in HETZELFDE bericht, anders kan hij wegvallen)   // nog één keer, voor wie later binnenkwam
    setTimeout(() => kamerRef.child('meta/state').set('play'), 400);
}

// ---------------------------------------------------------------------
// ⚔️ het versus-spel begint
// ---------------------------------------------------------------------
function startVersus() {
    if (versusModus === 'coop') { startCoop(); return; }
    if (versusModus === 'brduo' && typeof startBrDuo === 'function') { startBrDuo(); return; }   // 🪂 battle royale met vrienden (br.js)
    versus = { klaar: false };
    // geen robots, geen waves, geen Bob: alleen jullie!
    vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
    levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
    spawnRij = []; golfPauze = 0; golfTotaal = 0;
    bob.visible = false;
    document.getElementById('info').classList.add('verborgen');
    const [x, z] = SPAWNPLEKKEN[(mijnNummer - 1) % 4];
    camera.position.set(x, 1.6, z);
    draaiing = Math.atan2(x, z);   // kijk naar het midden
    Object.entries(laatsteSpelers).forEach(([id, s]) => { if (id !== mijnId) spelerBijwerken(id, s); });
    if (versusModus === 'koth') { maakHeuvel(); toonBanner('👑 KING OF THE HILL', `STAND IN THE GOLDEN CIRCLE • FIRST TO ${KOTH_DOEL}`); }
    else if (versusModus === 'team') toonBanner(`👥 TEAM ${teamVan(mijnNummer) === 1 ? 'BLUE' : 'RED'}`, `YOUR TEAMMATE IS P${mijnNummer <= 2 ? mijnNummer + 2 : mijnNummer - 2} • ${VERSUS_KILLS} TEAM KILLS WINS`);
    else toonBanner('⚔ VERSUS ⚔', `FIRST TO ${VERSUS_KILLS} KILLS WINS`);
    scorebord();
    startSpelen();
}

// een andere speler: een robot in zijn kleur, met een onzichtbaar "raak-blok" om op te schieten
function maakSpelerModel(n) {
    const kleur = SPELER_KLEUREN[n];
    const model = new THREE.Group();
    const kleurMat = new THREE.MeshStandardMaterial({ color: kleur, metalness: 0.5, roughness: 0.35 });
    const deel = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; model.add(m); return m; };
    deel(new THREE.BoxGeometry(0.3, 0.7, 0.3), armDonker, -0.22, 0.35, 0);
    deel(new THREE.BoxGeometry(0.3, 0.7, 0.3), armDonker, 0.22, 0.35, 0);
    deel(new THREE.BoxGeometry(1.0, 0.85, 0.6), armMetaal, 0, 1.1, 0);
    deel(new THREE.BoxGeometry(0.6, 0.4, 0.06), kleurMat, 0, 1.15, -0.32);
    deel(new THREE.BoxGeometry(0.6, 0.45, 0.55), armMetaal, 0, 1.8, 0);
    deel(new THREE.BoxGeometry(0.5, 0.1, 0.05), neon(kleur), 0, 1.84, -0.29);
    [-1, 1].forEach(k => {
        deel(new THREE.SphereGeometry(0.22, 12, 12), kleurMat, k * 0.62, 1.42, 0);
        const kanon = deel(new THREE.CylinderGeometry(0.09, 0.11, 0.7, 12), armDonker, k * 0.66, 1.2, -0.3);
        kanon.rotation.x = Math.PI / 2;
    });
    // naamplaatje "P2" boven het hoofd
    const doek = document.createElement('canvas'); doek.width = 128; doek.height = 64;
    const c = doek.getContext('2d');
    c.font = 'bold 44px Orbitron, sans-serif'; c.textAlign = 'center'; c.fillStyle = kleur; c.fillText(`P${n}`, 64, 48);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true }));
    label.scale.set(1, 0.5, 1); label.position.y = 2.5;
    if (versusModus === 'team') {   // 👥 een gekleurde ring onder de robot: blauw of rood team
        const teamRing = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 32), new THREE.MeshBasicMaterial({ color: TEAM_KLEUR[teamVan(n)], side: THREE.DoubleSide }));
        teamRing.rotation.x = -Math.PI / 2; teamRing.position.y = 0.05;
        model.add(teamRing);
    }
    model.add(label);
    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
    hitbox.position.y = 1.1;
    model.add(hitbox);
    scene.add(model);
    return { model, hitbox, kleurMat };
}

function spelerBijwerken(id, s) {
    let sp = spelers[id];
    if (!sp) {
        sp = spelers[id] = { n: s.n, ...maakSpelerModel(s.n), doel: new THREE.Vector3(s.x, s.y, s.z), r: s.r };
        sp.hitbox.userData.speler = id;
        sp.model.position.set(s.x, s.y - 1.6, s.z);
    }
    sp.doel.set(s.x, s.y - 1.6, s.z);
    sp.r = s.r; sp.hp = s.hp; sp.k = s.k || 0; sp.d = s.d || 0;
    sp.model.visible = s.hp > 0;
    if (coop && coop.br) { sp.model.visible = true; sp.model.rotation.z = s.hp > 0 ? 0 : Math.PI / 2; }   // 🪂 een neergegaan teammaatje ligt op de grond (je kunt hem reviven)
}

function spelerWeg(id) {
    if (spelers[id]) { scene.remove(spelers[id].model); delete spelers[id]; }
}

/** De onzichtbare raak-blokken van de andere spelers (daar schiet je op). */
function versusHitboxen() {
    return Object.values(spelers).filter(sp => sp.model.visible).map(sp => sp.hitbox);
}
function spelerVanObject(obj) {
    while (obj && !obj.userData.speler) obj = obj.parent;
    return obj ? obj.userData.speler : '';
}

// ---------------------------------------------------------------------
// 🔫 aanvallen tegen spelers (deze functies worden vanuit het spel aangeroepen)
// ---------------------------------------------------------------------
function versusSchot(van, naar, kleur, geraaktObject, schade = VERSUS_SCHADE.laser) {
    const wie = geraaktObject ? spelerVanObject(geraaktObject) : '';
    stuur('schot', { x: van.x, y: van.y, z: van.z, a: naar.x, b: naar.y, c: naar.z, to: wie, dmg: wie ? schade : 0 });
    if (wie) toonHit(false);
}
function versusBoem(plek, straal, schade) {
    stuur('boem', { x: plek.x, y: plek.y, z: plek.z, a: straal, dmg: schade });
}
function versusMegaLaser(van, naar) {
    straal.setFromCamera(new THREE.Vector2(0, 0), camera);
    const geraakt = new Set(straal.intersectObjects(versusHitboxen(), false).map(h => spelerVanObject(h.object)));
    stuur('mega', { x: van.x, y: van.y, z: van.z, a: naar.x, b: naar.y, c: naar.z });
    geraakt.forEach(id => stuur('raak', { to: id, dmg: VERSUS_SCHADE.mega }));
}
function versusIjs(vooruit) {
    Object.entries(spelers).forEach(([id, sp]) => {
        const naar = new THREE.Vector3(sp.model.position.x - camera.position.x, 0, sp.model.position.z - camera.position.z);
        if (naar.length() < 14 && vooruit.dot(naar.normalize()) > 0.7) stuur('ijs', { to: id });
    });
}
function versusBevroren() { return Date.now() < bevrorenTot; }

// ---------------------------------------------------------------------
// 📨 er gebeurt iets (een event van een andere speler)
// ---------------------------------------------------------------------
function gebeurtenis(e) {
    if (e && coop && e.from !== mijnId) { coopGebeurtenis(e); return; }
    if (e && e.type === 'modus' && e.from !== mijnId && laatsteSpelers[e.from] && VERSUS_MODI[e.a]) {   // 🎮 de host koos een modus
        versusModus = VERSUS_MODI[e.a].id;
        if (!versus) tekenModusKeuze();
        return;
    }
    if (!e || !versus || e.from === mijnId) return;
    const kleur = SPELER_KLEUREN[(laatsteSpelers[e.from] || {}).n] || '#fff';
    if (e.type === 'schot') {
        laserStraal(new THREE.Vector3(e.x, e.y, e.z), new THREE.Vector3(e.a, e.b, e.c), kleur, 0.03, 0.1);
        if (e.to === mijnId) raakMij(e.dmg, e.from);
    } else if (e.type === 'boem') {
        const plek = new THREE.Vector3(e.x, e.y, e.z);
        ontploffingsEffect(plek, Math.min(5, e.a), '#fb923c');
        vonken(plek, '#fde047', 14, 6);
        geluid('ontploffing');
        if (Math.hypot(camera.position.x - e.x, camera.position.z - e.z) < e.a) raakMij(e.dmg, e.from);
    } else if (e.type === 'mega') {
        laserStraal(new THREE.Vector3(e.x, e.y, e.z), new THREE.Vector3(e.a, e.b, e.c), '#ef4444', 0.16, 0.35);
    } else if (e.type === 'raak') {
        if (e.to === mijnId) raakMij(e.dmg, e.from);
    } else if (e.type === 'ijs') {
        if (e.to === mijnId && !dood) { bevrorenTot = Date.now() + 2000; toonPopup('❄️ FROZEN!', '#7dd3fc'); }
    } else if (e.type === 'emote') {   // 😎 een andere speler doet een emote
        const s = spelers[e.from], emoji = typeof EMOTES !== 'undefined' ? EMOTES[e.a] : null;
        if (s && emoji) emojiBoven(s.model, emoji, e.a);
    } else if (e.type === 'dood') {
        const doder = laatsteSpelers[e.to], slachtoffer = laatsteSpelers[e.from];
        if (doder && slachtoffer) killMelding(doder.n, slachtoffer.n);
        if (e.to === mijnId && versusModus === 'koth') {   // 👑 in King of the Hill tellen kills niet als punten
            if (typeof verdien === 'function') verdien(30, 30);
            toonPopup(`💥 YOU DESTROYED P${slachtoffer ? slachtoffer.n : '?'}!`, '#fde047');
        } else if (e.to === mijnId && versusModus === 'team' && slachtoffer && teamVan(slachtoffer.n) === teamVan(mijnNummer)) {
            // per ongeluk je teamgenoot? (kan eigenlijk niet) telt niet
        } else if (e.to === mijnId) {   // 🏆 ik heb hem verslagen!
            mijnKills++;
            scorebord();
            if (typeof verdien === 'function') verdien(30, 30);   // ⚙️ kill in versus
            toonPopup(`💥 YOU DESTROYED P${slachtoffer ? slachtoffer.n : '?'}!`, '#fde047');
            stuurMijnStaat();
            if (versusModus === 'team') { if (teamKills(teamVan(mijnNummer)) >= VERSUS_KILLS) kamerRef.child('meta').update({ state: 'end', winner: mijnNummer }); }
            else if (mijnKills >= VERSUS_KILLS) kamerRef.child('meta').update({ state: 'end', winner: mijnNummer });
        }
    }
}

function raakMij(schade, van) {
    if (dood || !schade) return;
    if (versusModus === 'team' && laatsteSpelers[van] && teamVan(laatsteSpelers[van].n) === teamVan(mijnNummer)) return;   // 👥 teamgenoot: geen schade
    laatsteAanvaller = van;
    auw(schade);
}

/** Ik ben kapot: melden, en na een paar seconden terugkomen. */
function versusDood() {
    dood = true;
    mijnDoden++;
    stuur('dood', { to: laatsteAanvaller || '' });
    stuurMijnStaat();
    const doder = laatsteSpelers[laatsteAanvaller];
    if (doder && spelers[laatsteAanvaller] && typeof startKillcam === 'function') startKillcam(spelers[laatsteAanvaller].model, `P${doder.n}`);   // ☠️
    toonBanner('DESTROYED', doder ? `BY P${doder.n} • RESPAWN IN ${VERSUS_RESPAWN}s` : `RESPAWN IN ${VERSUS_RESPAWN}s`, true);
    setTimeout(() => {
        if (!versus || versus.klaar) return;
        const [x, z] = SPAWNPLEKKEN[Math.floor(Math.random() * SPAWNPLEKKEN.length)];
        if (typeof stopKillcam === 'function') stopKillcam();
        camera.position.set(x, 1.6, z);
        leven = SPELER_LEVENS; toonLeven();
        document.getElementById('rood').style.opacity = 0;
        dood = false;
        schildTijd = 2;   // even veilig na het terugkomen
        stuurMijnStaat();
    }, VERSUS_RESPAWN * 1000);
}

function stuurMijnStaat() { if (kamerRef) kamerRef.child(`players/${mijnId}`).set(mijnStaat()).catch(() => {}); }

function killMelding(doderN, slachtofferN) {
    const feed = document.getElementById('killFeed');
    const regel = document.createElement('div');
    regel.innerHTML = `<span style="color:${SPELER_KLEUREN[doderN]}">P${doderN}</span> 💥 <span style="color:${SPELER_KLEUREN[slachtofferN]}">P${slachtofferN}</span>`;
    feed.prepend(regel);
    setTimeout(() => regel.remove(), 5000);
}

/** kills van een heel team bij elkaar (2v2) */
function teamKills(team) {
    let totaal = teamVan(mijnNummer) === team ? mijnKills : 0;
    Object.entries(laatsteSpelers).forEach(([id, s]) => { if (id !== mijnId && teamVan(s.n) === team) totaal += s.k || 0; });
    return totaal;
}
function scorebord() {
    const vak = document.getElementById('tijd');
    if (versusModus === 'team') {
        vak.innerHTML = `<div class="label">TEAM • FIRST TO ${VERSUS_KILLS}</div>` + [1, 2].map(t =>
            `<div class="scoreRij" style="color:${TEAM_KLEUR[t]}">${t === 1 ? 'BLUE' : 'RED'}${teamVan(mijnNummer) === t ? ' (YOU)' : ''}<b>${teamKills(t)}</b></div>`).join('');
        return;
    }
    const rijen = [{ n: mijnNummer, k: mijnKills, ik: true }, ...Object.values(spelers).map(sp => ({ n: sp.n, k: sp.k || 0 }))].sort((a, b) => b.k - a.k);
    vak.innerHTML = `<div class="label">${versusModus === 'koth' ? `👑 HILL • FIRST TO ${KOTH_DOEL}` : `FIRST TO ${VERSUS_KILLS}`}</div>` + rijen.map(r =>
        `<div class="scoreRij" style="color:${SPELER_KLEUREN[r.n]}">P${r.n}${r.ik ? ' (YOU)' : ''}<b>${r.k}</b></div>`).join('');
}

function eindScherm(winnaar, reden = '') {
    if (!versus) return;
    versus.klaar = true;
    dood = true;
    const ikWin = winnaar === mijnNummer || (versusModus === 'team' && winnaar && teamVan(winnaar) === teamVan(mijnNummer));
    if (ikWin && typeof verdien === 'function') verdien(200, 200);   // ⚙️ versus gewonnen
    if (ikWin && typeof prestatie === 'function') prestatie('versusWin');   // 🏆
    setTimeout(() => {
        scherm.innerHTML = `<h1 style="${ikWin ? '' : 'background: linear-gradient(90deg, #94a3b8, #e2e8f0); -webkit-background-clip: text; background-clip: text;'}">${ikWin ? (versusModus === 'team' ? 'YOUR TEAM WINS!' : 'YOU WIN!') : winnaar ? (versusModus === 'team' ? `TEAM ${teamVan(winnaar) === 1 ? 'BLUE' : 'RED'} WINS` : `P${winnaar} WINS`) : 'GAME OVER'}</h1>
            <div class="sub">${reden || (ikWin ? (versusModus === 'koth' ? 'You are the KING OF THE HILL! 👑' : versusModus === 'team' ? 'Great teamwork! 👥🏆' : `You were the first to ${VERSUS_KILLS} kills! 🏆`) : 'Good fight! Try again!')}</div>
            <div class="stats">
                <div class="stat paneel"><div class="label">KILLS</div><div class="getal">${mijnKills}</div></div>
                <div class="stat paneel"><div class="label">DEATHS</div><div class="getal">${mijnDoden}</div></div>
            </div>
            <button class="knop" onclick="location.reload()">↻ MENU</button>`;
        scherm.classList.remove('verborgen');
        stopSpelen();
        if (isHost) setTimeout(() => kamerRef && kamerRef.remove().catch(() => {}), 15000);   // de kamer opruimen
    }, 800);
}

// ---------------------------------------------------------------------
// 🔁 elke frame (wordt vanuit de game loop aangeroepen)
// ---------------------------------------------------------------------
/** 👑 de gouden heuvel in het midden */
function maakHeuvel() {
    heuvel = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(HEUVEL_STRAAL - 0.25, HEUVEL_STRAAL, 64), new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
    const vloer = new THREE.Mesh(new THREE.CircleGeometry(HEUVEL_STRAAL - 0.25, 64), new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.12, side: THREE.DoubleSide }));
    vloer.rotation.x = -Math.PI / 2; vloer.position.y = 0.03;
    const zuil = new THREE.Mesh(new THREE.CylinderGeometry(HEUVEL_STRAAL, HEUVEL_STRAAL, 10, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
    zuil.position.y = 5;
    heuvel.add(ring, vloer, zuil);
    heuvel.userData = { vloer };
    scene.add(heuvel);
}
/** staat iemand (levend) in de cirkel? */
const opHeuvel = (x, z) => Math.hypot(x, z) < HEUVEL_STRAAL;
function updateHeuvel(dt) {
    if (!heuvel || versus.klaar) return;
    const ikErop = !dood && opHeuvel(camera.position.x, camera.position.z);
    const anderErop = Object.entries(laatsteSpelers).some(([id, s]) => id !== mijnId && s.hp > 0 && opHeuvel(s.x, s.z));
    heuvel.userData.vloer.material.color.set(ikErop && !anderErop ? '#22c55e' : ikErop && anderErop ? '#ef4444' : '#facc15');   // groen = jij scoort, rood = gevecht om de heuvel
    if (ikErop && !anderErop) {
        heuvelTijd += dt;
        if (Math.floor(heuvelTijd) > mijnKills) {   // elke hele seconde een punt (we bewaren de punten in "k")
            mijnKills = Math.min(99, Math.floor(heuvelTijd));
            scorebord();
            stuurMijnStaat();
            if (mijnKills >= KOTH_DOEL) kamerRef.child('meta').update({ state: 'end', winner: mijnNummer });
        }
    }
}
/** 🕺 een andere speler die danst: zijn robot beweegt mee */
function danstSpeler(sp, dt) {
    const d = sp.model.userData.dans;
    if (!d) return;
    d.t += dt;
    if (d.t > (typeof DANS_DUUR !== 'undefined' ? DANS_DUUR : 2.6)) { sp.model.userData.dans = null; dansPose(sp.model, null, null); return; }
    sp.model.position.y += dansPose(sp.model, null, d);
}
function updateVersus(dt) {
    if (coop) { updateCoop(dt); return; }
    if (!versus) return;
    if (versusModus === 'koth') updateHeuvel(dt);
    // andere spelers soepel naar hun nieuwe plek laten bewegen
    Object.values(spelers).forEach(sp => {
        sp.model.position.lerp(sp.doel, Math.min(1, dt * 12));
        sp.model.rotation.y = sp.r;
        danstSpeler(sp, dt);   // 🕺
    });
    // 10 keer per seconde vertellen waar ik ben
    verstuurTimer -= dt;
    if (verstuurTimer <= 0 && kamerRef && !versus.klaar) { verstuurTimer = 0.1; stuurMijnStaat(); }
}

// =====================================================================
// 🤝 CO-OP: samen tegen de robots
//   - de HOST speelt het echte spel (waves, robots, hun aanvallen) en stuurt 10x per seconde
//     naar ra/CODE/robots waar alle robots zijn (alleen de host mag daar schrijven)
//   - de GASTEN laten die robots zien. Raken ze een robot? Dan sturen ze een "rraak"-bericht
//     naar de host, en de host doet de schade.
// =====================================================================
const soortLijst = () => Object.keys(ROBOT_SOORTEN);   // (live: ook robotsoorten die LATER worden toegevoegd, zoals de BR-bot)   // robotsoort <-> nummer (zo is het bericht kleiner)
let coopTimer = 0;
function startCoop() {
    coop = { start: Date.now() };
    versus = null;
    modus = 'campaign';
    // iedereen begint met een lege arena
    vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
    levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
    vijandKogels.forEach(k => scene.remove(k.mesh)); vijandKogels.length = 0;
    spawnRij = []; golfTotaal = 0; golf = 0;
    golfPauze = isHost ? 3 : 0;   // de host: na 3 seconden begint wave 1
    const [x, z] = SPAWNPLEKKEN[(mijnNummer - 1) % 4];
    camera.position.set(x, 1.6, z);
    draaiing = Math.atan2(x, z);
    Object.entries(laatsteSpelers).forEach(([id, s]) => { if (id !== mijnId) spelerBijwerken(id, s); });
    toonBanner('🤝 CO-OP', 'BEAT 10 WAVES TOGETHER!');
    startSpelen();
}
/** gast: dood → na 5 seconden terug (er is geen game over in co-op, behalve als de host weggaat) */
function coopDood() {
    if (coop && coop.br && typeof brDuoNeer === 'function') { brDuoNeer(); return; }   // 🪂 in BR DUO: neer, wachten op een revive
    dood = true;
    stuurMijnStaat();
    toonBanner('💥 YOU ARE DOWN', 'BACK IN 5 SECONDS • YOUR TEAM FIGHTS ON!', true);
    setTimeout(() => {
        if (!coop || gewonnen) return;
        const [x, z] = SPAWNPLEKKEN[Math.floor(Math.random() * SPAWNPLEKKEN.length)];
        camera.position.set(x, 1.6, z);
        leven = maxLeven(); toonLeven();
        document.getElementById('rood').style.opacity = 0;
        dood = false; schildTijd = 2;
        if (typeof stopKillcam === 'function') stopKillcam();
        stuurMijnStaat();
    }, 5000);
}
function coopGebeurtenis(e) {
    if (e.type === 'raak' && e.to === mijnId && !dood) auw(e.dmg / (VIJAND_SCHADE * moei().schade));   // een robot van de host raakte mij
    else if (e.type === 'vkogel' && coopGast()) {   // een kogel van een robot (bij de host afgevuurd)
        const bol = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), neon('#ff3b3b'));
        bol.position.set(e.x, e.y, e.z);
        scene.add(bol);
        vijandKogels.push({ mesh: bol, snelheid: new THREE.Vector3(e.a, e.b, e.c), schade: e.dmg / (VIJAND_SCHADE * moei().schade), grootte: 0.15, tijd: 5 });
    } else if (e.type === 'rraak' && !coopGast()) {   // een gast raakte een robot: de host doet de schade
        const robot = vijanden.find(v => v.userData.netId === e.to);
        if (robot) raakRobot(robot, Math.min(100, Number(e.dmg) || 0));
    } else if (e.type === 'schot') laserStraal(new THREE.Vector3(e.x, e.y, e.z), new THREE.Vector3(e.a, e.b, e.c), SPELER_KLEUREN[(laatsteSpelers[e.from] || {}).n] || '#fff', 0.03, 0.1);
    else if (e.type === 'revive' && e.to === mijnId && typeof brDuoGerevived === 'function') brDuoGerevived(e.from);   // 🪂 je teammaatje haalt je terug!
    else if (e.type === 'emote') { const s = spelers[e.from]; if (s && typeof EMOTES !== 'undefined' && EMOTES[e.a]) emojiBoven(s.model, EMOTES[e.a], e.a); }
}
/** host: alle robots doorsturen • gast: de robots van de host laten zien */
function updateCoop(dt) {
    updateCoopRobots(dt);
    Object.values(spelers).forEach(sp => { sp.model.position.lerp(sp.doel, Math.min(1, dt * 12)); sp.model.rotation.y = sp.r; danstSpeler(sp, dt); });
    coopTimer -= dt;
    if (coopTimer > 0 || !kamerRef) return;
    coopTimer = 0.1;
    stuurMijnStaat();
    if (coopGast()) return;
    const r = {}, r2 = n => Math.round(n * 100) / 100;
    vijanden.forEach(v => {
        if (!v.userData.netId) return;
        r[v.userData.netId] = { s: soortLijst().indexOf(Object.keys(ROBOT_SOORTEN).find(k => ROBOT_SOORTEN[k] === v.userData.soort)), x: r2(v.position.x), y: r2(v.position.y), z: r2(v.position.z),
            h: Math.max(0, r2(v.userData.levens)), m: r2(v.userData.maxLevens) };
        if (coop.br && v.userData.brNaam) { r[v.userData.netId].n = v.userData.brNaam; r[v.userData.netId].c = r2(v.userData.brKleur || 0); }   // 🪂 de naam en kleur van een BR-bot
    });
    const pakket = { w: golf, r };
    if (coop.br && typeof brDuoPakket === 'function') Object.assign(pakket, brDuoPakket());   // 🪂 + de storm en de kogels
    kamerRef.child('robots').set(pakket).catch(() => {});
}
/** gast: de robotlijst van de host binnenkrijgen */
function coopRobots(data) {
    if (!coopGast() || !data) return;
    if (data.w !== golf) { golf = data.w; updateInfo(); if (golf > 0) toonBanner(isBaasGolf(golf) ? '⚠ BOSS WAVE ⚠' : `WAVE ${golf}`, 'TOGETHER!', isBaasGolf(golf)); }
    const lijst = data.r || {};
    vijanden.slice().forEach(v => { if (!lijst[v.userData.netId]) ontplof(v); });   // weg bij de host = kapot
    Object.entries(lijst).forEach(([id, d]) => {
        let robot = vijanden.find(v => v.userData.netId === id);
        if (!robot) {
            const soort = soortLijst()[d.s];
            if (!soort) return;
            robot = spawnRobot(soort, d.x, d.z);
            robot.userData.netId = id;
            if (d.n && typeof naamBordje === 'function') { robot.userData.brNaam = d.n; naamBordje(robot, d.n); if (robot.userData.materialen && robot.userData.materialen[1]) robot.userData.materialen[1].color.setHSL(d.c || 0, 0.75, 0.5); }
        }
        robot.userData.netDoel = { x: d.x, z: d.z };
        robot.userData.levens = d.h; robot.userData.maxLevens = d.m;
    });
    if (coop && coop.br && typeof brDuoOntvang === 'function') brDuoOntvang(data);   // 🪂 storm + kogels van de host
    updateInfo();
}
function updateCoopRobots(dt) {   // gast: robots soepel naar hun plek
    if (!coopGast()) return;
    vijanden.forEach(v => { const d = v.userData.netDoel; if (d) { v.position.x += (d.x - v.position.x) * Math.min(1, dt * 10); v.position.z += (d.z - v.position.z) * Math.min(1, dt * 10); } });
}

// knoppen in het menu
document.getElementById('maakKamerKnop').addEventListener('click', e => { e.stopPropagation(); maakKamer(); });
document.getElementById('doeMeeKnop').addEventListener('click', e => { e.stopPropagation(); doeMee(); });
document.getElementById('codeInvoer').addEventListener('keydown', e => { if (e.key === 'Enter') doeMee(); });
document.getElementById('lobbyStart').addEventListener('click', e => { e.stopPropagation(); hostStart(); });
document.getElementById('lobbyVecht').addEventListener('click', e => { e.stopPropagation(); startVersus(); });


// =====================================================================
// 📡 ADMIN EVENTS: Robot Arena luistert naar hetzelfde kanaal als Kingdom Defense (live/event).
// Stuur je in het admin-paneel van Kingdom Defense bijvoorbeeld een Meteor Shower,
// dan gebeurt er in Robot Arena ook iets! (We LEZEN alleen, we sturen niks.)
// =====================================================================
const LIVE_MAX_OUD = 2 * 60 * 1000;    // events ouder dan 2 minuten negeren we
let liveVerschil = 0, dubbelTot = 0, bobLegerTot = 0, maanTot = 0;
const RA_GIVEAWAY = [50, 100, 150, 250, 400, 600];   // bolts per giveaway-stap (KD geeft MMC, wij bolts)

/** Wat doet elk Kingdom Defense-event in Robot Arena? */
const RA_LIVE = {
    meteor:        { naam: '☄️ METEOR SHOWER', doe: () => liveRobots(5, (r, i) => setTimeout(() => { if (vijanden.includes(r)) ontploffing(r.position.clone().add(new THREE.Vector3(0, 1, 0)), 3.5, 3); }, i * 400)) },
    lightning:     { naam: '🌩️ THUNDERSTORM', doe: () => liveBliksem(6) },
    chainLightning:{ naam: '⚡ CHAIN LIGHTNING', doe: () => liveBliksem(8) },
    frostStorm:    { naam: '🌨️ FROST STORM', doe: () => liveRobots(99, r => { r.userData.bevroren = 4; }) },
    sleepy:        { naam: '💤 SLEEPY ROBOTS', doe: () => liveRobots(99, r => { r.userData.bevroren = 6; }) },
    lavaFloor:     { naam: '🌋 LAVA FLOOR', doe: () => { for (let t = 1; t <= 6; t++) setTimeout(() => liveRobots(99, r => { if (!r.userData.soort.vlieg) raakRobot(r, 0.5); }), t * 1000); } },
    goldRain:      { naam: '🪙 BOLT RAIN: +150 ⚙️', doe: () => verdien(150, 50, true), altijd: true },
    coinRain:      { naam: '💰 BOLT RAIN: +150 ⚙️', doe: () => verdien(150, 50, true), altijd: true },
    doubleXp:      { naam: '🌟 DOUBLE BOLTS + XP (10 min)', doe: () => { dubbelTot = Date.now() + 10 * 60 * 1000; }, altijd: true },
    sniperParty:   { naam: '🎯 SNIPER PARTY: double damage!', doe: () => { kiesWapen('sniper'); buffs.kracht = 20; } },
    bobArmy:       { naam: '🤖 BOB ARMY: Bob shoots 3x faster!', doe: () => { bobLegerTot = Date.now() + 20000; bobZegt('BOB ARMY MODE! PEW PEW PEW! 🤖🤖🤖', true); } },
    robotInvasion: { naam: '🤖 ROBOT INVASION!', doe: () => { if (!versus) for (let i = 0; i < 4; i++) spawnRobot(['rusher', 'schutter', 'drone', 'scout'][i], (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20); updateInfo(); } },
    dragonFlyby:   { naam: '🐉 A DRAGON BOT APPEARS!', doe: () => { if (!versus) spawnRobot('draak', 0, -12); updateInfo(); } },
    duckParade:    { naam: '🦆 DUCK PARADE! Quack quack!', doe: () => {} },
    royalDay:      { naam: '👑 ROYAL DAY!', doe: () => bobZegt('Bow before me! I am King Bob today! 👑', true) },
    karaoke:       { naam: '🎤 BOB KARAOKE', doe: () => ['Beep boop beep... 🎵', 'I\'m a robot in the arena! 🎶', 'Pew pew pew, here we go! 🎤'].forEach((z, i) => setTimeout(() => bobZegt(z, true), i * 3000)) },
    fireworks:     { naam: '🎆 FIREWORKS!', doe: () => { for (let i = 0; i < 8; i++) setTimeout(() => vuurwerk(), i * 350); }, altijd: true },
    // 🤖 alleen in Robot Arena (Kingdom Defense kent deze niet en slaat ze over)
    raBossRush:    { naam: '👹 BOSS RUSH!', doe: () => { if (!versus) { spawnRobot('spin', -8, -10); spawnRobot('draak', 8, -10); updateInfo(); } } },
    raMaan:        { naam: '🌙 MOON GRAVITY (60s)', doe: () => { maanTot = Date.now() + 60000; } },
    raPowerups:    { naam: '🎁 POWER-UP RAIN!', doe: () => { for (let i = 0; i < 6; i++) maakPowerUp(new THREE.Vector3((Math.random() - 0.5) * 22, 0, (Math.random() - 0.5) * 22)); } },
    raBolts:       { naam: '⚙️ +300 BOLTS FOR EVERYONE!', doe: () => verdien(300, 100, true), altijd: true },
    giveaway:      { naam: '🎁 GIVEAWAY!', doe: ev => { const b = RA_GIVEAWAY[[100, 250, 500, 1000, 2500, 5000].indexOf(Number(ev.amount))] || 100; verdien(b, 0, true); toonPopup(`🎁 +${b} ⚙️ BOLTS`, '#fde047'); }, altijd: true }
};
/** een paar willekeurige robots iets laten overkomen */
function liveRobots(aantal, wat) {
    if (versus) return;
    vijanden.slice().sort(() => Math.random() - 0.5).slice(0, aantal).forEach(wat);
}
function liveBliksem(aantal) {
    liveRobots(aantal, (r, i) => setTimeout(() => {
        if (!vijanden.includes(r)) return;
        const doel = r.position.clone().add(new THREE.Vector3(0, 1.2, 0));
        laserStraal(doel.clone().add(new THREE.Vector3(0, 25, 0)), doel, '#e0f2fe', 0.12, 0.3);
        vonken(doel, '#bae6fd', 14, 6);
        geluid('megalaser');
        raakRobot(r, 3);
    }, i * 250));
}
function vuurwerk() {
    const plek = new THREE.Vector3((Math.random() - 0.5) * 24, 9 + Math.random() * 5, (Math.random() - 0.5) * 24);
    const kleur = ['#f472b6', '#22d3ee', '#fde047', '#4ade80', '#a78bfa'][Math.floor(Math.random() * 5)];
    vonken(plek, kleur, 30, 7);
    ontploffingsEffect(plek, 2, kleur);
    geluid('schok');
}

let liveLuistert = false;
async function startLive() {
    if (liveLuistert) return;
    try {
        await verbind();
        liveLuistert = true;
        db.ref('.info/serverTimeOffset').on('value', snap => { liveVerschil = Number(snap.val()) || 0; });
        db.ref('live/world').on('value', snap => ontvangAdminWereld(snap.val()), () => {});   // 🌍
        db.ref('live/event').on('value', snap => {
            const ev = snap.val();
            if (!ev || typeof ev !== 'object' || typeof ev.id !== 'string' || !RA_LIVE[ev.id]) return;
            const at = Number(ev.at);
            if (!at || Date.now() + liveVerschil - at > LIVE_MAX_OUD) return;   // te oud
            let gezien = 0;
            try { gezien = Number(localStorage.getItem('robotarena_live_gezien')) || 0; } catch (e) { /* */ }
            if (at <= gezien) return;   // die hadden we al
            try { localStorage.setItem('robotarena_live_gezien', String(at)); } catch (e) { /* */ }
            pasLiveToe(ev);
        }, () => {});
    } catch (e) { setTimeout(startLive, 15000); }   // 📡 geen verbinding? over 15 seconden opnieuw proberen (anders mis je live events!)
}
setTimeout(startLive, 4000);

// =====================================================================
// 🌍 ADMIN WORLD: de admins openen een speciale wereld voor iedereen (kind: 'ra' = alleen Robot Arena)
// =====================================================================
const ADMIN_WERELD_LEVELS = { easy: { naam: '🌱 EASY', hp: 1 }, normal: { naam: '⚔️ NORMAL', hp: 1.35 }, hard: { naam: '💀 HARD', hp: 1.8 } };
let adminWereld = null;
function adminWereldKracht() { return adminWereld ? ADMIN_WERELD_LEVELS[adminWereld.level].hp : 1.35; }
function ontvangAdminWereld(w) {
    if (!w || typeof w !== 'object' || w.kind !== 'ra') return;   // een Kingdom Defense Admin World: die is niet voor ons
    const open = w.active && Date.now() + liveVerschil - Number(w.at) < 30 * 60 * 1000 && ADMIN_WERELD_LEVELS[w.level];
    const knop = document.getElementById('adminWereldKnop');
    if (open) {
        adminWereld = { level: w.level };
        knop.textContent = `📡 ADMIN WORLD (${ADMIN_WERELD_LEVELS[w.level].naam}) IS OPEN! JOIN`;
        knop.classList.toggle('verborgen', gestart);
        if (gestart && modus !== 'admin') toonBanner('📡 ADMIN WORLD IS OPEN!', 'FINISH YOUR GAME AND JOIN FROM THE MENU');
    } else {
        knop.classList.add('verborgen');
        if (adminWereld && gestart && modus === 'admin' && !dood && !gewonnen) {   // de admins sluiten de wereld: je spel stopt, met je score
            toonBanner('📡 THE ADMINS CLOSED THE ADMIN WORLD', `YOU REACHED WAVE ${golf}!`);
            setTimeout(() => { if (!dood) gameOver(); }, 2500);
        }
        adminWereld = null;
    }
}
document.getElementById('adminWereldKnop').addEventListener('click', e => {
    e.stopPropagation();
    if (!adminWereld || gestart) return;
    modus = 'admin';
    zetArena('admin');
    startSpelen();
});
async function zetAdminWereld(aan, level = 'normal') {
    if (adminTest) { ontvangAdminWereld({ active: aan, kind: 'ra', level, at: Date.now() }); return '🧪 (test, only you)'; }
    await verbind();
    await db.ref('live/world').set({ active: aan, kind: 'ra', level, at: fb.database.ServerValue.TIMESTAMP });
    return '✅';
}

function pasLiveToe(ev) {
    const e = RA_LIVE[ev.id];
    if (!e || (!gestart && !e.altijd)) return;   // effecten in de arena werken alleen tijdens het spelen
    toonBanner(`📡 ${e.naam}`, 'LIVE ADMIN EVENT');
    e.doe(ev);
}

// =====================================================================
// 🛡️ ADMIN-PANEEL in Robot Arena: klik 5 keer snel op de titel "ROBOT ARENA".
// Je logt in met dezelfde geheime LIVE-CODE als in Kingdom Defense. Die code staat NIET in deze
// code: Firebase controleert hem (de Security Rules). Events gaan naar iedereen die speelt,
// in Robot Arena ÉN in Kingdom Defense (de "RA"-events alleen in Robot Arena).
// =====================================================================
let adminAan = false, adminTest = false;
try { adminAan = localStorage.getItem('robotarena_admin') === '1'; } catch (e) { /* */ }
const ADMIN_EVENTS = ['meteor', 'lightning', 'chainLightning', 'frostStorm', 'sleepy', 'lavaFloor', 'robotInvasion', 'dragonFlyby', 'bobArmy', 'sniperParty',
    'goldRain', 'doubleXp', 'fireworks', 'karaoke', 'royalDay', 'duckParade', 'raBossRush', 'raMaan', 'raPowerups', 'raBolts'];
function tekenAdmin() {
    const vak = document.getElementById('adminVak');
    if (!adminAan) {
        vak.innerHTML = `<h2>🛡️ ADMIN</h2><div class="paneel onlineVak">
            <div>Type the secret LIVE CODE (the same as in Kingdom Defense).</div>
            <input id="adminCode" type="password" maxlength="40" placeholder="LIVE CODE" autocomplete="off">
            <button class="menuKnop" id="adminLogin">🔓 LOG IN</button><div id="adminStatus"></div></div>
            <button class="terug" id="adminDicht">◀ CLOSE</button>`;
        vak.querySelector('#adminLogin').addEventListener('click', async e => {
            e.stopPropagation();
            const status = vak.querySelector('#adminStatus');
            status.textContent = 'Checking...';
            try {
                await verbind();
                const code = String(vak.querySelector('#adminCode').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
                await db.ref(`liveKeys/${mijnId}`).set(code);   // Firebase weigert dit bij een verkeerde code
                adminAan = true;
                try { localStorage.setItem('robotarena_admin', '1'); } catch (er) { /* */ }
                tekenAdmin();
            } catch (er) { status.textContent = '❌ Wrong live code (or no connection)'; }
        });
    } else {
        vak.innerHTML = `<h2>🛡️ ADMIN EVENTS</h2><div class="paneel adminRaster">
            ${ADMIN_EVENTS.map(id => `<button class="moeiKnop" data-adminev="${id}">${RA_LIVE[id].naam}</button>`).join('')}
            <button class="moeiKnop" data-adminev="giveaway" data-bedrag="1000">🎁 GIVEAWAY (250 ⚙️ / 1000 MMC)</button></div>
            <div class="paneel adminRaster" style="margin-top:4px">
                <div style="grid-column:1/-1;font-family:Orbitron;letter-spacing:3px;color:#fb7185">🌍 ADMIN WORLD</div>
                ${Object.entries(ADMIN_WERELD_LEVELS).map(([id, l]) => `<button class="moeiKnop" data-wereld="${id}">▶ OPEN ${l.naam}</button>`).join('')}
                <button class="moeiKnop" data-wereld="stop">⏹ CLOSE ADMIN WORLD</button>
            </div>
            <label class="adminTest"><input type="checkbox" id="adminTestBox" ${adminTest ? 'checked' : ''}> 🧪 Test mode (only on my screen)</label>
            <div id="adminStatus"></div>
            <button class="terug" id="adminDicht">◀ CLOSE</button>`;
        vak.querySelector('#adminTestBox').addEventListener('change', e => { adminTest = e.target.checked; });
        vak.querySelectorAll('[data-adminev]').forEach(k => k.addEventListener('click', async e => {
            e.stopPropagation();
            const ev = { id: k.dataset.adminev };
            if (k.dataset.bedrag) ev.amount = Number(k.dataset.bedrag);
            const status = vak.querySelector('#adminStatus');
            if (adminTest) { if (typeof LIVE_EPISODES !== 'undefined' && LIVE_EPISODES[ev.id]) vak.classList.add('verborgen'); pasLiveToe({ ...ev, at: Date.now() }); status.textContent = `🧪 ${RA_LIVE[ev.id].naam} (test, only you)`; return; }
            try {
                await verbind();
                startLive();   // (zeker weten dat we zelf ook luisteren)
                await db.ref('live/event').set({ ...ev, at: fb.database.ServerValue.TIMESTAMP });
                status.textContent = `✅ Sent: ${RA_LIVE[ev.id].naam}`;
                if (typeof LIVE_EPISODES !== 'undefined' && LIVE_EPISODES[ev.id]) {   // 🎬 een live show: meteen zelf zien (ook als de echo van de server niet aankomt) en het paneel dicht
                    vak.classList.add('verborgen');
                    if (typeof startShow === 'function') startShow({ ...ev, at: Date.now() + liveVerschil });
                }
            } catch (er) {
                status.textContent = '❌ Not allowed. Log in again with your live code.';
                adminAan = false;
                try { localStorage.removeItem('robotarena_admin'); } catch (e2) { /* */ }
                setTimeout(tekenAdmin, 1500);
            }
        }));
    }
    vak.querySelectorAll('[data-wereld]').forEach(k => k.addEventListener('click', async e => {
        e.stopPropagation();
        const status = vak.querySelector('#adminStatus'), stop = k.dataset.wereld === 'stop';
        try { const ok = await zetAdminWereld(!stop, stop ? 'normal' : k.dataset.wereld); status.textContent = `${ok} Admin World ${stop ? 'closed' : 'opened'}`; }
        catch (er) { status.textContent = '❌ Not allowed. Log in again with your live code.'; }
    }));
    vak.querySelector('#adminDicht').addEventListener('click', e => { e.stopPropagation(); vak.classList.add('verborgen'); });
    vak.querySelectorAll('input').forEach(i => ['click', 'mousedown', 'keydown', 'touchstart'].forEach(t => i.addEventListener(t, e => e.stopPropagation())));
}
(() => {
    const titel = document.querySelector('#scherm h1');
    if (!titel) return;
    let klikken = [];
    titel.addEventListener('click', e => {
        e.stopPropagation();
        const nu = Date.now();
        klikken = klikken.filter(t => nu - t < 1500); klikken.push(nu);
        if (klikken.length >= 5) { klikken = []; tekenAdmin(); document.getElementById('adminVak').classList.remove('verborgen'); }
    });
})();
