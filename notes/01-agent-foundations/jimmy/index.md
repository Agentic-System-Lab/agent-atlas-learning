# Agent 基礎與 LLM 系統觀

- 單元：01 Agent 基礎與 LLM 系統觀
- 參考來源：六份課程投影片（CMU 11-768 L1、Stanford CS329Z L1–L2、CS224V L1、Harvard CS2680 L1 與 L9）與 Agent Atlas 單元 01；每一頁的出處都標在投影片頁尾，完整清單在[投影片大綱與參考資料](slides-outline.md#參考資料)
- AI 使用說明：用 Claude Code 讀原始投影片後規劃大綱，產生投影片與講者備註，再由獨立的 review agent 對照原文核對數字與引用。AI 綜合整理、不是課程原文的部分，頁尾都標了「AI 協助」；每頁下方「之後深入」的單元對應也是 AI 協助整理的；第 22 頁小練習的互動頁面也是用 Claude Code 寫的

## 重點整理

- [導讀投影片](slides.html)：90 分鐘分享用的 51 頁投影片，分成為什麼是現在、Agent 是什麼、固定流程還是自主迴圈、打開 LLM、Agent 是系統、Agent Loop 可視化、難題與討論七段，有現場投票、10 分鐘小練習和 15 分鐘的專案 demo。25 頁在頁尾上方標了這個主題之後會在哪個單元深入，最後四頁是參考資料。
- [畫出你的小型助理](draw-your-assistant.html)：第 22 頁小練習的互動版。寫下助理的輸入、工具、環境、停止條件與回饋，旁邊會即時畫成 agent loop 示意圖，圖上每個區塊對應一個欄位；寫完可以下載圖片、複製成 Markdown，或複製連結分享。也可以從第 23 頁的題目挑一個，或先看研究助理的範例。
- [投影片大綱與參考資料](slides-outline.md)：每一段的時間分配、重點與來源，以及投影片引用的完整參考資料。原始碼與講者備註在 [slides-src](slides-src/README.md)。

## 我的理解與疑問

聚會要討論的問題在[投影片](slides.html)第 47 頁。

## 延伸閱讀

- [Agent Loop 可視化](https://github.com/Agentic-System-Lab/agent-loop-visualizer)：在本機跑 Gemma 4 E2B 或 Qwen3.5 0.8B，一步一步看到投影片第 14 頁的迴圈，包括每個 token 的機率、工具呼叫、工具結果與停止原因。投影片第 36–41 頁是分享時的 demo：專案介紹、一輪的完整流程（從 Hugging Face 載入模型到 harness 的迴圈，按 → 一拍一拍走）、畫面和投影片的對應、四個實驗，以及會後怎麼自己跑。
