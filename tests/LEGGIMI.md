# Prove automatiche (Playwright)

Servono Node + Playwright e ffmpeg. Avvia l'app da questa cartella: `python3 -m http.server 8779`, poi da `tests/`:

```
mkdir -p fx && cd fx
ffmpeg -f lavfi -i "sine=frequency=220:duration=240" -ac 2 sott_lungo.mp3
ffmpeg -f lavfi -i "sine=frequency=440:duration=12" -ac 2 sott_corto.mp3
ffmpeg -f lavfi -i "sine=frequency=180:duration=120" -ar 48000 -ac 1 mic.wav
for i in 1 2; do ffmpeg -f lavfi -i "sine=frequency=$((200+i*50)):duration=240" -ac 2 sott$i.mp3; ffmpeg -f lavfi -i "sine=frequency=$((300+i*30)):duration=60" -ac 2 cap$i.mp3; done
ffmpeg -f lavfi -i "sine=frequency=600:duration=8" -ac 2 sigla.mp3
cd ..
node tretake_stream.js 8779 fx/sott_lungo.mp3        # re-take ripetuti: sottofondo in fila, senza sovrapposizioni
node tretake_stream_pre.js 8779 fx/sott_lungo.mp3 "" 2 # re-take premuto durante il riascolto
node tretake_full.js 8779 follow      # re-take completo (anche: fixed, voice, 'follow dentro')
node tgiro.js 8779                    # giro totale: registra, pausa, re-take, finestre, montaggio, esportazioni, trasferimento
node tguard.js                        # protezioni: disco pieno, microfono scollegato, memoria, pulizia file
node tmon.js                          # ascolto in cuffia del microfono
node tmetal.js                        # voce metallica: canali in controfase, diagnosi e correzione
node tmicvol.js                       # falso «non ti sento», volume che va e viene, microfono USB ricollegato
node tmicin.js                        # microfoni deboli: regola da solo, anti-ronzio, limitatore, profili
node tdev.js                          # dispositivi: solo quelli collegati davvero
node tnuove.js                        # novità 5.0: cestino, copia di sicurezza, anteprima re-take, punti da rivedere, controllo, durata, titoli capitoli
node tstream.js                                       # brani lunghi letti dal file: pausa, ripresa, capitoli, esportazione
```
`trepair.js` controlla la riparazione di una sessione registrata con la 4.8.0 (serve un profilo del browser con quella sessione).
