'use strict';
// =====================================================================
// 🥚 EASTER EGGS: 5 geheimen verstopt in het spel. Elk geheim = 100 bolts.
// Alle 5 gevonden? Dan krijg je de geheime skin "Secret Egg"!
// (Niet verklappen aan je vrienden... 🤫)
//   1. 🦆 een gouden eendje bovenop een kist
//   2. 🎮 de Konami-code (↑ ↑ ↓ ↓ ← → ← → B A) = BIG HEAD MODE
//   3. 💚 typ B-O-B in het menu = DISCO
//   4. 🎮 in de M&M Studio's-arena: ga in het midden staan en kijk omhoog naar het logo
//   5. 🕺 dans (toetsen 5-8) vlak naast Bob
// =====================================================================
const GEHEIMEN = {
    eend:   { naam: 'GOLDEN DUCK', icoon: '🦆' },
    konami: { naam: 'BIG HEAD MODE', icoon: '🎮' },
    bob:    { naam: 'BOB DISCO', icoon: '💚' },
    mm:     { naam: "M&M STUDIO'S", icoon: '🎮' },
    dans:   { naam: 'DANCE WITH BOB', icoon: '🕺' }
};
const GEHEIM_BELONING = 100;   // bolts per geheim

let gevonden = [];
try { gevonden = JSON.parse(localStorage.getItem('robotarena_geheimen') || '[]').filter(id => GEHEIMEN[id]); } catch (e) { gevonden = []; }
function geheimenGevonden() { return gevonden; }

/** een geheim gevonden! (de eerste keer krijg je bolts) */
function vindGeheim(id) {
    const g = GEHEIMEN[id];
    if (gevonden.includes(id)) { toonPopup(`${g.icoon} ${g.naam}!`, '#f472b6'); return; }
    gevonden.push(id);
    try { localStorage.setItem('robotarena_geheimen', JSON.stringify(gevonden)); } catch (e) { /* */ }
    if (typeof verdien === 'function') verdien(GEHEIM_BELONING, 50);
    toonBanner(`🥚 SECRET FOUND! ${gevonden.length}/5`, `${g.icoon} ${g.naam} • +${GEHEIM_BELONING} ⚙️`);
    geluid('powerup');
    if (gevonden.length === Object.keys(GEHEIMEN).length && typeof opslag !== 'undefined' && !opslag.spelerSkins.includes('geheim')) {
        opslag.spelerSkins.push('geheim');
        if (typeof bewaar === 'function') bewaar();
        setTimeout(() => toonBanner('🥚 ALL 5 SECRETS FOUND!', 'SECRET EGG SKIN UNLOCKED (SHOP → ROBOT)'), 3000);
    }
}

// ---------------------------------------------------------------------
// 1. 🦆 het gouden eendje: elk spel ergens bovenop een kist
// ---------------------------------------------------------------------
let eend = null;
function maakEend() {
    if (eend) { scene.remove(eend); eend = null; }
    if (versus || coop || modus === 'br' || modus === 'puzzel' || modus === 'voetbal') return;
    const goud = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.9, roughness: 0.2, emissive: '#a16207', emissiveIntensity: 0.4 });
    eend = new THREE.Group();
    const lijf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), goud); lijf.scale.set(1.2, 0.9, 1); eend.add(lijf);
    const kop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), goud); kop.position.set(0.18, 0.2, 0); eend.add(kop);
    const snavel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), new THREE.MeshStandardMaterial({ color: '#f97316' })); snavel.rotation.z = -Math.PI / 2; snavel.position.set(0.33, 0.18, 0); eend.add(snavel);
    const kist = kisten.length ? kisten[Math.floor(Math.random() * kisten.length)] : null;
    if (kist) eend.position.set(kist.position.x, (kist.geometry.parameters.height || 2) + 0.2, kist.position.z);
    else eend.position.set(half - 2, 0.2, -(half - 2));
    scene.add(eend);
}

