'use strict';
// =====================================================================
// 📖 STORY MODE: 6 hoofdstukken. Elk hoofdstuk = een arena, een paar waves, soms een baas,
// en gesprekjes ervoor en erna. Haal je een hoofdstuk, dan speel je het volgende vrij.
// =====================================================================
const PRATERS = {
    bob:  { icoon: '💚', naam: 'BOB',      kleur: '#4ade80' },
    evil: { icoon: '😈', naam: 'EVIL BOB', kleur: '#f43f5e' },
    nova: { icoon: '🧑‍✈️', naam: 'NOVA',   kleur: '#fb923c' },
    jij:  { icoon: '🤖', naam: 'YOU',      kleur: '#67e8f9' }
};
const HOOFDSTUKKEN = [
    { titel: 'WAKE UP', arena: 'neon', golven: 3, soorten: ['scout', 'schutter'], extra: 0,
      voor: [['bob', 'Hey! You\'re awake! I\'m Bob, your robot buddy.'], ['bob', 'Evil Bob pulled us into this arena with his robot army.'],
             ['jij', 'Evil Bob?! What does he want?'], ['bob', 'He wants to take over the whole Robot World. Let\'s start by smashing these robots!']],
      tijdens: { 2: [['bob', 'You\'re a natural! Keep moving, don\'t stand still!']] },
      na: [['bob', 'Nice moves! But that was just his warm-up team...'], ['evil', 'Ha! Enjoy it while it lasts, little robot. My factory never stops!']] },
    { titel: 'THE LAVA FACTORY', arena: 'lava', golven: 5, soorten: ['scout', 'schutter', 'rusher'], extra: 1, baas: 'spin',
      voor: [['bob', 'This is where Evil Bob builds his robots. Careful, don\'t step in the lava!'], ['bob', 'If we break his factory, he gets fewer robots!']],
      tijdens: { 3: [['bob', 'Something big is coming... I hear EIGHT legs! 😱']] },
      na: [['bob', 'The Spider Bot is scrap! The factory is shutting down!'], ['evil', 'You broke my favorite spider! I\'ll freeze you for that!']] },
    { titel: 'FROZEN SIGNAL', arena: 'ijs', golven: 5, soorten: ['schutter', 'drone', 'tank'], extra: 2, baas: 'draak',
      voor: [['bob', 'Evil Bob hid his control tower in the ice arena. The floor is slippery!'], ['nova', 'Bob? Can you hear me? It\'s Nova, I\'m a mech pilot! My mech is still being repaired, but I\'m tracking Evil Bob\'s signal!'],
             ['bob', 'Nova! Am I glad to hear you!'], ['nova', 'Slide around their bullets. I\'ll tell you when something big comes.']],
      tijdens: { 4: [['nova', 'Warning! Something is flying in fast... it\'s a DRAGON!']] },
      na: [['nova', 'The signal goes up... into SPACE!'], ['bob', 'Then we\'re going to space! Beep boop, blast off! 🚀']] },
    { titel: 'LOST IN SPACE', arena: 'ruimte', golven: 6, soorten: ['drone', 'rusher', 'schutter', 'tank'], extra: 3, baas: 'baas',
      voor: [['bob', 'Low gravity! Jump REALLY high and shoot from above!'], ['evil', 'Welcome to my space station. Say hello to my MEGA BOSS!']],
      tijdens: { 3: [['bob', 'Use the jump pads to get away from the rushers!']] },
      na: [['nova', 'You did it! But... Evil Bob escaped to his FORTRESS!'], ['nova', 'And guess what? My MECH is repaired! I\'m coming with you! 🦾'],
           ['bob', 'YES! Team Nova! Let\'s go to that fortress!']] },
    { titel: 'THE EVIL FORTRESS', arena: 'kasteel', golven: 6, soorten: ['scout', 'rusher', 'schutter', 'tank'], extra: 4, baas: 'draak',
      voor: [['bob', 'This is Evil Bob\'s fortress. Look at those towers!'], ['nova', 'Nova\'s mech reporting for duty! I\'ll walk next to you and blast his guards! 🦾'],
             ['bob', 'His guards are everywhere. Stay behind the containers!'],
             ['evil', 'And my dragon is back. Stronger than ever!']],
      tijdens: { 4: [['nova', 'The dragon is coming! Shoot it from far away and run from its fire!']] },
      na: [['bob', 'The fortress is ours! Now there\'s only one robot left...'], ['evil', 'Come and find me, Bob. I\'m waiting in the NEON ARENA. Alone. 😈']] },
    { titel: 'EVIL BOB', arena: 'neon', golven: 5, soorten: ['schutter', 'rusher', 'tank', 'drone'], extra: 5, baas: 'evilbob',
      voor: [['bob', 'This is it. Evil Bob. My evil twin.'], ['nova', 'My mech and I are right next to you. Let\'s do this, team! 🦾'], ['bob', 'Friend... thank you for everything. Let\'s finish this! 💚']],
      tijdens: { 3: [['evil', 'You can\'t win! I am the BETTER Bob!']], 4: [['bob', 'Last wave! Then it\'s HIM!']] },
      na: [['bob', 'WE DID IT! Evil Bob is defeated!'], ['nova', 'The Robot World is safe. You\'re a hero!'], ['bob', 'Best friends forever. Beep boop! 💚 THE END... for now 😉']] }
];
let verhaalNr = 0;   // welk hoofdstuk speel je nu
let verhaalVrij = 0;  // hoeveel hoofdstukken je al gehaald hebt
try { verhaalVrij = Math.max(0, Math.min(HOOFDSTUKKEN.length, Number(localStorage.getItem('robotarena_verhaal')) || 0)); } catch (e) { /* */ }
const H = () => HOOFDSTUKKEN[verhaalNr];

