'use strict';
// =====================================================================
// 🎁 GIFTCARDS: codes van 35 tekens die je kunt uitdelen (gratis, voor vrienden).
// Inwisselen bij SETTINGS → 🔑 CODE. Elke code werkt 1 keer per speler.
// Hier staan ALLEEN de vingerafdrukken (SHA-256 hashes) van de codes, niet de codes zelf:
// zo kan niemand ze uit de broncode halen. (De echte codes staan buiten deze map, in giftcards/.)
// =====================================================================
const CADEAU_HASHES = {
"6c35794fcae350e18f0628266e6e3c769bdf62dc291167f34ab5ee85162ca61a": [
"bolts",
500
],
"591a83a2a0e73f5582264f79f64ab548aaddfbc1517835abf3de70c9dca37900": [
"bolts",
500
],
"bfac760a4076ab3f2d3362ec060b879520aca3b1cf0c05e0b7ccf537de15dcfd": [
"bolts",
500
],
"32f8c579fcb9904c2a3a11808d49bfcd654707164de75f01f102eda047dc2c39": [
"bolts",
500
],
"676a54d4f857086b06f01c6ba2464033beecefd2d4f9fb553dfe77c3fd57c482": [
"bolts",
500
],
"dd854aecaabf7a351875ee773b45d232ea29565a0e400cd25172b7be6e36f070": [
"bolts",
500
],
"96f12f3909249cda0d1fa09899b7dcbdfe24d49166224d2f47b9d38bdcddb6ba": [
"bolts",
500
],
"74a3fcfab1c882cbb06cd4eb86f3ef3ba73f6e143d15ff63904d3932cf780bb5": [
"bolts",
500
],
"f03d133808ec1731d9f31e8e1f238cd853c0951a8f4f7957e089a56b4b317af3": [
"bolts",
1000
],
"e0492f87a85ee8c2c93a6283d551a5e9946a7ea195467eae4c12ee656d48be4c": [
"bolts",
1000
],
"d5f39a4a612199e0944f39e638cf461adb8b24170fd74885524b7512eff8ff5c": [
"bolts",
1000
],
"0c31c80e336a462beacff97d0c79a60732213fd794c78544be1cd34b3a5e3bcc": [
"bolts",
1000
],
"3c2b17712bf76335e60c753e21de5f878c956c83078c4aca3afa5aa1dd03a55e": [
"bolts",
1000
],
"7d36a275c37d84ebd49eb1cec69b1c5f850dec20b33490a13badb9ec44bd82c5": [
"bolts",
1000
],
"dfb533b4ec356b744bed52d69d847f8b76543721dc106588db2138fe927d8fa3": [
"bolts",
2500
],
"a636cb53dd94d7060ee13b03cdd3d60203a68b731335ea5e08cba00eebc0a01f": [
"bolts",
2500
],
"0aa072d367962f4c257b88fa936f651559f89fa5c350ee7ec7bd63dc9dc55f1c": [
"bolts",
2500
],
"d5c2caa2bcbc3f9b59bb07d8e432cabc2eddf8492b928468d330c03e72a7b796": [
"bolts",
2500
],
"f1606283e7052d6edb7fb5b570823003a019abe4c7d03ebe0f64331ed010b4b9": [
"vorm",
"ninja"
],
"668c42572d5b21dcead0896ae9febad30fcd8ba915dbe86ee7ab970a62e131ff": [
"vorm",
"ninja"
],
"fe0de93c693289c93728153dd179ca3977e3314e36957c0ed0d5f33c8fe2ebbb": [
"vorm",
"piraat"
],
"e90fcaaf132d21ceff6cf6e6ad871c9f37c0ac20c131c3f1ec38cb710f758e16": [
"vorm",
"piraat"
],
"6893de41cf0755d9205d10b48b6f963864444b29d7ed62061865de96e14414fa": [
"kleur",
"goud"
],
"c8c7cd8ec9db45aafe7aee2189167381556f4d974236178d7116fd23d5d99e08": [
"vorm",
"dino"
],
"42314dcc662c48707b9c6d7b3f78fe0a01f5261d523feb7cfef02de37658a8c6": [
"mythic",
1
]
};

