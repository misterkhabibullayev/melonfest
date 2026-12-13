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
 * Fetches news list from the Qovun Sayli backend.
 * Only appends query parameters that are explicitly provided.
 */
export const fetchNews = async ({
  lang = 'en',
  page,
  limit,
  year,
  signal,
} = {}) => {
  const apiLang = toApiLang(lang);
  const params = new URLSearchParams();
  if (page !== undefined && page !== null) {
    params.set('page', String(page));
  }
  if (limit !== undefined && limit !== null) {
    params.set('limit', String(limit));
  }
  if (year) {
    params.set('year', String(year));
  }

  const qs = params.toString();
  const url = qs
    ? `${API_BASE_URL}/${apiLang}/news?${qs}`
    : `${API_BASE_URL}/${apiLang}/news`;

  const res = await fetch(url, {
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
 * Safely sanitizes rich backend HTML descriptions and removes inline color/font styles
 * so articles look clean in both Light and Dark themes.
 */
export const sanitizeNewsHtml = (html = '') => {
  if (!html) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return String(html).replace(/<script[\s\S]*?<\/script>/gi, '');
  }

  const doc = new DOMParser().parseFromString(String(html), 'text/html');
  const blockedTags = [
    'script',
    'style',
    'iframe',
    'object',
    'embed',
    'form',
    'input',
    'button',
    'textarea',
    'select',
    'meta',
    'link',
  ];

  blockedTags.forEach((tag) => {
    doc.body.querySelectorAll(tag).forEach((el) => el.remove());
  });

  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value || '';
      if (
        name.startsWith('on') ||
        name === 'style' ||
        name === 'class' ||
        name === 'bgcolor' ||
        name === 'color' ||
        name === 'face'
      ) {
        el.removeAttribute(attr.name);
        return;
      }
      if (
        (name === 'href' || name === 'src') &&
        /^\s*(javascript|vbscript|data):/i.test(value)
      ) {
        el.removeAttribute(attr.name);
      }
    });

    if (el.tagName === 'A' && el.getAttribute('href')) {
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  });

  return doc.body.innerHTML;
};

/**
 * Estimates reading time in minutes from plain text.
 */
export const estimateReadingMinutes = (text = '') => {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
};

/**
 * Fetches a single news article by ID, with automatic fallback to full news list lookup.
 */
export const fetchNewsById = async ({ lang = 'en', id, signal } = {}) => {
  const apiLang = toApiLang(lang);

  try {
    const res = await fetch(`${API_BASE_URL}/${apiLang}/news/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    if (res.ok) {
      const payload = await res.json();
      const candidate = payload?.item || payload?.data || payload;
      if (candidate && (candidate.id !== undefined || candidate[apiLang] || candidate.uz || candidate.en)) {
        return candidate;
      }
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
  }

  // Fallback: lookup from clean GET /api/{lang}/news list
  const allData = await fetchNews({ lang, signal });
  const items = Array.isArray(allData?.items) ? allData.items : Array.isArray(allData) ? allData : [];
  const found = items.find((item) => String(item.id) === String(id));
  if (found) return found;

  throw new Error('News article not found');
};

/**
 * Sends a Contact Us message to the Qovun Sayli backend (saved to DB + forwarded to Telegram).
 * POST /api/:lang/contacts — { full_name, phone, message }
 */
export const sendContactMessage = async ({
  lang = 'uz',
  full_name,
  phone,
  message,
  signal,
} = {}) => {
  const apiLang = toApiLang(lang);
  const res = await fetch(`${API_BASE_URL}/${apiLang}/contacts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      full_name: String(full_name || '').trim(),
      phone: String(phone || '').trim(),
      message: String(message || '').trim(),
    }),
    signal,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      payload?.error || payload?.message || `Contact request failed (${res.status})`
    );
  }

  return payload;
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
