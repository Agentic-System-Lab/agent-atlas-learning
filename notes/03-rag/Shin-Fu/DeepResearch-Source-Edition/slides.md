---
marp: true
theme: warm-editorial
paginate: true
size: 16:9
footer: 'Deep Research Agents｜Agent Atlas'
style: |
  section { font-family: "Aptos", "Noto Sans TC", "Microsoft JhengHei", sans-serif; }
  .two-cards { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; margin: 20px 0; align-items: stretch; }
  .two-cards > .panel { min-width: 0; overflow-wrap: anywhere; }
  .compact-flow { display: grid; grid-template-columns: minmax(0,1fr) 22px minmax(0,1fr) 22px minmax(0,1fr) 22px minmax(0,1fr) 22px minmax(0,1fr); gap: 5px; margin: 22px 0; align-items: center; }
  .compact-flow .process-step { min-width: 0; padding: 12px 7px; font-size: .64em; overflow-wrap: anywhere; }
  .compact-flow .process-arrow { font-size: .9em; text-align: center; }

---

<!-- _class: lead -->
<!-- _paginate: false -->

<div class="eyebrow">TECHNICAL READING GROUP · 90 MIN</div>

# Deep Research<br>Agents

## 從檢索增強生成到自主研究代理

知識策展、模型訓練與嚴謹評估

<div class="cover-meta">Shin-Fu · 2026</div>

---

## 今天要回答的核心問題

# LLM 如何從「回答問題」進化成「完成研究」？

<div class="three-up">
  <div class="panel">
    <div class="kicker">01 · RETRIEVAL</div>
    <h3>找得到</h3>
    <p>如何召回正確證據，並保留局部與全局語境？</p>
  </div>
  <div class="panel">
    <div class="kicker">02 · AGENT</div>
    <h3>做得完</h3>
    <p>如何規劃多輪搜尋、使用工具，並與人協作？</p>
  </div>
  <div class="panel">
    <div class="kicker">03 · EVALUATION</div>
    <h3>值得信任</h3>
    <p>如何確認答案、引用與研究過程真的可靠？</p>
  </div>
</div>

<div class="takeaway">本次主線：檢索與索引 → Agent 與 Harness → 訓練 → 評估與調查</div>

---

## 60 分鐘路線圖

<div class="timeline">
  <div><b>05 min</b><strong>問題定義</strong><span>Deep Research 是什麼？</span></div>
  <div><b>20 min</b><strong>檢索與索引</strong><span>RAG、Rerank、Late Chunking、RAPTOR</span></div>
  <div><b>20 min</b><strong>Agent 與 Harness</strong><span>Agentic RAG、STORM、Co-STORM</span></div>
  <div><b>20 min</b><strong>模型訓練</strong><span>OpenScholar、RLER、AgentIR</span></div>
  <div><b>15 min</b><strong>評估與調查</strong><span>Benchmarks、FACT、GRILL、SHELDON</span></div>
  <div><b>10 min</b><strong>總結討論</strong><span>技術選擇與落地問題</span></div>
</div>

<div class="source-note">時間為簡報講述配置；各段可依現場討論彈性調整。</div>

---

## 從問答工具到研究代理：技術棧如何堆疊？

<div class="stack">
  <div class="stack-layer top"><b>任務層</b><span>研究問題、知識策展、假設檢驗</span></div>
  <div class="stack-layer"><b>代理層</b><span>規劃、工具呼叫、記憶、人機協作</span></div>
  <div class="stack-layer"><b>檢索層</b><span>召回、重排、上下文與階層式索引</span></div>
  <div class="stack-layer bottom"><b>基礎層</b><span>語料、Embedding、LLM、執行環境</span></div>
</div>

<div class="takeaway">Deep Research 不是單一模型能力，而是資料、檢索、代理編排、記憶與評估共同作用的系統。</div>

---

<!-- _class: section -->
<!-- _paginate: false -->

<div class="section-no">01</div>

# Retrieval & Indexing

## 先把「找資料」這件事做好

<div class="section-note">從單次檢索的召回與精準度，走向保留上下文的索引設計。</div>

---

## 傳統 RAG：兩個模組，一條資料路徑

<div class="split">
  <div>
    <div class="kicker">RETRIEVER</div>
    <h3>找資料</h3>
    <p>從外部語料找出與問題相關的文件片段。</p>
    <div class="formula">p(z | x)</div>
  </div>
  <div class="arrow">→</div>
  <div>
    <div class="kicker">GENERATOR / READER</div>
    <h3>讀資料、寫答案</h3>
    <p>根據問題與檢索內容生成回答。</p>
    <div class="formula">p(y | x, z)</div>
  </div>
</div>

<div class="takeaway">RAG 的核心價值：讓模型在推論時讀取外部資訊，而不只依賴參數記憶。</div>
<div class="source-note">來源：Stanford CS329Z，Why Retrieval?、Deep Dive into RAG；Lewis et al., 2020/2021。</div>

---

## RAG 的三個階段：從線性管線走向模組化

<div class="three-up">
  <div class="panel">
    <div class="kicker">01 · NAIVE</div>
    <h3>基礎線性管線</h3>
    <p>切塊建索引 → Top-K 檢索 → 拼接提示詞 → LLM 生成。</p>
  </div>
  <div class="panel">
    <div class="kicker">02 · ADVANCED</div>
    <h3>前後處理</h3>
    <p>檢索前：路由、重寫、擴展；檢索後：重排、壓縮、融合。</p>
  </div>
  <div class="panel accent">
    <div class="kicker">03 · MODULAR</div>
    <h3>模組化組合</h3>
    <p>Search、Rewrite、Retrieve、Rerank、Read、Memory 等模組可自由編排。</p>
  </div>
</div>

<div class="takeaway">演進重點：不只是換更強的模型，而是改善資料進入模型之前與之後的流程。</div>
<div class="source-note">來源：Stanford CS329Z；Gao et al. (2024) RAG survey。</div>

---

## 從粗排到精排：速度與精準度的分工

| 階段 | 代表方法 | 工作 | 優先目標 |
|---|---|---|---|
| 粗排 | BM25 / DPR / Hybrid | 從大量文件快速召回候選 | 高召回 |
| 精排 | Cross-encoder | 比較 query 與候選段落 | 高精準 |
| 延遲交互 | ColBERT | 保留 Token 層級向量互動 | 效能折衷 |

<div class="callout">實務直覺：先用便宜的方法縮小候選範圍，再把昂貴的模型用在少量候選上。</div>
<div class="source-note">來源：Stanford CS329Z，Fast vs Slow Retrievers。</div>

---

## BM25、DPR 與 Hybrid Search：互補而非取代

<div class="three-up">
  <div class="panel">
    <div class="kicker">SPARSE</div>
    <h3>BM25</h3>
    <p>依字詞匹配與詞頻統計計分。擅長錯誤代碼、型號、人名等精確字面資訊。</p>
  </div>
  <div class="panel">
    <div class="kicker">DENSE</div>
    <h3>DPR</h3>
    <p>Query 與段落分別編碼成向量，以語意相似度捕捉同義改寫。</p>
  </div>
  <div class="panel accent">
    <div class="kicker">HYBRID</div>
    <h3>RRF</h3>
    <p>融合不同檢索器的排名，利用互補性降低單一路徑失效。</p>
  </div>
