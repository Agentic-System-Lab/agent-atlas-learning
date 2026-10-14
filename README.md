# Agent Atlas 讀書會

AI Agents 讀書會的共筆與共享資源。

📚 **課程資料**：[Agent Atlas｜AI Agents 統一課程資源](https://ai-agent-course-atlas.chihyu-jimmy-yeh.chatgpt.site/)

Agent Atlas 把 CMU、Stanford 與 Harvard 的六門課程串成一條 AI Agent 學習路線，整理成 11 個單元：掌握基礎、動手建構，再驗證、部署與改進。讀書會依照這條路線進行，這個 repo 用來放大家的筆記、討論紀錄和延伸資源。

> 單元順序是 Agent Atlas 建議的路線，不是原校的官方課綱。原始教材的版權屬於各課程作者。

## 學習路線

| # | 階段 | 單元 | 日期 | 導讀 |
|---|---|---|---|---|
| 01 | 打基礎 | Agent 基礎與 LLM 系統觀 | | |
| 02 | 打基礎 | 工具使用與 Agent Harness | | |
| 03 | 打基礎 | RAG、知識整理與可靠查詢 | | |
| 04 | 設計與驗證 | 推理、規劃與推論時計算 | | |
| 05 | 設計與驗證 | 脈絡、記憶與多 Agent 協作 | | |
| 06 | 設計與驗證 | 評估、資料與可觀測性 | | |
| 07 | 改進與應用 | 訓練、最佳化與自我改進 | | |
| 08 | 改進與應用 | 安全、約束與可靠性 | | |
| 09 | 改進與應用 | 程式、研究與多模態應用 | | |
| 10 | 改進與應用 | 模型部署、成本與系統效能 | | |
| 11 | 改進與應用 | 整合專題與研究呈現 | | |

**先備知識**：Python、基本機器學習與 LLM 使用經驗。單元 10 另外建議有 PyTorch 與電腦系統的背景；CMU 11-664/763 適合有 NLP 與語言模型基礎的人，可以從機率、取樣與搜尋開始，再接推論服務實作。

## 原始課程

| 課程 | 學校 | 學期 | 在路線中的角色 |
|---|---|---|---|
| [11-768 AI Agents](https://www.cmu-agents.com/#/) | Carnegie Mellon | Fall 2026 | 基礎與完整實作 |
| [CS329Z Engineering AI Agents](https://cs329z.stanford.edu/index.html) | Stanford | Fall 2026 | 系統工程與評估 |
| [CS224V Agentic AI](https://web.stanford.edu/class/cs224v/index.html) | Stanford | Fall 2026 | 知識與可靠對話 |
| [CS329A Self-Improving AI Agents](https://cs329a.stanford.edu/index.html#intro) | Stanford | Autumn 2025 | 推理與自我改進 |
| [CS2680 Modern AI Systems: Agents and System Optimizations](https://cs2680.com/) | Harvard | Fall 2026 | 模型部署與效能最佳化 |
| [11-664/763 Inference Algorithms for Language Modeling](https://www.phontron.com/class/lminference-fall2025/course_details) | Carnegie Mellon | Fall 2025 | 解碼策略與推論演算法 |

## 目錄結構

```
.
├── notes/          # 共筆，一個單元一個資料夾
│   ├── 01-agent-foundations/
│   ├── 02-tools-and-harness/
│   └── ...
├── discussions/    # 每次聚會的討論紀錄（YYYY-MM-DD.md）
├── resources/      # 延伸閱讀、工具、論文清單
└── projects/       # 實作與整合專題
```

建議的單元資料夾名稱：

```
01-agent-foundations        05-context-memory-multi-agent   09-applications
02-tools-and-harness        06-evaluation-observability     10-deployment-performance
03-rag-and-knowledge        07-training-self-improvement    11-capstone
04-reasoning-planning       08-safety-reliability
```

## 如何貢獻

1. 筆記放在對應單元的資料夾，檔名用 `<你的名字>.md` 或 `<主題>.md`，例如 `notes/02-tools-and-harness/react-loop.md`。
2. 引用原始教材時附上連結（投影片、影片、論文），方便大家回到原始資料。
3. 延伸資源請寫一兩句說明：這份資源在講什麼、為什麼值得看。
4. 修改別人的筆記前，先在討論區或聚會時跟作者說一聲。

筆記可以參考這個格式：

```markdown
# <單元或主題>

- 單元：02 工具使用與 Agent Harness
- 參考來源：<投影片 / 論文 / 影片連結>

## 重點整理

## 我的理解與疑問

## 延伸閱讀
```

## 注意事項

- 不要上傳原課程的投影片、影片或講義檔案，請用連結。
- 各課程的作業可能仍在進行中，請不要公開張貼作業解答；分享自己的思路與實作心得沒問題。
