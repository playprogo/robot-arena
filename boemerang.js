'use strict';
// =====================================================================
// 🪃 BOOMERANG SAW (in plaats van de slingshot): gooi een draaiende neon zaag weg.
// Hij vliegt rechtdoor, keert om, en komt vanzelf terug naar jou.
// Hij raakt robots op de HEENWEG én op de TERUGWEG (elke robot 1 keer per richting).
// =====================================================================
const BOEM_AFSTAND = 15;           // hoe ver hij vliegt voordat hij omkeert (meter)
const BOEM_SNELHEID = 24;          // meter per seconde op de heenweg
const BOEM_TERUG = 28;             // ...en op de terugweg
const BOEM_RAAK = 1.1;             // hoe dichtbij een robot moet zijn om geraakt te worden

let boem = null;   // de zaag die door de lucht vliegt: { mesh, richting, afgelegd, terug, geraakt }

function maakZaag() {
    const g = new THREE.Group();
    const blad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 28), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.2 }));
    g.add(blad);
    for (let i = 0; i < 10; i++) {   // tanden rondom (zo ziet hij eruit als een zaag)
        const a = i / 10 * Math.PI * 2, tand = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9 }));
        tand.position.set(Math.cos(a) * 0.47, 0, Math.sin(a) * 0.47); tand.rotation.set(0, -a, -Math.PI / 2); g.add(tand);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 30), neon('#22d3ee')); ring.rotation.x = Math.PI / 2; g.add(ring);
    const kern = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14), neon('#f472b6')); g.add(kern);
    return g;
}

/** 🪃 gooien (vanuit schieten() in de hoofdcode) */
function gooiBoemerang() {
    if (boem) return;   // je hebt er maar één: eerst laten terugkomen
    schoten++;
    const richting = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    const mesh = maakZaag();
    mesh.position.copy(camera.position).addScaledVector(richting, 0.9).add(new THREE.Vector3(0, -0.25, 0));
    scene.add(mesh);
    boem = { mesh, richting, afgelegd: 0, terug: false, geraakt: new Set(), tijd: 0 };
    geluid('grijp');
    if (typeof terugslagAlles === 'function') terugslagAlles(0.8);
}

function boemSchade() {
    const lvl = typeof upgradeLvl === 'function' ? upgradeLvl('boem') : 1;   // ⬆️ upgrades uit de shop
    return WAPENS.boem.schade * (1 + (lvl - 1) * 0.15);
}

/** elke frame (vanuit de game loop) */
function updateBoemerang(dt) {
    // het model op je arm: weg zolang de zaag door de lucht vliegt
    if (typeof armen !== 'undefined') armen.forEach(a => { if (a.modellen.boem) a.modellen.boem.visible = actiefWapen === 'boem' && !boem; });
    if (!boem) return;
    const b = boem, p = b.mesh.position;
    b.tijd += dt;
    b.mesh.rotation.y += dt * 22;   // draaien!
    if (!b.terug) {
        const stap = BOEM_SNELHEID * dt;
        p.addScaledVector(b.richting, stap);
        b.afgelegd += stap;
        const tegenKist = kisten.some(k => Math.abs(p.x - k.position.x) < 1.1 && Math.abs(p.z - k.position.z) < 1.1 && p.y < (k.geometry.parameters.height || 2) + 0.2);
        if (b.afgelegd >= BOEM_AFSTAND || Math.abs(p.x) > half - 0.6 || Math.abs(p.z) > half - 0.6 || p.y < 0.2 || tegenKist) { b.terug = true; b.geraakt.clear(); vonken(p.clone(), '#22d3ee', 8, 4); geluid('raak'); }
    } else {   // terug naar jou (elke frame opnieuw de richting naar je toe uitrekenen)
        const naarMij = camera.position.clone().add(new THREE.Vector3(0, -0.25, 0)).sub(p);
        const afstand = naarMij.length();
        p.addScaledVector(naarMij.normalize(), Math.min(afstand, BOEM_TERUG * dt));
        if (afstand < 0.9 || b.tijd > 6) { scene.remove(b.mesh); boem = null; geluid('klaar'); return; }   // gevangen!
    }
    // robots raken (elke robot 1 keer per richting)
    vijanden.slice().forEach(robot => {
        if (b.geraakt.has(robot)) return;
        const sc = robot.userData.soort.schaal || 1;
        const mid = robot.position.clone().add(new THREE.Vector3(0, 1.1 * sc, 0));
        if (mid.distanceTo(p) > BOEM_RAAK * sc + 0.3) return;
        b.geraakt.add(robot);
        raakRobot(robot, boemSchade());
        if (typeof duwRobot === 'function') duwRobot(robot, b.terug ? { x: -b.richting.x, z: -b.richting.z } : b.richting, DUW_WAPEN.boem || 2);
        vonken(mid, '#f472b6', 12, 6);
        raakSchoten++;
    });
    // 🌐 online versus: andere spelers raken
    if (typeof versus !== 'undefined' && versus && typeof spelers !== 'undefined') {
        Object.entries(spelers).forEach(([id, sp]) => {
            if (b.geraakt.has(id) || !sp.model.visible || sp.model.position.distanceTo(new THREE.Vector3(p.x, sp.model.position.y, p.z)) > 1 || Math.abs(p.y - sp.model.position.y - 1) > 1.4) return;
            b.geraakt.add(id);
            if (typeof stuur === 'function') stuur('raak', { to: id, dmg: WAPENS.boem.vsSchade });
            if (typeof toonHit === 'function') toonHit(false);
        });
    }
}
