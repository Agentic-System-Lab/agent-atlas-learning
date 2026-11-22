# CMU 11-768 L2 Tool Use 聽課筆記

- 投影片：[CMU 11-768 Lecture 2: Tool Use for Language Model Agents](https://www.cmu-agents.com/slides/lecture-02-tool-use.pdf)（Graham Neubig）
- 錄影：[YouTube](https://www.youtube.com/watch?v=jXChFB4JSyw&list=PLSN0qpDfUvTM&index=2)
- 頁碼是投影片上印的頁碼（和 PDF 頁數相同）
- 「對照投影片」的小框是 AI 協助對照原文加上的，其他是我自己的筆記

[回到單元 02 筆記](index.md)

### p17 Code is a high-power tool

Code is a high power tool --> Scripts & SKILL

> 對照投影片：p17 把 code 當成工具的特性分成三點。
>
> - Expressive：有迴圈、變數、函式庫，適合多步驟的資料處理和組合
> - Harder to constrain：action space 很大，比起型別固定的窄 function 更難驗證
> - Higher impact：可以動到檔案、網路、程序，需要 sandbox、資源限制、權限和 audit log
>
> 前一頁 p16 是 CodeAct（Wang et al., ICML 2024）的結果，比較 code、JSON、text 三種 action 格式：投影片顯示的 8 個模型裡，code 的成功率 8/8 最高、互動輪數 7/8 最少；全部 17 個模型則兩項都是 12/17。

## Orchestrating multiple calls

### p47 Orchestrating multiple calls

Multiple Call

### p48 Serial tool-call cost

### p49 Parallel tool calls

> 對照投影片：
>
> - p48：工具一個接一個呼叫時，每次都要「模型生成 → 等工具回傳」。Weather、Calendar、Flight 三個工具加上四次生成，大約 6.4 秒。
> - p49：彼此獨立的呼叫可以在同一次生成裡一起送出、一起等待：2 × 0.8 + max(1.2, 0.9, 1.1) ≈ 2.8 秒。
> - 下一頁 p50 的但書：只有沒有依賴關係的呼叫才能平行。例如「找客戶 ID → 用 ID 查訂單 → 退款」必須依序執行。
