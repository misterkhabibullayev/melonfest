import { siteConfig } from '../config/siteConfig';
import { formatNewsDate, getLocalizedNewsContent } from '../services/api';

/**
 * Normalizes text across Uzbek (both standard & reformed Latin), Cyrillic,
 * European diacritics, and CJK scripts while tracking exact character offsets
 * back to the original string for accurate highlighting.
 */
export const normalizeWithMap = (rawText = '') => {
  const str = String(rawText || '');
  let norm = '';
  const map = [];

  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    const lower = ch.toLowerCase();

    if (
      lower === "'" ||
      lower === '’' ||
      lower === '‘' ||
      lower === 'ʻ' ||
      lower === 'ʼ' ||
      lower === '`'
    ) {
      continue;
    }

    if (lower === 'ş') {
      norm += 'sh';
      map.push(i, i);
      continue;
    }
    if (lower === 'ç') {
      norm += 'ch';
      map.push(i, i);
      continue;
    }
    if (lower === 'ğ') {
      norm += 'g';
      map.push(i);
      continue;
    }
    if (lower === 'ö') {
      norm += 'o';
      map.push(i);
      continue;
    }
    if (lower === 'ё') {
      norm += 'е';
      map.push(i);
      continue;
    }

    const stripped = lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (let j = 0; j < stripped.length; j += 1) {
      norm += stripped[j];
      map.push(i);
    }
  }

  return { norm, map };
};

export const normalizeQuery = (raw = '') =>
  normalizeWithMap(raw).norm.replace(/\s+/g, ' ').trim();

const joinText = (...parts) =>
  parts
    .flat(Infinity)
    .filter((v) => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim())
    .join(' • ');

const getSafeObj = (t, key) => {
  const res = t(key, { returnObjects: true });
  return res && typeof res === 'object' ? res : null;
};

/**
 * Builds the complete searchable document list for all pages, sections,
 * melon varieties, program days, FAQs, directory items, nominations, contacts,
 * and live news articles in the active UI language.
 */