</div>

<div class="source-note">參考延遲（課程投影片基準）：BM25 約 62 ms；DPR 為數十 ms。實際數值依語料、索引與硬體而異。</div>

---

## RRF：用排名融合不同檢索器

$$
\operatorname{RRF}(d)=\sum_{r\in R}\frac{1}{k+\operatorname{rank}_{r}(d)}
$$

<div class="split compact">
  <div class="panel">
    <h3>BM25 排名</h3>
    <ol><li>文件 A</li><li>文件 C</li><li>文件 B</li></ol>
  </div>
  <div class="arrow">＋</div>
  <div class="panel">
    <h3>Dense 排名</h3>
    <ol><li>文件 C</li><li>文件 A</li><li>文件 D</li></ol>
  </div>
</div>

<div class="takeaway">RRF 看的是名次，不直接比較不同檢索器的原始分數；常見設定 k = 60。</div>
<div class="source-note">來源：Stanford CS329Z，Hybrid Search and Reciprocal Rank Fusion。</div>

---

## 為什麼需要 Rerank？Bi-encoder vs. Cross-encoder

<div class="two-cards">
  <div class="panel">
    <div class="kicker">BI-ENCODER · 粗排</div>
    <h3>Query 與文件分開編碼</h3>
    <p>文件向量可預先計算，查詢時快速比對；但兩者編碼時無法做細粒度交互。</p>
    <div class="mini-flow">Query → 向量　　文件 → 向量</div>
  </div>
  <div class="panel accent">
    <div class="kicker">CROSS-ENCODER · 精排</div>
    <h3>Query 與文件一起輸入</h3>
    <p>全注意力交互，相關性判斷更細；但每次查詢都要重新計算，成本較高。</p>
    <div class="mini-flow">[Query + Document] → 分數</div>
  </div>
</div>

<div class="takeaway">Two-stage pipeline：先召回 50–100 個候選，再精排出 5–10 個供 LLM 閱讀。</div>
<div class="source-note">課程投影片參考基準：Cross-encoder 評估 1,000 段約 10,700 ms；不可與不同硬體環境的延遲直接比較。</div>

---

## ColBERT：保留 Token 層級的 Late Interaction

<div class="process">
  <div class="process-step">Query Tokens<br><small>多個向量</small></div>
  <div class="process-arrow">×</div>
  <div class="process-step">Document Tokens<br><small>多個向量</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">MaxSim<br><small>逐 Token 最大相似度</small></div>
</div>

$$
S_{q,d}=\sum_{i\in q}\max_j \mathbf{q}_i\cdot\mathbf{d}_j
$$

- 比單一向量保留更多細節，又不必像 Cross-encoder 每次完整聯合編碼。
- 代價是索引要儲存每個 Token 的向量，空間需求較大。

<div class="source-note">來源：Khattab & Zaharia (2020)；Stanford CS329Z，Late Interaction / ColBERT。</div>

---

## 檢索器要怎麼評估？五個核心指標

| 指標 | 問題 | 直覺 |
|---|---|---|
| Hit@k | 前 k 筆有沒有至少一份正確文件？ | 有命中就算 |
| Failed@k | 前 k 筆完全找不到正確文件的比例？ | 1 − Hit@k |
| Recall@k | 應找文件中，實際找回多少？ | 多跳證據不能漏 |
| MRR@k | 第一份正確文件排第幾？ | 越前面越好 |
| nDCG@k | 考量相關程度與排名折損？ | 排序品質總覽 |

<div class="takeaway">粗排優先看 Recall@k / Failed@k；精排優先看 MRR@k / nDCG@k。</div>
<div class="source-note">來源：Stanford CS329Z，Scoring a Retriever。</div>

---

## Late Chunking：傳統切塊為何會失去語境？

<div class="two-cards">
  <div class="panel">
    <div class="kicker">NAIVE CHUNKING</div>
    <h3>先切塊，再分別編碼</h3>
    <p>「Berlin is the capital...」與「Its...」「The city...」被切開後，後兩塊可能不知道 Its 指的是 Berlin。</p>
    <div class="quote-chip">局部片段失去指代線索</div>
  </div>
  <div class="panel accent">
    <div class="kicker">LATE CHUNKING</div>
    <h3>先讀全文，再產生區塊向量</h3>
    <p>讓全文 Token 先經過 Self-Attention 吸收上下文，最後才依區塊邊界做 Pooling。</p>
    <div class="quote-chip">保留全文語境，再切出向量</div>
  </div>
</div>

<div class="source-note">論文示例：Berlin 條目中，局部切塊相似度 0.7084 / 0.7535；Late Chunking 後為 0.8249 / 0.8498。</div>

---

## Late Chunking：把切塊與編碼的順序反過來

<div class="process vertical">
  <div class="process-step">① 決定區塊邊界<br><small>先標記 Span，不立即切斷</small></div>
  <div class="process-arrow">↓</div>
  <div class="process-step">② 全文輸入長上下文 Embedding Model<br><small>Token 彼此透過 Self-Attention 交換語境</small></div>
  <div class="process-arrow">↓</div>
  <div class="process-step">③ Late Pooling<br><small>依區塊範圍平均池化成 Chunk Embedding</small></div>
</div>

<div class="takeaway">論文在 BeIR 四個資料集的平均 nDCG@10 上，句界切塊帶來 3.63% 相對提升；Needle-8192 等情境也顯示全文語境可能稀釋局部訊號。</div>
<div class="source-note">來源：Günther et al., Late Chunking: Contextual Chunk Embeddings Using Long-Context Embedding Models, arXiv:2409.04701。</div>

---

## RAPTOR：用階層式摘要補足全局視野

<div class="tree">
  <div class="tree-node root">高層主題摘要</div>
  <div class="tree-branches">
    <div><div class="tree-node">子主題摘要 A</div><div class="tree-leaves"><i>Chunk 1</i><i>Chunk 2</i></div></div>
    <div><div class="tree-node">子主題摘要 B</div><div class="tree-leaves"><i>Chunk 3</i><i>Chunk 4</i></div></div>
  </div>
</div>

1. 先將文件切成短段落並編碼。
2. 依語意分群，請 LLM 摘要成父節點。
3. 遞迴建立多層摘要；查詢時可跨層檢索（Collapsed Tree）。

<div class="takeaway">RAPTOR 搭配 GPT-4 在 QuALITY 基準提升 20% 絕對準確率；全樹檢索優於只查葉節點。</div>
<div class="source-note">來源：Sarthi et al., RAPTOR, ICLR 2024。</div>

---

## Late Chunking、RAPTOR 與 GraphRAG：處理不同尺度

