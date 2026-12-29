# Registro

App personale di Beniamino: scheda di monitoraggio alimentare (CBT-E), compilata in tempo
reale, da stampare e portare agli incontri. Dal dicembre 2026 sostituisce il diario a cinque
voci, che resta leggibile in sola lettura. Il peso non è più nell'app (lo tiene sull'iPhone).
Non è un prodotto, non ha utenti, non deve piacere a nessun altro.

## Vincoli di merito, non negoziabili

Questi vincoli vengono dal percorso clinico. Non aggirarli nemmeno se sembrano
migliorare l'app, e se una richiesta li contraddice, dillo invece di eseguire.

- **Mai calorie, mai grammi di macronutrienti, mai punteggi nutrizionali.** Lo schema
  della dietologa ragiona per porzioni ed equivalenze, non per aritmetica.
- **Mai un peso obiettivo**, né come numero, né come linea sul grafico, né come
  percentuale di avanzamento.
- **Mai gamification**: niente serie di giorni consecutivi, niente coriandoli, niente
  complimenti, niente rossi e verdi di merito o demerito. Il verde è usato solo per
  dire "compilato", mai per dire "bravo".
- **Asterischi e V/L/D/E** (alimento vissuto come eccessivo; vomito, lassativi, diuretici,
  esercizio) sono un tocco solo, l'app non li commenta, non li conta e non li riassume
  in vista. Compaiono solo sulla riga e nella scheda stampata. Servono a lui e alla
  terapeuta, non a giudicarlo. Il colore attivo è l'ambra, mai il rosso.
- **La scheda stampata ricalca quella di carta della terapeuta**: Ora, Cibi e bevande
  consumati, Luogo, *, V/L/D/E, Commenti; pasti tra parentesi; un giorno per pagina.
  Non aggiungere colonne né riepiloghi.
- **Il menù è solo da consultare.** Niente spunte, niente confronto tra previsto e
  mangiato, niente copia nella scheda: la scheda dice cosa è successo, non cosa era
  in programma. Se un pasto non è nel menù, non segnalarlo come mancante.
- **Mai dati personali nel sorgente.** Questo repository è pubblico. Pesi, date,
  nomi e note si inseriscono solo dall'app, dal pannello "Dati e backup".

## Struttura

```
src/App.jsx               tutto il componente, CSS compreso (stringa CSS in cima)
src/main.jsx              montaggio + registrazione del service worker
src/index.template.html   guscio HTML, il bundle finisce in /*__BUNDLE__*/
build.mjs                 compila e aggiorna la versione in sw.js
index.html                GENERATO: non modificarlo a mano, va comunque committato
sw.js                     la riga VERSIONE viene riscritta dal build
```

## Come si compila

```
npm install     # solo la prima volta
npm run build   # rigenera index.html e aggiorna la versione in sw.js
```

Poi commit e push: GitHub Pages serve la radice del repository.
`index.html` è generato ma **va committato**, altrimenti il sito non si aggiorna.

## Modello dei dati

Tutto in `localStorage`, con prefisso `registro:`. L'accesso passa dall'oggetto
`store` (get / set / del / list): non usare `localStorage` direttamente altrove.

- `registro:scheda:AAAA-MM-GG` → `{ episodi: [Episodio] }` (un giorno vuoto non ha chiave)

```
Episodio = { id, ora, pasto:true|false|null, luogo, righe:[Riga], comp:["V","L","D","E"], commento }
Riga     = { id, ora, testo, eccesso:Boolean }
```

Un episodio è un momento (un pasto, uno spuntino, un'abbuffata, oppure solo un evento
o un esercizio senza cibo). Ogni riga è un alimento o una bevanda, aggiunta subito
dopo averla consumata; l'ora della riga si compila da sola. Il salvataggio è
automatico, un episodio vuoto alla chiusura viene scartato.

**Se cambi la forma dei dati, scrivi la conversione** in `migraScheda` e verificala.

- `registro:menu` → testo semplice, incollato dall'app (tasto "Menù"). Lo legge
  `leggiMenu`: una riga col nome del giorno, poi `Nome: testo`; una riga `Note` per
  le note. Il contenuto non va mai nel repository, nemmeno come esempio.

### Dati vecchi, da non toccare

- `registro:settimana:AAAA-MM-GG` (il lunedì): il diario a cinque voci fino a
  dicembre 2026. Si legge con `migraSettimana` e si mostra in sola lettura sul giorno.
  Gli slotId `colazione, pasto1, spomeriggio, pasto2, ssera` restano quelli.
- `registro:pesate`: non più usata dall'app, resta nel backup.

Non cancellare queste chiavi e non riscriverle: sono mesi di diario.

## Trappole già pagate

- **Specificità CSS.** L'azzeramento dei bottoni è scritto `:where(.rg button)`
  apposta, per avere specificità zero. Se lo riscrivi come `.rg button`, vince su
  tutte le classi dei componenti e sparisce ogni padding e ogni bordo: il testo
  finisce tagliato dagli angoli arrotondati. È già successo.
- **Campi di testo a 16px.** Sotto quella soglia iOS ingrandisce la pagina da solo
  quando ci entri dentro. Non abbassarli.
- **Nel bundle possono esserci `$&` e simili**: in `build.mjs` la sostituzione usa
  una funzione, non una stringa. Non semplificarla.
- Niente `<form>`, niente dipendenze nuove: React ed esbuild bastano.

## Lingua e tono dell'interfaccia

Italiano, informale ma asciutto. Niente entusiasmo, niente motivazionalismo,
niente punti esclamativi. Nei testi non usare mai trattini lunghi (– o —):
solo il trattino normale, i due punti o le parentesi.
