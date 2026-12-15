'use strict';
// =====================================================================
// 👥 VRIENDEN: een vriendcode, zien wie er online is, en elkaar uitnodigen voor een kamer.
// Gebruikt HETZELFDE vriendensysteem (en dezelfde Firebase-regels) als Kingdom Defense:
//   fc/CODE        = { u: anoniem id, n: "12.7.42" (bijnaam als 3 getallen), i: icoon, t: laatst gezien }
//   inv/CODE/VAN   = { r: kamercode (4 letters), n, i, t }   een uitnodiging van VAN aan CODE
// Veilig: geen echte namen (alleen woordblokjes), geen chat, en je ziet alleen uitnodigingen
// van vrienden die JIJ hebt toegevoegd. Uitnodigingen zijn maar 5 minuten geldig.
// Robot Arena-spelers hebben icoon-nummers vanaf 30 (Kingdom Defense: 0-29). Zo raken de spellen niet door elkaar.
// =====================================================================
const RA_ICONEN = ['🤖', '🦾', '🛸', '🚀', '⚡', '🔥', '❄️', '💥', '🎯', '🛡️', '👾', '🎮', '🐉', '🕷️', '👑', '💎', '🌟', '🌈', '🧑‍✈️', '💚',
    '🐱', '🐶', '🦊', '🐼', '🦁', '🐸', '🐧', '🦄', '👻', '🎃'];
const ICOON_START = 30;            // RA-iconen worden opgeslagen als 30, 31, 32 ...
const BIJNAAM_1 = ['Turbo', 'Brave', 'Mega', 'Super', 'Sneaky', 'Golden', 'Frosty', 'Fire', 'Shadow', 'Lucky',
    'Royal', 'Cosmic', 'Pixel', 'Thunder', 'Silent', 'Crazy', 'Epic', 'Tiny', 'Giant', 'Ninja',
    'Rocket', 'Iron', 'Crystal', 'Laser', 'Magic', 'Speedy', 'Mighty', 'Happy', 'Wild', 'Atomic', 'Play', 'Fly'];   // (dezelfde lijsten als Kingdom Defense)
const BIJNAAM_2 = ['Blob', 'Knight', 'Tower', 'Dragon', 'Wizard', 'Archer', 'Cannon', 'Ranger', 'Bob', 'King',
    'Queen', 'Builder', 'Slayer', 'Popper', 'Hero', 'Guard', 'Titan', 'Sniper', 'Tesla', 'Robot',
    'Golem', 'Ghost', 'Fox', 'Panda', 'Tiger', 'Falcon', 'Shark', 'Comet', 'Storm', 'Legend', 'Pro', 'dron', 'Devs', 'Boy'];
const VRIEND_LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';   // zonder 0/O en 1/I (die lijken op elkaar)
const MAX_VRIENDEN = 30, PING_MS = 45000, ONLINE_MS = 100000, UITNODIGING_MS = 5 * 60 * 1000;

const bijnaam = n => { const [a, b, c] = String(n || '').split('.'); return BIJNAAM_1[a] && BIJNAAM_2[b] && /^\d{1,2}$/.test(c || '') ? `${BIJNAAM_1[a]}${BIJNAAM_2[b]}${c === '00' ? '' : Number(c)}` : 'Mystery Robot'; };
const geldigeBijnaam = n => /^\d{1,2}\.\d{1,2}\.\d{1,2}$/.test(String(n || '')) && bijnaam(n) !== 'Mystery Robot';
const mooi = c => c ? `${c.slice(0, 4)}-${c.slice(4)}` : '';
const KD_ICONEN = ['🏰', '🟢', '🤖', '🐉', '🦄', '🐱', '🐶', '🦊', '🐼', '🐸', '🦁', '🐧', '👑', '⚔️', '🛡️', '🏹', '💣', '❄️', '🔥', '⚡', '🌈', '🍕', '🚀', '🌟', '🎮', '🧙', '🥷', '👻', '🎃', '🌌'];   // (Kingdom Defense: 0-29)
const icoonVan = i => (i < ICOON_START ? KD_ICONEN[i] : RA_ICONEN[i - ICOON_START]) || '🤖';

let vr = { profiel: null, lijst: [] };   // profiel = { n: "12.7.42", i: 30 }
try { vr = { ...vr, ...(JSON.parse(localStorage.getItem(altSleutel('robotarena_vrienden')) || 'null') || {}) }; } catch (e) { /* */ }
function bewaarVrienden() { try { localStorage.setItem(altSleutel('robotarena_vrienden'), JSON.stringify(vr)); } catch (e) { /* */ } }
function mijnVriendcode() {
    let c = '';
    try { c = localStorage.getItem(altSleutel('robotarena_vriendcode')) || ''; } catch (e) { /* */ }
    if (!/^[2-9A-HJ-NP-Z]{8}$/.test(c)) {
        const willekeurig = crypto.getRandomValues(new Uint8Array(8));
        c = Array.from(willekeurig, b => VRIEND_LETTERS[b % VRIEND_LETTERS.length]).join('');
        try { localStorage.setItem(altSleutel('robotarena_vriendcode'), c); } catch (e) { /* */ }
    }
    return c;
}
const vstatus = {};        // code -> { gezien }
let uitnodigingen = [], vriendenKlaar = false, tijdVerschil = 0;
let kiesIcoon = ICOON_START;   // (bovenaan: een variabele moet bestaan VOORDAT je hem gebruikt)

