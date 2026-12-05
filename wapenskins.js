'use strict';
// =====================================================================
// 🔫 WAPENSKINS: een ander materiaal/kleur voor al je wapens (in de dagelijkse shop, aantrekken in de LOCKER).
// De gloeiende neon-onderdelen blijven in de kleur van het wapen; de metalen delen krijgen de skin.
// =====================================================================
const WAPEN_SKINS = {
    standaard: { naam: 'Default',     prijs: 0 },
    camo:      { naam: 'Jungle Camo', prijs: 900,  kleur: '#4d7c0f', metaal: 0.2, ruw: 0.85 },
    roze:      { naam: 'Bubblegum',   prijs: 900,  kleur: '#f472b6', metaal: 0.3, ruw: 0.4 },
    chroom:    { naam: 'Chrome',      prijs: 1200, kleur: '#e5e7eb', metaal: 1,   ruw: 0.05 },
    zwart:     { naam: 'Stealth',     prijs: 1200, kleur: '#0a0a0a', metaal: 0.6, ruw: 0.6 },
    goud:      { naam: 'Gold Rush',   prijs: 1500, kleur: '#facc15', metaal: 1,   ruw: 0.15 },
    ijs:       { naam: 'Ice Crystal', prijs: 1500, kleur: '#bae6fd', metaal: 0.4, ruw: 0.1, gloed: '#0284c7' },
    lava:      { naam: 'Lava',        prijs: 1800, kleur: '#431407', metaal: 0.5, ruw: 0.6, gloed: '#ea580c' },
    galaxy:    { naam: 'Galaxy',      prijs: 2400, kleur: '#1e1b4b', metaal: 0.7, ruw: 0.3, gloed: '#7c3aed' },
    regenboog: { naam: 'RAINBOW',     prijs: 3000, kleur: '#ef4444', metaal: 0.6, ruw: 0.3, regenboog: true }
};
opslag.wapenSkins = Array.isArray(opslag.wapenSkins) ? opslag.wapenSkins : ['standaard'];
opslag.gekozen.wapen = WAPEN_SKINS[opslag.gekozen.wapen] ? opslag.gekozen.wapen : 'standaard';
bewaar();

const wapenSkinMat = new THREE.MeshStandardMaterial({ color: '#94a3b8' });   // één materiaal voor alle wapens (zo verandert alles tegelijk)
function trekWapenSkinAan(id = opslag.gekozen.wapen) {
    const s = WAPEN_SKINS[id] || WAPEN_SKINS.standaard;
    const aan = id !== 'standaard' && (typeof vroegeToegang !== 'function' || vroegeToegang());   // 🔒 (early access)
    if (aan) {
        wapenSkinMat.color.set(s.kleur); wapenSkinMat.metalness = s.metaal; wapenSkinMat.roughness = s.ruw;
        wapenSkinMat.emissive.set(s.gloed || '#000000'); wapenSkinMat.emissiveIntensity = s.gloed ? 0.45 : 0;
    }
    if (typeof armen === 'undefined') return;
    armen.forEach(a => {
        const delen = [...(a.kanonDelen || [])];
        Object.values(a.modellen || {}).forEach(g => { if (g && g.traverse) g.traverse(d => { if (d.isMesh) delen.push(d); }); });
        delen.forEach(d => {
            if (!d.isMesh || d.material.isMeshBasicMaterial) return;   // neon blijft neon
            if (!d.userData.origMat) d.userData.origMat = d.material;
            d.material = aan ? wapenSkinMat : d.userData.origMat;
        });
    });
}
// 🌈 RAINBOW: de kleur draait langzaam het hele kleurenwiel rond
setInterval(() => { if (opslag.gekozen.wapen === 'regenboog') wapenSkinMat.color.setHSL((performance.now() / 4000) % 1, 0.9, 0.5); }, 50);
setTimeout(() => trekWapenSkinAan(), 500);