| 方法 | 解決的問題 | 核心策略 | 適合情境 |
|---|---|---|---|
| Late Chunking | 區塊失去局部指代 | 全文編碼後再做 Chunk Pooling | 局部上下文 |
| RAPTOR | 底層段落缺乏全局視野 | 分群、摘要、遞迴樹狀索引 | 跨章節主題 |
| GraphRAG | 跨文件實體與關係難以整合 | 抽取實體／關係，建立知識圖譜與社群摘要 | 大規模全局總結 |

<div class="takeaway">索引設計應由問題尺度決定：局部語境、階層摘要或跨語料關係，不必只押一種方法。</div>
<div class="source-note">來源：Late Chunking；RAPTOR；Edge et al. (2024) GraphRAG；Stanford CS329Z。</div>

---

## 靜態 RAG 的九大失效模式

<div class="three-up">
  <div class="panel">
    <div class="kicker">RETRIEVAL SIDE</div>
    <h3>檢索端</h3>
    <p>① 召回上限<br>② 過時索引<br>③ 權限洩漏</p>
  </div>
  <div class="panel">
    <div class="kicker">READER SIDE</div>
    <h3>閱讀端</h3>
    <p>④ 迷失在中間<br>⑤ 干擾資訊<br>⑥ 證據衝突</p>
  </div>
  <div class="panel accent">
    <div class="kicker">LOOP SIDE</div>
    <h3>迴圈端</h3>
    <p>⑦ 錯誤累積<br>⑧ 缺乏停止規則<br>⑨ 提示詞注入</p>
  </div>
</div>

<div class="takeaway">當問題需要多步探索，系統必須能判斷何時檢索、如何重搜，以及何時停止——這帶出 Agentic RAG。</div>
<div class="source-note">來源：Stanford CS329Z，Issues with RAG (Failure Modes)。</div>

---

<!-- _class: section -->
<!-- _paginate: false -->

<div class="section-no">02</div>

# Agent Architecture

## 從「檢索一次」走向「研究迴圈」

<div class="section-note">研究代理的關鍵不只是多搜幾次，而是能規劃、觀察、修正與合成。</div>

---

## Agentic RAG：把檢索放進推理迴圈

<div class="process">
  <div class="process-step">問題<br><small>Question</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">推理<br><small>Reason</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">搜尋<br><small>Retrieve</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">觀察<br><small>Observe</small></div>
  <div class="process-arrow">↺</div>
</div>

- 直接回答，還是觸發檢索？
- 下一個查詢要問什麼？
- 搜尋結果是否足夠，還是需要重寫與重搜？

<div class="takeaway">與單次 RAG 的差異：代理會根據新取得的資訊，動態決定下一步。</div>
<div class="source-note">來源：Stanford CS329Z，Agentic RAG: Retrieval inside the Loop。</div>

---

## 三條 Agentic RAG 路線：自我批判、修正、學習搜尋

| 方法 | 核心機制 | 主要特色 |
|---|---|---|
| Self-RAG | 生成時按需觸發 Retrieve，並自我評估相關性與支持度 | 模型自我批判 |
| CRAG | 評估檢索結果 Correct / Ambiguous / Incorrect | 錯誤時重寫查詢並轉向網頁搜尋 |
| Search-R1 | 以 RL 訓練 `<think> → <search> → <information>` 循環 | 學會多輪搜尋策略 |

<div class="takeaway">Search-R1 在七項一般與多跳 QA 基準平均分 0.431，高於標準單次 RAG 的 0.304（報告所引設定）。</div>
<div class="source-note">來源：Self-RAG；Yan et al. (2024) CRAG；Jin et al. (2025) Search-R1；Stanford CS329Z。</div>

---

## 深度研究不是更複雜的問答，而是知識策展

<div class="three-up">
  <div class="panel">
    <div class="kicker">ACCESS</div>
    <h3>已知的未知</h3>
    <p>我知道自己要問什麼。目標是回答具體問題。</p>
  </div>
  <div class="panel accent">
    <div class="kicker">CURATE</div>
    <h3>未知的未知</h3>
    <p>我不知道該問什麼。代理要探索面向、組織脈絡並寫出報告。</p>
  </div>
  <div class="panel">
    <div class="kicker">DISCOVER</div>
    <h3>真實的未知</h3>
    <p>答案尚未存在於現有文獻中，目標是知識發現。</p>
  </div>
</div>

<div class="takeaway">本次聚焦 Curate：代理不只回答人類提出的問題，也要協助發現值得追問的問題。</div>
<div class="source-note">來源：Stanford CS224V，Three levels of information needs。</div>

---

## Agent = Model + Harness

<div class="split">
  <div class="panel">
    <div class="kicker">MODEL</div>
    <h3>大腦</h3>
    <p>推理、理解、規劃與決策。</p>
  </div>
  <div class="arrow">＋</div>
  <div class="panel accent">
    <div class="kicker">HARNESS</div>
    <h3>身體與工作環境</h3>
    <p>工具、記憶、沙盒、檔案、護欄、回饋與日誌。</p>
  </div>
</div>

<div class="eight-grid">
  <span>System prompts</span><span>Tools</span><span>Sandboxes</span><span>Files & storage</span>
  <span>Memory & context</span><span>Feedback</span><span>Guardrails & approvals</span><span>Observability & logs</span>
</div>

<div class="source-note">來源：Stanford CS224V Part 1；Harness 定義依課程引用之 Databricks（2026）。</div>

---

## 研究代理的五大設計選擇與四種 Harness 典範

<div class="five-tags">
  <span>Orchestration 編排</span><span>Breadth 廣度</span><span>Depth 深度</span><span>Memory 記憶</span><span>Synthesis 合成</span>
</div>

| Harness 典範 | 誰決定下一步？ | 能力主要放在哪裡？ |
|---|---|---|
| Fixed pipeline（STORM） | 程式碼 | Prompt 與固定流程 |
| Planner + workers | 主導模型＋子代理 | 委派策略與工具 |
| Trained agent（OpenAI DR / Kimi） | 模型 | 模型權重（RL） |
| General harness（Claude Agent SDK） | 模型 | 通用工具迴圈與上下文工程 |

<div class="takeaway">越往模型自主移動，硬編碼流程越少、適應力可能越高，但可預測性與成本管理也更重要。</div>
<div class="source-note">來源：Stanford CS224V Part 1，The design space / Four kinds of harnesses。</div>

---

## 長程研究的兩個工程現實：平行化有代價，記憶有上限

<div class="two-cards">
  <div class="panel">
    <div class="kicker">PARALLEL SUBAGENTS</div>
    <h3>廣度換取成本</h3>
    <div class="big-number">+90.2%</div>
    <p>課程引用的 Anthropic 內部研究評估：Lead researcher + 3–5 個平行子代理，表現高於單一代理；Token 約為一般對話 15 倍。</p>
  </div>
  <div class="panel accent">
    <div class="kicker">MEMORY MANAGEMENT</div>
    <h3>上下文必須被管理</h3>
    <p>五種策略：壓縮、外部記憶、子代理隔離、重置／折疊、內化訓練。</p>
    <div class="big-number">78.4%</div>
    <p>同款 Kimi K2.5 在良好上下文管理下的 BrowseComp 表現；單一上下文代理或缺少丟棄機制時下降。</p>
  </div>
