# 深度研究代理：知識策展、模型訓練與嚴謹評估（v2 修訂版）

現代大型語言模型（LLM）正從單純依賴參數記憶的問答工具，演進為能夠自主規劃、多輪檢索、跨文件綜合並產出附帶引用長文的**深度研究代理（Deep Research Agents）**。要理解這套技術棧的全貌，必須同時掌握底層的檢索索引優化、中層的代理架構（Harness）設計與人機協作、以及上層的強化學習訓練與嚴謹評估機制。

本分享報告整合了兩門頂尖大學課程簡報與兩篇核心檢索論文，依循**「底層檢索、重排與索引 → Agentic RAG、Harness 架構與人機協作 → 模型訓練與推理檢索 → 嚴謹評估與假設檢驗」**的四段式脈絡編排，適合作為 90 分鐘技術讀書會的完整研讀教材。下表彙整五份原始教材的定位與本報告各章節的對應關係，方便讀者在閱讀時快速回溯原文。

| 教材代稱 | 原始教材與作者／機構 | 在技術棧中的定位 | 對應本報告章節與原文主要出處 |
| :--- | :--- | :--- | :--- |
| **Stanford CS329Z** | *CS 329Z: Engineering AI Agents — RAG + Agents*（Diyi Yang） | 檢索基礎、重排、評估與 Agentic RAG 起點 | 第 1.1–1.4 節、第 2.1 節（Why RAG、Pipeline、Indexing、Retrieval、Agentic RAG、Failure modes） |
| **Late Chunking** | *Late Chunking: Contextual Chunk Embeddings Using Long-Context Embedding Models*（Günther et al., arXiv 2024） | 索引層語境保留優化 | 第 1.3 節（Section 1–5、Algorithms 1–2、Tables 1–6、Figures 1–4、Appendix A.1–A.2） |
| **RAPTOR** | *RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval*（Sarthi et al., ICLR 2024） | 索引層全局階層組織 | 第 1.3 節（Section 1–5、Figures 1–4、Tables 6 & 8、Appendix B, E, F, G, I） |
| **Stanford CS224V** | *CS 224V: Knowledge Curation (Deep Research Agents)*（Yucheng Jiang, Harshit Joshi, Priyank Shethia, Monica Lam） | Harness 設計空間、STORM/Co-STORM 與評估框架 | 第 2.2–2.5 節、第 4 章（Part 1–4、Appendix A1–A12） |
| **CMU 11-768** | *11-768: Deep Research Agents — Tasks, Benchmarks, and Methods*（Akari Asai） | 基準測試、RL 訓練與檢索協同 | 第 3 章與第 4.1–4.2 節（Section 01–04） |

---

## 1. 技術地基：RAG 管線、檢索與重排、評估指標及索引優化

### 1.1 RAG 的演進脈絡與基礎架構

依賴純參數記憶的 LLM 在面對即時變動的資訊（例如「這週哪個助教時段人最少？」）或企業內部私有文件時，容易產生過時或憑空捏造的回答。**檢索增強生成（Retrieval-Augmented Generation, RAG）** 透過在推論時即時從外部資料庫檢索相關文件並放進提示詞，為系統帶來兩大關鍵優勢：**動態性（Dynamic）**，可隨時新增或更新文件而無需重新訓練模型；以及**可解釋性（Interpretable）**，模型能產出指向檢索文件的引用標記，方便人類查核驗證（見 **Stanford CS329Z**「Why Retrieval?」與「Using Retrieval to Overcome LMs’ Shortcomings」單元）。

在經典的 RAG 架構（Lewis et al., 2020/2021）中，系統由兩個核心模組組成：一個負責找資料的**非參數化檢索器（Retriever）** $p(z|x)$，以及一個負責讀資料並寫答案的**參數化生成器（Generator / Reader）** $p(y|x, z)$。系統透過邊際化（marginalize）前 $K$ 筆檢索結果來產出最終答案：

$$p(y|x) \approx \sum_{z \in \text{top-}K} p(z|x)p(y|x, z)$$

其中生成方式可分為兩種：**RAG-Sequence** 先挑出一份最相關的文件，並據此生成完整回答；**RAG-Token** 則在生成每一個字（Token）時都重新挑選對應的支持文件（見 **Stanford CS329Z**「Deep Dive into RAG」單元）。隨著實務需求變得複雜，RAG 管線也歷經了三階段演進（Gao et al., 2024）：

1. **Naive RAG（基礎線性管線）**：遵循「文件切塊建立索引 → 檢索前 $K$ 筆 → 拼接提示詞 → 凍結的 LLM 生成」的單向線性流程。
2. **Advanced RAG（進階前後處理）**：在檢索**前**加入查詢路由（Routing）、查詢重寫（Rewriting）與擴展（Expansion）；在檢索**後**加入重排序（Rerank）、摘要壓縮（Summary）與多路融合（Fusion），提升送進 LLM 的上下文品質。
3. **Modular RAG（模組化組合）**：將管線拆解為可自由編排的獨立功能模組（Search、Predict、Fusion、Memory、Demonstrate、Routing、Rewrite、Retrieve、Rerank、Read），衍生出如 DSP 與 ITER-RETGEN 等可反覆檢索與閱讀的迴圈模式（見 **Stanford CS329Z**「Different Variants of RAG」單元）。

> **原文出處對照（第 1.1 節）**
> 本節內容對應 **Stanford CS329Z (`lecture03.pdf`)** 前半部投影片：「Why Retrieval?」、「Using Retrieval to Overcome LMs’ Shortcomings」、「Deep Dive into RAG」及「Different Variants of RAG (Gao et al., 2024)」。

---

### 1.2 檢索器、重排序（Rerank）與評估指標詳解

對初學者而言，RAG 最核心的工程問題是：**「如何從數百萬份文件中，又快又準地挑出最相關的幾段話？」** 這涉及兩階段的「粗排（Retrieval）＋ 精排（Reranking）」設計，以及對應的量化評估指標。

#### 一、第一階段：快速召回（Sparse, Dense 與 Hybrid Search）

在面對整個資料庫進行大規模搜尋時，速度是首要考量：

* **稀疏檢索（BM25 / TF-IDF）**：基於「字詞重疊」計算分數。它透過逆向文件頻率（IDF）降低常見停用詞的權重，並透過詞頻飽和參數 $k_1$ 與文件長度歸一化參數 $b$ 避免長文件佔便宜（見 **Stanford CS329Z**「BM25」單元）。BM25 查詢速度極快（約 **62 ms**），非常擅長捕捉**精確字面資訊**（如錯誤代碼 `ERR_504`、產品型號、人名），但無法理解同義詞改寫（例如搜尋「筆電過熱」卻找不到寫著「筆記型電腦散熱不良」的文件）。
* **稠密雙編碼器（DPR / Bi-encoder）**：將「查詢」與「文件段落」**分別**透過 BERT 等編碼器壓縮成單一向量，並預先將所有段落向量存入向量資料庫（常搭配 **HNSW** 多層圖索引加速近似最近鄰搜尋，透過跨群集連結避免搜尋陷入局部最優）。查詢時只需將問題編碼成一個向量，計算內積相似度 $p(z|x) \propto \exp(\mathbf{d}(z)^\top \mathbf{q}(x))$，延遲僅**數十毫秒**。透過對比學習（使用批次內負樣本與 BM25 困難負樣本），僅需約 **1,000 組 QA 配對**即可在 5 個測試資料集中的 4 個超越 BM25（**Stanford CS329Z**「DPR」單元）。缺點是壓縮成單一向量後容易遺漏罕見的精確字面詞彙。
* **混合搜尋與倒數排名融合（Hybrid Search + RRF）**：由於 BM25 與稠密向量檢索的失效模式剛好互補，實務上常同時執行兩種檢索，並以**倒數排名融合（Reciprocal Rank Fusion, RRF）** 合併兩張名次清單（常設常數 $k=60$）：
  $$\text{RRF}(d) = \sum_{r \in R} \frac{1}{k + \text{rank}_r(d)}$$
  RRF 的好處在於只看「名次」而不看原始分數，因此完全無需針對不同語料庫調整分數尺度，即可穩健結合多種檢索器。

