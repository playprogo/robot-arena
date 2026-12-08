'use strict';
// =====================================================================
// 🛍️ NIEUWE SHOP-SKINS (echte robots, geen kleuren): ze komen in de DAILY SHOP (2 robot-skins per dag)
//   Gebouwd met hetzelfde recept als de pass-skins (c2Robot uit chapter2.js): benen + lijf + hoofd + vizier,
//   en daarna eigen extra's (een koksmuts, vleugels, een toverstaf...).
// =====================================================================
Object.assign(VORM_SKINS, {
    chefBot:     { naam: 'Chef Bot',      prijs: 3500, uitleg: 'A tall chef hat and a spatula. Order up!' },
    astroBot:    { naam: 'Astro Bot',     prijs: 4000, uitleg: 'Space suit, golden visor and an air tank' },
    samuraiBot:  { naam: 'Samurai Bot',   prijs: 4500, uitleg: 'Red armor, a horned helmet and a katana' },
    vikingBot:   { naam: 'Viking Bot',    prijs: 4000, uitleg: 'Horns, a big orange beard and a round shield' },
    wizardBot:   { naam: 'Wizard Bot',    prijs: 5000, uitleg: 'A pointy hat and a staff with a glowing orb' },
    cactusBot:   { naam: 'Cactus Bot',    prijs: 3000, uitleg: 'Green, spiky and with a pink flower on top' },
    sharkBot:    { naam: 'Shark Bot',     prijs: 4500, uitleg: 'A fin on its head and a big toothy grin' },
    titanBot:    { naam: 'Titan Mech',    prijs: 6000, uitleg: 'Giant shoulder armor with rocket pods' },
    discoBot:    { naam: 'Disco Bot',     prijs: 4000, uitleg: 'A mirror ball head. Let\'s dance!' },
    snowBot:     { naam: 'Snowman Bot',   prijs: 3500, uitleg: 'Carrot nose, top hat and a cozy scarf' },
    beeBot:      { naam: 'Bee Bot',       prijs: 3500, uitleg: 'Yellow and black stripes, wings and antennas. BZZ!' },
    dragonKnight:{ naam: 'Dragon Knight', prijs: 6000, uitleg: 'Dark armor with dragon horns and wings' },
    racerBot:    { naam: 'Racer Bot',     prijs: 3500, uitleg: 'Racing helmet, a stripe and a spoiler on its back' },
    ghostBot:    { naam: 'Ghost Bot',     prijs: 4000, uitleg: 'See-through and spooky. BOO!' }
});
Object.assign(VORM_ICOON, { chefBot: '👨‍🍳', astroBot: '👨‍🚀', samuraiBot: '🏯', vikingBot: '🪓', wizardBot: '🧙', cactusBot: '🌵', sharkBot: '🦈', titanBot: '🦾', discoBot: '🪩', snowBot: '⛄', beeBot: '🐝', dragonKnight: '🐉', racerBot: '🏎️', ghostBot: '👻' });
Object.assign(VORM_KOP, { chefBot: [2.25, 0], astroBot: [2.0, 0], samuraiBot: [2.1, 0], vikingBot: [2.05, 0], wizardBot: [2.35, 0], cactusBot: [2.05, 0], sharkBot: [2.1, 0], titanBot: [2.0, 0], discoBot: [2.05, 0], snowBot: [2.25, 0], beeBot: [2.05, 0], dragonKnight: [2.15, 0], racerBot: [2.0, 0], ghostBot: [1.95, 0] });

