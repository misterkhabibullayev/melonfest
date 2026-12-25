/**
 * Real festival media & video metadata preserved from the project
 * (YouTube video IDs, multilingual promo video tracks, and zone/about photography).
 */

export const FESTIVAL_YOUTUBE_VIDEOS = [
  {
    id: 'v1',
    youtubeId: '8q-z_VacdDM',
    year: '2024',
    channel: 'Khiva Official',
    fallbackImg: '/media/about1.jpg',
  },
  {
    id: 'v2',
    youtubeId: 'xIzxCFiHJWE',
    year: '2024',
    channel: 'Khiva Official',
    fallbackImg: '/media/about2.jpg',
  },
  {
    id: 'v3',
    youtubeId: 'oHkm79UwebU',
    year: '2023',
    channel: 'Khiva Official',
    fallbackImg: '/media/about3.jpg',
  },
];

export const PROMO_VIDEO_LANGUAGES = [
  { code: 'uz', label: 'Özbek', src: '/media/videos/uz.mp4' },
  { code: 'en', label: 'English', src: '/media/videos/en.mp4' },
  { code: 'ru', label: 'Русский', src: '/media/videos/ru.mp4' },
  { code: 'tr', label: 'Türkçe', src: '/media/videos/tr.mp4' },
  { code: 'ar', label: 'العربية', src: '/media/videos/ar.mp4' },
  { code: 'zh', label: '中文', src: '/media/videos/cn.mp4' },
  { code: 'de', label: 'Deutsch', src: '/media/videos/de.mp4' },
  { code: 'es', label: 'Español', src: '/media/videos/es.mp4' },
  { code: 'fr', label: 'Français', src: '/media/videos/fr.mp4' },
  { code: 'ja', label: '日本語', src: '/media/videos/jp.mp4' },
];

export const ABOUT_PHOTOS = [
  {
    id: 0,
    src: '/media/about1.jpg',
    badgeKey: 'about.photo_main_badge',
    captionKey: 'about.photo_main_caption',
  },
  {
    id: 1,
    src: '/media/about3.jpg',
    badgeKey: 'about.photo_melons_badge',
    captionKey: 'about.photo_melons_caption',
  },
  {
    id: 2,
    src: '/media/about2.jpg',
    badgeKey: 'about.photo_pavilions_badge',
    captionKey: 'about.photo_pavilions_caption',
  },
];

export const ZONE_MEDIA = {
  tasting: '/media/zones/tasting.webp',
  awards: '/media/zones/awards.webp',
  concerts: '/media/zones/concerts.webp',
  crafts: '/media/zones/crafts.webp',
  tourism: '/media/zones/tourism.webp',
  family: '/media/zones/family.webp',
};

export const DEVELOPER_CREDIT = {
  name: 'Limon',
  url: 'https://limon.uz',
  logoLight: '/media/logo/limon-dark-text.webp',
  logoDark: '/media/logo/limon.webp',
};