export const buildSiteSearchIndex = (t, lang = 'uz', newsItems = []) => {
  const docs = [];

  const pageHome = t('navlinks.home', 'Bosh sahifa');
  const pageAbout = t('navlinks.about', 'Festival haqida');
  const pageGallery = t('navlinks.gallery', 'Galereya');
  const pageNews = t('navlinks.news', 'Yangiliklar');
  const pageContents = t('navlinks.content', 'Mundarija');
  const pageNomination = t('navlinks.nomination', 'Nominatsiya');
  const pageContact = t('navlinks.contact', "Bog'lanish");

  const sec = (key, fallback) => t(`search.sections.${key}`, fallback);

  const pushDoc = ({ id, page, section, title, body, to, category, meta = '' }) => {
    const cleanTitle = String(title || '').trim();
    const cleanBody = String(body || '').trim();
    if (!cleanTitle && !cleanBody) return;
    docs.push({
      id,
      page,
      section,
      title: cleanTitle || section,
      body: cleanBody,
      to,
      category,
      meta,
      normTitle: normalizeWithMap(cleanTitle).norm,
      normBody: normalizeWithMap(cleanBody).norm,
      normMeta: normalizeWithMap(`${page} ${section} ${meta}`).norm,
    });
  };

  // ================= 1. HOME PAGE SECTIONS =================
  const bubbleTexts = getSafeObj(t, 'hero.bubble_texts');
  pushDoc({
    id: 'home-hero',
    page: pageHome,
    section: sec('hero', 'Bosh ekran'),
    title: t('main.title', 'Qovun Sayli'),
    body: joinText(
      t('main.description', ''),
      t('hero.badge', ''),
      t('hero.subtitle', ''),
      Array.isArray(bubbleTexts) ? bubbleTexts : []
    ),
    to: '/',
    category: 'home',
  });

  const aboutHighlights = getSafeObj(t, 'about.highlights');
  pushDoc({
    id: 'home-about',
    page: pageHome,
    section: sec('about_preview', 'Festival haqida'),
    title: pageAbout,
    body: joinText(
      t('about.subtitle', ''),
      t('about.info1', ''),
      t('about.info2', ''),
      t('about.info3', ''),
      Array.isArray(aboutHighlights) ? aboutHighlights : []
    ),
    to: '/#about',
    category: 'home',
  });

  // 12 Melon Varieties on Home Page
  pushDoc({
    id: 'home-melons-overview',
    page: pageHome,
    section: sec('melons', 'Qovun navlari'),
    title: t('section.melons_types', 'Qovun navlari'),
    body: joinText(t('section.melons_badge', ''), t('section.melons_subtitle', '')),
    to: '/#melons',
    category: 'melons',
  });

  const melonsObj = getSafeObj(t, 'melons');
  if (melonsObj && !Array.isArray(melonsObj)) {
    Object.entries(melonsObj).forEach(([slug, melon]) => {
      if (!melon || typeof melon !== 'object') return;
      pushDoc({
        id: `melon-${slug}`,
        page: pageHome,
        section: sec('melons', 'Qovun navlari'),
        title: melon.name || slug,
        body: joinText(melon.desc, melon.season),
        to: '/#melons',
        category: 'melons',
        meta: melon.season || '',
      });
    });
  }

  // Festival Videos on Home Page
  const videosObj = getSafeObj(t, 'videos');
  if (videosObj && !Array.isArray(videosObj)) {
    Object.entries(videosObj).forEach(([vidKey, vid]) => {
      if (!vid || typeof vid !== 'object') return;
      pushDoc({
        id: `video-${vidKey}`,
        page: pageHome,
        section: sec('videos', 'Video lavhalar'),
        title: vid.title || vidKey,
        body: joinText(vid.tag, vid.desc),
        to: '/#videos',
        category: 'home',
      });
    });
  }

  // Instagram / Social Showcase on Home Page
  pushDoc({
    id: 'home-social',
    page: pageHome,
    section: sec('social', 'Instagram'),
    title: t('social.banner_text', 'Instagram'),
    body: joinText(
      t('social.eyebrow', ''),
      '@travelkhorezm',
      t('social.cta_primary', ''),
      t('social.cta_secondary', '')
    ),
    to: '/#social',
    category: 'home',
  });

  // Useful Links / Official Partners
  const usefulItems = getSafeObj(t, 'useful_links.items');
  if (usefulItems && !Array.isArray(usefulItems)) {
    Object.entries(usefulItems).forEach(([key, item]) => {
      if (!item || typeof item !== 'object') return;
      const cfg = siteConfig.usefulLinks.find((l) => l.id === key);
      pushDoc({
        id: `partner-${key}`,
        page: pageHome,
        section: sec('partners', 'Rasmiy hamkorlar'),
        title: item.title || cfg?.domain || key,
        body: joinText(item.tag, cfg?.domain),
        to: '/#useful-links',
        category: 'home',
      });
    });
  }

  // ================= 2. ABOUT PAGE =================
  const timeline = getSafeObj(t, 'about_page.story.timeline');
  pushDoc({
    id: 'about-story',
    page: pageAbout,
    section: sec('story', 'Tarix va meros'),
    title: t('about_page.story.title', pageAbout),
    body: joinText(
      t('about_page.subtitle', ''),
      t('about.info1', ''),
      t('about.info2', ''),
      t('about.info3', ''),
      Array.isArray(timeline)
        ? timeline.map((step) => joinText(step?.era, step?.title, step?.desc))
        : []
    ),
    to: '/about#story-heading',
    category: 'about',
  });

  pushDoc({
    id: 'about-stats',
    page: pageAbout,
    section: sec('stats', 'Statistika'),
    title: t('about_page.stats_section.title', ''),
    body: joinText(
      t('about_page.stats_section.subtitle', ''),
      siteConfig.stats.map((s) => `${s.value}+ ${t(s.titleKey, '')}`)
    ),
    to: '/about#stats-heading',
    category: 'about',
  });

  // 6 Experience Zones
  const zones = getSafeObj(t, 'about_page.zones.items');
  if (Array.isArray(zones)) {
    zones.forEach((zone, idx) => {
      pushDoc({
        id: `about-zone-${zone?.id || idx}`,
        page: pageAbout,
        section: sec('zones', 'Festival hududlari'),
        title: zone?.title || '',
        body: zone?.desc || '',
        to: '/about#zones-heading',
        category: 'about',
      });
    });
  }

  // 3-Day Program
  const programDays = getSafeObj(t, 'about_page.program.days');
  if (Array.isArray(programDays)) {
    programDays.forEach((day, idx) => {
      const slotsText = Array.isArray(day?.slots)
        ? day.slots.map((s) => joinText(s?.time, s?.title, s?.desc))
        : [];
      pushDoc({
        id: `about-program-${idx}`,
        page: pageAbout,
        section: sec('program', '3 kunlik dastur'),
        title: joinText(day?.tab, day?.title),
        body: joinText(day?.summary, slotsText),
        to: '/about#program-heading',
        category: 'about',
      });
    });
  }

  // Venue & Mystery Grand Prize
  pushDoc({
    id: 'about-venue-prize',
    page: pageAbout,
    section: sec('venue_prize', 'Asosiy mukofot va manzil'),
    title: joinText(
      t('about_page.venue_partners.prize_label', ''),
      t('about_page.venue_partners.prize_value', '')
    ),
    body: joinText(
      t('about_page.venue_partners.prize_desc', ''),
      t('about_page.venue_partners.location_value', ''),
      t('about_page.venue_partners.location_detail', ''),
      t('about_page.venue_partners.date_value', ''),
      t('about_page.venue_partners.date_note', '')
    ),
    to: '/about#venue-heading',
    category: 'about',
  });

  // FAQ Items
  const faqItems = getSafeObj(t, 'about_page.faq.items');
  if (Array.isArray(faqItems)) {
    faqItems.forEach((faq, idx) => {
      pushDoc({
        id: `about-faq-${idx}`,
        page: pageAbout,
        section: sec('faq', 'Savol-javoblar'),
        title: faq?.q || '',
        body: faq?.a || '',
        to: '/about#faq-heading',
        category: 'about',
      });
    });
  }

  // ================= 3. CONTENTS (MUNDARIJA) PAGE =================
  const menuItems = getSafeObj(t, 'contents.menuItems');
  if (menuItems && !Array.isArray(menuItems)) {
    Object.entries(menuItems).forEach(([key, item]) => {
      if (!item || typeof item !== 'object') return;
      pushDoc({
        id: `contents-item-${key}`,
        page: pageContents,
        section: sec('contents_item', 'Mundarija'),
        title: item.title || '',
        body: joinText(
          item.shortDesc,
          item.detailedInfo?.description,
          item.detailedInfo?.details,
          item.detailedInfo?.note
        ),
        to: '/contents',
        category: 'contents',
      });
    });
  }

  // ================= 4. NOMINATION PAGE =================
  pushDoc({
    id: 'nomination-announcement',
    page: pageNomination,
    section: sec('nomination_announcement', "Rasmiy e'lon"),
    title: t('nominations_page.announcement_title', ''),
    body: joinText(
      t('nominations_page.announcement_badge', ''),
      t('nominations_page.announcement_subtitle', ''),
      t('nominations.subtitle', ''),
      t('nominations.introduction.part1', '')
    ),
    to: '/nomination',
    category: 'nomination',
  });

  const cardTitles = getSafeObj(t, 'nominations.card_title');
  const cardDescs = getSafeObj(t, 'nominations.card_desc');
  if (cardTitles && cardDescs) {
    pushDoc({
      id: 'nomination-tiers',
      page: pageNomination,
      section: sec('nomination_tiers', 'Mukofot toifalari'),
      title: t('nominations_page.tiers_title', pageNomination),
      body: joinText(
        t('nominations_page.tiers_subtitle', ''),
        Object.keys(cardTitles).map((tier) =>
          joinText(cardTitles[tier], cardDescs[tier])
        )
      ),
      to: '/nomination',
      category: 'nomination',
    });
  }

  const nomInfo = getSafeObj(t, 'nominations.info');
  if (nomInfo) {
    pushDoc({
      id: 'nomination-info',
      page: pageNomination,
      section: sec('nomination_info', "Tanlov ma'lumotlari"),
      title: nomInfo.title || pageNomination,
      body: joinText(
        nomInfo.desc1,
        nomInfo.desc2,
        nomInfo.location,
        nomInfo.date,
        nomInfo.participants,
        nomInfo.prize,
        nomInfo.history_title,
        nomInfo.history_desc
      ),
      to: '/nomination',
      category: 'nomination',
    });
  }

  // ================= 5. GALLERY PAGE =================
  pushDoc({
    id: 'gallery-page',
    page: pageGallery,
    section: sec('gallery', 'Fotogalereya'),
    title: t('gallery_page.title', pageGallery),
    body: joinText(t('gallery_page.subtitle', '')),
    to: '/gallery',
    category: 'gallery',
  });

  // ================= 6. CONTACT PAGE =================
  const contactTopics = getSafeObj(t, 'contact_page.topics');
  pushDoc({
    id: 'contact-page',
    page: pageContact,
    section: sec('contact_info', "Aloqa ma'lumotlari"),
    title: t('contact.title', pageContact),
    body: joinText(
      t('contact.subtitle', ''),
      t('contact.address_value', ''),
      t('contact.address_detail', ''),
      t('contact_page.form_title', ''),
      t('contact_page.form_subtitle', ''),
      siteConfig.email,
      siteConfig.phone.join(' '),
      `${siteConfig.work_hours.start}-${siteConfig.work_hours.end}`,
      Array.isArray(contactTopics)
        ? contactTopics.map((topic) => joinText(topic?.label, topic?.starter))
        : []
    ),
    to: '/contact',
    category: 'contact',
  });

  // ================= 7. LIVE NEWS ARTICLES =================
  if (Array.isArray(newsItems)) {
    newsItems.forEach((item) => {
      if (!item || item.id === undefined) return;
      const { title, excerpt } = getLocalizedNewsContent(item, lang);
      if (!title && !excerpt) return;
      pushDoc({
        id: `news-${item.id}`,
        page: pageNews,
        section: sec('news_article', 'Yangilik'),
        title,
        body: excerpt,
        to: `/news/${item.id}`,
        category: 'news',
        meta: formatNewsDate(item.published_date, lang),
      });
    });
  }

  return docs;
};

