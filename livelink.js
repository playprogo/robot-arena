'use strict';
// =====================================================================
// 📡 LIVE-LINK: Robot Arena luistert naar de DEV HUB (via mmlive.js → window.MM_LIVE)
//   ⭐⚙️ dubbele XP / dubbele bolts • 🛍️ de daily shop die de devs hebben gekozen • 🏆 wereld-records
// =====================================================================
const liveEvent = naam => !!(window.MM_LIVE && window.MM_LIVE.events && window.MM_LIVE.events[naam]);

// ⭐⚙️ DUBBEL: alles wat je verdient gaat x2 (verdien() is de plek waar ALLE beloningen langskomen)
if (typeof verdien === 'function') {
    const oud = verdien;
    verdien = function (bolts, xp, precies) {
        return oud(liveEvent('dubbelBolts') ? bolts * 2 : bolts, liveEvent('dubbelXP') ? xp * 2 : xp, precies);
    };
}

// 🛍️ DAILY SHOP: hebben de devs voor VANDAAG items gekozen? Dan liggen die in de shop
function liveVandaag() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
if (typeof dagShop === 'function') {
    const oud = dagShop;
    dagShop = function () {
        const shop = window.MM_LIVE && window.MM_LIVE.shop;
        if (shop && shop.date === liveVandaag() && Array.isArray(shop.items) && shop.items.length) {
            const pool = typeof shopPool === 'function' ? shopPool() : [];
            const gekozen = shop.items.map(it => pool.find(p => p.soort === it.soort && String(p.id) === String(it.id))).filter(Boolean);
            if (gekozen.length) return gekozen;   // (onbekende items slaan we over)
        }
        return oud();
    };
}
// als de live-info binnenkomt terwijl je in de shop kijkt: meteen opnieuw tekenen
addEventListener('mmlive', () => { try { if (typeof tekenShop === 'function' && document.querySelector('#tab-shop:not(.verborgen), .shopScherm:not(.verborgen)')) tekenShop(); } catch (e) { /* */ } });

// 🏆 WERELD-RECORDS: je beste score en je beste Endless-wave (alleen met je woordblok-bijnaam, nooit een echte naam)
const RECORD_URL = typeof CLOUD_URL !== 'undefined' ? CLOUD_URL : 'https://kingdom-devense.vercel.app/api/cloud-save';
async function stuurRecords() {
    if (typeof ALT_ACCOUNT !== 'undefined' && ALT_ACCOUNT) return;   // 🧪 niet vanaf je alt-account
    const p = typeof vr !== 'undefined' && vr.profiel;
    if (!p || !/^\d{1,2}\.\d{1,2}\.\d{1,2}$/.test(String(p.n || ''))) return;   // nog geen vriendenprofiel = geen records
    const waardes = { 'ra-score': typeof beste === 'number' ? Math.floor(beste) : 0, 'ra-endless': (opslag.stats && opslag.stats.besteEndless) || 0 };
    for (const [cat, waarde] of Object.entries(waardes)) {
        const sleutel = 'robotarena_record_' + cat;
        let vorige = 0; try { vorige = Number(localStorage.getItem(sleutel)) || 0; } catch (e) { /* */ }
        if (!(waarde > vorige)) continue;   // (alleen als je beter bent dan wat we al stuurden)
        try {
            const r = await fetch(RECORD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'recordsubmit', cat, nick: p.n, icon: Number(p.i) || 0, value: waarde }) });
            if (r.ok) { try { localStorage.setItem(sleutel, String(waarde)); } catch (e) { /* */ } }
        } catch (e) { /* geen internet: later nog een keer */ }
    }
}
setTimeout(stuurRecords, 10000);
setInterval(stuurRecords, 90 * 1000);