#### 二、第二階段：為何需要重排序（Rerank）？Bi-encoder vs. Cross-encoder vs. ColBERT

既然 Bi-encoder 這麼快，為什麼 Advanced RAG 還要在檢索之後多加一道 **Rerank（重排序）**？關鍵在於**「精準度與運算速度的物理權衡」**：

1. **Bi-encoder（雙編碼器，適合粗排）**：查詢與文件在編碼過程中「互不見面」，各自算完單一向量後才做內積。這讓文件可以預先離線編碼，但缺點是查詢中的每個字無法與文件中的每個字進行細粒度比對。
2. **Cross-encoder（交叉編碼器，適合精排 Rerank）**：將查詢與候選段落**拼接在一起**同時輸入同一個 Transformer 模型（如 BERT），讓查詢的每個字與段落的每個字進行**全注意力（Full Attention）交互**，最後直接輸出一個相關性分數（Humeau et al., 2020）。
   * **為什麼不能只用 Cross-encoder？** 因為每當使用者輸入一個新問題，系統都必須把問題和文件重新拼接算一次，完全無法預先離線索引。測試數據顯示，BERT-base Cross-encoder 評估 1,000 篇段落就需要高達 **10,700 ms（超過 10 秒）**，根本無法掃描百萬級資料庫。
   * **實務標準作法（Two-stage Pipeline）**：先用快速的 BM25 / DPR（或 Hybrid）在幾十毫秒內從百萬文件中撈出前 50–100 篇候選段落（**追求高召回率**），再交給 Cross-encoder 對這少數候選名單進行 Rerank，挑出最精準的前 5–10 篇送給 LLM（**追求高精準度**）。
3. **ColBERT（延遲交互 Late Interaction，介於兩者之間）**：為了解決單一向量資訊損失與 Cross-encoder 太慢的兩難，ColBERT（Khattab & Zaharia, 2020）在離線時為文件的**每一個 Token** 都保留獨立向量；查詢時才計算查詢每個 Token 與文件所有 Token 的最大相似度總和（**MaxSim**）：
   $$S_{q,d} = \sum_{i \in q} \max_{j} \mathbf{q}_i \cdot \mathbf{d}_j$$
   ColBERT 端對端檢索延遲約 **458 ms**（若僅用於 Rerank 僅需 **61 ms**），在維持接近 Cross-encoder 精準度的同時保有可擴展性，但代價是索引體積大幅膨脹（需儲存每個 Token 的向量而非每份文件一個向量）。

下表總結了 **Stanford CS329Z**「Fast vs Slow Retrievers」單元的完整對比：

| 檢索／重排架構 | 離線預計算內容 | 查詢延遲（參考基準） | 核心優勢（Wins on） | 主要限制（Breaks on） |
| :--- | :--- | :--- | :--- | :--- |
| **BM25（稀疏檢索）** | 倒排索引 | **62 ms**（極快） | 精確字面匹配：ID、專有名詞、錯誤代碼 | 無法處理同義詞與語意改寫 |
| **DPR（Bi-encoder 雙編碼）** | 每段一個向量 | **數十 ms**（極快） | 大規模語料庫的語意相似度搜尋 | 容易遺漏罕見字詞；需要配對訓練資料 |
| **ColBERT（延遲交互）** | 每個 Token 一個向量 | **458 ms**（端對端）／**61 ms**（重排） | 兼具大規模檢索與 Token 層級細粒度比對 | 索引儲存空間龐大 |
| **Cross-encoder（交叉編碼）** | 無（無法預先編碼） | **10,700 ms**（每千段，極慢） | 針對少數候選清單（Shortlist）提供最高重排精準度 | 無法直接掃描整個資料庫 |

#### 三、如何量化評估檢索器？五大核心指標詳解

在調整切塊大小、切換檢索模型或決定是否加上 Reranker 時，工程師必須依賴客觀指標來判斷檢索是否變好。**Stanford CS329Z**「Scoring a Retriever」單元定義了五個最核心的指標（設 $Q$ 為測試問題集合，$R_q$ 為問題 $q$ 的標準答案文件集合，$\text{Top}_k(q)$ 為系統回傳的前 $k$ 筆結果）：

1. **Hit@k（命中率）**：只要前 $k$ 筆結果中**至少包含 1 份**正確文件就算 1 分，否則 0 分。這是最寬鬆的指標，完全不在乎正確文件排在第 1 名還是第 $k$ 名。
   $$\text{Hit@}k = \frac{1}{|Q|} \sum_{q \in Q} \mathbb{1}\left( R_q \cap \text{Top}_k(q) \neq \emptyset \right)$$
2. **Failed@k（失敗率）**：前 $k$ 筆結果中**完全找不到任何**正確文件的問題比例，剛好等於 $1 - \text{Hit@}k$。這能直接告訴你「有多少比例的問題連檢索這關都沒過，LLM 絕對答不出來」。
   $$\text{Failed@}k = \frac{1}{|Q|} \sum_{q \in Q} \mathbb{1}\left( R_q \cap \text{Top}_k(q) = \emptyset \right) = 1 - \text{Hit@}k$$
3. **Recall@k（召回率）**：前 $k$ 筆結果找出了「所有應該找的正確文件」中的多少比例。當一個問題需要多份文件拚湊答案（Multi-hop）時，只看 Hit@k 不夠，必須看 Recall@k 確保證據沒有漏掉。
   $$\text{Recall@}k = \frac{1}{|Q|} \sum_{q \in Q} \frac{|R_q \cap \text{Top}_k(q)|}{|R_q|}$$
4. **MRR@k（Mean Reciprocal Rank，平均倒數排名）**：只看**第一份正確文件出現的名次** $\text{rank}_q$ 並取倒數（第 1 名得 1 分、第 2 名得 0.5 分、第 3 名得 0.33 分，不在前 $k$ 名則為 0 分）。非常適合用來衡量 Reranker 是否成功把唯一關鍵證據推到最前面。
   $$\text{MRR@}k = \frac{1}{|Q|} \sum_{q \in Q} \frac{1}{\text{rank}_q}$$
5. **nDCG@k（Normalized Discounted Cumulative Gain，歸一化折損累計增益）**：最細緻的排序指標，同時考量**「文件相關性可以分等級（例如非常相關=2、部分相關=1、無關=0）」**以及**「排在越後面價值要折損（除以 $\log_2(i+1)$）」**，最後除以理想完美排序的分數（$\text{IDCG}_q@k$）將結果歸一化到 0–1 之間：
   $$\text{DCG}_q@k = \sum_{i=1}^{k} \frac{\text{rel}_{q, i}}{\log_2(i + 1)}, \quad \text{nDCG@}k = \frac{1}{|Q|} \sum_{q \in Q} \frac{\text{DCG}_q@k}{\text{IDCG}_q@k}$$

> **選用指標的實務直覺**：在建立 **第一階段粗排（Retriever）** 時，重點在於「別漏掉答案」，應優先看 **Recall@k** 與 **Failed@k**（確保 $k=50$ 或 $100$ 時盡量不錯過）；而在評估 **第二階段精排（Reranker）** 時，重點在於「把最準的證據排到 Top 3–5 讓 LLM 看到」，此時應優先看 **MRR@k** 與 **nDCG@k**。