</div>

<div class="source-note">來源：Stanford CS224V Part 1、Appendix A3。數字為課程所引特定內部評估與設定，不代表普遍保證。</div>

---

## STORM：用多元視角突破「提問瓶頸」

<div class="split">
  <div class="panel">
    <div class="kicker">THE BOTTLENECK</div>
    <h3>只問一次，問題容易重複</h3>
    <p>單一模型被要求列出大量問題，往往只會從單一視角產生表層問題。</p>
  </div>
  <div class="arrow">→</div>
  <div class="panel accent">
    <div class="kicker">STORM'S ANSWER</div>
    <h3>先找視角，再做對話</h3>
    <p>由不同領域角色提出問題，再透過多輪模擬對話產生後續追問。</p>
  </div>
</div>

<div class="takeaway">廣度：Multi-perspectives；深度：Simulated conversations。</div>
<div class="source-note">來源：Shao et al., STORM, NAACL 2024；Stanford CS224V Part 1。</div>

---

## STORM：從研究對話到有引用的長文

<div class="process compact-flow">
  <div class="process-step">主題與相關資料<br><small>建立初步背景</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">多元專家視角<br><small>產生不同面向的問題</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">模擬對話與搜尋<br><small>專家回答、寫作者追問</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">大綱＋參考資料池<br><small>章節綁定來源</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">逐節撰寫與引用</div>
</div>

<div class="takeaway">消融實驗：移除模擬對話，實體召回率下降 6.6 個百分點；移除多元視角，實體召回率下降 3.2 個百分點。</div>
<div class="source-note">來源：Stanford CS224V Part 1、Appendix A1。</div>

---

## Why Co-STORM？一次性報告的限制

| STORM 的成果 | 使用者仍有的需求 |
|---|---|
| 自動生成維基式長文 | 閱讀時可能產生新的研究問題 |
| 代理自行規劃研究 | 希望即時改變探索方向 |
| 最終報告呈現知識 | 希望理解知識形成的過程 |

<div class="takeaway">研究目標會隨閱讀而演變，因此需要人與代理共同主導的探索。</div>

<div class="source-note">來源：Stanford CS224V Part 2。</div>

---

## Why Co-STORM？原始使用者訪談

<div style="text-align:center"><img src="assets/paper-screenshots/costorm-motivation.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">使用者希望隨閱讀更新問題、深入有趣連結，並加入相關主題。</div>
<div class="source-note">來源：Stanford CS224V，PDF p.25／標示 p.26（原始教材截圖）。</div>

---

## Co-STORM：把人放回研究過程

<div class="three-up">
  <div class="panel">
    <div class="kicker">INITIATIVE</div>
    <h3>主動權</h3>
    <p>人類與代理誰決定下一步探索什麼？</p>
  </div>
  <div class="panel">
    <div class="kicker">VISIBILITY</div>
    <h3>可視性</h3>
    <p>人類能否看見代理正在討論與探索什麼？</p>
  </div>
  <div class="panel accent">
    <div class="kicker">GOAL</div>
    <h3>目標</h3>
    <p>使用者最後帶走的是報告，還是可內化的理解？</p>
  </div>
</div>

- 專家代理圍桌討論，人類可以旁聽，也可以隨時插話。
- 主持人發現討論停滯時，主動提出新事實與探索方向。
- 動態心智圖即時整理共享討論，並可轉成報告。

<div class="source-note">來源：Jiang et al., Co-STORM, EMNLP 2024；Stanford CS224V Part 2。</div>

---

## Co-STORM：人機協作設計空間

<div style="text-align:center"><img src="assets/paper-screenshots/costorm-design.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">主動權、可視性與學習目標是三個獨立的設計問題。</div>
<div class="source-note">來源：Stanford CS224V，PDF p.26／標示 p.27（原始教材截圖）。</div>

---

## Co-STORM：圓桌討論與動態心智圖

<div style="text-align:center"><img src="assets/paper-screenshots/costorm-overview.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">專家依據檢索證據交流；主持人開拓新方向；使用者可接手任一輪；心智圖整理討論並可轉成報告。</div>
<div class="source-note">來源：Stanford CS224V，PDF p.29／標示 p.30（原始教材截圖）。</div>

---

## Co-STORM：資訊意外發現度與使用者偏好

<div class="metric-row">
  <div><b>78%</b><span>偏好 Co-STORM<br>勝過傳統 RAG 聊天機器人</span></div>
  <div><b>70%</b><span>偏好 Co-STORM<br>勝過傳統搜尋引擎</span></div>
  <div><b>3.9</b><span>資訊意外發現度<br>（1–5 分）</span></div>
</div>

<div class="takeaway">研究介面不只要產生答案，也要讓人能看見過程、修正方向，並發現原本沒想到要問的問題。</div>
<div class="source-note">受試者樣本數有限：RAG 比較 n=9；搜尋引擎比較 n=10。來源：Stanford CS224V Part 2。</div>

---

<!-- _class: section -->
<!-- _paginate: false -->

<div class="section-no">03</div>

# Training & Retrieval

## 不只設計 Agent，也要訓練它學會研究

<div class="section-note">從可驗證的短答案，到開放式長文研究；訓練目標與檢索器都必須跟著改變。</div>

---

## 第三章路線圖：三個不同層級的問題

| 層級 | 核心問題 | 研究方法 |
|---|---|---|
| 3.1 系統 | 如何降低引用幻覺？ | OpenScholar |
| 3.2 代理模型 | 如何學會自主多步研究？ | SFT、RLVR、GRPO、RLER |
| 3.3 檢索器 | 如何找到當前推理所需證據？ | DR-Synth、AgentIR |

<div class="takeaway">先改善研究系統，再訓練代理策略，最後改善代理使用的檢索工具。這是本簡報的教學分類。</div>

<div class="source-note">來源：CMU 11-768 Sections 01、03、04。</div>

---

## 3.1｜Why OpenScholar？科學引用不能只靠模型記憶

- 教材對比：查詢 Akari Asai 在 CMU 的辦公室號碼，通常只需一次搜尋；科學研究則需要多次搜尋與文獻合成。
- 在 OpenScholar 的研究設定中，GPT-4o 被要求引用最新文獻時，出現 78–90% 的引用幻覺比例。
- 研究系統需要取得真實文獻、整合證據，並檢查回答與引用。

<div class="takeaway">OpenScholar 的問題意識：讓科學回答建立在外部證據，而非只依賴參數記憶。</div>

<div class="source-note">來源：CMU 11-768 Section 01。</div>

---

## OpenScholar：文獻庫 → 檢索 → 回答 → 自我回饋

<div class="metric-row">
  <div><b>45M</b><span>開放取用論文<br>檢索資料庫</span></div>
  <div><b>2,967</b><span>ScholarQABench<br>專家查詢</span></div>
  <div><b>208</b><span>長文參考答案</span></div>
</div>

- 跨電腦科學、物理、神經科學與生物醫學。
- 透過檢索與自我回饋迴圈，生成附引用的科學文獻綜合回答。
- 將研究能力放在資料庫、檢索器與推論流程的整體設計，而非只依賴模型參數記憶。

