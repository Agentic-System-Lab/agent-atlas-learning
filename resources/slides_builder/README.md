# 將投影片 PDF 轉成可瀏覽的 HTML

用瀏覽器開啟產生的 `index.html`，就能依原本的版面逐頁閱讀講義。如果有帶時間戳的逐字稿，工具會把講解排在對應的投影片旁邊。加上 YouTube 錄影網址後，點選時間戳就能回看該段講解。

## 從一份 PDF 開始

需要 Python 3.9 以上，以及 Poppler 提供的 `pdfinfo`、`pdftotext`、`pdftoppm` 三個指令。以下指令都從 repo 根目錄執行，假設你的講義放在 `raw/my-talk/slides.pdf`。把路徑換成自己的檔案即可。

```bash
python3 resources/slides_builder/build_slides.py \
  --pdf raw/my-talk/slides.pdf \
  --transcript "" --hints "" --title "" \
  --out raw/my-talk/site
```

完成後，用瀏覽器開啟 `raw/my-talk/site/index.html`。指令中明確傳入空字串，以覆寫腳本內建的課程預設值。`--transcript ""` 建立純投影片，`--hints ""` 略過人工提示，`--title ""` 使用 PDF 第一頁的文字作為標題。第一頁取不到文字時會使用 PDF 檔名，也可以用 `--title "講座名稱"` 自訂標題。

## 加入逐字稿與錄影

如果錄影在 YouTube 上，可以貼上影片網址取得逐字稿，複製時請保留每段的時間戳。[YouTube to Transcript](https://youtubetotranscript.com/)

將逐字稿存成 UTF-8 純文字檔，例如 `raw/my-talk/transcript.txt`。每行以 `[HH:MM:SS]` 或 `[MM:SS]` 開頭，時間依序排列。同一段文字可以換行，工具會把續行併入前一個時間戳。

```text
[00:00] Today we'll look at how a search engine builds an index.
[01:12] This diagram shows how the index maps words to documents.
```

有 YouTube 錄影時，將影片網址存成逐字稿旁的 `youtube.txt`。工具會自動讀取，也可以用 `--youtube 路徑` 指定另一個文字檔，或用 `--youtube ""` 略過影片連結。

```bash
python3 resources/slides_builder/build_slides.py \
  --pdf raw/my-talk/slides.pdf \
  --transcript raw/my-talk/transcript.txt \
  --hints "" --title "" \
  --out raw/my-talk/site
```

重新開啟同一份 `index.html` 即可看到逐字稿。使用同一個輸出目錄重建時，只要 PDF 相同且圖片齊全，工具就會沿用已產生的圖片。

## 檢查逐字稿對齊結果

工具會比對投影片和逐字稿中的英文關鍵字，再依 PDF 頁序分配講解段落。純中文內容缺少可比對的英文詞，講者往回翻頁、連續幾頁內容相似或字幕拼錯術語時，也容易配錯頁。

在網頁的下拉選單選擇「只看有待確認處的頁面」，可以優先檢查標為「需確認」或「未配對」的頁面，以及黃底標出的逐字稿。黃底表示這一行可能屬於相鄰頁面。「未配對」表示工具沒有分配逐字稿到該頁，對齊報告裡的標記為「未講到」。

若投影片以圖表為主，可在 JSON 檔的 `slides` 下依 PDF 頁碼補上圖中的英文關鍵字。若已從錄影確認切換到某頁的時間，也可以用 `start` 指定該頁起點。將檔案存成 `raw/my-talk/hints.json`，再把指令裡的 `--hints ""` 改為 `--hints raw/my-talk/hints.json`。

```json
{
  "slides": {
    "2": { "keywords": "inverted index documents", "start": "00:01:12" }
  }
}
```

## 輸出檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 用方向鍵或縮圖換頁，也可用「全部展開」連續閱讀。 |
| `img/` | 各頁的投影片圖片與縮圖。移動 HTML 時，請將這個資料夾一起帶走。 |
| `alignment_report.md` | 逐頁查看配對狀態、時間範圍與判定依據。 |
| `alignment.json` | 供程式讀取的逐頁結果，包含命中關鍵字與歸屬不確定的時間戳。 |

每次建置一講，工具都會將講義寫到 `--out` 指定目錄的 `index.html`。預設會將閱讀器內嵌在 HTML。加上 `--external-reader` 時，工具會在同一層產生 `reader.css` 和 `reader.js`，並讓講義載入這兩個檔案。

整理多講課程時，請將每講先輸出到各自的工作目錄，例如 `--out raw/my-course/01/site`。CMU 與 Stanford 的課程根目錄已有課程首頁和各講圖片，若直接指定為 `--out`，建置會覆寫首頁，也可能重建整個 `img/`。整合第 1 講時，將單講 HTML 命名為 `01.html`，圖片放入 `img/01/`，並將 HTML 資料中每頁的 `img` 和 `thumb` 路徑改為指向該資料夾，再從課程首頁連到 `01.html`。各講共用課程根目錄的閱讀器。

CMU 11-768 與 Stanford CS 329Z 都採用獨立閱讀器。修改閱讀器時，請編輯 `resources/slides_builder/` 下的原始檔，再從 repo 根目錄同步到兩門課。

```bash
for course in resources/cmu_11_768 resources/stanford_cs329z; do
  cp resources/slides_builder/reader.css resources/slides_builder/reader.js "$course/"
done
```

## 成品範例

Stanford CS 329Z 的第一講示範了投影片、逐頁講解和錄影時間戳的搭配方式。[瀏覽第一講](../stanford_cs329z/01.html)