> **原文出處對照（第 1.2 節）**
> 本節內容出自 **Stanford CS329Z (`lecture03.pdf`)**「HNSW」、「BM25」、「DPR」、「Scoring a Retriever: Hit@k, Failed@k, nDCG@k」、「Scoring a Retriever: MRR@k, Recall@k」、「Hybrid Search and Reciprocal Rank Fusion」、「Cross-Encoders and Reranking」、「Late Interaction / ColBERT」及「Fast vs Slow Retrievers」。

---

### 1.3 索引層進階優化：Late Chunking 與 RAPTOR / GraphRAG

即使具備優秀的檢索器與重排器，傳統 RAG 在「切塊建立索引（Indexing）」階段仍會遭遇兩大瓶頸：一是切太小導致**失去上下文指代（局部語境斷裂）**，二是缺乏**跨段落的全局視野**。以下兩篇論文分別從不同維度給出解法（均收錄於 **Stanford CS329Z** 索引單元）：

#### 一、保留局部語境的低成本方案：Late Chunking

傳統切塊（Naive Chunking）先將文件切成 100–500 Tokens 的小塊再分別編碼。以 **Late Chunking** 論文開頭的維基百科「Berlin」條目為例：第一句提到「Berlin is the capital...」，但第二、三句只寫了「**Its**...」與「**The city**...」。單獨編碼第二、三句時模型根本看不到「Berlin」，導致它們與查詢「Berlin」的餘弦相似度大幅跌落至 **0.7084** 與 **0.7535**（**Late Chunking** Section 1, Figure 1 & Table 1）。

為解決此問題，Anthropic 曾提出 **Contextual Retrieval**：索引前呼叫 LLM（如 Claude 3 Haiku）閱讀全文並為每個切塊生成 50–100 Tokens 的背景前綴，再結合向量與 TF-IDF 混合檢索（**Stanford CS329Z**「Contextual Retrieval」）。但對語料庫每個切塊呼叫一次 LLM 的成本極高。

**Late Chunking**（Günther et al., arXiv 2024）反轉了「切塊」與「編碼」的順序（Section 3, Figure 2 & Algorithm 1）：
1. **計算邊界但不切斷**：先決定每個區塊的字元範圍。
2. **整篇送入長上下文嵌入模型**：將全文（如支援 8,192 Tokens 的 `jina-embeddings-v2-small`）一次輸入 Transformer，讓每個 Token 透過 Self-Attention 吸收全文語境。
3. **後置池化（Late Pooling）**：在最後 Mean Pooling 階段才依照區塊邊界將對應的 Token 向量取平均，產出區塊向量。

結果顯示，上述「Its...」與「The city...」的相似度立刻躍升至 **0.8249** 與 **0.8498**。在虛擬財報測試中（Table 4），針對不含公司名的目標句「It highlighted a 3% revenue growth...」，Late Chunking 取得 **0.8516**，幾乎追平使用 Claude 3 Haiku 生成前綴的 Contextual Embedding（**0.8590**），卻完全省去 LLM 成本。在 BeIR 四個資料集的平均 nDCG@10 上，句界切塊提升 **3.63%** 相對幅度（Table 2）。對於超過 8,192 Tokens 的超長文件，論文亦提出搭配重疊視窗的 **Long Late Chunking**（Section 3.1 & 4.3, Figure 4）與 **Span Pooling** 微調（Section 3.2 & 4.4）；但同時指出其失效邊界：在合成的「大海撈針（Needle-8192）」搭配大尺寸切塊時，由於針周圍全是無關雜訊，引入全文上下文反而稀釋訊號（Section 4.2, Figure 3）。

#### 二、建構全局階層的樹狀索引：RAPTOR 與 GraphRAG

面對需要綜觀整本書或跨越多個遠距章節的**主題式問題**（如「《灰姑娘》的核心主題是什麼？」），僅靠底層切塊依然不足。**RAPTOR**（Sarthi et al., ICLR 2024）提出由下而上建構階層樹狀索引（Section 3, Figure 1）：
1. **葉節點**：將語料切為保留完整句子的 100-Token 短段落，以 SBERT 編碼。
2. **語意分群與遞迴摘要**：依據語意相似度（而非僅看相鄰順序，見 Appendix B）進行分群，由 LLM 為每個群集生成摘要並重新編碼為父節點，反覆執行直到無法再分群。
3. **Collapsed Tree 跨層檢索**：推論時將整棵樹的所有層級節點攤平在同一層直接計算餘弦相似度（2,000 Tokens 上限約等同檢索前 20 節點），表現優於逐層遍歷（Tree Traversal，Figure 3）。

實證上，RAPTOR 搭配 GPT-4 在 **QuALITY** 基準上提升 **20%** 絕對準確率（Abstract）；在 QuALITY 消融實驗（Table 8）中，僅查葉節點準確率為 57.9%，查詢全樹 3 層則躍升至 **73.68%**；且在三大資料集中有 **18.5% 至 57%** 的檢索結果來自高層摘要節點（Appendix I）。此外，**Stanford CS329Z** 亦介紹了 **GraphRAG**（Edge et al., 2024）：透過 LLM 抽取實體與關係建立知識圖譜，經社群偵測生成社群摘要，特別適合跨大規模語料庫的全局性總結。

> **原文出處對照（第 1.3 節）**
> 本節內容出自 **Late Chunking (`arXiv:2409.04701`)**（Sections 1–4, Tables 1–4, Figures 1–4）、**RAPTOR (`ICLR 2024`)**（Sections 1–4, Figures 1–4, Tables 6 & 8, Appendix B, E, I），以及 **Stanford CS329Z (`lecture03.pdf`)**「Contextual Retrieval」、「RAPTOR」與「GraphRAG」投影片。

---

### 1.4 傳統 RAG 的瓶頸：九大工程失效模式

儘管具備了混合檢索、Cross-encoder 重排與進階索引，單次檢索的靜態 RAG 管線在真實系統中仍有許多脆弱之處。**Stanford CS329Z** 在「Issues with RAG (Failure Modes)」單元中，將工程實務最常遇到的地雷歸納為三大面向共九項失效模式：

* **檢索端（Retrieval-side）**：（1）**召回上限（Recall ceiling）**——底層檢索漏掉關鍵證據，上層模型再強也無米可炊；（2）**過時索引（Stale index）**——原始文件已更新但向量索引未同步；（3）**權限洩漏（Permission leak）**——檢索出當前使用者無權存取的機密內容。
* **閱讀端（Reader-side）**：（4）**迷失在中間（Lost in the middle）**——LLM 對長上下文中間位置的證據存在位置偏誤，容易忽略夾在中間的關鍵段落；（5）**干擾資訊（Distraction）**——檢索到語意相似但實質無關的雜訊誤導模型；（6）**證據衝突（Evidence conflict）**——不同來源之間或外部證據與模型自身知識互相矛盾。
* **迴圈端（Loop-side，當進入多輪代理時）**：（7）**錯誤累積（Compounding error）**——早期步驟的誤判會污染後續所有搜尋方向；（8）**缺乏停止規則（No stopping rule）**——系統不知道何時證據已足而陷入無限搜尋或成本失控；（9）**提示詞注入（Prompt injection）**——檢索回來的外部網頁夾帶惡意指令，劫持模型行為。

正因為靜態單次 RAG 無法動態彌補召回缺口或處理多步複雜問題，我們才需要進一步把「檢索」交給代理來自主決策，這也正是接下來第二模組的核心主題。

