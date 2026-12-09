// 🤖 BOB, JE DEV-ASSISTENT: in ALLE M&M-games, in het dev-paneel (zelfde bestand in elke game: houd ze gelijk!)
// Hij doet dezelfde checks als op de Dev Hub (server, sites, bugs, versies, gifts, live, economie, shops, to-do, wat komt er)
// en hij kan nu ook dingen DOEN:
//   "bob zet het rift event aan"  → start die live show voor iedereen (over 4 minuten, net als de SHOW REMOTE)
//   "maak bij to do: nieuwe map"  → zet een idee op het ✅ TO-DO-bord
// 🔒 Alles gaat via de portier (de server) met jouw dev-code + pin. Zonder die twee kan niemand iets.
(() => {
    if (window.bobDevOpen) return;
    const DOORMAN = 'https://kingdom-devense.vercel.app/api/cloud-save';
    const SPEL = { ra: '🤖 Robot Arena', kd: '🏰 Kingdom Defense', sn: '👻 6 Spooky Nights', ag: '🕹️ Arcade', bl: '🧱 Blokkenland' };
    const GELD = { ra: '⚙️ bolts', kd: '🤖 BobCoins', sn: '🍬 candy', ag: '🎟️ tickets', bl: '🪙 coins' };
    const SITES = [['🤖 Robot Arena', 'https://robotarena-phi.vercel.app'], ['🏰 Kingdom Defense', 'https://kingdom-devense.vercel.app'], ['👻 6 Spooky Nights', 'https://6-spooky-nights.vercel.app'], ['🕹️ Arcade', 'https://arcade-guessing-game-ten.vercel.app'], ['🧱 Blokkenland', 'https://blokkenland.vercel.app'], ['🏙️ M&M City', 'https://m-m-city.vercel.app'], ['🌐 Website', 'https://m-m-studios.vercel.app']];
    const SHOWS = [['rift', '🌀 EP 1: THE RIFT'], ['frozen', '❄️ EP 2: THE FROZEN CORE'], ['mothership', '👽 EP 3: THE MOTHERSHIP'], ['finale', '👑 EP 4: THE FINAL BATTLE'], ['glitchwake', '👾 EP 5: THE GLITCH AWAKENS'], ['crash', '🏙️ EP 6: SYSTEM CRASH'], ['codewave', '🌊 EP 7: THE CODE WAVE'], ['reboot', '🔄 EP 8: THE REBOOT'], ['message', '📡 EP 9: THE MESSAGE'], ['timecollapse', '⏳ EP 10: TIME COLLAPSE'], ['unmasked', '🎭 EP 11: UNMASKED'], ['bobvsbob', '👑 EP 12: BOB VS BOB'], ['irisawakens', '👁️ EP 13: IRIS AWAKENS'], ['deletemode', '🗑️ EP 14: DELETE MODE'], ['servercore', '🖥️ EP 15: THE SERVER CORE'], ['rebootiris', '💙 EP 16: REBOOT IRIS']];
    const SHOW_WOORD = { rift: /rift|rify|rif\b/, frozen: /frozen|froz|ijs|core/, mothership: /mother|moeder|ufo|ship/, finale: /final|finale|battle/, glitchwake: /glitch/, crash: /crash/, codewave: /code ?wave|golf/, reboot: /^reboot|reboot(?! iris)/, message: /message|bericht/, timecollapse: /time|tijd/, unmasked: /unmask|masker/, bobvsbob: /bob ?vs ?bob|bob tegen bob/, irisawakens: /iris awak|iris wordt/, deletemode: /delete/, servercore: /server ?core/, rebootiris: /reboot ?iris/ };
    let dev = null; try { dev = JSON.parse(sessionStorage.getItem('mmbobdev') || 'null'); } catch (e) { /* */ }

    async function vraag(actie, extra = {}, metDev = true) {   // 📮 een vraag aan de portier
        const r = await fetch(DOORMAN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ action: actie }, extra, metDev && dev ? dev : {})) });
        let d = {}; try { d = await r.json(); } catch (e) { /* */ }
        if (!r.ok) throw new Error(d.error || ('Error ' + r.status));
        return d;
    }

    // ---------- 🪟 het paneel ----------
    const css = document.createElement('style');
    css.textContent = `#bobDev{position:fixed;right:14px;bottom:14px;width:min(380px,calc(100vw - 28px));max-height:min(560px,calc(100vh - 28px));z-index:2147483000;display:none;flex-direction:column;background:#0f172a;border:2px solid #4ade80;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.6);font:14px system-ui,sans-serif;color:#e2e8f0;overflow:hidden}
#bobDev.open{display:flex}#bobDev *{letter-spacing:normal;text-transform:none;font-family:system-ui,sans-serif;box-sizing:border-box}#bobDev .kop{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#14532d;font-weight:800;letter-spacing:1px}#bobDev .kop span{flex:1}
#bobDev button{font:inherit;cursor:pointer;border:0;border-radius:8px;padding:6px 10px;background:#334155;color:#fff;margin:2px}#bobDev button:hover{filter:brightness(1.2)}#bobDev button.ga{background:#16a34a}
#bobDev .log{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:6px;min-height:120px}#bobDev .ber{white-space:pre-wrap;background:#1e293b;padding:8px 10px;border-radius:10px;max-width:92%}#bobDev .ber.jij{align-self:flex-end;background:#1d4ed8}
#bobDev .knoppen{padding:4px 8px;display:flex;flex-wrap:wrap;border-top:1px solid #334155}#bobDev .knoppen button{font-size:12px;padding:4px 8px}
#bobDev .typ{display:flex;gap:6px;padding:8px;border-top:1px solid #334155}#bobDev input{flex:1;min-width:0;font:inherit;padding:7px 9px;border-radius:8px;border:1px solid #475569;background:#020617;color:#fff}
#bobDev .slot{padding:14px;display:grid;gap:8px}#bobDev .slot p{margin:0;color:#94a3b8}`;
    document.head.appendChild(css);
    const paneel = document.createElement('div'); paneel.id = 'bobDev';
    paneel.innerHTML = `<div class="kop">🤖 <span>BOB • DEV ASSISTANT</span><button data-x>✕</button></div><div class="inhoud"></div>`;
    document.body.appendChild(paneel);
    paneel.querySelector('[data-x]').onclick = () => paneel.classList.remove('open');
    ['keydown', 'keyup', 'keypress'].forEach(t => paneel.addEventListener(t, e => e.stopPropagation()));   // (typen in Bob = niet je robot besturen)
    const inhoud = paneel.querySelector('.inhoud');
    let log = null;

    function tekenSlot(fout) {   // 🔒 eerst inloggen met pin + dev-code
        inhoud.style.cssText = '';
        inhoud.innerHTML = `<div class="slot"><p>Hi boss! 🔒 Log in with your <b>6-digit pin</b> and your <b>dev code</b> (same as the Dev Hub).</p><input data-pin type="password" inputmode="numeric" maxlength="6" placeholder="PIN"><input data-code maxlength="14" placeholder="DEV CODE (XXXX-XXXX-XXXX)" autocomplete="off"><button class="ga" data-in>🔓 LOG IN</button><p data-fout style="color:#f87171">${fout || ''}</p></div>`;
        const pin = inhoud.querySelector('[data-pin]'), code = inhoud.querySelector('[data-code]');
        pin.oninput = () => { pin.value = pin.value.replace(/\D/g, '').slice(0, 6); };
        code.oninput = () => { const c = code.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12), s = c.match(/.{1,4}/g); code.value = s ? s.join('-') : ''; };
        const go = async () => {
            dev = { code: code.value, pin: pin.value };
            try { await vraag('devlogin'); try { sessionStorage.setItem('mmbobdev', JSON.stringify(dev)); } catch (e) { /* */ } tekenChat(); }
            catch (e) { dev = null; tekenSlot('❌ ' + e.message); }
        };
        inhoud.querySelector('[data-in]').onclick = go; code.onkeydown = e => { if (e.key === 'Enter') go(); };
        setTimeout(() => pin.focus(), 50);
    }
    function tekenChat() {
        inhoud.style.cssText = 'display:flex;flex-direction:column;flex:1;min-height:0';
        inhoud.innerHTML = `<div class="log"></div><div class="knoppen"></div><div class="typ"><input placeholder='Ask or tell me... ("start the rift event", "add to do: ...")'><button class="ga">➤</button></div>`;
        log = inhoud.querySelector('.log');
        const vak = inhoud.querySelector('.knoppen'), knop = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; vak.appendChild(b); };
        knop('🩺 Check everything', alles); Object.keys(CHECKS).forEach(n => knop(NAMEN[n], () => check(n))); knop('🎬 Start a show', kiesShow); knop('➕ To-do', () => { veld.value = 'add to do: '; veld.focus(); }); knop('🔒 Log out', () => { dev = null; try { sessionStorage.removeItem('mmbobdev'); } catch (e) { /* */ } tekenSlot(); });
        const veld = inhoud.querySelector('input'), stuur = () => { const v = veld.value; veld.value = ''; bobVraag(v); };
        inhoud.querySelector('.typ button').onclick = stuur; veld.onkeydown = e => { if (e.key === 'Enter') stuur(); };
        zeg(`Hi! I'm Bob, your dev assistant 🤖\nI can check everything, and now I can also DO things:\n• "start the rift event" (or "bob zet het rift event aan")\n• "add to do: new map idea" (or "maak bij to do ...")`, [['🩺 CHECK EVERYTHING', alles]]);
        setTimeout(() => veld.focus(), 50);
    }
    function zeg(tekst, knoppen = [], jij = false) {
        if (!log) return null; const b = document.createElement('div'); b.className = 'ber' + (jij ? ' jij' : ''); b.textContent = tekst;
        knoppen.forEach(([t, f]) => { const k = document.createElement('button'); k.textContent = t; k.className = 'ga'; k.style.display = 'block'; k.style.marginTop = '6px'; k.onclick = f; b.appendChild(k); });
        log.appendChild(b); log.scrollTop = 1e6; return b;
    }
    const ok = (goed, t) => (goed ? '✅ ' : '⚠️ ') + t;
    const duur = ms => { if (ms <= 0) return 'NOW!'; const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m ${s % 60}s`; };
    const vandaag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const seizoenStart = i => { if (i <= 0) return new Date(2026, 11, 1); const d = new Date(2027, 0, 3); d.setDate(d.getDate() + Math.round((i - 1) * 24.5)); return d; };
    const seizoenFinale = i => { const d = seizoenStart(i + 1); d.setDate(d.getDate() - 1); d.setHours(19, 0, 0, 0); return d; };
    const laadLive = async () => (await vraag('live', {}, false)).live || {};

    // ---------- 🔍 de checks (dezelfde als op de Dev Hub) ----------
    const CHECKS = {
        async server() { const t = performance.now(); try { await vraag('site', {}, false); const ms = Math.round(performance.now() - t); return { goed: ms < 3000, tekst: `Cloud doorman is online (${ms} ms)${ms >= 3000 ? ', but slow' : ''}.` }; } catch (e) { return { goed: false, tekst: 'The cloud doorman has a problem: ' + e.message }; } },
        async sites() { const uit = []; await Promise.all(SITES.map(async ([n, u]) => { try { await fetch(u, { mode: 'no-cors', cache: 'no-store' }); } catch (e) { uit.push(n); } })); return { goed: !uit.length, tekst: uit.length ? 'NOT reachable: ' + uit.join(', ') : `All ${SITES.length} sites are online.` }; },
        async bugs() {
            const b = (await vraag('reportget')).bugs || []; if (!b.length) return { goed: true, tekst: 'No bugs reported by players. 🎉' };
            const dag = b.filter(x => Date.now() - new Date(x.last) < 86400000).length, top = b.slice().sort((a, c) => c.n - a.n).slice(0, 3).map(x => `• ${SPEL[x.g] || x.g}: ${String(x.m).slice(0, 60)} (${x.f}:${x.l}, ${x.n}×)`).join('\n');
            return { goed: false, tekst: `${b.length} bug(s) in the list, ${dag} seen in the last 24 hours. The biggest:\n${top}` };
        },
        async versies() {
            const v = (await vraag('versions')).versions || {}, rij = Object.entries(v).filter(([, x]) => x && x.date), zonder = Object.keys(v).filter(k => !(v[k] && v[k].date));
            const oud = rij.sort((a, c) => new Date(a[1].date) - new Date(c[1].date))[0], dagen = oud ? Math.floor((Date.now() - new Date(oud[1].date)) / 86400000) : 0;
            return { goed: !zonder.length, tekst: `${rij.length} sites have version info${zonder.length ? ', missing: ' + zonder.join(', ') : ''}.${oud ? ` Longest without update: ${oud[0]} (${dagen} days).` : ''}` };
        },
        async gifts() {
            const g = (await vraag('giftlist')).gifts || [], actief = g.filter(x => !x.off && x.left > 0), bijna = actief.filter(x => x.uses >= 3 && x.left <= Math.max(1, x.uses * 0.1)), snel = actief.filter(x => x.expires && new Date(x.expires) - Date.now() < 3 * 86400000);
            const w = [bijna.length && `${bijna.length} almost used up`, snel.length && `${snel.length} expire within 3 days`].filter(Boolean);
            return { goed: !w.length, tekst: `${actief.length} gift card(s) still active, used ${g.reduce((a, x) => a + (x.used || 0), 0)}× in total.${w.length ? ' Careful: ' + w.join(', ') + '.' : ''}` };
        },
        async live() {
            const l = await laadLive(), nu = new Date(), regels = [], w = [], dicht = Object.keys(SPEL).filter(g => l.maintenance && l.maintenance[g]);
            if (dicht.length) w.push('🔧 MAINTENANCE is ON in: ' + dicht.map(g => SPEL[g]).join(', '));
            Object.entries(l.events || {}).forEach(([k, e]) => { if (new Date(e.until) > nu) regels.push(`🎉 ${k} ${(!e.from || new Date(e.from) <= nu) ? 'running' : 'planned'} until ${String(e.until).replace('T', ' ')}`); });
            if (l.message && l.message.text) regels.push(`📢 message: "${l.message.text.slice(0, 50)}"`);
            if (l.poll) regels.push(`🗳️ vote running: "${String(l.poll.question).slice(0, 40)}"`);
            if (l.mini && new Date(l.mini.until) > nu) regels.push(`⚡ Hub mini-event at ${String(l.mini.from).slice(11)}`);
            if (l.show && l.show.at + 200000 > Date.now()) regels.push(`🎬 Hub show ${showNaam(l.show.id)} at ${new Date(l.show.at).toLocaleTimeString().slice(0, 5)}`);
            const uit = Object.entries(l.flags || {}).flatMap(([g, f]) => Object.keys(f).map(k => `${g}:${k}`)); if (uit.length) w.push('🔀 switched OFF: ' + uit.join(', '));
            return { goed: !w.length, tekst: [...w, ...regels].join('\n') || 'Nothing special is live right now: no events, messages or maintenance.' };
        },
        async economie() {
            const d = await vraag('reportget'), dagen = [], regels = [], stil = []; for (let i = 0; i < 7; i++) dagen.push(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10));
            Object.keys(SPEL).forEach(g => { let e = 0, s = 0; dagen.forEach(dg => { const x = d.econ && d.econ[dg] && d.econ[dg][g]; if (x) { e += x.e; s += x.s; } }); if (!e && !s) return stil.push(SPEL[g]); regels.push(`${SPEL[g]}: +${e.toLocaleString()} / -${s.toLocaleString()} ${GELD[g]} ${s > e * 1.5 ? '📉 spending a lot' : e > s * 3 ? '📈 saving a lot (maybe make a sale?)' : '⚖️ OK'}`); });
            return { goed: true, tekst: `Last 7 days:\n${regels.join('\n') || 'No data yet.'}${stil.length ? '\n😴 Quiet: ' + stil.join(', ') : ''}` };
        },
        async shops() {
            const l = await laadLive(), d = await vraag('reportget'), gepland = Object.keys(SPEL).filter(g => l.shops && l.shops[g] && l.shops[g].date === vandaag() && l.shops[g].items.length);
            const best = Object.entries(d.buys || {}).flatMap(([g, b]) => Object.entries(b).map(([k, n]) => [g, k, n])).sort((a, c) => c[2] - a[2])[0];
            return { goed: true, tekst: `${gepland.length ? 'Today you picked the shop of: ' + gepland.map(g => SPEL[g]).join(', ') + '.' : 'Today all shops are random.'}${best ? `\n🏆 Best seller ever: ${SPEL[best[0]]}: ${best[1]} (${best[2]}×)` : ''}` };
        },
        async todo() {
            const t = (await vraag('todo')).todo || [], bezig = t.filter(x => x.col === 'bezig'), idee = t.filter(x => x.col === 'idee'), klaar = t.filter(x => x.col === 'klaar');
            return { goed: bezig.length <= 5, tekst: `🔨 ${bezig.length} doing • 💡 ${idee.length} ideas • ✅ ${klaar.length} done.${bezig.length ? '\nNow doing: ' + bezig.slice(0, 3).map(x => '"' + String(x.text).slice(0, 40) + '"').join(', ') : ''}${idee.length ? '\nNewest idea: "' + String(idee[idee.length - 1].text).slice(0, 50) + '"' : ''}` };
        },
        async straks() {
            const nu = new Date(); let i = 0; while (i < 40 && seizoenFinale(i) < nu) i++;
            const s = SHOWS[i]; let mini = null; for (let d = 0; d < 8 && !mini; d++) { const dag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + d); if (dag.getDay() !== 6) continue; for (const u of [15, 20]) { const t = new Date(dag); t.setHours(u, 0, 0, 0); if (!mini && t.getTime() + 600000 > nu) mini = t; } }
            return { goed: true, tekst: `${s ? `🎬 Next finale: ${s[1]} on ${seizoenFinale(i).toLocaleDateString()} 19:00 (in ${duur(seizoenFinale(i) - nu)})` : ''}${mini ? `\n⚡ Next mini-event: ${mini.toLocaleDateString()} ${mini.getHours()}:00 (in ${duur(mini - nu)})` : ''}` };
        }
    };
    const NAMEN = { server: '🩺 Server', sites: '🌐 Sites', bugs: '🐞 Bugs', versies: '🏷️ Versions', gifts: '🎁 Gift cards', live: '📡 Live now', economie: '⚖️ Economy', shops: '🛍️ Shops', todo: '✅ To-dos', straks: '🗓️ What\'s next' };
    async function check(n) { const w = zeg(NAMEN[n] + ': checking... 🔍'); try { const r = await CHECKS[n](); w.remove(); zeg(NAMEN[n] + '\n' + ok(r.goed, r.tekst)); return r; } catch (e) { w.remove(); zeg(NAMEN[n] + '\n⚠️ I couldn\'t check this: ' + e.message); return { goed: false }; } }
    async function alles() { zeg('Okay, I\'ll check EVERYTHING for you! 🕵️'); const fout = []; for (const n of Object.keys(CHECKS)) { const r = await check(n); if (r && r.goed === false) fout.push(NAMEN[n]); } zeg(fout.length ? `📋 Done! Look at: ${fout.join(', ')}. The rest is fine ✅` : '📋 Done! Everything looks great. Go build something cool! 🚀'); }

    // ---------- 🛠️ NIEUW: Bob kan dingen DOEN ----------
    const showNaam = id => (SHOWS.find(s => s[0] === id) || [id, id])[1];
    async function startShow(id) {   // 🎬 net als de SHOW REMOTE in de Dev Hub: begint over 4 minuten in alle games
        const w = zeg(`🎬 Starting ${showNaam(id)}...`);
        try { const l = await laadLive(); l.show = { id, at: Date.now() + 4 * 60000 }; await vraag('livesave', { live: l }); w.remove(); zeg(`✅ ${showNaam(id)} starts at ${new Date(l.show.at).toLocaleTimeString().slice(0, 5)} for EVERYBODY in Robot Arena + Kingdom Defense! (in 4 min, so all games pick it up) 🍿`, [['⏹ CANCEL THE SHOW', stopShow]]); }
        catch (e) { w.remove(); zeg('⚠️ That didn\'t work: ' + e.message); }
    }
    async function stopShow() { try { const l = await laadLive(); delete l.show; await vraag('livesave', { live: l }); zeg('⏹ Show cancelled (games that already started it keep playing).'); } catch (e) { zeg('⚠️ ' + e.message); } }
    function kiesShow() { zeg('Which show should I start for everybody? 🎬', SHOWS.map(([id, n]) => [n, () => startShow(id)])); }
    async function todoErbij(tekst) {   // ✅ een idee op het to-do-bord zetten
        tekst = tekst.replace(/^[\s:,-]+|[\s.]+$/g, '').slice(0, 140); if (!tekst) return zeg('What should I put on the to-do board? Try: "add to do: new boss fight"');
        try { const t = (await vraag('todo')).todo || []; t.push({ text: tekst, col: 'idee' }); await vraag('todosave', { todo: t }); zeg(`✅ Added to 💡 ideas on the to-do board: "${tekst}"`); }
        catch (e) { zeg('⚠️ That didn\'t work: ' + e.message); }
    }
    const WOORDEN = [
        [/alles|everything|check all|status|hoe gaat|how is/, 'alles'], [/bug|fout|error|crash|kapot|broken/, 'bugs'], [/online|site|bereikbaar|down|offline/, 'sites'], [/server|portier|doorman|cloud/, 'server'],
        [/versie|version|update|deploy/, 'versies'], [/gift|kaart|card|code|promo/, 'gifts'], [/live|event|onderhoud|maintenance|bericht|message|stem|poll|schakel|switch|sale|korting/, 'live'],
        [/econom|geld|money|bolts|munten|coins|snoep|candy|tickets/, 'economie'], [/shop|winkel|verkoop|sold|koop|buy|bestseller/, 'shops'], [/todo|to-do|to do|taak|taken|task|bezig|doing/, 'todo'], [/finale|show|seizoen|season|wanneer|when|next|volgende|mini/, 'straks']
    ];
    async function bobVraag(tekst) {
        const t = tekst.toLowerCase().replace(/^\s*bob[\s,:!]*/, '').trim(); if (!t) return;
        zeg(tekst, [], true);
        // ✅ "maak bij to do ...", "zet op de to do ...", "add to do: ...", "todo: ..."
        const td = tekst.match(/(?:maak|zet|voeg|schrijf|add|put)\b.*?\bto[- ]?do(?:[- ]?(?:lijst|list|bord|board))?\s*(?:toe|bij|erbij)?\s*[:,-]?\s*(.*)$/i) || tekst.match(/^\s*(?:bob[\s,:]*)?to[- ]?do\s*[:-]\s*(.+)$/i);
        if (td) return todoErbij(td[1]);
        // 🎬 "zet het rift event aan", "start the rift show", "stop de show"
        if (/(stop|cancel|annuleer|uit\b).*(show|event)|(show|event).*(stop|uit\b|annuleer)/.test(t) && !/start|aan\b/.test(t)) return stopShow();
        if (/(start|zet|begin|launch|doe|play|speel).*(event|show|aflevering|episode)|(event|show).*\b(aan|start|nu)\b/.test(t)) {
            const id = Object.keys(SHOW_WOORD).find(k => SHOW_WOORD[k].test(t));
            return id ? startShow(id) : kiesShow();
        }
        if (/^(hoi|hallo|hey|hi|yo)\b/.test(t)) return zeg('Hey boss! 👋 What should I check or do? Try "check everything" or "start the rift event".');
        if (/help|wat kan|what can/.test(t)) return zeg('I can check: the server, all sites, bugs, versions, gift cards, what\'s live, the economy, the shops, your to-dos and what\'s next.\nAnd I can DO: "start the rift event" (any show) • "stop the show" • "add to do: ..." 🤖');
        const hit = WOORDEN.find(([re]) => re.test(t));
        if (!hit) return zeg('Hmm, I don\'t understand that yet 🤔 Try: bugs, sites, versions, live, economy, to-do, next... or "start the rift event" / "add to do: ...".');
        if (hit[1] === 'alles') return alles();
        check(hit[1]);
    }

    // ---------- 🚪 openen + een knop in het dev-paneel van de game ----------
    window.bobDevOpen = () => { paneel.classList.add('open'); try { document.exitPointerLock(); } catch (e) { /* */ } if (!inhoud.children.length || (!dev && !inhoud.querySelector('.slot'))) { if (dev) tekenChat(); else tekenSlot(); } };
    window.bobDevKnop = (ouder, klasse = '') => {   // (elke game roept dit aan als zijn dev-paneel getekend wordt)
        if (!ouder || ouder.querySelector('[data-bobdev]')) return;
        const b = document.createElement('button'); b.dataset.bobdev = '1'; b.className = klasse; b.textContent = '🤖 BOB • DEV ASSISTANT';
        b.style.cssText = 'background:#16a34a;color:#fff;font-weight:700'; b.onclick = e => { e.stopPropagation(); window.bobDevOpen(); }; ouder.appendChild(b);
    };
})();
