// 🌸 MM-MAKKELIJK: één exclusieve cloud code (voor zusje) maakt ELKE M&M-game net iets makkelijker.
//   (gedeeld door alle M&M-games, net als mmzaterdag.js: <script src="mmmakkelijk.js" data-game="ra">)
//   🔒 In dit bestand staat NIET de code zelf, alleen de hash ervan (een "vingerafdruk", net als bij de dev-code).
//   Elke paar seconden kijkt het: welke cloud code gebruikt deze game? Klopt de vingerafdruk? Dan easy mode aan.
//   Wat er per game makkelijker wordt staat hieronder bij HAKEN. In potjes tegen andere spelers doet het NIETS (eerlijk is eerlijk).
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '';
    const SLEUTELS = { ra: 'robotarena_cloudcode', kd: 'kingdom_defense_cloud_code', sn: 'sn_cloud', ag: 'ag_cloud', bl: 'blokkenland_cloud', mc: 'mc_cloud', mw: 'mmworld_code', cr: 'mmcards_cloud' };
    if (!SLEUTELS[GAME]) return;
    const ZUS_HASHES = ['ed2766c7b472901231e19b53cd3f7e727231395f6e0b836652e7c852fb6b6614'];
    const M = window.MM_MAKKELIJK = { aan: false };

    // 🔍 de cloud code van deze game lezen en de vingerafdruk checken
    const code = () => { try { const c = String(localStorage.getItem(SLEUTELS[GAME]) || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 12 ? c : ''; } catch (e) { return ''; } };
    let laatst = null;
    async function check() {
        const c = code(); if (c === laatst) return; laatst = c;
        let aan = false;
        if (c && window.crypto && crypto.subtle) {
            const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('BBZUS:' + c));
            aan = ZUS_HASHES.includes([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''));
        }
        if (aan && !M.aan) melding();
        M.aan = aan;
    }
    function melding() {   // 🌸 een klein roze bordje dat 3 seconden blijft staan
        const d = document.createElement('div'); d.textContent = '🌸 Easy mode ON';
        d.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99999;background:#f9a8d4;color:#4a044e;font:bold 16px system-ui,sans-serif;padding:8px 16px;border-radius:14px;box-shadow:0 4px 14px #0006;pointer-events:none';
        (document.body || document.documentElement).appendChild(d); setTimeout(() => d.remove(), 3000);
    }

    // 🪝 per game: waar maken we het makkelijker? (we zetten een laagje om een functie van de game heen: een "wrapper")
    /* global auw:writable, au:writable, startGevecht:writable, speler, game, Game, G, teken, pijnPauze:writable, creatief */
    const HAKEN = {
        // 🤖 Robot Arena: je krijgt 75% schade
        ra: () => { const o = auw; auw = function (s, ...r) { return o.call(this, M.aan ? s * 0.75 : s, ...r); }; },
        // 🌃 M&M City: je krijgt 75% schade
        mc: () => { const o = au; au = function (n, ...r) { return o.call(this, M.aan ? n * 0.75 : n, ...r); }; },
        // 🌐 M&M World: je krijgt 75% schade
        mw: () => { const o = speler.au; speler.au = function (n, ...r) { return o.call(this, M.aan ? n * 0.75 : n, ...r); }; },
        // 🧱 Blokkenland: hele hartjes, dus 1 op de 4 klappen ontwijk je ("geluk!")
        bl: () => { const o = auw; auw = function (n, ...r) {
            if (M.aan && !creatief && !(pijnPauze > 0) && Math.random() < 0.25) { pijnPauze = 0.8; return; }
            return o.call(this, n, ...r); }; },
        // 👻 Spooky Nights: batterij gaat 25% langzamer leeg en de spoken lopen 20% trager
        sn: () => { const o = game.tick; game.tick = function (...a) {
            const voor = game.battery, r = o.apply(game, a);
            if (M.aan) {
                if (game.battery > 0 && game.battery < voor) { game.battery += (voor - game.battery) * 0.25; game.$('battery').innerText = Math.floor(game.battery); }
                if (game.monsterTimer > 0 && Math.random() < 0.2) game.monsterTimer--;
            }
            return r; }; },
        // 🕹️ Arcade: elke ronde 4 levens in plaats van 3
        ag: () => { const o = game.resetRonde; game.resetRonde = function (...a) { const r = o.apply(game, a); if (M.aan) { game.levens = 4; game.maxLevens = 4; } return r; }; },
        // 🏰 Kingdom Defense: je torens doen 20% meer schade (niet online en niet in battle mode)
        kd: () => { const o = Game.prototype.damageEnemy; Game.prototype.damageEnemy = function (e, n, ...r) { return o.call(this, e, M.aan && !this.onlineMode && !this.battle ? n * 1.2 : n, ...r); }; },
        // 🃏 M&M Cards: jouw kaarten hebben 25% meer HP in een gevecht tegen de computer
        cr: () => { const o = startGevecht; startGevecht = function (...a) { const r = o.apply(this, a);
            if (M.aan && G && G.ik) { G.ik.forEach(v => { v.max = Math.round(v.max * 1.25); v.hp = v.max; }); if (typeof teken === 'function') teken(); }
            return r; }; },
    };

    // 🚀 als alles geladen is: laagje erom zetten en elke 3 seconden de code checken (zo werkt het ook als ze de code net intypt)
    addEventListener('load', () => {
        try { HAKEN[GAME](); } catch (e) { console.warn('mmmakkelijk', e); }
        check(); setInterval(check, 3000);
    });
})();
