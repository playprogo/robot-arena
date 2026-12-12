# 🎬 maakt mmshowmotor.js: de live-show-motor (liveshow.js) ingepakt voor de ANDERE M&M-games.
# Ingepakt = alles zit in een eigen doosje (een functie), zodat de namen niet botsen met de namen in die games.
# Na een wijziging in liveshow.js: python3 maak-showmotor.py  (en kopieer mmshowmotor.js naar de andere games)
src = open('liveshow.js', encoding='utf-8').read()
uit = ("// ⚠️ GEMAAKT DOOR maak-showmotor.py uit liveshow.js (Robot Arena). Niet hier veranderen, maar in liveshow.js!\n(() => {\n"
       + src + "\nwindow.MMShowMotor = { LiveShow, LIVE_EPISODES, LIVE_EPISODE_ORDER };\n})();\n")
open('mmshowmotor.js', 'w', encoding='utf-8').write(uit)
print('mmshowmotor.js gemaakt')
