'use strict';
// =====================================================================
// 🤖 ROBOT-POV: zodat het echt voelt alsof je IN een robot zit
//   🎯 doel-markeringen • 🔴 schade-richting • 💔 barsten in je vizier • 🦶 zware stappen • 🌡️ hitte-meter
// =====================================================================
const POV_MARKERING_AFSTAND = 45;   // tot hoe ver robots een markering krijgen (meter)

// ---------------------------------------------------------------------
// 🎯 DOEL-MARKERINGEN: hoekjes om elke robot die je ziet (op een tekenvel over het spel heen)
// ---------------------------------------------------------------------
const doelDoek = document.getElementById('doelCanvas');
const doelCtx = doelDoek.getContext('2d');
function passDoekAan() { doelDoek.width = innerWidth; doelDoek.height = innerHeight; }
passDoekAan();
addEventListener('resize', passDoekAan);
// 👁️ kun je de robot echt zien? (een onzichtbare lijn van jouw ogen naar de robot: zit er een kist of muur tussen, dan niet)
const povZicht = new THREE.Raycaster();
let zichtTeller = 0;
function kanIkZien(robot) {
    const doel = robot.position.clone().add(new THREE.Vector3(0, 1.3 * robot.userData.soort.schaal, 0));
    const richting = doel.clone().sub(camera.position), afstand = richting.length();
    povZicht.set(camera.position, richting.normalize());
    povZicht.far = afstand;
    const hit = povZicht.intersectObjects(kisten, false)[0];
    return !hit;
}
const povMag = () => gestart && spelBezig && !dood && !derdePersoon && !(typeof cutsceneBezig === 'function' && cutsceneBezig()) && !(typeof killcam !== 'undefined' && killcam) && !zoomt;
function tekenDoelen() {
    doelCtx.clearRect(0, 0, doelDoek.width, doelDoek.height);
    if (!povMag()) return;
    const w = doelDoek.width, h = doelDoek.height;
    zichtTeller++;
    vijanden.forEach((robot, i) => {
        // (niet elke frame voor elke robot rekenen: om de beurt, dat is sneller)
        if (robot.userData.zichtbaar === undefined || (zichtTeller + i) % 5 === 0) robot.userData.zichtbaar = kanIkZien(robot);
        if (!robot.userData.zichtbaar) return;   // achter een kist of muur: geen markering (geen walhacks!)
        const sc = robot.userData.soort.schaal, afstand = robot.position.distanceTo(camera.position);
        if (afstand > POV_MARKERING_AFSTAND) return;
        const midden = robot.position.clone().add(new THREE.Vector3(0, 1.3 * sc, 0)).project(camera);   // 3D → plek op je scherm
        if (midden.z > 1 || Math.abs(midden.x) > 1.1 || Math.abs(midden.y) > 1.1) return;                 // achter je of buiten beeld
        const x = (midden.x + 1) / 2 * w, y = (1 - midden.y) / 2 * h;
        const grootte = Math.max(14, Math.min(140, 900 * sc / afstand));                                    // verder weg = kleiner
        const baas = robot.userData.soort.eindbaas, lock = Math.hypot(x - w / 2, y - h / 2) < grootte * 0.7;
        const kleur = lock ? ((window.POV && window.POV.kleur) || '#22d3ee') : baas ? '#fbbf24' : 'rgba(248, 113, 113, 0.85)';   // (de LOCK-kleur = jouw HUD-kleur)
        const k = grootte * 0.3;   // lengte van een hoekje
        doelCtx.strokeStyle = kleur; doelCtx.lineWidth = lock ? 2.5 : 1.5;
        doelCtx.shadowColor = kleur; doelCtx.shadowBlur = 6;
        doelCtx.beginPath();
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
            const hx = x + sx * grootte / 2, hy = y + sy * grootte / 2;
            doelCtx.moveTo(hx, hy - sy * k); doelCtx.lineTo(hx, hy); doelCtx.lineTo(hx - sx * k, hy);
        });
        doelCtx.stroke();
        doelCtx.shadowBlur = 0;
        doelCtx.fillStyle = kleur;
        doelCtx.font = '10px Orbitron, sans-serif';
        doelCtx.fillText(`${lock ? 'LOCK • ' : ''}${afstand.toFixed(0)}m`, x - grootte / 2, y + grootte / 2 + 12);
    });
}

