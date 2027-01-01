# GPverse OnAir V5.2.1 — Come si usa

## Avvio
**Consigliato: avvia sempre con `avvia_onair.sh`.** Se apri `index.html` con doppio clic il browser chiede microfono e webcam a ogni avvio e non lascia scegliere i dispositivi per nome.

La prima volta su Mint `avvia_onair.sh` va reso eseguibile: tasto destro → Proprietà → Permessi → spunta «Consenti l'esecuzione del file come programma». Poi doppio clic → «Esegui». In alternativa, da terminale:

    bash ~/Scrivania/Script/PG_PodcastDeck/OnAir/avvia_onair.sh

Quando chiede microfono e webcam scegli **«Consenti durante la visita al sito»**: con l'avvio da script il permesso resta ricordato.

- **Linux Mint**: doppio clic su `avvia_onair.sh` (oppure da terminale `./avvia_onair.sh`). Apre OnAir nel browser su http://127.0.0.1:8765 e il browser ricorda il permesso del microfono.
- **Windows**: doppio clic su `avvia_onair.bat`. Se hai Python apre lo stesso indirizzo, altrimenti apre direttamente `index.html` (il microfono potrebbe essere richiesto a ogni avvio).
- Usa sempre lo stesso metodo di avvio: deck e sessioni sono salvati nel browser e cambiano se cambi indirizzo.

## Prima volta
1. Premi **ACCENDI LO STUDIO** e consenti microfono e webcam.
2. Nel **Controllo dispositivi** scegli microfono, cuffie e webcam. Se la webcam non c'è o è occupata (chiudi OBS!), ricollegala e premi **↻ Ricarica elenco**. Lo riapri quando vuoi con **Dispositivi** o cliccando MIC / CAM in alto.
3. Carica sigla, brani di sottofondo e capitoli (i file restano salvati nel browser).
4. **Metti le cuffie**: il microfono deve sentire solo la voce, la musica la aggiunge OnAir nel mix.

## Tasti
Questi sono i tasti predefiniti: puoi cambiarli in **Impostazioni → Scorciatoie da tastiera**.

| Tasto | Azione |
|---|---|
| Spazio | Registra / pausa / riprendi |
| R | Re-take (poi ← → per scegliere i secondi, Invio per ripartire) |
| S | Sigla |
| B | Sottofondo play/pausa |
| Invio | Prossimo capitolo |
| 1–9 | Capitolo diretto |
| P | Teleprompter: avvia / ferma lo scorrimento |
| ↑ ↓ | Teleprompter: sposta il testo |
| Shift+↑ / Shift+↓ | Teleprompter: velocità |
| I | Animazione «Iscriviti» (con suono) |
| T | Mostra / nascondi il teleprompter |
| V | Video sì / no |

## Teleprompter
Premi **✎ Modifica testo** (o carica un .txt). Nel testo puoi mettere i segnali [SIGLA], [SOTTOFONDO], [STOP SOTTOFONDO], [CAPITOLO], [CAPITOLO 2], [STOP CAPITOLO], [PAUSA]: quando arrivano sulla riga gialla durante la registrazione, OnAir li esegue.

## Montaggio
In Sessioni apri una registrazione e premi **🎬 Montaggio**. Trascina sulla voce per selezionare un tratto: **Canc** lo taglia (tutto il resto scorre indietro), **M** silenzia solo la voce. Trascina i blocchi musicali per spostarli, i bordi per accorciarli; **S** divide al cursore; per ogni blocco regoli volume e dissolvenze. **Ctrl+Z** annulla. Premi **FATTO** e poi esporta come sempre.

## Da un dispositivo all'altro
Ogni dispositivo (PC, tablet) ha la sua memoria. Per portare lo studio: Impostazioni → «⬇ Salva lo studio in un file», poi sull'altro dispositivo «⬆ Carica uno studio». Per una registrazione: Sessioni → «⬇ Trasferisci», poi sull'altro «⬆ Importa sessione». Il file .onair si passa come preferisci (Drive, chiavetta, Telegram…).

## Disposizione
In Impostazioni → Disposizione dei pannelli scegli «Teleprompter davanti» per avere il testo in alto, sotto la webcam, o crea un tuo set.

## Dopo la registrazione
Premi **TERMINA**: la registrazione si ferma subito e ti chiede conferma. Si apre **Sessioni**: premi ▶ per l'anteprima, ritocchi livelli ed EQ mentre ascolti, scegli MP3 o WAV e premi **ESPORTA**. Poi premi **🎧 Esporta per Spotify** o **▶ Esporta per YouTube** (impostazioni in Impostazioni → Canale e piattaforme). Per YouTube controlla i capitoli e copiali nella descrizione con 📋.

