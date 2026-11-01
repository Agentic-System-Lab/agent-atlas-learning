# 單元 01 導讀投影片：90 分鐘大綱與參考資料

- 投影片：[slides.html](slides.html)，51 頁。第 1–47 頁是 90 分鐘的分享（含 15 分鐘的專案 demo 與 12 分鐘討論），第 48–51 頁是參考資料。可以直接在網站上打開，也可以下載後離線用瀏覽器打開；按 ← → 換頁，手機和平板上點畫面右半邊或往左滑是下一頁，點左半邊或往右滑是上一頁。第 15、21 頁會逐步顯示，要多按幾次 →；第 29 頁按一次 → 會跳出四個數字背後的推導，再按一次 → 拆開 attention「兩兩比對」那一行；第 38 頁要按 19 次 →，一拍一拍走完載入與一輪的兩步。
- 每一頁的網址：在網址後面加 `#頁碼`，例如 [slides.html#29](slides.html#29)，會直接打開那一頁、還沒開始逐步顯示的狀態。換頁時網址列也會跟著換成目前這一頁，可以直接複製分享。
- 原始碼與講者備註：[slides-src](slides-src/README.md)。用 [open-slide](https://github.com/open-slide/open-slide) 寫成，每一頁的講者備註和時間點寫在 `index.tsx` 的 `notes`，`npm run dev` 打開後可以在 presenter mode 看到。
- AI 使用說明：用 Claude Code（Claude Opus 5.5）讀六份課程投影片（見下方[參考資料](#參考資料)）與 Agent Atlas 單元 01 的導讀，規劃大綱，再用 open-slide 產生投影片與講者備註。數字與引用都對照過原始投影片，外部連結逐一打開確認過，並由獨立的 review agent 對照原文再檢查一次，提出的問題都已修正。第 9 頁的 45% 與「2026 年的現況」是另補的 2025–2026 報導（EBU、Charlotin 資料庫、ECRI），由 AI 協助查找，數字都打開原始頁面核對過。第 26 頁 temperature 的四格示意由第 25 頁的機率換算。第 28 頁的 roofline 是另補的：硬體與模型數字取自 CS2680 L9 的 Llama 3 70B 例子，roofline 這個分析方法課程投影片沒有講，出處是 Williams、Waterman 與 Patterson 2009 年在 CACM 的論文。第 36–41 頁的 demo 介紹取自 [Agent Loop 可視化](https://github.com/Agentic-System-Lab/agent-loop-visualizer)專案的 README，第 38 頁的流程圖依專案的 `simple_backend.py` 與 `simple_harness.py` 整理。投影片中由 AI 綜合整理、不是課程原文的部分，頁尾都標了「AI 協助」；本頁的大綱與各段重點也由 AI 協助整理。

## 90 分鐘大綱

（AI 協助整理，已對照原文）

整場的主軸是 Atlas 單元 01 導讀裡的一句話：LLM 提供語言與推理能力；Agent 系統還需要可觀察的環境、可執行的動作與停止條件。前五段依序回答：為什麼現在談、agent 是什麼、什麼時候該用、模型裡面發生什麼、模型之外還有什麼；第六段在筆電上把前面講的迴圈實際跑一次；最後一段談難在哪裡。

| 時間 | 段落 | 頁 | 內容 | 主要來源 |
|---|---|---|---|---|
| 0:00–0:04 | 00 開場 | 1–4 | 學習目標、這次讀的六份投影片各自的視角 | Atlas 單元 01 |
| 0:04–0:10 | 01 為什麼是現在 | 5–9 | 16 個 Claude 兩週寫出 10 萬行 C 編譯器；現場投票「哪些事可以讓 agent 自己做」與建議答案；高風險場域的幻覺數據與 2026 年的現況 | CMU L1、CS224V L1、2025–2026 報導 |
| 0:10–0:24 | 02 Agent 是什麼 | 10–17 | 感知與行動的定義、agent 的三個時代、tool call 也是 token、agent＝模型在迴圈裡、ReAct、五個組成、三種記憶 | CMU L1、CS329Z L1 |
| 0:24–0:41 | 03 固定流程，還是自主迴圈？ | 18–23 | workflow 與 agent 的差別、WikiChat 用固定 workflow 拆成小步驟、四個判斷問題、10 分鐘小練習與題目範例 | CS329Z L1、CS224V L1 |
| 0:41–0:50 | 04 打開 LLM | 24–30 | 機率與取樣、temperature 怎麼把分布壓尖或攤平、一個請求的生命週期、用 roofline 看 prefill 與 decode 各卡在哪、Llama 3 70B 的成本帳、context engineering | CS329Z L2、CS2680 L9、Williams et al. 2009 |
| 0:50–0:57 | 05 Agent 是系統 | 31–35 | 訓練與 harness 兩條路、六種能力、agent 是一種新電腦、agent serving 的最佳化目標 | CMU L1、CS2680 L1 |
| 0:57–1:12 | 06 Agent Loop 可視化 | 36–41 | 專案介紹、一輪的完整流程（Hugging Face 模型資料夾的 9 個檔案各由誰讀、哪些沒用到，到 harness 跑的迴圈，按 → 一拍一拍走）、畫面上每一格對應前面哪一頁、現場跑四個實驗（有沒有工具、temperature、先問我再拒絕、迴圈打轉）、會後怎麼自己跑 | agent-loop-visualizer README 與程式碼 |
| 1:12–1:18 | 07 難題與討論 | 42–46 | 五個難題、三個教訓、帶走五件事、下一站 | CS329Z L1、CS224V L1 |
| 1:18–1:30 | 討論 | 47 | 討論題留在畫面上 | |

設計上的幾個考量：

- **兩個互動點**：第 7 頁的現場投票（A–F 六件事該不該讓 agent 自己做，第 8 頁是 AI 協助整理的建議答案：重點不是能不能做，而是在什麼授權範圍下可以自主做到哪個階段）和第 22 頁的 10 分鐘小練習（畫出小型助理的輸入、工具、環境、停止條件與回饋；第 23 頁有 6 個題目範例可以挑；兩頁下方都有[線上版](draw-your-assistant.html)的連結，邊寫邊畫成 agent loop）。討論題 Q2 再回到投票的分類標準。
- **專案 demo**：第 36–41 頁是 15 分鐘的 Agent Loop 可視化 demo，放在第 05 段之後：迴圈、tool call、機率與 prefill 都講過了，demo 把它們放在同一個畫面上跑一次。第 38 頁先用一張流程圖，按 → 一拍一拍走完一輪：啟動時從 Hugging Face 下載模型資料夾的 9 個檔案，載入一次 chat template、tokenizer、權重和停止 token（README.md 和 .gitattributes 不讀；processor_config.json 有讀，但只管附件，這一輪用不到），之後每一步都由 harness 把 system prompt、user prompt 等 context 寫成字串、切成 token、交給模型，再解析、驗證、執行工具、接回 context，直到沒有 tool call；最後一個實驗（小模型重複同一個搜尋）正好接第 07 段的可靠性與「不要相信 demo」。第 37 頁的截圖取自專案 README，現場跑不起來時可以用它和後三頁講完。分享前先啟動 app、載入 Gemma 4 E2B；「讓模型寫程式」保持關閉就不需要 Docker，Wikipedia 工具要網路。
- **標出 AI 協助整理的部分**：第 8 頁的投票建議答案、第 12 頁分成三個時代的方式、第 17 頁三種記憶各一句的「記的是⋯⋯」、第 19 頁的優缺點、第 21 頁的四個判斷問題、第 22 頁多加的「回饋」與研究助理範例、第 23 頁的題目範例、第 26 頁 temperature 的示意圖與說明、第 28 頁用 roofline 解釋 prefill 與 decode 的瓶頸、第 29 頁按 → 跳出的推導白話說明（公式取自 CS2680 L9）、第 32 頁用同一個驗證器串起 harness 與 RLVR 的說法、第 38 頁的流程圖、第 39–40 頁畫面與實驗對應到哪一頁、第 44 頁三個教訓的說明、第 45 頁的五個重點，都是 AI 綜合整理，不是課程原文，頁尾都有註明。分享前請導讀人自己確認同意這些內容。
- **時間最緊的一段**：第四段（第 25–30 頁）9 分鐘講六頁：機率與取樣、請求的生命週期、Llama 3 70B 的成本帳各約 1 分鐘，temperature、roofline、context engineering 各約 2 分鐘，講者備註標了來不及時可以略過的部分。第 28 頁的 roofline 是後來加的，時間從前後兩頁挪出來：生命週期只講結論，「為什麼」留給 roofline；成本帳的 141 GB 在 roofline 已經講過。
- **時間怎麼挪出來**：小練習維持 10 分鐘、分享 2 分鐘，只請 1 位分享。為了放進 15 分鐘的 demo，第 01–05 段時間不變，第 07 段從 8 分鐘縮成 6 分鐘（帶走五件事與下一站各 1 分鐘），討論從 25 分鐘縮成 12 分鐘，總長仍是 1.5 小時。demo 裡第 38 頁流程圖的 2 分鐘，從四個實驗挪出來（每個從 2 分半縮成 2 分鐘）。討論時間不多，講者備註建議用 Q1 暖身，再從 Q2–Q4 挑一題深入。
- **每頁下方的「之後深入」**：25 頁在頁尾上方多了一行，指出這一頁的主題會在後面哪個單元深入，以及對應的講次或作業，例如第 14 頁的迴圈在單元 02 實作，第 27、29 頁的推論成本在單元 10 拆開。對應關係是 AI 協助整理的，依據是 Agent Atlas 單元 02–12 的學習目標、實作建議與課表（2026-10-30 版）。講者不用念，翻頁時提一句「這個之後單元 XX 會再講」就好。

## 各段重點

（AI 協助整理，已對照原文）

- **Agent 的定義**：Russell & Norvig 說 agent 是透過感測器感知環境、透過致動器對環境行動的東西。換成 LLM agent：環境是 repo、網站或工作流程；觀察是檔案內容、網頁、工具結果；行動是改檔案、下指令、呼叫 API；回饋是測試結果、LLM-as-a-judge 或使用者回饋。（CMU L1）
- **行動也是 token**：工具用 JSON Schema 定義，chat template 把它變成 prompt 裡的文字；模型輸出的 tool call 也只是一串 token，由 harness 解析、驗證、執行，再把結果當成 observation 接回 context。（CMU L1）
- **Agent＝模型在迴圈裡**：推理 → tool call → harness 執行 → 觀察回到 context，直到停止條件成立。ReAct 的例子裡，只靠推理的模型答錯，邊查邊推理的版本在第二次查詢失敗後還能修正方向。（CMU L1、CS329Z L1）
- **五個組成**：LLM 核心、規劃與推理、記憶、工具、環境。記憶依內容分情節（經驗）、語意（知識）、程序（技能）三種。（CS329Z L1）
- **Workflow 還是 agent**：兩者都是複合 AI 系統，差別在誰決定步驟。程式碼決定的是 workflow（Agentless、AlphaCode 2），LLM 決定的是 agent（SWE-agent）。WikiChat 把對話拆成 7 個各司其職的 prompt，真實使用者評估的事實正確率從 GPT-4 的 42.9% 提高到 97.9%。（CS329Z L1、CS224V L1）
- **LLM 的成本**：語言模型逐 token 預測下一個 token 的機率分布，取樣設定讓同一個 prompt 有不同答案。temperature 在 softmax 之前把每個 token 的分數（logit）除以 T：T 越小分布越尖，T → 0 就是 greedy；T 越大越平，但排名不變。一個請求要經過 tokenize、排程、prefill、decode、detokenize、串流；prefill 決定首字延遲，decode 決定吐字速度。以 Llama 3 70B 為例，權重 141 GB、每個 token 的 KV cache 320 KB。用 roofline 看：2 張 H200 的算力除以頻寬，轉折點約 206 FLOP/byte；decode 每吐一個 token 都要把整份權重讀一遍，每搬 1 byte 只算約 1 次，所以卡在頻寬，要靠 batch 讓多個請求共用同一次讀取；prefill 讀一次權重就算完整個 prompt，所以卡在算力。（CS329Z L2、CS2680 L9、Williams et al. 2009）
- **Agent 是系統**：能力可以靠訓練長在模型裡，也可以靠 harness 長在系統裡；同一個驗證器（測試、完全比對、系統狀態）兩條路都用得上，harness 拿來檢查與重試，訓練拿來當獎勵，就是 RLVR。完整的 agent 系統還包含推論、沙盒、訓練與監控。CS2680 把 LLM 比成 CPU、context window 比成 RAM、harness 比成作業系統，並主張要最佳化的是每個成功任務的成本，不是每秒幾個 token。（CMU L1、CS329Z L2、CS2680 L1）
- **Agent Loop 可視化**：在筆電上跑 Gemma 4 E2B 或 Qwen3.5 0.8B，左邊是對話，右邊一步一步畫出迴圈：模型讀到的脈絡、寫下的每個 token（含機率與前 5 名候選）、harness 解析與驗證的 tool call、工具結果與停止原因。`generate()` 不會邊生成邊交出機率分布，所以解碼迴圈是自己寫的。模型只在啟動時從 Hugging Face 載入一次；之後每一步，harness 都用 chat template 把 messages 和工具 schema 寫成一個字串、切成 token 交給模型，再解析、驗證、執行 tool call，把結果接回 context，直到沒有 tool call。四個實驗依序接回第 13–14、25–26、8 與 21、15 頁。（agent-loop-visualizer README 與程式碼）
- **難題與教訓**：可靠性、訓練、長程任務、安全、評估是五個主要難題；彈出視窗就能讓操作電腦的 agent 87% 的時候偏離任務。CS224V 的三個教訓：不要相信 demo、理解底層技術、系統性地評估。（CS329Z L1、CS224V L1）

## 延伸閱讀

- [The Shift from Models to Compound AI Systems](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/)（Zaharia et al., BAIR 2024）：說明為什麼最好的結果越來越常來自「LLM＋檢索、工具、驗證器」組成的系統，而不是單一模型。第 19 頁 workflow 與 agent 的分法就從這個框架出發，是 CS329Z 第一堂的主閱讀。
- [LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/)（Lilian Weng, 2023）：用規劃、記憶、工具三塊整理 LLM agent 的經典長文，適合接在第 16 頁的組成圖之後讀。
- [AI Agents That Matter](https://arxiv.org/abs/2407.01502)（Kapoor et al., TMLR 2025）：指出 agent benchmark 只看正確率、忽略成本與可重現性的問題，可以先讀，替單元 06 的評估暖身。
- [Effective Context Engineering for AI Agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)（Anthropic, 2025）：實務上怎麼挑選、壓縮、管理 context，對應第 30 頁，也是 CS329Z 第二堂的主閱讀。
- [mini-swe-agent](https://github.com/swe-agent/mini-swe-agent)：只用 bash、主迴圈很短的 coding agent，最適合拿來對照第 14 頁的迴圈圖，也是 CMU 第一堂列的閱讀。
- [How to Build an Agent](https://ampcode.com/how-to-build-an-agent)（Thorsten Ball）：用 `read_file`、`list_files`、`edit_file` 三個工具一步步寫出 coding agent，適合當單元 02 的熱身。
- [CMU 11-768 Lecture 1 錄影](https://www.youtube.com/watch?v=UwfjzyLnvMg)：Graham Neubig 的第一堂課錄影，投影片裡的 demo 影片和互動題在錄影裡比較好懂。

## 參考資料

投影片第 48–51 頁列了同一份清單。

### 課程投影片與講義

- Daniel Fried, Graham Neubig. [What Are Agents? And How Do They Work?](https://www.cmu-agents.com/slides/lecture-01-agents.pdf) CMU 11-768 AI Agents, Lecture 1, Fall 2026.
- Diyi Yang, Michael Ryan, John Yang. [Intro to Agentic Systems](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf). Stanford CS329Z Engineering AI Agents, Lecture 1, Fall 2026.
- Diyi Yang, Michael Ryan, John Yang. [LLMs for Builders](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf). Stanford CS329Z Engineering AI Agents, Lecture 2, Fall 2026.
- Monica Lam. [Introduction](https://web.stanford.edu/class/cs224v/lectures_2026/l-introduction.pdf). Stanford CS224V Agentic AI, Lecture 1, Fall 2026.
- Juncheng Yang. [Course Overview](https://cs2680.com/slides/1_intro.pdf). Harvard CS2680 Modern AI Systems: Agents and System Optimizations, Lecture 1, Fall 2026.
- Juncheng Yang. [LLM Serving Basics I: Introduction to LLM](https://cs2680.com/slides/9_llm_serving_basics_1.pdf). Harvard CS2680, Lecture 9, Fall 2026.
- [Agent Atlas 單元 01：Agent 基礎與 LLM 系統觀](https://ai-agent-course-atlas.chihyu-jimmy-yeh.chatgpt.site/)，學習目標、實作建議與導讀。

### 投影片中引用的論文

- Dahl, Magesh, Suzgun & Ho. [Large Legal Fictions: Profiling Legal Hallucinations in Large Language Models](https://doi.org/10.1093/jla/laae003). Journal of Legal Analysis 16(1), 2024. 第 9 頁。
- Russell & Norvig. Artificial Intelligence: A Modern Approach（教科書，[官網](https://aima.cs.berkeley.edu/)）. 第 11 頁的 agent 定義。
- Schick et al. [Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/abs/2302.04761). NeurIPS 2023. 第 13 頁。
- Yao et al. [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629). ICLR 2023. 第 14–15 頁。
- Park et al. [Generative Agents: Interactive Simulacra of Human Behavior](https://arxiv.org/abs/2304.03442). 2023. 第 17 頁。
- Wang et al. [Voyager: An Open-Ended Embodied Agent with Large Language Models](https://arxiv.org/abs/2305.16291). 2023. 第 17 頁。
- Wang, Mao, Fried & Neubig. [Agent Workflow Memory](https://arxiv.org/abs/2409.07429). 2024. 第 17 頁的「之後深入」與講者備註。
- Semnani et al. [WikiChat: Stopping the Hallucination of Large Language Model Chatbots by Few-Shot Grounding on Wikipedia](https://arxiv.org/abs/2305.14292). EMNLP Findings 2023. 第 20 頁。
- Williams, Waterman & Patterson. [Roofline: An Insightful Visual Performance Model for Multicore Architectures](https://doi.org/10.1145/1498765.1498785). Communications of the ACM 52(4), 2009. 第 28 頁。
- Llama Team, Meta. [The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783). 2024. 第 28–29 頁。
- Zhang, Yu & Yang. [Attacking Vision-Language Computer Agents via Pop-ups](https://arxiv.org/abs/2411.02391). 2024. 第 43 頁。
- Kapoor et al. [AI Agents That Matter](https://arxiv.org/abs/2407.01502). TMLR 2025. 延伸閱讀。

### 文章、報導與工具

- Nicholas Carlini. [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/engineering/building-c-compiler). Anthropic, 2026. 第 6 頁。
- EBU 與 BBC. [Largest study of its kind shows AI assistants misrepresent news content 45% of the time](https://www.ebu.ch/news/2025/10/ai-s-systemic-distortion-of-news-is-consistent-across-languages-and-territories-international-study-by-public-service-broadcaste). 新聞稿，2025-10-22. 第 9 頁的 45%，取代 CS224V L1 引用的 BBC 2025 年 2 月研究（51%）。
- The New York Times. How Accurate Are Google's A.I. Overviews? 2026-04-07. 第 9 頁的 ~10%。CS224V L1 轉引，投影片沒有附連結。
- Damien Charlotin. [AI Hallucination Cases](https://www.damiencharlotin.com/hallucinations/). 資料庫，2026-10-29 更新. 第 9 頁的 2,241 件。
- Betsy Lehman Center. [AI chatbots top ECRI's list of health technology hazards for 2026](https://betsylehmancenterma.gov/news/normalization-of-ai-chatbots-presents-risks-and-benefits-in-health-care-or-ai-chatbots-top-ecris-list-of-technology-hazards-for-2026). 2026-02-12. 第 9 頁的 ECRI 排名。
- [mini-swe-agent](https://github.com/swe-agent/mini-swe-agent). 第 14 頁與會後動手。
- Lilian Weng. [LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/). 2023. 第 16 頁。
- Anthropic. [Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview). 官方文件. 第 17 頁講者備註：skill 和程序記憶的異同。
- Zhang, Lazuka & Murag. [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills). Anthropic, 2025-10-16. 第 17 頁講者備註：progressive disclosure。
- Zaharia et al. [The Shift from Models to Compound AI Systems](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/). BAIR Blog, 2024. 第 19 頁。
- Anthropic. [Effective Context Engineering for AI Agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents). 2025. 第 30 頁。
- Jimmy Yeh. [Agent Loop 可視化（agent-loop-visualizer）](https://github.com/Agentic-System-Lab/agent-loop-visualizer). Apache 2.0. 第 36–41 頁與會後動手。
- Shen & Tamkin. [How AI assistance impacts the formation of coding skills](https://www.anthropic.com/research/AI-assistance-coding-skills). Anthropic, 2026. 第 44 頁。
- Thorsten Ball. [How to Build an Agent](https://ampcode.com/how-to-build-an-agent). Amp. 會後動手。
