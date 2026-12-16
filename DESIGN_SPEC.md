# Design Spec — jaeggerjose.com
> Mike · Personal Card
> 最後更新：2026-12-16

---

## 1. 主題概念

**雪国 × 一頁名片** — 一欄直式排版，手機優先。訪客由上往下看到：雪國版畫 → 地點、名字、一句職稱 → 代表作 Tokyo Subway Challenge → 聯絡方式。頂列可切換繁中／日文／英文。電腦版沿用同一欄，只是置中，不另做雙欄。

2026-12 由三頁網站（首頁、works、garden）精簡而來：移除經歷、學歷、技能、作品地圖與 Garden。舊網址 `/works.html`、`/works`、`/garden*` 以 308 轉回首頁。

2026-12-16 加入「紀錄」：首頁多一列連到 `/journal/`，那頁放 2026 旅行地圖和六張旅程明信片（IG 4:5 圖片，WebP 900px）。明信片的字在圖裡，所以每張圖的 `alt` 寫出內容；旅程文字只有中文，頁面標籤三語。`/journal`、`/journal.html` 308 轉到 `/journal/`。

---

## 2. Design Tokens（`css/style.css`）

| Token | 淺色 | 深色 | 用途 |
|---|---|---|---|
| `--paper` | `#f5f2e9` | `#172a23` | 背景 |
| `--ink` | `#293d31` | `#eaeadd` | 主文字 |
| `--ink-dim` | `#485748` | `#d0d7c7` | 次文字（社群連結） |
| `--muted-text` | `#626b5e` | `#b4c0ad` | 說明、標籤、頁尾 |
| `--muted-border` | `rgba(41,61,49,.19)` | `rgba(213,226,199,.19)` | 分隔線、版畫外框陰影 |
| `--hover-wash` | `rgba(73,107,80,.07)` | `rgba(176,200,165,.07)` | 作品列 hover 底色 |
| `--moss` / `--moss-text` | `#496b50` / `#3f6247` | `#b0c8a5` | 狀態點、地點 |
| `--akache` | `#a44c36` | `#dfa38b` | 互動、焦點、姓名句點 |

版畫本身（SVG 與 `雪国` 題字）在兩種主題都維持固定配色。

---

## 3. 字型

| Variable | Font | 用途 |
|---|---|---|
| `--font-serif` | Shippori Mincho B1 (400/700) | 姓名、標語、作品名、Email、題字 |
| `--font-body` | Zen Kaku Gothic New (300/400)，缺字落到 Hiragino 角ゴ | 介紹、作品說明、社群連結、旅程說明 |
| `--font-meta` | 系統等寬字 | 地點、區塊標籤、深淺色按鈕、頁尾 |

像素字 Press Start 2P 已不再載入（原本只用於作品地圖）。

---

## 4. 版面

```css
--pad-x: clamp(1.25rem, 6vw, 2rem);
--max-w: 540px;   /* .top、.card、.foot 共用同一欄寬 */
```

- `body` 為 flex column，`.card` 撐滿剩餘高度，頁尾貼底。
- 版畫以 `aspect-ratio: 4/3` + `object-fit: cover` 裁成橫幅，保留山與小屋。
- 只有一個斷點：`max-width: 480px` 時縮小作品說明字級並隱藏頁尾右側標語。

---

## 5. 動畫（純 CSS，無 JS 函式庫）

| 動畫 | 做法 |
|---|---|
| 進場 | 版畫 `settle`（淡入＋轉正到 1.2°）；文字 `.rise` 依 `style="--i:N"` 每 80ms 依序浮現 |
| 飄雪 | `.snow` 兩層 radial-gradient 雪點，以 `translateY(330px)` 無縫循環（330 = 兩種 tile 110/165 的公倍數） |
| 狀態點 | `breathe` 透明度呼吸 |
| Hover | 作品列底色由左滑入、箭頭右上位移；Email 底線展開；社群連結箭頭位移 |

`prefers-reduced-motion: reduce` 時關閉所有 animation 與 transition。內容不依賴 JS 才顯示。

---

## 6. 多語言（繁中／日／英）

- `index.html` 內是英文，沒有 JS 也可讀；需要翻譯的元素標 `data-i18n="key"`（`aria-label` 用 `data-i18n-label`）。
- 文字表在 `js/i18n.js` 的 `STRINGS`，三種語言必須有相同的 key，`tests/i18n.test.mjs` 會檢查。
- 初始語言：選過的（localStorage `lang`）優先；否則依 `navigator.languages` 順序找第一個支援的語言，只看主標籤，所有中文（含簡體）都給繁中；都不符合用英文。
- 切換時同步更新 `<html lang>`，讓字型 fallback、斷行與螢幕閱讀器發音正確。日文使用 `word-break: auto-phrase`。
- 明朝體 stack 補上 `Hiragino Mincho ProN`、`Songti TC`、`Noto Serif CJK TC`，Shippori Mincho 缺的繁中字會落到系統明朝體。

---

## 7. 檔案結構

```
index.html            首頁（名片）
journal/index.html    紀錄：旅行明信片
assets/journal/       明信片 WebP（cwebp -q 80 -resize 900 0）
css/style.css         全部樣式
js/main.js            語言與深淺色切換（ES module）
js/i18n.js            三語文字表與初始語言判斷
assets/yukiguni-print.svg
scripts/serve.mjs     讀 site.config.json 套用 headers / redirects 的靜態 server
scripts/deploy-local.sh  self-hosted runner 部署到 mike
tests/serve.test.mjs  server 行為測試
tests/i18n.test.mjs   翻譯 key 一致性
site.config.json      headers、CSP、轉址規則（2026-12 前叫 vercel.json，語法沿用 Vercel）
```

---

## 8. 版本號（cache busting）

`/css/` 與 `/js/` 是一年 immutable 快取，改檔後必須 bump `index.html` 中的 `?v=`。

| 檔案 | 目前版本 |
|---|---|
| css/style.css | v24 |
| js/main.js | v19 |
| js/i18n.js | v6（在 `js/main.js` 的 import 裡） |

---

## 9. 本機驗證

```sh
node --test tests/*.test.mjs   # server headers、轉址、404 快取、翻譯 key
node --check js/main.js
node scripts/serve.mjs 4175    # 手動檢視 http://127.0.0.1:4175/
```

視覺檢查：390px（手機）與 1440px（桌面），淺色／深色各一次，確認沒有橫向捲動。