## Video per YouTube
**Inquadratura con green screen:** nel riquadro VIDEO premi «🎯 Scegli il verde» e clicca sul telo, poi «Green screen». Se si vede qualcosa oltre il telo, premi «✂ Scegli area» e trascina un rettangolo attorno a te e al telo: il resto diventa nero. Con «Ingrandisci area» l'area riempie lo schermo.

**Togliere lo sfondo senza telo — modalità «Persone» (consigliata):** in «⚙ Regola» scegli «Persone» in «Togli lo sfondo senza telo». OnAir riconosce te e gli ospiti e toglie tutto il resto, senza registrare niente; funziona anche se la luce cambia o urti la webcam. Serve l'accelerazione grafica attiva nel browser.

**Dispositivi:** l'elenco mostra solo quelli collegati davvero (niente «Monitor di…», «Missaggio stereo», dispositivi virtuali, doppioni o prese jack vuote). Se ti serve uno di quelli nascosti, spunta «Mostra anche quelli non collegati o virtuali». Colleghi un microfono? L'elenco si aggiorna da solo (o premi ↻ Ricarica elenco).

**Microfoni deboli o economici:** clic su MIC in alto → «🪄 Regola da solo». Stai in silenzio 3 secondi, poi conta da 1 a 10 con la voce della puntata: OnAir propone guadagno, pulizia AI o gate, anti-ronzio e ti dà un giudizio (🟢 buono, 🟡 al limite, 🔴 scarso). «Applica» le salva per quel microfono: quando lo ricolleghi tornano da sole.
- Il guadagno digitale alza anche il fruscio. Se il microfono dà pochissimo segnale, prima alza quello «vero» nel sistema, poi rifai «Regola da solo». Su *Linux Mint*: Impostazioni audio → Ingresso al 100%, poi da terminale `alsamixer` → F4 → «Mic Boost» (o «Front/Rear Mic Boost») a +20 dB, poi Esc. Su *Windows*: Impostazioni audio → il microfono → volume 100; Proprietà → Livelli → «Amplificazione microfono» +20 dB.
- Avvicinati: un palmo dalla bocca, lontano da ventole e PC. Ogni volta che dimezzi la distanza guadagni 6 dB di voce sul rumore.
- Se la spia MIC lampeggia rossa la voce arriva troppo forte: il limitatore la salva, ma abbassa un po' il guadagno.

**Prove del microfono:** clic su MIC in alto (Dispositivi). «🎧 Ascoltati» (tasto A) ti fa sentire il microfono in cuffia mentre parli: «come in puntata» è il suono finale, «grezzo» è quello che arriva dal jack. Solo con le cuffie (con le casse fischia); non finisce nella registrazione. Con le cuffie Bluetooth il ritardo è alto e ti senti «in eco»: per le prove meglio quelle a filo.

**Voce metallica:** premi «🔧 Controlla il microfono» e conta da 1 a 10 a voce costante (6 secondi); «Sistema» corregge quello che trova. La causa più comune col microfono a jack sono i due canali in controfase: OnAir lo riconosce da solo e usa un canale solo («Canali del microfono» → Automatico). Se resta metallico, il problema è prima di OnAir, nel sistema:
- *Linux Mint:* apri «Audio» (o `pavucontrol`) → Ingresso: scegli il microfono analogico (non «Headset»/«Echo-Cancel»), volume del microfono al 100% senza amplificazione oltre, e nella scheda Configurazione profilo «Analogico stereo duplex».
- *Windows 11:* Impostazioni → Sistema → Audio → il microfono → disattiva «Miglioramenti audio» e gli effetti del produttore (Realtek: niente «soppressione rumore» né «cancellazione eco»).
- *Il jack:* sui portatili la presa unica cuffie+microfono vuole lo spinotto a 4 anelli; un microfono a 3 anelli lì va collegato con lo sdoppiatore (rosa = microfono).

**Volume della voce che va e viene:** lo stesso «🔧 Controlla il microfono» lo misura. Se è il noise gate (o la pulizia AI) che abbassa una voce debole, «Sistema» lo spegne (oppure abbassa la soglia del gate in Impostazioni). Se gli sbalzi ci sono già all'ingresso, il volume lo regola da solo Windows o il microfono:
- *Windows 11:* Impostazioni → Sistema → Audio → il microfono → disattiva «Miglioramenti audio», «Effetti audio» e «Voice clarity»; Pannello di controllo audio → Registrazione → il microfono → Proprietà → Avanzate → togli «Consenti alle applicazioni di assumere il controllo esclusivo del dispositivo».
- Chiudi Teams, Meet, Zoom, WhatsApp e simili (anche le schede del browser): regolano da soli il volume del microfono di Windows.
- Se il microfono USB ha un tasto o una rotella «auto gain» / «AGC», spegnila.