/**
 * Counts non-overlapping occurrences of query tokens in normalized text.
 */
const countOccurrences = (normText, tokens) => {
  if (!normText || !tokens.length) return 0;
  let total = 0;
  tokens.forEach((tok) => {
    if (!tok) return;
    let idx = 0;
    while ((idx = normText.indexOf(tok, idx)) !== -1) {
      total += 1;
      idx += tok.length;
    }
  });
  return total;
};

/**
 * Finds all matching highlight ranges in the ORIGINAL text for the given tokens.
 */
export const findHighlightRanges = (originalText = '', rawQuery = '') => {
  const normQuery = normalizeQuery(rawQuery);
  if (!normQuery || !originalText) return [];
  const tokens = normQuery.split(' ').filter(Boolean);
  if (!tokens.length) return [];

  const { norm, map } = normalizeWithMap(originalText);
  const rawRanges = [];

  tokens.forEach((tok) => {
    let idx = 0;
    while ((idx = norm.indexOf(tok, idx)) !== -1) {
      const endNorm = idx + tok.length - 1;
      if (idx < map.length && endNorm < map.length) {
        const origStart = map[idx];
        const origEnd = map[endNorm] + 1;
        rawRanges.push([origStart, origEnd]);
      }
      idx += tok.length;
    }
  });

  if (!rawRanges.length) return [];
  rawRanges.sort((a, b) => a[0] - b[0]);

  // Merge overlapping ranges
  const merged = [rawRanges[0]];
  for (let i = 1; i < rawRanges.length; i += 1) {
    const prev = merged[merged.length - 1];
    const cur = rawRanges[i];
    if (cur[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], cur[1]);
    } else {
      merged.push(cur);
    }
  }
  return merged;
};

