# 單元 01 導讀投影片原始碼

這是用 [open-slide](https://github.com/open-slide/open-slide) 寫的投影片原始碼。只想看投影片的話，直接打開上一層的 [slides.html](../slides.html) 就好。

## 檔案

- `slides/unit-01-agent-foundations/index.tsx`：51 頁投影片，每一頁的講者備註和時間點寫在檔案最後的 `notes`。第 38 頁每按一次 → 走一拍：`turnBeats` 列出每一拍亮哪一格、哪段箭頭、哪些檔案，第 k 拍的字幕包在第 k 個 `<Step>` 裡，`turnCss` 用 open-slide 標在 step 上的 `data-osd-step` 判斷走到哪一拍，只用 CSS；縮圖、總覽和編輯模式裡只顯示靜態的圖
- `slides/unit-01-agent-foundations/assets/`：投影片用到的兩張圖片
  - `aima-cover.jpg`：第 11 頁 AIMA 第四版的封面，取自 [AIMA 官網](https://aima.cs.berkeley.edu/)的 `cover.jpg`，縮小到 315×400
  - `agent-loop-visualizer.png`：第 37 頁 Agent Loop 可視化的截圖，取自[專案](https://github.com/Agentic-System-Lab/agent-loop-visualizer)的 `docs/screenshot-zh.png`
- `finalize-export.mjs`：把 open-slide 匯出的 HTML 整理成單一檔案，見下面「重新產生 slides.html」
- `package.json`、`package-lock.json`、`tsconfig.json`、`open-slide.config.ts`：open-slide 工作區設定

## 在本機修改與預覽

需要 Node.js 20.19 以上。

```bash
cd notes/01-agent-foundations/jimmy/slides-src
npm ci             # 第一次才需要
npm run dev
```

打開終端機顯示的網址，點進「Agent 基礎與 LLM 系統觀」。存檔後畫面會自動更新。按 `F` 全螢幕播放；presenter mode 會顯示講者備註、下一頁預覽和計時器。第 15、21、29、38 頁是一步一步揭露的，只有從前一頁按 → 進來才會從第一步開始；停在這幾頁直接按 `F`，或從別頁跳過來，會一次全部顯示。所以要從第 38 頁開始講的話，先停在第 37 頁按 `F`，再按 →。

## 重新產生 slides.html

1. `npm run dev`，打開這份投影片。
2. 右上角的 Download 選單 → Export as HTML。投影片用了兩張圖片，open-slide 介面的樣式也會帶進 Geist 字型，所以下載下來的是 zip。
3. 解壓縮後執行：

   ```bash
   npm run finalize -- <解壓縮出的 unit-01-agent-foundations.html> ../slides.html
   ```

`finalize-export.mjs` 會拿掉投影片沒用到的 Geist `@font-face`，把圖片從解壓縮出的 `assets/` 內嵌成 data URI，並把頁面語言設成 `zh-Hant-TW`，產生一個可以離線打開的 HTML 檔。

open-slide 匯出的播放器只認鍵盤，所以 `finalize-export.mjs` 也會加一小段觸控換頁的程式：點右半邊或往左滑等於按 →，點左半邊或往右滑等於按 ←，逐步顯示的頁面一樣一次走一步。點連結會照常打開；畫面放大時不換頁，方便拖動。這段程式只聽觸控事件，電腦上的鍵盤操作不受影響，滑鼠點擊也一樣不會換頁。對已經處理過的檔案再跑一次，會換掉舊的那段，不會重複加。

同一段也會加上 `-webkit-text-size-adjust: 100%`。匯出的樣式表只留下沒有前綴的 `text-size-adjust`，iPhone 的瀏覽器不認，橫放時會自動把段落文字放大約兩成，第 29 頁推導面板這種固定高度的框就會被撐破。加上這行之後，字級會維持投影片裡設定的大小。

另外會再加一段讓每一頁都有自己的網址：`slides.html#29` 會打開第 29 頁、還沒開始逐步顯示的狀態，跟從第 28 頁按 → 進來一樣；換頁時用 `history.replaceState` 把網址列換成目前的頁碼，所以網址列隨時是這一頁的連結，上一頁按鈕也不會塞滿每一頁的紀錄。直接改網址列的 `#頁碼` 也會跳過去。匯出的播放器不公開目前在第幾頁，所以這段程式跟觸控換頁一樣，靠送出播放器本來就認得的按鍵來換頁：先按 Home 回到第 1 頁，再一直按 → 直到抵達那一頁。對已經處理過的檔案再跑一次，也只會換掉舊的那段。

## 用 coding agent 修改

open-slide 附帶給 coding agent 用的 skills（`create-slide`、`slide-authoring` 等），記錄了畫布尺寸、版面與講者備註的寫法。這些檔案沒有放進 git，需要時在這個資料夾執行 `npm run sync:skills`，會產生 `.agents/` 和 `.claude/`（已列在 `.gitignore`）。
