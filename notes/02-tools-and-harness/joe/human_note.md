# CS329Z L4 Tool Use 聽課筆記

- 投影片：[CS329Z Lecture 4: Tool Use](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf)（Diyi Yang）
- 頁碼是投影片上印的頁碼（原本的 p14 是隱藏頁，所以從 p15 開始，PDF 頁數會比這裡寫的頁碼少一頁）
- 「對照投影片」的小框是 AI 協助對照原文加上的，其他是我自己的筆記

[回到單元 02 筆記](index.md)

## Part 1：Wrap up RAG

### p4 Issues with RAG

投影片把 RAG 的問題分成三類：Retrieval-side、Reader-side、Loop-side。

- Lost in the middle：等等會講（p6）
- Evidence conflict（衝突的事實）：例如「喝牛奶有益身體健康嗎？」，找到的資料有正反兩面
- Compounding error：Retrieval、Ranking……每一步都可能出錯，一開始就錯，後面就會錯很多

> 對照投影片：其他幾項是 Recall ceiling、Stale index、Permission leak（Retrieval-side），Distraction（Reader-side），No stopping rule、Prompt injection（Loop-side）。

### p6 LM's can't pay attention to the entire context（Liu+ 2023）

實驗設定：給定 QA 題目和一堆文件，其中一些無關，只有一份有正確答案。

- x 軸：正確答案文件所在的位置
- y 軸：答對的機率
- 顏色：不同的模型

想說的事：只是把正確答案的文件放在不同的位置，就會影響準確度。也就是說，位置會影響 LLM，結果呈現 U 型。