/**
 * Extracts a concise context snippet centered around the first match in originalText.
 */
export const buildContextSnippet = (originalText = '', rawQuery = '', maxLen = 155) => {
  const text = String(originalText || '').trim();
  if (!text) return '';
  if (text.length <= maxLen) return text;

  const ranges = findHighlightRanges(text, rawQuery);
  if (!ranges.length) {
    return `${text.slice(0, maxLen).trimEnd()}…`;
  }

  const firstStart = ranges[0][0];
  let windowStart = Math.max(0, firstStart - 48);
  let windowEnd = Math.min(text.length, windowStart + maxLen);

  if (windowEnd === text.length) {
    windowStart = Math.max(0, text.length - maxLen);
  }

  // Snap to word boundaries for cleaner reading
  if (windowStart > 0) {
    const spaceIdx = text.indexOf(' ', windowStart);
    if (spaceIdx !== -1 && spaceIdx < firstStart) {
      windowStart = spaceIdx + 1;
    }
  }
  if (windowEnd < text.length) {
    const lastSpace = text.lastIndexOf(' ', windowEnd);
    if (lastSpace > ranges[0][1]) {
      windowEnd = lastSpace;
    }
  }

  const prefix = windowStart > 0 ? '…' : '';
  const suffix = windowEnd < text.length ? '…' : '';
  return `${prefix}${text.slice(windowStart, windowEnd).trim()}${suffix}`;
};

