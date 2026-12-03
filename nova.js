'use strict';
// =====================================================================
// 🧑‍✈️ NOVA SPEELBAAR: kies in het menu PILOT → NOVA en je stapt in haar oranje mech.
// Meer leven, iets langzamer, een MECH STOMP als je hard landt, en elke paar seconden
// vuurt de mech zelf een raket af op de dichtstbijzijnde robot.
// (In online versus en co-op speelt iedereen gewoon als robot: eerlijk is eerlijk.)
// =====================================================================

// ⚙️ instellingen voor Nova (verander ze gerust!)
const NOVA_LEVEN = 1.3;            // 1.3 = 30% meer leven (130 in plaats van 100)
const NOVA_SNELHEID = 0.85;        // 0.85 = 15% langzamer (een mech is zwaar)
const NOVA_RAKET_TIJD = 7;         // elke zoveel seconden een raket
const NOVA_RAKET_SCHADE = 4;       // schade van een raket-ontploffing
const NOVA_STOMP_SNELHEID = 9;     // zo hard moet je naar beneden vallen voor een stomp
const NOVA_STOMP_STRAAL = 4.5;     // hoe ver de schokgolf van de stomp komt
const NOVA_STOMP_SCHADE = 3;

let piloot = 'robot';   // 'robot' of 'nova'
try { if (localStorage.getItem('robotarena_piloot') === 'nova') piloot = 'nova'; } catch (e) { /* */ }
const isNova = () => piloot === 'nova' && !versus && !coop;

/** de haakjes voor de hoofdcode */
function pilootLeven() { return isNova() ? NOVA_LEVEN : 1; }
function pilootSnelheid() { return isNova() ? NOVA_SNELHEID : 1; }

// ---------------------------------------------------------------------
// 🏠 kiezen in het menu
// ---------------------------------------------------------------------
function tekenPiloot() {
    const rij = document.getElementById('pilootRij');
    rij.innerHTML = [['robot', '🤖 ROBOT'], ['nova', '🧑‍✈️ NOVA']].map(([id, tekst]) =>
        `<button class="moeiKnop ${piloot === id ? 'aan' : ''}" data-piloot="${id}" title="${id === 'nova' ? 'Nova\'s mech: +30% health, a bit slower, MECH STOMP when you land hard, auto rockets!' : 'Your own robot'}">${tekst}</button>`).join('');
    rij.querySelectorAll('[data-piloot]').forEach(k => k.addEventListener('click', e => {
        e.stopPropagation();
        if (gestart) return;
        piloot = k.dataset.piloot;
        try { localStorage.setItem('robotarena_piloot', piloot); } catch (er) { /* */ }
        document.body.classList.toggle('nova', piloot === 'nova');
        tekenPiloot();
        if (piloot === 'nova') toonPopup('🧑‍✈️ NOVA: +30% HEALTH • MECH STOMP • AUTO ROCKETS', '#fb923c');
    }));
}
tekenPiloot();
document.body.classList.toggle('nova', piloot === 'nova');
// 🟠 Nova's helm-HUD is oranje in plaats van blauw (hue-rotate = alle kleuren een stukje "verdraaien" op het kleurenwiel)
const novaStijl = document.createElement('style');
novaStijl.textContent = 'body.nova #helm, body.nova #kompas, body.nova #systeem { filter: hue-rotate(170deg) saturate(1.3); }';
document.head.appendChild(novaStijl);

/** het spel begint */
function novaBegin() {
    if (!isNova()) { document.body.classList.remove('nova'); return; }
    leven = maxLeven(); toonLeven();
    novaRaketKlaar = 3;
    setTimeout(() => { if (bobAan) bobZegt('NOVA! You\'re piloting today? Let\'s smash some robots together! 🦾', true); }, 3000);
}

