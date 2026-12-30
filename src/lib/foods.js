// What the app knows about each food. `days` is how long it usually keeps once at home, `uses` how
// many meals a normal pack makes. Both are starting values set by hand, and every item can be changed.
// `words` are what a till prints for it, in English and Italian, in capitals.
const food = (key, en, it, emoji, category, qty, uses, days, words) => ({ key, name: [en, it], emoji, category, qty, uses, days, words });

export const CATEGORY = {
  meat: { key: 'meat', name: ['Meat & fish', 'Carne e pesce'], emoji: '🍗' },
  veg: { key: 'veg', name: ['Vegetables', 'Verdura'], emoji: '🥦' },
  fruit: { key: 'fruit', name: ['Fruit', 'Frutta'], emoji: '🍎' },
  dairy: { key: 'dairy', name: ['Dairy & eggs', 'Latticini e uova'], emoji: '🧀' },
  cupboard: { key: 'cupboard', name: ['Cupboard', 'Dispensa secca'], emoji: '🥫' },
  other: { key: 'other', name: ['Other', 'Altro'], emoji: '🍽️' },
};
export const CATEGORIES = Object.values(CATEGORY);

export const FOODS = [
  food('chicken', 'Chicken breast', 'Petto di pollo', '🍗', 'meat', '450 g', 2, 2, ['CHICKEN', 'POLLO']),
  food('turkey', 'Turkey slices', 'Fesa di tacchino', '🦃', 'meat', '400 g', 2, 2, ['TURKEY', 'TACCHINO']),
  food('beef', 'Ground beef', 'Macinato', '🥩', 'meat', '400 g', 2, 2, ['BEEF', 'MACINATO', 'MANZO', 'BOVINO']),
  food('sausage', 'Sausages', 'Salsiccia', '🌭', 'meat', '400 g', 2, 3, ['SAUSAGE', 'SAUSAGES', 'SALSICCIA', 'SALSICCE']),
  food('salmon', 'Salmon fillet', 'Filetto di salmone', '🐟', 'meat', '300 g', 2, 2, ['SALMON', 'SALMONE']),
  food('shrimp', 'Shrimp', 'Gamberi', '🦐', 'meat', '300 g', 2, 2, ['SHRIMP', 'PRAWNS', 'GAMBERI', 'GAMBERETTI', 'MAZZANCOLLE']),
  food('ham', 'Ham', 'Prosciutto', '🥓', 'meat', '120 g', 2, 5, ['HAM', 'PROSCIUTTO']),
  food('spinach', 'Spinach', 'Spinaci', '🥬', 'veg', '200 g', 2, 4, ['SPINACH', 'SPINACI']),
  food('lettuce', 'Salad leaves', 'Insalata', '🥗', 'veg', '150 g', 2, 4, ['LETTUCE', 'SALAD', 'INSALATA', 'LATTUGA', 'RUCOLA']),
  food('broccoli', 'Broccoli', 'Broccoli', '🥦', 'veg', '300 g', 2, 5, ['BROCCOLI', 'BROCCOLO']),
  food('tomato', 'Tomatoes', 'Pomodori', '🍅', 'veg', '4 pcs', 3, 6, ['TOMATO', 'TOMATOES', 'POMODORO', 'POMODORI', 'POMODORINI']),
  food('pepper', 'Bell peppers', 'Peperoni', '🫑', 'veg', '2 pcs', 2, 8, ['PEPPERS', 'BELL PEPPER', 'PEPERONE', 'PEPERONI']),
  food('zucchini', 'Zucchini', 'Zucchine', '🥒', 'veg', '3 pcs', 2, 6, ['ZUCCHINI', 'COURGETTE', 'COURGETTES', 'ZUCCHINE']),
  food('eggplant', 'Eggplant', 'Melanzane', '🍆', 'veg', '2 pcs', 2, 7, ['EGGPLANT', 'AUBERGINE', 'MELANZANA', 'MELANZANE']),
  food('mushroom', 'Mushrooms', 'Funghi', '🍄', 'veg', '300 g', 2, 4, ['MUSHROOM', 'MUSHROOMS', 'FUNGHI', 'CHAMPIGNON']),
  food('cucumber', 'Cucumbers', 'Cetrioli', '🥒', 'veg', '2 pcs', 2, 7, ['CUCUMBER', 'CETRIOLO', 'CETRIOLI']),
  food('carrot', 'Carrots', 'Carote', '🥕', 'veg', '500 g', 4, 21, ['CARROT', 'CARROTS', 'CAROTE']),
  food('onion', 'Onions', 'Cipolle', '🧅', 'veg', '3 pcs', 3, 30, ['ONION', 'ONIONS', 'CIPOLLA', 'CIPOLLE']),
  food('garlic', 'Garlic', 'Aglio', '🧄', 'veg', '1 head', 6, 40, ['GARLIC', 'AGLIO']),
  food('potato', 'Potatoes', 'Patate', '🥔', 'veg', '1 kg', 4, 30, ['POTATO', 'POTATOES', 'PATATE']),
  food('peas', 'Frozen peas', 'Piselli surgelati', '🫛', 'veg', '450 g', 4, 180, ['PEAS', 'PISELLI', 'PISELLINI']),
  food('strawberry', 'Strawberries', 'Fragole', '🍓', 'fruit', '250 g', 1, 3, ['STRAWBERRY', 'STRAWBERRIES', 'FRAGOLE']),
  food('blueberry', 'Blueberries', 'Mirtilli', '🫐', 'fruit', '150 g', 1, 7, ['BLUEBERRY', 'BLUEBERRIES', 'MIRTILLI']),
  food('avocado', 'Avocado', 'Avocado', '🥑', 'fruit', '2 pcs', 2, 4, ['AVOCADO', 'AVOCADOS']),
  food('banana', 'Bananas', 'Banane', '🍌', 'fruit', '5 pcs', 5, 6, ['BANANA', 'BANANAS', 'BANANE']),
  food('apple', 'Apples', 'Mele', '🍎', 'fruit', '4 pcs', 4, 28, ['APPLE', 'APPLES', 'MELE']),
  food('pear', 'Pears', 'Pere', '🍐', 'fruit', '4 pcs', 4, 7, ['PEAR', 'PEARS', 'PERE']),
  food('orange', 'Oranges', 'Arance', '🍊', 'fruit', '1 kg', 5, 18, ['ORANGE', 'ORANGES', 'ARANCE', 'ARANCIA']),
  food('grapes', 'Grapes', 'Uva', '🍇', 'fruit', '500 g', 3, 7, ['GRAPES', 'UVA']),
  food('lemon', 'Lemons', 'Limoni', '🍋', 'fruit', '3 pcs', 3, 25, ['LEMON', 'LEMONS', 'LIMONE', 'LIMONI']),
  food('milk', 'Milk', 'Latte', '🥛', 'dairy', '1 L', 4, 7, ['MILK', 'LATTE']),
  food('yogurt', 'Greek yogurt', 'Yogurt greco', '🥣', 'dairy', '500 g', 3, 12, ['YOGURT', 'YOGHURT', 'YOG']),
  food('mozzarella', 'Mozzarella', 'Mozzarella', '⚪', 'dairy', '125 g', 1, 7, ['MOZZARELLA', 'MOZZ']),
  food('ricotta', 'Ricotta', 'Ricotta', '🥛', 'dairy', '250 g', 2, 5, ['RICOTTA']),
  food('parmesan', 'Parmesan', 'Parmigiano', '🧀', 'dairy', '200 g', 8, 45, ['PARMESAN', 'PARMIGIANO', 'GRANA']),
  food('eggs', 'Eggs', 'Uova', '🥚', 'dairy', '6 pcs', 3, 24, ['EGG', 'EGGS', 'UOVA']),
  food('butter', 'Butter', 'Burro', '🧈', 'dairy', '250 g', 10, 60, ['BUTTER', 'BURRO']),
  food('cream', 'Cooking cream', 'Panna da cucina', '🥛', 'dairy', '200 ml', 2, 30, ['CREAM', 'PANNA']),
  food('bread', 'Bread', 'Pane', '🍞', 'cupboard', '1 loaf', 4, 4, ['BREAD', 'PANE', 'SOURDOUGH', 'BAGUETTE']),
  food('wrap', 'Wraps', 'Piadine', '🫓', 'cupboard', '4 pcs', 2, 20, ['WRAPS', 'TORTILLA', 'TORTILLAS', 'PIADINA', 'PIADINE']),
  food('pasta', 'Pasta', 'Pasta', '🍝', 'cupboard', '500 g', 5, 365, ['PASTA', 'SPAGHETTI', 'PENNE', 'FUSILLI', 'RIGATONI']),
  food('rice', 'Rice', 'Riso', '🍚', 'cupboard', '1 kg', 10, 365, ['RICE', 'RISO']),
  food('beans', 'Canned beans', 'Fagioli in scatola', '🫘', 'cupboard', '400 g', 2, 700, ['BEANS', 'FAGIOLI', 'BORLOTTI', 'CANNELLINI']),
  food('chickpeas', 'Canned chickpeas', 'Ceci in scatola', '🥫', 'cupboard', '400 g', 2, 700, ['CHICKPEAS', 'CECI']),
  food('lentils', 'Lentils', 'Lenticchie', '🟤', 'cupboard', '500 g', 5, 365, ['LENTILS', 'LENTICCHIE']),
  food('tuna', 'Canned tuna', 'Tonno in scatola', '🐠', 'cupboard', '3 pcs', 3, 900, ['TUNA', 'TONNO']),
  food('passata', 'Tomato passata', 'Passata di pomodoro', '🥫', 'cupboard', '700 g', 3, 500, ['PASSATA', 'POLPA']),
  food('flour', 'Flour', 'Farina', '🌾', 'cupboard', '1 kg', 8, 240, ['FLOUR', 'FARINA']),
  food('oil', 'Olive oil', 'Olio di oliva', '🫒', 'cupboard', '500 ml', 30, 400, ['OLIVE OIL', 'OLIO']),
];

/** Every food by its key: the ones above, and the user's own once `learn` has met them. */
export const FOOD = Object.fromEntries(FOODS.map((f) => [f.key, f]));
export const learn = (foods) => foods.forEach((f) => { FOOD[f.key] = f; });
export const UNKNOWN = { key: 'unknown', name: ['A food', 'Un alimento'], emoji: '🍽️', category: 'other', qty: '', uses: 1, days: 7, words: [] };
export const foodOf = (key) => FOOD[key] ?? UNKNOWN;