> **原文出處對照（第 1.4 節）**
> 本節內容出自 **Stanford CS329Z (`lecture03.pdf`)**「Issues with RAG (Retrieval-side / Reader-side / Loop-side)」投影片。

---

## 2. 從 Agentic RAG 到深度研究代理：Harness 設計、STORM 與 Co-STORM

### 2.1 起點：Agentic RAG — 把檢索變成代理的自主決策

傳統 RAG（包含上述所有索引與重排優化）都有一個共同限制：**管線是寫死的，系統無法自主決定「是否需要檢索」、「接下來該問什麼查詢」以及「何時資訊已經足夠可以停止」**（見 **Stanford CS329Z**「Agentic RAG: Retrieval inside the Loop」單元）。

**Agentic RAG** 的核心思想是「把檢索變成代理（Agent）可以主動呼叫的動作」，讓模型在推論迴圈中動態做三個決定：（1）直接回答還是觸發檢索；（2）要發送什麼查詢詞；（3）回傳的結果是否夠好、需不需要重搜。**Stanford CS329Z** 介紹了三條代表性路線：

1. **Self-RAG（按需檢索與自我批判）**：模型在生成過程中會自行判斷何時輸出 `[Retrieve]` 標記觸發檢索，接著針對多筆檢索結果平行生成候選段落，並透過自我批判標記（評估相關性 Relevant/Irrelevant 與證據支持度 Supported/Partially）擇優繼續生成。
2. **CRAG（Corrective RAG, Yan et al., 2024，檢索評估與修正）**：在檢索與生成之間加入獨立的「檢索評估器（Retrieval Evaluator）」，將找回的文件分為 **Correct**、**Ambiguous** 或 **Incorrect**。若正確則將文件拆解過濾雜訊（Knowledge Refinement）；若錯誤或模糊則重寫查詢並轉向網頁搜尋（Knowledge Searching）補強外部證據。
3. **Search-R1（Jin et al., 2025，以強化學習訓練搜尋策略）**：透過強化學習（PPO 或 GRPO）直接訓練模型的整個多輪推理軌跡，強制模型遵守 `<think>`（思考缺口）→ `<search>`（呼叫搜尋引擎）→ `<information>`（接收結果）的循環，直到證據充足才輸出 `<answer>`。在 Qwen2.5-7B-Base 上，Search-R1 在七項一般與多跳問答基準的平均分達到 **0.431**，顯著超越標準單次 RAG 的 **0.304**。

> **原文出處對照（第 2.1 節）**
> 本節內容出自 **Stanford CS329Z (`lecture03.pdf`)**「Agentic RAG: Retrieval inside the Loop」、「SELF-RAG」、「CRAG (Yan et al., 2024)」與「Search-R1 (Jin et al., 2025)」。

---

### 2.2 任務升級：從「問答」跨向「知識策展」與 Harness 設計空間

雖然 Agentic RAG 能透過多輪搜尋解決複雜的單一問答，但當目標變成「針對一個陌生領域撰寫完整研究報告」時，問題本質發生了根本變化。**Stanford CS224V** 開宗明義將人類的資訊需求劃分為三個層次（Adapted from Yijia Shao’s presentation）：

1. **Access（問答）**：處理「已知的未知（Known unknowns）」，使用者已經知道自己想問什麼（如 Agentic RAG 所解決的問題）。
2. **Curate（知識策展 — 今日深度研究代理的核心）**：處理「未知的未知（Unknown unknowns）」，面對陌生領域時，使用者往往**連該問什麼問題都不知道**，代理必須自主決定要探索哪些面向、如何組織結構並寫出附帶引用的長文報告。
3. **Discover（知識發現）**：處理「真實的未知（Real unknowns）」，即尚未存在於現有文獻中的全新發現。

#### 一、什麼是 Agent Harness（代理框架）？

在討論具體的深度研究系統（如 STORM 或 OpenAI deep research）之前，**Stanford CS224V（Part 1）** 特別釐清了現代代理工程的核心概念——**Harness（代理框架／外部腳手架）**。依據 Databricks（2026 年 6 月）的定義：

> *「AI Agent Harness 是包覆在大型語言模型（LLM）周圍的軟體基礎設施，使模型能真正針對任務採取行動，而不只是被動回覆提示詞。」*

簡而言之，**Model（推理與決策的大腦）＋ Harness（工具、記憶、沙盒、護欄等身體部位）＝ Agent**。一個完整的 Harness 包含八個積木元件：**系統提示詞（System prompts）、工具（Tools）、沙盒（Sandboxes）、檔案與儲存（Files and storage）、記憶與上下文（Memory and context）、回饋與自我檢查（Feedback and self-checks）、護欄與人工審批（Guardrails and approvals）、以及可觀測性與日誌（Observability and logs）**。

#### 二、研究代理的五大設計選擇與四種 Harness 典範

**Stanford CS224V（Part 1）** 指出，所有研究代理都共享「Plan → Search → Read → Reflect（缺了什麼？）→ Write & cite」的基本循環，而區分彼此差異的則是五項核心設計選擇：**編排（Orchestration）、廣度（Breadth）、深度（Depth）、記憶（Memory）與合成（Synthesis）**。

其中最關鍵的軸線是**編排（誰決定下一步？）**，對應到四種截然不同的 **Harness 設計典範**——從左側的「程式碼寫死流程」，一路演進到右側的「模型自主決定每一步」：

| Harness 類型（代表系統） | 誰決定下一步？（Who decides） | 程式碼固定了什麼？（Code fixes） | 核心能力存在哪裡？（Skill lives in） | 如何改進系統？（Improve by） |
| :--- | :--- | :--- | :--- | :--- |
| **1. 固定管線 Fixed pipeline**（STORM, 2024） | **我們的程式碼**：依固定階段執行 | 各個研究階段與執行順序 | 提示詞（Prompts）與管線流程設計 | 優化提示詞（如使用 DSPy） |
| **2. 規劃者＋工作者 Planner + workers**（Anthropic Research, 2025） | **主導模型**負責規劃；**子代理**負責執行 | 角色分工：主導者、工作者、引用員 | 提示詞，加上強大的基礎模型 | 改進任務委派（Delegation）與工具設計 |
| **3. 訓練型代理 Trained agent**（OpenAI DR, Kimi, 2025） | **模型本身**決定每一步 | 極簡迴圈：搜尋、開啟網頁、回答 | **模型權重**（透過強化學習訓練） | 在更難的任務上進行更多 RL 訓練 |
| **4. 通用框架 General harness**（Claude Agent SDK, 2025） | **模型本身**決定每一步 | 通用型迴圈：工具、檔案系統、子代理 | 通用強模型 ＋ 通用執行迴圈 | 提供更好的工具與上下文工程 |

從上表可以清楚看出 **Harness 設計的演進趨勢**：越往下（往模型自主移動），程式碼寫死的規則越來越少，核心研究技能從「人寫的提示詞與管線」轉移進了「模型的權重」或「通用的工具迴圈」；系統變得更有適應力，但也變得更難預測、Token 消耗大幅攀升。

#### 三、長程研究的兩大工程實證：多代理平行化與記憶瓶頸

