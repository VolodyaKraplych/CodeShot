import type { Locale } from '../types/index.js';
import { en, type Translations } from './en.js';
import { ua } from './ua.js';

export function getTranslations(locale: Locale): Translations {
  return locale === 'ua' ? ua : en;
}

export { en, ua };
export type { Translations };
