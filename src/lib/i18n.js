// Two languages, side by side where the words are used: t('Pantry', 'Dispensa').
const ITALIAN = typeof navigator !== 'undefined' && /^it\b/i.test(navigator.language ?? '');
let lang = ITALIAN ? 'it' : 'en';

export const FIRST_LANG = lang;
export const setLang = (next) => { lang = next; };
export const locale = () => (lang === 'it' ? 'it-IT' : 'en-GB');
export const t = (en, it) => (lang === 'it' ? it : en);
/** The name of a food, a recipe or a category: the user's own ones have the same name in both languages. */
export const nameOf = (thing) => (typeof thing.name === 'string' ? thing.name : t(...thing.name));
