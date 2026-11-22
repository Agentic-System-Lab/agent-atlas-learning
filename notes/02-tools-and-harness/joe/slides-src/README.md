# Tool Use Festival in 2023：投影片原始碼

這是用 [Marp](https://marp.app/) 寫的投影片原始碼。只想看投影片的話，直接打開上一層的 [slides.html](../slides.html) 就好。

## 檔案

- `tool-use-festival-2023.md`：投影片本體。全域頁尾寫在 frontmatter 的 `footer`，由 AI 協助整理的頁面用 `<!-- _footer: ... -->` 另外標了「AI 協助整理」
- `assets/`：投影片用到的截圖，取自 Stanford CS329Z Lecture 4、CMU 11-768 Lecture 2 的投影片，以及 ToolLLM 論文的圖
- `finalize.mjs`：把 Marp 匯出的 HTML 整理成單一檔案，見下面「重新產生 slides.html」

## 在本機修改與預覽

- VS Code：裝 [Marp for VS Code](https://marketplace.visualstudio.com/items?itemName=marp-team.marp-vscode) 擴充套件，打開 `tool-use-festival-2023.md` 後按右上角的預覽按鈕
- 命令列：需要 [Marp CLI](https://github.com/marp-team/marp-cli)（例如 `brew install marp-cli`）

  ```bash
  cd notes/02-tools-and-harness/joe/slides-src
  marp -s .          # 打開終端機顯示的網址，存檔後會自動更新
  ```

## 重新產生 slides.html

改完投影片後，在這個資料夾執行：

```bash
marp tool-use-festival-2023.md -o /tmp/tool-use-festival-2023.html
node finalize.mjs /tmp/tool-use-festival-2023.html ../slides.html
```

`finalize.mjs` 做三件事：

- **把圖片內嵌成 data URI**：輸出的 `slides.html` 放在上一層，`assets/` 的相對路徑會失效，所以把用到的圖片都塞進 HTML，變成一個可以離線打開的檔案。在 macOS 上會先用 `sips` 把截圖縮到 1280 px 寬（Marp 16:9 的畫布大小）並轉成品質 75 的 JPEG，檔案從約 14 MB 降到約 8 MB；其他系統則直接內嵌原始 PNG
- **修正相對連結**：投影片裡的 `../human_note.md` 這類連結是相對於這個資料夾寫的，改成相對於上一層，並把 `.md` 換成網站上的 `.html`
- **設定頁面語言**：改成 `zh-Hant-TW`，讓瀏覽器選對繁體中文字形

Marp 匯出的播放器本身就支援鍵盤和觸控換頁，網址後面加 `#頁碼`（例如 `slides.html#10`）會直接打開那一頁。

## 注意

這個資料夾裡的 `tool-use-festival-2023.md` 也會被網站當成一般 Markdown 轉成網頁，但 Marp 的語法不會變成投影片。要看投影片請打開 [slides.html](../slides.html)。
