// 🟢 M&M ONLINE-TELLER + 🧪 BOB TEST-ALLES (gedeeld door alle M&M-games, staat helemaal bovenaan in <head>)
// • Zolang je speelt, staat er in Firebase bij presence/<willekeurig ID> een labeltje, bijv. 'g:ra' (Robot Arena).
//   Nooit een naam! Sluit je de game, dan haalt Firebase het vanzelf weg. Zo telt de Dev Hub wie er nu speelt.
//   (Kingdom Defense deed dit al: daar staat 'play', 'event' enz. Daarom doet dit bestand niets in KD.)
// • Met ?bobtest=1 (de test-alles-knop in de Dev Hub) meldt de game zich niet, maar vertelt hij
//   na het opstarten of er fouten waren.
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '';
    if (!/^(ra|kd|sn|ag|bl|mc|mw|cr|bb)$/.test(GAME)) return;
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

    // 📝 AUTOMATISCHE PATCH NOTES: elke game heeft een bestandje patchnotes.json (de nieuwste update bovenaan).
    //    Na een update zie je één keer "WHAT'S NEW". Nieuwe spelers krijgen pas een popup bij de VOLGENDE update.
    setTimeout(() => {
        if (window.__bobtest) return;
        fetch('patchnotes.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => {
            const n = d && Array.isArray(d.notes) && d.notes[0]; if (!n || !n.id || !n.text) return;
            const sleutel = 'mm_pn_' + GAME; let gezien = null; try { gezien = localStorage.getItem(sleutel); } catch (e) { return; }
            if (gezien === String(n.id)) return;
            try { localStorage.setItem(sleutel, String(n.id)); } catch (e) { /* */ }
            if (gezien === null) return;   // (nieuwe speler)
            const el = document.createElement('div');
            el.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(3,2,10,.8);display:flex;align-items:center;justify-content:center;padding:16px;font:500 16px system-ui,sans-serif';
            const doos = document.createElement('div');
            doos.style.cssText = 'background:linear-gradient(160deg,#1e1045,#0b0820);color:#fff;border:2px solid #a855f7;border-radius:18px;padding:20px 22px;max-width:460px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.6)';
            const h = document.createElement('h2'); h.textContent = "📝 WHAT'S NEW" + (n.version ? ' • v' + n.version : ''); h.style.cssText = 'margin:0 0 4px;font:900 22px system-ui,sans-serif;letter-spacing:1px';
            const k = document.createElement('small'); k.textContent = (n.date ? new Date(n.date).toLocaleDateString() : ''); k.style.color = '#a0a0c0';
            const t = document.createElement('div'); t.textContent = n.text; t.style.cssText = 'white-space:pre-wrap;margin:12px 0 16px;line-height:1.5';
            const b = document.createElement('button'); b.type = 'button'; b.textContent = 'COOL! ✔';
            b.style.cssText = 'border:0;border-radius:999px;padding:10px 22px;font:800 15px system-ui,sans-serif;color:#fff;cursor:pointer;background:linear-gradient(90deg,#a855f7,#ec4899)';
            b.addEventListener('click', () => el.remove());
            doos.append(h, k, t, b); el.appendChild(doos); document.body.appendChild(el);
        }).catch(() => {});
    }, 2500);

    // 👥 M&M FRIENDS in elke game: meldingen (uitnodigingen + reacties), een 👥-paneel met je vrienden,
    //    met één klik in de kamer van je vriend (Robot Arena + Kingdom Defense), en je M&M Level voor beloningen.
    //    Alleen als je ☁️ Cloud Save aan hebt met je M&M Account-code (en je profiel op m-m-account.vercel.app hebt opgeslagen).
    //    Geen namen of chat: de server stuurt alleen getallen, wij maken er de woordblokjes-naam van.
    (() => {
        const SLEUTELS = { ra: 'robotarena_cloudcode', kd: 'kingdom_defense_cloud_code', sn: 'sn_cloud', ag: 'ag_cloud', bl: 'blokkenland_cloud', mc: 'mc_cloud', mw: 'mmworld_code', cr: 'mmcards_cloud', bb: 'bobsbrawl_cloud' };
        const N1 = ['Turbo', 'Brave', 'Mega', 'Super', 'Sneaky', 'Golden', 'Frosty', 'Fire', 'Shadow', 'Lucky', 'Royal', 'Cosmic', 'Pixel', 'Thunder', 'Silent', 'Crazy', 'Epic', 'Tiny', 'Giant', 'Ninja', 'Rocket', 'Iron', 'Crystal', 'Laser', 'Magic', 'Speedy', 'Mighty', 'Happy', 'Wild', 'Atomic', 'Play', 'Fly'];
        const N2 = ['Blob', 'Knight', 'Tower', 'Dragon', 'Wizard', 'Archer', 'Cannon', 'Ranger', 'Bob', 'King', 'Queen', 'Builder', 'Slayer', 'Popper', 'Hero', 'Guard', 'Titan', 'Sniper', 'Tesla', 'Robot', 'Golem', 'Ghost', 'Fox', 'Panda', 'Tiger', 'Falcon', 'Shark', 'Comet', 'Storm', 'Legend', 'Pro', 'dron', 'Devs', 'Boy'];
        const IC = ['🤖', '🐉', '🦄', '🐱', '🐶', '🦊', '🐼', '🐸', '🦁', '🐧', '👑', '🛡️', '❄️', '🔥', '⚡', '🌈', '🚀', '🌟', '🎮', '👻', '🎃'];
        const GAMES = { ra: ['🤖', 'Robot Arena', 'https://robotarena-phi.vercel.app'], kd: ['🏰', 'Kingdom Defense', 'https://kingdom-devense.vercel.app'], sn: ['👻', '6 Spooky Nights', 'https://6-spooky-nights.vercel.app'], ag: ['🕹️', 'Arcade Guessing Game', 'https://arcade-guessing-game-ten.vercel.app'], bl: ['🧱', 'Blokkenland', 'https://blokkenland.vercel.app'], mc: ['🏙️', 'M&M City', 'https://m-m-city.vercel.app'], mw: ['🌐', 'M&M World', 'https://m-m-server-world.vercel.app'], cr: ['🎴', 'M&M Cards', 'https://m-m-cards.vercel.app'], mu: ['🎵', 'M&M Music', 'https://m-m-music.vercel.app'], site: ['🪪', 'M&M Account', 'https://m-m-account.vercel.app'] , bb: ['🥊', "Bob's Brawl", 'https://bobs-brawl.vercel.app'] };
        // 🎵 "nu speelt" in M&M Music: de server geeft alleen een liedjes-nummer, de titel halen we 1x op
        let muTitels = null, muBezig = false;
        const muTitel = id => { if (!muTitels && !muBezig) { muBezig = true; fetch('https://m-m-music.vercel.app/titels.json').then(r => r.json()).then(j => { muTitels = j; try { tekenPaneel(); } catch (e) { /* */ } }).catch(() => {}); } return muTitels && muTitels[id] ? muTitels[id][0] + ' ' + muTitels[id][1] : ''; };
        const REACTIES = ['👍 GG!', '🔥 Nice!', '😂 Haha!', '🎴 Cool card!', '🏆 Congrats!', '🤝 Team up?', '👋 Hi!', '😮 Wow!', '💪 Rematch!', '🌙 Good night!'];
        const STATUSSEN = ['', '🎮 Ready to play!', '😴 Taking a break', '🏆 Hunting records', '🎴 Collecting cards', '🤝 Looking for a team', '📚 Homework first', '🔥 On a win streak', '🎉 Having fun', '🛠️ Building something', '🌙 Night owl'];
        const naam = n => { const [a, b, c] = String(n || '').split('.'); return N1[a] && N2[b] ? N1[a] + N2[b] + (c === '00' ? '' : Number(c)) : 'A friend'; };
        const seizoen = i => `C${Math.floor(i / 4) + 1}S${i % 4 + 1}`;
        const code = () => { try { const c = String(localStorage.getItem(SLEUTELS[GAME]) || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 12 ? c : ''; } catch (e) { return ''; } };
        const gezien = new Set(JSON.parse(sessionStorage.getItem('mm_vr_gezien') || '[]'));
        let wachtTot = 0, laatste = null, laatsteKamer = '';
        const vraag = body => fetch('https://kingdom-devense.vercel.app/api/cloud-save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json().then(j => ({ ok: r.ok, ...j }))).catch(() => null);
        // 🏠 KAMERS: Robot Arena, Kingdom Defense en Bob's Brawl hebben kamers waar vrienden in kunnen
        /* global kamerCode, isHost, maakKamer, doeMee, game, NET, hostKamer, joinKamer, G */
        const KAMER = {
            ra: { mijn: () => (typeof kamerCode !== 'undefined' && kamerCode && typeof isHost !== 'undefined' && isHost) ? kamerCode : '', maak: async () => { if (typeof maakKamer === 'function') await maakKamer(); return KAMER.ra.mijn(); },
                join: c => { const i = document.getElementById('codeInvoer'); if (!i || typeof doeMee !== 'function') return false; i.value = c; doeMee(); return true; } },
            kd: { mijn: () => (typeof game !== 'undefined' && game.net && game.net.isOnline && game.net.role === 'host') ? game.net.code : '', maak: async () => { if (typeof game === 'undefined' || !game.net) return ''; if (!game.net.isOnline) await game.net.createRoom('coop'); return KAMER.kd.mijn(); },
                join: c => { if (typeof game === 'undefined' || !game.net) return false; game.net.joinRoom(c); return true; } },
            // 🥊 Bob's Brawl: online-kamer (Duo of 1v1 Duel)
            bb: { mijn: () => (typeof NET !== 'undefined' && NET.rol === 'host' && NET.code) ? NET.code : '', maak: async () => { if (typeof hostKamer !== 'function') return ''; if (!(typeof NET !== 'undefined' && NET.rol === 'host')) await hostKamer(); return KAMER.bb.mijn(); },
                join: c => { if (typeof joinKamer !== 'function') return false; joinKamer(c); return true; } }
        };
        const kamer = KAMER[GAME];
        // 🔗 kwam je via een "JOIN"-knop? (?mmjoin=ABCD) dan doen we na het opstarten mee in die kamer
        const joinCode = (location.search.match(/[?&]mmjoin=([A-Z]{4})/i) || [])[1];
        if (joinCode && kamer) setTimeout(() => { try { if (kamer.join(joinCode.toUpperCase())) toon('', `🚪 Joining your friend's room ${joinCode.toUpperCase()}...`); } catch (e) { /* */ } }, 6000);

        function doos() {
            let d = document.getElementById('mmVriendMeldingen');
            if (!d) { d = document.createElement('div'); d.id = 'mmVriendMeldingen'; d.style.cssText = 'position:fixed;left:14px;bottom:64px;z-index:2147483000;display:flex;flex-direction:column;gap:8px;max-width:min(380px,92vw);font:600 15px system-ui,sans-serif'; document.body.appendChild(d); }
            return d;
        }
        const knop = (ouder, label, kleur, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = `border:0;border-radius:999px;padding:6px 12px;font:700 13px system-ui,sans-serif;cursor:pointer;color:#fff;background:${kleur}`; b.addEventListener('click', fn); ouder.appendChild(b); return b; };
        // 🙂 AVATAR i.p.v. emoji: staat iemands avatar AAN (op m-m-account), dan tekenen we die. Anders gewoon de emoji.
        let avLaden = null;
        const laadAvatar = () => avLaden || (avLaden = new Promise(ok => { if (window.mmAvatarSvg) return ok(); const sc = document.createElement('script'); sc.src = 'https://m-m-account.vercel.app/js/mmavatar.js'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); }));
        const heeftAvatar = p => !!(p && Array.isArray(p.a) && p.a[7]);
        function gezicht(p, maat = 24) {   // een <span> met de avatar (als die aan staat en geladen is) of de emoji
            const sp = document.createElement('span'); sp.style.cssText = `display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-right:6px;min-width:${maat}px`;
            if (heeftAvatar(p) && window.mmAvatarSvg) { try { sp.innerHTML = window.mmAvatarSvg(p.a.map(x => Number(x) || 0), maat); return sp; } catch (e) { /* */ } }   // (alleen getallen → veilig)
            sp.textContent = IC[p && p.i] || '🎮'; return sp;
        }
        function toon(id, tekst, game, van, r, wie) {
            const m = document.createElement('div');
            m.style.cssText = 'background:linear-gradient(90deg,#3b0764,#0c4a6e);color:#fff;border:2px solid #a855f7;border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.5);display:flex;gap:8px;align-items:center;flex-wrap:wrap';
            if (wie) m.appendChild(gezicht(wie, 30));
            const t = document.createElement('span'); t.style.flex = '1'; t.textContent = tekst; m.appendChild(t);
            const weg = () => { m.remove(); if (van) vraag({ action: 'mfclear', code: code(), from: van }); };
            if (game) knop(m, '▶ JOIN', '#a855f7', () => {
                if (game === GAME) { if (r && kamer) kamer.join(r); }
                else window.open(GAMES[game][2] + (r ? '?mmjoin=' + r : ''), '_blank', 'noopener');
                weg();
            });
            knop(m, '✕', '#334155', weg);
            doos().appendChild(m);
            setTimeout(() => m.remove(), 60000);
        }
        async function kijk() {
            const c = code();
            if (!c || document.hidden || Date.now() < wachtTot) return;
            if (kamer) { const k = kamer.mijn() || ''; if (k !== laatsteKamer || k) { laatsteKamer = k; vraag({ action: 'mfroom', code: c, r: k }); } }   // (zolang je in een kamer zit elke keer, anders vergeet de server hem na 5 min)   // (🏠 je vrienden zien in welke kamer je zit)
            const r = await vraag({ action: 'mfme', code: c, game: GAME });
            if (!r || !r.card) { wachtTot = Date.now() + 5 * 60000; return; }   // (geen M&M Friends-kaartje: pas over 5 minuten weer kijken)
            laatste = r;
            if ([r.card, ...(r.friends || [])].some(heeftAvatar)) await laadAvatar();   // (de avatar-tekenaar pas laden als iemand een avatar heeft)
            // ⭐ je M&M Level voor de game (beloningen!)
            window.mmAccount = { level: Number(r.card.l) || 1, dev: !!r.card.dv, og: (r.card.sz || []).length ? Math.min(...r.card.sz) : null };
            try { dispatchEvent(new CustomEvent('mmaccount', { detail: window.mmAccount })); } catch (e) { /* */ }
            tekenKnop(); if (paneel && paneel.style.display !== 'none') tekenPaneel();
            const vriend = van => (r.friends || []).find(f => f.c === van) || {};
            (r.invites || []).forEach(u => { const id = 'i' + u.from + u.t; if (gezien.has(id) || !GAMES[u.g]) return; gezien.add(id);
                const v = vriend(u.from); toon(id, `${naam(v.n)} wants to play ${GAMES[u.g][0]} ${GAMES[u.g][1]} together!${u.r ? ` (room ${u.r})` : ''}`, u.g, u.from, u.r, v); });
            (r.reactions || []).forEach(x => { const id = 'r' + x.from + x.t; if (gezien.has(id) || !REACTIES[x.e]) return; gezien.add(id);
                const v = vriend(x.from); toon(id, `${naam(v.n)}: ${REACTIES[x.e]}`, null, x.from, undefined, v); });
            try { sessionStorage.setItem('mm_vr_gezien', JSON.stringify([...gezien].slice(-50))); } catch (e) { /* */ }
        }
        // 👥 HET PANEEL: je M&M Friends bekijken en uitnodigen, zonder de game te verlaten
        let knopEl = null, paneel = null;
        function tekenKnop() {
            if (knopEl || !laatste) return;
            knopEl = document.createElement('button'); knopEl.type = 'button'; knopEl.id = 'mmVriendKnop'; knopEl.title = 'M&M Friends';
            knopEl.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483000;width:42px;height:42px;border-radius:50%;border:2px solid #a855f7;background:#1e1b4b;color:#fff;font-size:20px;cursor:pointer;opacity:.85;box-shadow:0 4px 14px rgba(0,0,0,.5)';
            knopEl.textContent = '👥';
            knopEl.addEventListener('click', () => { if (!paneel) maakPaneel(); paneel.style.display = paneel.style.display === 'none' ? 'block' : 'none'; if (paneel.style.display === 'block') tekenPaneel(); });
            document.body.appendChild(knopEl);
            const teller = () => { const on = (laatste.friends || []).filter(f => f.on).length; knopEl.textContent = on ? `👥${on}` : '👥'; if (heeftAvatar(laatste.card) && window.mmAvatarSvg) { knopEl.textContent = ''; knopEl.append(gezicht(laatste.card, 30)); if (on) knopEl.append(String(on)); knopEl.style.display = 'flex'; knopEl.style.alignItems = 'center'; knopEl.style.justifyContent = 'center'; knopEl.style.padding = '0'; } knopEl.style.width = on ? '56px' : '42px'; knopEl.style.borderRadius = '999px'; knopEl.style.fontSize = on ? '15px' : '20px'; };
            teller(); setInterval(() => laatste && teller(), 5000);
        }
        function maakPaneel() {
            paneel = document.createElement('div'); paneel.id = 'mmVriendPaneel';
            paneel.style.cssText = 'display:none;position:fixed;left:14px;bottom:64px;z-index:2147483001;width:min(360px,92vw);max-height:70vh;overflow:auto;background:#120d26;color:#fff;border:2px solid #a855f7;border-radius:16px;padding:12px;font:600 14px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.6)';
            document.body.appendChild(paneel);
            addEventListener('keydown', e => { if (e.key === 'Escape' && paneel) paneel.style.display = 'none'; });
        }
        function tekenPaneel() {
            if (!paneel || !laatste) return;
            paneel.innerHTML = '';
            const kop = document.createElement('div'); kop.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px';
            kop.innerHTML = '<b style="font-size:16px">👥 M&M FRIENDS</b>'; knop(kop, '✕', '#334155', () => { paneel.style.display = 'none'; }); paneel.appendChild(kop);
            const vr = (laatste.friends || []).filter(f => !f.gone).sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0));
            if (!vr.length) { const p = document.createElement('p'); p.textContent = 'No M&M Friends yet. Add them on m-m-account.vercel.app!'; paneel.appendChild(p); }
            vr.forEach(f => {
                const rij = document.createElement('div'); rij.style.cssText = 'background:#0b0820;border:1px solid #2e2552;border-radius:12px;padding:8px 10px;margin-bottom:6px';
                const t = document.createElement('div');
                t.append(gezicht(f, 30), `${naam(f.n)} • ⭐ ${Number(f.l) || 1}${f.dv ? ' • 💻 DEV' : ''}`); t.style.cssText = 'font-weight:800;display:flex;align-items:center'; rij.appendChild(t);
                const s = document.createElement('div'); s.style.cssText = 'font-size:12px;color:#a0a0c0;margin:2px 0 6px';
                s.textContent = [f.on ? `🟢 ${f.g && GAMES[f.g] ? (f.g === 'site' ? 'online' : f.g === 'mu' ? 'listening to ' + (muTitel(f.ms) || 'M&M Music') : 'playing ' + GAMES[f.g][1]) : 'online'}${f.r2 ? ' (room ' + f.r2 + ')' : ''}` : '⚫ offline', STATUSSEN[f.st] || '', f.fg && GAMES[f.fg] ? '⭐ loves ' + GAMES[f.fg][1] : '', (f.sz || []).length ? '🏅 OG since ' + seizoen(Math.min(...f.sz)) : ''].filter(Boolean).join(' • ');
                rij.appendChild(s);
                const k = document.createElement('div'); k.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
                if (f.mutual) knop(k, `🎮 INVITE to ${GAMES[GAME][1]}`, '#a855f7', async e => {
                    e.target.disabled = true; let r = '';
                    if (kamer) { try { r = kamer.mijn() || await kamer.maak(); } catch (x) { r = ''; } }   // (eerst een kamer maken, dan kan je vriend er met één klik in)
                    const a = await vraag({ action: 'mfinvite', code: code(), to: f.c, game: GAME, r });
                    toon('', a && a.ok ? `📨 Invite sent to ${naam(f.n)}!${r ? ` Room ${r} is waiting.` : ''}` : `❌ ${(a && a.error) || 'Could not send'}`);
                    setTimeout(() => { e.target.disabled = false; }, 5000);
                });
                if (f.on && f.r2 && f.g && GAMES[f.g]) knop(k, `🚪 JOIN ROOM ${f.r2}`, '#0e7490', () => { if (f.g === GAME && kamer) kamer.join(f.r2); else window.open(GAMES[f.g][2] + '?mmjoin=' + f.r2, '_blank', 'noopener'); });
                if (f.mutual) knop(k, '👍 GG!', '#334155', async () => { const a = await vraag({ action: 'mfreact', code: code(), to: f.c, e: 0 }); toon('', a && a.ok ? `✅ Sent 👍 GG! to ${naam(f.n)}` : '❌ Could not send'); });
                if (!f.mutual) { const w = document.createElement('small'); w.textContent = "⏳ hasn't added you yet"; w.style.color = '#a0a0c0'; k.appendChild(w); }
                rij.appendChild(k); paneel.appendChild(rij);
            });
            const a = document.createElement('a'); a.href = 'https://m-m-account.vercel.app'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '🪪 Open my M&M Account ▶'; a.style.cssText = 'display:block;text-align:center;color:#22d3ee;margin-top:6px';
            paneel.appendChild(a);
        }
        window.mmVriendenKijk = kijk;   // (voor Bob de testbot)
        window.mmVrienden = { data: () => laatste, naam, icoon: i => IC[i] || '🎮', gezicht, vraag, code };   // (🎴 M&M Cards gebruikt dit voor ruilen en vriendengevechten)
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
            if (GAME === 'bb') return typeof G !== 'undefined' && G && G.mode ? 'M' + String(G.mega ? 'meg' : G.mode).slice(0, 3) : 'L';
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
