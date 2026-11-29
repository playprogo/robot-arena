'use strict';
// =====================================================================
// ✨ BETER: kleine dingen die het spel veel lekkerder laten voelen
//   🔥 killstreaks • 💥 schade-getallen • ⭐ speler-level • 🎁 dagelijkse beloning • 🐌 slow-motion bij een baas
// =====================================================================

// ---------------------------------------------------------------------
// 🐌 SLOW-MOTION: de tijd gaat even langzamer (tijdSchaal 0.3 = 30% van de snelheid)
// ---------------------------------------------------------------------
let tijdSchaal = 1;
function slowMo(seconden = 1.2) {
    tijdSchaal = 0.3;
    clearTimeout(slowMo.t);
    slowMo.t = setTimeout(() => { tijdSchaal = 1; }, seconden * 1000);   // (echte seconden, niet de langzame)
}

// ---------------------------------------------------------------------
// 🔥 KILLSTREAKS: snel achter elkaar robots slopen = grote tekst
// ---------------------------------------------------------------------
const STREAKS = { 2: ['DOUBLE KILL!', '#fde047'], 3: ['TRIPLE KILL!', '#fb923c'], 4: ['MEGA KILL!', '#f472b6'], 5: ['UNSTOPPABLE!', '#a78bfa'] };
function killstreak(combo) {
    const s = STREAKS[combo];
    if (!s) return;
    const el = document.getElementById('streakTekst');
    el.textContent = s[0];
    el.style.color = s[1];
    el.style.textShadow = `0 0 24px ${s[1]}`;
    el.classList.remove('knal'); void el.offsetWidth; el.classList.add('knal');   // de animatie opnieuw starten
    geluid(combo >= 4 ? 'golf' : 'headshot');
}

// ---------------------------------------------------------------------
// 💥 SCHADE-GETALLEN (aan/uit in Settings)
// ---------------------------------------------------------------------
let schadeGetallen = true;
try { schadeGetallen = localStorage.getItem('robotarena_getallen') !== 'uit'; } catch (e) { /* */ }
function tekenGetallenKnop() { document.getElementById('getallenKnop').textContent = schadeGetallen ? '💥 DAMAGE NUMBERS: ON' : '💥 DAMAGE NUMBERS: OFF'; }
document.getElementById('getallenKnop').addEventListener('click', e => {
    e.stopPropagation();
    schadeGetallen = !schadeGetallen;
    try { localStorage.setItem('robotarena_getallen', schadeGetallen ? 'aan' : 'uit'); } catch (er) { /* */ }
    tekenGetallenKnop();
});
tekenGetallenKnop();

// ---------------------------------------------------------------------
// ⭐ SPELER-LEVEL: alle XP die je verdient telt mee. Elk level = bolts!
// ---------------------------------------------------------------------
const levelVan = xp => Math.floor(Math.sqrt((xp || 0) / 150)) + 1;   // steeds meer XP nodig per level (wortel = langzamer omhoog)
const xpVoorLevel = lvl => (lvl - 1) * (lvl - 1) * 150;
function xpErbij(xp) {
    const voor = levelVan(opslag.xpTotaal);
    opslag.xpTotaal = (opslag.xpTotaal || 0) + xp;
    const na = levelVan(opslag.xpTotaal);
    if (na > voor) {
        const bonus = 25 * na;
        opslag.bolts += bonus;
        setTimeout(() => { toonBanner(`⭐ LEVEL ${na}!`, `+${bonus} ⚙️ BOLTS`); geluid('golf'); }, 300);
    }
    tekenLevel();
}
function tekenLevel() {
    const el = document.getElementById('levelBalk');
    if (!el) return;
    const lvl = levelVan(opslag.xpTotaal), van = xpVoorLevel(lvl), tot = xpVoorLevel(lvl + 1);
    const deel = Math.min(1, ((opslag.xpTotaal || 0) - van) / (tot - van));
    el.innerHTML = `<b>⭐ LVL ${lvl}</b><div class="lvlBalk"><div style="width:${deel * 100}%"></div></div><span>${(opslag.xpTotaal || 0) - van}/${tot - van} XP</span>`;
}
tekenLevel();

// ---------------------------------------------------------------------
// 🎁 DAGELIJKSE BELONING: elke dag dat je speelt bolts, en hoe meer dagen achter elkaar, hoe meer (max 7)
// ---------------------------------------------------------------------
(() => {
    let login = { dag: 0, reeks: 0 };
    try { login = JSON.parse(localStorage.getItem('robotarena_login') || 'null') || login; } catch (e) { /* */ }
    const vandaag = vandaagNr();
    if (login.dag === vandaag) return;   // vandaag al gehad
    login.reeks = login.dag === vandaag - 1 ? Math.min(7, login.reeks + 1) : 1;   // gisteren ook gespeeld? dan gaat je reeks omhoog
    login.dag = vandaag;
    try { localStorage.setItem('robotarena_login', JSON.stringify(login)); } catch (e) { /* */ }
    const bolts = 50 * login.reeks;
    opslag.bolts += bolts;
    bewaar();
    const vak = document.getElementById('dagBeloning');
    vak.innerHTML = `<b>🎁 DAILY REWARD • DAY ${login.reeks}</b> +${bolts} ⚙️
        <div class="dagen">${[1, 2, 3, 4, 5, 6, 7].map(d => `<span class="${d <= login.reeks ? 'ja' : ''}">${d === 7 ? '💎' : d}</span>`).join('')}</div>
        <small>Come back tomorrow for more!</small>`;
    vak.classList.remove('verborgen');
    setTimeout(() => vak.classList.add('verborgen'), 9000);
})();
