// 🤖 BOB TEST: Robot Arena (wordt alleen geladen door de 🧪 test-alles-knop in de Dev Hub)
// Bob speelt een stukje: potje starten, robots laten komen, raken, geraakt worden, shop en locker openen, opslaan.
window.mmBobTest = async check => {
    klok.getDelta = () => 1 / 60;   // (elke "frame" is precies 1/60 seconde)
    const frames = n => { const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; try { for (let i = 0; i < n; i++) gameLoop(); } finally { window.requestAnimationFrame = raf; } };
    await check('🎮 Start a match', () => { spelBezig = true; if (!gestart) begin(); frames(5); return gestart || 'did not start'; });
    await check('🤖 Robots appear', () => { frames(360); return vijanden.length > 0 || 'no robots after 6 seconds'; });
    await check('💥 Hit a robot', () => { const v = vijanden[0]; if (!v) return 'no robot to hit'; const n0 = verslagen; raakRobot(v, 99999); frames(10); return verslagen > n0 || !vijanden.includes(v) || 'robot did not go down'; });
    await check('💔 Get hit', () => { const l0 = leven; auw(5); return leven < l0 || dood || 'health did not change'; });
    await check('🔫 Shoot', () => { schieten(); frames(5); return true; });
    await check('🔧 Part powers', () => { const oud = opslag.bouw; opslag.bouw = { hoofd: 'hoorns', benen: 'rupsen' }; const ok = deelKracht('schade') > 1 && deelKracht('leven') > 1; opslag.bouw = oud; return ok || 'powers not working'; });
    await check('🛒 Shop opens', () => { toonTab('shop'); tekenShop(); return document.getElementById('tab-shop').textContent.length > 40 || 'shop is empty'; });
    await check('🎒 Locker opens', () => { toonTab('locker'); lockerTab = 'bouw'; tekenLocker(); return document.getElementById('tab-locker').textContent.includes('Balanced') || 'locker is empty'; });
    await check('🌍 M&M Mega', () => { if (!window.mmWereld) return 'mmwereld.js not loaded'; const p0 = mmWereld.W.p; mmWereld.punten(5, 'test'); document.querySelectorAll('.mmwToast').forEach(t => t.remove()); return mmWereld.W.p === p0 + 5 || 'no points'; });
    await check('💾 Save', () => { bewaar(); return true; });
};
