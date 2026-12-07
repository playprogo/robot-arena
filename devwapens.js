'use strict';
// =====================================================================
// 💻 DE 5 EXTRA DEV-WAPENS (alleen voor dev-accounts). De lijst staat in wapens3.js, hier staat wat ze DOEN.
//   🔱 SECONDARY  DEV PIERCER        snel pistool dat dwars door alle robots op een rij schiet
//   🛫 MOVEMENT   DEV ROCKET JUMPER  lanceert je de lucht in (de kant op waar je kijkt), ontploffing onder je voeten
//   🩹 HEAL       DEV MEDIGUN        geneest je supersnel en repareert je onderdelen (vol leven = even een schild)
//   🧰 GADGET     DEV TURRET DROPPER zet een geschutstorentje neer dat 12 s robots beschiet (max 3 tegelijk)
//   🛰️ ULTIMATE   DEV ORBITAL STRIKE een laserstraal uit de ruimte: alles in de buurt ontploft
// =====================================================================
const DEV_TORENS_MAX = 3, DEV_TOREN_TIJD = 12, DEV_TOREN_BEREIK = 26, DEV_TOREN_VUUR = 0.22;
const devTorens = [];
let devHealGeluid = 0;
const devMaal = () => (typeof wapenMaal === 'function' ? wapenMaal() : 1);
const devVooruit = () => new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
/** waar mik je op? (een robot, of de vloer; anders een stukje voor je) */
function devMikPunt(max = 40) {
    const straalD = new THREE.Raycaster(); straalD.setFromCamera(new THREE.Vector2(0, 0), camera); straalD.far = max;
    const hit = straalD.intersectObjects(vijanden, true)[0];
    if (hit) return hit.point.clone();
    const r = straalD.ray;
    if (r.direction.y < -0.02) { const t = -r.origin.y / r.direction.y; if (t > 0 && t < max) return r.origin.clone().addScaledVector(r.direction, t); }
    const p = camera.position.clone().addScaledVector(devVooruit().setY(0).normalize(), 8); p.y = 0; return p;
}
const devRobotsBij = (plek, afstand) => vijanden.filter(r => Math.hypot(r.position.x - plek.x, r.position.z - plek.z) < afstand);

// 🛫 ROCKET JUMP
function devRocketJump() {
    const v = devVooruit(), horiz = new THREE.Vector3(v.x, 0, v.z);
    const voeten = new THREE.Vector3(camera.position.x, Math.max(0.2, camera.position.y - ooghoogte + 0.2), camera.position.z);
    ontploffingsEffect(voeten, 2.4, '#fb923c'); vonken(voeten, '#fdba74', 18, 6); geluid('raket');
    schud = Math.max(schud, 0.25); fovSchok = Math.max(fovSchok, 8);
    devRobotsBij(voeten, 4.5).forEach(r => raakRobot(r, WAPENS.devjump.schade * devMaal()));
    valSnelheid = 13 + Math.max(0, v.y) * 9;   // omhoog!
    camera.position.y += 0.15;                  // (even los van de grond, anders zet de zwaartekracht je meteen terug)
    if (horiz.length() > 0.05) { horiz.normalize(); slideRichting = { x: horiz.x, z: horiz.z }; slideTijd = SLIDE_TIJD * 1.7; }   // en vooruit (met de "slide": die botst netjes tegen muren)
}
// 🩹 MEDIGUN
function devHeal() {
    const voor = leven;
    leven = Math.min(maxLeven(), leven + 6);
    if (typeof delenHP !== 'undefined') Object.keys(delenHP).forEach(k => { delenHP[k] = Math.min(1, delenHP[k] + 0.08); });   // 🤖 onderdelen repareren
    if (leven >= maxLeven() && voor >= maxLeven()) schildTijd = Math.max(schildTijd, 1.2);   // vol leven? dan even een schildje
    if (typeof toonLeven === 'function') toonLeven();
    const p = camera.position.clone().addScaledVector(devVooruit(), 1.2); p.y -= 0.4;
    vonken(p, '#4ade80', 4, 2);
    if (performance.now() - devHealGeluid > 400) { geluid('powerup'); devHealGeluid = performance.now(); }
}
// 🧰 TURRET
function devZetToren() {
    if (devTorens.length >= DEV_TORENS_MAX) { const oud = devTorens.shift(); scene.remove(oud.mesh); }
    const plek = devMikPunt(25); plek.y = 0;
    const g = new THREE.Group();
    const geel = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#facc15', emissiveIntensity: 0.6 }), donker = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.3 });
    const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.5, 12), donker); voet.position.y = 0.25; g.add(voet);
    const kop = new THREE.Group(); kop.position.y = 0.85; g.add(kop);
    kop.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.6), geel));
    const loop = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 8), donker); loop.rotation.x = Math.PI / 2; loop.position.z = -0.5; kop.add(loop);
    g.position.copy(plek); scene.add(g);
    ontploffingsEffect(plek.clone().setY(0.4), 1.2, '#facc15'); geluid('raak');
    devTorens.push({ mesh: g, kop, tijd: DEV_TOREN_TIJD, klok: 0 });
    toonPopup(`🧰 TURRET ${devTorens.length}/${DEV_TORENS_MAX} DEPLOYED`, '#facc15');
}
function devTorensUpdate(dt) {
    for (let i = devTorens.length - 1; i >= 0; i--) {
        const t = devTorens[i];
        t.tijd -= dt; t.klok -= dt;
        if (t.tijd <= 0 || !gestart) { scene.remove(t.mesh); devTorens.splice(i, 1); continue; }
        let doel = null, besteA = DEV_TOREN_BEREIK;
        vijanden.forEach(r => { const a = r.position.distanceTo(t.mesh.position); if (a < besteA) { besteA = a; doel = r; } });
        if (!doel) continue;
        t.kop.rotation.y = Math.atan2(-(doel.position.x - t.mesh.position.x), -(doel.position.z - t.mesh.position.z));
        if (t.klok <= 0) {
            t.klok = DEV_TOREN_VUUR;
            const van = t.mesh.position.clone().setY(0.9), naar = doel.position.clone().setY(1.2 * doel.userData.soort.schaal);
            laserStraal(van, naar, '#facc15', 0.03, 0.08);
            raakRobot(doel, WAPENS.devturret.schade * devMaal());
        }
    }
}
// 🛰️ ORBITAL STRIKE
function devOrbital() {
    const plek = devMikPunt(WAPENS.devorbital.bereik); plek.y = 0;
    ontploffingsEffect(plek.clone().setY(0.1), 1.5, '#ef4444');   // ⚠️ waarschuwingscirkel
    toonPopup('🛰️ ORBITAL STRIKE INCOMING!', '#f87171'); geluid('megalaser');
    setTimeout(() => {
        if (!gestart) return;
        laserStraal(plek.clone().setY(45), plek.clone(), '#ef4444', 0.9, 0.6);
        laserStraal(plek.clone().setY(45), plek.clone(), '#ffffff', 0.3, 0.6);
        ontploffingsEffect(plek.clone().setY(0.5), 7, '#ef4444'); vonken(plek.clone().setY(0.5), '#fca5a5', 40, 10);
        geluid('ontploffing'); schud = Math.max(schud, 0.6);
        const geraakt = devRobotsBij(plek, 8);
        geraakt.forEach(r => raakRobot(r, WAPENS.devorbital.schade * devMaal()));
        if (geraakt.length) toonPopup(`🛰️ ORBITAL x${geraakt.length}!`, '#f87171');
    }, 800);
}

