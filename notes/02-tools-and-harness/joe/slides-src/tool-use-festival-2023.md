---
marp: true
theme: default
paginate: true
size: 16:9
footer: 'Stanford CS329Z L4 Tool Use 導讀 · Joe ｜ 投影片截圖來源：CS329Z Lecture 4（Diyi Yang）、CMU 11-768 Lecture 2（Graham Neubig）'
style: |
  section { font-size: 30px; }
  section.lead h1 { font-size: 64px; }
  section.divider { background: #1f2a44; color: #fff; }
  section.divider h1, section.divider h2 { color: #fff; }
  footer { font-size: 14px; }
  table { font-size: 24px; }
  section.compact { font-size: 24px; padding-top: 40px; }
  section.compact table { font-size: 20px; margin: 4px 0 12px; }
  section.compact h2 { margin-bottom: 8px; }
  section.dense { font-size: 18px; padding-top: 24px; }
  section.dense table { font-size: 15px; margin: 2px 0 6px; }
  section.dense h2 { font-size: 32px; margin: 0 0 4px; }
  section.dense p { margin: 4px 0 2px; }
  section.side { font-size: 24px; }
  section.side h3 { margin-bottom: 4px; }
  section.code { font-size: 22px; padding-top: 32px; }
  section.code h2 { margin: 0 0 8px; }
  section.code pre { font-size: 17px; line-height: 1.35; margin: 0 0 10px; }
  section.code-fig { padding-left: 40px; padding-right: 24px; }
  section.code-fig pre { font-size: 15px; line-height: 1.3; }
  section.code-fig p { font-size: 16px; }
  section.top-text { justify-content: flex-start; text-align: center; }
  section.top-text p { margin: 0 0 16px; }
  section.top-text img { display: block; margin: 0 auto; }
---

<!-- _class: lead -->
<!-- _paginate: false -->

# Tool Use Festival in 2023

Stanford CS329Z Lecture 4: Tool Use

CMU 11-768 Lecture 2: Tool Use

ReAct

Joe

---

<!-- _class: compact dense -->

## 2023 / From RAG to Tool Use

**Issues about RAG**

| arXiv | 論文 | 一句話 |
|---|---|---|
| 2023-04 | Evaluating Verifiability | 附了引用，不代表引用是對的 |
| 2023-07 | Lost in the Middle | 文件放的位置會影響答案 |

**Learning to use tools**

| arXiv | 論文 | 一句話 |
|---|---|---|
| 2023-02 | Toolformer | 模型自己學會插入 API call |
| 2023-05 | ToolkenGPT | 把工具當成一個字 |
| 2023-05 | Gorilla | 用 AST 抓出呼叫不存在的 API |
| 2023-07 | ToolLLM | 16,000+ 個真實 API |

**Reasoning & Acting**

| 方法 | 出處 | 做法 | 弱點 |
|---|---|---|---|
| CoT | ReAct 的比較基準 | 只推理，不和外界互動 | 憑記憶回答，容易捏造事實 |
| Act-only | ReAct 的比較基準 | 只行動，沒有 thought | 不會拆解目標，容易迷路 |
| ReAct | 2022-10 | Thought → Action → Observation 交錯 | 一條路走到底，容易卡住 |
| DFSDT | ToolLLM，2023-07 | ReAct + 深度優先搜尋，走不通就退回 | 呼叫次數較多 |

---

<!-- _class: divider -->

# 1. RAG 的極限

RAG 給了模型證據，模型真的有用上嗎？

---

![bg contain](assets/cs329z-p04.png)

---

![bg right:60% contain](assets/cs329z-p10.png)

看起來流暢、有用，但：

- 只有 51.5% 的句子被引用完整支持
- 74.5% 的引用真的支持它的句子

**附了引用，就代表查證過了嗎？**

---

![bg right:65% contain](assets/cs329z-p06.png)

只是把正確答案換個位置，準確度就變了。

**為什麼中間的最容易被忽略？**

---

![bg right:65% contain](assets/cs329z-p07.png)

撈得到 ≠ 用得上

---

<!-- _class: divider -->

# 2. Why tools?

有些事不是多讀資料就能解決

---

![bg contain](assets/p16.png)

---

![bg contain](assets/p16_2.png)

---

![bg contain](assets/cs329z-p18.png)

---

![bg contain](assets/cs329z-p19.png)

---

![bg contain](assets/cs329z-p20.png)

---

<!-- _class: divider -->

# 3. 讓模型學會用工具

Toolformer（2023-02，Meta AI）

---

![bg contain](assets/cs329z-p23.png)

---

![bg contain](assets/cs329z-p24.png)

---

![bg contain](assets/cs329z-p25.png)

---

<!-- _class: top-text -->

一個 API call 有沒有用？**看它能不能讓後面的字更好猜**

![h:520](assets/cs329z-p27.png)

---

![bg contain](assets/cs329z-p28.png)

---

![bg contain](assets/cs329z-p29.png)

---

![bg contain](assets/cs329z-p31.png)

---

<!-- _class: divider -->

# 如果工具就是一個字呢？

ToolkenGPT（2023-05）

---

![bg contain](assets/cs329z-p33.png)

---

![bg contain](assets/cs329z-p34.png)

---

![bg contain](assets/cs329z-p35.png)

---

![bg right:65% contain](assets/cs329z-p36.png)

One-hop 還行，multi-hop 全部掉到 0.15 以下

**錯誤會一步一步累積**

---

<!-- _class: divider -->

# 4. Scaling to many tools

16,000 個 API，要怎麼教？

---

![bg contain](assets/cs329z-p37.png)

---

<!-- _class: side -->

![bg left:50% contain](assets/cs329z-p38.png)

### ToolBench：資料怎麼來

全部由 ChatGPT 自動產生

- **X**：RapidAPI Hub 上 16,464 個真實 API 與文件
- **Y1**：先抽一組 API，請 ChatGPT 產生指令，並標出會用到的 API
- **Y2**：ChatGPT 真的呼叫 API，用 DFSDT 找出成功的解題路徑

→ 126,486 組（指令, 解題路徑）

---

<!-- _class: side -->

![bg left:50% contain](assets/cs329z-p39.png)

### ToolLLaMA：怎麼訓練

- 從 LLaMA-2 7B 做 SFT
- input：指令 + API 說明
- output：一步一步的 API call trace，直到 Finish
- API Retriever 從 16k+ 個 API 挑 top 5 給模型

---

![bg right:60% contain](assets/cs329z-p44.png)

模型呼叫了一個不存在的 API，怎麼抓？

**Gorilla：比對語法樹**

---

![bg contain](assets/cs329z-p45.png)

---

![bg contain](assets/cs329z-p46.png)

---

<!-- _class: divider -->

# Action & Reasoning

ReAct & DFSDT（Depth-First Search-based Decision Tree）

---

<!-- _class: top-text -->

ReAct（Yao et al., 2022）Figure 4：Standard / CoT / Act-only / ReAct

![w:1100](assets/react-figure4.svg)

---

<!-- _class: top-text -->

ToolLLM（Qin et al., 2023）Figure 4：CoT / ReAct vs. DFSDT

![w:1100](assets/toolllm-figure4.png)

---

<!-- _class: divider -->

# 5. Standard interfaces

每多一個 API，就要再訓練一次？

改模型去配合工具 → 改工具的描述方式

---

![bg contain](assets/cs329z-p48.png)

---

![bg contain](assets/cs329z-p49.png)

---

![bg contain](assets/cs329z-p52.png)
![bg contain](assets/cs329z-p53.png)

---

<!-- _class: divider -->

# Orchestrating multiple calls

Multiple Call

---

![bg contain](assets/cmu11768-p48.png)

---

![bg right:65% contain](assets/cmu11768-p49.png)

6.4 秒 → 2.8 秒

**沒有依賴關係，才能平行**

---

<!-- _class: divider -->

# Code as a Tool

from `CMU 11-768 L2`

---

![bg right:65% contain](assets/cmu11768-p17.png)

Code is a high-power tool

**→ Scripts & SKILL**

---

## Tool Level（from light to heavy）

1. **SKILL（text）** → specialized LM
2. **SKILL（text with script）** → specialized LM, deterministic result by script
3. **CLI** → comprehensive deterministic result by scripts
4. **MCP** → as a LLM tool in standard

---

<!-- _class: code -->

## ReCap：the minimum agent loop

```python
def run(task):
    messages = [system_prompt, task]
    while True:
        reply = model(messages)  # 推理：下一步
        messages.append(reply)
        if is_done(reply):       # 停止條件
            return reply
        obs = execute(reply)     # harness 執行
        messages.append(obs)     # 觀察回到 context
```

出自單元 01 Jimmy 的[導讀投影片](../../../01-agent-foundations/jimmy/slides.html)第 14 頁「Agent＝模型在迴圈裡」

只有一個停止條件，沒有步數上限，走錯了也回不去

---

<!-- _class: code code-fig -->

![bg right:36% contain](assets/toolllm-figure4-dfsdt.png)

## Minimum loop + DFSDT

```python
def run(task, max_calls=20, max_branches=3):
    stack = [Node([system_prompt, task])]  # DFSDT：可退回的節點
    calls = 0
    while stack and calls < max_calls:     # stop：沒路 / 沒預算
        node = stack[-1]
        if len(node.children) >= max_branches:
            stack.pop(); continue          # DFSDT：分支用完 → 退回
        reply = model(node.messages,
                      avoid=node.children) # Reason：避開試過的分支
        calls += 1
        if reply.is_finish:                # stop：Final Answer
            return reply.answer
        if reply.is_give_up:
            stack.pop(); continue          # DFSDT：走不通 → 退回
        obs = execute(reply.tool_call)     # Tool use：錯誤也是 obs
        child = Node(node.messages + [reply, obs])  # ReAct：T→A→O
        node.children.append(child)
        stack.append(child)                # 往下一層走
    return give_up()                       # stop：fallback / 回報失敗
```

右圖：ToolLLM Figure 4 的 DFSDT 部分

---

## 參考資料

- [Stanford CS329Z Lecture 4: Tool Use](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf)
- [CMU 11-768 Lecture 2: Tool Use for Language Model Agents](https://www.cmu-agents.com/slides/lecture-02-tool-use.pdf)
- [ReAct](https://arxiv.org/abs/2210.03629)、[Reflexion](https://arxiv.org/abs/2303.11366)、[Toolformer](https://arxiv.org/abs/2302.04761)、[ToolkenGPT](https://arxiv.org/abs/2305.11554)、[Gorilla](https://arxiv.org/abs/2305.15334)、[ToolLLM](https://arxiv.org/abs/2307.16789)
- [Lost in the Middle](https://arxiv.org/abs/2307.03172)、[Evaluating Verifiability in Generative Search Engines](https://arxiv.org/abs/2304.09848)
- [τ-bench](https://arxiv.org/abs/2406.12045)、[BFCL Leaderboard](https://gorilla.cs.berkeley.edu/leaderboard.html)
- 完整筆記：[CS329Z L4 聽課筆記](../human_note.md)、[CMU 11-768 L2 聽課筆記](../human_note_cmu_l2.md)

---

<!-- _class: divider -->

# Q&A

tool call 的 BEGIN / END · Reflexion 和 ReAct、DFSDT

---

<!-- _class: compact -->
<!-- _footer: 'Stanford CS329Z L4 Tool Use 導讀 · Joe ｜ AI 協助整理，已對照 Toolformer、ToolLLM 原文' -->

## Q：Toolformer 怎麼標 tool call 的頭尾？

句子的 BOS / EOS 不動，**另外用一組邊界記號把 API call 包起來**

`<API> 工具名(輸入) → 結果 </API>`

- 三個記號：`<API>` 開始、`→` 等結果、`</API>` 結束
- **沒有新增 token**：實際用既有的 ` [`、`->`、`]` 代替，不改 vocabulary
- 產生訓練資料時把 `</API>` 當 end-of-sequence，沒寫出 `</API>` 的樣本直接丟掉
- 推論時正常 decoding，一出現 `→` 就暫停 → 呼叫 API → 補上結果和 `</API>` → 繼續寫

> The Nile has an approximate length of [QA(What is the approximate length of the Nile?) -> 6,853 km] 6,853 kilometers …

---

<!-- _class: compact -->
<!-- _footer: 'Stanford CS329Z L4 Tool Use 導讀 · Joe ｜ AI 協助整理，已對照 Toolformer、ToolLLM 原文' -->

## Q：ToolLLM 怎麼標 tool call 的頭尾？

沒有 inline 記號，**邊界就是對話的回合（turn）**

- 沿用 ChatGPT function call 的格式：每個 API 當成一個 function
- 模型的一個回合輸出 `Thought / API Name / Parameters`，回合結束就是這次 call 結束
- API 回應放在下一個回合，再交回給模型
- ToolLLaMA 看不到 ChatGPT 內部怎麼排 function 欄位，所以直接把 API 文件接進 prompt，用多輪對話格式訓練
- **整個任務的 END 也是一個 tool call**：另外定義 Finish function
  - `give_answer`：給出最終答案
  - `give_up_and_restart`：放棄這條路（DFSDT 靠它退回）

---

<!-- _class: compact -->
<!-- _footer: 'Stanford CS329Z L4 Tool Use 導讀 · Joe ｜ AI 協助整理，已對照 Toolformer、ToolLLM 原文' -->

## 對照：一個 BEGIN / END 拆成好幾層

| 層級 | Toolformer | ToolLLM |
|---|---|---|
| call 開始 | `<API>`（實際是 ` [`） | 模型回合開始，寫 Thought / API Name |
| 等結果 | `→`（`->`），decoding 在這裡暫停 | 回合結束，harness 執行 API |
| call 結束 | `</API>`（`]`），由 harness 補上 | API 回應放進下一個回合 |
| 任務結束 | 原本句子的 EOS | Finish function（give_answer / give_up） |
| 改 vocabulary？ | 不用 | 不用 |

- Toolformer：tool call 是**句子裡的一段文字**，結果直接幫忙猜後面的字
- ToolLLM：tool call 是**對話裡的一個回合**，連「結束」都變成一個動作
- 真的把工具做成新 token 的是 ToolkenGPT（前面那段）

---

<!-- _class: compact -->
<!-- _footer: 'Stanford CS329Z L4 Tool Use 導讀 · Joe ｜ AI 協助整理，已對照 ReAct、Reflexion、ToolLLM 原文' -->

## Q：Reflexion 和 ReAct、DFSDT 是什麼關係？

三者都以 ReAct 為基礎，差別在**出錯之後怎麼辦**

```
ReAct      Thought → Action → Observation → …     一條路走到底
Reflexion  跑完一整次 → 失敗 → 寫反思 → 帶著反思重跑整次
DFSDT      每一步是樹上的節點 → 走不通就退回上一步 → 換一個不同的動作
```

| | ReAct（2022） | Reflexion（2023-03） | DFSDT（ToolLLM，2023-07） |
|---|---|---|---|
| 出錯時 | 沒有機制，錯誤一路傳下去 | 跑完後用文字寫下哪裡錯了 | 在中間步驟就放棄這個節點 |
| 重來的單位 | 不重來 | 整次重跑，環境也重置 | 退回上一個節點 |
| 怎麼記住教訓 | 無 | 反思存進記憶，只留最近 1–3 則 | 展開新節點時看同一層試過的動作，要求做不一樣的 |
| 誰判斷失敗 | 無 | Evaluator：標準答案、規則或 LLM | 模型自己呼叫 `give_up_and_restart` |

---

<!-- _class: compact -->
<!-- _footer: 'Stanford CS329Z L4 Tool Use 導讀 · Joe ｜ AI 協助整理，已對照 ReAct、Reflexion、ToolLLM 原文' -->

## 從 ReAct 到 DFSDT

1. **ReAct 是共同的基礎**：Reflexion 在 ALFWorld 直接拿 ReAct 當 Actor；DFSDT 的每個節點也是一段 Thought → Action → Observation
2. **Reflexion 在外面加一層「失敗後學習」**
   - 把成功 / 失敗的訊號寫成文字反思，下一次放進 prompt：verbal reinforcement，用文字代替權重更新
   - ALFWorld：ReAct + Reflexion 解出 130 / 134 題；只用 ReAct 在第 6–7 次 trial 後就不再進步
3. **DFSDT 自稱是 Reflexion 的推廣**
   - ReAct 的兩個問題：錯誤會一路傳下去、只探索一個方向
   - 反思和重來發生在中間節點，不用等整次失敗
   - ChatGPT 平均 pass rate：ReAct 35.3、ReAct@N 44.5、**DFSDT 63.8**（ReAct@N 是用同樣成本重跑 ReAct）

**ReAct 邊想邊做；Reflexion 失敗後寫下教訓再整個重來；DFSDT 半路就退回去換條路，而且記得哪些路試過**

---

<!-- _class: divider -->

# Appendix

How do we evaluate a thinking trace?

---

<!-- _class: compact -->

## 四種評估方式，各看到 trace 的哪一部分

| 方式 | 出處 | 看什麼 | 逐步驗證 | 多步 |
|---|---|---|---|---|
| **Pass Rate** | ToolLLM | 有沒有完成指令；放棄得合不合理 | ✗ | ✓ |
| **Win Rate** | ToolLLM | 兩條路徑比，哪條比較好 | ✗ | ✓ |
| **Decision Quality** | ToolLLM（Win Rate 的過程標準） | Milestone、Exploration、Cost | △ 整體印象 | ✓ |
| **Sub-Tree Verification** | Gorilla（AST） | 這一次呼叫的 API 和參數對不對 | ✓ | ✗ 只看一次呼叫 |

- Pass Rate、Win Rate 由 ChatGPT 當評審，與人工標註一致率 87.1%、80.3%
- 「Decision Quality」是這裡的歸類名稱，論文沒有這個詞

---

<!-- _class: divider -->

# Benchmarks

single call → multi-step chain → tool-agent-user

---

![bg right:65% contain](assets/cs329z-p59.png)

**BFCL**（Berkeley，Gorilla 團隊）

Single turn（AST）：78–91

Multi turn：58–68

單次呼叫快解決了，多輪還差很遠

---

![bg contain](assets/cs329z-p60.png)

---

![bg contain](assets/cs329z-p61.png)

---

![bg contain](assets/cs329z-p63.png)

---

![bg right:65% contain](assets/cs329z-p64.png)

**τ-bench**（Sierra, 2024）

不用 LLM 評審，

**比對最終的資料庫狀態**

---

![bg contain](assets/cs329z-p65.png)

---

![bg right:60% contain](assets/cs329z-p68.png)

gpt-4o 在 retail 的 pass^8 < 25%

**做得到一次 ≠ 每次都做得到**

---

![bg contain](assets/cs329z-p69.png)

---

![bg contain](assets/cs329z-p70.png)

---

<!-- _class: compact -->

## 各個 benchmark 怎麼看 trace

| 評測 | 測什麼 | 怎麼判對錯 | 多步 | 每一步都驗證 |
|---|---|---|---|---|
| Gorilla / APIBench | 單一 API call | AST sub-tree matching | ✗ | ✓ |
| BFCL | 單次、平行、多輪 | AST、實際執行、state-based | ✓ | 單次用 AST；多步看狀態 |
| ToolBench / ToolEval | 多工具指令 | ChatGPT 評審，Pass / Win Rate | ✓ | ✗ |
| τ-bench | 和使用者多輪對話 + policy | 最終資料庫狀態，pass^k | ✓ | ✗ 只看結果，但判定是確定的 |

---

<!-- _class: compact -->

## 缺的那一格

|  | 只看結果 | 看過程的品質 | 驗證每一步 |
|---|---|---|---|
| 單步 | — | — | Gorilla AST、BFCL（AST） |
| 多步 | Pass Rate、τ-bench（最終狀態） | Win Rate / Decision Quality | **？** |

結果對了，中間的推理就是對的嗎？

**多步的 trace，要怎麼逐步驗證？**
