# Foodwise

App React senza server, pubblicata su GitHub Pages sotto `/foodwise.github.io/`.

- `src/lib/kitchen.js`: tutte le regole (scadenze, ricette, piano, spesa, scontrini), senza schermate e senza React. Ogni regola nuova sta qui, con il suo test in `tests/kitchen.test.js`.
- `src/lib/foods.js`: alimenti e ricette. I giorni sono messi a mano: non scrivere mai che vengono da una fonte.
- `src/lib/store.js`: stato, `localStorage`, cucina di esempio. Se cambia la forma dello stato, cambia anche `KEY`.
- `src/screens/`: una schermata per file. `src/components/ui.jsx`: pezzi comuni.
- Date sempre come testo `AAAA-MM-GG`, contate sul calendario.
- Prima di un push: `npm test && npm run build`, poi guardare a 360 px.