/** verbinden en luisteren (alleen als je een profiel hebt gemaakt) */
async function startVrienden() {
    if (vriendenKlaar || !vr.profiel) return;
    try {
        await verbind();   // (uit online.js: Firebase laden en anoniem inloggen)
        vriendenKlaar = true;
        db.ref('.info/serverTimeOffset').on('value', s => { tijdVerschil = s.val() || 0; });
        ping(); setInterval(ping, PING_MS);
        vr.lijst.forEach(v => kijkNaarVriend(v.c));
        const ref = db.ref(`inv/${mijnVriendcode()}`);
        ref.on('child_added', s => krijgUitnodiging(s.key, s.val()), () => {});
        ref.on('child_changed', s => krijgUitnodiging(s.key, s.val()), () => {});
        tekenVrienden();
    } catch (e) { vriendMelding('📡 Could not connect. Check your internet.'); }
}
function ping() {
    if (!db || !vr.profiel) return;
    db.ref(`fc/${mijnVriendcode()}`).set({ u: mijnId, n: vr.profiel.n, i: vr.profiel.i, t: fb.database.ServerValue.TIMESTAMP }).catch(() => {});
}
function kijkNaarVriend(code) {
    db.ref(`fc/${code}`).on('value', s => {
        const v = s.val(), f = vr.lijst.find(x => x.c === code);
        if (v && f) { if (typeof v.u === 'string') f.u = v.u; if (geldigeBijnaam(v.n)) f.n = v.n; if (v.i >= 0 && v.i < 60) { f.i = v.i; f.kd = v.i < ICOON_START; } }   // 🏰 0-29 = een Kingdom Defense-speler
        vstatus[code] = { gezien: v ? Number(v.t) || 0 : 0 };
        tekenVrienden();
    }, () => {});
}
const isOnline = code => vstatus[code] && Date.now() + tijdVerschil - vstatus[code].gezien < ONLINE_MS;

async function voegVriendToe(tekst) {
    const code = String(tekst || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[2-9A-HJ-NP-Z]{8}$/.test(code)) return '❌ A friend code has 8 letters and numbers, like K7QM-R4XT.';
    if (code === mijnVriendcode()) return '😄 That\'s YOUR code! Give it to a friend.';
    if (vr.lijst.some(f => f.c === code)) return '✅ Already your friend.';
    if (vr.lijst.length >= MAX_VRIENDEN) return `❌ Max ${MAX_VRIENDEN} friends.`;
    let v = null;
    try { v = (await db.ref(`fc/${code}`).once('value')).val(); } catch (e) { return '📡 The server did not answer.'; }
    if (!v) return '❓ Nobody has that code (yet). Ask your friend to open 👥 FRIENDS once.';
    vr.lijst.push({ c: code, n: v.n, i: v.i, kd: v.i < ICOON_START });   // 🏰 Kingdom Defense-vrienden mogen nu ook (je ziet dan dat ze KD spelen)
    bewaarVrienden(); kijkNaarVriend(code);
    return `🎉 ${bijnaam(v.n)} is now your friend! Ask them to add your code too.`;
}
function verwijderVriend(code) { vr.lijst = vr.lijst.filter(f => f.c !== code); bewaarVrienden(); tekenVrienden(); }

