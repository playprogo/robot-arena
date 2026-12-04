'use strict';
// =====================================================================
// 👀 TOESCHOUWEN: kijk mee in een online kamer zonder zelf mee te doen.
// Typ de kamercode in het ONLINE-scherm en druk op 👀 WATCH.
// Je meldt jezelf NIET aan als speler: je luistert alleen mee naar waar de spelers zijn.
//   ◀ ▶ (of klikken) = naar een andere speler kijken • O = overzicht van boven • ESC = stoppen
// =====================================================================
let kijker = null;   // { ids: [...], nr, overzicht, scores }

(() => {
    const rij = document.querySelector('#onlineKeuze .codeRij');
    if (!rij) return;
    const knop = document.createElement('button');
    knop.className = 'menuKnop'; knop.style.cssText = 'width:auto;padding:0 16px'; knop.id = 'kijkKnop'; knop.textContent = '👀 WATCH';
    knop.addEventListener('click', e => { e.stopPropagation(); kijkKamer(); });
    rij.appendChild(knop);
    const balk = document.createElement('div');
    balk.id = 'kijkBalk'; balk.className = 'verborgen';
    document.body.appendChild(balk);
    const stijl = document.createElement('style');
    stijl.textContent = `#kijkBalk { position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 30; display: flex; gap: 10px; align-items: center; padding: 8px 14px;
        background: rgba(2, 6, 23, 0.85); border: 2px solid #22d3ee; border-radius: 14px; font-family: 'Orbitron'; font-size: 12px; letter-spacing: 2px; color: #e2e8f0; }
        #kijkBalk.verborgen { display: none; } #kijkBalk button { font-family: 'Orbitron'; font-size: 11px; background: #1e293b; color: #f1f5f9; border: 1px solid #475569; border-radius: 8px; padding: 5px 10px; cursor: pointer; }`;
    document.head.appendChild(stijl);
})();

async function kijkKamer() {
    const code = document.getElementById('codeInvoer').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (code.length !== 4) { lobbyStatus('Type the 4-letter room code first, then 👀 WATCH'); return; }
    try {
        lobbyStatus('Connecting...');
        await verbind();
        const meta = (await db.ref(`ra/${code}/meta`).once('value')).val();
        if (!meta) { lobbyStatus('❓ That room does not exist'); return; }
        kamerCode = code; isHost = false;
        kamerRef = db.ref(`ra/${code}`);
        kijker = { ids: [], nr: 0, overzicht: false };
        kamerRef.child('players').on('value', snap => {
            const lijst = snap.val() || {};
            Object.entries(lijst).forEach(([id, s]) => spelerBijwerken(id, s));   // (uit online.js: maakt de robotjes van de spelers)
            Object.keys(spelers).forEach(id => { if (!lijst[id]) spelerWeg(id); });
            kijker.ids = Object.keys(lijst).sort((a, b) => lijst[a].n - lijst[b].n);
            kijker.lijst = lijst;
            tekenKijkBalk();
        });
        kamerRef.child('meta').on('value', snap => { if (!snap.val() && kijker) { lobbyStatus('The room closed.'); stopKijken(); } });
        // de robots van het startscherm weg, het menu weg
        vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
        levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
        if (typeof bob !== 'undefined') bob.visible = false;
        scherm.classList.add('verborgen');
        document.getElementById('kijkBalk').classList.remove('verborgen');
        lobbyStatus('');
    } catch (e) { lobbyStatus(`❌ ${e.message || 'Could not watch'}`); }
}
function stopKijken() { location.reload(); }   // (de simpelste manier om alles weer netjes te hebben)
function tekenKijkBalk() {
    if (!kijker) return;
    const balk = document.getElementById('kijkBalk'), id = kijker.ids[kijker.nr % Math.max(1, kijker.ids.length)], s = kijker.lijst && kijker.lijst[id];
    balk.innerHTML = `<b style="color:#22d3ee">👀 WATCHING ${kamerCode}</b>`
        + (kijker.overzicht ? '<span>🛰️ OVERVIEW</span>' : s ? `<span style="color:${SPELER_KLEUREN[s.n]}">P${s.n} • ❤️ ${s.hp} • 💥 ${s.k || 0}</span>` : '<span>waiting for players...</span>')
        + `<button id="kijkVorige">◀</button><button id="kijkVolgende">▶</button><button id="kijkOverzicht">🛰️ O</button><button id="kijkStop">✖ EXIT</button>`;
    document.getElementById('kijkVorige').onclick = e => { e.stopPropagation(); kijker.overzicht = false; kijker.nr = (kijker.nr + kijker.ids.length - 1) % Math.max(1, kijker.ids.length); tekenKijkBalk(); };
    document.getElementById('kijkVolgende').onclick = e => { e.stopPropagation(); kijker.overzicht = false; kijker.nr = (kijker.nr + 1) % Math.max(1, kijker.ids.length); tekenKijkBalk(); };
    document.getElementById('kijkOverzicht').onclick = e => { e.stopPropagation(); kijker.overzicht = !kijker.overzicht; tekenKijkBalk(); };
    document.getElementById('kijkStop').onclick = e => { e.stopPropagation(); stopKijken(); };
}
addEventListener('keydown', e => {
    if (!kijker) return;
    if (e.code === 'Escape') stopKijken();
    if (e.code === 'ArrowRight') document.getElementById('kijkVolgende').click();
    if (e.code === 'ArrowLeft') document.getElementById('kijkVorige').click();
    if (e.code === 'KeyO') document.getElementById('kijkOverzicht').click();
});

/** elke frame (vlak voordat het beeld getekend wordt): de spelers soepel laten bewegen en de camera neerzetten */
function kijkFrame(dt) {
    if (!kijker) return;
    Object.values(spelers).forEach(sp => {
        sp.model.position.lerp(sp.doel, Math.min(1, dt * 10));   // "lerp" = elke frame een stukje dichterbij = soepel
        sp.model.rotation.y = sp.r;
    });
    const sp = spelers[kijker.ids[kijker.nr % Math.max(1, kijker.ids.length)]];
    if (kijker.overzicht || !sp) {   // van bovenaf, langzaam ronddraaiend
        const t = performance.now() / 1000;
        camera.position.set(Math.sin(t * 0.1) * 16, 18, Math.cos(t * 0.1) * 16);
        camera.lookAt(0, 0, 0);
        return;
    }
    const p = sp.model.position, r = sp.r;   // achter de speler, net als in third person
    camera.position.set(p.x + Math.sin(r) * 5, p.y + 3, p.z + Math.cos(r) * 5);
    camera.position.x = Math.max(-half + 0.5, Math.min(half - 0.5, camera.position.x));
    camera.position.z = Math.max(-half + 0.5, Math.min(half - 0.5, camera.position.z));
    camera.lookAt(p.x, p.y + 1.2, p.z);
}