Object.assign(C2_MODELLEN, {
    chefBot: k => c2Robot({ lijf: k || '#f8fafc', kop: '#e2e8f0', vizier: '#0ea5e9', extra: ({ deel, mat }) => {
        deel(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16), mat('#ffffff', { roughness: 0.9 }), 0, 2.06, 0);   // koksmuts
        deel(new THREE.SphereGeometry(0.27, 16, 10), mat('#ffffff', { roughness: 0.9 }), 0, 2.27, 0);
        deel(new THREE.BoxGeometry(0.62, 0.3, 0.02), mat('#ef4444'), 0, 1.05, -0.2);                          // schort
        deel(new THREE.BoxGeometry(0.05, 0.5, 0.05), mat('#78350f'), 0.48, 1.0, -0.12);                       // spatel
        deel(new THREE.BoxGeometry(0.16, 0.2, 0.03), mat('#9ca3af', { metalness: 0.9 }), 0.48, 1.3, -0.12);
    } }),
    astroBot: k => c2Robot({ lijf: k || '#f1f5f9', kop: '#f1f5f9', kopGeo: new THREE.SphereGeometry(0.3, 18, 14), extra: ({ deel, mat, gloei }) => {
        deel(new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#facc15', { metalness: 1, roughness: 0.1 }), 0, 1.74, -0.12).rotation.x = -Math.PI / 2;   // gouden vizier
        deel(new THREE.BoxGeometry(0.44, 0.5, 0.22), mat('#cbd5e1'), 0, 1.2, 0.3);                            // zuurstoftank
        [-0.12, 0.12].forEach(x => deel(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), gloei('#22d3ee'), x, 1.42, 0.42).rotation.x = Math.PI / 2);
        deel(new THREE.BoxGeometry(0.2, 0.12, 0.02), gloei('#ef4444'), -0.15, 1.3, -0.2);                     // badge
    } }),
    samuraiBot: k => c2Robot({ lijf: k || '#b91c1c', donker: '#1c1917', kop: '#1c1917', vizier: '#facc15', extra: ({ deel, mat }) => {
        const goud = mat('#facc15', { metalness: 0.9, roughness: 0.2 });
        [-1, 1].forEach(s => { const h = deel(new THREE.ConeGeometry(0.05, 0.4, 8), goud, s * 0.2, 2.05, -0.1); h.rotation.z = -s * 0.5; });   // helm-hoorns
        deel(new THREE.BoxGeometry(0.62, 0.06, 0.5), mat('#1c1917'), 0, 1.92, 0);                             // helmrand
        [-0.42, 0.42].forEach(x => deel(new THREE.BoxGeometry(0.22, 0.12, 0.4), mat('#991b1b'), x, 1.45, 0)); // schouderplaten
        const zw = deel(new THREE.BoxGeometry(0.04, 1.0, 0.05), mat('#e5e7eb', { metalness: 0.95 }), -0.2, 1.3, 0.24); zw.rotation.z = -0.7;   // katana op de rug
    } }),
    vikingBot: k => c2Robot({ lijf: k || '#64748b', kop: '#94a3b8', vizier: '#38bdf8', extra: ({ deel, mat }) => {
        [-1, 1].forEach(s => { const h = deel(new THREE.ConeGeometry(0.07, 0.38, 10), mat('#fef3c7'), s * 0.3, 1.95, 0); h.rotation.z = -s * 1.0; });   // hoorns
        deel(new THREE.BoxGeometry(0.4, 0.28, 0.08), mat('#ea580c', { roughness: 0.95 }), 0, 1.52, -0.22);    // baard
        deel(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 20), mat('#92400e'), -0.5, 1.12, -0.05).rotation.z = Math.PI / 2;   // rond schild
        deel(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12), mat('#9ca3af', { metalness: 0.9 }), -0.54, 1.12, -0.05).rotation.z = Math.PI / 2;
    } }),
    wizardBot: k => c2Robot({ lijf: k || '#6d28d9', kop: '#a78bfa', vizier: '#fde047', extra: ({ deel, mat, gloei }) => {
        deel(new THREE.ConeGeometry(0.3, 0.6, 16), mat('#4c1d95'), 0, 2.2, 0);                                // puntmuts
        deel(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 20), mat('#4c1d95'), 0, 1.92, 0);
        deel(new THREE.ConeGeometry(0.42, 0.6, 16, 1, true), mat('#5b21b6', { side: THREE.DoubleSide }), 0, 0.85, 0);   // mantel
        deel(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), mat('#78350f'), 0.5, 1.1, -0.1);                 // staf
        deel(new THREE.SphereGeometry(0.11, 14, 10), gloei('#22d3ee'), 0.5, 1.85, -0.1);
    } }),
    cactusBot: k => c2Robot({ lijf: k || '#16a34a', kop: '#22c55e', kopGeo: new THREE.CylinderGeometry(0.22, 0.24, 0.5, 12), vizier: '#052e16', extra: ({ deel, mat }) => {
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const p = deel(new THREE.ConeGeometry(0.02, 0.1, 5), mat('#fef9c3'), Math.cos(a) * 0.31, 1.0 + (i % 3) * 0.15, Math.sin(a) * 0.2); p.rotation.z = -Math.cos(a) * 1.5; p.rotation.x = Math.sin(a) * 1.5; }   // stekels
        [0, 1, 2, 3, 4].forEach(i => { const a = i / 5 * Math.PI * 2; deel(new THREE.SphereGeometry(0.06, 8, 6), mat('#f472b6'), Math.cos(a) * 0.08, 2.0, Math.sin(a) * 0.08); });   // bloem
        deel(new THREE.SphereGeometry(0.05, 8, 6), mat('#facc15'), 0, 2.03, 0);
    } }),
    sharkBot: k => c2Robot({ lijf: k || '#64748b', kop: '#94a3b8', kopGeo: new THREE.BoxGeometry(0.5, 0.42, 0.52), extra: ({ deel, mat, gloei }) => {
        const vin = deel(new THREE.ConeGeometry(0.16, 0.4, 4), mat('#475569'), 0, 2.1, 0.08); vin.scale.z = 0.3;   // vin
        deel(new THREE.BoxGeometry(0.42, 0.1, 0.03), mat('#f8fafc'), 0, 1.6, -0.27);                          // tanden
        for (let i = 0; i < 6; i++) deel(new THREE.ConeGeometry(0.03, 0.07, 4), mat('#f8fafc'), -0.17 + i * 0.07, 1.54, -0.27).rotation.x = Math.PI;
        [-0.14, 0.14].forEach(x => deel(new THREE.SphereGeometry(0.045, 8, 6), gloei('#0f172a'), x, 1.8, -0.27));
        deel(new THREE.BoxGeometry(0.6, 0.3, 0.02), mat('#f1f5f9'), 0, 1.05, -0.2);                           // witte buik
    } }),
    titanBot: k => c2Robot({ lijf: k || '#334155', lijfExtra: { metalness: 0.9, roughness: 0.3 }, kop: '#1e293b', vizier: '#f97316', extra: ({ deel, mat, gloei }) => {
        [-1, 1].forEach(s => {
            deel(new THREE.BoxGeometry(0.4, 0.3, 0.5), mat('#475569', { metalness: 0.9 }), s * 0.52, 1.55, 0);   // grote schouders
            deel(new THREE.BoxGeometry(0.26, 0.2, 0.3), mat('#0f172a'), s * 0.52, 1.8, 0.05);                   // raket-bakken
            for (let i = 0; i < 3; i++) deel(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 8), gloei('#f97316'), s * 0.52 + (i - 1) * 0.07, 1.91, 0.05);
        });
        deel(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), gloei('#38bdf8'), 0, 1.25, -0.2).rotation.x = Math.PI / 2;   // reactor
    } }),
    discoBot: k => c2Robot({ lijf: k || '#7e22ce', kop: '#e2e8f0', kopGeo: new THREE.IcosahedronGeometry(0.3, 1), kopExtra: { metalness: 0.35, roughness: 0.25, flatShading: true, emissive: '#475569', emissiveIntensity: 0.4 }, extra: ({ deel, gloei }) => {
        ['#f472b6', '#22d3ee', '#facc15', '#4ade80'].forEach((c, i) => deel(new THREE.SphereGeometry(0.04, 8, 6), gloei(c), Math.cos(i * 1.6) * 0.32, 1.75 + Math.sin(i * 1.6) * 0.2, -0.15));   // lichtjes
        deel(new THREE.BoxGeometry(0.62, 0.06, 0.4), gloei('#f472b6'), 0, 1.35, 0);
        deel(new THREE.BoxGeometry(0.62, 0.06, 0.4), gloei('#22d3ee'), 0, 1.0, 0);
    } }),
    snowBot: k => c2Robot({ lijf: k || '#f8fafc', kop: '#ffffff', kopGeo: new THREE.SphereGeometry(0.27, 16, 12), extra: ({ deel, mat }) => {
        deel(new THREE.SphereGeometry(0.4, 16, 12), mat('#ffffff', { roughness: 0.9 }), 0, 1.1, 0);           // sneeuwbal-buik
        deel(new THREE.ConeGeometry(0.05, 0.25, 10), mat('#f97316'), 0, 1.7, -0.33).rotation.x = -Math.PI / 2;   // wortelneus
        [-0.09, 0.09].forEach(x => deel(new THREE.SphereGeometry(0.035, 8, 6), mat('#111827'), x, 1.8, -0.24));
        deel(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16), mat('#111827'), 0, 2.08, 0);                      // hoge hoed
        deel(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16), mat('#111827'), 0, 1.94, 0);
        deel(new THREE.TorusGeometry(0.24, 0.06, 8, 18), mat('#dc2626', { roughness: 0.9 }), 0, 1.48, 0).rotation.x = Math.PI / 2;   // sjaal
    } }),
    beeBot: k => c2Robot({ lijf: k || '#facc15', kop: '#facc15', vizier: '#111827', extra: ({ deel, mat }) => {
        [1.0, 1.25].forEach(y => deel(new THREE.BoxGeometry(0.62, 0.08, 0.4), mat('#111827'), 0, y, 0));       // strepen
        [-1, 1].forEach(s => { const v = deel(new THREE.SphereGeometry(0.3, 12, 8), mat('#e0f2fe', { transparent: true, opacity: 0.55 }), s * 0.3, 1.45, 0.3); v.scale.set(1, 0.6, 0.15); v.rotation.z = s * 0.5; });   // vleugels
        [-1, 1].forEach(s => { const a = deel(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6), mat('#111827'), s * 0.12, 2.05, 0); a.rotation.z = -s * 0.3; deel(new THREE.SphereGeometry(0.05, 8, 6), mat('#111827'), s * 0.17, 2.2, 0); });   // voelsprieten
        deel(new THREE.ConeGeometry(0.06, 0.2, 8), mat('#111827'), 0, 0.9, 0.25).rotation.x = Math.PI / 2;   // angel
    } }),
    dragonKnight: k => c2Robot({ lijf: k || '#1f2937', lijfExtra: { metalness: 0.9, roughness: 0.3 }, kop: '#111827', vizier: '#ef4444', extra: ({ deel, mat }) => {
        [-1, 1].forEach(s => {
            const h = deel(new THREE.ConeGeometry(0.06, 0.35, 8), mat('#7f1d1d'), s * 0.18, 2.0, 0.08); h.rotation.x = 0.6; h.rotation.z = -s * 0.3;   // drakenhoorns
            const v = deel(new THREE.ConeGeometry(0.4, 0.9, 3), mat('#991b1b', { side: THREE.DoubleSide }), s * 0.45, 1.5, 0.3); v.scale.z = 0.08; v.rotation.z = -s * 1.1;   // vleugels
        });
        deel(new THREE.BoxGeometry(0.64, 0.05, 0.42), mat('#b91c1c'), 0, 0.9, 0);
    } }),
    racerBot: k => c2Robot({ lijf: k || '#dc2626', kop: '#f8fafc', kopGeo: new THREE.SphereGeometry(0.28, 16, 12), extra: ({ deel, mat, gloei }) => {
        deel(new THREE.BoxGeometry(0.4, 0.1, 0.05), gloei('#0f172a'), 0, 1.75, -0.25);                        // helm-vizier
        deel(new THREE.BoxGeometry(0.08, 0.6, 0.06), mat('#dc2626'), 0, 1.75, 0).rotation.x = Math.PI / 2;    // streep over de helm
        deel(new THREE.BoxGeometry(0.7, 0.05, 0.2), mat('#111827'), 0, 1.55, 0.35);                           // spoiler
        [-0.3, 0.3].forEach(x => deel(new THREE.BoxGeometry(0.04, 0.2, 0.04), mat('#111827'), x, 1.45, 0.3));
        deel(new THREE.BoxGeometry(0.15, 0.15, 0.02), mat('#ffffff'), 0, 1.2, -0.2);                          // startnummer
    } }),
    ghostBot: k => c2Robot({ lijf: k || '#e0e7ff', lijfExtra: { transparent: true, opacity: 0.55 }, donker: '#c7d2fe', kop: '#eef2ff', kopExtra: { transparent: true, opacity: 0.6 }, kopGeo: new THREE.SphereGeometry(0.29, 16, 12), extra: ({ deel, gloei }) => {
        [-0.1, 0.1].forEach(x => deel(new THREE.SphereGeometry(0.06, 8, 6), gloei('#1e1b4b'), x, 1.76, -0.25));
        deel(new THREE.SphereGeometry(0.05, 8, 6), gloei('#1e1b4b'), 0, 1.62, -0.26);                        // "oooh"-mond
        deel(new THREE.ConeGeometry(0.42, 0.5, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#c7d2fe', transparent: true, opacity: 0.45, side: THREE.DoubleSide }), 0, 0.75, 0);   // spookjurk
    } })
});
