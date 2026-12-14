// ✨ M&M HUB-STIJL (dit bestand staat in ELKE M&M-game, net als mmwereld.js)
// Geeft alle GEDEELDE M&M-schermen dezelfde look als de Dev Hub: 🌍 M&M Mega, 🏆 trofeeënpad, 🎁 weekkist,
// 📝 patch notes, 🗳️ stemvraag, 🧠 quiz, 🛍️ shop/duel. De eigen stijl van elke game zelf blijft zoals hij is!
// De kleuren komen van het huidige M&M-chapter (dezelfde 3,5-weken-klok als alle games).
// Laad dit bestand als LAATSTE: dan wint deze stijl van de oude.
(() => {
    if (document.getElementById('mmHubStijl')) return;
    // 🎨 de kleuren van het huidige chapter
    const CHAPTER_KLEUR = [['#a855f7', '#22d3ee'], ['#22c55e', '#e879f9'], ['#facc15', '#22d3ee'], ['#ef4444', '#3b82f6'], ['#22c55e', '#f472b6']];
    const start = i => { if (i <= 0) return new Date(2026, 11, 1); const d = new Date(2027, 0, 3); d.setDate(d.getDate() + Math.round((i - 1) * 24.5)); return d; };
    let nr = 0; const nu = new Date(); while (nr < 500 && start(nr + 1) <= nu) nr++;
    const [A, B] = CHAPTER_KLEUR[Math.min(CHAPTER_KLEUR.length - 1, Math.floor(nr / 4))];
    // 🔤 hetzelfde lettertype als de Dev Hub
    const font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Rajdhani:wght@500;700&display=swap'; document.head.appendChild(font);
    const PANELEN = '.mmwKaart, #mmTrofeeVak, #mmNotes .doos, #mmStemvraag .doos, .mmQuiz .doos, #agShopVak, #duelVak, .mmKistOpen';
    const KNOPPEN = '#mmwKnop, #mmTrofeeKnop, #mmKistKnop, #mmQuizKnop, #agShopKnop, #duelKnop';
    const TITELS = '.mmwKaart h2, .mmtKop, #mmNotes .doos h2, #mmNotes .doos h3, #mmStemvraag .doos h2, #mmStemvraag .doos h3, .mmQuiz .doos h2';
    const css = document.createElement('style'); css.id = 'mmHubStijl';
    css.textContent = `
    :root { --mmA: ${A}; --mmB: ${B}; }
    /* 🪟 panelen: donker glas, ronde hoeken, gloed in de chapterkleuren */
    ${PANELEN} { background: linear-gradient(160deg, rgba(18, 14, 40, .97), rgba(3, 4, 14, .97)) !important; border: 1px solid color-mix(in srgb, var(--mmA) 60%, transparent) !important;
        border-radius: 20px !important; box-shadow: 0 22px 60px rgba(0, 0, 0, .65), 0 0 38px color-mix(in srgb, var(--mmA) 28%, transparent) !important;
        font-family: Rajdhani, system-ui, sans-serif !important; color: #f1f5f9 !important; font-size: 15px; animation: mmHubIn .35s ease-out both; }
    .mmwKaart, #mmTrofeeVak, .mmQuiz .doos, #agShopVak, #duelVak { position: relative; }
    .mmwKaart::before, #mmTrofeeVak::before, .mmQuiz .doos::before, #mmNotes .doos::before, #mmStemvraag .doos::before { content: ''; position: absolute; left: 18px; right: 18px; top: 0; height: 2px; border-radius: 2px; background: linear-gradient(90deg, transparent, var(--mmA), var(--mmB), transparent); }
    #mmNotes .doos, #mmStemvraag .doos { position: relative; }
    @keyframes mmHubIn { from { opacity: 0; } }
    /* 🏷️ titels: een kleine bewegende banner, net als boven de tabs in de Dev Hub */
    ${TITELS} { font-family: Orbitron, system-ui, sans-serif !important; font-weight: 900 !important; letter-spacing: 1.5px; color: #fff !important; padding: 10px 14px; border-radius: 14px; margin-top: 0;
        background: linear-gradient(120deg, color-mix(in srgb, var(--mmA) 32%, #05030f), color-mix(in srgb, var(--mmB) 26%, #05030f), color-mix(in srgb, var(--mmA) 32%, #05030f)); background-size: 300% 300%; animation: mmHubGolf 10s ease infinite;
        text-shadow: 0 0 14px color-mix(in srgb, var(--mmA) 70%, transparent); }
    .mmwKaart h3 { font-family: Orbitron, system-ui, sans-serif; letter-spacing: 1px; font-size: 14px; color: var(--mmB); }
    @keyframes mmHubGolf { 50% { background-position: 100% 50%; } }
    /* 🔘 knoppen in de panelen */
    :is(${PANELEN}) button { border-radius: 12px !important; font-family: Orbitron, system-ui, sans-serif; letter-spacing: .5px; transition: transform .15s, box-shadow .15s, filter .15s; }
    :is(${PANELEN}) button:hover { transform: translateY(-2px); filter: brightness(1.12); box-shadow: 0 8px 18px color-mix(in srgb, var(--mmB) 30%, transparent); }
    :is(${PANELEN}) input { border-radius: 12px !important; } :is(${PANELEN}) input:focus { outline: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--mmB) 35%, transparent); }
    /* 🧩 kaartjes in de panelen (trofeeënpad, Bob's post) zweven bij hover */
    .mmtStap { border-radius: 12px !important; transition: transform .15s, box-shadow .15s; } .mmtStap:hover { transform: translateX(4px); box-shadow: 0 0 14px color-mix(in srgb, var(--mmA) 30%, transparent); }
    .mmtBalk, .mmwBalk { border-radius: 99px !important; } .mmtBalk i, .mmwBalk i { background: linear-gradient(90deg, var(--mmA), var(--mmB)) !important; }
    /* 💊 de zwevende knoppen: ronde pillen met glas, ze houden hun eigen kleur */
    ${KNOPPEN} { border-radius: 999px !important; backdrop-filter: blur(6px); font-family: Orbitron, system-ui, sans-serif !important; font-weight: 700 !important; font-size: 12px !important; letter-spacing: .5px; transition: transform .15s, box-shadow .15s, filter .15s; }
    :is(${KNOPPEN}):hover { transform: translateY(-3px); filter: brightness(1.15); box-shadow: 0 10px 22px rgba(0, 0, 0, .45), 0 0 18px color-mix(in srgb, var(--mmB) 40%, transparent) !important; }
    /* 💬 meldingen */
    .mmwToast, .mmtToast { border-radius: 999px !important; backdrop-filter: blur(6px); font-family: Orbitron, system-ui, sans-serif !important; letter-spacing: .5px; box-shadow: 0 10px 26px rgba(0, 0, 0, .5), 0 0 18px color-mix(in srgb, var(--mmA) 35%, transparent) !important; }
    @media (prefers-reduced-motion: reduce) { ${PANELEN}, ${TITELS} { animation: none !important; } }`;
    (document.head || document.documentElement).appendChild(css);
})();