// 🔫 schieten: de dev-wapens met een eigen "soort" doen hun eigen ding
{
    const oud = schieten;
    schieten = function () {
        const w = WAPENS[actiefWapen];
        if (w && w.dev && !(opslag.dev)) return;   // (alleen voor devs)
        if (w && w.soort === 'devjump') { schoten++; return devRocketJump(); }
        if (w && w.soort === 'devheal') return devHeal();
        if (w && w.soort === 'devturret') { schoten++; return devZetToren(); }
        if (w && w.soort === 'devorbital') { schoten++; return devOrbital(); }
        if (actiefWapen === 'devpierce') railLading = 1;   // 🔱 de Piercer hoeft niet op te laden
        return oud.apply(this, arguments);
    };
}
// ⏱️ elke frame: de torentjes
if (typeof updateRobotPOV === 'function') { const oud = updateRobotPOV; updateRobotPOV = function (dt) { oud(dt); devTorensUpdate(dt); }; }
// 🧹 nieuw potje = oude torentjes weg
if (typeof begin === 'function') { const oud = begin; begin = function () { devTorens.splice(0).forEach(t => scene.remove(t.mesh)); return oud.apply(this, arguments); }; }

// 🎯 crosshairs
if (typeof VIZIER_STIJL !== 'undefined') Object.assign(VIZIER_STIJL, { devpierce: { open: 4, ring: 0 }, devjump: { open: 0, ring: 30 }, devheal: { open: 5, ring: 0 }, devturret: { open: 0, ring: 26 }, devorbital: { open: 10, ring: 46 } });
(() => {
    const v = w => `#vizier[data-wapen="${w}"]`;
    const st = document.createElement('style');
    st.textContent = `
    ${v('devpierce')} .b, ${v('devpierce')} .o { width: 1px; height: 14px; } ${v('devpierce')} .b { top: calc(-14px - var(--open)); } ${v('devpierce')} .l, ${v('devpierce')} .r { height: 1px; width: 14px; } ${v('devpierce')} .l { left: calc(-14px - var(--open)); }
    ${v('devpierce')}::after { width: 6px; height: 6px; border: 2px solid var(--kleur); transform: translate(-50%, -50%) rotate(45deg); border-radius: 1px; }
    ${v('devjump')} .b, ${v('devjump')} .l, ${v('devjump')} .r { display: none; } ${v('devjump')} .o { height: 14px; } ${v('devjump')}::before { border-style: dashed; }
    ${v('devjump')}::after { content: '▲'; color: var(--kleur); font: 900 16px sans-serif; top: -24px; text-shadow: 0 0 8px var(--kleur); }
    ${v('devheal')} .b, ${v('devheal')} .o { width: 6px; height: 10px; left: -3px; } ${v('devheal')} .l, ${v('devheal')} .r { height: 6px; width: 10px; top: -3px; } ${v('devheal')} .b { top: calc(-10px - var(--open)); } ${v('devheal')} .l { left: calc(-10px - var(--open)); }
    ${v('devturret')} .b, ${v('devturret')} .o, ${v('devturret')} .l, ${v('devturret')} .r { display: none; } ${v('devturret')}::before { border-radius: 4px; border-style: dashed; }
    ${v('devturret')}::after { width: 10px; height: 10px; background: var(--kleur); border-radius: 2px; box-shadow: 0 0 8px var(--kleur); }
    ${v('devorbital')}::before { border-width: 3px; border-style: double; animation: vizierDraai 4s linear infinite; } ${v('devorbital')}::after { content: '🛰️'; font-size: 14px; top: -34px; }`;
    document.head.appendChild(st);
})();
