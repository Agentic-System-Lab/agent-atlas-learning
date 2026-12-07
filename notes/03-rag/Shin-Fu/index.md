# Deep Research Agents

- 單元：03 RAG 與記憶、Deep Research Agents
- 參考來源：Stanford CS329Z（Diyi Yang）、Stanford CS224V（Yucheng Jiang, Harshit Joshi, Priyank Shethia, Monica S. Lam）、CMU 11-768（Akari Asai）；Late Chunking（Günther et al., arXiv:2409.04701）、RAPTOR（Sarthi et al., ICLR 2024）；參考整理稿 [`deep-research-study-group-report-v2.md`](deep-research-study-group-report-v2.md)
- AI 使用說明：我先整理 Deep Research 相關教材與筆記，請 AI 協助把重點整理成 Marp 簡報與講稿草稿；簡報內容與截圖位置由我檢查與調整。`index.md` 與資料夾結構依 repo 模板整理（AI 協助調整，請我再確認）。

## 重點整理

- [導讀簡報（HTML）](slides.html)：90 分鐘讀書會版簡報，由 [`DeepResearch-Source-Edition/slides.md`](DeepResearch-Source-Edition/slides.md) 產生，主題涵蓋 RAG/索引、Agentic RAG 與 Harness、OpenScholar / RLER / AgentIR、以及評估與假設驅動調查。
- [簡報原始檔（Marp Markdown）](DeepResearch-Source-Edition/slides.md)：可用 Marp 重新編輯與匯出。
- [讀書會整理稿](deep-research-study-group-report-v2.md)：較完整的文字整理版本，作為簡報內容的來源與補充。

### 這個單元在學什麼

（以下為整理稿重點，AI 協助彙整，請以原始教材與論文為準）

- RAG 從單次檢索走向模組化與 Agentic RAG：先解決找得到、找得準，再讓代理決定何時檢索、何時重搜、何時停止。
- Deep Research 不只是問答，而是知識策展：代理要能規劃、使用工具、保留脈絡、與人協作，並產出可追溯的長文研究結果。
- 訓練與檢索要一起看：OpenScholar 示範研究系統設計；RLER 示範長文研究的動態評分準則；AgentIR/DR-Synth 示範讓檢索器理解當前推理。
- 評估不能只看最終答案：要同時看搜尋複雜度、領域專業性、長文品質、引用支持度，並警惕引用不支持、基準飽和與搜尋時資料污染。

## 我的理解與疑問

<!-- 這一段請自己寫 -->

## 延伸閱讀

（AI 協助整理，請再確認內容與連結）

- [RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval](https://arxiv.org/abs/2401.18059)：用分群與遞迴摘要建立樹狀索引，補足傳統 chunk 檢索在跨段落、跨主題問題上的全局視野。
- [Late Chunking: Contextual Chunk Embeddings Using Long-Context Embedding Models](https://arxiv.org/abs/2409.04701)：先讓長上下文模型讀完整篇，再做 chunk pooling，保留區塊中的指代與局部語境。
- [STORM / Co-STORM（Stanford CS224V）](https://cs224v.stanford.edu/)：前者用多視角與模擬對話生成有引用的長文，後者把人放進研究過程，讓探索方向可即時修正。
- [DR Tulu / RLER（CMU 11-768 Section 03）](https://www.cmu-agents.com/)：用演化式 rubrics 評估長文研究軌跡，處理開放式研究任務沒有單一標準答案的問題。
- [DR-Synth / AgentIR（CMU 11-768 Section 04）](https://www.cmu-agents.com/)：把代理當前推理納入檢索，讓 retriever 不只看 query 字串，也看「現在這一步要找什麼證據」。