// ---------------------------------------------------------------------
// 🦾 het model: Nova's mech (je ziet hem in third person, toets T)
// ---------------------------------------------------------------------
const novaSpeler = new THREE.Group();
const novaSpelerBenen = [];
(() => {
    const grijs = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.7, roughness: 0.35 });
    const donker = new THREE.MeshStandardMaterial({ color: '#1f2937', metalness: 0.7, roughness: 0.4 });
    const oranje = new THREE.MeshStandardMaterial({ color: '#f97316', metalness: 0.4, roughness: 0.4 });
    const deel = (geo, mat, x, y, z, ouder = novaSpeler) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; ouder.add(m); return m; };
    [-1, 1].forEach(k => {
        const heup = new THREE.Group(); heup.position.set(k * 0.45, 1.3, 0); novaSpeler.add(heup);
        deel(new THREE.BoxGeometry(0.3, 1.1, 0.35), grijs, 0, -0.55, 0, heup);
        deel(new THREE.BoxGeometry(0.45, 0.18, 0.7), oranje, 0, -1.2, 0.1, heup);
        novaSpelerBenen.push({ heup, kant: k });
    });
    deel(new THREE.BoxGeometry(1.4, 0.9, 1.0), grijs, 0, 1.75, 0);
    deel(new THREE.BoxGeometry(1.42, 0.14, 1.02), oranje, 0, 1.55, 0);
    const cockpit = deel(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.55 }), 0, 2.3, 0.25);
    cockpit.scale.set(1, 0.8, 1);
    deel(new THREE.SphereGeometry(0.17, 12, 10), oranje, 0, 2.3, 0.25);
    const kanon = deel(new THREE.CylinderGeometry(0.11, 0.14, 1.1, 10), donker, 0.9, 1.8, 0.45); kanon.rotation.x = Math.PI / 2;
    deel(new THREE.BoxGeometry(0.45, 0.45, 0.6), donker, -0.95, 2.0, 0.05);
    novaSpeler.scale.setScalar(0.85);
    novaSpeler.visible = false;
    scene.add(novaSpeler);
})();
let novaLoop = 0, novaVorige = null;
/** elke frame in third person: Nova's mech staat waar jouw robot zou staan */
function pilootModel() {
    novaSpeler.visible = isNova() && spelerRobot.visible;
    if (!novaSpeler.visible) return;
    spelerRobot.visible = false;
    novaSpeler.position.copy(spelerRobot.position);
    novaSpeler.rotation.y = draaiing + Math.PI;   // het model kijkt naar +z, jij kijkt naar -z: dus een halve draai
    const p = novaSpeler.position, loopt = novaVorige && Math.hypot(p.x - novaVorige.x, p.z - novaVorige.z) > 0.01;
    if (loopt) novaLoop += 0.25;
    novaSpelerBenen.forEach(b => { b.heup.rotation.x = loopt ? Math.sin(novaLoop + (b.kant > 0 ? Math.PI : 0)) * 0.5 : 0; });
    novaVorige = p.clone();
}

// ---------------------------------------------------------------------
// 💥 MECH STOMP: hard landen = een schokgolf
// ---------------------------------------------------------------------
function geland(valSnelheid) {
    if (!isNova() || !gestart || dood || -valSnelheid < NOVA_STOMP_SNELHEID) return;
    const plek = new THREE.Vector3(camera.position.x, 0.3, camera.position.z);
    ontploffingsEffect(plek, NOVA_STOMP_STRAAL * 0.7, '#fb923c');
    vonken(plek, '#fdba74', 26, 7);
    schud = Math.max(schud, 0.45);
    geluid('schok');
    let geraakt = 0;
    vijanden.slice().forEach(v => {
        const d = Math.hypot(v.position.x - plek.x, v.position.z - plek.z);
        if (d > NOVA_STOMP_STRAAL || v.userData.soort.vlieg) return;
        raakRobot(v, NOVA_STOMP_SCHADE);
        if (typeof duwRobot === 'function') duwRobot(v, { x: (v.position.x - plek.x) / (d || 1), z: (v.position.z - plek.z) / (d || 1) }, 10);
        geraakt++;
    });
    toonPopup(geraakt ? `🦾 MECH STOMP! x${geraakt}` : '🦾 STOMP!', '#fb923c');
}

// ---------------------------------------------------------------------
// 🚀 Nova's raketten: elke paar seconden een raket die zelf zijn doel zoekt
// ---------------------------------------------------------------------
let novaRaketKlaar = 3;
const novaRaketten = [];
function updateNova(dt) {
    if (!isNova() || !gestart || dood || gewonnen || !spelBezig) return;
    novaRaketKlaar -= dt;
    if (novaRaketKlaar <= 0 && vijanden.length && modus !== 'voetbal' && modus !== 'puzzel' && modus !== 'storm') {
        let doel = null, dichtst = 30;   // de dichtstbijzijnde robot (binnen 30 meter)
        vijanden.forEach(v => { if (v.userData.soort.oefen && modus !== 'training') return; const d = v.position.distanceTo(camera.position); if (d < dichtst) { dichtst = d; doel = v; } });
        if (doel) {
            novaRaketKlaar = NOVA_RAKET_TIJD;
            const raket = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), neon('#fb923c'));
            raket.position.copy(camera.position).add(new THREE.Vector3(-Math.cos(draaiing) * 0.8, 0.6, Math.sin(draaiing) * 0.8));   // vanaf je linkerschouder
            scene.add(raket);
            novaRaketten.push({ mesh: raket, doel, tijd: 4 });
            toonPopup('🚀 NOVA ROCKET!', '#fb923c');
            geluid('raket');
        } else novaRaketKlaar = 0.5;
    }
    novaRaketten.slice().forEach(r => {
        r.tijd -= dt;
        const doelPlek = vijanden.includes(r.doel) ? r.doel.position.clone().add(new THREE.Vector3(0, 1.2 * r.doel.userData.soort.schaal, 0)) : null;
        if (doelPlek) {
            const richting = doelPlek.clone().sub(r.mesh.position);
            const afstand = richting.length();
            r.mesh.position.addScaledVector(richting.normalize(), Math.min(afstand, 16 * dt));   // 16 meter per seconde
            if (Math.random() < 0.6) vonken(r.mesh.position.clone(), '#fdba74', 1, 1);
            if (afstand < 0.6) { ontploffing(r.mesh.position.clone(), 2.2, NOVA_RAKET_SCHADE); r.tijd = 0; }
        } else r.tijd = Math.min(r.tijd, 0);   // doel al weg? de raket verdwijnt
        if (r.tijd <= 0) { scene.remove(r.mesh); novaRaketten.splice(novaRaketten.indexOf(r), 1); }
    });
}