// 🎁 de EXCLUSIEVE GIFT CARD-skin: die krijg je bij ELKE giftcard (en kun je nergens anders krijgen, ook niet in de shop)
const CADEAU_SKIN = 'giftcard';
SPELER_SKINS[CADEAU_SKIN] = { naam: 'Gift Card Hero', cadeau: true, metaal: '#fef3c7', donker: '#831843', accent: '#f472b6', accent2: '#facc15', kleur: '#db2777', fel: '#fde047' };
// heb je al eerder een giftcard ingewisseld? dan krijg je de skin er alsnog bij
if ((opslag.cadeaus || []).length && !opslag.spelerSkins.includes(CADEAU_SKIN)) { opslag.spelerSkins.push(CADEAU_SKIN); bewaar(); }

async function hashVan(tekst) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tekst));
    return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}
/** probeer een giftcard-code. Geeft een tekst terug om te laten zien (of '' als het geen giftcard is) */
async function probeerCadeau(tekst) {
    const schoon = String(tekst || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (schoon.length !== 35) return '';
    const h = await hashVan(schoon);
    let beloning = CADEAU_HASHES[h];
    opslag.cadeaus = opslag.cadeaus || [];
    if (opslag.cadeaus.includes(h)) return '⚠️ You already used this gift card!';
    if (!beloning) {   // 💻 niet een van de geprinte kaarten? Misschien gemaakt op de DEV-website: vraag het aan de cloud-portier
        try {
            const r = await fetch(typeof CLOUD_URL !== 'undefined' ? CLOUD_URL : 'https://kingdom-devense.vercel.app/api/cloud-save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'giftredeem', gift: schoon }) });
            const d = await r.json();
            if (r.status === 410) return '⚠️ This gift card is used up!';
            if (!r.ok || !Array.isArray(d.reward)) return '';
            beloning = d.reward;
        } catch (e) { return '⚠️ Could not check this gift card (no internet?)'; }
    }
    const [soort, waarde] = beloning;
    let tekstBeloning = '';
    if (soort === 'bolts') { opslag.bolts += waarde; tekstBeloning = `+${waarde} ⚙️ BOLTS`; }
    if (soort === 'kleur') { if (!opslag.spelerSkins.includes(waarde)) opslag.spelerSkins.push(waarde); tekstBeloning = `${SPELER_SKINS[waarde] ? SPELER_SKINS[waarde].naam : waarde} color skin`; }
    if (soort === 'vorm') { opslag.vormSkins = opslag.vormSkins || ['standaard']; if (!opslag.vormSkins.includes(waarde)) opslag.vormSkins.push(waarde); tekstBeloning = `${typeof VORM_SKINS !== 'undefined' && VORM_SKINS[waarde] ? VORM_SKINS[waarde].naam : waarde} skin`; }
    if (soort === 'sidekick' && typeof SIDEKICKS !== 'undefined' && SIDEKICKS[waarde]) { if (!opslag.sidekicks.includes(waarde)) opslag.sidekicks.push(waarde); tekstBeloning = `🐾 ${SIDEKICKS[waarde].naam} sidekick`; }
    if (soort === 'wapen' && typeof NIEUWE_WAPENS !== 'undefined' && NIEUWE_WAPENS[waarde]) { if (!opslag.nieuweWapens.includes(waarde)) opslag.nieuweWapens.push(waarde); tekstBeloning = `🔫 ${NIEUWE_WAPENS[waarde].naam} (new weapon)`; }
    if (soort === 'mythic' && typeof pakPiraatToken === 'function') { pakPiraatToken(); tekstBeloning = '💎 THE MYTHIC BOLT: the whole shop is yours'; }   // 💎 (in de code heet hij nog piraatToken)
    if (!opslag.spelerSkins.includes(CADEAU_SKIN)) { opslag.spelerSkins.push(CADEAU_SKIN); tekstBeloning += ' + the EXCLUSIVE "Gift Card Hero" skin'; }   // 🎁
    opslag.cadeaus.push(h);
    bewaar();
    if (typeof cloudOpslaan === 'function') setTimeout(cloudOpslaan, 500);   // ☁️ meteen in je cloud save (dan kun je hem nergens nog een keer gebruiken)
    toonBanner('🎁 GIFT CARD!', tekstBeloning.toUpperCase());
    geluid('powerup');
    return `🎁 Gift card redeemed: ${tekstBeloning}!`;
}