/** welke robots komen er in wave n van dit hoofdstuk? */
function verhaalGolf(n) {
    const h = H();
    if (h.baas && n === h.golven) return [h.baas, ...h.soorten.slice(0, 2), h.soorten[0]];
    const aantal = 3 + Math.round((n + h.extra) * 1.2);
    return Array.from({ length: aantal }, () => h.soorten[Math.floor(Math.random() * h.soorten.length)]);
}
function verhaalGolfStart(n) {   // gesprekjes tijdens het spelen
    const regels = H().tijdens && H().tijdens[n];
    if (!regels) return;
    regels.forEach(([wie, tekst], i) => setTimeout(() => {
        if (wie === 'bob') bobZegt(tekst, true);
        else toonPopup(`${PRATERS[wie].icoon} ${PRATERS[wie].naam}: "${tekst}"`, PRATERS[wie].kleur);
    }, 2200 + i * 3000));
}

// 💬 het gespreksvenster: klik (of spatie) = volgende zin
let gesprek = null;
function toonGesprek(regels, klaar) {
    gesprek = { regels, i: 0, klaar };
    document.getElementById('gesprekVak').classList.remove('verborgen');
    tekenGesprek();
}
function tekenGesprek() {
    const [wie, tekst] = gesprek.regels[gesprek.i], p = PRATERS[wie];
    document.getElementById('gesprekVak').innerHTML = `<div class="gesprekIcoon" style="border-color:${p.kleur}">${p.icoon}</div>
        <div class="gesprekTekst"><b style="color:${p.kleur}">${p.naam}</b><div>${tekst}</div><span>${gesprek.i < gesprek.regels.length - 1 ? 'CLICK / SPACE ▶' : 'CLICK / SPACE TO CONTINUE ▶'}</span></div>`;
    geluid('raak');
}
function volgendeZin() {
    if (!gesprek) return;
    gesprek.i++;
    if (gesprek.i < gesprek.regels.length) { tekenGesprek(); return; }
    document.getElementById('gesprekVak').classList.add('verborgen');
    const klaar = gesprek.klaar;
    gesprek = null;
    if (klaar) klaar();
}
document.getElementById('gesprekVak').addEventListener('click', e => { e.stopPropagation(); volgendeZin(); });
addEventListener('keydown', e => { if (gesprek && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); volgendeZin(); } });

