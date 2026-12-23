/* Page text in each language. index.html carries the English text, so the page reads fine
   without JS; main.js swaps in the visitor's language. Keys match data-i18n attributes. */

export const STRINGS = {
  en: {
    ticker: 'Yuzawa & Tokyo ● Hida & Matsumoto ● Nagoya, Ise & Osaka ● Seoul ● Okinawa ● Tainan & Kaohsiung ●',
    location: 'Hsinchu, Taiwan',
    lede: 'Full-stack engineer.',
    work: 'Work',
    subwayTitle: 'Tokyo Subway Challenge',
    subwayDesc: 'Name every station from memory. 38 editions, 200k+ visits a month.',
    journal: 'Journal',
    journalTitle: 'Travel diary 2026',
    journalDesc: 'Six trips around Japan, Korea and Taiwan, one postcard each.',
    journalLede: 'Six trips in 2026, one postcard each. The postcards are written in Chinese; tap one to see it full size.',
    journalMap: 'Where I went',
    journalTrips: 'Trips',
    backHome: '← Back to the card',
    contact: 'Say hello',
    langGroup: 'Language',
    themeDark: '◐ Dark',
    themeLight: '◑ Light',
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
  },
  'zh-TW': {
    ticker: '越後湯澤・東京 ● 飛驒・上高地・松本 ● 名古屋・伊勢・大阪 ● 首爾 ● 沖繩 ● 台南・高雄 ●',
    location: '台灣・新竹',
    lede: '全端工程師。',
    work: '作品',
    subwayTitle: '東京地鐵挑戰',
    subwayDesc: '不看路線圖，你能說出幾個車站？38 個版本，每月超過 20 萬次造訪。',
    journal: '紀錄',
    journalTitle: '2026 旅行日記',
    journalDesc: '日本、韓國、台灣，六趟旅行，每趟一張明信片。',
    journalLede: '2026 年的六趟旅行，每趟一張明信片。點圖片可以看大圖。',
    journalMap: '去過的地方',
    journalTrips: '旅程',
    backHome: '← 回首頁',
    contact: '聯絡我',
    langGroup: '語言',
    themeDark: '◐ 深色',
    themeLight: '◑ 淺色',
    toDark: '切換為深色模式',
    toLight: '切換為淺色模式',
  },
  ja: {
    ticker: '越後湯沢・東京 ● 飛騨・上高地・松本 ● 名古屋・伊勢・大阪 ● ソウル ● 沖縄 ● 台南・高雄 ●',
    location: '台湾・新竹',
    lede: 'フルスタックエンジニア。',
    work: '作品',
    subwayTitle: '東京の地下鉄、何駅言える？',
    subwayDesc: '路線図を見ずに駅名を答えるゲーム。全38版、月20万アクセス超。',
    journal: '記録',
    journalTitle: '2026年 旅の記録',
    journalDesc: '日本・韓国・台湾、六つの旅をポストカード一枚ずつに。',
    journalLede: '2026年の六つの旅を、一枚ずつポストカードに。本文は中国語です。タップすると拡大します。',
    journalMap: '行った場所',
    journalTrips: '旅',
    backHome: '← トップへ戻る',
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