<div class="source-note">來源：OpenScholar / ScholarQABench；CMU 11-768 Section 01。報告列示 OpenScholar 論文 2024 / Nature 2026。</div>

---

## OpenScholar 的關鍵結果：小模型也能做出強研究

<div class="metric-row">
  <div><b>+5%</b><span>OpenScholar-8B<br>高於 GPT-4o 正確率</span></div>
  <div><b>+7%</b><span>OpenScholar-8B<br>高於 PaperQA2</span></div>
  <div><b>78–90%</b><span>GPT-4o 在該研究設定中<br>引用幻覺比例</span></div>
</div>

- OpenScholar-GPT4o 將 OpenScholar 資料庫、檢索器與自我回饋套用於 GPT-4o，正確率提升 12%。
- 專家偏好 OpenScholar-8B / OpenScholar-GPT4o 回答勝過人類答案的比例為 51% / 70%；原生 GPT-4o 為 32%。

<div class="takeaway">結論不是「小模型必然勝過大模型」，而是領域資料、檢索與回饋設計會大幅改變系統表現。</div>
<div class="source-note">來源：OpenScholar / ScholarQABench；CMU 11-768 Section 01。數據限於該基準與評估設定。</div>

---

## 3.2｜Learning to Research：從設計流程到訓練策略

| Harness 設計 | 代理模型訓練 |
|---|---|
| 外部程式安排工具與研究流程 | 更新模型參數，學習研究行為 |
| 定義可用工具、記憶與執行規則 | 學習何時搜尋、如何推理與回答 |

<div class="takeaway">訓練目標是讓模型在既定工具環境中學會自主研究，而不是取消 Harness。</div>

<div class="source-note">來源：CMU 11-768 Section 03。</div>

---

## 深度研究代理的推論迴圈

<div class="process compact-flow">
  <div class="process-step">① &lt;think&gt;<br><small>辨識資訊缺口、規劃下一步</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">② &lt;tool&gt;<br><small>產生搜尋或工具呼叫</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">③ Tool execution<br><small>執行搜尋、取得觀察</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">④ Append results<br><small>將新證據加入上下文</small></div>
  <div class="process-arrow">↺</div>
  <div class="process-step">⑤ &lt;answer&gt;<br><small>反覆回到 think；證據足夠後回答</small></div>
</div>

<div class="source-note">來源：CMU 11-768 Section 03，Deep research agent inference。</div>

---

## Data Creation & SFT：先建立可用的研究策略

- WebSailor-V2：隱藏目標實體名稱，將多個事實關係轉成線索，建立需要多步搜尋的問題。
- 以高品質教師研究軌跡進行監督式微調（SFT）。
- 暖啟動後，模型具備基本搜尋、推理與回答行為，再進入強化學習。

<div class="takeaway">SFT 學習示範軌跡；RL 則根據模型自己產生的軌跡與獎勵改善策略。</div>

<div class="source-note">來源：CMU 11-768 Section 03。</div>

---

## Data Creation：原教材 Allen Newell 案例

<div style="text-align:center"><img src="assets/paper-screenshots/training-newell.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">將目標人物名稱隱藏，把相關事實轉為線索，形成具有已知答案的多跳搜尋問題。</div>
<div class="source-note">來源：CMU 11-768，PDF p.67（原始教材截圖）。</div>

---

## RLVR：可驗證獎勵如何形成？

<div class="three-up">
  <div class="panel">
    <div class="kicker">01 · DATA + SFT</div>
    <h3>先學會基本軌跡</h3>
    <p>合成多跳問題；以高品質教師軌跡進行監督式微調，建立穩定的搜尋策略。</p>
  </div>
  <div class="panel">
    <div class="kicker">02 · RLVR</div>
    <h3>可驗證的獎勵</h3>
    <p>短答案有標準答案時，可用 Exact Match 作為可驗證獎勵。</p>
  </div>
  <div class="panel accent">
    <div class="kicker">03 · GRPO</div>
    <h3>組內相對比較</h3>
    <p>同題採樣多條軌跡，以組內相對獎勵更新，並用 KL 懲罰控制偏移。</p>
  </div>
</div>

$$
r_i=\operatorname{EM}(a_i,a_{\text{gold}})
$$

<div class="source-note">來源：CMU 11-768 Section 03；DeepSeekMath / GRPO。WebSailor-V2 為報告引用的多跳合成資料例子。</div>

---

## GRPO：如何利用多條研究軌跡更新模型？

1. 對同一問題採樣一組研究軌跡（Rollouts）。
2. 使用 RLVR 等獎勵機制評分，比較組內相對表現。
3. 以相對獎勵形成 Advantage，進行 Clipped update，並加入 KL 懲罰。
4. 非同步 Rollout 讓不同工具呼叫長度的軌跡各自完成，再組批更新。

<div class="takeaway">RLVR 定義獎勵；GRPO 定義策略更新方式。兩者可以搭配使用。</div>

<div class="source-note">來源：CMU 11-768 Section 03。</div>

---

## 為什麼短答案 RL 不夠？長文研究沒有唯一標準答案

<div class="two-cards">
  <div class="panel">
    <div class="kicker">SHORT-FORM QA</div>
    <h3>容易驗證</h3>
    <p>答案是否等於標準答案？</p>
    <div class="formula">Exact Match</div>
  </div>
  <div class="panel accent">
    <div class="kicker">LONG-FORM RESEARCH</div>
    <h3>需要多面向判斷</h3>
    <p>覆蓋率、相關性、事實正確性、引用支持度、論述組織。</p>
    <div class="formula">Rubric-based Judgment</div>
  </div>
</div>

<div class="takeaway">靜態準則可能寫得太粗略，也可能無法涵蓋模型在搜尋過程中新發現的重要資訊。</div>
<div class="source-note">來源：CMU 11-768 Section 03，DR Tulu: evolving rubrics for RL。</div>

---

## RLER：從靜態準則走向動態演化準則

<div class="three-up">
  <div class="panel">
    <div class="kicker">01 · STATIC RUBRICS</div>
    <h3>先寫好標準</h3>
    <p>依題目預先定義評分項目；但固定準則可能漏掉搜尋中新發現的關鍵資訊。</p>
  </div>
  <div class="panel">
    <div class="kicker">02 · RLER</div>
    <h3>讓證據推動準則演化</h3>
    <p>比較多條 Rollout，並結合最新檢索證據，產生正向與負向的實例準則。</p>
  </div>
  <div class="panel accent">
    <div class="kicker">03 · ON-POLICY FEEDBACK</div>
    <h3>用新準則更新模型</h3>
    <p>將持久準則與實例準則放入 Rubric buffer，形成更有鑑別力的回饋。</p>
  </div>
</div>

<div class="takeaway">關鍵轉變：評分標準不再完全預先寫死，而是隨 Rollout 表現與新證據持續精進。</div>
<div class="source-note">來源：CMU 11-768 Section 03；DR Tulu-8B / RLER，Shao*, Asai* et al., ICML 2026 Oral。</div>