// ---------------------------------------------------------------------
// 2. 🎮 Konami-code en 3. 💚 B-O-B: toetsen onthouden
// ---------------------------------------------------------------------
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
let toetsGeschiedenis = [], grootHoofd = false, disco = 0;
addEventListener('keydown', e => {
    toetsGeschiedenis.push(e.code);
    toetsGeschiedenis = toetsGeschiedenis.slice(-10);   // alleen de laatste 10 toetsen
    if (toetsGeschiedenis.join() === KONAMI.join()) {
        grootHoofd = !grootHoofd;
        vijanden.forEach(geheimSpawn);
        vindGeheim('konami');
        toonPopup(grootHoofd ? '🎮 BIG HEAD MODE: ON' : '🎮 BIG HEAD MODE: OFF', '#f472b6');
    }
    if (!spelBezig && toetsGeschiedenis.slice(-3).join() === 'KeyB,KeyO,KeyB') { disco = 15; vindGeheim('bob'); }
});
/** elke nieuwe robot: in BIG HEAD MODE een enorm hoofd */
function geheimSpawn(robot) {
    robot.traverse(deel => {
        if (!deel.userData || !deel.userData.hoofd || !deel.isMesh) return;
        if (!deel.userData.normaal) deel.userData.normaal = deel.scale.clone();
        deel.scale.copy(deel.userData.normaal).multiplyScalar(grootHoofd ? 2.2 : 1);
    });
}

// ---------------------------------------------------------------------
// elke frame: eendje, disco, het M&M-geheim en dansen met Bob
// ---------------------------------------------------------------------
let mmKijken = 0, dansMetBob = 0, ringDraai = 0, eendSpel = null;
function updateGeheimen(dt) {
    const p = camera.position;
    // nieuw spel? dan een nieuw eendje
    if (gestart && eendSpel !== startTijd) { eendSpel = startTijd; maakEend(); }
    if (eend && eend.visible) {
        eend.rotation.y += dt * 1.5;
        const voetHoogte = p.y - ooghoogte;
        if (Math.hypot(p.x - eend.position.x, p.z - eend.position.z) < 1.2 && Math.abs(voetHoogte - (eend.position.y - 0.2)) < 0.8) {
            eend.visible = false; vonken(eend.position.clone(), '#facc15', 30, 6); vindGeheim('eend');
        }
    }
    // 💚 disco: het licht wordt elke seconde een andere kleur
    if (disco > 0) {
        disco -= dt;
        hemi.color.setHSL((performance.now() / 1000) % 1, 0.9, 0.6);
        if (Math.random() < dt * 3 && typeof bob !== 'undefined' && bob.visible) vonken(bob.position.clone().add(new THREE.Vector3(0, 1.5, 0)), `hsl(${Math.random() * 360}, 90%, 60%)`, 6, 4);
        if (disco <= 0) hemi.color.set(ARENAS[arena].licht);
    }
    // 🎮 het M&M-geheim: in het midden van de M&M-arena staan en omhoog kijken naar het logo (3 seconden)
    if (arena === 'mm' && gestart && Math.hypot(p.x, p.z) < 1.3 && kanteling > 0.35) {
        mmKijken += dt;
        if (mmKijken > 3) { mmKijken = -999; ringDraai = 4; vindGeheim('mm'); toonBanner('THANKS FOR PLAYING!', "MADE WITH 💜 BY M&M STUDIO'S"); }
    } else if (mmKijken > 0) mmKijken = 0;
    if (ringDraai > 0 && typeof studioRing !== 'undefined' && studioRing) { ringDraai -= dt; studioRing.rotation.y = ringDraai > 0 ? studioRing.rotation.y + dt * 6 : 0; }
    // 🕺 dansen naast Bob (2 seconden)
    if (typeof mijnDans !== 'undefined' && mijnDans && typeof bob !== 'undefined' && bob.visible && bob.position.distanceTo(new THREE.Vector3(p.x, bob.position.y, p.z)) < 6) {   // Bob blijft altijd een paar meter bij je vandaan
        dansMetBob += dt;
        if (dansMetBob > 2 && dansMetBob < 100) { dansMetBob = 999; bobZegt('YOU DANCE? I DANCE! 🕺💚 Beep boop boogie!', true); disco = Math.max(disco, 6); vindGeheim('dans'); }
    } else if (dansMetBob < 100) dansMetBob = 0;
}