**Il tuo lavoro al sicuro:** «Elimina» manda la sessione nel **cestino** (Sessioni → 🗑 Cestino), da cui la ripristini per 7 giorni. In Impostazioni → **Copia di sicurezza** scegli una cartella del PC (meglio se sincronizzata, es. Google Drive, o un disco esterno): a fine registrazione la sessione intera viene salvata lì come file .onair, che riapri da Sessioni → «Importa sessione».

**Re-take senza salti nel video:** nel pannello del re-take vedi com'eri inquadrato nel punto da cui riparti, sovrapposto in trasparenza a come sei adesso: rimettiti nella stessa posizione. Ripartendo la sagoma resta sull'anteprima durante il riascolto.

**Punti da rivedere:** se sbagli ma vuoi andare avanti senza re-take, premi **X**: nel montaggio trovi una bandierina 🚩 in quel punto e un pulsante per andarci.

**Controllo prima di partire:** quando premi Registra, OnAir controlla microfono (muto o Bluetooth), videocamera, spazio libero, segnali nel testo senza file e la copia di sicurezza. Se è tutto a posto parte subito, altrimenti ti dice cosa non va.

**Durata stimata:** nel teleprompter «⏱ ~23 min», durante la registrazione «mancano ~12 min». Si basa sulla tua velocità di lettura (imparata dalle puntate lette con «Segue le parole») e sulle sigle e i capitoli richiamati nel testo. I capitoli YouTube prendono il titolo dalla prima frase dopo [CAPITOLO].

**Controllo della pronuncia:** con il teleprompter in «Segue le parole» la parola che stai dicendo è evidenziata; quelle capite diventano verdi, quelle che non arrivano rosse e sottolineate. L'indicatore «🎙 Chiarezza 92% · 150 p/min» dice quante parole arrivano e a che ritmo parli (senza contare le pause; meglio sotto 165 parole al minuto). Sulla riga di lettura compare «RALLENTA» o «SCANDISCI» quando serve. Clic sull'indicatore: resoconto con le frasi dette troppo veloci, quelle che si capiscono meno, le parole capite peggio e il confronto tra parole con e senza R. Il resoconto si salva nella puntata. Per allenarti senza registrare premi P. Misura quello che il riconoscimento vocale capisce, cioè la comprensibilità, non l'accento in sé.

