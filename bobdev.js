// 🤖 BOB, JE DEV-ASSISTENT: in ALLE M&M-games (in het dev-paneel) én in de Dev Hub. Zelfde bestand overal: houd ze gelijk!
// Hij doet dezelfde checks als de Dev Hub, en hij kan dingen DOEN als je het hem vraagt (Nederlands of Engels):
//   🎬 "zet het rift event aan" • "stop de show"            ⚡ "start een mini event"
//   🎉 "zet dubbel xp aan voor 3 uur" • "sneeuw uit"         📢 "bericht: morgen nieuwe update!" • "bericht weg"
//   🔧 "zet onderhoud aan in robot arena" • "onderhoud uit"  🏷️ "korting 25% in blokkenland" • "stop de korting"
//   🔀 "zet de shop uit in robot arena" • "zet race aan"     🗳️ "poll: welke map? lava / ijs / jungle" • "stop de poll"
//   🎁 "maak een cadeaukaart van 500 bolts voor 10 spelers" • "promo WINTER2026 1000 bolts 50x"
//   ✅ "maak bij to do: X" • "zet X op bezig" • "X is klaar" • "verwijder to do X"
//   🗒️ "notitie: X"  📝 "patch notes robot arena: X"  🐞 "wis alle bugs"  📊 "stats"
// 🔒 Alles gaat via de portier (de server) met jouw dev-code + pin. Zonder die twee kan niemand iets.
(() => {
    if (window.bobDevOpdracht) return;
    const DOORMAN = 'https://kingdom-devense.vercel.app/api/cloud-save';
    const SPEL = { ra: '🤖 Robot Arena', kd: '🏰 Kingdom Defense', sn: '👻 6 Spooky Nights', ag: '🕹️ Arcade', bl: '🧱 Blokkenland' };
    const GELD = { ra: '⚙️ bolts', kd: '🤖 BobCoins', sn: '🍬 candy', ag: '🎟️ tickets', bl: '🪙 coins' };
    const SPEL_WOORD = { ra: /robot ?arena|\bra\b/, kd: /kingdom|\bkd\b/, sn: /spooky|\bsn\b/, ag: /arcade|\bag\b/, bl: /blokken|block|\bbl\b/ };
    const SITES = [['🤖 Robot Arena', 'https://robotarena-phi.vercel.app'], ['🏰 Kingdom Defense', 'https://kingdom-devense.vercel.app'], ['👻 6 Spooky Nights', 'https://6-spooky-nights.vercel.app'], ['🕹️ Arcade', 'https://arcade-guessing-game-ten.vercel.app'], ['🧱 Blokkenland', 'https://blokkenland.vercel.app'], ['🏙️ M&M City', 'https://m-m-city.vercel.app'], ['🌐 Website', 'https://m-m-studios.vercel.app']];
    const SHOWS = [['rift', '🌀 EP 1: THE RIFT'], ['frozen', '❄️ EP 2: THE FROZEN CORE'], ['mothership', '👽 EP 3: THE MOTHERSHIP'], ['finale', '👑 EP 4: THE FINAL BATTLE'], ['glitchwake', '👾 EP 5: THE GLITCH AWAKENS'], ['crash', '🏙️ EP 6: SYSTEM CRASH'], ['codewave', '🌊 EP 7: THE CODE WAVE'], ['reboot', '🔄 EP 8: THE REBOOT'], ['message', '📡 EP 9: THE MESSAGE'], ['timecollapse', '⏳ EP 10: TIME COLLAPSE'], ['unmasked', '🎭 EP 11: UNMASKED'], ['bobvsbob', '👑 EP 12: BOB VS BOB'], ['irisawakens', '👁️ EP 13: IRIS AWAKENS'], ['deletemode', '🗑️ EP 14: DELETE MODE'], ['servercore', '🖥️ EP 15: THE SERVER CORE'], ['rebootiris', '💙 EP 16: REBOOT IRIS']];
    const SHOW_WOORD = { rebootiris: /reboot ?iris/, irisawakens: /iris awak|iris wordt/, servercore: /server ?core/, bobvsbob: /bob ?vs ?bob|bob tegen bob/, rift: /rift|rify|\brif\b/, frozen: /frozen|froz|\bijs|core/, mothership: /mother|moeder|ufo|ship/, finale: /final|finale|battle/, glitchwake: /glitch/, crash: /crash/, codewave: /code ?wave|golf/, reboot: /reboot/, message: /message|bericht/, timecollapse: /time|tijd/, unmasked: /unmask|masker/, deletemode: /delete/ };
    const EVENT_WOORD = { dubbelXP: /dubbel ?xp|double ?xp|\bxp\b/, dubbelBolts: /dubbel ?(bolts|munten|coins|geld)|double ?(bolts|coins|money)/, sneeuw: /sneeuw|snow/ };
    const EVENT_NAAM = { dubbelXP: '⭐ DOUBLE XP', dubbelBolts: '💰 DOUBLE BOLTS/COINS', sneeuw: '❄️ SNOW' };
    const FLAG_WOORD = { shop: /\bshop|winkel/, chest: /kist|chest/, trophy: /trofee|troph/, poll: /\bpoll|stemming/, race: /\brace/, br: /battle ?royale|\bbr\b/, online: /online/, theater: /theater/, duel: /duel/, school: /school/, bow: /\bboog|\bbow/, blonline: /blonline/, lobby: /lobby/, pass: /\bpass\b/ };
    const duur = ms => { if (ms <= 0) return 'NOW!'; const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m ${s % 60}s`; };
    const vandaag = () => lokaal(new Date()).slice(0, 10);
    const lokaal = d => { const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
    const tijd = d => new Date(d).toLocaleTimeString().slice(0, 5);
    const seizoenStart = i => { if (i <= 0) return new Date(2026, 11, 1); const d = new Date(2027, 0, 3); d.setDate(d.getDate() + Math.round((i - 1) * 24.5)); return d; };
    const seizoenFinale = i => { const d = seizoenStart(i + 1); d.setDate(d.getDate() - 1); d.setHours(19, 0, 0, 0); return d; };
    const showNaam = id => (SHOWS.find(s => s[0] === id) || [id, id])[1];
    const welkeSpellen = t => { if (/\b(alle|overal|everywhere|all)\b/.test(t)) return Object.keys(SPEL); const l = Object.keys(SPEL_WOORD).filter(g => SPEL_WOORD[g].test(t)); return l; };
    const hoeLang = t => { const u = t.match(/(\d+)\s*(uur|u\b|hours?|h\b)/), d = t.match(/(\d+)\s*(dag|dagen|days?|d\b)/), m = t.match(/(\d+)\s*(min|minuten|minutes?)/); return u ? +u[1] * 3600000 : d ? +d[1] * 86400000 : m ? +m[1] * 60000 : /morgen|tomorrow/.test(t) ? 86400000 : /week/.test(t) ? 7 * 86400000 : 0; };
    const ok = (goed, t) => (goed ? '✅ ' : '⚠️ ') + t;
    // 📅 DATUMS begrijpen: "2026-12-20", "20-12", "20 december", "morgen", "vrijdag", "over 3 dagen", "in 2 weeks"
    const MAAND = ['jan', 'feb', 'ma', 'apr', 'me', 'jun', 'jul', 'aug', 'sep', 'o', 'nov', 'dec'];
    const DAGEN = [/zondag|sunday/, /maandag|monday/, /dinsdag|tuesday/, /woensdag|wednesday/, /donderdag|thursday/, /vrijdag|friday/, /zaterdag|saturday/];
    const isoDag = d => lokaal(d).slice(0, 10);
    function parseDatum(tekst) {
        const t = String(tekst).toLowerCase().trim(), nu = new Date(); nu.setHours(12, 0, 0, 0);
        const plus = n => { const d = new Date(nu); d.setDate(d.getDate() + n); return isoDag(d); };
        const metJaar = (j, m, d) => { let dt = new Date(j || nu.getFullYear(), m, d, 12); if (!j && dt < nu - 86400000) dt = new Date(nu.getFullYear() + 1, m, d, 12); return isNaN(dt) || dt.getMonth() !== m ? '' : isoDag(dt); };
        let m;
        if ((m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) return metJaar(+m[1], +m[2] - 1, +m[3]);
        if ((m = t.match(/\b(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2,4}))?\b/))) return metJaar(m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : 0, +m[2] - 1, +m[1]);
        if ((m = t.match(/\b(\d{1,2})\s*(jan|feb|maart|mrt|march|apr|mei|may|jun|jul|aug|sep|okt|oct|nov|dec)[a-z]*\.?(?:\s+(\d{4}))?/))) { const w = m[2], i = w === 'mrt' || w.startsWith('maa') || w === 'march' ? 2 : w === 'mei' || w === 'may' ? 4 : w === 'okt' || w === 'oct' ? 9 : MAAND.findIndex(x => w.startsWith(x)); return metJaar(m[3] ? +m[3] : 0, i, +m[1]); }
        if (/overmorgen|day after tomorrow/.test(t)) return plus(2);
        if (/morgen|tomorrow/.test(t)) return plus(1);
        if (/vandaag|today|vanavond|tonight/.test(t)) return plus(0);
        if ((m = t.match(/(?:over|in)\s+(\d+)\s*(dag|dagen|days?|week|weken|weeks?)/))) return plus(+m[1] * (/week/.test(m[2]) ? 7 : 1));
        if (/volgende week|next week/.test(t)) return plus(7);
        const wd = DAGEN.findIndex(re => re.test(t)); if (wd >= 0) return plus(((wd - nu.getDay() + 7) % 7) || 7);
        return '';
    }
    const mooiDatum = iso => new Date(iso + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    function deadlines(lijst) {   // ⏰ welke to-do's moeten bijna af? (te laat, vandaag, morgen, binnen 3 dagen)
        const nu = new Date(); nu.setHours(12, 0, 0, 0);
        const l = (lijst || []).filter(x => x.due && x.col !== 'klaar').map(x => ({ ...x, dagen: Math.round((new Date(x.due + 'T12:00') - nu) / 86400000) })).sort((a, b) => a.dagen - b.dagen);
        const wanneer = d => d < 0 ? `⏰ ${-d} day(s) LATE` : d === 0 ? '🔥 due TODAY' : d === 1 ? '⚠️ due TOMORROW' : `📅 due in ${d} days`;
        const bijna = l.filter(x => x.dagen <= 3);
        return { alle: l, bijna, tekst: l.length ? l.slice(0, 6).map(x => `${wanneer(x.dagen)}: "${String(x.text).slice(0, 40)}" (${mooiDatum(x.due)})`).join('\n') : '', kort: bijna.length ? `${bijna[0].dagen < 0 ? '⏰' : '⚠️'} "${String(bijna[0].text).slice(0, 30)}" ${bijna[0].dagen < 0 ? 'is LATE!' : bijna[0].dagen === 0 ? 'must be done TODAY!' : bijna[0].dagen === 1 ? 'must be done TOMORROW!' : `must be done in ${bijna[0].dagen} days!`}${bijna.length > 1 ? ` (+${bijna.length - 1} more)` : ''}` : '' };
    }
    window.bobDevDeadlines = deadlines; window.bobDevDatum = parseDatum;

    // =====================================================================
    // 🛠️ HET OPDRACHTENBOEK: elke opdracht = een patroon (regex) + wat Bob dan doet
    // ctx = { vraag(actie, extra, metDev), zeg(tekst, knoppen) }  (zo werkt het in de games én in de Dev Hub)
    // =====================================================================
    async function opdracht(tekst, ctx) {
        const { vraag, zeg } = ctx, orig = tekst.replace(/^\s*bob[\s,:!]*/i, '').trim(), t = orig.toLowerCase();
        const live = async () => (await vraag('live', {}, false)).live || {};
        const bewaar = async (l, klaar, knoppen = []) => { try { await vraag('livesave', { live: l }); zeg('✅ ' + klaar + '\n(games pick it up within 3 minutes)', knoppen); } catch (e) { zeg('⚠️ That didn\'t work: ' + e.message); } };
        const vraagEerst = (vraagTekst, ja) => zeg(vraagTekst, [['✅ YES, DO IT', ja], ['✕ NO', () => zeg('Okay, I didn\'t do it 👍')]]);
        const spellenTekst = l => l.length === 5 ? 'ALL games' : l.map(g => SPEL[g]).join(', ');

        // ✅ TO-DO: erbij / bezig / klaar / weg
        const td = orig.match(/(?:maak|zet|voeg|schrijf|add|put)\b.*?\bto[- ]?do(?:[- ]?(?:lijst|list|bord|board))?\s*(?:toe|bij|erbij)?\s*[:,-]?\s*(.*)$/i) || orig.match(/^\s*to[- ]?do\s*[:-]\s*(.+)$/i);
        const tdZet = !td && (t.match(/^(?:zet|move|put)\s+(.+?)\s+(?:op|naar|to|on)\s+(bezig|doing|klaar|done|idee|idea)s?\s*$/) || t.match(/^(.+?)\s+(?:is|zijn)\s+(klaar|done|af)\s*$/) || t.match(/^(?:markeer|mark)\s+(.+?)\s+(?:als|as)\s+(klaar|done|bezig|doing)\s*$/));
        const tdWeg = !td && t.match(/^(?:verwijder|wis|delete|remove|haal)\s+(?:to[- ]?do\s+)?(.+?)(?:\s+(?:van|from)\s+(?:de\s+)?to[- ]?do.*)?(?:\s+weg)?$/);
        if (td || tdZet || (tdWeg && !/bug|poll|bericht|message|korting|sale|show|event|deadline|einddatum|eind datum|due date/.test(t))) {
            try {
                const lijst = (await vraag('todo')).todo || [];
                if (td) {
                    let tx = td[1].replace(/^[\s:,-]+|[\s.]+$/g, ''), due = '';
                    const dm = tx.match(/^(.*?)\s*[,(]?\s*(?:tot|voor|uiterlijk|deadline|klaar op|af op|op|by|before|due|until)\s+(.+?)\)?$/i) || tx.match(/^(.*?)\s*[,(]?\s*((?:over|in)\s+\d+\s*\w+|morgen|overmorgen|tomorrow|volgende week|next week)\)?$/i);
                    if (dm && parseDatum(dm[2])) { due = parseDatum(dm[2]); tx = dm[1].trim(); }
                    tx = tx.slice(0, 140); if (!tx) return zeg('What should I put on the to-do board? Try: "add to do: new boss fight before friday"');
                    lijst.push(due ? { text: tx, col: 'idee', due } : { text: tx, col: 'idee' }); await vraag('todosave', { todo: lijst });
                    return zeg(`✅ Added to 💡 ideas on the to-do board: "${tx}"${due ? `\n📅 Deadline: ${mooiDatum(due)} (I'll warn you when it's close!)` : ''}`);
                }
                const zoek = (tdZet || tdWeg)[1].replace(/^(de|het|the)\s+/, '').replace(/^"|"$/g, ''), i = lijst.findIndex(x => String(x.text).toLowerCase().includes(zoek));
                if (i < 0) return zeg(`🔎 I can't find "${zoek}" on the to-do board.`);
                if (tdZet) { const kol = /klaar|done|af/.test(tdZet[2]) ? 'klaar' : /bezig|doing/.test(tdZet[2]) ? 'bezig' : 'idee'; lijst[i].col = kol; await vraag('todosave', { todo: lijst }); return zeg(`✅ "${lijst[i].text}" → ${kol === 'klaar' ? '✅ done! Nice work 🎉' : kol === 'bezig' ? '🔨 doing' : '💡 ideas'}`); }
                const weg = lijst.splice(i, 1)[0]; await vraag('todosave', { todo: lijst }); return zeg(`🗑️ Removed from the to-do board: "${weg.text}"`);
            } catch (e) { return zeg('⚠️ ' + e.message); }
        }
        // 📅 EINDDATUM van een to-do zetten of weghalen
        const dz = orig.match(/^(?:zet|set|geef)\s+(?:de\s+)?(?:eind ?datum|deadline|due date)\s+(?:van|for|of)\s+(.+?)\s+(?:op|naar|to|on)\s+(.+)$/i) || orig.match(/^(.+?)\s+(?:moet|must|has to)\s+(?:af|klaar|done|finished)(?:\s+(?:zijn|be))?\s+(?:op|voor|by|before|on)?\s*(.+)$/i) || orig.match(/^deadline\s+(?:voor|for)?\s*(.+?)\s*[:]\s*(.+)$/i);
        const dw = orig.match(/^(?:haal|verwijder|remove|delete|wis)\s+(?:de\s+)?(?:eind ?datum|deadline|due date)\s+(?:van|for|of)\s+(.+?)(?:\s+weg)?$/i);
        if (dz || dw) {
            try {
                const lijst = (await vraag('todo')).todo || [], zoek = (dz || dw)[1].toLowerCase().replace(/^(de|het|the)\s+/, '').replace(/^"|"$/g, ''), i = lijst.findIndex(x => String(x.text).toLowerCase().includes(zoek));
                if (i < 0) return zeg(`🔎 I can't find "${zoek}" on the to-do board.`);
                if (dw) { delete lijst[i].due; await vraag('todosave', { todo: lijst }); return zeg(`📅 Deadline removed from "${lijst[i].text}".`); }
                const due = parseDatum(dz[2]); if (!due) return zeg('🤔 I don\'t understand that date. Try: "20-12", "20 december", "friday", "tomorrow" or "in 3 days".');
                lijst[i].due = due; await vraag('todosave', { todo: lijst }); return zeg(`📅 "${lijst[i].text}" must be done on ${mooiDatum(due)}. I'll warn you when it's close! ⏰`);
            } catch (e) { return zeg('⚠️ ' + e.message); }
        }
        if (/^(deadlines?|einddatums?|wat moet (er )?(bijna )?af|what'?s due)/.test(t)) { try { const d = deadlines((await vraag('todo')).todo); return zeg(d.alle.length ? '📅 DEADLINES\n' + d.tekst : '📅 No to-dos with a deadline. Add one: "add to do: new map before friday"'); } catch (e) { return zeg('⚠️ ' + e.message); } }
        // 🗒️ DEV-NOTITIE
        const nt = orig.match(/^(?:notitie|note|noteer|schrijf op)\s*[:,-]?\s*(.+)$/i);
        if (nt) { try { const d = await vraag('devnotes'); await vraag('devnotessave', { text: (d.text ? d.text + '\n' : '') + `• ${vandaag()}: ${nt[1].trim()}` }); return zeg(`🗒️ Written on the DEV PAD: "${nt[1].trim()}"`); } catch (e) { return zeg('⚠️ ' + e.message); } }
        // 📝 PATCH NOTES
        const pn = orig.match(/^(?:patch ?notes?|update ?notes?)\s*(.*?)\s*:\s*(.+)$/i);
        if (pn) { const l = await live(), sp = welkeSpellen(pn[1].toLowerCase()), game = sp.length === 1 ? sp[0] : 'all'; l.notes = [{ id: String(Date.now()), game, version: '', text: pn[2].trim().slice(0, 1000), date: vandaag() }, ...(l.notes || [])].slice(0, 20); return bewaar(l, `📝 Patch note for ${game === 'all' ? 'all games' : SPEL[game]}: "${pn[2].trim().slice(0, 60)}" (players see it in WHAT'S NEW)`); }
        // 📢 BERICHT
        const bm = orig.match(/^(?:bericht|message|zeg tegen iedereen|tell everybody|tell everyone|announce|meld)\s*[:,-]?\s*(.+)$/i);
        if (/^(bericht|message)\s+(weg|uit|stop|off|wissen|delete)$|(haal|zet)\s+(het\s+)?bericht\s+(weg|uit)/.test(t)) { const l = await live(); l.message = { text: '', from: '', until: '' }; return bewaar(l, '📢 Message removed.'); }
        if (bm) { const l = await live(), lang = hoeLang(t) || 86400000; l.message = { text: bm[1].replace(/\s*(voor|for)\s+\d+\s*(uur|u|hours?|dag|dagen|days?)\s*$/i, '').trim().slice(0, 200), from: '', until: lokaal(new Date(Date.now() + lang)) }; return bewaar(l, `📢 Everybody sees: "${l.message.text}" until ${l.message.until.replace('T', ' ')}`); }
        // 🗳️ POLL
        const pl = orig.match(/^(?:poll|stemming|vote)\s*[:,-]\s*(.+?\?)\s*(.+)$/i);
        if (/(stop|weg|uit|end).*\bpoll|\bpoll\b.*(stop|weg|uit)/.test(t)) { const l = await live(); delete l.poll; return bewaar(l, '🗳️ Poll stopped.'); }
        if (pl) { const opties = pl[2].split(/\s*(?:\/|,|\bof\b|\bor\b)\s*/i).map(x => x.trim()).filter(Boolean).slice(0, 4); if (opties.length < 2) return zeg('A poll needs 2-4 answers. Try: "poll: which map? lava / ice / jungle"'); const l = await live(); l.poll = { id: String(Date.now()), question: pl[1].trim().slice(0, 120), options: opties }; return bewaar(l, `🗳️ Poll in all games: "${l.poll.question}" → ${opties.join(' / ')}`); }
        // 🎬 SHOWS
        if (/(stop|cancel|annuleer)\b.*(show|aflevering)|(show)\b.*(stop|annuleer)/.test(t) || /^(zet\s+)?(de\s+)?show\s+uit$/.test(t)) { const l = await live(); delete l.show; return bewaar(l, '⏹ Show cancelled (games that already started it keep playing).'); }
        if (/(start|zet|begin|launch|doe|play|speel).*(show|aflevering|episode)|(start|zet|begin).*\b(rift|frozen|mothership|glitch|crash|codewave|reboot|unmasked|iris|servercore|finale)\b.*event|(show)\b.*\b(aan|start|nu)\b/.test(t) || (/event/.test(t) && Object.keys(SHOW_WOORD).some(k => k !== 'message' && k !== 'timecollapse' && SHOW_WOORD[k].test(t)) && /(aan|start|zet)/.test(t) && !Object.values(EVENT_WOORD).some(re => re.test(t)))) {
            const id = Object.keys(SHOW_WOORD).find(k => SHOW_WOORD[k].test(t));
            if (!id) return zeg('Which show should I start for everybody? 🎬', SHOWS.map(([i2, n]) => [n, () => opdracht('start show ' + i2.replace('glitchwake', 'glitch'), ctx)]));
            const l = await live(); l.show = { id, at: Date.now() + 4 * 60000 };
            return bewaar(l, `🎬 ${showNaam(id)} starts at ${tijd(l.show.at)} for EVERYBODY in Robot Arena + Kingdom Defense! (in 4 min) 🍿`, [['⏹ CANCEL THE SHOW', () => opdracht('stop de show', ctx)]]);
        }
        // ⚡ MINI-EVENT
        if (/mini[- ]?event/.test(t) && /(start|zet|begin|aan|doe)/.test(t)) { const l = await live(), van = new Date(Date.now() + 3 * 60000), tot = new Date(van.getTime() + 10 * 60000); l.mini = { from: lokaal(van), until: lokaal(tot), rules: {} }; return bewaar(l, `⚡ Mini-event from ${tijd(van)} to ${tijd(tot)} in all games!`); }
        if (/mini[- ]?event/.test(t) && /(stop|uit|weg)/.test(t)) { const l = await live(); delete l.mini; return bewaar(l, '⚡ Mini-event stopped.'); }
        // 🎉 EVENTS (dubbel XP, dubbel bolts, sneeuw)
        const ev = Object.keys(EVENT_WOORD).filter(k => EVENT_WOORD[k].test(t));
        if (ev.length && /(aan|uit|start|stop|zet|on\b|off\b|weg)/.test(t)) {
            const l = await live(); l.events = l.events || {}; const uit = /(uit|stop|weg|off\b)/.test(t);
            if (uit) { ev.forEach(k => delete l.events[k]); return bewaar(l, `${ev.map(k => EVENT_NAAM[k]).join(' + ')} switched OFF.`); }
            const lang = hoeLang(t) || 2 * 3600000, tot = lokaal(new Date(Date.now() + lang)); ev.forEach(k => { l.events[k] = { from: '', until: tot }; });
            return bewaar(l, `${ev.map(k => EVENT_NAAM[k]).join(' + ')} is ON until ${tot.replace('T', ' ')} 🎉`);
        }
        if (/(alle|all)\s+events?\s+(uit|stop|off)|stop\s+(alle|all)\s+events?/.test(t)) { const l = await live(); l.events = {}; delete l.mini; return bewaar(l, 'All events switched OFF.'); }
        // 🔧 ONDERHOUD
        if (/onderhoud|maintenance/.test(t)) {
            const l = await live(); l.maintenance = l.maintenance || {}; let sp = welkeSpellen(t); const uit = /(uit|stop|weg|off\b|klaar|done)/.test(t);
            if (!sp.length) sp = uit ? Object.keys(SPEL).filter(g => l.maintenance[g]) : [];
            if (!sp.length) return zeg(uit ? '🔧 Maintenance is already off everywhere.' : 'In which game? Try: "maintenance on in robot arena" (or "in all games").');
            if (uit) { sp.forEach(g => { l.maintenance[g] = false; }); return bewaar(l, `🔧 Maintenance OFF in ${spellenTekst(sp)}: everybody can play again!`); }
            const reden = (orig.match(/[:,-]\s*(.+)$/) || [])[1]; return vraagEerst(`🔧 Turn ON maintenance in ${spellenTekst(sp)}? Players there can't play until you turn it off.`, async () => { const l2 = await live(); l2.maintenance = l2.maintenance || {}; sp.forEach(g => { l2.maintenance[g] = true; }); if (reden) l2.maintenance.text = reden.slice(0, 200); bewaar(l2, `🔧 Maintenance ON in ${spellenTekst(sp)}. Say "maintenance off" when you're done.`); });
        }
        // 🏷️ KORTING
        const kt = t.match(/(\d{1,2})\s*%/);
        if (/korting|sale|discount|uitverkoop/.test(t)) {
            const l = await live(); l.sales = l.sales || {};
            if (/(stop|uit|weg|off\b|geen)/.test(t)) { let sp = welkeSpellen(t); if (!sp.length) sp = Object.keys(SPEL); sp.forEach(g => { l.sales[g] = []; }); return bewaar(l, `🏷️ Sales stopped in ${spellenTekst(sp)}.`); }
            const pct = kt ? +kt[1] : 0; if (!(pct >= 5 && pct <= 90)) return zeg('How much discount? 5 - 90%. Try: "sale 25% in robot arena"');
            let sp = welkeSpellen(t); if (!sp.length) sp = Object.keys(SPEL);
            sp.forEach(g => { l.sales[g] = (l.sales[g] || []).filter(s => s.id !== '*'); l.sales[g].push({ soort: 'alles', id: '*', pct }); });
            return bewaar(l, `🏷️ -${pct}% on the WHOLE shop in ${spellenTekst(sp)}!`);
        }
        // 🔀 AAN/UIT-SCHAKELAARS (knoppen in de games)
        const fk = Object.keys(FLAG_WOORD).filter(k => FLAG_WOORD[k].test(t));
        if (fk.length && /^(zet|switch|turn|doe)\b/.test(t) && /(uit|aan|on\b|off\b)/.test(t)) {
            const l = await live(); l.flags = l.flags || {}; let sp = welkeSpellen(t); if (!sp.length) sp = Object.keys(SPEL); const uit = /(uit|off\b)/.test(t);
            sp.forEach(g => { l.flags[g] = l.flags[g] || {}; fk.forEach(k => { if (uit) l.flags[g][k] = false; else delete l.flags[g][k]; }); });
            return bewaar(l, `🔀 ${fk.join(', ')} switched ${uit ? 'OFF (the button disappears)' : 'ON again'} in ${spellenTekst(sp)}.`);
        }
        // 🎁 CADEAUKAART / PROMOCODE
        if (/cadeau|gift|promo|kaart|card/.test(t) && /(maak|make|nieuw|new|promo)/.test(t)) {
            const bolts = +((t.match(/(\d+)\s*(bolts|⚙️)/) || [])[1] || 0), wie = +((t.match(/(\d+)\s*(spelers|players|x\b|keer|mensen|people)/) || [])[1] || 1), naam = (orig.match(/promo(?:code)?\s+([A-Za-z0-9]{5,20})\b/i) || [])[1];
            if (!(bolts >= 1 && bolts <= 100000)) return zeg('How many bolts? Try: "make a gift card of 500 bolts for 10 players" or "promo WINTER2026 1000 bolts 50x". (Skins, sidekicks and bundles: use the 🎁 GIFTS tab in the Dev Hub.)');
            const uses = Math.max(1, Math.min(1000, wie));
            return vraagEerst(`🎁 Make ${naam ? 'promo code ' + naam.toUpperCase() : 'a gift card'}: ${bolts} ⚙️ bolts for ${uses} player(s)?`, async () => { try { const d = await vraag('giftmake', { reward: { type: 'bolts', value: bolts, uses, note: 'made by Bob', name: naam ? naam.toUpperCase() : undefined }, count: 1 }); const codes = d.gifts || [d.gift]; zeg(`🎁 Here is your code (I only show it ONCE, write it down!):\n${codes.join('\n')}\n${bolts} ⚙️ • ${uses} player(s) • use it in Robot Arena`); } catch (e) { zeg('⚠️ ' + e.message); } });
        }
        // 🐞 BUGS WISSEN
        if (/(wis|clear|verwijder|delete|leeg)\b.*bugs?|bugs?\b.*(wissen|weg|leeg)/.test(t)) return vraagEerst('🐞 Clear the WHOLE bug list? (do this when you fixed them)', async () => { try { await vraag('bugclear', { all: true }); zeg('🐞 Bug list is empty again ✨'); } catch (e) { zeg('⚠️ ' + e.message); } });
        // 📊 STATS
        if (/^(stats|statistiek|statistieken|hoeveel spelers|how many players|cijfers)/.test(t)) { try { const s = (await vraag('stats')).stats || {}; return zeg(`📊 STATS\n☁️ Cloud saves (about): ${s.cloudBoxes}\n🎁 Gift cards: ${s.giftCards} (${s.giftActive} active, used ${s.giftUses}×)\n🏆 World records: ${s.records}`); } catch (e) { return zeg('⚠️ ' + e.message); } }
        return false;   // (geen opdracht: dan kijkt Bob of het een vraag/check is)
    }
    window.bobDevOpdracht = opdracht;
    window.BOB_DEV_HELP = '🛠️ Things I can DO (just type them):\n🎬 "start the rift event" • "stop the show"\n⚡ "start a mini event"\n🎉 "double xp on for 3 hours" • "snow off"\n📢 "message: new update tomorrow!" • "message off"\n🔧 "maintenance on in robot arena" • "maintenance off"\n🏷️ "sale 25% in blokkenland" • "stop the sale"\n🔀 "switch the shop off in robot arena" • "switch race on"\n🗳️ "poll: which map? lava / ice / jungle" • "stop the poll"\n🎁 "make a gift card of 500 bolts for 10 players" • "promo WINTER2026 1000 bolts 50x"\n✅ "add to do: X" • "move X to doing" • "X is done" • "delete to do X"\n📅 "add to do: new map before friday" • "set deadline of X to 20-12" • "X must be done tomorrow" • "deadlines"\n🗒️ "note: X" • 📝 "patch notes robot arena: X"\n🐞 "clear all bugs" • 📊 "stats"\n(Dutch works too: "zet dubbel xp aan", "maak bij to do ...")';
    if (window.BOB_DEV_GEEN_PANEEL) return;   // (de Dev Hub heeft zijn eigen Bob-paneel: die gebruikt alleen het opdrachtenboek)

    // =====================================================================
    // 🪟 het paneel in de games
    // =====================================================================
    let dev = null; try { dev = JSON.parse(sessionStorage.getItem('mmbobdev') || 'null'); } catch (e) { /* */ }
    async function vraag(actie, extra = {}, metDev = true) {   // 📮 een vraag aan de portier
        const r = await fetch(DOORMAN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ action: actie }, extra, metDev && dev ? dev : {})) });
        let d = {}; try { d = await r.json(); } catch (e) { /* */ }
        if (!r.ok) throw new Error(d.error || ('Error ' + r.status));
        return d;
    }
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
        const go = async () => { dev = { code: code.value, pin: pin.value }; try { await vraag('devlogin'); try { sessionStorage.setItem('mmbobdev', JSON.stringify(dev)); } catch (e) { /* */ } tekenChat(); } catch (e) { dev = null; tekenSlot('❌ ' + e.message); } };
        inhoud.querySelector('[data-in]').onclick = go; code.onkeydown = e => { if (e.key === 'Enter') go(); };
        setTimeout(() => pin.focus(), 50);
    }
    function tekenChat() {
        inhoud.style.cssText = 'display:flex;flex-direction:column;flex:1;min-height:0';
        inhoud.innerHTML = `<div class="log"></div><div class="knoppen"></div><div class="typ"><input placeholder='Ask or tell me... (type "help" for all commands)'><button class="ga">➤</button></div>`;
        log = inhoud.querySelector('.log');
        const vak = inhoud.querySelector('.knoppen'), knop = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; vak.appendChild(b); };
        knop('🩺 Check everything', alles); Object.keys(CHECKS).forEach(n => knop(NAMEN[n], () => check(n))); knop('🛠️ Commands', () => zeg(window.BOB_DEV_HELP)); knop('🎬 Record gameplay', opnemen); knop('🔒 Log out', () => { dev = null; try { sessionStorage.removeItem('mmbobdev'); } catch (e) { /* */ } tekenSlot(); });
        const veld = inhoud.querySelector('input'), stuur = () => { const v = veld.value; veld.value = ''; bobVraag(v); };
        inhoud.querySelector('.typ button').onclick = stuur; veld.onkeydown = e => { if (e.key === 'Enter') stuur(); };
        zeg('Hi! I\'m Bob, your dev assistant 🤖\nI can check everything, and I can DO things for you: start shows and events, maintenance, sales, polls, gift cards, to-dos... Type "help" to see them all!', [['🩺 CHECK EVERYTHING', alles], ['🛠️ SHOW COMMANDS', () => zeg(window.BOB_DEV_HELP)]]);
        setTimeout(() => veld.focus(), 50);
        kijkDeadlines(true);
    }
    // 🎬 OPNEMEN: een filmpje van het spel (blijft op JOUW computer, gaat nergens online). Bekijken: Dev Hub → 🎬 STUDIO
    let rec = null;
    async function opnemen() {
        if (rec) { rec.stop(); return; }
        let stream = null;
        try { if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false, preferCurrentTab: true }); } catch (e) { /* (geen toestemming gegeven) */ }
        if (!stream) { const doek = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]; if (doek && doek.captureStream) stream = doek.captureStream(30); }
        if (!stream || typeof MediaRecorder === 'undefined') return zeg('🎬 Recording does not work in this browser (try Chrome).');
        const type = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)) || '';
        const stukjes = []; rec = new MediaRecorder(stream, type ? { mimeType: type } : {});
        rec.ondataavailable = e => { if (e.data.size) stukjes.push(e.data); };
        rec.onstop = () => {
            stream.getTracks().forEach(t => t.stop()); rec = null;
            const blob = new Blob(stukjes, { type: type.split(';')[0] || 'video/webm' }), a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = `mm-recording-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.${type.includes('mp4') ? 'mp4' : 'webm'}`; a.click();
            zeg('🎬 Recording saved in your Downloads! Open it in the Dev Hub → 🎬 STUDIO to watch it in slow motion.');
        };
        stream.getVideoTracks()[0].onended = () => { if (rec) rec.stop(); };
        rec.start(500); setTimeout(() => { if (rec) rec.stop(); }, 60000);
        zeg('🎬 RECORDING... (max 60 seconds). Play the game! Press "🎬 Record gameplay" again to stop.');
        paneel.classList.remove('open');
    }
    // ⏰ BOB HOUDT DE DEADLINES IN DE GATEN: na het inloggen, en daarna elke 10 minuten (ook als het paneel dicht is)
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147482999;max-width:min(340px,calc(100vw - 28px));display:none;cursor:pointer;background:#14532d;color:#fff;border:2px solid #4ade80;border-radius:14px;padding:10px 14px;font:600 14px system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)';
    toast.onclick = () => { toast.style.display = 'none'; window.bobDevOpen(); kijkDeadlines(true); };
    document.body.appendChild(toast);
    const gemeld = new Set();
    async function kijkDeadlines(inPaneel) {
        if (!dev) return;
        try {
            const d = deadlines((await vraag('todo')).todo);
            if (inPaneel) { if (d.bijna.length) zeg('⏰ DEADLINE ALERT!\n' + d.tekst.split('\n').slice(0, d.bijna.length).join('\n')); return; }
            const nieuw = d.bijna.filter(x => !gemeld.has(x.text + x.due + x.dagen)); if (!nieuw.length) return;
            nieuw.forEach(x => gemeld.add(x.text + x.due + x.dagen));
            if (paneel.classList.contains('open') && log) zeg('⏰ DEADLINE ALERT!\n' + d.kort);
            else { toast.textContent = '🤖 Bob: ' + d.kort + ' (click me)'; toast.style.display = 'block'; clearTimeout(toast.tik); toast.tik = setTimeout(() => { toast.style.display = 'none'; }, 15000); }
        } catch (e) { /* (geen internet? dan later opnieuw) */ }
    }
    setTimeout(() => kijkDeadlines(false), 8000); setInterval(() => kijkDeadlines(false), 10 * 60 * 1000);
    function zeg(tekst, knoppen = [], jij = false) {
        if (!log) return null; const b = document.createElement('div'); b.className = 'ber' + (jij ? ' jij' : ''); b.textContent = tekst;
        knoppen.forEach(([t, f]) => { const k = document.createElement('button'); k.textContent = t; k.className = 'ga'; k.style.display = 'block'; k.style.marginTop = '6px'; k.onclick = f; b.appendChild(k); });
        log.appendChild(b); log.scrollTop = 1e6; return b;
    }
    const laadLive = async () => (await vraag('live', {}, false)).live || {};
    const CHECKS = {
        async server() { const t = performance.now(); try { await vraag('site', {}, false); const ms = Math.round(performance.now() - t); return { goed: ms < 3000, tekst: `Cloud doorman is online (${ms} ms)${ms >= 3000 ? ', but slow' : ''}.` }; } catch (e) { return { goed: false, tekst: 'The cloud doorman has a problem: ' + e.message }; } },
        async sites() { const uit = []; await Promise.all(SITES.map(async ([n, u]) => { try { await fetch(u, { mode: 'no-cors', cache: 'no-store' }); } catch (e) { uit.push(n); } })); return { goed: !uit.length, tekst: uit.length ? 'NOT reachable: ' + uit.join(', ') : `All ${SITES.length} sites are online.` }; },
        async bugs() { const b = (await vraag('reportget')).bugs || []; if (!b.length) return { goed: true, tekst: 'No bugs reported by players. 🎉' }; const dag = b.filter(x => Date.now() - new Date(x.last) < 86400000).length, top = b.slice().sort((a, c) => c.n - a.n).slice(0, 3).map(x => `• ${SPEL[x.g] || x.g}: ${String(x.m).slice(0, 60)} (${x.f}:${x.l}, ${x.n}×)`).join('\n'); return { goed: false, tekst: `${b.length} bug(s) in the list, ${dag} seen in the last 24 hours. The biggest:\n${top}` }; },
        async versies() { const v = (await vraag('versions')).versions || {}, rij = Object.entries(v).filter(([, x]) => x && x.date), zonder = Object.keys(v).filter(k => !(v[k] && v[k].date)); const oud = rij.sort((a, c) => new Date(a[1].date) - new Date(c[1].date))[0], dagen = oud ? Math.floor((Date.now() - new Date(oud[1].date)) / 86400000) : 0; return { goed: !zonder.length, tekst: `${rij.length} sites have version info${zonder.length ? ', missing: ' + zonder.join(', ') : ''}.${oud ? ` Longest without update: ${oud[0]} (${dagen} days).` : ''}` }; },
        async gifts() { const g = (await vraag('giftlist')).gifts || [], actief = g.filter(x => !x.off && x.left > 0), bijna = actief.filter(x => x.uses >= 3 && x.left <= Math.max(1, x.uses * 0.1)), snel = actief.filter(x => x.expires && new Date(x.expires) - Date.now() < 3 * 86400000); const w = [bijna.length && `${bijna.length} almost used up`, snel.length && `${snel.length} expire within 3 days`].filter(Boolean); return { goed: !w.length, tekst: `${actief.length} gift card(s) still active, used ${g.reduce((a, x) => a + (x.used || 0), 0)}× in total.${w.length ? ' Careful: ' + w.join(', ') + '.' : ''}` }; },
        async live() {
            const l = await laadLive(), nu = new Date(), regels = [], w = [], dicht = Object.keys(SPEL).filter(g => l.maintenance && l.maintenance[g]);
            if (dicht.length) w.push('🔧 MAINTENANCE is ON in: ' + dicht.map(g => SPEL[g]).join(', '));
            Object.entries(l.events || {}).forEach(([k, e]) => { if (new Date(e.until) > nu) regels.push(`🎉 ${k} ${(!e.from || new Date(e.from) <= nu) ? 'running' : 'planned'} until ${String(e.until).replace('T', ' ')}`); });
            if (l.message && l.message.text) regels.push(`📢 message: "${l.message.text.slice(0, 50)}"`);
            if (l.poll) regels.push(`🗳️ vote running: "${String(l.poll.question).slice(0, 40)}"`);
            if (l.mini && new Date(l.mini.until) > nu) regels.push(`⚡ Hub mini-event at ${String(l.mini.from).slice(11)}`);
            if (l.show && l.show.at + 200000 > Date.now()) regels.push(`🎬 Hub show ${showNaam(l.show.id)} at ${tijd(l.show.at)}`);
            const sales = Object.values(l.sales || {}).reduce((a, x) => a + (x || []).length, 0); if (sales) regels.push(`🏷️ ${sales} sale(s) active`);
            const uit = Object.entries(l.flags || {}).flatMap(([g, f]) => Object.keys(f).map(k => `${g}:${k}`)); if (uit.length) w.push('🔀 switched OFF: ' + uit.join(', '));
            return { goed: !w.length, tekst: [...w, ...regels].join('\n') || 'Nothing special is live right now: no events, messages or maintenance.' };
        },
        async economie() { const d = await vraag('reportget'), dagen = [], regels = [], stil = []; for (let i = 0; i < 7; i++) dagen.push(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10)); Object.keys(SPEL).forEach(g => { let e = 0, s = 0; dagen.forEach(dg => { const x = d.econ && d.econ[dg] && d.econ[dg][g]; if (x) { e += x.e; s += x.s; } }); if (!e && !s) return stil.push(SPEL[g]); regels.push(`${SPEL[g]}: +${e.toLocaleString()} / -${s.toLocaleString()} ${GELD[g]} ${s > e * 1.5 ? '📉 spending a lot' : e > s * 3 ? '📈 saving a lot (maybe make a sale?)' : '⚖️ OK'}`); }); return { goed: true, tekst: `Last 7 days:\n${regels.join('\n') || 'No data yet.'}${stil.length ? '\n😴 Quiet: ' + stil.join(', ') : ''}` }; },
        async shops() { const l = await laadLive(), d = await vraag('reportget'), gepland = Object.keys(SPEL).filter(g => l.shops && l.shops[g] && l.shops[g].date === vandaag() && l.shops[g].items.length); const best = Object.entries(d.buys || {}).flatMap(([g, b]) => Object.entries(b).map(([k, n]) => [g, k, n])).sort((a, c) => c[2] - a[2])[0]; return { goed: true, tekst: `${gepland.length ? 'Today you picked the shop of: ' + gepland.map(g => SPEL[g]).join(', ') + '.' : 'Today all shops are random.'}${best ? `\n🏆 Best seller ever: ${SPEL[best[0]]}: ${best[1]} (${best[2]}×)` : ''}` }; },
        async todo() { const t = (await vraag('todo')).todo || [], bezig = t.filter(x => x.col === 'bezig'), idee = t.filter(x => x.col === 'idee'), klaar = t.filter(x => x.col === 'klaar'); return { goed: bezig.length <= 5, tekst: `🔨 ${bezig.length} doing • 💡 ${idee.length} ideas • ✅ ${klaar.length} done.${bezig.length ? '\nNow doing: ' + bezig.slice(0, 3).map(x => '"' + String(x.text).slice(0, 40) + '"').join(', ') : ''}${idee.length ? '\nNewest idea: "' + String(idee[idee.length - 1].text).slice(0, 50) + '"' : ''}${deadlines(t).tekst ? '\n\n📅 DEADLINES\n' + deadlines(t).tekst : ''}` , goed2: !deadlines(t).bijna.length }; },
        async straks() { const nu = new Date(); let i = 0; while (i < 40 && seizoenFinale(i) < nu) i++; const s = SHOWS[i]; let mini = null; for (let d = 0; d < 8 && !mini; d++) { const dag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + d); if (dag.getDay() !== 6) continue; for (const u of [15, 20]) { const t2 = new Date(dag); t2.setHours(u, 0, 0, 0); if (!mini && t2.getTime() + 600000 > nu) mini = t2; } } return { goed: true, tekst: `${s ? `🎬 Next finale: ${s[1]} on ${seizoenFinale(i).toLocaleDateString()} 19:00 (in ${duur(seizoenFinale(i) - nu)})` : ''}${mini ? `\n⚡ Next mini-event: ${mini.toLocaleDateString()} ${mini.getHours()}:00 (in ${duur(mini - nu)})` : ''}` }; }
    };
    const NAMEN = { server: '🩺 Server', sites: '🌐 Sites', bugs: '🐞 Bugs', versies: '🏷️ Versions', gifts: '🎁 Gift cards', live: '📡 Live now', economie: '⚖️ Economy', shops: '🛍️ Shops', todo: '✅ To-dos', straks: '🗓️ What\'s next' };
    async function check(n) { const w = zeg(NAMEN[n] + ': checking... 🔍'); try { const r = await CHECKS[n](); if (r.goed2 === false) r.goed = false; w.remove(); zeg(NAMEN[n] + '\n' + ok(r.goed, r.tekst)); return r; } catch (e) { w.remove(); zeg(NAMEN[n] + '\n⚠️ I couldn\'t check this: ' + e.message); return { goed: false }; } }
    async function alles() { zeg('Okay, I\'ll check EVERYTHING for you! 🕵️'); const fout = []; for (const n of Object.keys(CHECKS)) { const r = await check(n); if (r && r.goed === false) fout.push(NAMEN[n]); } zeg(fout.length ? `📋 Done! Look at: ${fout.join(', ')}. The rest is fine ✅` : '📋 Done! Everything looks great. Go build something cool! 🚀'); }
    const WOORDEN = [
        [/alles|everything|check all|status|hoe gaat|how is/, 'alles'], [/bug|fout|error|crash|kapot|broken/, 'bugs'], [/online|site|bereikbaar|down|offline/, 'sites'], [/server|portier|doorman|cloud/, 'server'],
        [/versie|version|update|deploy/, 'versies'], [/gift|kaart|card|code|promo/, 'gifts'], [/live|event|onderhoud|maintenance|bericht|message|stem|poll|schakel|switch|sale|korting/, 'live'],
        [/econom|geld|money|bolts|munten|coins|snoep|candy|tickets/, 'economie'], [/shop|winkel|verkoop|sold|koop|buy|bestseller/, 'shops'], [/todo|to-do|to do|taak|taken|task|bezig|doing/, 'todo'], [/finale|show|seizoen|season|wanneer|when|next|volgende|mini/, 'straks']
    ];
    async function bobVraag(tekst) {
        const t = tekst.toLowerCase().replace(/^\s*bob[\s,:!]*/, '').trim(); if (!t) return;
        zeg(tekst, [], true);
        if (/^(help|hulp|commands?|opdrachten|wat kan je|wat kun je|what can you)/.test(t)) return zeg('🔍 I can CHECK: server, sites, bugs, versions, gift cards, live, economy, shops, to-dos, what\'s next ("check everything").\n\n' + window.BOB_DEV_HELP);
        try { if (await opdracht(tekst, { vraag, zeg }) !== false) return; } catch (e) { return zeg('⚠️ ' + e.message); }
        if (/^(hoi|hallo|hey|hi|yo)\b/.test(t)) return zeg('Hey boss! 👋 What should I check or do? Type "help" for all commands.');
        const hit = WOORDEN.find(([re]) => re.test(t));
        if (!hit) return zeg('Hmm, I don\'t understand that yet 🤔 Type "help" to see everything I can check and do.');
        if (hit[1] === 'alles') return alles();
        check(hit[1]);
    }
    window.bobDevOpen = () => { paneel.classList.add('open'); try { document.exitPointerLock(); } catch (e) { /* */ } if (!inhoud.children.length || (!dev && !inhoud.querySelector('.slot'))) { if (dev) tekenChat(); else tekenSlot(); } };
    window.bobDevKnop = (ouder, klasse = '') => {   // (elke game roept dit aan als zijn dev-paneel getekend wordt)
        if (!ouder || ouder.querySelector('[data-bobdev]')) return;
        const b = document.createElement('button'); b.dataset.bobdev = '1'; b.className = klasse; b.textContent = '🤖 BOB • DEV ASSISTANT';
        b.style.cssText = 'background:#16a34a;color:#fff;font-weight:700'; b.onclick = e => { e.stopPropagation(); window.bobDevOpen(); }; ouder.appendChild(b);
    };
})();
