# 工具使用與 Agent Harness

- 單元：02 工具使用與 Agent Harness
- 參考來源：[Agent Atlas 課程網站](https://ai-agent-course-atlas.chihyu-jimmy-yeh.chatgpt.site/)、[CMU 11-768 Lecture 2: Tool Use 投影片](https://www.cmu-agents.com/slides/lecture-02-tool-use.pdf)（[錄影](https://www.youtube.com/watch?v=jXChFB4JSyw&list=PLSN0qpDfUvTM&index=2)）、[Stanford CS329Z Lecture 4 投影片](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf)、[ReAct](https://arxiv.org/abs/2210.03629)
- AI 使用說明：用 Claude Code 從 Agent Atlas 課程網站整理出本單元的學習目標、教材清單與練習建議，當作讀書大綱；投影片與論文內容還沒讀，重點整理之後要自己對照原文補上

> [!NOTE]
> CS329Z 的[官方投影片連結](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf)下載不下來，暫時用這裡的：<https://github.com/xbsheng/stanford-cs329z/tree/main/slides>

## 重點整理

- [CS329Z L4 聽課筆記](human_note.md)：對照投影片頁碼的筆記
- [CMU 11-768 L2 聽課筆記](human_note_cmu_l2.md)：對照投影片頁碼的筆記
- [Tool Use Festival in 2023](slides.html)：根據聽課筆記做的精簡版導讀投影片，從 RAG 的極限一路講到 Toolformer、ToolkenGPT、ToolLLM、標準介面與 Code as a Tool，最後有 Q&A（tool call 的 BEGIN / END、Reflexion 和 ReAct、DFSDT 的關係）和評估方式與 benchmark 的附錄。按 ← → 換頁，手機上可以滑動。原始碼與重新匯出的方式在 [slides-src](slides-src/README.md)

### 這個單元在學什麼
****
（AI 協助整理自 Agent Atlas 網站，尚未對照投影片）

目標是從「呼叫一次模型」走到「可執行、有停止條件的行動迴圈」。Harness 是模型和環境之間的執行骨架，負責：

1. 把工具規格交給模型
2. 解析並執行模型選的工具呼叫
3. 把工具結果放回脈絡
4. 決定要繼續還是停止

學習目標：

- 設計工具規格、解析呼叫，並處理工具錯誤
- 實作 ReAct 迴圈，保留可追查的執行紀錄

要特別注意的失敗情況：工具執行錯誤、模型輸出格式錯誤、超出步數上限。

### 教材清單

| 教材 | 來源 | 狀態 |
|---|---|---|
| [Agent Capabilities 1: Tool Use 投影片](https://www.cmu-agents.com/slides/lecture-02-tool-use.pdf)、[錄影](https://www.youtube.com/watch?v=jXChFB4JSyw&list=PLSN0qpDfUvTM&index=2) | CMU 11-768 L2 | 未讀 |
| [Lecture 4 投影片](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf) | Stanford CS329Z | 未讀 |
| [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) | 論文 | 未讀 |
| [What Are Tools Anyway?](https://arxiv.org/abs/2403.15452) | CMU L2 指定閱讀 | 未讀 |
| [CodeAct: Executable Code Actions Elicit Better LLM Agents](https://arxiv.org/abs/2402.01030) | CMU L2 指定閱讀 | 未讀 |
| [Toolformer](https://arxiv.org/abs/2302.04761) | CMU L2 指定閱讀 | 未讀 |
| [XGrammar](https://arxiv.org/abs/2411.15100) | CMU L2 指定閱讀 | 未讀 |
| [CS2680 Assignment 2](https://cs2680.com/assignments/assignment2.html) | Harvard CS2680 | 未讀 |
| [basic_deepresearch 範例程式](https://github.com/neubig/lminference-fall2025-code/tree/main/homework2/basic_deepresearch) | CMU 11-664/763 HW2 | 未讀 |

Agent Atlas 也把 CMU 11-768 後段的幾堂課歸到這個單元，例如 L14 OpenHands 框架、L15 流程編排與監控（[投影片](https://www.cmu-agents.com/slides/lecture-15-orchestration-and-monitoring.pdf)，指定閱讀 Anthropic 的 [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)）。這部分還沒逐一核對，**待確認**。

### 動手練習建議

（Agent Atlas 網站的建議，作業解答不公開）

- CMU 11-768 Assignment 1，或 CS329Z HW1（從公司內部助理切入）
- CS2680 Mads-Loop：練習執行紀錄，以及評測實際的程式修補
- 11-664/763 HW2 的工具增強生成：觀察工具回饋怎麼改變候選答案

<!-- 讀完投影片後，用自己的話在這裡補上各主題的重點 -->

## 我的理解與疑問

<!-- 這一段請自己寫 -->

## 延伸閱讀

（AI 協助整理，說明是依論文標題與摘要寫的，讀完後請自己修正）

- [ReAct](https://arxiv.org/abs/2210.03629)：讓模型交錯產生「思考」和「行動」，再根據工具的觀察結果繼續推理。這是本單元要實作的迴圈的原型。
- [Toolformer](https://arxiv.org/abs/2302.04761)：讓語言模型以自監督的方式學會何時、如何呼叫 API。可以對照現在用 function calling 直接給工具規格的做法。
- [CodeAct](https://arxiv.org/abs/2402.01030)：主張用可執行的 Python 程式碼當 agent 的行動格式，取代 JSON 工具呼叫。適合用來思考工具介面要怎麼設計。
- [XGrammar](https://arxiv.org/abs/2411.15100)：結構化生成引擎，在解碼時限制輸出必須符合文法或 JSON Schema。和「格式錯誤怎麼處理」直接相關。