> 對照投影片：投影片上的 56% 是 **Closed-Book**（完全不給文件），88.5% 是 **Oracle**（只給那一份相關文件）。所以 56% 不是「相關和無關混在一起」的分數，可以再確認一下自己的理解。論文：[Lost in the Middle](https://arxiv.org/abs/2307.03172)

### p7 In practice: LMs cannot use many documents

（以下到「為什麼黃線都比較高」為止，是 AI 協助整理，已對照 [Lost in the Middle](https://arxiv.org/abs/2307.03172) 第 5 節與 Figure 11）

這個實驗是一般的 RAG 流程，分兩個角色：

- Retriever（檢索器）：論文用的是 Contriever（Izacard et al. 2021，在 MS-MARCO 上 fine-tune 過）。它是一種 dense retriever，會從 Wikipedia 撈出和問題最相關的前 k 份文件。
- Reader（閱讀者）：就是圖裡那些 LLM（claude-1.3、gpt-3.5-turbo 等）。撈到的文件直接放進 prompt，讓模型回答。

圖上的線：

- 黃線（contriever recall）量的是 retriever：撈回來的 k 份文件裡，有多少比例的題目真的含有正確答案。
- 其他線量的是 reader：模型的回答裡有沒有出現標準答案（論文原文是 "whether any of the annotated answers appear in the predicted output"）。

論文沒有用公式寫出 recall 的定義，「含有正確答案的比例」是這類實驗的慣用定義，從前後文判斷。

為什麼黃線都比較高：黃線可以看成 reader 能做到的上限，答案得先在文件裡，模型才有機會從文件中讀到它。兩條線之間的差距，就是「答案已經放在 prompt 裡，模型卻沒有用上」的部分。

Metric 低落的原因：

1. 「迷失在中間」效應（Lost in the Middle）
2. 干擾文件（Distractors）帶來的噪音稀釋
3. 「塞得下（Long Context）」不等於「讀得懂（Long Reasoning）」


### p8–9 LLMs citation and hallucinations（Liu et al., 2023）

論文：[Evaluating Verifiability in Generative Search Engines](https://arxiv.org/abs/2304.09848)

使用 Generative Search Engine，他們回覆會附上參考連結，每句話後面附上行內引用（in-line citation）。

回答看起來有用，流利的分數都很高，5 最高。

但實際驗證他們的 citations 時，precision、recall 都滿低的：

- recall 51.5%：只有一半的句子被引用完整支持
- precision 74.5%：四個引用裡約有一個沒有支持它所在的句子

## Part 2：Why tools? / What are tools?

### p16 LLMs Cannot Solving That?

LLM 不能解決的那些問題：real time data access、math

tool call could solve that!

### p18 Why Tools? / p19 What Are Tools? / p20 Scenarios of Tool Use

Tools as the hand for LLMs

Another special skilled LM could also be a tool

## Part 3：Learning to call tools — Toolformer

論文：[Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/abs/2302.04761)（Schick et al., 2023，Meta AI Research 與 Universitat Pompeu Fabra）

### p23–25 Toolformer（2023，GPT-J 6B）

We need new algorithm

framing 文字接龍 models to use a tool

- x：前文 context
- y：後文的真實字串
- f：tool call（for Toolformer，5+1 tools clf with correct argument；5 個工具 + 1 個不用 tool）

> 對照投影片：p24 的 5 個工具是 Q&A system、calculator、search engine、translation system、calendar。圖上的 ∅ 是 calendar 的輸入（calendar 不需要參數），不是工具。「不用 tool」對應到 p28 的 filter：只有比「不呼叫 API」更能降低後文 loss 的 API call 才會被留下來。

### p26–29 Toolformer：(1) Sample、(2) Execute、(3) Filter API Calls

execution & loss func

#### Why weighted about positioning：為什麼 loss 要乘 $w_{j-i}$

（AI 協助整理，公式與參數已對照 [Toolformer](https://arxiv.org/abs/2302.04761) 第 2 節與附錄 A）

先看符號：

- $i$：API call 插入的位置
- $j$：目前在算 loss 的 token 位置，從 $j=i$（呼叫之後的第一個 token）一路加到句尾 $n$
- $j-i$：這個 token 離 API call 有多遠

$$L_i(\mathbf{z}) = -\sum_{j=i}^{n} w_{j-i} \cdot \log p_M(x_j \mid \mathbf{z}, x_{1:j-1})$$

核心想法：API 的結果只會幫助預測它「附近」的 token，離得越遠，影響越小。論文自己的說法是，加權是為了確保 API call 出現在「API 提供的資訊真的對模型有幫助」的位置附近。

例子：`Out of 1400 participants, 400 (or [Calculator(400/1400) → 0.29] 29%) passed the test.`。0.29 出來之後，最受益的是緊接著的 29，幾乎可以直接照抄；但 passed the test 和這個計算結果關係不大。

如果不加權，後面所有 token 一律等權重相加，會有兩個問題：

1. 訊號被稀釋：真正受益的只有前幾個 token，後面幾十個 token 的 loss 差異大多是雜訊。
2. 篩選會誤判：Filter 的標準是 $L_i^- - L_i^+ \geq \tau_f$，差距夠大才保留。如果雜訊把差距蓋掉，好的 API call 會被誤丟。

（這兩點是推論，論文沒有這樣明寫。）

所以乘上一個隨距離遞減的權重，讓 loss 只聚焦在 API call 後面最相關的幾個 token。論文的做法：

$$w_t = \frac{\tilde w_t}{\sum_s \tilde w_s}, \quad \tilde w_t = \max(0,\ 1 - 0.2\,t)$$

$t \geq 5$ 的權重都是 0，也就是只有呼叫後的前 5 個 token 會被算進去。

> 對照論文：$L_i^-$ 不只是「不呼叫 API」，而是取「不呼叫 API」和「呼叫但不給結果」兩者中較小的 loss。$L_i^+$ 是「呼叫並給結果」。預設 $\tau_f = 1.0$（各工具會個別調整）。

#### Minimum example

假設 API call 後面只看 6 個 token，$t = j-i = 0 \ldots 5$。

權重：$\tilde w = [1,\ 0.8,\ 0.6,\ 0.4,\ 0.2,\ 0]$，總和 3.0，normalize 後：

$w \approx [0.333,\ 0.267,\ 0.200,\ 0.133,\ 0.067,\ 0]$

每個 token 的 $-\log p$（數字是假設的）：

| t | token | 沒有 API call（$L^-$） | 有 call + 結果（$L^+$） |
|---|---|---|---|
| 0 | 29 | 3.0（模型只能猜） | 0.1（照抄 0.29） |
| 1 | % | 0.1 | 0.1 |
| 2 | ) | 0.2 | 0.2 |
| 3 | passed | 1.5 | 1.5 |
| 4 | the | 0.3 | 0.3 |
| 5 | test | 0.5 | 0.5 |

算出來：

| | $L^-$ | $L^+$ | 差距 $L^- - L^+$ |
|---|---|---|---|
| 加權 | $0.333 \times 3.0 + 0.267 \times 0.1 + 0.2 \times 0.2 + 0.133 \times 1.5 + 0.067 \times 0.3 \approx 1.29$ | $\approx 0.32$ | **≈ 0.97** |
| 不加權（每個 1/6） | $5.6 / 6 \approx 0.93$ | $2.7 / 6 = 0.45$ | **≈ 0.48** |

只有 t=0 這個 token 真的受益。加權後，這個差距在總 loss 裡佔的比重變大，差距大約是不加權的兩倍。句子越長、後面的無關 token 越多，不加權的差距會被稀釋得越厲害。

（這個例子的差距 0.97 還是略低於預設的 $\tau_f = 1.0$，照論文的標準會被丟掉。這只是假設的數字，用來看加權的效果。）

### p31–32 Toolformer Result on Diverse Tasks / GPT-2 Models with and without Toolformer

result


### p33–36 ToolkenGPT：View Tools as "Words"?

論文：[ToolkenGPT: Augmenting Frozen Language Models with Massive Tools via Tool Embeddings](https://arxiv.org/abs/2305.11554)（Hao et al.）

Toolken（Token）

把 Tool Use 視為一種 word token，模型就能夠自己預測出什麼時候該用 tool

（以下到「One Hop & Multi-Hops」之前是 AI 協助整理，公式、訓練資料與推論流程已對照投影片和論文第 3 節）

ToolkenGPT 在詞表旁邊多加一組 tool embedding $W_\tau$，每個工具是一個 toolken，模型每一步在「字」和「工具」之間一起做 softmax。

和其他做法的差別：

| | 加一個新工具要做什麼 |
|---|---|
| 以往做法（fine-tune LLM，或 classification） | 重新訓練整個模型，或改分類頭 |
| In-context（把所有工具說明塞進 prompt） | 工具一多就塞不下 context |
| ToolkenGPT | 在 $W_\tau$ 加一列，只訓練這一列，LLM 凍結 |

新工具還是需要一些「這個工具在什麼情境下該被呼叫」的資料來學它的 embedding。工具太多時，相似工具會互相混淆，這是實際會遇到的問題。

> 對照投影片 p36：實驗的工具數量從 30 到 234 個（右圖 x 軸，Number of relations (used tools)），「上萬個工具」是理論上可以擴充，不是已經驗證過的結論。

#### p34 ToolkenGPT Framework

核心公式：

$$P(t_i \mid t_{<i}) = \mathrm{softmax}([W_\nu; W_\tau] \cdot h_{i-1})$$

$W_\nu$ 是原本凍結的詞表 embedding，$W_\tau$ 是新增的 toolken embedding，兩個接在一起算 softmax。所以「選工具」跟「選下一個字」是同一個動作。

推論流程五個步驟：

1. Toolken predicted：模型預測出某個 toolken，等於做了「模式切換」，代表現在該用工具了。
2. Generation pauses：暫停生成，把 context 搬到另一個 prompt。
3. Tool-mode prompt：這個 prompt 裡放 `[tool](args)` 格式的示範。
4. Arguments filled：靠 in-context learning 把參數填好。toolken 只負責決定「用哪個工具」，參數是 LLM 用 ICL 填的。
5. Tool executes：執行工具，回傳值接回原本的生成流程（reasoning mode）。

#### p35 Learning Toolken Embeddings

以 `the area is 256 square feet` 為例，原句 $s$ 被改寫成 $s'$：

- $s$：`the area is 2 5 6 square feet`
- $s'$：`the area is [square] [N/A] [N/A] square feet`
- 工具結果是 2 5 6，第一個結果 token 的位置換成 `[square]`（toolken），代表「模型在這裡該決定呼叫這個工具」。
- 後面的 5 6 標成 `[N/A]`。這些是工具算出來的，不是 LLM 該預測的，所以不算 loss。

$$\mathcal{L}(W_\tau) = \sum_{(s,s') \in \mathcal{D}} \sum_{i=1}^{N} -\log P(t'_i \mid t_{<i}) \cdot \mathbb{1}[t'_i \neq \text{N/A}]$$

重點：

- 指示函數 $\mathbb{1}[\cdot]$ 把 N/A 的位置遮掉。
- 只更新 $W_\tau$，LLM 本體不動，所以訓練很輕。

投影片上寫 "loss only at toolken positions"，這句偏簡化。從公式看，所有非 N/A 的位置都有算 loss，包含普通文字的位置；那些位置的作用是教模型「這裡不該預測 toolken」。論文原文也只說忽略 [N/A] tokens。

Training data：有 ground-truth 工具呼叫的資料集（例如數學題的計算過程），或是用 LLM 合成的資料。這就是「從 classification 變成 token」的實際訓練方式：不用額外的分類頭，工具選擇直接變成語言模型的 next-token prediction。

#### p36 ToolkenGPT involving different numbers of tools

One Hop & Multi-Hops

（AI 協助整理，例子是自己舉的）

Hop = 解題時需要「呼叫工具」的步驟數。

| | 意思 | 例子 |
|---|---|---|
| One-hop | 只要呼叫 1 次工具就能解完 | 「25 的平方是多少？」→ `[square](25)` |
| Multi-hop | 要連續呼叫多次，前一個工具的輸出是下一個工具的輸入 | 「25 的平方，再加上 17，結果開根號是多少？」→ `square(25)` → `add(625, 17)` → `sqrt(642)` |

FuncQA 有 13 種算術工具，所以兩種題目都要「選對工具」，multi-hop 還要「選對順序、串起來」。

為什麼 multi-hop 這麼難：

- 錯誤會累積：每一步都有機率選錯工具或填錯參數，三步都對的機率是各步機率相乘。
- 要規劃：模型得先知道整個題目需要拆成哪幾步。
- 中間結果要正確傳遞：第一步的輸出要原封不動地接進第二步。

所以表格裡所有方法在 multi-hop 都掉得很慘（0.03～0.15）。

> 對照投影片 p36：表格寫的是 FuncQA (13)，multi-hop 的分數是 0-shot ChatGPT 0.09、CoT 0.03、ReAct 0.06、ToolkenGPT 0.15。

## Part 4：Scaling to many tools

### p37 Lecture Overview：Scaling to many tools

1. 1 hop tools（but a lot）
2. multi hop tools to solve the question, such as 15**2, sqrt, x3, /2 **256, ... etc

### p38–39 ToolLLM: Enable LLMs to Use 16k+ APIs

論文：[ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs](https://arxiv.org/abs/2307.16789)（Qin et al.，arXiv 2023，ICLR 2024）

- 單位：清華大學、ModelBest Inc.（面壁智能）、中國人民大學、Yale University、WeChat AI（騰訊）、知乎
- 被引用次數：Semantic Scholar 約 2,673 次、OpenAlex 約 2,006 次（2026-11-22 查詢，兩個資料庫算法不同）
- 程式碼與資料：[OpenBMB/ToolBench](https://github.com/OpenBMB/ToolBench)

（以下依論文實際做法改寫，AI 協助整理，已對照論文第 2–3 節與附錄 A.5）

Dataset Construction（ToolBench，全部用 ChatGPT 自動產生）

1. （X）API Collection：從 RapidAPI Hub 抓真實的 RESTful API，包含 API Documentation、參數說明。篩掉不能用的之後，留下 3,451 個工具、16,464 個 API，49 個類別。
2. （Y1）Instruction Generation：**先抽樣一組 API**，再請 ChatGPT 讀懂這些 API 的功能，產生使用者可能會問的指令，並同時標出每個指令會用到哪些 API（relevant APIs）。
    - I1：單一工具
    - I2：同一個類別裡挑 2–5 個工具組合（intra-category multi-tool）
    - I3：同一個 collection 裡挑 2–5 個工具組合（intra-collection multi-tool）
    - 論文說的理由：不從零發想指令再去找相關 API，而是先抽不同的 API 組合再產生指令，這樣才能涵蓋多樣的情境，尤其是多工具互相搭配的情境
3. （Y2）Solution Path Annotation：讓 ChatGPT 真的呼叫 API，記錄整個過程。
    - 每一步是：呼叫哪一個 API、帶什麼參數、拿到什麼回傳值，直到結束
    - 多加兩個特殊函式來結束：Finish with Final Answer、Finish by Giving Up
    - 搜尋方法是論文提出的 DFSDT（depth-first search-based decision tree）：一條路走不通時可以退回去試別的路，比 ReAct 只走一條路更容易找到解
    - 只保留成功的路徑，最後得到 126,486 組 (instruction, solution path)，總共真的呼叫了 469,585 次 API

Dataset = ToolBench

Training：ToolLLaMA

- 從 LLaMA-2 7B 做 supervised fine-tuning
- input：指令 + 可用 API 的說明
- output：一步一步的 API call trace（推理、呼叫、看回傳值），直到 Finish
- API 回傳值可能很長，所以用 positional interpolation 把 context length 從 4096 拉到 8192

用推薦系統的概念理解（自己的類比）

- retrieval（X-Y1）：API Retriever。用 Sentence-BERT 訓練 dense retriever，訓練資料就是 Y1 的 (instruction, relevant APIs)。把指令和 API 文件各自轉成 embedding，用相似度從 16k+ 個 API 裡挑出 **top 5** 給 ToolLLaMA。
- ranking（X-Y2）：論文沒有獨立的 ranking 模型。挑出的 5 個 API 裡要用哪個、用什麼順序、帶什麼參數，是 ToolLLaMA 自己在推理過程中決定的。

Eval：ToolEval，用 ChatGPT 當評審，不是和標準答案的 trace 逐步比對（同一個指令可能有很多條正確的路）

- **Pass Rate**：在有限的預算內有沒有完成指令。評審會先判斷指令是不是可解，再判斷解法有沒有通過；每條路徑讓評審判斷至少 4 次，取多數決。
- **Win Rate**：給評審同一個指令的兩條解法，問哪一條比較好；比較對象是 ChatGPT-ReAct。

### p44–46 Gorilla：AST Sub-Tree Matching / Improved accuracy with reduced hallucination / Learning to Use Tools: Summary

論文：[Gorilla: Large Language Model Connected with Massive APIs](https://arxiv.org/abs/2305.15334)（UC Berkeley、Microsoft Research）

（以下是 AI 協助整理，AST 的部分已對照 Gorilla 論文的「AST Sub-Tree Matching」小節與 Figure 4，時間與引用數查自 arXiv API 和 Semantic Scholar）

#### AST Sub-Tree Matching 是誰提出的

是 Gorilla 提出的，ToolLLM 只是沿用。

- 做法：把模型產生的 API call 解析成語法樹（AST），再和資料集裡每個 API 的樹比對，看能不能對上其中一棵子樹。Python 有預設參數，所以每個 API 會事先指定要比對哪些參數，例如 `torch.hub.load` 只比 `repo_or_dir` 和 `model`，`pretrained=True` 這種選填參數不比。
- 用它來定義兩種錯：
    - Hallucination：產生的 API call 對不上資料庫裡任何一個 API，等於呼叫了一個想像出來的工具
    - Error：API 存在，但呼叫方式錯了
- ToolLLM 在 OOD 實驗裡把 ToolLLaMA 拿到 Gorilla 的 APIBench 上測，"Following the original paper"，用的就是 Gorilla 的 hallucination rate 和 AST accuracy。

#### Gorilla 和 ToolLLM 的時間差

Gorilla 比 ToolLLM 早，兩篇在 arXiv 上的發表時間相差 68 天，大約 2 個月。

| | Gorilla | ToolLLM |
|---|---|---|
| arXiv 首次發表 | 2023-05-24 | 2023-07-31 |
| arXiv ID | 2305.15334 | 2307.16789 |
| 單位 | UC Berkeley、Microsoft Research | 清華大學等 |
| 會議 | NeurIPS | ICLR 2024 |
| Semantic Scholar 引用數（2026-11-22 查詢） | 約 1,906 | 約 2,673 |

所以 ToolLLM 可以把 Gorilla 當成比較對象：拿 Gorilla 的 APIBench 測試 ToolLLaMA 的泛化能力，也沿用了 Gorilla 的 AST accuracy 和 hallucination rate 這兩個指標。

會議欄是 Semantic Scholar 上的資料。Gorilla 只標了 NeurIPS，沒有寫年份，還沒到會議官網確認是哪一屆。

前面的 ToolkenGPT（arXiv 2305.11554）比 Gorilla 還早幾天，三篇都是 2023 年 5 到 7 月出來的。投影片的順序是 Toolformer → ToolkenGPT → ToolLLM → Gorilla，不是照發表時間排的。

## Part 5：Standard interfaces — REST, function calling, MCP

### p48–53 Why Standard Interfaces? / Three Generations / REST APIs / Function Calling / MCP / MCP Architecture

Do we need train every API call?

No, we standardize every API documentation by "MCP"

MCP Market Place?

Tool Discovery

So, in general, your model don't know the specific tools, but they know how to use tools

> 對照投影片（AI 協助）：
>
> - p48 的對比：Toolformer、ToolkenGPT、Gorilla 是「改模型去配合工具」，每多一個新 API 就要再訓練一次；REST、function calling、MCP 是「改工具的描述方式，讓任何模型都能用」，執行時給 schema，不用每個 API 都 fine-tune。
> - p49 把標準化分成三代，MCP 是最新的一代，不是唯一的做法：
>     - REST API（human-facing）：endpoint + 文件，模型要自己讀文件、手寫 request
>     - Function Calling（model-facing）：每個工具一份 JSON schema，模型輸出 name + arguments，由 harness 驗證後執行；限制是 schema 寫在各自的程式碼裡，換一個 API 就要重寫
>     - MCP（ecosystem-facing）：一個協定給所有 client 用，server 提供 tools、resources、prompts，執行時才探索有哪些工具，寫一次就能在不同 host 重複使用
> - Tool Discovery（`tools/list`）在 p54：client 問 server「你有哪些工具？」，server 回傳每個工具的 name、description 和 JSON `inputSchema`。

## Part 6：Evaluating tool use — BFCL, ToolBench, τ-bench

（AI 協助整理，對照投影片 p58–71、ToolLLM 論文第 3 節與附錄 A.5、τ-bench 論文。BFCL 的論文本機沒有，這部分只依投影片）

### p59–61 BFCL：Berkeley Function-Calling Leaderboard（Patil et al., 2025）

- 排行榜：<https://gorilla.cs.berkeley.edu/leaderboard.html>，投影片附的是 ICML 2025 的 poster 連結
- 和 Gorilla 同一個 Berkeley 團隊（Patil），可以看成 Gorilla 的 AST 評測的延伸版

三種評測方式（p60）：

| 方式 | 適用 |
|---|---|
| AST-based offline evaluation | 不執行，直接比對呼叫的結構 |
| 實際執行 function | 看真實世界的執行結果 |
| State-based evaluation | multi-step、multi-turn 的呼叫，看狀態 |

資料集：來自真實使用案例，有 Python、C++、Java、SQL 等語言，並測試 relevance / irrelevance（提供的 function 都不相關時，模型要能拒絕）。

p61 的三種題型：

| 題型 | 例子 | 正確行為 |
|---|---|---|
| Multiple Functions | 2 + 3，有 `add`、`mult` | 選對 `add(a=2, b=3)` |
| Parallel Functions | (2+3) 和 (4+5) | 同時呼叫兩次 `add` |
| Relevance Detection | 2 × 3，只有 `add` | 不呼叫，回報沒有合適的工具 |

p59 的排行榜截圖（2025 年 11 月）把評測分成 Agentic（Web Search、Memory）、Multi Turn、Single Turn（Non-live AST、Live AST）。前五名的 Single Turn AST 大多在 78–91，Multi Turn 只有 58–68：**單次呼叫幾乎解決了，多輪還差很多**。

### p62–63 ToolBench / ToolLLM（Qin et al., 2023）

- p62 寫的是「Crawl 6000+ real-world APIs」，但論文和 p63 的標題都是 16k（3,451 個工具、16,464 個 API），以論文為準
- p63 左圖：RapidAPI 的階層是 Category → Tool → API，每個 API 的文件有名稱、描述、必填/選填參數、code snippet、範例回傳值
- p63 右圖：I1 單一工具、I2 同類別多工具、I3 同 collection 多工具；抽出 API 和文件後交給 ChatGPT，產生「指令 + relevant APIs」

主要結果（論文 Table 4，Average 欄，Pass / Win）：

| 模型 | 方法 | Pass | Win |
|---|---|---|---|
| ChatGPT | ReAct | 40.2 | — |
| ChatGPT | DFSDT | 64.8 | 64.3 |
| GPT-4 | DFSDT | 71.1 | 70.4 |
| ToolLLaMA | ReAct | 29.0 | 47.0 |
| ToolLLaMA | DFSDT | 66.7 | 60.0 |
| ToolLLaMA | DFSDT + Retriever | 67.3 | 63.1 |
| Vicuna、Alpaca | ReAct & DFSDT | 0.0 | 0.0 |

- Win Rate 是和 ChatGPT-ReAct 比，超過 50% 代表比它好
- 除了 DFSDT + Retriever，其他都直接給正確的 API（oracle），等於假設使用者已經指定好要用哪些 API
- DFSDT 讓每個模型的 Pass Rate 都明顯上升；ChatGPT-ReAct 在 I3（跨類別多工具）只有 22.0，是最難的情境
- 沒有經過工具使用訓練的 Vicuna、Alpaca 完全不會用

### p64–69 τ-bench：Tool-Agent-User Interaction（Yao et al., 2024）

論文：[τ-bench](https://arxiv.org/abs/2406.12045)（Sierra），程式碼：[sierra-research/tau-bench](https://github.com/sierra-research/tau-bench)

設定（p64）：

- Tools：例如 `get_user_details`、`book_reservation`、`cancel_reservation`
- Domain policy 放在 system prompt：例如「Basic economy 不能改」「訂位 24 小時後不能取消」
- User 由 LLM 模擬，有自己的指令和個性
- agent 要一邊和使用者對話、一邊呼叫工具，還要遵守 policy

評分方式：**比對對話結束時的資料庫狀態和標註好的目標狀態**（也會檢查該回答的輸出），不是用 LLM 當評審。

p65 的 pass^k 和 pass@k（n 次試驗中成功 c 次）：

- pass^k = E[C(c, k) / C(n, k)]：隨機抽 k 次**全部**成功的機率，看穩定性
- pass@k = 1 − E[C(n−c, k) / C(n, k)]：k 次裡**至少一次**成功的機率，看潛力

| | τ-retail | τ-airline |
|---|---|---|
| Databases | 500 users、50 products、1,000 orders | 500 users、300 flights、2,000 reservations |
| API tools | 7 write、8 non-write | 6 write、7 non-write |
| Tasks | 115 | 50 |

p68 的結果：

- gpt-4o 的 pass^1：retail 61.2、airline 35.2、平均 48.2，是當時最好的
- Figure 3：同一個模型，function calling > ReAct > Act
- Figure 4：k 越大，pass@k 往上、pass^k 往下；論文說 gpt-4o 在 retail 的 pass^8 不到 25%。**做得到一次，不代表每次都做得到**

p69 τ-bench 的後續演進：

| 時間 | 版本 | 新增 |
|---|---|---|
| 2024-06 | τ-bench | retail、airline，pass^k |
| 2025-06 | τ²-bench | dual control：使用者也能操作環境，agent 要引導使用者動手；新增 telecom |
| 2026-02 | τ³-bench task audit | 修正 airline、retail 50 多個題目 |
| 2026-03 | τ-knowledge | 約 700 份文件的知識庫，結合檢索與 policy；新增 banking |
| 2026-03 | τ-voice | 即時語音，有插話、口音、背景噪音 |

### p70 Failure Modes in Tool Use

| 層級 | 失敗類型 | 例子 |
|---|---|---|
| Single call | Selection | 選錯工具，或不需要工具時硬要呼叫 |
| | Arguments | 捏造欄位、型別或單位錯誤 |
| | Hallucinated tool | 呼叫不存在的 API |
| Multi-step chain | Sequencing | 跳過前置呼叫、順序錯誤 |
| | Recovery | 一直重試同一個失敗的呼叫，不會退回 |
| Conversation | Policy | 在規則不允許的地方採取行動 |
| | Interaction | 自己假設，不問使用者 |
| | Non-determinism | 這次成功、重試卻失敗（pass^k） |

### p71 Lecture Summary

投影片把三個 benchmark 對應到三個層級：BFCL 是 single call、ToolBench 是 multi-step chain、τ-bench 是 tool-agent-user。

### 整理：各個評測怎麼看 trace

| 評測 | 測什麼 | 怎麼判對錯 | 多步 | 每一步都驗證 |
|---|---|---|---|---|
| Gorilla / APIBench | 單一 API call | AST sub-tree matching | ✗ | ✓ |
| BFCL | 單次、平行、多輪 | AST、實際執行、state-based | ✓ | 單次呼叫用 AST；多步看狀態 |
| ToolBench / ToolEval | 多工具指令 | ChatGPT 評審，Pass / Win Rate | ✓ | ✗ |
| τ-bench | 和使用者多輪對話 + policy | 最終資料庫狀態，pass^k | ✓ | ✗ 只看結果，但判定是確定的 |

- ToolEval 和 τ-bench 都不逐步驗證，差別在 ToolEval 由 LLM 判斷「完成得好不好」，τ-bench 直接比對資料庫，結果可以重現
- BFCL 的 state-based evaluation 在多步驟時看的是狀態，投影片沒有說會逐步檢查每次呼叫，待確認
