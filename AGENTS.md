# AI Agent 工作說明

給在這個 repo 裡工作的 AI agent（Claude Code、Codex、Cursor 等）看的說明。給人看的介紹和貢獻方式在 [README.md](README.md)，這份只補充 agent 需要知道的事；兩份有衝突時以 README 為準。

## 這個 repo 是什麼

Agent Atlas 技術與實戰交流的共筆。大家依照 12 個單元的學習路線寫筆記、記錄聚會、分享專題。內容用繁體中文寫，Markdown 和 HTML 檔案合併進 `main` 之後會自動發布到 GitHub Pages。

## 目錄

- `notes/<單元>/<名字>/index.md`：個人筆記，單元資料夾名稱見 README 的「建議的單元資料夾名稱」
- `discussions/<YYYY-MM-DD>/index.md`：聚會紀錄
- `projects/<名字>/index.md`：實作與整合專題
- `resources/` 放共用工具與課程範例。整理投影片時可參考 `slides_builder/` 的通用流程，`stanford_cs329z/` 是其中一個課程的 HTML 成品範例。[投影片建置指南](resources/slides_builder/README.md)
- `raw/`：每個人放在自己電腦上的課程原始資料，列在 `.gitignore` 裡，不會進 git，也不會發布到網站
- `.github/pages/`：GitHub Pages 的建置與本機預覽程式
- `CONTRIBUTORS.md`：貢獻者名單，照 GitHub username 的字母順序排

新增筆記、聚會紀錄或專題時，把同一層的 `template.md` 複製成 `index.md`，保留模板裡的欄位和標題。資料夾裡其他檔案的命名由作者決定，但要從 `index.md` 連過去。

## 使用 raw/ 裡的課程資料

- 幫忙整理筆記或回答課程問題前，先看 `raw/` 有沒有相關的原始資料（投影片、講義、逐字稿、論文），以原文為準，不要只靠模型自己的知識。建議的放法是照單元分資料夾，名稱和 `notes/` 一樣，但每個人可能不同，找不到就整個 `raw/` 搜一遍。
- `raw/` 只存在使用者自己的電腦上。筆記的「參考來源」和引用要附原始教材的公開連結，不要連到 `raw/` 裡的檔案，其他人和網站都看不到。
- 不要把 `raw/` 的檔案搬到或複製到會被 git 追蹤的地方，也不要用 `git add -f` 把它們加進 git。
- 不要把原文大段貼進筆記。用自己的話整理，需要時短短引用並附出處。
- `raw/` 裡沒有相關資料時，直接告訴使用者，請對方補上資料或給原始教材的連結。

## 幫忙寫筆記時

README 的「使用 AI」一節就是這個 repo 的 AI 使用規則，以下幾點特別注意：

- **「我的理解與疑問」留給作者自己寫**：這是筆記最有價值的部分，不要代寫。可以幫忙挑錯、追問，或出題考使用者。
- **填寫「AI 使用說明」**：寫下用了什麼工具、做了哪些事。大段由 AI 產生的內容（摘要、程式碼、圖表）要在旁邊註明，例如「（AI 協助整理，已對照原文）」。
- **只放查證過的引用和連結**：不要編造論文、引用或 API。模型、框架和 benchmark 的數字以官方頁面為準，沒辦法查證的就標出來請使用者確認。
- **不要公開作業解答**：各課程的作業可能還在進行中。分享思路和實作心得可以，完整解答不行。
- **不要改別人的筆記或專題**：只改使用者自己名字底下的資料夾。要改別人的內容，先確認使用者已經跟作者說好。
- **延伸閱讀**：每一項寫一兩句說明，講這份資源在講什麼、為什麼值得看。

## 寫作慣例

- 用繁體中文和台灣用語，例如「影片」「軟體」「品質」，不要寫成「視頻」「軟件」「質量」。agent、prompt、benchmark 這類技術名詞可以直接用英文。
- 中文和英文、數字之間加一個半形空格；中文句子用全形標點。
- Markdown 檔案之間用相對路徑連到 `.md` 檔，例如 `[單元 02 筆記](../../02-tools-and-harness/jimmy/index.md)`。建置網站時會自動改成對應的 `.html`。

## 網站

`.github/pages/build.mjs` 會把 git 追蹤中、以及新增但沒被 ignore 的 Markdown 檔轉成 HTML，其他檔案（HTML、圖片、程式碼）原樣複製；名稱以 `.` 開頭的檔案和資料夾不會發布。改了網站相關的東西，可以在本機預覽確認：

```bash
cd .github/pages
npm ci             # 第一次才需要
npm run preview    # http://localhost:4000/
```

## Git

- commit message 用英文、祈使句，說清楚改了什麼，例如 `Add notes for unit 02 tools and harness`。
- commit 前看過 diff。不要 commit `.env`、API 金鑰或 `raw/` 裡的檔案。
- 使用者第一次貢獻時，提醒他們把自己加進 `CONTRIBUTORS.md`。