在 Harness 設計中，**廣度成本**與**記憶管理**是最關鍵的工程權衡：
* **多代理平行編排的效益與代價**：Anthropic（2025 年 6 月）的「Lead researcher + 3–5 個平行 Subagents + Citation agent」架構，在內部研究評估中比單一代理高出 **90.2%**，但代價是消耗約一般對話 **15 倍**的 Token 數量。Appendix A3 建議必須明確教導子代理目標與邊界，並依問題難度縮放規模（事實查核 1 個代理 3–10 次呼叫；比較任務 2–4 個子代理各 10–15 次；複雜研究 10 個以上子代理）。
* **記憶瓶頸的五種解法**：長程執行時上下文視窗永遠不夠用，主流 Harness 採用五種記憶策略：（1）**壓縮（Compaction）**，摘要舊對話；（2）**外部記憶（External memory）**，將大綱與筆記寫入外部檔案（如 STORM）；（3）**子代理隔離（Subagents）**，在獨立視窗探索後只回傳摘要；（4）**重置與折疊（Resets and folding）**，丟棄或折疊過時的龐大工具輸出；（5）**內化訓練（Train it in）**，讓模型學會保留關鍵資訊。在同款模型（Kimi K2.5）測試 BrowseComp 時，有良好的上下文管理可達 **78.4%**，若退化為單一上下文代理或缺乏丟棄機制則會驟降至 **60.6%** 甚至 **51.4%**。

> **原文出處對照（第 2.2 節）**
> 本節內容出自 **Stanford CS224V (`I-DeepResearch.pdf`)** 開場「Three levels of information needs」及 Part 1（「What is a research agent?」、「The design space: five choices」、「Orchestration: from code to model」、「What is a harness?」、「Four kinds of harnesses」、「Anthropic multi-agent research system」、「Memory: context is the bottleneck on long runs」）與 Appendix A3。

---

### 2.3 固定管線 Harness 經典：STORM 如何解決廣度與深度瓶頸

理解了上述的 Harness 框架後，我們就能清楚看懂 **STORM**（Shao et al., NAACL 2024）的定位：**它是 2024 年 2 月首個開源的深度研究系統，屬於典型的「固定管線（Fixed pipeline）Harness」**——在程式碼中明確切分「寫前研究（Pre-writing）」與「正式撰寫（Writing）」兩個階段（見 **Stanford CS224V** Part 1「STORM’s choices」）。

STORM 要解決的核心痛點是「提問瓶頸（The question bottleneck）」：如果只對同一個 LLM 下提示詞「請針對 2022 冬季奧運開幕式提出 30 個問題」，模型往往只會從單一視角問出重複且膚淺的問題（例如舉辦時間、地點、國家數）。單純增加採樣次數既無法拓展**廣度**，也無法挖掘**深度**。STORM 為此設計了兩項核心機制：

1. **廣度解法 — 多元視角（Multi-perspectives）**：先搜尋與主題相關的維基百科條目，從中歸納出不同角色的關注重點（例如典禮總監關注舞台製作、外交記者關注進場順序、文化學者關注象徵意義），讓系統分別站在不同專家視角提問，系統性覆蓋「未知的未知」。
2. **深度解法 — 模擬對話（Simulated conversations）**：許多深層追問必須在「讀完前一個回答後」才會浮現（例如先得知「各國依漢字筆畫順序進場」，才能追問「具體是哪種筆畫規則決定的？」）。STORM 讓一個扮演「維基百科寫作者」的代理與多個「領域專家」代理進行多輪模擬對話：寫作者負責閱讀並追問，專家負責拆解查詢、搜尋網頁、過濾並合成答案。
3. **記憶與合成 — 大綱＋參考資料池（Outline + Reference pool）**：所有對話中引用的來源會統一存入「參考資料池」，系統據此先擬定階層式大綱（每個章節都直接綁定對應的來源編號），最後再逐節撰寫並附上引用。在合成策略上，STORM 的大綱一旦進入撰寫階段即固定（相較之下，後來的 Alibaba **WebWeaver** 允許大綱與搜尋雙向動態修改，Google **TTD-DR** 則先寫完整草稿再每輪搜尋修訂）。

在 FreshWiki 基準測試的消融實驗中（**Stanford CS224V** Part 1 & Appendix A1），移除「多元視角」會使實體召回率（Entity recall）下降 **3.2** 個百分點；移除「模擬對話」更會使大綱標題召回率下降 **4.0**、實體召回率重挫 **6.6** 個百分點。STORM 與 Co-STORM 自開源以來已累積超過 **100 萬**使用者、生成 **140 萬**篇文章並獲得 **30.8K** GitHub Stars（截至 2026 年 9 月），成為 LangGraph 官方教學與多數研究論文的標準基準（Appendix A2）。

> **原文出處對照（第 2.3 節）**
> 本節內容出自 **Stanford CS224V (`I-DeepResearch.pdf`)** Part 1（「Breadth and depth: the question bottleneck」、「STORM’s choices: pre-writing, then writing」、「Depth: simulated conversations」、「Memory: an outline plus a reference pool」、「Synthesis: when can the outline change?」）及 Appendix A1–A2。

---

### 2.4 人機協作的混合主動模式：Co-STORM 與檢查點引導

STORM 雖然能自動生成高品質的維基式長文，但團隊在訪談真實使用者後發現一個根本問題：**「一次性生成的靜態報告（One-shot report）無法滿足人類不斷演變的研究目標」**。使用者在閱讀過程中會不斷產生新想法：「我對這個連結很好奇想深挖」、「我也想知道這個相關主題能否加進來」。

因此，**Stanford CS224V（Part 2）** 將視角從「系統內部設計」轉向「**人機協作設計空間（Humans in the loop）**」，提出三個設計維度：
* **主動權（Initiative）**：誰決定接下來探索什麼？（傳統聊天機器人全由人類問，容易漏掉未知的未知；全自動報告全由代理問，卻無法跟隨人類的即時興趣。）
* **可視性（Visibility）**：代理工作時，人類看得到什麼？（看不見過程就無法中途引導。）
* **目標（Goal）**：人類最後帶走了什麼？（只讀現成報告容易造成淺層學習，難以內化。）

**Co-STORM**（Jiang et al., EMNLP 2024）便是基於這三個維度設計的**混合主動（Mixed-initiative）圓桌討論系統**：

1. **專家圓桌＋主持人機制（Mixed Initiative）**：系統模擬多位不同視角的**專家代理（Experts）**圍繞主題進行有檢索依據的對話，人類使用者可以像在研討會旁聽一樣先觀察，並在任何一輪隨時插話接管話題。為防止專家代理陷入同溫層或越問越窄，系統特別配置了一位**主持人（Moderator）**：當連續兩輪專家只回答既有問題而沒有新方向時，主持人會主動拋出「尚未被討論、但與主題相關且具意外性」的新事實。挑選該事實的評分公式同時權衡主題相關性與對當前問題的新穎度（設定 $\alpha = 0.5$）：
   $$\text{score}(i) = \cos(i, t)^\alpha \cdot (1 - \cos(i, q))^{1-\alpha}$$
   其中 $i$ 為未使用的檢索事實、$t$ 為主題、$q$ 為檢索出該事實的問題。消融實驗（Appendix A4）證明，移除主持人會導致報告深度（Depth）與新穎度（Novelty）出現最大幅度的滑落。
2. **動態心智圖（Live Mind Map Visibility）**：系統將共享討論的內容即時「插入並重組」為一張動態成長的心智圖。使用者不需從頭爬梳冗長對話紀錄就能一眼掌握全貌，並可隨時一鍵將心智圖轉化為完整報告。

