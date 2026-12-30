// What the app knows about each food. `days` is how long it usually keeps once at home, `uses` how
// many meals a normal pack makes. Both are starting values set by hand, and every item can be changed.
// `words` are what a till prints for it, in English and Italian, in capitals.
const food = (key, name, emoji, category, qty, uses, days, words) => ({ key, name, emoji, category, qty, uses, days, words });

export const FOODS = [
  food('chicken', 'Chicken breast', '🍗', 'Meat & fish', '450 g', 2, 2, ['CHICKEN', 'POLLO']),
  food('beef', 'Ground beef', '🥩', 'Meat & fish', '400 g', 2, 2, ['BEEF', 'MACINATO', 'MANZO', 'BOVINO']),
  food('salmon', 'Salmon fillet', '🐟', 'Meat & fish', '300 g', 2, 2, ['SALMON', 'SALMONE']),
  food('ham', 'Ham', '🥓', 'Meat & fish', '120 g', 2, 5, ['HAM', 'PROSCIUTTO']),
  food('spinach', 'Spinach', '🥬', 'Vegetables', '200 g', 2, 4, ['SPINACH', 'SPINACI']),
  food('broccoli', 'Broccoli', '🥦', 'Vegetables', '300 g', 2, 5, ['BROCCOLI', 'BROCCOLO']),
  food('tomato', 'Tomatoes', '🍅', 'Vegetables', '4 pcs', 3, 6, ['TOMATO', 'TOMATOES', 'POMODORO', 'POMODORI', 'POMODORINI']),
  food('pepper', 'Bell peppers', '🫑', 'Vegetables', '2 pcs', 2, 8, ['PEPPERS', 'BELL PEPPER', 'PEPERONE', 'PEPERONI']),
  food('carrot', 'Carrots', '🥕', 'Vegetables', '500 g', 4, 21, ['CARROT', 'CARROTS', 'CAROTE']),
  food('onion', 'Onions', '🧅', 'Vegetables', '3 pcs', 3, 30, ['ONION', 'ONIONS', 'CIPOLLA', 'CIPOLLE']),
  food('garlic', 'Garlic', '🧄', 'Vegetables', '1 head', 6, 40, ['GARLIC', 'AGLIO']),
  food('potato', 'Potatoes', '🥔', 'Vegetables', '1 kg', 4, 30, ['POTATO', 'POTATOES', 'PATATE']),
  food('zucchini', 'Zucchini', '🥒', 'Vegetables', '3 pcs', 2, 6, ['ZUCCHINI', 'COURGETTE', 'ZUCCHINE']),
  food('strawberry', 'Strawberries', '🍓', 'Fruit', '250 g', 1, 3, ['STRAWBERRY', 'STRAWBERRIES', 'FRAGOLE']),
  food('blueberry', 'Blueberries', '🫐', 'Fruit', '150 g', 1, 7, ['BLUEBERRY', 'BLUEBERRIES', 'MIRTILLI']),
  food('avocado', 'Avocado', '🥑', 'Fruit', '2 pcs', 2, 4, ['AVOCADO', 'AVOCADOS']),
  food('banana', 'Bananas', '🍌', 'Fruit', '5 pcs', 5, 6, ['BANANA', 'BANANAS', 'BANANE']),
  food('apple', 'Apples', '🍎', 'Fruit', '4 pcs', 4, 28, ['APPLE', 'APPLES', 'MELE']),
  food('lemon', 'Lemons', '🍋', 'Fruit', '3 pcs', 3, 25, ['LEMON', 'LEMONS', 'LIMONE', 'LIMONI']),
  food('milk', 'Milk', '🥛', 'Dairy & eggs', '1 L', 4, 7, ['MILK', 'LATTE']),
  food('yogurt', 'Greek yogurt', '🥣', 'Dairy & eggs', '500 g', 3, 12, ['YOGURT', 'YOGHURT', 'YOG']),
  food('mozzarella', 'Mozzarella', '⚪', 'Dairy & eggs', '125 g', 1, 7, ['MOZZARELLA', 'MOZZ']),
  food('parmesan', 'Parmesan', '🧀', 'Dairy & eggs', '200 g', 8, 45, ['PARMESAN', 'PARMIGIANO', 'GRANA']),
  food('eggs', 'Eggs', '🥚', 'Dairy & eggs', '6 pcs', 3, 24, ['EGG', 'EGGS', 'UOVA']),
  food('butter', 'Butter', '🧈', 'Dairy & eggs', '250 g', 10, 60, ['BUTTER', 'BURRO']),
  food('bread', 'Bread', '🍞', 'Cupboard', '1 loaf', 4, 4, ['BREAD', 'PANE', 'SOURDOUGH', 'BAGUETTE']),
  food('pasta', 'Pasta', '🍝', 'Cupboard', '500 g', 5, 365, ['PASTA', 'SPAGHETTI', 'PENNE', 'FUSILLI', 'RIGATONI']),
  food('rice', 'Rice', '🍚', 'Cupboard', '1 kg', 10, 365, ['RICE', 'RISO']),
  food('beans', 'Canned beans', '🫘', 'Cupboard', '400 g', 2, 700, ['BEANS', 'FAGIOLI', 'CHICKPEAS', 'CECI']),
  food('passata', 'Tomato passata', '🥫', 'Cupboard', '700 g', 3, 500, ['PASSATA', 'POLPA']),
  food('oil', 'Olive oil', '🫒', 'Cupboard', '500 ml', 30, 400, ['OLIVE OIL', 'OLIO']),
];

