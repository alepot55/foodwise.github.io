// The state of the app and every way it can change. It lives in the browser and goes nowhere else.
import { createContext, createElement, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { FOOD, learn } from './foods.js';
import { FIRST_LANG, setLang } from './i18n.js';
import { addDays, localDay, match, newItem, planKitchen, recognise, record, use } from './kitchen.js';
import { RECIPE, learnRecipes } from './recipes.js';

const KEY = 'foodwise-2';
const SETTINGS = 'foodwise-settings';
/** `foods` and `recipes` are the user's own; `extra` is what they wrote on the shopping list by hand. */
export const EMPTY = { started: false, sample: false, pantry: [], plan: [], bought: [], extra: [], foods: [], recipes: [], history: [] };

/** A kitchen to look around in. The foods, dates, prices and past weeks are made up. */
export function sample(today) {
  const pantry = [
    ['chicken', 1, 2, 5.4], ['strawberry', 2, 1, 2.5], ['salmon', 2, 2, 7.9], ['spinach', 3, 2, 1.9],
    ['avocado', 3, 2, 2.6], ['bread', 2, 3, 2.2], ['tomato', 4, 3, 1.8], ['mozzarella', 5, 1, 1.2],
    ['blueberry', 6, 1, 2.9], ['milk', 6, 3, 1.6], ['banana', 4, 4, 1.5], ['eggs', 11, 3, 2.1],
    ['pepper', 6, 2, 1.7], ['parmesan', 29, 7, 4.8], ['garlic', 25, 5, 0.9], ['onion', 20, 2, 0.8],
    ['pasta', 83, 4, 1.1], ['rice', 190, 8, 2.4], ['lemon', 14, 2, 1.2],
  ].map(([food, left, uses, price]) => ({ ...newItem(food, today, { price, id: `sample-${food}`, expires: addDays(today, left) }), uses }));
  const past = [
    [6, 'beef', 1, 4.6], [6, 'passata', 40, 0.4], [5, 'broccoli', 2, 0.9], [5, 'pasta', 80, 0.3], [4, 'yogurt', 1, 1.1],
    [3, 'ham', 0, 2.8], [3, 'bread', 1, 0.6], [2, 'zucchini', 2, 1.2], [2, 'eggs', 9, 0.7], [1, 'mushroom', 1, 2.3], [1, 'rice', 190, 0.3],
  ].map(([ago, food, left, euro]) => ({ day: addDays(today, -ago), kind: 'used', food, left, euro }));
  past.splice(5, 0, { day: addDays(today, -4), kind: 'wasted', food: 'lettuce', left: -1, euro: 1.3 });
  return { ...EMPTY, started: true, sample: true, pantry, history: past };
}

const without = (list, id) => list.filter((x) => x.id !== id);
const withKey = (list, thing) => [...list.filter((x) => x.key !== thing.key), thing];

export function reduce(state, action) {
  const { today } = action;
  const item = state.pantry.find((i) => i.id === action.id);
  switch (action.type) {
    case 'cook': {
      const { taken } = match(RECIPE[action.recipe], state.pantry, today);
      return {
        ...state,
        pantry: use(state.pantry, taken.map((i) => i.id)),
        plan: state.plan.map((m) => (m.day === today && m.recipe === action.recipe ? { ...m, done: true } : m)),
        history: [...state.history, { day: today, kind: 'meal', recipe: action.recipe, euro: 0 }, ...taken.map((i) => record(i, today, 'used'))],
      };
    }
    case 'eat': // one portion, on its own
      return item ? { ...state, pantry: use(state.pantry, [item.id]), history: [...state.history, record(item, today, 'used')] } : state;
    case 'finish':
    case 'throw':
      return item
        ? { ...state, pantry: without(state.pantry, item.id), history: [...state.history, record(item, today, action.type === 'throw' ? 'wasted' : 'used', item.uses)] }
        : state;
    case 'edit':
      return { ...state, pantry: state.pantry.map((i) => (i === item ? { ...i, ...action.change } : i)) };
    case 'remove': // added by mistake: it leaves no trace in the savings
      return { ...state, pantry: without(state.pantry, action.id) };
    case 'add':
      return { ...state, started: true, pantry: [...state.pantry, ...action.items.map((i) => newItem(i.food, today, i))] };
    case 'food':
      return revive({ ...state, foods: withKey(state.foods, action.food) });
    case 'recipe':
      return revive({ ...state, recipes: withKey(state.recipes, action.recipe) });
    case 'unrecipe':
      return revive({ ...state, recipes: state.recipes.filter((r) => r.key !== action.recipe) });
    case 'plan': {
      const cooked = state.plan.filter((m) => m.day === today && m.done);
      const cookedMeal = cooked.some((m) => !m.light) ? 1 : 0;
      const from = addDays(today, cookedMeal);
      return { ...state, plan: [...cooked, ...planKitchen(state.pantry, from, 7 - cookedMeal)], bought: [] };
    }
    case 'meal': { // the meal of a day, or the light thing next to it
      const light = action.recipe ? Boolean(RECIPE[action.recipe]?.light) : Boolean(action.light);
      return { ...state, plan: [...state.plan.filter((m) => m.day !== action.day || Boolean(m.light) !== light), ...(action.recipe ? [{ day: action.day, recipe: action.recipe, light }] : [])] };
    }
    case 'want':
      return { ...state, extra: [...state.extra, ...action.names.map((name) => ({ id: crypto.randomUUID(), name }))] };
    case 'unwant':
      return { ...state, extra: without(state.extra, action.id), bought: state.bought.filter((b) => b !== action.id) };
    case 'tick':
      return { ...state, bought: state.bought.includes(action.id) ? state.bought.filter((b) => b !== action.id) : [...state.bought, action.id] };
    case 'shelve': { // what was ticked goes to the pantry; what was written by hand goes there if it is a food
      const own = state.extra.filter((e) => state.bought.includes(e.id));
      const foods = [...action.foods, ...own.map((e) => recognise(e.name)?.food).filter(Boolean)];
      return reduce({ ...state, bought: [], extra: state.extra.filter((e) => !own.includes(e)) }, { type: 'add', today, items: foods.map((food) => ({ food })) });
    }
    case 'load':
      return revive(action.state);
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

/** A saved state, checked and with its own foods and recipes known again. Throws on anything else. */
export function revive(saved) {
  // A kitchen saved before the home page existed is one already started, unless it was the example.
  const state = { ...EMPTY, started: Boolean(saved?.pantry?.length && !saved.sample), ...saved };
  for (const key of ['pantry', 'plan', 'bought', 'extra', 'foods', 'recipes', 'history'])
    if (!Array.isArray(state[key])) throw new Error(`Not a Foodwise file: ${key}`);
  learn(state.foods);
  learnRecipes(state.recipes);
  const good = (i) => FOOD[i.food] && /^\d{4}-\d\d-\d\d$/.test(i.expires) && i.uses > 0 && i.pack > 0;
  if (!state.pantry.every(good)) throw new Error('Not a Foodwise file: pantry');
  return { ...state, plan: state.plan.filter((m) => !m.recipe || RECIPE[m.recipe]) };
}

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* A private window can refuse: the app works until it is closed. */ } };

function firstState() {
  try { return revive(read(KEY)); } catch { return EMPTY; }
}

const Kitchen = createContext(null);
export const useKitchen = () => useContext(Kitchen);

export function KitchenProvider({ children }) {
  const [state, send] = useReducer(reduce, null, firstState);
  const [settings, setSettings] = useState(() => ({ lang: FIRST_LANG, theme: 'auto', ...read(SETTINGS) }));
  const [today, setToday] = useState(localDay);
  const [toast, setToast] = useState(null);
  const latest = useRef(state);
  latest.current = state;
  setLang(settings.lang);

  useEffect(() => write(KEY, state), [state]);
  useEffect(() => {
    write(SETTINGS, settings);
    document.documentElement.lang = settings.lang;
    document.documentElement.dataset.theme = settings.theme;
  }, [settings]);
  // An app left open overnight has to know that it is tomorrow.
  useEffect(() => {
    const look = () => setToday(localDay());
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);
  // The number on the icon of the installed app, where the system shows one.
  useEffect(() => {
    const soon = state.pantry.filter((i) => i.expires >= today && i.expires <= addDays(today, 1)).length;
    if (!state.sample) navigator.setAppBadge?.(soon).catch(() => {});
  }, [state, today]);

  const value = useMemo(() => ({
    ...state, state, today, settings, toast,
    set: (change) => setSettings((s) => ({ ...s, ...change })),
    /** Changes the kitchen. With `say`, a message tells what happened and offers to take it back. */
    act: (type, rest = {}, say = null) => {
      const before = latest.current;
      send({ type, today, ...rest });
      setToast(say && { say, id: crypto.randomUUID(), undo: () => { send({ type: 'load', state: before }); setToast(null); } });
    },
    hush: () => setToast(null),
  }), [state, today, settings, toast]);
  return createElement(Kitchen.Provider, { value }, children);
}
