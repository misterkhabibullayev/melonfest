export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://qovunsayli.uz/api';

const LANG_TO_API = {
  en: 'en',
  uz: 'uz',
  ru: 'ru',
  es: 'es',
  fr: 'fr',
  zh: 'cn',
  cn: 'cn',
  ja: 'jp',
  jp: 'jp',
};

const DATE_LOCALE_MAP = {
  en: 'en-US',
  uz: 'uz-Latn-UZ',
  ru: 'ru-RU',
  es: 'es-ES',
  fr: 'fr-FR',
  zh: 'zh-CN',
  cn: 'zh-CN',
  ja: 'ja-JP',
  jp: 'ja-JP',
};

const UZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

/**
 * Converts frontend i18next language code (e.g. 'zh', 'ja') to backend API code ('cn', 'jp').
 */
export const toApiLang = (lang = 'en') => {
  const short = String(lang || 'en').slice(0, 2).toLowerCase();
  return LANG_TO_API[short] || 'en';
};

/**
 * Strips HTML tags & inline styles from rich backend descriptions into clean readable excerpt text.
 */
export const stripHtml = (html = '') => {
  if (!html) return '';
  const spaced = String(html).replace(
    /<\/(p|div|h[1-6]|li|blockquote|tr)>|<br\s*\/?>/gi,
    '$& '
  );
  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(spaced, 'text/html');
    const text = doc.body?.textContent || '';
    return text.replace(/\s+/g, ' ').trim();
  }
  return spaced
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Picks the localized { title, description } object from a news item with safe fallbacks.
 */
export const getLocalizedNewsContent = (item, i18nLang = 'en') => {
  if (!item) return { title: '', description: '', excerpt: '' };
  const apiLang = toApiLang(i18nLang);
  const block = item[apiLang] || item.en || item.uz || item.ru || {};
  const title = (block.title || '').trim();
  const description = block.description || '';
  const excerpt = stripHtml(description);
  return { title, description, excerpt };
};

/**
 * Formats an ISO date string according to active UI language.
 */
export const formatNewsDate = (isoString, i18nLang = 'en') => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const short = String(i18nLang || 'en').slice(0, 2).toLowerCase();
  if (short === 'uz') {
    const day = date.getDate();
    const month = UZ_MONTHS[date.getMonth()] || '';
    const year = date.getFullYear();
    return `${day}-${month}, ${year}`;
  }

  try {
    return new Intl.DateTimeFormat(DATE_LOCALE_MAP[short] || 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return isoString.slice(0, 10);
  }
};

/**
 * Fetches paginated news list from the Qovun Sayli backend.
 */
export const fetchNews = async ({
  lang = 'en',
  page = 1,
  limit = 4,
  year,
  signal,
} = {}) => {
  const apiLang = toApiLang(lang);
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (year) {
    params.set('year', String(year));
  }

  const res = await fetch(`${API_BASE_URL}/${apiLang}/news?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!res.ok) {
    throw new Error(`News request failed (${res.status})`);
  }

  return res.json();
};

/**
 * Fetches paginated gallery images from the Qovun Sayli backend.
 */
export const fetchGallery = async ({
  lang = 'en',
  page = 1,
  limit = 10,
  signal,
} = {}) => {
  const apiLang = toApiLang(lang);
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const res = await fetch(`${API_BASE_URL}/${apiLang}/gallery?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Gallery request failed (${res.status})`);
  }

  return res.json();
};