export const FOOD = Object.fromEntries(FOODS.map((f) => [f.key, f]));
export const CATEGORIES = [...new Set(FOODS.map((f) => f.category))];

const recipe = (key, name, emoji, minutes, needs) => ({ key, name, emoji, minutes, needs });

// One portion of each food in `needs`. Oil, salt and spices are taken for granted.
export const RECIPES = [
  recipe('stirfry', 'Chicken stir-fry', '🥘', 25, ['chicken', 'pepper', 'garlic', 'rice']),
  recipe('chickensalad', 'Chicken and avocado salad', '🥗', 20, ['chicken', 'avocado', 'spinach', 'tomato']),
  recipe('lemonchicken', 'Lemon chicken with potatoes', '🍋', 45, ['chicken', 'lemon', 'potato']),
  recipe('teriyaki', 'Salmon with rice and broccoli', '🍣', 30, ['salmon', 'rice', 'broccoli']),
  recipe('salmonpasta', 'Salmon and lemon pasta', '🐟', 20, ['salmon', 'pasta', 'lemon']),
  recipe('bolognese', 'Pasta bolognese', '🍝', 50, ['beef', 'pasta', 'passata', 'onion', 'carrot']),
  recipe('chili', 'Chili with beans', '🌶️', 45, ['beef', 'beans', 'passata', 'onion', 'pepper']),
  recipe('omelette', 'Spinach omelette', '🍳', 15, ['eggs', 'spinach', 'parmesan']),
  recipe('frittata', 'Zucchini frittata', '🥚', 25, ['eggs', 'zucchini', 'onion', 'parmesan']),
  recipe('caprese', 'Caprese sandwich', '🥪', 5, ['bread', 'mozzarella', 'tomato']),
  recipe('avotoast', 'Avocado toast with egg', '🥑', 10, ['bread', 'avocado', 'eggs']),
  recipe('hamtoast', 'Ham and cheese toast', '🥖', 10, ['bread', 'ham', 'mozzarella']),
  recipe('risotto', 'Risotto with spinach', '🍚', 35, ['rice', 'spinach', 'onion', 'parmesan', 'butter']),
  recipe('broccolipasta', 'Pasta with broccoli', '🥦', 20, ['pasta', 'broccoli', 'garlic', 'parmesan']),
  recipe('tomatopasta', 'Pasta with fresh tomato', '🍅', 20, ['pasta', 'tomato', 'garlic', 'parmesan']),
  recipe('soup', 'Vegetable soup', '🍲', 40, ['potato', 'carrot', 'onion', 'zucchini', 'beans']),
  recipe('berrybowl', 'Berry and yogurt bowl', '🫐', 5, ['yogurt', 'strawberry', 'blueberry', 'banana']),
  recipe('smoothie', 'Strawberry smoothie', '🍓', 5, ['milk', 'strawberry', 'banana']),
];

export const RECIPE = Object.fromEntries(RECIPES.map((r) => [r.key, r]));