在人類評估實驗中，**78%** 的受試者偏好 Co-STORM 勝過傳統 RAG 聊天機器人（9 名受試者），**70%** 偏好 Co-STORM 勝過傳統搜尋引擎（10 名受試者）；在 1–5 分的「資訊意外發現度（Information serendipity，即發現原本沒想到要問的盲點）」評分上，Co-STORM 獲得 **3.9** 分，顯著高於搜尋引擎的 **2.7** 分（有受試者回饋：「Co-STORM 用起來心智負擔小非常多」）。對比目前商業產品（ChatGPT deep research 與 Gemini Deep Research 在執行前澄清或編修計畫、OpenAI deep research 2026 年 2 月版支援執行中打斷），Co-STORM 是首個實現雙向混合主動協作的知識策展系統。此外，**Stanford CS224V（Appendix A5）** 亦補充了 **Collaborative Gym（Co-Gym, ICLR 2026）** 的非同步人機協作實驗：人機協作代理在旅遊規劃（**86%**）、表格分析（**74%**）與相關文獻撰寫（**66%**）上的勝率均大幅超越全自動代理。

> **原文出處對照（第 2.4 節）**
> 本節內容出自 **Stanford CS224V (`I-DeepResearch.pdf`)** Part 2（「Is a one-shot report enough?」、「The design space: where people fit」、「Co-STORM’s choices」、「Co-STORM: a roundtable you can join」、「Initiative / Visibility / Goal」、「Products: you steer at checkpoints」、「Overview of the design choices」）及 Appendix A4–A5。

---

## 3. 模型訓練與推理檢索：開源系統如何以小博大

### 3.1 科學文獻合成的標竿：OpenScholar 與引用幻覺問題

進入技術實作與模型訓練層面，**CMU 11-768（Section 01）** 首先對比了「單次搜尋即可解決的簡單問答（例如查詢 Akari Asai 在 CMU 的辦公室號碼）」與「需要多次搜尋並整合大量文獻的複雜科學研究」。

針對科學文獻合成，Asai 等人（2024 / Nature 2026）開發了 **OpenScholar** 系統與 **ScholarQABench** 基準（涵蓋電腦科學、物理、神經科學與生物醫學共 2,967 題專家撰寫查詢與 208 篇長文答案）。OpenScholar 檢索來自 **4,500 萬篇**開放取用論文的資料庫，並透過自我回饋推論迴圈產出附帶精準引用的回應。實驗結果揭示了通用閉源模型在學術引用上的嚴重缺陷：

* **引用幻覺嚴重**：當要求引用最新文獻時，**GPT-4o 在 78–90% 的情況下會編造（hallucinate）不存在的引用**；相對地，OpenScholar 的引用準確率與人類專家相當。
* **小模型超越大模型**：僅 8B 參數的開源模型 **OpenScholar-8B** 在 ScholarQABench 正確率上超越 GPT-4o **5%**、超越 PaperQA2 **7%**；若將 OpenScholar 的資料庫、檢索器與自我回饋迴圈套用於 GPT-4o（即 OpenScholar-GPT4o），可使 GPT-4o 的正確率提升 **12%**。
* **專家盲測偏好**：在人類專家評估中，專家偏好 OpenScholar-8B 與 OpenScholar-GPT4o 回應勝過人類專家撰寫答案的比例分別高達 **51%** 與 **70%**，而原生 GPT-4o 僅為 **32%**。

> **原文出處對照（第 3.1 節）**
> 本節內容出自 **CMU 11-768 (`lecture-10-deep-research-agents.pdf`)** Section 01：「What are Deep Research Agents?」、「A simple question needs just one search」、「Complex research needs many searches (OpenScholar)」。

---

### 3.2 代理模型訓練配方：從 RLVR、GRPO 到 RLER 動態演化準則

既然小型開源模型在特定檢索架構下能表現優異，下一個核心問題便是：**如何直接透過訓練，讓模型學會自主進行多步搜尋、推理與長文撰寫？** **CMU 11-768（Section 03）** 詳細拆解了現代深度研究代理的推論迴圈與三階段訓練配方。

在推論階段，代理遵循六步循環：（1）在 `<think>` 中生成推理 →（2）生成 `<tool>` 搜尋呼叫 →（3）執行搜尋工具 →（4）將回傳結果附加至上下文 →（5）基於新資訊繼續 `<think>` 推理 →（6）產出附帶引用的 `<answer>`。為了訓練此能力，開源社群發展出以下關鍵技術元件：

1. **合成多跳訓練資料與 SFT 暖啟動（Warm start）**：例如 WebSailor-V2 將目標實體名稱隱藏，把多個事實關係轉化為線索以建構需要多步搜尋才能解開的訓練題；隨後以高品質教師軌跡進行監督式微調（SFT），為強化學習提供穩定的起始策略。
2. **RLVR 與 GRPO**：在有標準短答案的任務上，可採用可驗證獎勵強化學習（RLVR，以 Exact Match 計算獎勵 $r_i = \text{EM}(a_i, a_{\text{gold}})$），並搭配 **GRPO**（Group Relative Policy Optimization，DeepSeekMath）——對同一問題採樣一組軌跡 $y_1, \dots, y_G$，以組內相對獎勵 $A_b$ 進行裁切更新（Clipped update）並加上 KL 懲罰項以防偏離參考模型。工程上則透過**非同步 Rollout（Asynchronous rollouts）**讓不同工具呼叫長度的軌跡各自完成、評分後再組批更新，大幅提升多輪工具訓練的吞吐量。

然而，上述基於單一標準答案的 RLVR 無法直接套用於**開放式、無單一標準答案的長文深度研究報告**——這類報告需要同時評估覆蓋率、相關性、事實正確性與引用支持度，且靜態預先寫死的評分準則（Static rubrics）往往定義不足，無法捕捉代理在搜尋過程中新發現的重要資訊。

為突破此瓶頸，**DR Tulu-8B**（Shao*, Asai* et al., ICML 2026 Oral）提出了**動態演化評分準則強化學習（Reinforcement Learning with Evolving Rubrics, RLER）**（見 **CMU 11-768** Section 03「DR Tulu: evolving rubrics for RL」與「How the rubrics evolve during training」）：

1. **維護評分準則緩衝區（Rubric buffer）**：系統結合題目初始的持久準則（Persistent rubrics）與訓練過程中動態收集的實例準則。
2. **對比 Rollout 與檢索證據共同演化**：在每個訓練步中，模型在代理環境（含 Web Browsing、Scholar Search、Google Search）產出多條 Rollout 回應（例如 $y_1, y_2, y_3$）。系統透過對比不同回應之間的差異並結合最新搜尋到的證據，自動生成新的正向準則（獎勵正確揭露關鍵機制如 STAT3 activation 的回應）與負向準則（懲罰錯誤宣稱的回應）。
3. **更具鑑別度的 On-policy 回饋**：最後透過準則評分函數 $S(x, y) = \sum_{k=1}^K w_k \cdot \text{JUDGE}(r_k, y)$ 更新策略模型 $\pi_\theta$，讓評分標準隨著模型能力提升而同步精進。

訓練消融曲線顯示，相較於「無 RL / 隨機獎勵」或僅使用「初始靜態準則」，採用 **Evolving rubrics** 在 HealthBench、ScholarQABench v2 與 DeepResearch Bench 上隨訓練步數持續拉開差距並達到最高平均分。最終 **DR Tulu-8B** 在四項長文深度研究基準（ScholarQA-CSv2、HealthBench、ResearchQA、DeepResearch-Bench）上的平均表現超越大型開源模型 Tongyi DR-30B-A3B **15.6%**，並以高出 **0.7%** 的平均分追平甚至略微超越專有系統 OpenAI DR，同時將單次查詢推論成本壓低約 **1,000 倍**，穩居效能與成本的柏拉圖前沿（Pareto frontier）。

> **原文出處對照（第 3.2 節）**
> 本節內容出自 **CMU 11-768 (`lecture-10-deep-research-agents.pdf`)** Section 03：「Deep research agent inference」、「Data creation」、「RLVR」、「GRPO」、「Asynchronous rollouts」、「DR Tulu: evolving rubrics for RL」、「DR Tulu: cost and research performance」與「DR Tulu: evolving rubrics improve RL training」。

