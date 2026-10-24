# 單元 01 導讀：未納入的資料與原因

- 單元：01 Agent 基礎與 LLM 系統觀
- 對應頁面：[導讀整理（guide.html）](guide.html)
- 資料範圍：[Agent Atlas](https://ai-agent-course-atlas.chihyu-jimmy-yeh.chatgpt.site/) 資源索引（`data.json`，2026-10-23 版，2026-10-24 讀取）中標為單元 01（`foundation`）的全部項目：單元摘要與 5 個入門教材連結、19 個課表項目、2 份作業、89 項教材庫資源
- AI 使用說明：用 Claude Code 讀取並分類所有項目，再由獨立 reviewer 對照原始資料核對本頁內容

## 怎麼判斷要不要納入

導讀頁要回答單元的兩個目標：說明 Agent 如何觀察、推理、行動與接收回饋；判斷何時用固定流程，何時需要自主迴圈。每一項資料都先打開讀過（或至少讀摘要），再依下列原則判斷：

- **納入**：內容直接回答上面兩個目標，或說明 LLM 這個元件的基本假設。導讀頁會引用內容並列進參考資源。
- **部分納入**：資料整體屬於後續單元，但有幾頁或幾節直接相關。導讀頁只引用那幾頁，其餘列在下面的「部分納入」。
- **未納入**：屬於後續單元、沒有公開教材、需要登入、只是行政資訊，或與其他項目重複。

89 項教材庫資源中，41 項納入或部分納入，48 項未納入（R18 與 R20 是同一篇論文，合併為一列，所以下面兩張「未納入」表格共 47 列）。編號 R01–R89 依網站資源索引中單元 01 資源的排列順序編排。19 個課表項目中，11 個有教材被引用，8 個沒有。2 份作業中，CS146S 作業 1 列為選做練習，11-664/763 HW1 未納入。

## 未納入：屬於後續單元

這些項目被標成單元 01，多半是因為所屬講次或閱讀清單的章節一次標了多個主題，而不是內容本身在談 Agent 基礎。例如 CS329Z 第 3 講（RAG）與第 9 講（Optimization）的閱讀，會繼承講次本身的所有主題標籤；CS224V 閱讀清單的 §1.1、§1.2、§10 則是整節都被標成單元 01。

| 編號 | 項目 | 來源 | 讀了什麼 | 建議歸屬 | 未納入原因 |
|---|---|---|---|---|---|
| R15 | [GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning](https://arxiv.org/abs/2507.19457) | CS329Z L9 閱讀 | 摘要、L9 p.65–68、p.119 | 07 | prompt 最佳化演算法，與 Agent 迴圈或流程選擇無關 |
| R18、R20 | [ColBERT](https://arxiv.org/abs/2004.12832)（另一個網址為 [DOI 版](https://doi.org/10.1145/3397271.3401075)） | CS224V §3.1 必讀；CS329Z L3 閱讀 | 摘要、L3 p.51–54 | 03 | 檢索模型的架構與效率。兩個網址是同一篇 SIGIR 2020 論文。CS224V 把它列為必讀，應放進單元 03 的主線 |
| R21 | [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) | CS329Z L3 閱讀 | 摘要、L3 p.14–20 | 03 | 端到端訓練的檢索加生成模型，沒有 Agent 迴圈，也不由模型決定要不要檢索。導讀頁改用 L3 p.13 與 p.56 的對照說明固定流程與自主迴圈 |
| R24 | [Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs（MIPRO）](https://arxiv.org/abs/2406.11695) | CS329Z L9 閱讀 | 摘要、L9 p.26–63 | 07 | 多階段 LM 程式的 prompt 最佳化 |
| R27 | [Towards Execution-Grounded Automated AI Research](https://arxiv.org/abs/2601.14525) | CS329Z L1 閱讀 | 摘要、PDF 第 1–5 頁與 §4.4、§5、§7–8 | 09、07 | 自動化 AI 研究系統（演化搜尋、以執行結果為獎勵的 RL）。它是「以執行結果為回饋的閉環」的好例子，但整體流程由研究者寫死的搜尋演算法控制，說明這點需要的背景較多。導讀頁改用 ReAct 與 mini-swe-agent 說明回饋迴圈 |
| R28 | [Scaling LLM Test-Time Compute Optimally…](https://arxiv.org/abs/2408.03314) | CS329Z L9 閱讀 | 摘要 | 04 | 推論時計算的分配策略。L9 投影片本身也沒有引用這篇 |
| R29 | [Fine-Tuning and Prompt Optimization: Two Great Steps that Work Better Together](https://aclanthology.org/2024.emnlp-main.597/) | CS329Z L9 閱讀 | 摘要、L9 p.118 | 07 | 交替做權重與 prompt 最佳化 |
| R32 | [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) | CS224V §10（非必讀） | 摘要 | 06 | LLM 評審的方法論 |
| R41 | [DeepSeek-R1](https://arxiv.org/abs/2501.12948) | CS224V §1.1（非必讀） | 摘要 | 07、04 | 講的是如何用 RL 訓練出推理能力。單元 01 只需要「LLM 提供推理能力」這個前提 |
| R42 | [G-Eval](https://arxiv.org/abs/2303.16634) | CS224V §10（非必讀） | 摘要 | 06 | 用 GPT-4 評估生成文字的品質 |
| R43 | [Holistic Evaluation of Language Models（HELM）](https://arxiv.org/abs/2211.09110) | CS224V §10（非必讀） | 摘要 | 06 | 評估的對象是語言模型本身，不是 Agent 系統 |
| R44 | [Training Language Models to Follow Instructions with Human Feedback（InstructGPT）](https://arxiv.org/abs/2203.02155) | CS224V §1.1（非必讀） | 摘要 | 07 | RLHF 的訓練流程。單元 01 只需要「現代 LLM 經過指令微調，所以能照 prompt 的格式行動」這個前提 |
| R45 | [Knowledge Graphs](https://doi.org/10.1145/3447772)（Hogan et al.） | CS224V §7（非必讀） | 摘要（ACM 頁面擋自動抓取，改讀 arXiv 版摘要） | 03 | 知識圖譜綜述 |
| R47 | [LLaMA](https://arxiv.org/abs/2302.13971) | CS224V §1.1（非必讀） | 摘要 | 07、10 | 開放權重模型的訓練與架構；論文以推論預算決定模型大小，與部署成本有關。和 Agent 迴圈幾乎無關 |
| R48 | [ReFinED](https://doi.org/10.18653/v1/2022.naacl-industry.24) | CS224V §4（非必讀） | 摘要 | 03 | 實體連結元件 |
| R49 | [Repairing the Cracked Foundation](https://arxiv.org/abs/2202.06935) | CS224V §10（非必讀） | 摘要 | 06 | 生成文字評估實務的綜述。標題的 "Foundation" 指評估實務的根基，與 Agent 基礎無關 |
| R50 | [Self-Consistency Improves Chain of Thought Reasoning](https://arxiv.org/abs/2203.11171) | CS224V §1.2（非必讀） | 摘要 | 04 | 推論時多次抽樣再投票的方法。導讀頁只在說明 ReAct 與 CoT-SC 互相切換的規則時（第 5、6 節）提到 CoT-SC 這個名稱 |
| R51 | [Self-Distilled Reasoner（OPSD）](https://arxiv.org/abs/2601.18734) | CS224V §1.4（非必讀） | 摘要 | 07 | 後訓練演算法 |
| R52 | [The Prompt Report](https://arxiv.org/abs/2406.06608) | CS224V §1.2（非必讀） | 摘要 | 參考工具書 | prompt 技巧的大型綜述，適合查名詞，不是單元 01 的主線 |
| R53 | [YAGO3](https://www.cidrdb.org/cidr2015/Papers/CIDR15_Paper1.pdf) | CS224V §7（非必讀） | PDF 第 1–2 頁 | 03 | 多語 Wikipedia 知識庫的建構 |
| R61 | [Generative Modeling by Estimating Gradients of the Data Distribution](https://yang-song.net/blog/2021/score/) | 11-664/763 擴散模型講次的參考 | 摘要、引言與部分正文 | 不屬於本路線的任何單元 | 以影像為主的擴散模型理論。11-664/763 第 1 講指定的 Welleck et al. survey 也說明只談自迴歸生成 |
| R62 | [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239) | 同上 | 摘要 | 同上 | 同上 |
| R63 | [11-664/763 HW1 規格](https://raw.githubusercontent.com/neubig/lminference-fall2025-code/main/homework1/writeup/11_763_HW_1.pdf) | 11-664/763 作業 | 全文 | 04、06 | 解碼演算法實作（beam search、Mirostat 等）與校準評估。單元 01 需要的「推論基本假設」已由同一門課的課堂程式涵蓋 |
| R64 | [HW1 程式碼](https://github.com/neubig/lminference-fall2025-code/tree/main/homework1) | 同上 | 讀過，未執行 | 04、06 | 同上 |
| R65 | [HW1 starter code](https://github.com/neubig/lminference-fall2025-code/tree/main/homework1/starter_code) | 同上 | 讀過，未執行 | 04、06 | 同上 |
| R69 | [CS2680 Transformer 與 LLM 架構補充講義](https://cs2680.com/notes/transformers.html) | CS2680 選讀 | 全文 | 10 | 從推論服務成本的角度整理模型架構與訓練。單元 01 只需要 Attention 原論文的基本概念 |
| R82 | [Claude Code settings reference](https://docs.claude.com/en/docs/claude-code/settings) | CS146S 作業 1 參考 | 全文 | 02、08 | 設定檔的層級與優先順序，只有做作業時才需要 |
| R83 | [compaction_prompt.md](https://drive.google.com/file/d/1RU5Gi9olltNQV-qs2_MEwzmYfRiY2_FC/view) | CS146S 9/24 Prompts | 全文 | 05 | 脈絡壓縮用的 prompt |
| R84 | [config_files.md](https://drive.google.com/file/d/1o_mswpLvqwOvIg1oafFi01xx2NU4WkM0/view) | 同上 | 全文 | 02、05 | CLAUDE.md 如何被注入脈絡 |
| R86 | [subagent_prompt.md](https://drive.google.com/file/d/17HypCtg5px_B_RwoqOWJ27OhoQGQKZdK/view) | 同上 | 全文 | 05 | 主 Agent 交給子代理的委派 prompt |
| R87 | [system_prompt.md](https://drive.google.com/file/d/1iABC8ZEqDrazIBxOuZkQeDXjWWhyXuw9/view) | 同上 | 全文 | 02 | 真實 coding agent 的 system prompt 拆解 |
| R88 | [tool_list.md](https://drive.google.com/file/d/1hWpX0oyNa_APSatFZH4-Re3MXpRNv8xb/view) | 同上 | 全文 | 02 | 真實 coding agent 的工具清單 |

## 未納入：沒有公開教材、無法取得或與 Agent 概念無關的頁面

| 編號 | 項目 | 狀態（2026-10-24） | 未納入原因 |
|---|---|---|---|
| R07 | [CS329A 研究專題說明](https://cs329a.stanford.edu/index.html#research-projects) | 可讀 | 只有組隊人數、題目範圍與 API 額度的說明，課程已在 2025 年結束 |
| R10 | [CMU 11-768 課綱與政策](https://www.cmu-agents.com/#/syllabus) | 可讀（網站是 JavaScript 單頁應用，內容從網站程式檔讀出） | 先修、配分與政策。CMU 對 Agent 的定義句在課程首頁，導讀頁引用的是首頁 |
| R11 | [CS224V 2026 專題提案文件](https://docs.google.com/document/d/17GsPD8IzaSJ_MnGj-yqZgw1MG65bohxeTHeFqz68hi4/edit?usp=sharing) | 可讀 | 給修課生選題的研究專題清單，提案期限 10/18 已過；約一半是醫療與科學領域的進階研究，其餘也是 A-OS 各元件的延伸研究 |
| R12 | [CS224V 2026 專題說明頁](https://web.stanford.edu/class/cs224v/projects.html) | 可讀 | 只有組隊規則（2 人一組）、一段 mentor 介紹和一個連到 R11 的連結。原始碼裡還有基礎設施（AOS 各元件）、專題方向與交付要求等段落，但被 HTML 註解包起來，頁面不會顯示 |
| R13 | [CMU 11-768 作業頁](https://www.cmu-agents.com/#/assignments) | 可讀（同 R10） | 作業清單，完整規格在另外的 GitHub repo。作業 1 是實作 harness，屬單元 02 |
| R14 | [CS329A 往屆專題範例](https://cs329a.stanford.edu/pastprojects.html) | 可讀 | Winter 2025 學生的進階研究專題，沒有基礎概念 |
| R35 | [CS329Z Canvas 錄影](https://canvas.stanford.edu/courses/233286) | 需要 Stanford 帳號登入 | 讀書會成員無法取用 |
| R37 | [CS329A 完整課表](https://cs329a.stanford.edu/index.html#schedule) | 可讀 | 整份課表沒有投影片或影片；標成單元 01 的兩個講次都是空白。導讀頁改引用同一頁的課程簡介（R39） |
| R38 | [CS329A 課程 GitHub](https://github.com/stanford-cs329a) | 可讀 | 只有課程網站原始碼與作業 repo，沒有講義 |
| R55 | [CS2680 課表](https://cs2680.com/#schedule) | 可讀 | 與課程首頁（R56）是同一個網頁，導讀頁引用首頁 |
| R60 | [11-664/763 課表](https://www.phontron.com/class/lminference-fall2025/schedule) | 可讀（網站是 JavaScript 單頁應用） | 只提供大綱與連結。用來確認哪些講次有公開教材，但本身不是教材 |
| R66 | [11-664/763 作業總覽](https://www.phontron.com/class/lminference-fall2025/assignments) | 可讀（同上） | 解碼與推論效率作業的行政總覽 |
| R67 | [11-664/763 課程 GitHub](https://github.com/neubig/lminference-fall2025-code) | 可讀 | 導讀頁直接連到其中的兩個課堂程式資料夾（R57、R59），不再另列整個 repo |
| R76 | [CS146S 9/24 Prompts 資料夾](https://drive.google.com/drive/folders/1c6_atVW0RrqEBWsNIscG2KNwCiuPxWQG?usp=drive_link) | 可讀 | 資料夾裡的 6 個檔案已逐一判斷：只有 plan_mode.md（R85）納入，其餘見上表 |
| R80 | [Intercepting Claude Code Requests](https://www.ai.moda/en/blog/tutorial-intercepting-claude-code-requests) | 主網址只回傳 JavaScript 外殼，全文改從 ghost.ai.moda 讀取 | 攔截 API 請求的操作教學，沒有 Agent 概念。文中的主要做法會關閉 TLS 憑證驗證（`NODE_TLS_REJECT_UNAUTHORIZED=0`），不適合推薦給一般讀者；作業規格本身改用不需要關閉驗證的 reverse proxy 做法 |

## 未納入的課表項目

| 講次 | 課程 | 日期 | 狀態 | 未納入原因 |
|---|---|---|---|---|
| Guest Lecture（Karthik Narasimhan） | CMU 11-768 | 2026-11-19 | 只有講者姓名 | 還沒有講題與教材 |
| Guest Lecture（Sasha Rush） | CMU 11-768 | 2026-11-24 | 只有講者姓名 | 同上 |
| Guest Lecture (TBA) | CS329Z | 2026-11-16 | 講者與主題都未公布 | 同上 |
| Training LLMs | CS224V | 2026-11-18 | 課表只有一行描述，沒有投影片 | 沒有教材；主題是 LLM 訓練，屬單元 07 |
| Course Overview | CS329A | 2025-09-22 | 從未附上投影片或閱讀 | 沒有教材。需要 CS329A 的定位時，改用課程首頁 |
| Building Agentic Systems for Autonomy（Misha Laskin） | CS329A | 2025-11-21 | 只有講題 | 沒有教材 |
| Systems not Models（Omar Khattab） | 11-664/763 | 2025-10-07 | 只有三條大綱，沒有投影片、閱讀或程式 | 主題與「模型和系統」的區分高度相關，但沒有可讀內容。同一位講者參與撰寫的 BAIR〈Compound AI Systems〉已在導讀頁主線 |
| Diffusion Models | 11-664/763 | 2025-10-28 | 只有大綱與兩篇參考（R61、R62） | 擴散模型與 Agent 基礎無關 |

有教材被引用的 11 個講次是：CMU 第 1 講、CS329Z 第 1、2 講、CS329Z 第 3 講與第 9 講（各只引用少數頁）、CS224V 第 1 講、CS2680 第 1 講、11-664/763 的 8/26 與 8/28、CS146S 的 9/22 與 9/24。

## 部分納入：只引用了其中幾頁或幾節

| 項目 | 引用的部分 | 沒有引用的部分與原因 |
|---|---|---|
| [CS329Z L2 LLMs for Builders](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf)（176 頁） | p.7–9、18–22、85、87、91、163–164、166、171 | Transformer 架構與 linear attention（p.24–84、86、88–90）屬 10；訓練（p.92–118）屬 07；推論系統（p.119–137）屬 10；推論時擴展（p.138–148）屬 04；結構化輸出與工具呼叫（p.151–159）屬 02；脈絡工程的其餘部分屬 05。另外 p.10–17、p.23（語言模型基礎與延伸閱讀）與 p.150（Agent 元件圖，與 L1 p.30 相同）和本單元相關，但導讀頁沒有直接引用 |
| [CS329Z L3 RAG](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf)（63 頁） | p.13、56、63 | 建索引、檢索模型、評估指標與 agentic RAG 方法屬 03；專題說明頁屬 12 |
| [CS329Z L9 Optimization](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf)（125 頁） | p.113 | prompt 最佳化、權重最佳化、以 Agent 做最佳化，屬 07 |
| [CS329Z L1](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf)、[CMU L1](https://www.cmu-agents.com/slides/lecture-01-agents.pdf)、[CS224V L1](https://web.stanford.edu/class/cs224v/lectures_2026/l-introduction.pdf)、[CS2680 L1](https://cs2680.com/slides/1_intro.pdf) 投影片 | 概念部分 | 教學團隊、配分、遲交規定、運算資源、選課人數等課務頁。CS224V L1 後半介紹的研究系統（Stanford A-OS、SLIDERS、VERDICT、SatIR 等）屬 03、06、08；其中只有 Genie Worksheet（p.40–41）在導讀頁第 6 節引用 |
| CS329Z L1 的記憶與多 Agent 段落（p.39–49） | 未引用 | Reflexion、多 Agent 辯論、記憶分類屬 04、05 |
| [CMU L1 錄影](https://www.youtube.com/watch?v=UwfjzyLnvMg&list=PLSN0qpDfUvTM&index=1) | 郵件事件（02:03、03:04）、自主程度投票（04:05）、程式碼當動作（21:53）、迴圈每一步的運作（24:57）、完成任務的訊號（25:58）、「做出 Agent 不難，難在讓它真的能用」（30:03）、harness 與訓練（37:15）、框架分類（53:40） | 教學團隊自我介紹與課務說明。字幕是 YouTube 自動產生，用詞有不少錯誤（例如 harness 被寫成 "shell"），所以導讀頁只做轉述、不直接引用 |
| [From Decoding to Meta-Generation](https://arxiv.org/abs/2406.16838) | §2.2、§3.1、§3.3、§4.4 | 受控與受限解碼（§3.4–3.5）、平行取樣與投票（§4.2）、逐步搜尋（§4.3）、token 成本（§6）屬 04；推論速度（§7）屬 10。串接式 meta-generation（§4.1）、結合其他模型、工具與環境資訊（§5）、綜合討論（§8）和本單元相關，但導讀頁沒有直接引用 |
| [Dive into Claude Code](https://arxiv.org/abs/2604.14228)（55 頁） | 摘要、§3.1、§4.1、§4.5、§7、§11 | 權限與安全（§5）屬 08；擴充機制（§6）屬 02；記憶、子代理與工作階段（§7–9 的其餘部分）屬 05；設計價值（§2）與 OpenClaw、Hermes Agent 的架構比較（§10）屬 02；討論與未來方向（§12–13：價值取捨、架構權衡、可觀測性、開發者長期能力）分屬 06、08、11。部分章節只略讀 |
| [Effective Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) | Agent 的定義、脈絡是有限資源 | system prompt、工具、範例的寫法，以及長時程任務的三種技巧，屬 05 |
| [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) | 正文全部與附錄 1、2 的重點 | 附錄 2 的工具設計細節屬 02 |
| [01-lm-intro 課堂程式](https://github.com/neubig/lminference-fall2025-code/tree/main/01-lm-intro) | `qwen_completions.py` | `llama31_flop_analysis.py` 是 FLOPs 與 KV cache 的成本分析，屬 10 |
| [02-generation-basics 課堂程式](https://github.com/neubig/lminference-fall2025-code/tree/main/02-generation-basics) | `probability.py`、`generation.py` | `meta_generation.py` 是用另一個模型的機率替生成結果評分，屬 04、06 |
| [CS146S 9/22 slides](https://docs.google.com/presentation/d/1uztIhjHAG6O_9QOD1N_3wdhwhABml1fANXEN2dGwdbg/edit?usp=drive_link) | p.12–13 | 產業現況與課務（p.2–10）不屬於本單元 |
| [How to code Claude Code in ~200 lines of code](https://www.youtube.com/watch?v=s7ZzkdvCMDY)（CS146S 9/22 影片，課程頁標為 Building a Coding Agent） | 16:53、17:56、42:16 | 其餘是逐行寫程式的過程，概念已由 completed code 涵蓋。字幕是 YouTube 自動產生 |
| [CS146S 9/24 slides](https://docs.google.com/presentation/d/1RZu-p18Qybbgm8WVP2RH04ESc4Bn377B-T9j5-TBFdQ/edit?usp=drive_link) 與[逐字稿](https://themodernsoftware.dev/materials/9-24-26-transcript.txt) | slides p.7、p.16；逐字稿中模型與 harness 的取捨 | 工具清單、system prompt、CLAUDE.md、plan mode、skills、子代理、hooks、compaction 的逐項說明，屬 02、05 |
| [CS146S 作業 1](https://github.com/mihail911/modern-software-dev-assignments/blob/master/week1/assignment.md) | 任務描述，列為選做練習 | 作業還在進行中的課程可能用到，依本讀書會 [README 的注意事項](../../../README.md#注意事項) 不公開解答。作業要求學生自己攔截的原始紀錄含 API 金鑰，也不應張貼 |

## 讀取時的限制

- **沒有錄影或逐字稿的講次**：CS329Z 的錄影只放在需要登入的 Canvas；CS2680 投影片寫明課堂不錄影；CS224V 的錄影也在 Canvas，課程首頁並提醒公開的投影片少了課堂上的重要細節；11-664/763 的課表沒有任何影片連結。這些講次的口頭內容無法得知，導讀頁只引用投影片上寫出來的內容。
- **只有圖片的投影片**：CMU L1 p.3、CS329Z L2 p.150、CS146S 9/22 p.12 與 9/24 p.7 等頁的主要內容是圖片，只有標題或頁尾可擷取，是轉成圖片後閱讀。CS146S 9/22 p.6「10 weeks in 1 slide」在匯出的 PDF 中只有標題。
- **只讀摘要的論文**：上表中標「摘要」的論文只讀了 arXiv 或出版社頁面的摘要，用來判斷是否屬於單元 01，沒有讀全文。
- **程式碼**：所有課堂程式與 mini-swe-agent 只閱讀、沒有執行。11-664/763 的 notebook 沒有存下執行結果，所以導讀頁沒有引用任何執行數字。

## 核對時發現的出入

這些不影響導讀頁的內容，記下來方便回報給 Agent Atlas 或之後的導讀人參考：

- R18 與 R20 是同一篇 ColBERT 論文；R20 的標題少了 "Contextualized"。
- R15（GEPA）標成 "arXiv (2026)"，arXiv 初版是 2025 年，正式出處是 ICLR 2026；R24（MIPRO）標成 "arXiv (2024)"，正式出處是 EMNLP 2024。
- CS329A 不在單元 01 的課程清單裡，但它的兩個講次被標成單元 01，而兩者都沒有公開教材。
- CS329Z L9 的 p.123 是一張和本講無關的多 Agent 分隔頁，看起來是從其他講次留下來的。
- 〈Attention Is All You Need〉v7 的英法翻譯 BLEU，摘要與 Table 2 寫 41.8，§6.1 正文寫 41.0。
- mini-swe-agent v2 預設已改用 tool calling，但部分文件仍寫「不使用 tool-calling 介面」。
- R81（Anthropic Messages API reference）的網址 `docs.claude.com/en/api/messages` 現在會轉址到 `platform.claude.com/docs/en/api/messages`，導讀頁直接連到新網址。
- CMU 11-768 的課程政策寫專題 2–3 人一組，配分表與作業頁寫 2–4 人；11-664/763 的課程介紹寫兩個 shared task，作業頁列出三個。