/** een hoofdstuk beginnen: eerst het gesprek, dan spelen */
function startHoofdstuk(nr) {
    if (gestart || nr > verhaalVrij) return;
    verhaalNr = nr;
    modus = 'story';
    zetArena(H().arena);
    toonGesprek(H().voor, () => {
        vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;   // de robots van het startscherm weg
        levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
        spawnRij = []; golfPauze = 3; golf = 0;   // na 3 seconden: wave 1 van dit hoofdstuk
        startSpelen();
        setTimeout(() => toonBanner(`📖 CHAPTER ${nr + 1}`, H().titel), 600);
    });
}
/** hoofdstuk gehaald! */
function verhaalGewonnen() {
    const eersteKeer = verhaalNr >= verhaalVrij;
    if (eersteKeer) {
        verhaalVrij = verhaalNr + 1;
        try { localStorage.setItem('robotarena_verhaal', String(verhaalVrij)); } catch (e) { /* */ }
        const bolts = 150 * (verhaalNr + 1);
        if (typeof verdien === 'function') verdien(bolts, 150);
        setTimeout(() => toonPopup(`📖 CHAPTER ${verhaalNr + 1} COMPLETE! +${bolts} ⚙️`, '#fde047'), 1200);
        if (verhaalVrij >= HOOFDSTUKKEN.length && typeof ontgrendelVerhaalSkin === 'function') ontgrendelVerhaalSkin();
    }
    setTimeout(() => toonGesprek(H().na, null), 1000);
}
function verhaalOverwinningTekst() {
    return verhaalNr + 1 >= HOOFDSTUKKEN.length ? '📖 YOU FINISHED STORY MODE! You saved the Robot World! 💚' : `📖 Chapter ${verhaalNr + 1} complete! Chapter ${verhaalNr + 2} is unlocked.`;
}

