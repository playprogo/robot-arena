'use strict';
// =====================================================================
// ⚡ ZATERDAG MINI-EVENT (dit bestand staat in ALLE M&M-games, precies hetzelfde)
//   Elke zaterdag 2 keer 10 minuten (15:00 en 20:00) een speciale regel, bijvoorbeeld "alleen raketwerpers"
//   of "dubbele blobs". Elke week een andere regel. Speel 3 minuten mee tijdens het event = een kleine beloning.
//   <script src="mmzaterdag.js" data-game="ra"></script>   (ra / kd / sn / ag / bl)
//   🧪 testen: localStorage.mm_mini_test = 'aan' (of de id van een regel, bv. 'maan')
// =====================================================================
(() => {
    const tag = document.currentScript, SPEL = (tag && tag.dataset.game) || 'ra';
    const TIJDEN = [15, 20];          // ⏰ de uren waarop het begint (op zaterdag)
    const DUUR = 10, SPEEL_NODIG = 180;   // 10 minuten lang • 3 minuten (180 s) meespelen voor de beloning
    const tl2 = (nl, en) => typeof tl === 'function' ? tl(nl, en) : en;
    const zet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } };
    const lees = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

    // 🎲 per game: de regels, de beloning en hoe je die krijgt
    const SPELLEN = {
        ra: {
            beloning: '+300 ⚙️',
            regels: [
                { id: 'raket', naam: '🚀 ROCKETS ONLY', uitleg: 'Everybody gets the rocket launcher!' },
                { id: 'maan', naam: '🌙 MOON GRAVITY', uitleg: 'Super high jumps all match long' },
                { id: 'dubbel', naam: '⚙️ DOUBLE BOLTS', uitleg: 'Every bolt and XP counts double' }
            ],
            geef() { opslag.bolts += 300; bewaar0(); },
            elkeKeer(r) {   // (5x per seconde)
                if (typeof gestart === 'undefined' || !gestart) return;
                if (r === 'maan' && typeof maanTot !== 'undefined') maanTot = Math.max(maanTot, Date.now() + 1500);
                if (r === 'dubbel' && typeof dubbelTot !== 'undefined') dubbelTot = Math.max(dubbelTot, Date.now() + 1500);
                if (r === 'raket' && typeof kiesWapen === 'function' && typeof WAPENS !== 'undefined' && WAPENS.raketwerper && actiefWapen !== 'raketwerper' && !(typeof modus !== 'undefined' && modus === 'br')) kiesWapen('raketwerper');
            }
        },
        kd: {
            beloning: '+200 MMC',
            regels: [
                { id: 'blobs', naam: '🟢 DOUBLE BLOBS', uitleg: 'Every wave sends twice as many blobs!' },
                { id: 'goud', naam: '💰 GOLD RUSH', uitleg: 'Every blob gives double MMC' },
                { id: 'snel', naam: '💨 SPEEDY BLOBS', uitleg: 'All blobs run 35% faster' }
            ],
            geef() { const p = game.progress; p.daily.pouch = Math.min(10000, p.daily.pouch + 200); p.save(); game.collectDailyPouch(); },
            klaarzetten() {
                const P = typeof Game !== 'undefined' && Game.prototype.addIncome ? Game.prototype : game;   // (op de "bouwtekening", dan werkt het ook als er een nieuw spel begint)
                const oud = P.addIncome;
                P.addIncome = function (n, ...rest) { return oud.call(this, mmMiniRegel() === 'goud' ? n * 2 : n, ...rest); };
            },
            elkeKeer(r) {
                if (typeof game === 'undefined' || !game.waves) return;
                if (r === 'blobs') { const q = game.waves.spawnQueue || []; q.slice().forEach(e => { if (e && !e.mmMini) { e.mmMini = true; q.push({ ...e, mmMini: true }); } }); }
                if (r === 'snel') (game.enemies || []).forEach(e => { if (!e.mmMini) { e.mmMini = true; e.speed *= 1.35; } });
            }
        },
        sn: {
            beloning: '+40 🍬',
            regels: [
                { id: 'snoep', naam: '🍬 DOUBLE CANDY', uitleg: 'Survive the night = double candy' },
                { id: 'stroom', naam: '🔋 POWER SAVER', uitleg: 'Your battery lasts much longer' }
            ],
            geef() { snoep += 40; snZet('sn_snoep', snoep); snTekenKnop(); },
            klaarzetten() {
                const oud = game.showWinScreen.bind(game);
                game.showWinScreen = function () {
                    oud();
                    if (mmMiniRegel() !== 'snoep' || (typeof snAdminOver === 'function' && snAdminOver() > 0)) return;
                    const erbij = Math.round(10 * game.night * (typeof SN_SNOEP_KEER !== 'undefined' ? SN_SNOEP_KEER : 1));
                    snoep += erbij; snZet('sn_snoep', snoep); snTekenKnop();
                    game.$('win-sub').innerText += `  ⚡ +${erbij} 🍬 MINI-EVENT`;
                };
            },
            elkeKeer(r) { if (r === 'stroom' && typeof game !== 'undefined' && game.battery > 0 && game.battery < 100) game.battery = Math.min(100, game.battery + 0.03); }   // (5x per seconde = +0,15 per seconde)
        },
        ag: {
            beloning: '+10 🎟️',
            regels: [
                { id: 'tickets', naam: '🎟️ DOUBLE TICKETS', uitleg: 'Every round you win gives double tickets' },
                { id: 'boost', naam: '🚀 FREE BOOST', uitleg: 'Get a free boost for your next round' }
            ],
            geef() { tickets += 10; agZet('ag_tickets', tickets); agTekenKnop(); },
            klaarzetten() {
                const oud = game.gewonnen.bind(game);
                game.gewonnen = function () {
                    const baas = game.baas; oud();
                    if (mmMiniRegel() !== 'tickets' || (typeof agAdminOver === 'function' && agAdminOver() > 0)) return;
                    const erbij = baas ? 3 : 1;
                    tickets += erbij; agZet('ag_tickets', tickets); agTekenKnop();
                    try { game.screen.log(`⚡ MINI-EVENT: +${erbij} extra ticket${erbij > 1 ? 's' : ''}!`, 'log-success'); } catch (e) { /* */ }
                };
            },
            elkeKeer(r, sleutel) {
                if (r !== 'boost' || lees('mm_mini_boost') === sleutel || typeof AG_BOOSTS === 'undefined') return;
                zet('mm_mini_boost', sleutel);
                const ids = Object.keys(AG_BOOSTS), l = agLees('ag_boosts', []), id = ids[Math.floor(Math.random() * ids.length)];
                if (!l.includes(id)) l.push(id); agZet('ag_boosts', l);
            }
        },
        bl: {
            beloning: '+40 🪙',
            regels: [
                { id: 'munten', naam: '🪙 DUBBELE MUNTEN', en: '🪙 DOUBLE COINS', uitleg: 'Alles geeft dubbele munten', uitlegEn: 'Everything gives double coins' },
                { id: 'sprong', naam: '🦘 SUPERSPRONG', en: '🦘 SUPER JUMP', uitleg: 'Je springt veel hoger', uitlegEn: 'You jump way higher' }
            ],
            geef() { munten += 40; blZet('blokkenland_munten', munten); blTekenKnop(); },
            klaarzetten() {
                this.klaarzetten2();
                const oud = blMunten;
                blMunten = function (n, waarom) { return oud(mmMiniRegel() === 'munten' ? n * 2 : n, waarom); };
            },
            klaarzetten2() {   // 🦘 in de game loop: net gesprongen? dan een extra zetje omhoog
                let gesprongen = false; const oudLoop = loop;
                loop = function (t) {
                    oudLoop(t);
                    if (mmMiniRegel() !== 'sprong' || typeof speler === 'undefined') return;
                    if (speler.opGrond) gesprongen = false; else if (!gesprongen && speler.vy < -480) { speler.vy -= 300; gesprongen = true; }
                };
            },
            elkeKeer() { /* */ }
        }
    };
    const S = SPELLEN[SPEL]; if (!S) return;
    function bewaar0() { try { if (typeof bewaar === 'function') bewaar(); if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk(); } catch (e) { /* */ } }   // (Robot Arena: opslaan)
    const regelNaam = r => SPEL === 'bl' ? tl2(r.naam, r.en) : r.naam, regelUitleg = r => SPEL === 'bl' ? tl2(r.uitleg, r.uitlegEn) : r.uitleg;

    /** ⏰ is er NU een mini-event? → { regel, van, tot, sleutel } of null */
    function nu(d = new Date()) {
        if (typeof window.mmUit === 'function' && window.mmUit('mini')) return null;   // (🔀 uitgezet in de Dev Hub)
        const test = lees('mm_mini_test');
        const hub = window.MM_LIVE && window.MM_LIVE.mini;   // ⚡ door een dev gestart in de Dev Hub
        if (hub && hub.until && d >= new Date(hub.from || 0) && d < new Date(hub.until)) {
            const wk = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000 + 3) / 7);
            const r = S.regels.find(x => x.id === (hub.rules && hub.rules[SPEL])) || S.regels[wk % S.regels.length];
            return { regel: r, van: new Date(hub.from || d), tot: new Date(hub.until), sleutel: 'hub-' + (hub.from || hub.until) };
        }
        const week = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000 + 3) / 7);   // (elke week een nieuw nummer)
        let regel = S.regels[week % S.regels.length];
        if (test) { const r = S.regels.find(x => x.id === test); if (r) regel = r; const van = new Date(d); van.setSeconds(0, 0); return { regel, van, tot: new Date(van.getTime() + DUUR * 60000), sleutel: 'test-' + van.getHours() }; }
        if (d.getDay() !== 6) return null;
        for (const uur of TIJDEN) {
            const van = new Date(d); van.setHours(uur, 0, 0, 0); const tot = new Date(van.getTime() + DUUR * 60000);
            if (d >= van && d < tot) return { regel, van, tot, sleutel: `${d.toDateString()}-${uur}` };
        }
        return null;
    }
    /** het volgende event vandaag (binnen een uur), voor de aankondiging */
    function straks(d = new Date()) {
        if (d.getDay() !== 6) return null;
        for (const uur of TIJDEN) { const van = new Date(d); van.setHours(uur, 0, 0, 0); const over = van - d; if (over > 0 && over < 60 * 60000) return { over, uur, regel: nu(van).regel }; }
        return null;
    }
    window.mmMiniRegel = () => { const e = nu(); return e ? e.regel.id : null; };
    window.mmMiniNu = nu;

    // 🏷️ het bordje
    const bord = document.createElement('div'); bord.id = 'mmMiniBord';
    bord.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);bottom:${SPEL === 'ra' ? 140 : 56}px;z-index:9995;padding:6px 14px;border-radius:999px;border:2px solid #facc15;background:rgba(28,25,23,.92);color:#fde68a;font:700 13px system-ui,sans-serif;pointer-events:none;display:none;white-space:nowrap;box-shadow:0 0 16px rgba(250,204,21,.35)`;
    document.body.appendChild(bord);

    // 🎮 meespelen = de laatste 20 seconden iets gedrukt, en het tabblad is open
    let laatsteActie = 0;
    ['keydown', 'pointerdown'].forEach(t => addEventListener(t, () => { laatsteActie = Date.now(); }, true));
    let vorige = Date.now();
    let pogingen = 0;   // (het spel is soms nog niet klaar: dan proberen we het zo nog eens)
    const zetKlaar = () => { try { if (S.klaarzetten) S.klaarzetten(); } catch (e) { if (++pogingen < 40) setTimeout(zetKlaar, 500); } };
    setTimeout(zetKlaar, 800);
    setInterval(() => {
        const e = nu(), t = Date.now(), dt = Math.min(1, (t - vorige) / 1000); vorige = t;
        if (e) {
            try { S.elkeKeer(e.regel.id, e.sleutel); } catch (er) { /* */ }
            const k = 'mm_mini_' + SPEL + '_' + e.sleutel, gehad = lees(k + '_ok') === '1';
            let gespeeld = Number(lees(k)) || 0;
            if (!gehad && !document.hidden && t - laatsteActie < 20000) { gespeeld += dt; zet(k, String(gespeeld)); }
            if (!gehad && gespeeld >= SPEEL_NODIG) {
                zet(k + '_ok', '1');
                try { S.geef(); } catch (er) { /* */ }
                bord.style.borderColor = '#4ade80';
            }
            const over = Math.max(0, e.tot - t), mm = Math.floor(over / 60000), ss = String(Math.floor(over / 1000) % 60).padStart(2, '0');
            const status = lees(k + '_ok') === '1' ? tl2(`✔ ${S.beloning} gekregen!`, `✔ ${S.beloning} collected!`) : tl2(`speel nog ${Math.ceil((SPEEL_NODIG - gespeeld) / 60)} min = ${S.beloning}`, `play ${Math.ceil((SPEEL_NODIG - gespeeld) / 60)} more min = ${S.beloning}`);
            bord.textContent = `⚡ MINI-EVENT: ${regelNaam(e.regel)} • ${mm}:${ss} • ${status}`;
            bord.title = regelUitleg(e.regel);
            bord.style.display = 'block';
        } else {
            const s = straks();
            if (s) { bord.textContent = tl2(`⚡ ZATERDAG MINI-EVENT om ${s.uur}:00: ${regelNaam(s.regel)} (over ${Math.ceil(s.over / 60000)} min)`, `⚡ SATURDAY MINI-EVENT at ${s.uur}:00: ${regelNaam(s.regel)} (in ${Math.ceil(s.over / 60000)} min)`); bord.style.borderColor = '#facc15'; bord.style.display = 'block'; }
            else bord.style.display = 'none';
        }
    }, 200);
})();