/** 📨 uitnodigen: eerst een kamer maken (als je er nog geen hebt), dan de kamercode sturen */
async function nodigUit(code) {
    if (!isOnline(code)) return vriendMelding('💤 Your friend is offline.');
    if (!kamerCode) await maakKamer();
    if (!kamerCode || !isHost) return vriendMelding('❌ Only the host of a room can invite.');
    try {
        await db.ref(`inv/${code}/${mijnVriendcode()}`).set({ r: kamerCode, n: vr.profiel.n, i: vr.profiel.i, t: fb.database.ServerValue.TIMESTAMP });
        vriendMelding(`📨 Invite sent! Room ${kamerCode} is waiting.`);
    } catch (e) { vriendMelding('❌ The invite could not be sent.'); }
}
function krijgUitnodiging(van, v) {
    const vriend = vr.lijst.find(f => f.c === van);
    const oud = !v || Date.now() + tijdVerschil - (Number(v.t) || 0) > UITNODIGING_MS;
    if (oud || (vriend && vriend.kd) || !/^[A-Z]{4}$/.test(v.r || '') || !(Number(v.i) >= ICOON_START)) { db.ref(`inv/${mijnVriendcode()}/${van}`).remove().catch(() => {}); return; }   // (oud, of uit Kingdom Defense: die negeren we)
    uitnodigingen = uitnodigingen.filter(u => u.van !== van).concat([{ van, kamer: v.r, n: v.n, i: v.i, vriend: !!vriend }]);
    geluid('powerup');
    if (typeof toonBanner === 'function') toonBanner('📨 PARTY INVITE!', `${bijnaam(v.n)} WANTS TO PLAY WITH YOU`);
    toonUitnodiging();
}
function toonUitnodiging() {
    const u = uitnodigingen[uitnodigingen.length - 1], vak = document.getElementById('uitnodigingVak');
    if (!u) { vak.classList.add('verborgen'); return; }
    vak.innerHTML = `${(typeof mmProfiel === 'function' ? mmProfiel(icoonVan(u.i)) : icoonVan(u.i))} <b>${bijnaam(u.n)}</b> invites you to their party! <button id="uitJa">${u.vriend ? '✅ JOIN' : '➕ ADD FRIEND & JOIN'}</button><button id="uitNee">✖</button>`;
    vak.classList.remove('verborgen');
    const weg = () => { db.ref(`inv/${mijnVriendcode()}/${u.van}`).remove().catch(() => {}); uitnodigingen = uitnodigingen.filter(x => x !== u); toonUitnodiging(); };
    document.getElementById('uitNee').addEventListener('click', e => { e.stopPropagation(); weg(); });
    document.getElementById('uitJa').addEventListener('click', e => {
        e.stopPropagation();
        if (gestart) { toonPopup('Finish or LEAVE your game first, then join!', '#fde047'); return; }
        weg();
        if (!u.vriend) voegVriendToe(u.van).then(() => tekenVrienden());   // ➕ (je kunt hem nu ook uitnodigen)
        if (typeof partyJoin === 'function') partyJoin(u.kamer, bijnaam(u.n));   // 🎉 je blijft in de lobby (party.js)
        else { toonTab('online'); document.getElementById('codeInvoer').value = u.kamer; doeMee(); }
    });
}
function vriendMelding(t) { const el = document.getElementById('vriendMelding'); if (el) el.textContent = t; }