function tekenVerhaal() {
    document.getElementById('verhaalKaartjes').innerHTML = HOOFDSTUKKEN.map((h, i) => {
        const gehaald = i < verhaalVrij, open = i <= verhaalVrij, a = ARENAS[h.arena];
        return `<div class="kaartje hoofdstuk ${gehaald ? 'gehaald' : open ? '' : 'opslot'}" data-hoofdstuk="${i}">
            <div class="ico">${open ? a.icoon : '🔒'}</div>
            <div><b>CHAPTER ${i + 1} • ${h.titel}</b><span>${a.naam} • ${h.golven} waves${h.baas ? ` • boss: ${ROBOT_SOORTEN[h.baas].naam}` : ''}<br>${gehaald ? '✅ Done (play again)' : open ? `▶ PLAY • reward ${150 * (i + 1)} ⚙️` : '🔒 Beat the chapter before'}</span></div></div>`;
    }).join('');
    document.querySelectorAll('[data-hoofdstuk]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); startHoofdstuk(Number(k.dataset.hoofdstuk)); }));
    document.getElementById('verhaalTeller').textContent = `${verhaalVrij} / ${HOOFDSTUKKEN.length} CHAPTERS DONE`;
}
document.querySelectorAll('[data-tab="story"]').forEach(k => k.addEventListener('click', tekenVerhaal));

// =====================================================================
// 🦾 NOVA'S MECH: vanaf hoofdstuk 5 loopt Nova in haar mech naast je en vecht mee (net als Bob)
// =====================================================================
const NOVA_VANAF = 4;          // hoofdstuk-nummer (0 = hoofdstuk 1), dus 4 = hoofdstuk 5
const NOVA_VUUR = 0.55;        // seconden tussen twee schoten
const NOVA_SCHADE = 0.7;       // schade per schot
const NOVA_RAKET = 7;          // elke zoveel seconden een raket
const NOVA_BEREIK = 20;
const novaMech = new THREE.Group();
const novaBenen = [];
(() => {
    const grijs = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.7, roughness: 0.35 });
    const donker = new THREE.MeshStandardMaterial({ color: '#1f2937', metalness: 0.7, roughness: 0.4 });
    const oranje = new THREE.MeshStandardMaterial({ color: '#f97316', metalness: 0.4, roughness: 0.4 });
    const deel = (geo, mat, x, y, z, ouder = novaMech) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; ouder.add(m); return m; };
    [-1, 1].forEach(k => {   // benen (ze draaien om de heup, zo kan de mech lopen)
        const heup = new THREE.Group(); heup.position.set(k * 0.45, 1.3, 0); novaMech.add(heup);
        deel(new THREE.BoxGeometry(0.3, 1.1, 0.35), grijs, 0, -0.55, 0, heup);
        deel(new THREE.BoxGeometry(0.45, 0.18, 0.7), oranje, 0, -1.2, 0.1, heup);   // voet
        novaBenen.push({ heup, kant: k });
    });
    deel(new THREE.BoxGeometry(1.4, 0.9, 1.0), grijs, 0, 1.75, 0);                  // lijf
    deel(new THREE.BoxGeometry(1.42, 0.14, 1.02), oranje, 0, 1.55, 0);              // oranje streep
    const cockpit = deel(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.55, metalness: 0.2, roughness: 0.05 }), 0, 2.3, 0.25);
    cockpit.scale.set(1, 0.8, 1);
    deel(new THREE.SphereGeometry(0.17, 12, 10), oranje, 0, 2.3, 0.25);             // Nova's helm in de cockpit
    const kanon = deel(new THREE.CylinderGeometry(0.11, 0.14, 1.1, 10), donker, 0.9, 1.8, 0.45); kanon.rotation.x = Math.PI / 2;   // kanon-arm (rechts)
    deel(new THREE.BoxGeometry(0.45, 0.45, 0.6), donker, -0.95, 2.0, 0.05);         // raketten (links)
    [-0.1, 0.1].forEach(y => deel(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 8), oranje, -0.95, 2.0 + y, 0.36).rotation.x = Math.PI / 2);
    novaMech.scale.setScalar(0.9);
    novaMech.visible = false;
    scene.add(novaMech);
})();
let novaHerlaad = 1, novaRaket = 4, novaStap = 0;
const novaMag = () => modus === 'story' && verhaalNr >= NOVA_VANAF && gestart && !versus;
function updateNovaMech(dt, tijd) {
    novaMech.visible = novaMag();
    if (!novaMech.visible) return;
    // 1. naast je lopen (links-achter)
    const links = new THREE.Vector3(-Math.cos(draaiing), 0, Math.sin(draaiing)), achter = new THREE.Vector3(Math.sin(draaiing), 0, Math.cos(draaiing));
    const doel = camera.position.clone().addScaledVector(links, 4.5).addScaledVector(achter, 0.5);   // naast je, niet bovenop je
    doel.x = Math.max(-half + 1.5, Math.min(half - 1.5, doel.x)); doel.z = Math.max(-half + 1.5, Math.min(half - 1.5, doel.z));
    const dx = doel.x - novaMech.position.x, dz = doel.z - novaMech.position.z, afstand = Math.hypot(dx, dz);
    const loopt = afstand > 0.6;
    if (loopt) { const stap = Math.min(afstand, 7 * dt); novaMech.position.x += dx / afstand * stap; novaMech.position.z += dz / afstand * stap; novaStap += dt * 9; }
    novaMech.position.y = 0;
    novaBenen.forEach(b => { b.heup.rotation.x = loopt ? Math.sin(novaStap + (b.kant > 0 ? Math.PI : 0)) * 0.5 : 0; });   // benen om de beurt
    // 2. de dichtstbijzijnde robot zoeken
    let doelwit = null, dichtst = NOVA_BEREIK;
    vijanden.forEach(v => { const d = v.position.distanceTo(novaMech.position); if (d < dichtst) { dichtst = d; doelwit = v; } });
    if (doelwit) novaMech.lookAt(doelwit.position.x, 0, doelwit.position.z);
    else if (loopt) novaMech.lookAt(doel.x, 0, doel.z);
    if (!spelBezig || dood || gewonnen) return;
    // 3. schieten en raketten
    novaHerlaad -= dt; novaRaket -= dt;
    if (doelwit && novaHerlaad <= 0) {
        novaHerlaad = NOVA_VUUR;
        const van = novaMech.localToWorld(new THREE.Vector3(0.9, 1.8, 1.0));
        const naar = doelwit.position.clone().add(new THREE.Vector3(0, 1.1 * doelwit.userData.soort.schaal, 0));
        laserStraal(van, naar, '#fb923c', 0.035, 0.1);
        vonken(naar, '#fdba74', 5, 3);
        raakRobot(doelwit, NOVA_SCHADE);
    }
    if (doelwit && novaRaket <= 0) {
        novaRaket = NOVA_RAKET;
        const van = novaMech.localToWorld(new THREE.Vector3(-0.95, 2.0, 0.4)), plek = doelwit.position.clone().add(new THREE.Vector3(0, 1, 0));
        laserStraal(van, plek, '#f97316', 0.07, 0.35);
        geluid('raket');
        setTimeout(() => ontploffing(plek, 3.5, 2), 300);
        if (Math.random() < 0.4) toonPopup(`🧑‍✈️ NOVA: "${['Rocket away! 🚀', 'Mech power! 🦾', 'Got your back!', 'Boom! Next!'][Math.floor(Math.random() * 4)]}"`, '#fb923c');
    }
}
