# 推理、規劃

- 單元：04 推理、規劃
- 參考來源：[CMU 11-768 L05 規劃與任務拆解](https://www.cmu-agents.com/slides/lecture-05-planning.pdf)、[Stanford CS329Z L06 Agent 設計模式與 Scaffold](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf) 及兩講錄影。單元銜接依據 [Agent Atlas 課綱](https://ai-agent-course-atlas.chihyu-jimmy-yeh.chatgpt.site/)。開場回顧取自 [單元 01](../../01-agent-foundations/jimmy/index.md)、[單元 02](../../02-tools-and-harness/joe/index.md)、[單元 03](../../03-rag/Shin-Fu/index.md) 的筆記與聚會紀錄。
- AI 使用說明：Codex 盤點原頁與逐字稿、依審查報告修正圖表與引註、同步文件並驗證匯出結果。Claude Code 整理大綱、核對論文數據、製作投影片與講者備註，Grok 複核大綱。

## 重點整理

[開啟導讀投影片](slides.html) · [原始碼與講者備註說明](slides-src/README.md)

12/20（日）21:00–22:30，由 Jimmy 導讀「推理、規劃與 Agent 設計模式」。共 61 頁，第 1–58 頁用時 90 分鐘，第 59–61 頁供會後查閱。開場 8 分鐘內含 6.5 分鐘的前三次讀書會回顧。

**誰決定下一步？**（AI 協助整理，依兩講原頁與講者備註摘要）

1. [先找出需要人決定的地方](slides.html#7)。採購 GPU 工作站時，唯一符合規格的供應商要等 20 週。再找一家、放寬規格、送出請購，三個選項需要的權限不同。先把相依關係和核准點畫出來，再決定哪些調查能分開做。
2. [決定何時規劃](slides.html#19)。流程穩定時，可以先寫好分支和評估條件。要等觀察結果才能選下一步時，可用 ReAct 逐步決定。若多項查詢互不相依，LLMCompiler 可依相依圖排程，縮短等待時間。第 35 頁也比較 CodeAct 和 ReWOO。
3. [把推論預算花在哪裡？](slides.html#40) 遇到格式陌生的資料檔，先讀欄名和幾筆樣本，可能比多猜一次更有用。第 44–45 頁比較只靠模型自評、引入工具查證和測試回饋的差別。
4. [保留修改計畫的機會](slides.html#49)。航班、住宿、餐飲與景點可以分開查，總預算、交通方式與飲食限制則要放在一起檢查。第 52 頁用 MACU 區分不規劃、只建初始相依圖、允許修訂三種情況。比較時要分開看成功率、費用與耗時。

兩次聊天室投票在 [第 11 頁](slides.html#11) 和 [第 43 頁](slides.html#43)。[第 55 頁](slides.html#55) 把兩講整理成六個設計問題，下一頁提供討論用的檢查清單。

**對照原頁**　52 頁有右下角縮圖。點縮圖或按 `O` 可放大，左右切換原頁，按 `Esc` 返回。離線單檔內嵌 98 張原圖（L05 共 43 張、L06 共 55 張），支援鍵盤、觸控與 `#頁碼` 定位。

## 我的理解與疑問

[第 57 頁討論題](slides.html#57)（留給作者填寫）。

## 延伸閱讀

（AI 協助整理）

- [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) 整理五種常見的 workflow 模式。搭配第 22–25 頁，可以辨認 STORM 在哪些步驟組合了多個模式。
- [ReWOO](https://arxiv.org/abs/2305.18323) 把規劃與取得觀察分開。對照第 32 頁和論文表 2，看看 token 用量下降時，兩種答題指標為何需要分開讀。
- [Large Language Models Cannot Self-Correct Reasoning Yet](https://arxiv.org/abs/2310.01798) 檢驗缺少外部回饋時的自我修正。搭配第 44 頁閱讀，留意實驗使用的模型、提示與呼叫次數。
- [Multi-Agent Computer Use](https://arxiv.org/abs/2606.01533) 說明如何依新觀察修訂相依圖。第 4.2 節與表 2 有助於讀懂第 52 頁的規劃預算。