// ---------------------------------------------------------------------
// 🖥️ het vrienden-paneel in het ONLINE-scherm
// ---------------------------------------------------------------------
(() => {
    const online = document.getElementById('tab-online');
    const paneel = document.createElement('div');
    paneel.className = 'onlineVak paneel'; paneel.id = 'vriendenPaneel';
    online.insertBefore(paneel, document.getElementById('lobbyStatus'));
    const toast = document.createElement('div'); toast.id = 'uitnodigingVak'; toast.className = 'verborgen'; document.body.appendChild(toast);
    const stijl = document.createElement('style');
    stijl.textContent = `#vriendenPaneel { margin-top: 10px; max-width: 520px; } #vriendenPaneel h3 { margin: 0; font-family: 'Orbitron'; letter-spacing: 3px; color: #a78bfa; }
        .vriendRij { display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 8px; background: rgba(15, 23, 42, 0.6); margin: 3px 0; }
        .vriendRij .naam { flex: 1; text-align: left; } .stip { width: 9px; height: 9px; border-radius: 50%; background: #475569; } .stip.aan { background: #4ade80; box-shadow: 0 0 6px #4ade80; }
        #vriendenPaneel button.klein, #uitnodigingVak button { font-family: 'Orbitron'; font-size: 11px; background: #1e293b; color: #f1f5f9; border: 1px solid #475569; border-radius: 8px; padding: 5px 10px; cursor: pointer; }
        #vriendenPaneel select, #vriendenPaneel input { font-family: 'Orbitron'; background: #0f172a; color: #f1f5f9; border: 1px solid #475569; border-radius: 8px; padding: 5px; }
        .icoonKeuze { display: flex; flex-wrap: wrap; gap: 3px; justify-content: center; max-width: 440px; } .icoonKeuze span { cursor: pointer; padding: 3px; border-radius: 6px; font-size: 20px; } .icoonKeuze span.aan { background: #7c3aed; }
        #uitnodigingVak { position: fixed; top: 70px; left: 50%; transform: translateX(-50%); z-index: 95; box-shadow: 0 0 30px rgba(167, 139, 250, 0.7); background: rgba(2, 6, 23, 0.92); border: 2px solid #a78bfa; border-radius: 14px; padding: 10px 14px; display: flex; gap: 8px; align-items: center; font-family: 'Rajdhani', sans-serif; font-size: 16px; color: #f1f5f9; }
        #uitnodigingVak.verborgen { display: none; } #vriendMelding { color: #fde047; font-size: 14px; min-height: 18px; }`;
    document.head.appendChild(stijl);
    tekenVrienden();
    if (vr.profiel) setTimeout(startVrienden, 4000);   // heb je al een profiel? dan laat je zien dat je online bent
})();
function tekenVrienden() {
    const p = document.getElementById('vriendenPaneel'); if (!p) return;
    if (!vr.profiel) {   // eerst een profiel maken (alleen woordblokjes: zo kan niemand een echte naam typen)
        p.innerHTML = `<h3>👥 FRIENDS</h3><div style="color:#94a3b8;font-size:14px">Make your robot profile. Your name is made from word blocks (no real names, no chat).</div>
            <div><select id="nk1">${BIJNAAM_1.map((w, i) => `<option value="${i}">${w}</option>`).join('')}</select>
            <select id="nk2">${BIJNAAM_2.map((w, i) => w === 'Devs' ? '' : `<option value="${i}" ${w === 'Robot' ? 'selected' : ''}>${w}</option>`).join('')}</select>
            <select id="nk3"><option value="00">-</option>${Array.from({ length: 100 }, (_, i) => `<option value="${i}">${i}</option>`).join('')}</select></div>
            <div class="icoonKeuze">${RA_ICONEN.map((ic, i) => `<span data-icoon="${i + ICOON_START}" class="${i + ICOON_START === kiesIcoon ? 'aan' : ''}">${ic}</span>`).join('')}</div>
            <button class="knop" id="profielKlaar">✅ MAKE PROFILE</button>`;
        p.querySelectorAll('[data-icoon]').forEach(s => s.addEventListener('click', e => { e.stopPropagation(); kiesIcoon = Number(s.dataset.icoon); p.querySelectorAll('[data-icoon]').forEach(x => x.classList.toggle('aan', x === s)); }));
        p.querySelectorAll('select').forEach(s => s.addEventListener('click', e => e.stopPropagation()));
        document.getElementById('profielKlaar').addEventListener('click', e => {
            e.stopPropagation();
            if (document.getElementById('nk1').value === '30' && document.getElementById('nk2').value === '33') { document.getElementById('nk2').value = '19'; alert('🚫 That word combination is not allowed. Pick another word!'); }
            vr.profiel = { n: `${document.getElementById('nk1').value}.${document.getElementById('nk2').value}.${document.getElementById('nk3').value}`, i: kiesIcoon };
            bewaarVrienden(); tekenVrienden(); startVrienden();
        });
        return;
    }
    p.innerHTML = `<h3>👥 FRIENDS</h3>
        <div>${(typeof mmProfiel === 'function' ? mmProfiel(icoonVan(vr.profiel.i)) : icoonVan(vr.profiel.i))} <b>${bijnaam(vr.profiel.n)}</b> • your friend code: <b style="color:#fde047;letter-spacing:2px">${mooi(mijnVriendcode())}</b></div>
        <div><input id="vriendInvoer" maxlength="9" placeholder="FRIEND CODE" autocomplete="off" spellcheck="false"> <button class="klein" id="vriendToevoegen">➕ ADD</button></div>
        <div id="vriendMelding">${vriendenKlaar ? '' : '📡 connecting...'}</div>
        <div>${vr.lijst.length ? vr.lijst.map(f => `<div class="vriendRij"><span class="stip ${isOnline(f.c) ? 'aan' : ''}"></span><span>${(typeof mmProfiel === 'function' ? mmProfiel(icoonVan(f.i)) : icoonVan(f.i))}</span><span class="naam">${bijnaam(f.n)}</span>
            ${isOnline(f.c) ? (f.kd || f.i < ICOON_START ? '<small style="color:#fde047">🏰 playing Kingdom Defense</small>' : `<button class="klein" data-uitnodig="${f.c}">📨 INVITE</button>`) : '<small style="color:#64748b">offline</small>'}<button class="klein" data-wegvriend="${f.c}">🗑️</button></div>`).join('')
            : '<div style="color:#64748b;font-size:14px">No friends yet. Give your code to a friend, and add theirs!</div>'}</div>`;
    const inv = document.getElementById('vriendInvoer');
    inv.addEventListener('click', e => e.stopPropagation());
    inv.addEventListener('keydown', e => e.stopPropagation());
    document.getElementById('vriendToevoegen').addEventListener('click', async e => { e.stopPropagation(); vriendMelding('...'); const m = await voegVriendToe(inv.value); tekenVrienden(); vriendMelding(m); });
    p.querySelectorAll('[data-uitnodig]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); nodigUit(k.dataset.uitnodig); }));
    p.querySelectorAll('[data-wegvriend]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); verwijderVriend(k.dataset.wegvriend); }));
}
