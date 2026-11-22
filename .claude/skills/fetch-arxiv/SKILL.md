---
name: fetch-arxiv
description: "Fetch arXiv papers as Markdown (ar5iv HTML, or the PDF via poppler when HTML is missing or truncated), download their figures and PDF, and archive them under raw/papers/<unit>/ (gitignored, local only). TRIGGER when: the user gives an arXiv URL or ID to read, fetch, or study — e.g. \"read this paper\", \"fetch this\", \"看這篇論文\", \"把投影片用到的論文抓下來\" — or a URL matching arxiv.org/abs/ or arxiv.org/pdf/ appears. Invoke BEFORE a plain WebFetch. SKIP if the user explicitly asks to just read without saving."
---

# fetch-arxiv

把 arXiv 論文抓成 Markdown（附圖和原始 PDF），依單元存到 `raw/papers/<單元>/`。`raw/` 在 `.gitignore` 裡，只留在自己電腦上，不會進 git，也不會發布到網站（見 AGENTS.md「使用 raw/ 裡的課程資料」）。

## Arguments

`$ARGUMENTS`：一個或多個 arXiv URL 或 ID，例如 `https://arxiv.org/abs/2302.04761`、`2302.04761`。

## 資料夾結構

```
raw/papers/
└── <單元>/                    # 和 notes/ 的單元資料夾同名，例如 02-tools-and-harness
    └── {year}_{slug}/
        ├── paper.md          # 一定有
        ├── paper.pdf         # 一定有（下載失敗時會在輸出警告）
        ├── paper.html        # 只有走 HTML 來源時才有
        ├── images/
        └── figures.json
```

## 來源與轉換方式

腳本依序嘗試：

1. **HTML**：先試 ar5iv，再試 arxiv.org/html。轉出的 Markdown 段落、標題、圖說都比較乾淨。
2. **PDF**：用 poppler 把 `arxiv.org/pdf/<id>` 轉成文字。遇到下面三種情況會改走這條：
   - 兩個 HTML 來源都沒有這篇
   - HTML 看起來被截斷了：沒有參考文獻區塊（`ltx_bibliography`）。ar5iv 有時候轉到一半就停，例如 ToolkenGPT（2305.11554）
   - 加了 `--pdf`

PDF 轉出來的 `paper.md` 有幾個限制，引用前要對照 `paper.pdf`：

- 每一頁是一個 `## Page N` 段落，沒有原本的章節標題層級
- 數學式和表格只剩純文字，常常排版錯亂
- `images/` 只有 PDF 裡內嵌的點陣圖；向量圖抽不出來。`figures.json` 會列出每張圖的圖說和頁碼，要看圖就用 Read 工具讀 `paper.pdf` 的那一頁

單元名稱見 README 的「建議的單元資料夾名稱」（`01-agent-foundations` 到 `12-capstone`）。

## 環境

| 來源 | 需要 | 檢查 |
|---|---|---|
| HTML | `beautifulsoup4`、`markdownify` | `python3 -c "import bs4, markdownify"` |
| PDF | poppler（`pdftotext`、`pdfimages`） | `which pdftotext pdfimages` |

缺什麼就請使用者自行安裝（`pip install beautifulsoup4 markdownify`、`brew install poppler`），或改用已經裝好的環境的 Python。只走 PDF（`--pdf`）時不需要 bs4 和 markdownify。poppler 也讓 Read 工具能直接讀 PDF 的頁面（包含圖片），讀投影片時一樣用得到。

## Steps

1. **決定單元**：從對話判斷論文屬於哪個單元，例如使用者正在寫的筆記路徑（`notes/02-tools-and-harness/...`）或論文出自哪份投影片（`raw/02-tools-and-harness/...`）。判斷不出來就問使用者，不要猜。同一篇論文用在多個單元時，存在第一次用到的單元就好。

2. **整理 ID**：從 `$ARGUMENTS` 取出所有 arXiv ID。若使用者給的是投影片或講義（例如 `raw/` 裡的 PDF），先從文字和超連結找出引用的論文，查不到 arXiv ID 的（例如只在會議論文集、OpenReview 上的）列出來告訴使用者，不要猜 ID。用 `https://export.arxiv.org/api/query?id_list=<id>` 核對標題，確認 ID 對應到正確的論文。

3. **預覽**：在 repo 根目錄執行

   ```bash
   python3 .claude/skills/fetch-arxiv/scripts/fetch_arxiv.py --chapter <單元> --dry-run <id> [<id> ...]
   ```

   會印出每篇的標題、目標資料夾 `raw/papers/<單元>/{year}_{slug}/`，以及會走 `[html]` 還是 `[pdf]`。`--chapter` 是必填，格式不對（不是 `NN-名稱`）會直接報錯。

4. **確認**：使用者只是丟一個連結時，先問要不要存：

   > Found: **{title}**
   > arXiv ID: `{paper_id}` ({year})
   > Save to `raw/papers/<單元>/`? [y/n]

   回答 n 就停在這裡，可以直接用抓到的內容回答問題。使用者已經明確要求下載（例如「把這些論文抓下來」）就略過這步。

5. **下載**：

   ```bash
   python3 .claude/skills/fetch-arxiv/scripts/fetch_arxiv.py --chapter <單元> <id> [<id> ...]
   ```

   每篇會產生：
   - `paper.md`：整篇論文的 Markdown，開頭附 arXiv 連結；從 PDF 轉的會標 `Converted from: PDF`
   - `paper.pdf`：原始 PDF
   - `paper.html`：原始 HTML，只有走 HTML 來源時才有，保留下來方便重新產生
   - `images/`：論文的圖
   - `figures.json`：圖的索引和說明文字

   已經下載過、但內容不完整的論文，加 `--pdf` 重跑同一個 ID 就會覆蓋成 PDF 版本。

6. **回報**：列出存好的資料夾、用的是 HTML 還是 PDF、圖片數量，以及失敗或沒有 arXiv 版本的論文。

## 注意

- 找論文時先看對應單元的資料夾，找不到再整個 `raw/papers/` 搜一遍。
- 不要把 `raw/papers/` 的檔案複製到會被 git 追蹤的地方，也不要 `git add -f`。
- 筆記引用論文時連到 `https://arxiv.org/abs/<id>`，不要連到 `raw/` 裡的檔案。