**Pannelli sganciabili (più monitor, tablet):** ogni pannello ha in alto un bottoncino **⧉**. Da lì lo stacchi in una nuova finestra (che trascini sull'altro monitor, o sul tablet collegato come secondo schermo), lo sposti in una finestra già aperta o lo riagganci alla regia. Esempio con due monitor: regia sul monitor laterale, teleprompter da solo sul monitor davanti, poi ⧉ → «Schermo intero» e «Solo testo» (i comandi ricompaiono muovendo il mouse). Il pannello **Cartelletta** (nascosto nella regia, si attiva da Impostazioni → Disposizione o staccandolo) è il foglio del presentatore: IN ONDA, tempo, cosa suona, prossimo segnale e pulsanti grandi da toccare. Ogni set di pannelli ricorda le sue finestre: crea un «Set fisso» e un «Set portatile» e all'avvio premi «↗ Riapri le finestre». Le scorciatoie funzionano da tutte le finestre. Il browser deve permettere i popup per il sito (la prima volta Chrome chiede il permesso con un'icona nella barra degli indirizzi); per riaprire le finestre direttamente sullo schermo giusto, in Impostazioni c'è «Riapri le finestre sullo schermo giusto».

**Sigla video:** nel riquadro SIGLA premi «📂 Scegli» e scegli il video della sigla (mp4 o webm). Quando parte (tasto, segnale [SIGLA] o avvio della registrazione) il video va a tutto schermo nell'anteprima e nel video registrato per YouTube, a tempo con l'audio; finita la sigla l'immagine sfuma nella webcam. Se metti [SIGLA] in testa al testo, la puntata si apre direttamente sulla sigla. La musica la senti in cuffia e finisce nella puntata come sempre. Sotto l'anteprima vedi la forma d'onda con il cursore e, in giallo, la zona del titolo (dove la musica si abbassa: OnAir la trova da sola). Il conto alla rovescia ti dice «Titolo tra 3… 2… 1…» e poi «PARLA ORA». Se la zona non è giusta, a registrazione ferma fai partire la sigla e trascina sulla forma d'onda; doppio clic per tornare all'automatico.

**Logo e «Iscriviti»:** nella barra VIDEO il pulsante «Logo» accende e spegne il logo in sovrimpressione (la prima volta ti chiede l'immagine; posizione, dimensione e trasparenza in «⚙ Regola → Sfondo, logo e Iscriviti»). «🔔 Iscriviti» (o il tasto I) lancia l'animazione con il suono: fruscio, clic e campanella. Il suono si sente in cuffia e finisce nella puntata, anche nel solo audio per Spotify; nel mixer ha la sua riga «Iscriviti» per regolarne il volume. Nello stesso riquadro puoi scegliere un tuo suono o nessuno.

**Green screen virtuale con la scena vuota (anche oggetti):** nel riquadro VIDEO premi «🎬 Registra la scena vuota» ed esci dall'inquadratura entro 5 secondi (porta via anche la sedia, se vuoi che sparisca). Quando rientri si vede solo ciò che è nuovo: tu, un ospite, un oggetto. Premi «👁 Vedi cosa resta» (bianco = resta, rosso = tolto) e regola «Pulizia»: alzala se resta qualcosa della stanza, abbassala se sparisce un pezzo di te. OnAir compensa da solo i cambi automatici di luce della webcam. Funziona meglio con luce costante, webcam ferma e vestiti di colore diverso dal muro. In «Sfondo, logo e Iscriviti» scegli cosa mettere al posto della stanza (nero, sfocato, immagine o video) e lascia spuntato «Anche dietro di te».

**Se il PC fatica:** Impostazioni → Prestazioni → «Modalità leggera»; nella scheda Video scegli 540p. In Prestazioni vedi quanto lavora l'app.

**Categorie audio:** in Impostazioni → Categorie audio aggiungi le tue (per esempio «Applausi»): scegli il comportamento (Singolo, In loop, Stacchetti), il colore e se deve fermare il sottofondo mentre suona. Compare un riquadro nuovo dove carichi i file; il tasto lo scegli in Scorciatoie; nel testo scrivi [APPLAUSI] per lanciarla da sola.

**Teleprompter che segue la voce:** nel menu del teleprompter (o con il tasto M) scegli «Segue le parole che leggo»: il testo avanza mentre leggi e aspetta quando ti fermi o improvvisi. In questo modo gli stacchetti partono quando hai letto l'ultima parola prima del segnale, anche se sei in anticipo sul testo, e le parole che «mangi» vengono sottolineate in rosso, con l'indicatore «Dizione %» accanto al menu. Usa il riconoscimento vocale di Chrome, quindi serve internet; senza, scegli «Scorre quando parlo». **Tasti:** H apre lo specchietto; «⧉ Finestra sempre in primo piano» lo tiene sopra tutto mentre registri.

**Rumore di tastiera e di fondo:** Impostazioni → Pulizia della voce. Accendi «Riduzione rumore AI» e «Noise gate», poi premi «🎙 Prova», parla e scrivi per 6 secondi, e riascolta originale e pulita. Alza la «Soglia del gate» finché, mentre scrivi senza parlare, la spia GATE resta grigia (e diventa verde quando parli). La pulizia si applica mentre registri.

**Vista orizzontale:** su un monitor 16:9 OnAir dispone tutto affiancato, senza scorrere, sia in registrazione sia nel montaggio. In Impostazioni → Vista scegli automatica, orizzontale o verticale e dove mettere il video. In orizzontale i comandi video si aprono con «⚙ Regola» e il mixer è «a barre»: il ⚙ di ogni riga apre gain, EQ e (sulla voce) ingresso del microfono. In Impostazioni → Disposizione, con lo schermo in orizzontale, scegli per ogni pannello la colonna (sinistra, centro, destra o in basso), l'ordine e la larghezza delle colonne; ogni set ricorda separatamente la disposizione orizzontale e quella verticale.

**Stesse impostazioni su più PC:** Impostazioni → Sincronizzazione. Una volta sola: crea su GitHub un repository **privato** (es. `onair-sync`) e un token «fine-grained» con accesso solo a quel repository e permesso «Contents: Read and write». Inserisci repository e token su ogni dispositivo, scegli cosa sincronizzare, poi «⬆ Invia» dal PC dove hai preparato la puntata e «⬇ Ricevi» sull'altro (all'avvio OnAir ti avvisa da solo se c'è qualcosa di più recente).

Il video si registra con l'effetto già applicato (regoli contorni, disturbo e colore nel riquadro VIDEO). In Sessioni scegli **Video WebM per YouTube** come formato. Tieni OnAir in primo piano mentre registri. Serve Chrome o Edge (Firefox registra solo l'audio se non supporta il video).
