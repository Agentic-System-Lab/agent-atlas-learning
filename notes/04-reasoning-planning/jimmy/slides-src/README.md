# 單元 04 導讀投影片原始碼

這是用 [open-slide](https://github.com/open-slide/open-slide) 寫的投影片原始碼。只想看投影片的話，直接打開上一層的 [slides.html](../slides.html) 就好。

## 投影片與講者備註

- `slides/unit-04-reasoning-planning/index.tsx` 包含 61 頁。第 1–58 頁為 90 分鐘導讀，第 59–61 頁為會後參考資料。[共筆首頁](../index.md) 整理重點，[逐頁大綱](../slides-outline.md) 列出每頁的原圖、時間和出處，[口語導讀講稿](../slides-script.md) 供現場使用。
- `minutes` 共 58 項，加總 90 分鐘。程式依序累加每頁分鐘數，從 21:00 起算，在 `talk` 前加上建議時間點、實際時刻、本頁時長和換頁期限。`refNotes` 的 3 頁標為 22:30 後查閱，不計時。兩組合成 open-slide 的 `notes`，講者模式可讀取。
- 畫面沿用單元 01 的米色背景。文字框高度依內容決定，圖表由 SVG 或 CSS 繪製。原頁從共用教材讀取，無須另存到原始碼目錄。
- `finalize-export.mjs` 負責單檔處理與燈箱。`package.json`、`package-lock.json`、`tsconfig.json`、`open-slide.config.ts` 是工作區設定。

| 頁碼 | 時段 | 分鐘 | 段落 |
|---|---|---:|---|
| 1–6 | 21:00–21:08 | 8 | 開場與回顧，含 6.5 分鐘回顧單元 01–03 |
| 7–12 | 21:08–21:17 | 9 | 為什麼要規劃，第 11 頁投票 |
| 13–19 | 21:17–21:28 | 11 | 先拆再做與計畫表示 |
| 20–27 | 21:28–21:40 | 12 | Workflow 五模式 |
| 28–35 | 21:40–21:52 | 12 | 推理與行動的四種控制流 |
| 36–45 | 21:52–22:06 | 14 | 計畫遇上環境，第 43 頁投票 |
| 46–52 | 22:06–22:15 | 9 | 長程、控制與預算 |
| 53–58 | 22:15–22:30 | 15 | Harness 厚薄、整合與收尾，含第 57 頁討論 8 分鐘 |

七個控時略過點合計可省 4.5 分鐘。第 16、27、29、37、54 頁各省 0.5 分鐘，第 47、51 頁各省 1 分鐘。第 57 頁討論原定 8 分鐘，至少保留 6 分鐘。

## 頁尾出處與 AI 協助

Claude Code 依大綱製作投影片、講者備註和原頁對照。Codex 依審查報告修正圖表、校正引註、同步文件、重新匯出與比對圖片。出處欄列出課程講次及頁碼、論文，或說明導讀者整理的內容。[AI 協助清單](../slides-outline.md#ai-協助清單) 與投影片對應如下。

- 34 頁出處欄有「AI 協助」。第 1、8 頁為供應商相依圖與核准點，第 2–7、9 頁為開場、回顧與案例重繪整理，第 11–12、43–44 頁為投票與建議答案，第 19、35、55–56 頁為對照表與設計清單。
- 第 26、29、31–33、38、40、47、50–52 頁為圖表重繪或論文補註。第 40、47 頁只畫趨勢。第 37、45、48、61 頁說明交接範本、CRITIC 數字補註、Self-Debugging 補充與人工核准清單，第 57–58 頁為討論題與單元對應。
- 「之後深入（AI 協助對應）」共 9 頁。第 37、47、50、51、54 頁指向單元 05，第 13、29、36、40、47 頁指向單元 07。第 47 頁兩者都有。第 58 頁另彙整單元 05、07、10。
- 「相關單元（回顧，AI 協助對應）」共 8 頁。第 3、20 頁回顧單元 01，第 4、28、45 頁回顧單元 02，第 5、25、39 頁回顧單元 03。合併出處欄與跨單元提示，去重後共 41 頁有 AI 標註。

## 對照課程原頁

在 [第 55 頁](../slides.html#55) 點右下角縮圖或按 `O`，即可對照 CMU 與 Stanford 的原頁。觸控螢幕另有「原頁」按鈕。用 ←、→、下方的切換鈕或左右滑動逐張查看。按 `Esc`、再按 `O`、點右上角的關閉鈕或點背景都能回到導讀頁。燈箱開啟時，換頁鍵與觸控操作只作用於燈箱。修改網址的 `#頁碼` 會先關閉燈箱。

- `ORIG` 保存原頁編號和英文標題。`L05-16` 對應 `resources/cmu_11_768/img/05/slide-16.jpg`，`L06-09` 對應 `resources/stanford_cs329z/img/06/slide-09.jpg`。
- 第 55 頁的 `Frame` 設定 `orig={['L05-16', 'L06-09']}`，第一張是主縮圖。第 11、35、43、55 頁以原頁對照 AI 協助整理的投票與表格。第 2–6、57、59–61 頁省略 `orig`。
- `Footer` 透過 `OriginalChip` 把原頁編號和標題寫進按鈕的 `data-orig`。第 11、21、35、43、55 頁加上 `origCompact`，將窄版按鈕收進右側留白。

## 在本機修改與預覽

使用 Node.js 20.19 以上的 20.x 版本，或 Node.js 22.12 以上版本。本次以 Node.js 22.22.2 建置。

```bash
cd notes/04-reasoning-planning/jimmy/slides-src
npm ci             # 第一次才需要
npm run dev
```

打開終端機顯示的網址，點進「推理、規劃與推論時計算」。存檔後畫面會自動更新。按 `F` 全螢幕播放；presenter mode 會顯示講者備註、下一頁預覽和計時器。這份投影片沒有逐步顯示的頁面，每按一次 → 就換一頁。

開發預覽只顯示原頁來源與張數標籤。圖片與燈箱由匯出腳本加入，導讀時請開啟 [slides.html](../slides.html)。

## 重新產生 slides.html

1. 執行 `npm run build` 建置正式版，再用 `npm run preview` 打開這份投影片。
2. 右上角的 Download 選單 → Export as HTML。open-slide 介面的樣式會帶進 Geist 字型，所以下載下來的是 zip（裡面的 `assets/` 只有字型檔）。
3. 在工作區執行下列指令。將第一行的路徑換成實際下載的檔案位置。

   ```bash
   archive="$HOME/Downloads/unit-04-reasoning-planning.zip"
   out="$(mktemp -d)"
   unzip "$archive" -d "$out"
   npm run finalize -- "$out/unit-04-reasoning-planning.html" ../slides.html
   ```

`finalize-export.mjs` 延續單元 01 的處理方式，並加入課程原頁。

- 拿掉投影片沒用到的 Geist `@font-face`；如果之後加了圖片，會從解壓縮出的 `assets/` 內嵌成 data URI。
- 把頁面語言設成 `zh-Hant-TW`。
- 加上 `-webkit-text-size-adjust: 100%`，避免 iPhone 橫放時自動把文字放大、撐出框外。
- 加上觸控換頁：點右半邊或往左滑是下一頁，點左半邊或往右滑是上一頁；點連結照常打開，畫面放大時不換頁。
- 讓每一頁都有自己的網址：`slides.html#31` 會直接打開第 31 頁；換頁時用 `history.replaceState` 把網址列換成目前頁碼，上一頁按鈕不會塞滿每一頁的紀錄。
- 讀取 52 個縮圖按鈕的 105 筆對照。L05 共 48 筆、43 張，L06 共 57 筆、55 張。去重後由 `sharp` 將 98 張原圖轉為 1280 × 720 的漸進式 JPEG（品質 62、4:2:0），每張只內嵌一次，縮圖與燈箱共用。正式版 HTML 約 8 MB。遇到非指定講次的鍵值、缺圖或缺標題時，腳本會中止匯出。

腳本依序加入 `touch-nav`、`orig-slides`、`page-links` 三段。兩個註解 `<!-- orig-slides:start -->` 與 `<!-- orig-slides:end -->` 之間包含樣式、燈箱、圖片資料與原生 JavaScript。重新執行 `npm run finalize -- ../slides.html ../slides.html` 會替換既有區段。重新匯出需要這份 repo 的 `resources/`，離線播放只需要 `slides.html`。

## 用 coding agent 修改

open-slide 附帶給 coding agent 用的 skills（`create-slide`、`slide-authoring` 等），記錄了畫布尺寸、版面與講者備註的寫法。這些檔案沒有放進 git，需要時在這個資料夾執行 `npm run sync:skills`，會產生 `.agents/` 和 `.claude/`（已列在 `.gitignore`）。