---

## RLER 如何演化 Rubrics？

<div class="process compact-flow">
  <div class="process-step">Rubric buffer<br><small>持久準則＋動態實例準則</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">多條 On-policy Rollouts<br><small>模型在搜尋環境中產生不同回答</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">比較回答＋檢索證據<br><small>找出正確揭露與錯誤宣稱</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">生成正向／負向實例準則<br><small>補充靜態準則沒寫到的細節</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">Rubric judge → 更新策略模型</div>
</div>

$$
S(x,y)=\sum_{k=1}^{K} w_k\cdot \operatorname{JUDGE}(r_k,y)
$$

<div class="source-note">來源：CMU 11-768 Section 03，DR Tulu: evolving rubrics for RL。</div>

---

## RLER 原教材案例：STAT3 activation

**原題（中譯）：** 如何透過基因工程改造 T 細胞，改變 T 細胞與巨噬細胞之間的細胞激素訊號，作為 IBD 的抗發炎療法？

| 初始準則 | 新增準則（比較 Rollout 後） |
|---|---|
| 引用 IL-10 工程化 T 細胞降低結腸炎嚴重程度 | 正向：指出 IL-10 透過 STAT3 activation 抑制巨噬細胞 TNF-α |
| 說明 IL-10 過度表現抑制巨噬細胞 TNF-α | 正向：指出全身性 IL-6 未增加，且未觀察到細胞激素釋放症候群 |
| — | 負向：懲罰錯誤宣稱抗發炎細胞激素上調促發炎訊號 |

<div class="takeaway">新增準則來自回答差異與搜尋資訊，而非單純增加固定評分項目。</div>
<div class="source-note">來源：CMU 11-768，PDF p.93／標示 p.42；教材示例，非醫療建議。</div>

---

## RLER：原始案例的完整訓練迴圈

<div style="text-align:center"><img src="assets/paper-screenshots/rler-original.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">由左至右：初始準則與問題 → 三條 Rollout → 對比生成新準則 → 更新 buffer → 評分與策略更新。</div>
<div class="source-note">來源：CMU 11-768，PDF p.93／標示 p.42（原始教材截圖）。</div>

---

## RLER 的實驗訊號：準則演化與成本效益

<div class="metric-row">
  <div><b>+15.6%</b><span>DR Tulu-8B 平均表現<br>高於 Tongyi DR-30B-A3B</span></div>
  <div><b>+0.7%</b><span>報告所列平均分<br>略高於 OpenAI DR</span></div>
  <div><b>~1,000×</b><span>單次查詢推論成本<br>約低於 OpenAI DR</span></div>
</div>

- Evolving rubrics 在 HealthBench、ScholarQABench v2、DeepResearch Bench 上優於無 RL、隨機獎勵與初始靜態準則。
- DR Tulu-8B：四項長文研究基準平均表現具競爭力。

<div class="takeaway">閱讀這組結果時，仍需一起看基準組成、評分方法與成本計算邊界。</div>
<div class="source-note">來源：CMU 11-768 Section 03；DR Tulu-8B / RLER。以上為報告所整理的論文結果。</div>

---

## 3.3｜Why AgentIR？傳統檢索器的兩個盲點

<div class="two-cards"><div class="panel"><h3>訓練資料不足</h3><p>全域答案的相關文件，不一定能標示每個中間搜尋步驟所需的證據。</p><p><b>DR-Synth</b>：合成局部相關性標籤。</p></div><div class="panel accent"><h3>輸入脈絡不足</h3><p>代理知道當前資訊缺口，但檢索器只收到短查詢。</p><p><b>AgentIR</b>：加入當前推理。</p></div></div>

<div class="source-note">來源：CMU 11-768 Section 04。</div>

---

## 中間搜尋：全域相關性不等於局部相關性

| 研究軌跡中的資訊 | 用途 |
|---|---|
| Q、A | 全域問題與答案 |
| τₜ | 當前推理與資訊缺口 |
| qₜ、Oₜ | 中間查詢與候選文件 |
| P | 全域標準答案對應文件 |

<div class="takeaway">DR-Synth 利用全域資訊與中間候選文件合成局部標籤；AgentIR 在檢索時使用當前推理與查詢。</div>

<div class="source-note">來源：CMU 11-768 Section 04。</div>

---

## DR-Synth：替中間搜尋步驟補上局部相關性標籤

1. 收集代理中間步驟的查詢 \(q_t\) 與候選文件 \(O_t\)。
2. 將全域標準答案對應文件（Global Golds）混入候選集合。
3. 連同全域問題 \(Q\) 與答案 \(A\)，交由 Listwise Reranker 排序。
4. 產生哪些文件真正有助於當前搜尋步驟的正負標籤。

<div class="takeaway">DR-Synth 解決「中間搜尋步驟缺乏訓練標籤」；AgentIR 解決「檢索器看不到推理脈絡」。</div>
<div class="source-note">來源：Chen et al., DR-Synth / AgentIR, COLM 2026；CMU 11-768 Section 04。</div>

---

## DR-Synth：原始局部標籤生成架構

<div style="text-align:center"><img src="assets/paper-screenshots/dr-synth.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">以全域答案與候選文件協助判斷中間查詢的局部相關性，形成檢索器訓練資料。</div>
<div class="source-note">來源：CMU 11-768，PDF p.111／標示 p.53（原始教材截圖）。</div>

---

## AgentIR：檢索器也要知道代理「正在推理什麼」

<div class="two-cards">
  <div class="panel">
    <div class="kicker">TRADITIONAL RETRIEVER</div>
    <h3>只看到查詢 qₜ</h3>
    <p>短查詢可能省略全域問題與當前推理的脈絡。</p>
  </div>
  <div class="panel accent">
    <div class="kicker">AGENTIR</div>
    <h3>同時看到 τₜ + qₜ</h3>
    <p>將當前推理過程與查詢一起編碼，判斷哪些文件能推進當前步驟。</p>
  </div>
</div>

<div class="takeaway">推理感知檢索：不只問「這份文件跟查詢像不像」，還問「它能否幫代理完成眼前這一步推理？」</div>
<div class="source-note">來源：Chen et al., DR-Synth / AgentIR, COLM 2026；CMU 11-768 Section 04。</div>

---

## AgentIR-4B：更少搜尋呼叫，取得更高準確率

| 搭配代理 | AgentIR-4B | 比較基線（報告所列） |
|---|---:|---:|
| Tongyi-DeepResearch | 66.3% | BM25 約 33–36%；Qwen3-Embed-8B 約 50% |
| oss-120b-high | 67.0% | 同上 |
| GLM-4.7 | 64.7% | 同上 |

<div class="takeaway">報告整理的實驗指出，AgentIR-4B 在不同代理設定下優於 BM25 與 Qwen3-Embed-8B，且以更少搜尋呼叫達成更高最終準確率。</div>
<div class="source-note">來源：Chen et al., AgentIR, COLM 2026；CMU 11-768 Section 04。比較數值依原論文實驗設定。</div>

---

<!-- _class: section -->
<!-- _paginate: false -->

