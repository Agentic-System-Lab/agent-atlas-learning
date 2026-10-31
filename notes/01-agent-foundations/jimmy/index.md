# Agent 基礎與 LLM 系統觀

- 單元：01 Agent 基礎與 LLM 系統觀
- 參考來源：七門課（CMU 11-768、CMU 11-664/763、Stanford CS329Z、CS224V、CS329A、CS146S、Harvard CS2680）的投影片、論文、程式碼與錄影；每個重點的出處都標在導讀頁上
- AI 使用說明：用 Claude Code 讀過原始資料後整理成初稿，再由獨立 reviewer 對照原文核對引用、頁碼與數字

## 重點整理

- [導讀整理](guide.html)：模型、流程與 Agent 的界線在哪裡。把七門課對到同一個迴圈：模型讀進脈絡、提出下一個動作，由外層程式執行，再把結果放回脈絡，直到滿足停止條件。包含動手練習與聚會討論題。
- [未納入的資料與原因](not-included.md)：Agent Atlas 列在單元 01 的資料中，沒有放進導讀頁的項目，以及每一項的理由。
- [導讀投影片](slides.html)：1 小時分享用的 43 頁投影片，分成為什麼是現在、Agent 是什麼、固定流程還是自主迴圈、打開 LLM、Agent 是系統、難題與討論六段，有現場投票和 10 分鐘小練習，最後四頁是參考資料。
- [投影片大綱與參考資料](slides-outline.md)：每一段的時間分配、重點與來源，以及投影片引用的完整參考資料。原始碼與講者備註在 [slides-src](slides-src/README.md)。

## 我的理解與疑問

聚會要討論的問題整理在[導讀頁的「聚會討論題」](guide.html#discussion)。

## 延伸閱讀

- [Agent Loop 可視化](https://github.com/cyyeh/agent-loop-visualizer)：在本機跑 Gemma 4 E2B，一步一步看到導讀頁講的迴圈，包括每個 token 的機率、工具呼叫、工具結果與停止原因。
