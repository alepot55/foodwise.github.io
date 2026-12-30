# Foodwise

App React senza server, pubblicata su GitHub Pages sotto `/foodwise.github.io/`.

- `src/lib/kitchen.js`: tutte le regole (scadenze, ricette, piano, spesa, scontrini), senza schermate e senza React. Ogni regola nuova sta qui, con il suo test in `tests/kitchen.test.js`.
- `src/lib/foods.js` e `recipes.js`: alimenti e ricette, in inglese e in italiano. I giorni sono messi a mano: non scrivere mai che vengono da una fonte.
- `src/lib/i18n.js`: ogni testo si scrive nelle due lingue dove serve, `t('Pantry', 'Dispensa')`.
- `src/lib/store.js`: stato, `localStorage`, annulla, cucina di esempio. Un campo nuovo va in `EMPTY`: chi ha già dati salvati lo riceve da lì. `revive` controlla ogni stato che entra.
- Colori solo con i nomi di `src/index.css`, che valgono di giorno e di notte.
- `src/screens/`: una schermata per file. `Home.jsx` spiega l'app e usa le stesse funzioni, mai numeri scritti a mano. `src/components/ui.jsx`: pezzi comuni.
- Date sempre come testo `AAAA-MM-GG`, contate sul calendario.
- Prima di un push: `npm test && npm run build`, poi guardare a 360 px.
