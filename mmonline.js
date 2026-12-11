// 🟢 M&M ONLINE-TELLER + 🧪 BOB TEST-ALLES (gedeeld door alle M&M-games, staat helemaal bovenaan in <head>)
// • Zolang je speelt, staat er in Firebase bij presence/<willekeurig ID> een labeltje, bijv. 'g:ra' (Robot Arena).
//   Nooit een naam! Sluit je de game, dan haalt Firebase het vanzelf weg. Zo telt de Dev Hub wie er nu speelt.
//   (Kingdom Defense deed dit al: daar staat 'play', 'event' enz. Daarom doet dit bestand niets in KD.)
// • Met ?bobtest=1 (de test-alles-knop in de Dev Hub) meldt de game zich niet, maar vertelt hij
//   na het opstarten of er fouten waren.
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '';
    if (!/^(ra|kd|sn|ag|bl|mc)$/.test(GAME)) return;
    const fouten = [];
    addEventListener('error', e => { if (fouten.length < 5 && e.message && !/Script error/i.test(e.message)) fouten.push(`${String(e.message).slice(0, 120)} @ ${String(e.filename || '').split('/').pop().split('?')[0]}:${e.lineno || 0}`); });

    // 🧪 test-alles: alleen als de Dev Hub ons in een onzichtbaar venstertje opent
    if (/[?&]bobtest=1/.test(location.search) && window.parent !== window) {
        addEventListener('load', () => setTimeout(() => {
            try { parent.postMessage({ mmTest: GAME, ok: !fouten.length && window.__hoofdKlaar !== false, fouten: fouten.slice(0, 5) }, '*'); } catch (e) { /* */ }
        }, 4000));
        return;
    }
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
    let bezig = null;
    const aanmelden = () => bezig || (bezig = (async () => {
        try {
            const fb = await laadFirebase();
            const app = fb.apps.find(a => a.name === 'mmonline') || fb.initializeApp(CONFIG, 'mmonline');   // (een eigen verbinding: zit de game zelf niet in de weg)
            if (!app.auth().currentUser) await app.auth().signInAnonymously();
            const ref = app.database().ref('presence/' + app.auth().currentUser.uid);
            await ref.onDisconnect().remove();
            await ref.set('g:' + GAME);
            return true;
        } catch (e) { bezig = null; return false; /* (geen internet of geblokkeerd: dan tellen we gewoon niet mee) */ }
    })());
    window.mmOnlineAanmelden = aanmelden;   // (voor Bob de testbot)
    setTimeout(aanmelden, 8000);
})();