<div class="section-no">04</div>

# Evaluation & Investigation

## 找到答案不等於完成可靠研究

<div class="section-note">研究品質必須同時看任務難度、答案品質、證據支持與評估環境。</div>

---

## 深度研究代理的四大評估維度

<div class="four-up">
  <div class="metric-card"><strong>01</strong><h3>搜尋複雜度</h3><p>是否需要多輪搜尋與跨來源整合？</p></div>
  <div class="metric-card"><strong>02</strong><h3>領域專業性</h3><p>是否需要領域知識引導搜尋策略？</p></div>
  <div class="metric-card"><strong>03</strong><h3>長文品質</h3><p>是否涵蓋關鍵要點且組織合理？</p></div>
  <div class="metric-card"><strong>04</strong><h3>證據支持度</h3><p>引用來源是否真的支持論點？</p></div>
</div>

<div class="source-note">來源：Stanford CS224V Part 3；CMU 11-768 Section 02。</div>

---

## Benchmark 也必須跟著任務升級

| 評估面向 | 代表基準／方法 | 想測量什麼 |
|---|---|---|
| 搜尋複雜度 | BrowseComp、BrowseComp-Plus | 多輪搜尋、困難負樣本、固定語料 |
| 領域專業性 | MedBrowseComp、FinSearchComp | 醫療與金融等專業領域 |
| 長文品質 | ScholarQABench、ResearchQA、DeepResearch Bench II | 覆蓋、相關性、專家準則 |
| 證據支持 | DeepResearch Bench FACT | 引用來源是否支持具體論點 |

<div class="takeaway">傳統 QA 的單一正確答案，無法完整衡量長篇研究報告的品質。</div>
<div class="source-note">來源：CMU 11-768 Section 02；Stanford CS224V Part 3。</div>

---

## LLM-as-a-Judge：評分方式也會影響結論

<div class="four-up">
  <div class="metric-card"><strong>1–10</strong><h3>直接打分</h3><p>容易實作，但雜訊較大、可能被操弄。</p></div>
  <div class="metric-card"><strong>A/B</strong><h3>兩兩比較</h3><p>注意順序、長度與模型自我偏好。</p></div>
  <div class="metric-card"><strong>Yes/No</strong><h3>Rubric items</h3><p>逐項檢核，較容易稽核與定位失分。</p></div>
  <div class="metric-card"><strong>Agent</strong><h3>Agent-as-a-Judge</h3><p>以檢核樹驗證複雜的即時任務。</p></div>
</div>

<div class="callout">準則本身也可能錯：ResearchQA 專家稽核中，約 15% 自動生成準則被判定空洞、錯誤或語意不清。</div>
<div class="source-note">來源：Stanford CS224V Part 3；CMU 11-768 Section 02。</div>

---

## 三個評估地雷：引用、飽和、污染

<div class="three-up">
  <div class="panel">
    <div class="kicker">01 · CITATION</div>
    <h3>引用不等於支持</h3>
    <p>DeepTRACE 審計：多數系統真實引用支持率約 40–80%；STORM 為 85%。不能只獎勵引用數量。</p>
  </div>
  <div class="panel">
    <div class="kicker">02 · SATURATION</div>
    <h3>基準會飽和</h3>
    <p>分數提升可能混合模型能力、Token 預算、題目難度與人類評分一致性。</p>
  </div>
  <div class="panel accent">
    <div class="kicker">03 · CONTAMINATION</div>
    <h3>搜尋時資料污染</h3>
    <p>代理可能搜尋到測試題洩漏頁或答案卷；必須記錄 Fetch logs 並控制評估環境。</p>
  </div>
</div>

<div class="source-note">來源：Stanford CS224V Part 3、Appendix A6–A9。數字為報告所引研究結果。</div>

---

## FACT：驗證「來源真的支持這句話」

<div class="process">
  <div class="process-step">報告中的論點<br><small>Claim</small></div>
  <div class="process-arrow">＋</div>
  <div class="process-step">引用 URL<br><small>Evidence link</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">重新讀取來源<br><small>Fetch</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">判定支持度<br><small>Support / No support</small></div>
</div>

- Citation accuracy：引用是否正確、可解析？
- Effective citations：來源是否真正支持論點？

<div class="takeaway">可靠引用不是「附上連結」，而是「每個重要主張都能被來源支持」。</div>
<div class="source-note">來源：DeepResearch Bench (FACT)；Stanford CS224V Part 3。</div>

---

## 4.3｜從成果評估走向假設驅動調查

| 一般搜尋的風險 | 假設驅動調查 |
|---|---|
| 依初始信念產生查詢 | 明確提出可檢驗的假設 |
| 可能偏向支持性資訊 | 主動搜尋反證 |
| 累積更多資料 | 尋找能區分可能解釋的證據 |

<div class="takeaway">FACT 檢查引用是否支持論點；GRILL 與 SHELDON 進一步改善研究過程本身。</div>

<div class="source-note">來源：Stanford CS224V Part 4。</div>

---

## GRILL：把文獻研究變成假設檢驗

<div class="process compact-flow">
  <div class="process-step">提出可驗證假設<br><small>Make hypotheses explicit</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">初篩 Screen<br><small>低成本快速排除</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">深度測試 Deep test<br><small>刻意搜尋反證</small></div>
  <div class="process-arrow">→</div>
  <div class="process-step">遇到反證 → 修正假設 → 再驗證</div>
  <div class="process-arrow">→</div>
  <div class="process-step">Supported / Contested / Refuted</div>
</div>

<div class="takeaway">核心不是替初始信念找支持，而是主動尋找能區分不同解釋的證據。</div>
<div class="source-note">來源：Stanford CS224V Part 4，GRILL: Deep Research for Investigative Problems。</div>

---

## GRILL：反證如何改變研究結論？

- Screen：確認假設是否至少有文獻支持；無基礎者先排除。
- Deep test：成本約為初篩五倍，主動尋找反例或相矛盾研究。
- 發現反證時，提出能解釋反證的新假設，再次檢驗；每條路線最多修正兩次。
- 保留被推翻的假設與理由；若後續找到獨立支持來源，可重新測試。

<div class="takeaway">Supported 代表本次搜尋找到支持且未找到反證，不代表已證明為真。</div>
<div class="source-note">來源：Stanford CS224V，PDF pp.56–57／標示 pp.57–58。</div>

---

## GRILL：原始假設修正流程

<div style="text-align:center"><img src="assets/paper-screenshots/grill-refinement.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">教材提供的是通用修正流程，未列具體文獻調查個案；因此不另造案例。</div>
<div class="source-note">來源：Stanford CS224V，PDF p.57／標示 p.58（原始教材截圖）。</div>

---

## SHELDON：在假設空間與觀察空間雙重搜尋

<div class="split">
  <div class="panel">
    <div class="kicker">HYPOTHESIS SPACE</div>
    <h3>可能原因</h3>
    <p>例如：付款服務失效？商品目錄故障？網路不可達？</p>
  </div>
  <div class="arrow">↔</div>
  <div class="panel accent">
    <div class="kicker">OBSERVATION SPACE</div>
    <h3>可檢驗證據</h3>
    <p>Metrics、traces、程式碼與測試結果，支持或推翻假設。</p>
  </div>
