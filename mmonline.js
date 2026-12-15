// 🟢 M&M ONLINE-TELLER + 🧪 BOB TEST-ALLES (gedeeld door alle M&M-games, staat helemaal bovenaan in <head>)
// • Zolang je speelt, staat er in Firebase bij presence/<willekeurig ID> een labeltje, bijv. 'g:ra' (Robot Arena).
//   Nooit een naam! Sluit je de game, dan haalt Firebase het vanzelf weg. Zo telt de Dev Hub wie er nu speelt.
//   (Kingdom Defense deed dit al: daar staat 'play', 'event' enz. Daarom doet dit bestand niets in KD.)
// • Met ?bobtest=1 (de test-alles-knop in de Dev Hub) meldt de game zich niet, maar vertelt hij
//   na het opstarten of er fouten waren.
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '';
    if (!/^(ra|kd|sn|ag|bl|mc|mw|cr)$/.test(GAME)) return;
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

    // 👥 M&M FRIENDS: uitnodigingen en reacties van je M&M Friends, ook als je in een game zit.
    //    Alleen als je ☁️ Cloud Save aan hebt met je M&M Account-code (en je profiel op m-m-account.vercel.app hebt opgeslagen).
    //    Geen namen of chat: de server stuurt alleen getallen, wij maken er de woordblokjes-naam van.
    (() => {
        const SLEUTELS = { ra: 'robotarena_cloudcode', kd: 'kingdom_defense_cloud_code', sn: 'sn_cloud', ag: 'ag_cloud', bl: 'blokkenland_cloud', mc: 'mc_cloud', mw: 'mmworld_code', cr: 'mmcards_cloud' };
        const N1 = ['Turbo', 'Brave', 'Mega', 'Super', 'Sneaky', 'Golden', 'Frosty', 'Fire', 'Shadow', 'Lucky', 'Royal', 'Cosmic', 'Pixel', 'Thunder', 'Silent', 'Crazy', 'Epic', 'Tiny', 'Giant', 'Ninja', 'Rocket', 'Iron', 'Crystal', 'Laser', 'Magic', 'Speedy', 'Mighty', 'Happy', 'Wild', 'Atomic', 'Play', 'Fly'];
        const N2 = ['Blob', 'Knight', 'Tower', 'Dragon', 'Wizard', 'Archer', 'Cannon', 'Ranger', 'Bob', 'King', 'Queen', 'Builder', 'Slayer', 'Popper', 'Hero', 'Guard', 'Titan', 'Sniper', 'Tesla', 'Robot', 'Golem', 'Ghost', 'Fox', 'Panda', 'Tiger', 'Falcon', 'Shark', 'Comet', 'Storm', 'Legend', 'Pro', 'dron'];
        const IC = ['🤖', '🐉', '🦄', '🐱', '🐶', '🦊', '🐼', '🐸', '🦁', '🐧', '👑', '🛡️', '❄️', '🔥', '⚡', '🌈', '🚀', '🌟', '🎮', '👻', '🎃'];
        const GAMES = { ra: ['🤖', 'Robot Arena', 'https://robotarena-phi.vercel.app'], kd: ['🏰', 'Kingdom Defense', 'https://kingdom-devense.vercel.app'], sn: ['👻', '6 Spooky Nights', 'https://6-spooky-nights.vercel.app'], ag: ['🕹️', 'Arcade Guessing Game', 'https://arcade-guessing-game-ten.vercel.app'], bl: ['🧱', 'Blokkenland', 'https://blokkenland.vercel.app'], mc: ['🏙️', 'M&M City', 'https://m-m-city.vercel.app'], mw: ['🌐', 'M&M World', 'https://m-m-server-world.vercel.app'], cr: ['🎴', 'M&M Cards', 'https://m-m-cards.vercel.app'] };
        const REACTIES = ['👍 GG!', '🔥 Nice!', '😂 Haha!', '🎴 Cool card!', '🏆 Congrats!', '🤝 Team up?', '👋 Hi!', '😮 Wow!', '💪 Rematch!', '🌙 Good night!'];
        const naam = n => { const [a, b, c] = String(n || '').split('.'); return N1[a] && N2[b] ? N1[a] + N2[b] + (c === '00' ? '' : Number(c)) : 'A friend'; };
        const code = () => { try { const c = String(localStorage.getItem(SLEUTELS[GAME]) || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 12 ? c : ''; } catch (e) { return ''; } };
        const gezien = new Set(JSON.parse(sessionStorage.getItem('mm_vr_gezien') || '[]'));
        let wachtTot = 0;
        const vraag = body => fetch('https://kingdom-devense.vercel.app/api/cloud-save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.ok ? r.json() : null).catch(() => null);
        function toon(id, tekst, game, van) {
            let doos = document.getElementById('mmVriendMeldingen');
            if (!doos) { doos = document.createElement('div'); doos.id = 'mmVriendMeldingen'; doos.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483000;display:flex;flex-direction:column;gap:8px;max-width:min(380px,92vw);font:600 15px system-ui,sans-serif'; document.body.appendChild(doos); }
            const m = document.createElement('div');
            m.style.cssText = 'background:linear-gradient(90deg,#3b0764,#0c4a6e);color:#fff;border:2px solid #a855f7;border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.5);display:flex;gap:8px;align-items:center;flex-wrap:wrap';
            const t = document.createElement('span'); t.style.flex = '1'; t.textContent = tekst; m.appendChild(t);
            const knop = (label, kleur, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = `border:0;border-radius:999px;padding:6px 12px;font:700 13px system-ui,sans-serif;cursor:pointer;color:#fff;background:${kleur}`; b.addEventListener('click', fn); m.appendChild(b); };
            const weg = () => { m.remove(); vraag({ action: 'mfclear', code: code(), from: van }); };
            if (game) knop(game === GAME ? '👍 OK' : '▶ JOIN', '#a855f7', () => { if (game !== GAME) window.open(GAMES[game][2], '_blank', 'noopener'); weg(); });
            knop('✕', '#334155', weg);
            doos.appendChild(m);
            setTimeout(() => m.remove(), 60000);
        }
        async function kijk() {
            const c = code();
            if (!c || document.hidden || Date.now() < wachtTot) return;
            const r = await vraag({ action: 'mfme', code: c, game: GAME });
            if (!r || !r.card) { wachtTot = Date.now() + 5 * 60000; return; }   // (geen M&M Friends-kaartje: pas over 5 minuten weer kijken)
            const vriend = van => (r.friends || []).find(f => f.c === van) || {};
            (r.invites || []).forEach(u => { const id = 'i' + u.from + u.t; if (gezien.has(id) || !GAMES[u.g]) return; gezien.add(id);
                const v = vriend(u.from); toon(id, `${IC[v.i] || '🎮'} ${naam(v.n)} wants to play ${GAMES[u.g][0]} ${GAMES[u.g][1]} together!${u.g === GAME ? ' (you are already here!)' : ''}`, u.g, u.from); });
            (r.reactions || []).forEach(x => { const id = 'r' + x.from + x.t; if (gezien.has(id) || !REACTIES[x.e]) return; gezien.add(id);
                const v = vriend(x.from); toon(id, `${IC[v.i] || '🎮'} ${naam(v.n)}: ${REACTIES[x.e]}`, null, x.from); });
            try { sessionStorage.setItem('mm_vr_gezien', JSON.stringify([...gezien].slice(-50))); } catch (e) { /* */ }
        }
        window.mmVriendenKijk = kijk;   // (voor Bob de testbot)
        setTimeout(() => { kijk(); setInterval(kijk, 30000); }, 15000);
    })();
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
