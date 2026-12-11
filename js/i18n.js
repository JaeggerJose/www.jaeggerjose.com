/* Page text in each language. index.html carries the English text, so the page reads fine
   without JS; main.js swaps in the visitor's language. Keys match data-i18n attributes. */

export const STRINGS = {
  en: {
    location: 'Hsinchu, Taiwan',
    lede: 'Full-stack engineer.',
    work: 'Work',
    subwayTitle: 'Tokyo Subway Challenge',
    subwayDesc: 'Name every station from memory. 22 editions, 100k+ visits a month.',
    contact: 'Say hello',
    langGroup: 'Language',
    themeDark: '◐ Dark',
    themeLight: '◑ Light',
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
  },
  'zh-TW': {
    location: '台灣・新竹',
    lede: '全端工程師。',
    work: '作品',
    subwayTitle: '東京地鐵挑戰',
    subwayDesc: '不看路線圖，你能說出幾個車站？22 個版本，每月超過 10 萬次造訪。',
    contact: '聯絡我',
    langGroup: '語言',
    themeDark: '◐ 深色',
    themeLight: '◑ 淺色',
    toDark: '切換為深色模式',
    toLight: '切換為淺色模式',
  },
  ja: {
    location: '台湾・新竹',
    lede: 'フルスタックエンジニア。',
    work: '作品',
    subwayTitle: '東京の地下鉄、何駅言える？',
    subwayDesc: '路線図を見ずに駅名を答えるゲーム。全22版、月10万アクセス超。',
    contact: '連絡先',
    langGroup: '言語',
    themeDark: '◐ ダーク',
    themeLight: '◑ ライト',
    toDark: 'ダークモードに切り替え',
    toLight: 'ライトモードに切り替え',
  },
};

export const LANGS = Object.keys(STRINGS);
export const DEFAULT_LANG = 'en';

/**
 * Which language a visitor sees when the page opens.
 * @param {string | null | undefined} saved  the language they picked on an earlier visit
 * @param {readonly string[]} browserLanguages  navigator.languages, most preferred first
 * @returns {string} one of LANGS
 */
export function pickInitialLanguage(saved, browserLanguages) {
  if (LANGS.includes(saved)) return saved;
  // Walk the visitor's languages in order of preference. Only the primary subtag matters:
  // every Chinese reader, Simplified included, gets the Traditional Chinese page.
  for (const tag of browserLanguages) {
    const primary = String(tag).toLowerCase().split('-')[0];
    if (primary === 'zh') return 'zh-TW';
    if (LANGS.includes(primary)) return primary;
  }
  return DEFAULT_LANG;
}
