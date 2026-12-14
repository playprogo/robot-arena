// 🟢 M&M ONLINE-TELLER + 🧪 BOB TEST-ALLES (gedeeld door alle M&M-games, staat helemaal bovenaan in <head>)
// • Zolang je speelt, staat er in Firebase bij presence/<willekeurig ID> een labeltje, bijv. 'g:ra' (Robot Arena).
//   Nooit een naam! Sluit je de game, dan haalt Firebase het vanzelf weg. Zo telt de Dev Hub wie er nu speelt.
//   (Kingdom Defense deed dit al: daar staat 'play', 'event' enz. Daarom doet dit bestand niets in KD.)
// • Met ?bobtest=1 (de test-alles-knop in de Dev Hub) meldt de game zich niet, maar vertelt hij
//   na het opstarten of er fouten waren.
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '';
    if (!/^(ra|kd|sn|ag|bl|mc|mw)$/.test(GAME)) return;
    const fouten = [];
    addEventListener('error', e => { if (fouten.length < 5 && e.message && !/Script error/i.test(e.message)) fouten.push(`${String(e.message).slice(0, 120)} @ ${String(e.filename || '').split('/').pop().split('?')[0]}:${e.lineno || 0}`); });

    // 🧪 test-alles: alleen als de Dev Hub ons in een onzichtbaar venstertje opent.
    //    Dan laadt de game ook zijn eigen bobtest.js: Bob speelt een stukje en controleert de belangrijkste dingen.
    if (/[?&]bobtest=1/.test(location.search) && window.parent !== window) {
        window.__bobtest = true;
        // 🚫 testpotjes tellen nergens mee (geen statistieken, geen records, geen cloud saves)
        const echtFetch = window.fetch.bind(window);
        window.fetch = (u, o) => (String(u).includes('/api/cloud-save') && o && /"action":"(report|save|recordsubmit|devpot|giftredeem|pollvote|vote|showvote|fanartsubmit)"/.test(String(o.body || ''))) ? Promise.resolve(new Response('{"ok":true}', { status: 200, headers: { 'Content-Type': 'application/json' } })) : echtFetch(u, o);
        if (navigator.sendBeacon) navigator.sendBeacon = () => true;
        const laad = src => new Promise((ok, fout) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fout; document.head.appendChild(s); });
        addEventListener('load', () => setTimeout(async () => {
            const checks = [['🚀 Starts without errors', !fouten.length && window.__hoofdKlaar !== false, fouten[0] || '']];
            try { await laad(((me && me.src) || '').replace(/mmonline\.js.*$/, 'bobtest.js') + '?t=' + Date.now()); } catch (e) { /* (deze game heeft nog geen bobtest.js) */ }
            if (typeof window.mmBobTest === 'function') {
                const check = async (naam, fn) => {
                    const voor = fouten.length;
                    try {
                        const r = await Promise.race([Promise.resolve().then(fn), new Promise((_, nee) => setTimeout(() => nee(new Error('took too long')), 10000))]);
                        const nieuw = fouten.slice(voor);
                        checks.push([naam, r !== false && typeof r !== 'string' && !nieuw.length, typeof r === 'string' ? r : nieuw[0] || '']);
                    } catch (e) { checks.push([naam, false, String((e && e.message) || e).slice(0, 140)]); }
                };
                try { await window.mmBobTest(check); } catch (e) { checks.push(['🤖 Test script', false, String(e.message || e).slice(0, 140)]); }
            }
            try { parent.postMessage({ mmTest: GAME, ok: checks.every(c => c[1]), fouten: fouten.slice(0, 5), checks }, '*'); } catch (e) { /* */ }
        }, 3000));
        return;
    }
    // 🎮 "ik word gespeeld" (1x per bezoek, voor de Game of the Week op de website: alleen de naam van de game, niks over jou)
    setTimeout(() => { try { if (sessionStorage.getItem('mm_gespeeld_' + GAME)) return; sessionStorage.setItem('mm_gespeeld_' + GAME, '1'); } catch (e) { return; }
        fetch('https://kingdom-devense.vercel.app/api/cloud-save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'played', game: GAME }) }).catch(() => {}); }, 20000);
    if (GAME === 'kd') return;   // (KD meldt zich al zelf)

    // 🟢 aanmelden (na 8 seconden, zodat het laden van de game nooit trager wordt)
    const CONFIG = { apiKey: 'AIzaSyASQ-Xcd-Rvr9t3hx65AHGedX5l3tHf-OM', authDomain: 'kingdom-devense.firebaseapp.com', databaseURL: 'https://kingdom-devense-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'kingdom-devense', storageBucket: 'kingdom-devense.firebasestorage.app', messagingSenderId: '1015479466658', appId: '1:1015479466658:web:458271fb753c5b1d4375fb' };
    async function laadFirebase() {
        const basis = 'https://www.gstatic.com/firebasejs/10.12.2/';
        for (const f of ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js']) {
            if (window.firebase && (f === 'firebase-app-compat.js' || (f.includes('auth') && window.firebase.auth) || (f.includes('database') && window.firebase.database))) continue;
            await new Promise((ok, fout) => { const s = document.createElement('script'); s.src = basis + f; s.onload = ok; s.onerror = fout; document.head.appendChild(s); });
        }
        return window.firebase;
    }
    let bezig = null, laatsteLabel = '';
    /** waar ben je? (max 4 tekens, zodat 'g:xx:' + dit nooit langer is dan 9) */
    function waar() {
        try {
            if (GAME === 'ra') return typeof gestart !== 'undefined' && gestart ? 'M' + String(typeof modus !== 'undefined' && modus ? modus : '').slice(0, 3) : 'L';
            if (GAME === 'sn') return 'n' + game.night;
            if (GAME === 'ag') return 'r' + Math.min(999, game.ronde);
            if (GAME === 'bl') return slot ? 'd' + Math.min(999, dag) : 'm';
            if (GAME === 'mc') return ik.binnen ? 'in' : wijkVan(Math.floor((ik.x - WEG) / BLOK), Math.floor((ik.z - WEG) / BLOK)).slice(0, 4);
            if (GAME === 'mw') return spelBezig ? String(levelNr) : 'm';
        } catch (e) { /* */ }
        return '';
    }
    const label = () => { const w = waar().replace(/[^A-Za-z0-9]/g, '').slice(0, 4); return 'g:' + GAME + (w ? ':' + w : ''); };
    const aanmelden = () => bezig || (bezig = (async () => {
        try {
            const fb = await laadFirebase();
            const app = fb.apps.find(a => a.name === 'mmonline') || fb.initializeApp(CONFIG, 'mmonline');   // (een eigen verbinding: zit de game zelf niet in de weg)
            if (!app.auth().currentUser) await app.auth().signInAnonymously();
            const ref = app.database().ref('presence/' + app.auth().currentUser.uid);
            await ref.onDisconnect().remove();
            await ref.set(label());
            // 🗺️ elke 30 seconden: WAAR ben je in de game? (heel kort, max 9 tekens, bijv. 'g:sn:n3' = nacht 3. Nooit een naam!)
            setInterval(() => { const l = label(); if (l !== laatsteLabel) { laatsteLabel = l; ref.set(l).catch(() => {}); } }, 30000);
            return true;
        } catch (e) { bezig = null; return false; /* (geen internet of geblokkeerd: dan tellen we gewoon niet mee) */ }
    })());
    window.mmOnlineAanmelden = aanmelden;   // (voor Bob de testbot)
    setTimeout(aanmelden, 8000);
})();