// ---------------------------------------------------------------------
// 🔴 SCHADE-RICHTING: een rode boog aan de kant waar de schade vandaan kwam
// ---------------------------------------------------------------------
function schadeRichting(bronPlek) {
    if (!bronPlek) return;
    const dx = bronPlek.x - camera.position.x, dz = bronPlek.z - camera.position.z;
    const hoek = Math.atan2(dx, -dz) + draaiing;   // 0 = recht voor je, positief = rechts
    const el = document.createElement('div');
    el.className = 'schadeBoog';
    el.style.transform = `translate(-50%, -50%) rotate(${hoek * 180 / Math.PI}deg)`;
    document.getElementById('schadeLaag').appendChild(el);
    setTimeout(() => el.remove(), 900);
}

// ---------------------------------------------------------------------
// 💔 BARSTEN in je vizier (bij weinig HP) en 🌡️ hitte-meter
// ---------------------------------------------------------------------
function updateBarsten() {
    const deel = leven / maxLeven();
    document.getElementById('barst1').style.opacity = gestart && !dood && deel < 0.45 ? 0.8 : 0;
    document.getElementById('barst2').style.opacity = gestart && !dood && deel < 0.22 ? 0.9 : 0;
    const hitte = actiefWapen === 'minigun' ? wapenWarm : actiefWapen === 'vlam' && muisIngedrukt ? Math.min(1, (updateBarsten.vlam = Math.min(1, (updateBarsten.vlam || 0) + 0.01))) : (updateBarsten.vlam = Math.max(0, (updateBarsten.vlam || 0) - 0.02));
    const balk = document.getElementById('hitteBalk');
    const toon = povMag() && (actiefWapen === 'minigun' || actiefWapen === 'vlam') && hitte > 0.02;
    balk.classList.toggle('verborgen', !toon);
    if (toon) { balk.firstElementChild.style.width = `${hitte * 100}%`; balk.dataset.label = hitte > 0.85 ? '🌡️ HOT!' : '🌡️ HEAT'; }
}

// ---------------------------------------------------------------------
// 🦶 ZWARE STAPPEN: de camera wiebelt bij elke stap, met een zachte "dump"; landen = een klap
// ---------------------------------------------------------------------
let povBob = 0, stapFase = 0, vorigeStapKant = 0, vorigeVal = 0;
function stapGeluid(hard = 0.12) {
    try {
        if (!audio) return;
        const t = audio.currentTime, osc = audio.createOscillator(), vol = audio.createGain();
        osc.frequency.setValueAtTime(70, t); osc.frequency.exponentialRampToValueAtTime(35, t + 0.12);
        vol.gain.setValueAtTime(hard, t); vol.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(vol); vol.connect((typeof geluidBus === 'function' && geluidBus('effect')) || audio.destination);
        osc.start(t); osc.stop(t + 0.15);
    } catch (e) { /* geen geluid: niet erg */ }
}
function updateStappen(dt) {
    const opGrond = camera.position.y <= ooghoogte + (typeof grondOnder === 'function' ? grondOnder(camera.position.x, camera.position.z) : 0) + 0.05;
    const snelheid = Math.hypot(glijV.x, glijV.z);
    if (povMag() && opGrond && snelheid > 1) {
        stapFase += dt * snelheid * 1.25;
        povBob = Math.abs(Math.sin(stapFase)) * 0.06 - 0.03;
        const kant = Math.sign(Math.sin(stapFase));
        if (kant !== vorigeStapKant) { vorigeStapKant = kant; stapGeluid(0.08 + Math.min(0.08, snelheid * 0.006)); }   // elke stap een dump
    } else povBob *= 0.85;
    if (opGrond && vorigeVal < -9) { schud = Math.max(schud, Math.min(0.35, -vorigeVal * 0.02)); stapGeluid(0.3); }   // 💥 landen na een flinke val
    vorigeVal = opGrond ? 0 : valSnelheid;
}

/** elke frame */
function updateRobotPOV(dt) {
    updateStappen(dt);
    tekenDoelen();
    updateBarsten();
}