/**
 * Searches the built site index and returns ranked results with occurrence counts
 * and context snippets.
 */
export const searchSiteIndex = (docs, rawQuery) => {
  const normQuery = normalizeQuery(rawQuery);
  if (!normQuery || normQuery.length < 1) {
    return { results: [], totalOccurrences: 0 };
  }

  const tokens = normQuery.split(' ').filter(Boolean);
  const scored = [];
  let totalOccurrences = 0;

  docs.forEach((doc) => {
    const combined = `${doc.normTitle} ${doc.normBody} ${doc.normMeta}`;
    const allMatch = tokens.every((tok) => combined.includes(tok));
    if (!allMatch) return;

    const titlePhrase = doc.normTitle.includes(normQuery);
    const bodyPhrase = doc.normBody.includes(normQuery);
    const titleCount = countOccurrences(doc.normTitle, tokens);
    const bodyCount = countOccurrences(doc.normBody, tokens);
    const metaCount = countOccurrences(doc.normMeta, tokens);
    const matchCount = Math.max(1, titleCount + bodyCount + metaCount);

    let score = 0;
    if (titlePhrase) score += 100;
    if (bodyPhrase) score += 45;
    score += titleCount * 18 + Math.min(bodyCount, 8) * 6 + metaCount * 4;
    if (doc.category === 'news') score += 2;

    totalOccurrences += matchCount;

    scored.push({
      ...doc,
      matchCount,
      score,
      snippet: buildContextSnippet(doc.body, rawQuery),
    });
  });

  scored.sort((a, b) => b.score - a.score);

  return {
    results: scored,
    totalOccurrences,
  };
};
