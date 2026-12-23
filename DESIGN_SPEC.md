# Design Spec — jaeggerjose.com
> jaeggerjose · Personal Card
> 最後更新：2026-12-23

---

## 1. 主題概念

**雪国 × 彩色圓角磚** — 名字做成相連的膠囊放在最上面，底下是互相貼齊的大圓角色塊：版畫（地點、職稱）→ 代表作 Tokyo Subway Challenge → 旅行紀錄 → 聯絡方式。內容和之前的單頁名片相同，只多一條旅行地點跑馬燈（連到 `/journal/`）。手機為一欄，860px 以上為兩欄磚。

`/journal/` 放 2026 旅行地圖和六張旅程明信片（IG 4:5 圖片，WebP 900px）。明信片的字在圖裡，所以每張圖的 `alt` 寫出內容；旅程文字只有中文，頁面標籤三語。

舊網址 `/works*`、`/garden*` 以 308 轉回首頁，`/journal`、`/journal.html` 轉到 `/journal/`。

### 參考來源（2026-12-23 實際開站觀察）

| 網站 | 觀察到的手法 | 本站的用法 |
|---|---|---|
| [POPEYE Web](https://popeyemagazine.jp) | 超大 logo 壓在主圖上；文字和線條只用一種桃紅；粉彩漸層底；頂端跑馬燈；索引標籤式文字框；圓形人像 | 單一墨水色 `--ink`、漸層底、跑馬燈、`.tab-card`、圓形旅行照 |
| [HOME/WORK VILLAGE](https://homeworkvillage.com) | 相連膠囊 logo；大圓角色塊互相貼齊不留縫；橘／藍／黑／米色輪替；細線膠囊按鈕 | `.wordmark`、`.tile`、`.chip` |

顏色不沿用兩站，改用和田三造《配色事典》第 321 組（資料來自 dashboard repo 的 `modules/color/data/sanzo.json`）。篩選條件：3 色以上、最深色對其他每色的對比至少 4.5、整體與雪國版畫的 Lab 色差小。備選：166、229、202。

---

## 2. Design Tokens（`css/style.css`）

| Token | 淺色 | 深色 | 用途 |
|---|---|---|---|
| `--tile-1` | `#b59392` 淡茶鼠 | 同左 | 名字、作品磚 |
| `--tile-2` | `#97acc8` 勿忘草色 | 同左 | 名字、紀錄磚 |
| `--accent` | `#f5ecc2` 硫黃色 | 同左 | 名字中間的圓、終點站、箭頭 |
| `--on-tile` | `#253122` 鐵色 | 同左 | 色塊上的文字與箭頭底 |
| `--ink` | `#253122` | `#f5ecc2` | 色塊以外的所有文字與線條 |
| `--panel` | `#f8f5e9` | `#253122` | 底色、標籤框、聯絡磚 |
| `--glow-a/b/c` | 四色的淡色 | 四色的深色 | 背景漸層 |

規則：色塊上只用 `--on-tile`，色塊外只用 `--ink`，不加第三種文字色。

---

## 3. 字型

只有一個 `--font`：英數 Host Grotesk，漢字與假名 Zen Kaku Gothic New，缺的繁中字落到 PingFang TC／微軟正黑體。字重只用 400 和 500。

---

## 4. 版面

- `--max-w: 1160px`，圓角 `--radius: clamp(2rem, 9vw, 4rem)`。磚之間沒有 gap，靠圓角分開。
- 首頁名字字級用 `cqw`，永遠填滿欄寬。
- 斷點：640px 旅程改兩欄；860px 首頁改兩欄磚、旅程改三欄。
- 首頁圓形照片 `assets/journal/dot-*.webp` 是從明信片裁出來的 236px 小圖。

---

## 5. 動畫（純 CSS，無 JS 函式庫）

| 動畫 | 做法 |
|---|---|
| 進場 | `.rise` 依 `style="--i:N"` 每 80ms 依序浮現 |
| 跑馬燈 | 六份相同文字，位移一份的寬度後循環；hover 或 focus 時暫停。改份數要同步改 `@keyframes ticker` 的除數 |
| 飄雪 | `.snow` 兩層 radial-gradient 雪點，以 `translateY(330px)` 無縫循環（330 = 110/165 的公倍數） |
| Hover | 磚的圓形箭頭放大、明信片上移、膠囊反色 |

`prefers-reduced-motion: reduce` 時關閉所有 animation 與 transition。內容不依賴 JS 才顯示。

---

## 6. 多語言（繁中／日／英）

- `index.html` 內是英文，沒有 JS 也可讀；需要翻譯的元素標 `data-i18n="key"`（`aria-label` 用 `data-i18n-label`）。
- 文字表在 `js/i18n.js` 的 `STRINGS`，三種語言必須有相同的 key，`tests/i18n.test.mjs` 會檢查。
- 初始語言：選過的（localStorage `lang`）優先；否則依 `navigator.languages` 順序找第一個支援的語言，只看主標籤，所有中文（含簡體）都給繁中；都不符合用英文。
- 切換時同步更新 `<html lang>`，讓字型 fallback、斷行與螢幕閱讀器發音正確。日文使用 `word-break: auto-phrase`。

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
| css/style.css | v27 |
| js/main.js | v20 |
| js/i18n.js | v7（在 `js/main.js` 的 import 裡） |

---

## 9. 本機驗證

```sh
node --test tests/*.test.mjs   # server headers、轉址、404 快取、翻譯 key
node --check js/main.js
node scripts/serve.mjs 4175    # 手動檢視 http://127.0.0.1:4175/
```

視覺檢查：390px（手機）與 1440px（桌面），淺色／深色各一次，確認沒有橫向捲動。
