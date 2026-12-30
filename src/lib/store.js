// The state of the app and every way it can change. It lives in the browser and goes nowhere else.
import { useEffect, useReducer } from 'react';
import { FOOD, RECIPE } from './foods.js';
import { addDays, localDay, match, newItem, planWeek, record, use } from './kitchen.js';

const KEY = 'foodwise-2';
export const EMPTY = { pantry: [], plan: [], bought: [], history: [], sample: false };

/** A kitchen to look around in. The foods, dates and prices are made up. */
export function sample(today) {
  const rows = [
    ['chicken', 1, 2, 5.4], ['strawberry', 2, 1, 2.5], ['salmon', 2, 2, 7.9], ['spinach', 3, 2, 1.9],
    ['avocado', 3, 2, 2.6], ['bread', 2, 3, 2.2], ['tomato', 4, 3, 1.8], ['mozzarella', 5, 1, 1.2],
    ['blueberry', 6, 1, 2.9], ['milk', 6, 3, 1.6], ['banana', 4, 4, 1.5], ['eggs', 11, 3, 2.1],
    ['pepper', 6, 2, 1.7], ['parmesan', 29, 7, 4.8], ['garlic', 25, 5, 0.9], ['onion', 20, 2, 0.8],
    ['pasta', 83, 4, 1.1], ['rice', 190, 8, 2.4], ['lemon', 14, 2, 1.2],
  ];
  const pantry = rows.map(([food, left, uses, price]) => ({
    ...newItem(food, today, { price, id: `sample-${food}` }), uses, expires: addDays(today, left),
  }));
  return { ...EMPTY, pantry, sample: true };
}

export function reduce(state, action) {
  const { today } = action;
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
    case 'finish':
    case 'throw': {
      const item = state.pantry.find((i) => i.id === action.id);
      if (!item) return state;
      const kind = action.type === 'throw' ? 'wasted' : 'used';
      return {
        ...state,
        pantry: state.pantry.filter((i) => i.id !== action.id),
        history: [...state.history, record(item, today, kind, item.uses)],
      };
    }
    case 'edit':
      return { ...state, pantry: state.pantry.map((i) => (i.id === action.id ? { ...i, ...action.change } : i)) };
    case 'add':
      return {
        ...state,
        pantry: [...state.pantry, ...action.items.map((i) => ({ ...newItem(i.food, today, { price: i.price ?? null }), ...(i.expires && { expires: i.expires }) }))],
      };
    case 'plan':
      return { ...state, plan: planWeek(state.pantry, today).meals, bought: [] };
    case 'meal':
      return { ...state, plan: [...state.plan.filter((m) => m.day !== action.day), ...(action.recipe ? [{ day: action.day, recipe: action.recipe }] : [])] };
    case 'tick':
      return { ...state, bought: state.bought.includes(action.food) ? state.bought.filter((f) => f !== action.food) : [...state.bought, action.food] };
    case 'shelve':
      return reduce({ ...state, bought: [] }, { type: 'add', today, items: action.foods.map((food) => ({ food })) });
    case 'reset':
      return action.sample ? sample(today) : EMPTY;
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

function load(today) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved?.pantry) && saved.pantry.every((i) => FOOD[i.food])) return { ...EMPTY, ...saved };
  } catch {
    // Storage is off or the saved text is broken: start from the sample.
  }
  return sample(today);
}

export function useKitchen() {
  const today = localDay();
  const [state, send] = useReducer(reduce, today, load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Private windows can refuse. The app still works until it is closed.
    }
  }, [state]);
  return { ...state, today, act: (type, rest = {}) => send({ type, today, ...rest }) };
}