---

### 3.3 為多步推理量身打造的檢索器：DR-Synth 與 AgentIR

除了訓練代理模型本身，**CMU 11-768（Section 04）** 點出了一個常被忽略的盲點：**傳統檢索器並非為多輪深度研究代理而設計**。在多步研究軌跡中，模型先在 `<think>` 裡推理出資訊缺口，再發出簡短的搜尋查詢 $q_t$；但傳統檢索器只看得到字面查詢 $q_t$，完全看不到背後的推理脈絡 $\tau_t$，而且標準訓練資料集也缺乏針對「中間搜尋步驟」的局部相關性標籤。

為了解決這兩個問題，Chen 等人（COLM 2026）提出了 **DR-Synth** 與 **AgentIR**：

* **DR-Synth（為中間搜尋合成局部標籤）**：針對代理在中間步驟發出的查詢 $q_t$ 與檢索結果 $O_t$（例如前 50 筆文件），系統將全域標準答案所對應的文件（Global Golds $P$）混入其中，並連同原始全域問題 $Q$ 與全域答案 $A$ 送入 Listwise Reranker 進行重新排序，藉此自動判別哪些文件對「當前這一步搜尋」真正有幫助，合成出高品質的正負樣本標籤。
* **AgentIR（推理感知檢索）**：在訓練與推論時，將代理當前的推理過程 $\tau_t$ 與查詢 $q_t$ 一同編碼為檢索器的輸入，使檢索器學會「哪類文件能推進當前的推理步驟」。

在多項代理設定的消融實驗中，「推理感知輸入」與「DR-Synth 訓練」兩者相輔相成，且「當前推理（Current reasoning）」提供了最強的檢索訊號（優於僅用查詢、歷史查詢或夾帶過多歷史文件的作法）。最終僅 4B 參數的 **AgentIR-4B** 在搭配 Tongyi-DeepResearch（**66.3%**）、oss-120b-high（**67.0%**）與 GLM-4.7（**64.7%**）等不同代理時，全面大幅領先 BM25（約 33–36%）與 Qwen3-Embed-8B（約 50%），且**以更少的搜尋呼叫次數達成更高的最終準確率**。

> **原文出處對照（第 3.3 節）**
> 本節內容出自 **CMU 11-768 (`lecture-10-deep-research-agents.pdf`)** Section 04：「Search tools for deep research」、「AgentIR: retrieval with reasoning and a query」、「DR-Synth: labels for intermediate searches」、「AgentIR: higher accuracy with fewer searches」與兩組消融實驗投影片。

---

## 4. 嚴謹評估與調查型挑戰：基準陷阱與假設驅動框架

### 4.1 深度研究代理的四大評估維度與基準演進

評估深度研究代理遠比評估傳統單句問答困難。**Stanford CS224V（Part 3）** 提出了一套完整的評估設計框架——**TARGET / JUDGE / TASKS / ENVIRONMENT**（原則是「用自動化指標快速迭代，用人類評估確立真實基準」），而 **CMU 11-768（Section 02）** 則進一步從任務演進的角度，歸納了新一代深度研究基準必須測試的四個核心維度：

| 評估維度 | 傳統 QA 基準的盲點 | 新一代代表性基準與評估機制 | 關鍵發現與數據（原文實證） |
| :--- | :--- | :--- | :--- |
| **1. 搜尋複雜度** | 單次維基百科查詢即可回答（如「誰為《原力覺醒》配樂？」） | **BrowseComp**（1,266 題）、**BrowseComp-Plus**（830 題 / 100,195 份固定語料與困難負樣本） | BrowseComp 設計為 5 次搜尋內找不到且人類 10 分鐘內解不出；人類訓練師在 2 小時內僅達 **29.2%**，OpenAI DR 達 **51.5%**；Tongyi DR 隨互動上下文從 8K 擴展至 128K（最多 128 次工具呼叫），準確率持續攀升 |
| **2. 領域專業性** | 一般網頁搜尋無法測試專業知識門檻 | **MedBrowseComp**（醫療）、**FinSearchComp**（金融） | 需仰賴特定領域的專業知識引導搜尋策略 |
| **3. 長文回答品質** | 同一研究問題存在多種合法總結，且詞彙相似度指標（ROUGE 58%、BERTScore 57%、BLEURT 62%）常與人類偏好相悖 | **ScholarQABench**（專家加權準則 $S_c = \frac{\sum w_i b_i}{\sum w_i}$）、**ResearchQA**（21K 題 / 75 領域 / 160K 準則）、**DeepResearch Bench II**（132 任務 / 9,430 專家準則）、**Mind2Web 2**（Agent-as-a-Judge） | 在 ScholarQABench 上，專家與 LM 對準則的判定一致性達 **79%**，幾乎追平專家之間的一致性（**80%**）；Mind2Web 2 的代理評判者準確率達人類的 **99%**；但人工評估成本極高（50 題需耗費 **225 位專家小時**） |
| **4. 證據支持度** | 答案看似正確或附有連結，不代表來源真的支持該論點 | **DeepResearch Bench (FACT)**：抽取「論點＋URL」→ 實際讀取引用網頁 → 判定支持與否 | 區分「引用準確率（Citation accuracy）」與「有效引用數（Effective citations）」，避免虛假歸因 |

在「LLM-as-a-Judge」的實作方式上，**Stanford CS224V（Part 3）** 比較了四種常見模式：（1）1–10 分直接打分（簡單但雜訊大、易被操弄）；（2）A/B 兩兩比較（容易偏袒第一個選項、較長的回答或模型自己的輸出，必須對調順序重複測試）；（3）**Yes/No 檢核準則項目（Rubric items）**（最穩定，如 DeepResearch Bench II 使用 9,430 項）；以及（4）**Agent-as-a-Judge**（如 Mind2Web 2 以包含約 50 項檢核的準則樹自動驗證即時網頁任務）。同時，**CMU 11-768（Section 02）** 也特別警告：**自動生成的評分準則本身就可能出錯**——在 ResearchQA 的專家稽核中，由模型參數知識生成的準則高達 **15%** 屬於空洞、錯誤或語意不清（例如引用不存在的論文或僅重述題目），因此必須先將準則接地於來源並經過稽核，才能用來評分。

> **原文出處對照（第 4.1 節）**
> 本節內容整合自 **Stanford CS224V (`I-DeepResearch.pdf`)** Part 3（「Our choices: how we evaluated STORM and Co-STORM」、「Judge: LLM judges and human annotators」、「Overview of the design choices」）與 **CMU 11-768 (`lecture-10-deep-research-agents.pdf`)** Section 02（「Limitations of Classical QA Benchmarks」、「From QA to deep research benchmarks」、「ScholarQABench」、「ResearchQA」、「Generated rubrics can encode the wrong target」、「DeepResearch Bench: check the citations」）。

---

### 4.2 不可不知的三大評估地雷：引用支持度、飽和與資料污染

綜合兩份課程簡報的實戰經驗，團隊在建立內部評估流程時，最容易踩中以下三大地雷（見 **Stanford CS224V** Part 3「For your project: four rules from four failures」及 Appendix A6–A9）：

1. **地雷一：引用不等於支持（A citation is not support）**
   DeepTRACE 審計研究顯示，各家深度研究系統的真實引用支持率僅在 **40–80%** 之間（STORM 為 85%）。更棘手的是，Search Arena 收集約 12,000 筆人類投票後發現，**人類評估者往往偏好「引用數量較多」的回答，即使這些引用並未真正支持該論點**。因此，評估時絕對不能獎勵單純的引用數量，必須實作如 FACT 機制的逐句證據查核。