</div>

- Explore 模組整合不同觀察中的反證，生成新假設。
- 對比分析協助把寬泛假設精煉成可操作的故障原因。

<div class="source-note">來源：Stanford CS224V Part 4，SHELDON: Example: an ORCA-Bench incident。</div>

---

## SHELDON：Dual Search 原始架構

<div style="text-align:center"><img src="assets/paper-screenshots/sheldon-dual.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">測試假設產生觀察，從多個觀察抽象出 Insights，再提出新的假設。</div>
<div class="source-note">來源：Stanford CS224V，PDF p.58／標示 p.59（原始教材截圖）。</div>

---

## SHELDON 原教材案例：ORCA-Bench 故障診斷

**事件：結帳與瀏覽功能同時失效；可用證據包含 metrics、traces、程式碼。**

| 階段 | 原教材案例 |
|---|---|
| 第一輪 | 測試 h₂、h₆，分別取得推翻它們的 O₇、O₁₄ |
| Explore | 跨觀察整合兩項反證，生成 h₁₀：paymentFailure |
| 精煉 | 程式碼觀察將 h₆、h₇ 精煉為 h₁₅：paymentUnreachable、h₁₃：productCatalogFailure |

<div class="takeaway">觀察不只是驗證既有假設，也能成為生成新假設的搜尋空間。</div>

<div class="source-note">來源：Stanford CS224V Part 4。</div>

---

## SHELDON：ORCA-Bench 原始調查軌跡

<div style="text-align:center"><img src="assets/paper-screenshots/sheldon-orca.png" style="height:390px;max-width:100%;object-fit:contain" /></div>

<div style="font-size:0.72em;margin-top:8px">灰色：測試產生觀察；紅色：精煉假設；藍色：Explore 重用觀察以產生新假設。</div>
<div class="source-note">來源：Stanford CS224V，PDF p.59／標示 p.60（原始教材截圖）。</div>

---

## SHELDON：實驗顯示雙重搜尋與對比分析有幫助

| Benchmark | SHELDON | 同款基礎模型最佳基線 |
|---|---:|---:|
| DiagnosisArena | 84.00 | 78.00 |
| ORCA-Bench | 66.67 | 40.00 |
| ARC-AGI-2 | 59.17 | 47.50 |

<div class="takeaway">消融結果：移除觀察空間，DiagnosisArena 下降 14.0、ORCA-Bench 下降 13.3；移除對比分析，前三項基準下降約 6–10 分。</div>
<div class="source-note">來源：Stanford CS224V Part 4。比較基線為報告所列 GPT-5.6-TERRA 設定。</div>

---

## GRILL vs. SHELDON：兩種假設驅動調查

| 面向 | GRILL | SHELDON |
|---|---|---|
| 應用 | 科學文獻調查 | 故障診斷、推理、最佳化 |
| 核心 | Screen、Deep test | Dual search、對比分析 |
| 反證用途 | 修正假設並重驗 | 修正或探索新假設 |
| 證據 | 真實研究論文 | Metrics、traces、code 等 |

<div class="takeaway">共同目標：避免只尋找支持初始信念的資訊。</div>

<div class="source-note">來源：Stanford CS224V Part 4。</div>

---

## 把四個模組串成一個 Deep Research 系統

<div class="stack">
  <div class="stack-layer top"><b>評估與調查</b><span>Rubrics、FACT、反證、假設檢驗</span></div>
  <div class="stack-layer"><b>代理與協作</b><span>Plan、Search、Read、Reflect、Human checkpoints</span></div>
  <div class="stack-layer"><b>檢索與索引</b><span>Hybrid、Rerank、Late Chunking、RAPTOR</span></div>
  <div class="stack-layer bottom"><b>資料與模型</b><span>Corpus、Embedding、LLM、Tools、Memory</span></div>
</div>

<div class="takeaway">真正的進步來自系統協同：檢索決定證據入口，代理決定探索路徑，訓練改善策略，評估守住可信度。</div>

---

<!-- _class: discussion -->
<!-- _paginate: false -->

<div class="eyebrow">DISCUSSION</div>

# 把研究代理帶回實務

1. 何時該從 Hybrid Search + Rerank 升級到 Agentic 迴圈？
2. 如何在可控性、成本與人機協作之間取捨？
3. 動態演化準則如何避免準則漂移？
4. 團隊最缺的是檢索、編排，還是可靠的評估機制？

<div class="closing-line">Thank you · Questions & Discussion</div>

---

## 主要教材與論文來源（1/2）

**課程教材**
- Stanford CS329Z — *Engineering AI Agents: RAG + Agents*（Diyi Yang）。
- Stanford CS224V — *Knowledge Curation (Deep Research Agents)*（Yucheng Jiang, Harshit Joshi, Priyank Shethia, Monica Lam）。
- CMU 11-768 — *Deep Research Agents: Tasks, Benchmarks, and Methods*（Akari Asai）。

**檢索與索引**
- Günther et al. (2024). *Late Chunking: Contextual Chunk Embeddings Using Long-Context Embedding Models*. arXiv:2409.04701.
- Sarthi et al. (2024). *RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval*. ICLR 2024.
- Edge et al. (2024). *From Local to Global: A Graph RAG Approach to Query-Focused Summarization*.

<div class="source-note">投影片內容以讀書會彙整報告所列來源與章節為依據；正式引用請回到原始論文與課程投影片核對版本、頁碼及實驗設定。</div>

---

## 主要教材與論文來源（2/2）

**Agent、協作與研究系統**
- Shao et al. (2024). *Assisting in Writing Wikipedia-like Articles From Scratch with Large Language Models*. STORM / NAACL 2024.
- Jiang et al. (2024). *Co-STORM: A Knowledge Curation System for Diverse, Accurate, and Comprehensive Knowledge*. EMNLP 2024.
- Asai et al. (2024/2026). *OpenScholar* / *ScholarQABench*.

**訓練、檢索與評估**
- DeepSeekMath (2024). *Group Relative Policy Optimization (GRPO)*.
- Shao*, Asai* et al. (2026). *DR Tulu: Reinforcement Learning with Evolving Rubrics*. ICML 2026 Oral.
- Chen et al. (2026). *DR-Synth / AgentIR*. COLM 2026.
- Stanford OVAL. *GRILL* and *SHELDON*（Stanford CS224V Part 4 所整理之研究）。

---

## AI 協作與內容整理說明

本簡報由本人依據課程教材與研究論文進行選題、整理、編排與核對，並使用 **ChatGPT** 與 **Google NotebookLM** 協助：

- 彙整多份課程投影片與論文內容，建立主題脈絡。
- 協助比較研究方法、整理實驗結果與形成簡報大綱。
- 協助生成投影片初稿、視覺化表達與文字潤飾。

**AI 工具提供的是整理與草稿協助；本簡報的內容取捨、論述編排與最終核對由本人負責。** 技術主張與數據應以原始教材及論文為準。

