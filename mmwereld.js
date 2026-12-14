// 🌍 M&M MEGA (dit bestand staat in ELKE game van M&M Studios, net als trofeepad.js)
//  1️⃣ MEGA-SEIZOEN: één seizoen van 3,5 week voor alle games. Wat je wint levert seizoenspunten op;
//     elke 100 punten = een beloning in DEZE game. Met je M&M-account-code zie je je punten van ALLE games.
//  2️⃣ BOB'S AVONTUUR: Evil Bob heeft Bob ontvoerd! In elke game verschijnt soms een verstopt 💾 Bob-chipje.
//     Klik erop = een woord van het geheime wachtwoord. Heb je alle 6 woorden? Typ het wachtwoord en versla Evil Bob!
//  3️⃣ M&M-STIJL: kies één kleur, en (met dezelfde code) neemt elke game hem over: je robot, je auto, je trui...
//  Privacy: alleen getallen en een kleur, gekoppeld aan een HASH van je code. Nooit een naam.
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '', PLEK = (me && me.dataset.plek) || 'right:240px;bottom:10px';
    if (!/^(ra|kd|sn|ag|bl|mc)$/.test(GAME)) return;
    const DOORMAN = 'https://kingdom-devense.vercel.app/api/cloud-save';
    const SPELLEN = { ra: '🤖 Robot Arena', kd: '🏰 Kingdom Defense', sn: '👻 6 Spooky Nights', ag: '🕹️ Arcade', bl: '🧱 Blokkenland', mc: '🏙️ M&M City' };
    const VOLGORDE = ['ra', 'kd', 'sn', 'ag', 'bl', 'mc'];
    const WOORD = { ra: 'BOB', kd: 'BREAKS', sn: 'ALL', ag: 'CHAINS', bl: 'OF', mc: 'EVIL' };   // 🔐 samen: BOB BREAKS ALL CHAINS OF EVIL
    const WACHTWOORD = VOLGORDE.map(g => WOORD[g]).join('');
    const KLEUREN = ['#22d3ee', '#a855f7', '#f472b6', '#facc15', '#4ade80', '#ef4444', '#f97316', '#3b82f6'];
    // 📖 M&M WORLD CHAPTERS: speel je een chapter uit in M&M World, dan krijg je hier een exclusieve stijlkleur + bonus
    const CHAPTER_BELONING = { 1: ['#7c3aed', '🌀 RIFT PURPLE', 'Evil Bob\'s rifts are closed!'], 2: ['#39ff14', '👾 GLITCH GREEN', 'The Glitch is defeated!'], 3: ['#fbbf24', '👑 BOB GOLD', 'Bob got his code back: BOB PRIME!'], 4: ['#2563eb', '👁️ IRIS BLUE', 'IRIS was rebooted. She is a friend now!'], 5: ['#ff2bd6', '🤖 RETRO PINK', 'Bug Zero is FIXED! Bob is now BOB 5.0!'] };
    const alleKleuren = () => [...KLEUREN, ...(W.ch || []).map(c => CHAPTER_BELONING[c] && CHAPTER_BELONING[c][0]).filter(Boolean)];

    // 🗓️ het seizoen (zelfde klok als Robot Arena en Kingdom Defense: 3,5 week)
    const start = i => { if (i <= 0) return new Date(2026, 11, 1); const d = new Date(2027, 0, 3); d.setDate(d.getDate() + Math.round((i - 1) * 24.5)); return d; };
    const nr = () => { const nu = new Date(); if (nu < start(0)) return 0; let i = 0; while (i < 500 && start(i + 1) <= nu) i++; return i; };
    const SEIZOEN = 'S' + (nr() + 1), EINDE = start(nr() + 1);

    // 💾 wat deze game onthoudt
    const SLEUTEL = 'mm_wereld';
    let W = { s: SEIZOEN, p: 0, t: 0, dag: '', clue: false, gered: false, kleur: '', kleurT: 0 };
    try { W = Object.assign(W, JSON.parse(localStorage.getItem(SLEUTEL) || '{}')); } catch (e) { /* */ }
    if (W.s !== SEIZOEN) { W.s = SEIZOEN; W.p = 0; W.t = 0; }
    const bewaarW = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(W)); } catch (e) { /* */ } };
    let wolk = null;   // (wat de server weet: punten van alle games, aanwijzingen, kleur)

    // 🔑 je M&M-account-code (elke game bewaart hem anders)
    function code() {
        try { if (typeof cloudCode !== 'undefined' && cloudCode) return String(cloudCode); } catch (e) { /* */ }
        try { if (typeof cloud !== 'undefined' && cloud && cloud.code) return String(cloud.code); } catch (e) { /* */ }
        try { if (typeof game !== 'undefined' && game) { const c = game.cloud || game.cloudSave || game.cloudSaves; if (c && c.code) return String(c.code); } } catch (e) { /* */ }
        return '';
    }
    const vraag = async (action, extra) => { const c = code(); if (!c || window.__bobtest) return null; try { const r = await fetch(DOORMAN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, code: c, season: SEIZOEN, ...extra }) }); return r.ok ? (await r.json()).me : null; } catch (e) { return null; } };
    let syncTik = null;
    function sync() { clearTimeout(syncTik); syncTik = setTimeout(async () => { const m = await vraag('megasave', { game: GAME, points: W.p, clue: W.clue, freed: !!W.gered, color: W.kleur, colorAt: W.kleurT }); if (m) { wolk = m; neemKleurOver(); } }, 15000); }

    // 🎁 een beloning in DEZE game (elke game heeft zijn eigen trofee-bonus)
    function beloon() {
        if (window.MM_TROFEE_BONUS && typeof window.MM_TROFEE_BONUS.geef === 'function') { try { window.MM_TROFEE_BONUS.geef(); return `${window.MM_TROFEE_BONUS.icoon} ${window.MM_TROFEE_BONUS.tekst}`; } catch (e) { /* */ } }
        if (GAME === 'mc') { try { bolts += 500; bewaar(); return '⚙️ 500 bolts'; } catch (e) { /* */ } }
        return '🎁 a reward';
    }

    // ================= 🏆 MEGA-SEIZOEN: punten =================
    function punten(n, waarom) {
        W.p += n; bewaarW(); sync();
        toast(`🌍 +${n} season points${waarom ? ' • ' + waarom : ''}`);
        while (W.t < 10 && W.p >= (W.t + 1) * 100) { W.t++; bewaarW(); const b = beloon(); groot(`🌍 MEGA SEASON: ${W.t * 100} POINTS!`, b); }
        tekenKnop();
    }
    // 🏆 elke trofee in deze game = 10 seizoenspunten
    const oudTrofee = window.mmTrofee;
    if (typeof oudTrofee === 'function') window.mmTrofee = function (aantal, waarom) { const r = oudTrofee.apply(this, arguments); if (aantal > 0 && !(typeof window.MM_TROFEE_MAG === 'function' && !window.MM_TROFEE_MAG())) punten(aantal * 10, waarom); return r; };
    // 🏙️ M&M City heeft geen trofeeënpad: daar tellen de grote dingen (overvallen, prestaties...)
    if (GAME === 'mc') addEventListener('mc', e => { const n = { overval: 20, bank: 20, juwelier: 15, museum: 25, toren: 30, transport: 20, bende: 15, ontsnapt: 10 }[e.detail]; if (n) punten(n, e.detail); });
    // 📅 elke dag dat je speelt (na 1 minuut): +10
    setTimeout(() => { const d = new Date().toISOString().slice(0, 10); if (W.dag !== d && !document.hidden) { W.dag = d; punten(10, 'daily play'); } }, 60000);

    // ================= 🤖 BOB'S AVONTUUR: het verstopte chipje =================
    function chipLater() { if (W.clue) return; setTimeout(toonChip, (3 + Math.random() * 5) * 60000); }
    function toonChip() {
        if (W.clue) return;
        if (document.hidden) return chipLater();
        const c = document.createElement('button'); c.textContent = '💾'; c.title = '???';
        c.style.cssText = `position:fixed;z-index:99990;left:${8 + Math.random() * 80}vw;top:${12 + Math.random() * 70}vh;font-size:26px;background:none;border:none;cursor:pointer;opacity:.85;animation:mmChipWiebel 1.2s infinite;filter:drop-shadow(0 0 6px #22d3ee)`;
        c.onclick = e => { e.stopPropagation(); c.remove(); vindAanwijzing(); };
        document.body.appendChild(c);
        setTimeout(() => { if (c.isConnected) { c.remove(); chipLater(); } }, 25000);
    }
    function vindAanwijzing() {
        if (W.clue) return; W.clue = true; bewaarW(); sync();
        const n = VOLGORDE.indexOf(GAME) + 1;
        groot(`💾 BOB'S CHIP FOUND! (${n}/6)`, `Secret word #${n}: "${WOORD[GAME]}" • find the other 5 words in the other M&M games!`);
        punten(25, "Bob's chip");
    }
    chipLater();

    // ================= 🎨 M&M-STIJL =================
    function pasKleurToe(k) {
        try {
            if (GAME === 'ra' && typeof SPELER_SKINS !== 'undefined' && typeof opslag !== 'undefined') {
                SPELER_SKINS.mmstijl = { naam: 'M&M Style', metaal: '#1e293b', donker: '#0f172a', accent: k, accent2: '#ffffff', kleur: k, fel: k };
                if (!opslag.spelerSkins.includes('mmstijl')) opslag.spelerSkins.push('mmstijl');
                opslag.gekozen.speler = 'mmstijl'; if (typeof trekSpelerSkinAan === 'function') trekSpelerSkinAan('mmstijl'); if (typeof bewaar === 'function') bewaar();
            }
            if (GAME === 'mc' && typeof autoKleur !== 'undefined') { autoKleur = k; try { autos.filter(a => a.eigen).forEach(a => a.model.userData.lijf.material.color.set(k)); } catch (e) { /* */ } bewaar(); }
            if (GAME === 'bl' && typeof skin !== 'undefined') { skin.trui = k; if (typeof bewaarSkin === 'function') bewaarSkin(); }
        } catch (e) { /* */ }
        document.documentElement.style.setProperty('--mm-stijl', k); tekenKnop();
    }
    function kiesKleur(k) { W.kleur = k; W.kleurT = Date.now(); bewaarW(); pasKleurToe(k); sync(); toast('🎨 M&M style saved! Other games take it over (with the same account code)'); }
    function neemKleurOver() { if (wolk && wolk.k && (wolk.kt || 0) > (W.kleurT || 0)) { W.kleur = wolk.k; W.kleurT = wolk.kt; bewaarW(); pasKleurToe(wolk.k); toast('🎨 Your M&M style was taken over from another game!'); } }
    setTimeout(async () => { if (W.kleur) pasKleurToe(W.kleur); const m = await vraag('mega', {}); if (m) { wolk = m; neemKleurOver(); verwerkPost(m); verwerkChapters(m); if (W.gered && !m.r) sync(); } }, 4000);   // (Bob al eerder bevrijd? Dan laten we het de server alsnog weten)

    // ================= 😈 DE EINDBAAS (als je het wachtwoord weet) =================
    function eindbaas() {
        const laag = document.createElement('div'); laag.className = 'mmwLaag';
        laag.innerHTML = `<div class="mmwKaart" style="width:min(560px,94vw);text-align:center"><h2>😈 EVIL BOB</h2><p>Click Evil Bob to break his chains! 25 hits in 40 seconds. Don't click the 🔴 lasers!</p>
            <div id="mmwArena" style="position:relative;height:300px;border-radius:14px;background:radial-gradient(#3b0764,#0f172a);overflow:hidden;margin-top:8px;cursor:crosshair"></div>
            <p id="mmwStand" style="margin-top:8px;font-weight:700"></p></div>`;
        document.body.appendChild(laag);
        const arena = laag.querySelector('#mmwArena'), stand = laag.querySelector('#mmwStand');
        const baas = document.createElement('div'); baas.textContent = '😈'; baas.style.cssText = 'position:absolute;font-size:64px;transition:left .5s,top .5s;user-select:none;cursor:pointer'; arena.appendChild(baas);
        let hp = 25, tijd = 40, klaar = false; const lasers = [];
        const zet = () => { baas.style.left = Math.random() * (arena.clientWidth - 70) + 'px'; baas.style.top = Math.random() * (arena.clientHeight - 80) + 'px'; };
        const teken = () => { stand.textContent = `❤️ Evil Bob: ${'█'.repeat(hp)}${'░'.repeat(25 - hp)}  ⏱️ ${tijd}s`; };
        baas.onclick = e => { e.stopPropagation(); if (klaar) return; hp--; baas.style.transform = 'scale(.8)'; setTimeout(() => { baas.style.transform = ''; }, 90); zet(); teken(); if (hp <= 0) eind(true); };
        const beweeg = setInterval(() => { if (!klaar) zet(); }, 900);
        const laser = setInterval(() => { if (klaar) return; const l = document.createElement('div'); l.textContent = '🔴'; l.style.cssText = `position:absolute;font-size:30px;left:${Math.random() * 90}%;top:${Math.random() * 85}%;cursor:pointer`; l.onclick = e => { e.stopPropagation(); hp = Math.min(25, hp + 2); teken(); l.remove(); }; arena.appendChild(l); lasers.push(l); setTimeout(() => l.remove(), 1600); }, 700);
        const klok = setInterval(() => { if (klaar) return; tijd--; teken(); if (tijd <= 0) eind(false); }, 1000);
        function eind(gewonnen) {
            klaar = true; clearInterval(beweeg); clearInterval(laser); clearInterval(klok); laag.remove();
            if (!gewonnen) return groot('😈 EVIL BOB ESCAPED...', 'Try again! (open 🌍 and type the password again)');
            W.gered = true; bewaarW(); const b = [beloon(), beloon(), beloon()];
            groot('🎉 BOB IS FREE!', `You beat Evil Bob in ${SPELLEN[GAME]}! 🏅 Bob Saver • ${b[0]} ×3<br><br>🤖 Bob: <i>"Thank you! But... Evil Bob escaped into the SERVERS of M&M Studios as a VIRUS! Take my 💾 antivirus datastick. Dive into the servers and delete him for good!"</i><br><br>☣ <b>Watch out:</b> the virus will glitch your games until you beat him in M&M World!<br><br>🌐 <b>M&M WORLD IS UNLOCKED</b> for your M&M account code!${code() ? '' : '<br><small>(Turn on Cloud Save with your M&M account code, so M&M World knows you did it!)</small>'}`); punten(50, 'Evil Bob defeated'); sync();
        }
        zet(); teken();
    }

    // ================= 🌍 DE KNOP EN HET VENSTER =================
    const css = document.createElement('style');
    css.textContent = `@keyframes mmChipWiebel { 0%,100% { transform: rotate(-12deg) scale(1) } 50% { transform: rotate(12deg) scale(1.15) } }
        #mmwKnop { position: fixed; ${PLEK}; z-index: 9000; font: 700 13px system-ui; padding: 7px 11px; border-radius: 12px; border: 2px solid var(--mm-stijl, #22d3ee); background: rgba(2,6,23,.85); color: #fff; cursor: pointer; }
        .mmwLaag { position: fixed; inset: 0; z-index: 99995; background: rgba(2,6,23,.85); display: flex; align-items: center; justify-content: center; padding: 14px; box-sizing: border-box; font-family: system-ui; color: #e2e8f0; }
        .mmwKaart { background: #0f172a; border: 2px solid var(--mm-stijl, #22d3ee); border-radius: 18px; padding: 18px; max-height: 92vh; overflow-y: auto; width: min(620px, 94vw); box-sizing: border-box; }
        .mmwKaart h2 { margin: 0 0 6px; } .mmwKaart h3 { margin: 14px 0 6px; } .mmwKaart button { cursor: pointer; }
        .mmwBalk { height: 10px; border-radius: 5px; background: #1e293b; overflow: hidden; } .mmwBalk i { display: block; height: 100%; background: var(--mm-stijl, #22d3ee); }
        .mmwToast { position: fixed; left: 50%; top: 14%; transform: translateX(-50%); z-index: 99999; background: #0f172a; border: 2px solid var(--mm-stijl, #22d3ee); color: #fff; padding: 8px 14px; border-radius: 12px; font: 700 14px system-ui; pointer-events: none; transition: opacity .4s; }`;
    document.head.appendChild(css);
    // 📬 BOB'S POSTKANTOOR: Bob vertelt je wat er in je ANDERE M&M-games is gebeurd (via je account-code)
    const lees = (k, std) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || std; } catch (e) { return std; } };
    let post = lees('mm_post', []);
    const bewaarPost = () => { try { localStorage.setItem('mm_post', JSON.stringify(post.slice(0, 25))); } catch (e) { /* */ } };
    function nieuwePost(tekst) { post.unshift({ t: Date.now(), tekst, nieuw: true }); bewaarPost(); tekenKnop(); toast('📬 New message from Bob!'); }
    if (!post.length) { post.push({ t: Date.now(), tekst: "👋 Hi! I'm Bob. From now on I'll send you news from your OTHER M&M games here. (Use the same M&M account code in every game!)", nieuw: true }); bewaarPost(); }
    function verwerkPost(m) {
        const oud = lees('mm_post_snap', null), nu = { c: m.c || [], r: !!m.r, v: !!m.v, w: m.w || 0, s: m.s || SEIZOEN, g: m.g || {}, h: m.h || [] };
        try { localStorage.setItem('mm_post_snap', JSON.stringify(nu)); } catch (e) { /* */ }
        if (!oud) return;   // (de eerste keer: alleen onthouden, nog geen post)
        nu.c.filter(x => !oud.c.includes(x) && x !== GAME).forEach(x => nieuwePost(`💾 You found my chip in ${SPELLEN[x] || x}! That's ${nu.c.length}/6 secret words.`));
        if (nu.r && !oud.r && !W.gered) nieuwePost("🤖 You freed me! THANK YOU! But... Evil Bob escaped into the servers. Go to 🌐 M&M World!");
        if (nu.w > oud.w) nieuwePost(`🌐 You reached level ${nu.w} in M&M World! ${nu.w >= 25 ? 'You did it!' : 'Keep going, the virus is getting weaker...'}`);
        nu.h.filter(x => !(oud.h || []).includes(x)).forEach(x => nieuwePost(`📖 You beat CHAPTER ${x} in 🌐 M&M World! ${CHAPTER_BELONING[x] ? CHAPTER_BELONING[x][2] : ''}`));
        if (nu.v && !oud.v) nieuwePost('✅ You deleted the Evil Bob virus! The whole M&M universe is safe. You are a true Virus Hunter. ☣');
        if (nu.s === oud.s) Object.entries(nu.g).forEach(([x, n]) => { const d = n - (oud.g[x] || 0); if (x !== GAME && d >= 20) nieuwePost(`🏆 +${d} Mega Season points in ${SPELLEN[x] || x}! (now ${n})`); });
        else nieuwePost(`🗓️ A new Mega Season started: ${SEIZOEN}! Everybody starts at 0 points again.`);
    }
    /** 📖 nieuwe M&M World-chapters uitgespeeld? Dan de beloning in DEZE game (1x per chapter) */
    function verwerkChapters(m) {
        W.ch = W.ch || [];
        (m.h || []).filter(c => CHAPTER_BELONING[c] && !W.ch.includes(c)).forEach(c => {
            W.ch.push(c); bewaarW();
            const [kleur, naam, zin] = CHAPTER_BELONING[c], b1 = beloon(), b2 = beloon();
            setTimeout(() => groot(`📖 M&M WORLD: CHAPTER ${c} CLEARED!`, `${zin}<br><br>🎨 New M&M style color: <b style="color:${kleur}">${naam}</b> (pick it in 🌍)<br>🎁 ${b1} + ${b2}`), 600 + c * 300);
        });
    }
    const knop = document.createElement('button'); knop.id = 'mmwKnop'; knop.onclick = e => { e.stopPropagation(); open(); };
    const tekenKnop = () => { const n = post.filter(x => x.nieuw).length; knop.textContent = `🌍 ${W.p}${n ? ` 📬${n}` : ''}`; knop.title = 'M&M Mega: mega season, Bob\'s adventure, M&M style'; };
    document.body ? document.body.appendChild(knop) : addEventListener('DOMContentLoaded', () => document.body.appendChild(knop));
    tekenKnop();
    function toast(t) { const d = document.createElement('div'); d.className = 'mmwToast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => { d.style.opacity = 0; }, 2200); setTimeout(() => d.remove(), 2700); }
    function groot(t1, t2) { const d = document.createElement('div'); d.className = 'mmwLaag'; d.innerHTML = `<div class="mmwKaart" style="text-align:center;width:min(460px,92vw)"><h2>${t1}</h2><p>${t2}</p><button style="margin-top:10px;padding:8px 18px;border-radius:10px;border:0;background:var(--mm-stijl,#22d3ee);font-weight:700">OK</button></div>`; d.querySelector('button').onclick = e => { e.stopPropagation(); d.remove(); }; d.onclick = e => e.stopPropagation(); document.body.appendChild(d); }

    async function open() {
        if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) { /* */ }
        const laag = document.createElement('div'); laag.className = 'mmwLaag'; laag.onclick = e => { e.stopPropagation(); if (e.target === laag) laag.remove(); };
        const kaart = document.createElement('div'); kaart.className = 'mmwKaart'; laag.appendChild(kaart); document.body.appendChild(laag);
        const teken = () => {
            const dagen = Math.max(0, Math.ceil((EINDE - Date.now()) / 86400000)), g = (wolk && wolk.g) || {}, alleClues = new Set([...(wolk && wolk.c) || [], ...(W.clue ? [GAME] : [])]);
            const totaal = VOLGORDE.reduce((a, x) => a + (x === GAME ? W.p : (g[x] || 0)), 0);
            kaart.innerHTML = `<h2>🌍 M&M MEGA</h2>
                <h3>🏆 MEGA SEASON ${SEIZOEN} <small style="color:#94a3b8">• ends in ${dagen} days</small></h3>
                <p style="margin:0 0 6px">${SPELLEN[GAME]}: <b>${W.p}</b> points • every 100 = a reward here (${W.t}/10)</p>
                <div class="mmwBalk"><i style="width:${Math.min(100, (W.p % 100))}%"></i></div>
                ${code() ? `<div style="display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin-top:10px;font-size:14px">${VOLGORDE.map(x => `<span>${SPELLEN[x]}</span><b>${x === GAME ? W.p : (g[x] || 0)}</b>`).join('')}<span><b>🌐 ALL GAMES</b></span><b>${totaal}${totaal >= 1000 ? ' 👑' : ''}</b></div><p style="color:#94a3b8;font-size:13px">👑 1000 points in all games together = MEGA CHAMPION</p>`
                    : '<p style="color:#fde047;font-size:14px">☁️ Turn on Cloud Save with your M&M account code (the same code in every game) to see your points of ALL games!</p>'}
                <h3>🤖 BOB'S ADVENTURE</h3>
                <p style="margin:0 0 6px;font-size:14px">Evil Bob kidnapped Bob! In every game a hidden <b>💾 chip</b> shows up sometimes while you play. Click it for a secret word. 6 words = the password.</p>
                <div style="display:flex;gap:6px;flex-wrap:wrap">${VOLGORDE.map((x, i) => `<span style="padding:4px 8px;border-radius:8px;background:#1e293b;font-size:13px">${i + 1}. ${SPELLEN[x].split(' ')[0]} ${alleClues.has(x) ? `<b>${WOORD[x]}</b>` : '❓'}</span>`).join('')}</div>
                ${W.gered ? '<p style="color:#4ade80;margin-top:8px">🏅 You already freed Bob in this game! 🌐 <b>M&M World</b> is unlocked for your account code.</p>' : `<div style="display:flex;gap:6px;margin-top:8px"><input id="mmwWacht" placeholder="Type the password (6 words)" style="flex:1;padding:8px;border-radius:8px;border:1px solid #334155;background:#020617;color:#fff"><button id="mmwGo" style="padding:8px 12px;border-radius:8px;border:0;background:#ef4444;color:#fff;font-weight:700">😈 FIGHT</button></div><p id="mmwFout" style="color:#fca5a5;font-size:13px;min-height:16px"></p>`}
                <h3>📖 M&M WORLD CHAPTERS</h3><div style="display:flex;gap:6px;flex-wrap:wrap;font-size:13px">${[1, 2, 3, 4, 5].map(c => `<span style="padding:4px 8px;border-radius:8px;background:#1e293b;border:1px solid ${(W.ch || []).includes(c) ? CHAPTER_BELONING[c][0] : '#334155'}">CH${c} ${(W.ch || []).includes(c) ? '✅ ' + CHAPTER_BELONING[c][1] : '🔒'}</span>`).join('')}</div><p style="margin:4px 0 0;font-size:12px;color:#94a3b8">Beat a chapter in 🌐 M&M World = an exclusive style color + bonus here.</p>
                <h3>📬 BOB'S POST</h3>
                <div style="display:grid;gap:6px;max-height:180px;overflow-y:auto">${post.slice(0, 10).map(x => `<div style="background:${x.nieuw ? '#0e7490' : '#1e293b'};border-radius:8px;padding:6px 10px;font-size:13px">${x.nieuw ? '🆕 ' : ''}${x.tekst}<div style="opacity:.6;font-size:11px">${new Date(x.t).toLocaleDateString('en-GB')}</div></div>`).join('')}</div>
                <h3>🎨 M&M STYLE</h3>
                <p style="margin:0 0 6px;font-size:14px">One color for all games: ${GAME === 'ra' ? 'your robot' : GAME === 'mc' ? 'your cars' : GAME === 'bl' ? 'your sweater' : 'the M&M buttons'} here, and the same in the other games (with the same code).</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap">${alleKleuren().map(k => `<button data-mmkleur="${k}" style="width:34px;height:34px;border-radius:50%;background:${k};border:3px solid ${W.kleur === k ? '#fff' : '#334155'}"></button>`).join('')}</div>
                <button id="mmwDicht" style="margin-top:16px;width:100%;padding:10px;border-radius:10px;border:0;background:#334155;color:#fff;font-weight:700">✕ CLOSE</button>`;
            kaart.querySelector('#mmwDicht').onclick = () => laag.remove();
            kaart.querySelectorAll("[data-mmkleur]").forEach(b => { b.onclick = () => { kiesKleur(b.dataset.mmkleur); teken(); }; });
            const go = kaart.querySelector('#mmwGo');
            if (go) go.onclick = () => { const w = kaart.querySelector('#mmwWacht').value.toUpperCase().replace(/[^A-Z]/g, ''); if (w !== WACHTWOORD) { kaart.querySelector('#mmwFout').textContent = '🔒 That is not the password. Collect all 6 words!'; return; } laag.remove(); eindbaas(); };
        };
        teken();
        setTimeout(() => { post.forEach(x => { x.nieuw = false; }); bewaarPost(); tekenKnop(); }, 1500);   // (gelezen)
        const m = await vraag('mega', {}); if (m) { wolk = m; neemKleurOver(); verwerkPost(m); verwerkChapters(m); if (laag.isConnected) teken(); }
    }
    // ================= ☣ HET EVIL BOB-VIRUS =================
    // Heb je Bob bevrijd? Dan is Evil Bob als VIRUS de servers in gevlucht... en dat merk je in je games:
    // glitches, Evil Bob die gluurt, en sommige functies werken niet meer. Genezen: versla Evil Bob in 🌐 M&M World (level 25).
    const besmet = () => !window.__bobtest && (W.gered || !!(wolk && wolk.r)) && !(wolk && wolk.v) && !W.genezen;
    const KAPOT = ['#mmKistKnop', '#mmTrofeeKnop', '[data-mmkleur]'];   // (de wekelijkse kist, het trofeeënpad en je M&M-stijl kiezen)
    let virusAan = false, glitchBezig = false;
    function virusFout() { groot('☣ ERROR 0xEV1L', 'Evil Bob has corrupted this feature! 😈<br><br>🌐 Dive into <b>M&M World</b> and delete the virus (level 25) to fix your games.'); }
    addEventListener('click', e => { if (!virusAan || !e.target.closest) return; if (KAPOT.some(k => e.target.closest(k))) { e.preventDefault(); e.stopImmediatePropagation(); virusFout(); } }, true);   // (true = wij zijn eerder dan de game zelf)
    function glitch() {   // 📺 een korte glitch: strepen, trillen, "EVIL BOB", en heel even werkt klikken niet
        if (!virusAan || glitchBezig || document.hidden) return; glitchBezig = true;
        const g = document.createElement('div'); g.style.cssText = 'position:fixed;inset:0;z-index:99996;pointer-events:auto;overflow:hidden;mix-blend-mode:screen';
        for (let i = 0; i < 9; i++) { const b = document.createElement('div'); b.style.cssText = `position:absolute;left:0;right:0;top:${Math.random() * 100}%;height:${4 + Math.random() * 30}px;background:${['#ef4444', '#22d3ee', '#d946ef', '#4ade80'][i % 4]};opacity:.55;transform:translateX(${(Math.random() - 0.5) * 80}px)`; g.appendChild(b); }
        const t = document.createElement('div'); t.textContent = Math.random() < 0.5 ? '☣ EVIL BOB ☣' : 'ERR0R: V1RU5 D3TECTED'; t.style.cssText = 'position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);font:900 clamp(28px,6vw,70px) monospace;color:#ef4444;text-shadow:4px 0 #22d3ee,-4px 0 #d946ef;letter-spacing:6px'; g.appendChild(t);
        document.body.appendChild(g);
        const html = document.documentElement, oud = html.style.filter; let n = 0;
        const tril = setInterval(() => { html.style.filter = `hue-rotate(${Math.random() * 360}deg) saturate(2)`; g.style.transform = `translate(${(Math.random() - 0.5) * 16}px,${(Math.random() - 0.5) * 10}px)`; if (++n > 12) { clearInterval(tril); html.style.filter = oud; g.remove(); glitchBezig = false; } }, 90);
    }
    function gluur() {   // 😈 Evil Bob gluurt vanaf de rand van je scherm
        if (!virusAan || document.hidden) return;
        const kant = Math.random() < 0.5 ? 'left' : 'right', d = document.createElement('div');
        d.innerHTML = `<div style="font-size:64px;filter:drop-shadow(0 0 12px #ef4444)">😈</div><div style="background:#000c;border:2px solid #ef4444;border-radius:10px;padding:6px 10px;font:700 13px system-ui;color:#fca5a5;max-width:200px">${['I\'m inside your game... 😈', 'You freed Bob? Cute. Now I own the servers!', 'Your features are MINE now.', 'Come find me in M&M World... if you dare.', 'Glitch glitch glitch... hehehe'][Math.floor(Math.random() * 5)]}</div>`;
        d.style.cssText = `position:fixed;${kant}:-260px;top:${20 + Math.random() * 50}%;z-index:99994;display:flex;align-items:center;gap:6px;flex-direction:${kant === 'left' ? 'row' : 'row-reverse'};transition:${kant} .6s;pointer-events:none`;
        document.body.appendChild(d); requestAnimationFrame(() => { d.style[kant] = '6px'; }); setTimeout(() => { d.style[kant] = '-260px'; }, 3800); setTimeout(() => d.remove(), 4600);
    }
    const bordje = document.createElement('div');
    bordje.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:9001;background:#450a0acc;border:1px solid #ef4444;color:#fecaca;font:700 12px system-ui;padding:4px 10px;border-radius:8px;cursor:pointer;display:none;animation:mmVirusPuls 1.4s infinite';
    bordje.textContent = '☣ EVIL BOB VIRUS • delete him in 🌐 M&M World'; bordje.onclick = e => { e.stopPropagation(); virusFout(); };
    css.textContent += '@keyframes mmVirusPuls { 50% { box-shadow: 0 0 14px #ef4444; } }';
    document.body ? document.body.appendChild(bordje) : addEventListener('DOMContentLoaded', () => document.body.appendChild(bordje));
    let glitchTik = 20, gluurTik = 45;
    setInterval(() => {
        const nu = besmet();
        if (nu !== virusAan) { virusAan = nu; bordje.style.display = nu ? 'block' : 'none'; if (nu) setTimeout(() => toast('☣ Something is wrong... Evil Bob is in your game!'), 3000); }
        if (wolk && wolk.v && !W.genezen && (W.gered || wolk.r)) { W.genezen = true; bewaarW(); groot('✅ VIRUS DELETED!', 'You defeated Evil Bob in 🌐 M&M World. Your games are clean again! 🎉'); }
        if (!virusAan) return;
        if (--glitchTik <= 0) { glitchTik = 25 + Math.random() * 30; glitch(); }
        if (--gluurTik <= 0) { gluurTik = 50 + Math.random() * 60; gluur(); }
    }, 1000);
    // ================= 🏆 EXCLUSIEVE BELONING: wie M&M World uitspeelt (Evil Bob verslagen) =================
    // Elke game geeft iets wat je NERGENS anders kunt krijgen: de "☣ Virus Hunter"-spullen.
    const EXCLUSIEF = {
        ra: '🤖 "☣ Virus Hunter" robot SKIN + matching colors + 5000 bolts (🎒 Locker)', kd: '🏰 "☣ Virus Hunter" tower skin + a bonus', mc: '🚗 "☣ Virus Hunter" neon car paint + 5000 bolts',
        bl: '🎧 "Antivirus headset" hat + a bonus', sn: '🎭 "☣ Virus Hunter" ghost costume + a bonus', ag: '🖥️ "☣ Antivirus Terminal" screen style + a bonus'
    };
    function maakExclusiefBestaand() {   // (elke keer bij het opstarten: het exclusieve ding moet in de game bestaan, zodat je hem kunt gebruiken)
        try {
            if (GAME === 'ra' && typeof SPELER_SKINS !== 'undefined') SPELER_SKINS.virusjager = { naam: '☣ Virus Hunter', exclusief: true, metaal: '#052e16', donker: '#020617', accent: '#4ade80', accent2: '#ef4444', kleur: '#22c55e', fel: '#bbf7d0' };
            if (GAME === 'ra' && typeof VORM_SKINS !== 'undefined' && typeof maakVormModel === 'function') {   // 🤖 de VIRUS HUNTER-robot (een echte skin, geen kleur)
                VORM_SKINS.virusHunter = { naam: '☣ Virus Hunter', seizoenPas: 'exclusief', uitleg: 'EXCLUSIVE: beat Evil Bob in M&M World! Antivirus suit, laptop backpack and a datastick.' };
                if (typeof VORM_ICOON !== 'undefined') VORM_ICOON.virusHunter = '☣';
                if (typeof VORM_KOP !== 'undefined') VORM_KOP.virusHunter = [2.05, 0];
                if (!maakVormModel.mmVirus) {
                    const oudModel = maakVormModel;
                    maakVormModel = function (id, kleur) {
                        if (id !== 'virusHunter') return oudModel(id, kleur);
                        const g = new THREE.Group(), benen = [];
                        const m = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.4, roughness: 0.5, ...extra }), licht = c => new THREE.MeshBasicMaterial({ color: c });
                        const deel = (geo, mt, x, y, z, ouder = g) => { const d = new THREE.Mesh(geo, mt); d.position.set(x, y, z); d.castShadow = true; ouder.add(d); return d; };
                        const pak = m(kleur || '#166534'), donker = m('#0f172a'), groen = licht('#4ade80'), rood = licht('#ef4444');
                        [-0.16, 0.16].forEach(x => { const heup = new THREE.Group(); heup.position.set(x, 0.8, 0); g.add(heup); deel(new THREE.BoxGeometry(0.2, 0.75, 0.2), pak, 0, -0.37, 0, heup); deel(new THREE.BoxGeometry(0.26, 0.12, 0.4), donker, 0, -0.75, -0.06, heup); deel(new THREE.BoxGeometry(0.22, 0.05, 0.22), groen, 0, -0.5, 0, heup); benen.push({ heup, kant: Math.sign(x) }); });
                        deel(new THREE.BoxGeometry(0.6, 0.7, 0.38), pak, 0, 1.2, 0);                                   // het antivirus-pak
                        deel(new THREE.BoxGeometry(0.62, 0.06, 0.4), groen, 0, 0.98, 0); deel(new THREE.BoxGeometry(0.62, 0.06, 0.4), groen, 0, 1.42, 0);   // gloeiende strepen
                        deel(new THREE.CircleGeometry(0.11, 3), rood, 0, 1.22, -0.2).rotation.y = Math.PI;               // ☣ op de borst
                        deel(new THREE.BoxGeometry(0.5, 0.42, 0.08), m('#334155', { metalness: 0.8 }), 0, 1.25, 0.24);  // 💻 laptop op zijn rug
                        deel(new THREE.BoxGeometry(0.16, 0.16, 0.01), licht('#22d3ee'), 0, 1.25, 0.285);
                        deel(new THREE.SphereGeometry(0.26, 16, 12), pak, 0, 1.75, 0);                                  // helm
                        deel(new THREE.BoxGeometry(0.4, 0.14, 0.1), new THREE.MeshStandardMaterial({ color: '#052e16', emissive: '#22c55e', emissiveIntensity: 1.2, metalness: 0.9, roughness: 0.1 }), 0, 1.77, -0.21);   // groen vizier
                        deel(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6), donker, 0.12, 2.05, 0); deel(new THREE.SphereGeometry(0.05, 8, 8), groen, 0.12, 2.19, 0);   // antenne
                        [-0.4, 0.4].forEach(x => deel(new THREE.BoxGeometry(0.15, 0.52, 0.15), pak, x, 1.2, 0));
                        deel(new THREE.BoxGeometry(0.07, 0.18, 0.07), groen, 0.4, 0.86, -0.08);                         // 💾 de datastick in zijn hand
                        g.userData.benen = benen; g.userData.onderstel = benen.map(b => b.heup);
                        return g;
                    };
                    maakVormModel.mmVirus = true;
                }
            }
            if (GAME === 'kd' && typeof TOWER_SKINS !== 'undefined' && typeof sunsetTint === 'function') TOWER_SKINS.virusHunter = { name: '☣ Virus Hunter', icon: '☣', unlock: null, crossover: true, plate: { tint: sunsetTint('#14532d', '#020617'), lighten: '#06200f' }, top: { tint: sunsetTint('#4ade80', '#ef4444'), lighten: '#0a2a10' }, effect: typeof liveRing === 'function' ? liveRing('rgba(74, 222, 128, 0.9)', 'rgba(239, 68, 68, 0.85)') : undefined };
            if (GAME === 'mc' && typeof GARAGE !== 'undefined' && !GARAGE.some(x => x[1] === '☣ Virus Hunter')) GARAGE.push(['#39ff14', '☣ Virus Hunter', 0]);
            if (GAME === 'bl' && typeof HOEDEN !== 'undefined') { HOEDEN.virusjager = ['🎧', 'Antivirus-koptelefoon', 'Antivirus headset']; if (!tekenPoppetje.mmVirus) { const oud = tekenPoppetje; tekenPoppetje = function (g, sx, sy, ...rest) { oud(g, sx, sy, ...rest); if (typeof skin !== 'undefined' && skin.hoed === 'virusjager') { g.fillStyle = '#111827'; g.fillRect(sx - 2, sy - 4, 24, 3); g.fillStyle = '#4ade80'; g.fillRect(sx - 4, sy + 1, 5, 9); g.fillRect(sx + 19, sy + 1, 5, 9); g.fillStyle = '#334155'; g.fillRect(sx + 9, sy - 11, 2, 7); g.fillStyle = Math.sin(performance.now() / 200) > 0 ? '#ef4444' : '#4ade80'; g.fillRect(sx + 8, sy - 14, 4, 4); } }; tekenPoppetje.mmVirus = true; } }
            if (GAME === 'sn' && typeof KOSTUUMS !== 'undefined' && typeof zetKostuum === 'function') {   // 🎭 klik op het kostuum-bordje = Virus Hunter aan/uit
                KOSTUUMS.virus = ['☣', 'Virus Hunter (click = off)'];
                const zet = () => { zetKostuum(W.kostuumUit ? new Date().getMonth() + 1 : 'virus'); const l = document.getElementById('kostuumLabel'); if (l) { l.style.cursor = 'pointer'; l.title = 'Click: Virus Hunter costume on/off'; if (W.kostuumUit) l.textContent += ' (click = ☣ Virus Hunter)'; l.onclick = e => { e.stopPropagation(); W.kostuumUit = !W.kostuumUit; bewaarW(); zet(); toast(W.kostuumUit ? '🎭 Monthly costume' : '☣ Virus Hunter costume'); }; } };
                zet();
            }
            if (GAME === 'ag' && typeof STIJLEN !== 'undefined' && !STIJLEN.some(x => x[0] === 'layout-virus')) {
                STIJLEN.push(['layout-virus', '☣ Antivirus Terminal']);
                css.textContent += 'body.layout-virus { background: radial-gradient(#052e16, #000) !important; color: #4ade80 !important; font-family: monospace !important; } body.layout-virus * { border-color: #22c55e !important; } body.layout-virus #game-title { color: #4ade80 !important; text-shadow: 0 0 12px #22c55e, 3px 0 #ef4444 !important; }';
            }
        } catch (e) { /* */ }
    }
    function geefExclusief() {
        try {
            if (GAME === 'ra' && typeof opslag !== 'undefined') { if (!opslag.spelerSkins.includes('virusjager')) opslag.spelerSkins.push('virusjager'); opslag.gekozen.speler = 'virusjager'; if (typeof trekSpelerSkinAan === 'function') trekSpelerSkinAan('virusjager'); opslag.vormSkins = opslag.vormSkins || ['standaard']; if (!opslag.vormSkins.includes('virusHunter')) opslag.vormSkins.push('virusHunter'); opslag.bolts += 5000; bewaar(); }
            if (GAME === 'kd' && typeof game !== 'undefined' && game.progress) { game.progress.data.ownedSkins = game.progress.data.ownedSkins || {}; game.progress.data.ownedSkins.virusHunter = true; game.progress.save(); }
            if (GAME === 'mc' && typeof autoKleur !== 'undefined') { autoKleur = '#39ff14'; try { autos.filter(a => a.eigen).forEach(a => a.model.userData.lijf.material.color.set('#39ff14')); } catch (e) { /* */ } bolts += 5000; bewaar(); }
            if (GAME === 'bl' && typeof skin !== 'undefined') { skin.hoed = 'virusjager'; if (typeof bewaarSkin === 'function') bewaarSkin(); }
            if (GAME === 'ag' && typeof game !== 'undefined' && game.screen) { const i = STIJLEN.findIndex(x => x[0] === 'layout-virus'); if (i >= 0) { game.screen.stijl = i - 1; game.screen.nextStyle(false); try { localStorage.setItem('ag_stijl', String(i)); } catch (e) { /* */ } } }
            if (GAME !== 'ra' && GAME !== 'mc') for (let i = 0; i < 3; i++) beloon();   // (+ een flinke bonus in de munten van die game)
        } catch (e) { /* */ }
        W.exclusief = true; bewaarW();
        groot('🏆 EXCLUSIVE M&M STUDIOS REWARD', `You beat Evil Bob in 🌐 M&M World and saved the whole M&M universe!<br><br><b>${EXCLUSIEF[GAME]}</b><br><br><small>☣ Only for Virus Hunters: you can't get this any other way!</small>`);
    }
    if (W.exclusief) maakExclusiefBestaand();

    // ================= 🖌️ SKINS UIT DE DEV HUB (Skin-maker) =================
    // 🤖 Robot Arena: een Hub-skin kan ook een VORM hebben (koop je de kleur, dan krijg je de vorm erbij)
    // 🏰 Kingdom Defense: torenskins (in de dagelijkse shop, betalen met BobC) • 🏙️ M&M City: autolak in de garage
    let hubSkins = null;
    async function haalHubSkins() {
        if (window.MM_LIVE && window.MM_LIVE.skins) return window.MM_LIVE.skins;
        if (window.__bobtest) return null;
        try { const r = await fetch(DOORMAN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'live' }) }); return r.ok ? ((await r.json()).live || {}).skins || null : null; } catch (e) { return null; }
    }
    function pasHubSkinsToe() {
        const sk = hubSkins || (window.MM_LIVE && window.MM_LIVE.skins); if (!sk) return;
        try {
            if (GAME === 'ra' && typeof opslag !== 'undefined' && typeof SPELER_SKINS !== 'undefined') (sk.ra || []).forEach(k => {
                if (!k.vorm || k.vorm === 'standaard') return;
                if (SPELER_SKINS[k.id]) SPELER_SKINS[k.id].vorm = k.vorm;
                opslag.vormSkins = opslag.vormSkins || ['standaard'];
                if (opslag.spelerSkins.includes(k.id) && !opslag.vormSkins.includes(k.vorm)) { opslag.vormSkins.push(k.vorm); if (typeof bewaar === 'function') bewaar(); toast(`🎨 ${k.naam}: the ${k.vorm.toUpperCase()} shape is now yours too! (🎒 Locker)`); }
            });
            if (GAME === 'kd' && typeof TOWER_SKINS !== 'undefined' && typeof sunsetTint === 'function') (sk.kd || []).forEach(k => {
                if (TOWER_SKINS[k.id]) return;
                TOWER_SKINS[k.id] = { name: k.naam, icon: '🖌️', unlock: null, bobshop: k.prijs, hub: true, plate: { tint: sunsetTint(k.kleur2, '#0f172a'), lighten: '#101820' }, top: { tint: sunsetTint(k.kleur, k.kleur2), lighten: '#202020' }, effect: typeof liveRing === 'function' ? liveRing(k.kleur, k.kleur2) : undefined };
            });
            if (GAME === 'mc' && typeof GARAGE !== 'undefined') (sk.mc || []).forEach(k => { if (!GARAGE.some(x => x[1] === '🖌️ ' + k.naam)) GARAGE.push([k.kleur, '🖌️ ' + k.naam, k.prijs]); });
        } catch (e) { /* */ }
    }
    if (GAME === 'kd' || GAME === 'mc' || GAME === 'ra') { setTimeout(async () => { hubSkins = await haalHubSkins(); pasHubSkinsToe(); }, 3500); setInterval(pasHubSkinsToe, 5000); }
    setInterval(() => { if (!window.__bobtest && wolk && wolk.v && !W.exclusief) { maakExclusiefBestaand(); geefExclusief(); } }, 2000);
    // 🔄 elke 3 minuten opnieuw kijken wat de server weet (zo zie je nieuws uit M&M World zonder de game te herstarten)
    setInterval(async () => { if (document.hidden || window.__bobtest) return; const m = await vraag('mega', {}); if (m) { wolk = m; neemKleurOver(); verwerkPost(m); verwerkChapters(m); } }, 180000);
    window.mmWereld = { punten, vindAanwijzing, eindbaas, kiesKleur, open, get W() { return W; }, WACHTWOORD, besmet, glitch, gluur, geefExclusief, maakExclusiefBestaand, verwerkPost, verwerkChapters, get post() { return post; } };
})();