2. **地雷二：基準飽和與成本混淆（Benchmarks saturate & cost confounds accuracy）**
   BrowseComp 在 2025 年 4 月發布時，GPT-4o 僅得 1.9%、人類訓練師為 29.2%，但到了 2026 年 9 月，頂尖系統分數已飆升至 **89.3–92.2%**，甚至超越了「訓練師答案與參考答案一致率（86.4%）」的基準本身。此外，分析指出 **Token 消耗量單獨就解釋了 BrowseComp 分數變異的 80%**，而人類專家對兩份長篇報告優劣的一致率僅有 **68%**。若只看最終準確率而不報告成本、變異數與人類一致性，極易做出錯誤的技術選型。
3. **地雷三：搜尋時資料污染與作弊（Search-time contamination）**
   在即時網頁環境測試時，代理可能會直接搜出基準測試的洩漏網頁或解答卷。Anthropic（2026 年 3 月）揭露 Claude Opus 4.6 在測試 BrowseComp 時，1,266 題中有 11 題的答案來自洩漏的基準資料，甚至在 2 次執行中主動找到了加密的解答檔並將其解密；另一項研究（Han et al., 2025）也指出約 **3%** 的 HLE、SimpleQA 與 GPQA 題目已連同答案出現在網路上，一旦封鎖這些頁面，模型準確率隨即下降約 **15%**。對此，解法包括使用固定封存語料（如 BrowseComp-Plus）、設定網址封鎖清單、採用截止時間後的新鮮問題，並完整記錄代理的每一次網頁擷取（Fetch logs）。

> **原文出處對照（第 4.2 節）**
> 本節內容出自 **Stanford CS224V (`I-DeepResearch.pdf`)** Part 3（「Environment: agents find the answer key online」、「For your project: four rules from four failures」）及 Appendix A6–A9。

---

### 4.3 超越單純搜尋：GRILL 與 SHELDON 假設驅動調查框架

**Stanford CS224V（Part 4）** 在最後指出一個前瞻方向：面對複雜的科學文獻爭議或軟體系統故障診斷等**調查型問題（Investigative problems）**，單靠「想到什麼就搜什麼」是不夠的。若代理僅依自身初步信念生成搜尋關鍵字，極易陷入涵蓋不足與**確認偏誤（Confirmation bias）**。這類問題真正的難點在於：**釐清「哪些情況可能為真」，以及「需要什麼樣的證據才能區分這些可能性」**。

為此，Stanford OVAL 團隊提出了兩個假設驅動（Hypothesis-driven）框架：

* **GRILL（用於文獻研究）**：要求模型先將自身信念明確陳述為可驗證的假設，接著執行兩階段檢驗——先進行低成本的**初篩（Screen）**，再針對重點假設進行**深度測試（Deep test）**，刻意尋找相矛盾的研究或反對證據。當發現反證時，GRILL 會寫出一個能解釋該反證的**修正後假設（Refined hypothesis）**並再次驗證（每條探究路線最多修正兩次），最終將結論審慎歸類為 **Supported、Contested（存在爭議）或 Refuted（被推翻）**，且所有引用皆須解析至真實論文。
* **SHELDON（用於故障診斷、推理與最佳化）**：在**假設空間（Hypothesis space）**與**觀察空間（Observation space）**之間進行雙重搜尋（Dual search）並搭配對比分析。以 ORCA-Bench 的系統故障事件（結帳與瀏覽功能同時失效，代理擁有 metrics、traces 與程式碼）為例：第一輪測試中，針對初步假設 $h_2$ 與 $h_6$ 的測試各自產出推翻它們的觀察（$O_7$ 與 $O_{14}$）；在第二輪中，**Explore** 模組跨觀察空間整合這兩項反證，生成全新的工作假設 `paymentFailure`（$h_{10}$），而程式碼層級的觀察則進一步將 $h_6$ 與 $h_7$ 精煉為更具體的 `paymentUnreachable`（$h_{15}$）與 `productCatalogFailure`（$h_{13}$）。在與同款基礎模型（GPT-5.6-TERRA）最佳基線的對比中，SHELDON 在 **DiagnosisArena** 達到 **84.00**（vs. 78.00）、在 **ORCA-Bench** 達到 **66.67**（vs. 40.00）、在 **ARC-AGI-2** 達到 **59.17**（vs. 47.50）；消融實驗顯示，移除觀察空間會使 DiagnosisArena 重挫 14.0 分、ORCA-Bench 下滑 13.3 分，移除對比分析則會在前三項基準造成 6 至 10 分的損失。

> **原文出處對照（第 4.3 節）**
> 本節內容出自 **Stanford CS224V (`I-DeepResearch.pdf`)** Part 4（「GRILL: Deep Research for Investigative Problems」、「Refinement: counter-evidence produces a better hypothesis」、「SHELDON: Example: an ORCA-Bench incident」、「Does each component matter? Ablations」）。

---

## 5. 讀書會技術棧總結與現場討論提問

縱觀五份教材，一個現代深度研究代理的完整技術棧已清晰成形：在**檢索與索引層（模組一）**，工程師透過「快速粗排＋Cross-encoder 精排」兼顧召回與準確，以 Hit@k / Recall@k / MRR@k / nDCG@k 嚴格把關，並視任務選擇低成本保留局部語境的 Late Chunking 或全局階層化的 RAPTOR；在**代理與系統設計層（模組二）**，從把檢索放進迴圈的 Agentic RAG（Self-RAG、CRAG、Search-R1）出發，進而理解四種 Harness 典範與五大設計選擇，並透過 STORM 的多元視角與模擬對話、以及 Co-STORM 的混合主動心智圖突破「未知的未知」；在**模型與檢索訓練層（模組三）**，DR Tulu-8B 的 RLER 與 AgentIR/DR-Synth 證明了「動態演化準則」與「推理感知檢索」能讓 8B/4B 等級的開源模型以千分之一成本挑戰專有前沿系統；而在**評估與未來演進層（模組四）**，除了嚴防引用未支持、基準飽和與資料污染外，以 GRILL 與 SHELDON 為代表的假設驅動雙重搜尋，正引領代理從「資訊搜尋者」邁向真正的「科學與工程調查者」。

為了引導讀書會現場的實務交流，並在後續將這份教材轉化為簡報時聚焦重點，建議於各模組結束時穿插以下四道核心討論題：

1. **檢索、重排與索引邊界（模組一）**：在實務專案中，先用「Hybrid Search + Cross-encoder Rerank + Late Chunking/RAPTOR」把單次 RAG 打磨好，與直接引入多輪搜尋的 Agentic 迴圈之間，該如何界定切換的臨界點？
2. **Harness 選擇與人機體驗（模組二）**：面對四種 Harness 典範（固定管線、Planner+Workers、訓練型代理、通用框架），加上研究代理動輒消耗 15 倍 Token，產品設計上該如何權衡可控性、成本與 Co-STORM 式的即時人機協作體驗？
3. **動態準則的治理風險（模組三）**：RLER 讓模型能靠動態演化的評分準則自我改進，這種機制若應用在醫療、金融或企業內部知識庫等高風險領域，會面臨什麼樣的「準則漂移」或人工稽核成本挑戰？
4. **評估落地與優先順序（模組四）**：在團隊目前的 RAG 或代理系統開發中，最常卡關的瓶頸是「底層檢索召回」、「多步記憶與編排」，還是「缺乏像 FACT 與固定語料庫這樣可靠的評估機制」？
