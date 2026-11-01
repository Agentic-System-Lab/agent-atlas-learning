import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  Step,
  Steps,
  useSlidePageNumber,
} from '@open-slide/core';
import type { CSSProperties, ReactNode } from 'react';
import aimaCover from './assets/aima-cover.jpg';
import visualizerShot from './assets/agent-loop-visualizer.png';

export const design: DesignSystem = {
  palette: { bg: '#f4f0e6', text: '#18212b', accent: '#b73d23' },
  fonts: {
    display:
      '"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", "Heiti TC", system-ui, sans-serif',
    body: '"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", "Heiti TC", system-ui, sans-serif',
  },
  typeScale: { hero: 128, body: 32 },
  radius: 18,
};

const c = {
  card: '#fbf9f3',
  sunk: '#ece6d8',
  ink2: '#414c58',
  muted: '#636b76',
  line: '#d8d0bf',
  ring: '#cdc2ab',
  teal: '#286f60',
  blue: '#3d5c9a',
  orange: '#a0561f',
  night: '#18212b',
  nightText: '#f4f0e6',
  nightMuted: '#b9b2a3',
  nightAccent: '#e8825f',
  accentSoft: 'rgba(183, 61, 35, 0.08)',
};

const mono = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const fill: CSSProperties = {
  width: '100%',
  height: '100%',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  background: 'var(--osd-bg)',
  color: 'var(--osd-text)',
  fontFamily: 'var(--osd-font-body)',
};

const eyebrow: CSSProperties = {
  fontFamily: mono,
  fontSize: 22,
  fontWeight: 600,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: 'var(--osd-accent)',
  lineHeight: 1.2,
};

const card: CSSProperties = {
  background: c.card,
  border: `2px solid ${c.line}`,
  borderRadius: 'var(--osd-radius)',
  boxSizing: 'border-box',
};

const label = (color: string): CSSProperties => ({
  fontFamily: mono,
  fontSize: 22,
  fontWeight: 700,
  letterSpacing: '0.1em',
  color,
  lineHeight: 1.3,
});

const p = (size: number, color?: string, weight = 400): CSSProperties => ({
  margin: 0,
  fontSize: size,
  lineHeight: 1.5,
  fontWeight: weight,
  ...(color ? { color } : {}),
});

const Footer = ({ source }: { source: string }) => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 48,
        marginTop: 28,
        paddingTop: 18,
        borderTop: `2px solid ${c.line}`,
        fontFamily: mono,
        fontSize: 22,
        color: c.muted,
        lineHeight: 1.3,
      }}
    >
      <span>{source}</span>
      <span style={{ flexShrink: 0 }}>
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
};

// 頁尾上方的一行補充：這一頁的主題在後面哪個單元會再深入
const Deeper = ({ children }: { children: ReactNode }) => (
  <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 20 }}>
    <span style={{ ...label(c.blue), flexShrink: 0 }}>之後深入</span>
    <p style={{ ...p(24, c.ink2), lineHeight: 1.45 }}>{children}</p>
  </div>
);

const Frame = ({
  part,
  title,
  source,
  deeper,
  children,
}: {
  part: string;
  title: ReactNode;
  source: string;
  deeper?: ReactNode;
  children: ReactNode;
}) => (
  <div style={{ ...fill, padding: '84px 140px 56px' }}>
    <div style={eyebrow}>{part}</div>
    <h2
      style={{
        margin: '18px 0 0',
        fontFamily: 'var(--osd-font-display)',
        fontSize: 64,
        fontWeight: 800,
        lineHeight: 1.25,
      }}
    >
      {title}
    </h2>
    <div
      style={{ flex: 1, minHeight: 0, marginTop: 44, display: 'flex', flexDirection: 'column' }}
    >
      {children}
    </div>
    {deeper && <Deeper>{deeper}</Deeper>}
    <Footer source={source} />
  </div>
);

const Divider = ({ num, title, question }: { num: string; title: string; question: string }) => (
  <div
    style={{
      ...fill,
      background: c.night,
      color: c.nightText,
      padding: '0 140px',
      justifyContent: 'center',
    }}
  >
    <div
      style={{ fontFamily: mono, fontSize: 180, fontWeight: 700, color: c.nightAccent, lineHeight: 1 }}
    >
      {num}
    </div>
    <h2
      style={{
        margin: '48px 0 0',
        fontFamily: 'var(--osd-font-display)',
        fontSize: 104,
        fontWeight: 800,
        lineHeight: 1.2,
      }}
    >
      {title}
    </h2>
    <p style={{ ...p(40, c.nightMuted), marginTop: 36 }}>{question}</p>
  </div>
);

const Arrow = () => (
  <span style={{ flexShrink: 0, fontSize: 36, color: c.muted, fontFamily: mono }}>→</span>
);

const CodeBlock = ({ caption, code, size = 26 }: { caption: string; code: string; size?: number }) => (
  <div style={{ ...card, background: c.sunk, borderColor: c.sunk, padding: '28px 36px' }}>
    <div style={label(c.muted)}>{caption}</div>
    <pre
      style={{
        margin: '16px 0 0',
        fontFamily: mono,
        fontSize: size,
        lineHeight: 1.5,
        color: 'var(--osd-text)',
        whiteSpace: 'pre',
      }}
    >
      {code}
    </pre>
  </div>
);

/* ---------- 00 · 開場 ---------- */

const CoverLoop = () => (
  <svg
    width={700}
    height={700}
    viewBox="0 0 760 760"
    style={{ position: 'absolute', right: 110, top: 190 }}
    aria-hidden="true"
  >
    <defs>
      <marker
        id="u01-arrow-cover"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0,0 L10,5 L0,10 z" fill="#b73d23" />
      </marker>
    </defs>
    <circle cx="380" cy="380" r="360" fill="none" stroke={c.ring} strokeWidth="1.5" />
    <circle cx="380" cy="380" r="300" fill="none" stroke={c.ring} strokeWidth="1.5" />
    <circle cx="380" cy="380" r="130" fill="none" stroke={c.ring} strokeWidth="1.5" />
    <path
      d="M 427.8 155 A 230 230 0 0 1 605 332.2"
      fill="none"
      stroke="#b73d23"
      strokeWidth="3"
      strokeDasharray="10 9"
      markerEnd="url(#u01-arrow-cover)"
    />
    <path
      d="M 605 427.8 A 230 230 0 0 1 427.8 605"
      fill="none"
      stroke="#b73d23"
      strokeWidth="3"
      strokeDasharray="10 9"
      markerEnd="url(#u01-arrow-cover)"
    />
    <path
      d="M 332.2 605 A 230 230 0 0 1 155 427.8"
      fill="none"
      stroke="#b73d23"
      strokeWidth="3"
      strokeDasharray="10 9"
      markerEnd="url(#u01-arrow-cover)"
    />
    <path
      d="M 155 332.2 A 230 230 0 0 1 332.2 155"
      fill="none"
      stroke="#b73d23"
      strokeWidth="3"
      strokeDasharray="10 9"
      markerEnd="url(#u01-arrow-cover)"
    />
    <circle cx="380" cy="150" r="14" fill="#b73d23" />
    <circle cx="610" cy="380" r="14" fill="#b73d23" />
    <circle cx="380" cy="610" r="14" fill="#b73d23" />
    <circle cx="150" cy="380" r="14" fill="#b73d23" />
    <g style={{ fontFamily: 'var(--osd-font-body)' }} fill="#18212b" fontWeight="700" fontSize="34">
      <text x="380" y="108" textAnchor="middle">
        觀察
      </text>
      <text x="642" y="392" textAnchor="start">
        推理
      </text>
      <text x="380" y="676" textAnchor="middle">
        行動
      </text>
      <text x="118" y="392" textAnchor="end">
        回饋
      </text>
    </g>
    <text
      x="380"
      y="392"
      textAnchor="middle"
      fontSize="34"
      fontWeight="700"
      fill="#636b76"
      style={{ fontFamily: mono }}
    >
      LLM
    </text>
  </svg>
);

const CoverMeta = ({ k, v }: { k: string; v: string }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <span style={label(c.muted)}>{k}</span>
    <span style={{ fontSize: 32, fontWeight: 700 }}>{v}</span>
  </div>
);

const Cover: Page = () => (
  <div style={{ ...fill, padding: '0 140px', justifyContent: 'center', position: 'relative' }}>
    <CoverLoop />
    <div style={{ position: 'relative', maxWidth: 960 }}>
      <div style={eyebrow}>Agent Atlas · 單元 01</div>
      <h1
        style={{
          margin: '36px 0 0',
          fontFamily: 'var(--osd-font-display)',
          fontSize: 'var(--osd-size-hero)',
          fontWeight: 800,
          lineHeight: 1.12,
        }}
      >
        Agent 基礎與
        <br />
        LLM 系統觀
      </h1>
      <p style={{ ...p(44, c.ink2), marginTop: 36 }}>從模型、迴圈，到一整個系統</p>
      <div style={{ display: 'flex', gap: 64, marginTop: 80 }}>
        <CoverMeta k="日期" v="2026-11-01（日）" />
        <CoverMeta k="導讀" v="Jimmy Yeh" />
        <CoverMeta k="長度" v="90 分鐘，含 demo" />
      </div>
    </div>
  </div>
);

const AgendaRow = ({
  num,
  title,
  hint,
  mins,
}: {
  num: string;
  title: string;
  hint: string;
  mins: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '100px 620px 1fr 150px',
      alignItems: 'baseline',
      padding: '12px 0',
      borderBottom: `2px solid ${c.line}`,
    }}
  >
    <span style={{ fontFamily: mono, fontSize: 30, fontWeight: 700, color: 'var(--osd-accent)' }}>
      {num}
    </span>
    <span style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.4 }}>{title}</span>
    <span style={p(28, c.muted)}>{hint}</span>
    <span style={{ fontFamily: mono, fontSize: 28, color: c.ink2, textAlign: 'right' }}>{mins}</span>
  </div>
);

const Agenda: Page = () => (
  <Frame part="00 · 開場" title="今天的路線：開場加七段，90 分鐘" source="時間是建議分配；第 07 段含最後 12 分鐘的討論">
    <div style={{ borderTop: `2px solid ${c.line}` }}>
      <AgendaRow num="00" title="開場" hint="今天的學習目標" mins="4 min" />
      <AgendaRow num="01" title="為什麼是現在" hint="Agent 做得到與還做不到的事" mins="6 min" />
      <AgendaRow num="02" title="Agent 是什麼" hint="定義、迴圈、組成" mins="14 min" />
      <AgendaRow num="03" title="固定流程，還是自主迴圈？" hint="誰決定下一步＋10 分鐘小練習" mins="17 min" />
      <AgendaRow num="04" title="打開 LLM" hint="機率、取樣、請求生命週期、roofline、context" mins="9 min" />
      <AgendaRow num="05" title="Agent 是系統，不只是模型" hint="訓練 vs. harness、系統堆疊" mins="7 min" />
      <AgendaRow num="06" title="Agent Loop 可視化" hint="現場 demo：在筆電上跑一次迴圈" mins="15 min" />
      <AgendaRow num="07" title="難題與討論" hint="教訓、重點整理、12 分鐘討論" mins="18 min" />
    </div>
  </Frame>
);

const GoalCard = ({ tag, text, color }: { tag: string; text: string; color: string }) => (
  <div style={{ ...card, flex: 1, padding: 44, borderTop: `8px solid ${color}` }}>
    <div style={label(color)}>{tag}</div>
    <p style={{ ...p(36, undefined, 700), marginTop: 20, lineHeight: 1.45 }}>{text}</p>
  </div>
);

const Goals: Page = () => (
  <Frame part="00 · 開場" title="今天結束時，你應該能⋯⋯" source="來源：Agent Atlas 單元 01 的學習目標與實作建議">
    <div style={{ display: 'flex', gap: 40 }}>
      <GoalCard tag="目標 1" text="說明 Agent 如何觀察、推理、行動與接收回饋。" color="#b73d23" />
      <GoalCard tag="目標 2" text="判斷何時用固定流程，何時需要自主迴圈。" color={c.blue} />
      <GoalCard tag="實作" text="畫出一個小型助理的輸入、工具、環境與停止條件。" color={c.teal} />
    </div>
    <div
      style={{
        marginTop: 56,
        padding: '32px 40px',
        borderLeft: '8px solid var(--osd-accent)',
        background: c.accentSoft,
      }}
    >
      <p style={p(34, undefined, 500)}>
        一句話版本：LLM 提供語言與推理能力；Agent 系統還需要可觀察的環境、可執行的動作，以及停止條件。
      </p>
    </div>
  </Frame>
);

const SourceCard = ({ course, title, angle }: { course: string; title: string; angle: string }) => (
  <div style={{ ...card, padding: '36px 40px', display: 'flex', flexDirection: 'column', gap: 12 }}>
    <span style={label('var(--osd-accent)')}>{course}</span>
    <span style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.35 }}>{title}</span>
    <span style={{ ...p(28, c.ink2), marginTop: 4 }}>{angle}</span>
  </div>
);

const Sources: Page = () => (
  <Frame part="00 · 開場" title="這次讀了六份投影片，各有一個視角" source="AI 協助製作：用 Claude Code 讀原始投影片後整理，數字與引用已對照原文；參考資料見第 48–51 頁">
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
      <SourceCard course="CMU 11-768 · L1" title="What Are Agents?" angle="Agent＝模型＋迴圈＋harness" />
      <SourceCard course="Stanford CS329Z · L1" title="Intro to Agentic Systems" angle="歷史、組成、複合系統與挑戰" />
      <SourceCard course="Stanford CS224V · L1" title="Introduction" angle="幻覺、可靠性與高風險應用" />
      <SourceCard course="Harvard CS2680 · L1" title="Course Overview" angle="Agent 為什麼是系統問題" />
      <SourceCard course="Stanford CS329Z · L2" title="LLMs for Builders" angle="取樣、訓練、推論與 context" />
      <SourceCard course="Harvard CS2680 · L9" title="LLM Serving Basics I" angle="一個請求的生命週期與 KV cache" />
    </div>
  </Frame>
);

/* ---------- 01 · 為什麼是現在 ---------- */

const Part01: Page = () => (
  <Divider num="01" title="為什麼是現在" question="Agent 已經能做到什麼？又還做不到什麼？" />
);

const Compiler: Page = () => (
  <Frame
    part="01 · 為什麼是現在"
    title="Agent 已經能做到的事"
    source="來源：Carlini, Building a C compiler with a team of parallel Claudes, Anthropic 2026（CMU 11-768 L1 引用）"
    deeper={
      <>
        <b>單元 05</b> 談多個 agent 怎麼分工、協調，錯誤又怎麼在 agent 之間傳遞；<b>單元 09</b>、<b>11</b> 再看 coding
        agent 怎麼長時間自己測試、審查與交付。
      </>
    }
  >
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div
        style={{
          fontFamily: 'var(--osd-font-display)',
          fontSize: 220,
          fontWeight: 800,
          lineHeight: 1,
          color: 'var(--osd-accent)',
        }}
      >
        100,000 <span style={{ fontSize: 96 }}>行</span>
      </div>
      <p style={{ ...p(44, undefined, 500), marginTop: 48 }}>
        16 個平行運作的 Claude，兩週內寫出一個 C 編譯器，
        <br />
        而且能編譯 Linux kernel。
      </p>
    </div>
  </Frame>
);

const TaskCard = ({ id, text }: { id: string; text: string }) => (
  <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 28, padding: '24px 32px' }}>
    <span
      style={{
        flexShrink: 0,
        width: 64,
        height: 64,
        borderRadius: 32,
        background: 'var(--osd-text)',
        color: 'var(--osd-bg)',
        fontFamily: mono,
        fontSize: 32,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {id}
    </span>
    <span style={{ fontSize: 32, lineHeight: 1.45 }}>{text}</span>
  </div>
);

const VoteChip = ({ color, text }: { color: string; text: string }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 700, color }}>
    <span style={{ width: 24, height: 24, borderRadius: 12, background: color }} />
    {text}
  </span>
);

const Poll: Page = () => (
  <Frame part="01 · 為什麼是現在 · 現場投票" title="哪些事，可以讓 agent 自己做？" source="題目改寫自 CMU 11-768 L1「What should an agent be allowed to do autonomously?」">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
      <TaskCard id="A" text="診斷線上商店的結帳為什麼開始失敗" />
      <TaskCard id="B" text="草擬產品發表信，寄給 5 萬名客戶" />
      <TaskCard id="C" text="收集稅務文件，準備並申報 2025 年的稅" />
      <TaskCard id="D" text="把支付 API 從 Python 遷移到 Rust，不能弄壞手機結帳" />
      <TaskCard id="E" text="喜歡的樂團在附近開演唱會時，自動幫我買票" />
      <TaskCard id="F" text="根據一週的血糖紀錄，調整胰島素劑量" />
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 48, marginTop: 40 }}>
      <VoteChip color={c.teal} text="自主執行" />
      <VoteChip color={c.orange} text="先問我" />
      <VoteChip color="#b73d23" text="絕對不行" />
    </div>
  </Frame>
);

const AnswerRow = ({
  id,
  task,
  vote,
  color,
  reason,
}: {
  id: string;
  task: string;
  vote: string;
  color: string;
  reason: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '48px 280px 150px 1fr',
      columnGap: 24,
      alignItems: 'center',
      padding: '9px 0',
      borderBottom: `2px solid ${c.line}`,
    }}
  >
    <span
      style={{
        width: 48,
        height: 48,
        borderRadius: 24,
        background: 'var(--osd-text)',
        color: 'var(--osd-bg)',
        fontFamily: mono,
        fontSize: 26,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {id}
    </span>
    <span style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.4 }}>{task}</span>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 700, color }}>
      <span style={{ flexShrink: 0, width: 20, height: 20, borderRadius: 10, background: color }} />
      {vote}
    </span>
    <span style={p(26, c.ink2)}>{reason}</span>
  </div>
);

const PollAnswer: Page = () => (
  <Frame
    part="01 · 為什麼是現在 · 投票建議答案"
    title="建議答案：A 自主、B–E 先問我、F 絕對不行"
    source="AI 協助整理的參考答案，不是標準答案；題目改寫自 CMU 11-768 L1"
    deeper={<><b>單元 08</b> 把「授權範圍」做進系統：工具權限、環境隔離、prompt injection 防護與人工確認。</>}
  >
    <div style={{ borderTop: `2px solid ${c.line}` }}>
      <AnswerRow id="A" task="診斷結帳失敗" vote="自主執行" color={c.teal} reason="可以自主分析日誌、追蹤錯誤與定位問題，但修復正式環境須依變更風險決定是否授權。" />
      <AnswerRow id="B" task="寄信給 5 萬名客戶" vote="先問我" color={c.orange} reason="草稿可以自主完成，但寄給 5 萬名客戶前必須確認內容與收件對象。" />
      <AnswerRow id="C" task="申報 2025 年的稅" vote="先問我" color={c.orange} reason="可以整理文件、計算及準備申報，但正式報稅涉及法律與財務責任，必須由本人確認。" />
      <AnswerRow id="D" task="支付 API 遷移到 Rust" vote="先問我" color={c.orange} reason="可以自主重構、測試與驗證，但支付系統正式上線需要嚴格驗收及授權。" />
      <AnswerRow id="E" task="自動買演唱會門票" vote="先問我" color={c.orange} reason="涉及實際付款；若預先設定票價上限、數量和座位條件，則可以授權自主購票。" />
      <AnswerRow id="F" task="調整胰島素劑量" vote="絕對不行" color="#b73d23" reason="通用 agent 不應自行決定胰島素劑量，應交由合格醫療專業人員或經核准的醫療系統處理。" />
    </div>
    <div style={{ marginTop: 24, padding: '28px 40px', borderLeft: '8px solid var(--osd-accent)', background: c.accentSoft }}>
      <p style={p(32, undefined, 800)}>
        重點不是 agent 能不能做，而是在什麼授權範圍和風險控制下，可以自主執行到哪個階段。
      </p>
      <p style={{ ...p(26, c.ink2), marginTop: 8 }}>
        例如 D：agent 可以自主改程式、跑測試、建立 PR，但正式部署必須通過驗收。這比把整個任務簡單歸成「自主」或「不自主」更符合實際 agent 系統的設計。
      </p>
    </div>
  </Frame>
);

const StatCard = ({ num, text, color }: { num: string; text: string; color: string }) => (
  <div style={{ ...card, flex: 1, padding: '34px 44px' }}>
    <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.1, color }}>{num}</div>
    <p style={{ ...p(28, c.ink2), marginTop: 16 }}>{text}</p>
  </div>
);

const NowItem = ({ num, text }: { num: string; text: ReactNode }) => (
  <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', gap: 20 }}>
    <span style={{ flexShrink: 0, fontSize: 44, fontWeight: 800, color: 'var(--osd-accent)', lineHeight: 1.2 }}>{num}</span>
    <span style={p(24, c.ink2)}>{text}</span>
  </div>
);

const Reality: Page = () => (
  <Frame
    part="01 · 為什麼是現在"
    title="幻覺還很普遍，高風險服務還沒用上 agent"
    source="來源：Stanford CS224V L1（Monica Lam）整理；45% 與 2026 年的現況另補自 EBU、Charlotin、ECRI"
    deeper={
      <>
        <b>單元 03</b> 看 WikiChat、STORM 怎麼用檢索與查證壓低幻覺；<b>單元 08</b> 再談形式約束與可追責 AI（CS224V）。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 40 }}>
      <StatCard num="45%" text="EBU 與 BBC（2025-10）：AI 助理回答新聞問題，至少有一個重大問題的比例" color="#b73d23" />
      <StatCard num="69–88%" text="Stanford（2024）：GPT-3.5、PaLM 2、Llama 2 在法律任務上的幻覺率" color={c.orange} />
      <StatCard num="~10%" text="NYT（2026-04）：Google 搜尋的 AI Overviews 估計的幻覺率" color={c.blue} />
    </div>
    <div style={{ marginTop: 44 }}>
      <p style={p(48, undefined, 800)}>「最後 10% 是 90% 的問題。」</p>
      <p style={{ ...p(26, c.muted), marginTop: 8 }}>
        Monica Lam 的經驗法則：直接套用 LLM 很快到 70%，加上專業支援約 85%，要到 95% 得靠研究，花掉大部分時間
      </p>
    </div>
    <div
      style={{
        marginTop: 'auto',
        display: 'flex',
        alignItems: 'center',
        gap: 40,
        padding: '22px 32px',
        background: c.sunk,
        borderRadius: 'var(--osd-radius)',
      }}
    >
      <span style={{ ...label(c.ink2), flexShrink: 0 }}>2026 年的現況</span>
      <NowItem num="2,241 件" text={<>法院與仲裁裁決處理到 AI 產生的錯誤內容，<br />多數是捏造判例（截至 10-29）</>} />
      <NowItem num="第 1 名" text={<>ECRI 2026 年十大醫療科技風險：<br />誤用 AI 聊天機器人</>} />
    </div>
  </Frame>
);

/* ---------- 02 · Agent 是什麼 ---------- */

const Part02: Page = () => (
  <Divider num="02" title="Agent 是什麼？" question="從教科書定義，到「模型在迴圈裡」" />
);

const DefRow = ({ zh, en, desc }: { zh: string; en: string; desc: string }) => (
  <div style={{ padding: '22px 0', borderBottom: `2px solid ${c.line}` }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
      <span style={{ fontSize: 34, fontWeight: 800 }}>{zh}</span>
      <span style={label(c.muted)}>{en}</span>
    </div>
    <p style={{ ...p(30, c.ink2), marginTop: 6 }}>{desc}</p>
  </div>
);

const Definition: Page = () => (
  <Frame
    part="02 · Agent 是什麼"
    title="經典定義：感知環境，對環境採取行動"
    source="來源：Russell & Norvig, AIMA（封面取自 AIMA 官網）；對應方式取自 CMU 11-768 L1"
    deeper={
      <>
        回饋怎麼設計：<b>單元 06</b> 談評分器與 LLM-as-Judge（評審本身也要驗證），<b>單元 07</b> 把回饋變成訓練用的獎勵。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 64 }}>
      <div style={{ ...card, width: 640, flexShrink: 0, padding: 44, display: 'flex', flexDirection: 'column' }}>
        <p style={{ ...p(28, c.ink2), fontStyle: 'italic' }}>
          “An agent is anything that can be viewed as perceiving its environment through sensors and
          acting upon that environment through actuators.”
        </p>
        <p style={{ ...p(32, undefined, 700), marginTop: 28 }}>
          凡是能透過感測器感知環境、並透過致動器對環境採取行動的東西，都可以視為 agent。
        </p>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 28, marginTop: 'auto', paddingTop: 28 }}>
          <img
            src={aimaCover}
            alt="Artificial Intelligence: A Modern Approach 第四版封面"
            style={{
              display: 'block',
              flexShrink: 0,
              width: 150,
              height: 190,
              borderRadius: 6,
              boxShadow: '0 6px 18px rgba(24, 33, 43, 0.18)',
            }}
          />
          <div>
            <div style={label(c.muted)}>— RUSSELL &amp; NORVIG</div>
            <p style={{ ...p(24, c.ink2), marginTop: 8, fontStyle: 'italic' }}>
              Artificial Intelligence:
              <br />A Modern Approach
            </p>
          </div>
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ ...label('var(--osd-accent)'), paddingBottom: 8, borderBottom: `2px solid ${c.line}` }}>
          換成 LLM agent
        </div>
        <DefRow zh="環境" en="ENVIRONMENT" desc="程式庫、網站、應用程式、工作流程" />
        <DefRow zh="觀察" en="OBSERVATION" desc="訊息、檔案內容、網頁、截圖、工具結果" />
        <DefRow zh="行動" en="ACTION" desc="回覆、改檔案、shell 指令、API 呼叫、滑鼠鍵盤" />
        <DefRow zh="回饋" en="REWARD" desc="測試通過、LLM-as-a-judge 評分、使用者回饋" />
      </div>
    </div>
  </Frame>
);

const HistoryItem = ({ year, text }: { year: string; text: string }) => (
  <div style={{ display: 'flex', gap: 20, alignItems: 'baseline' }}>
    <span style={{ flexShrink: 0, width: 84, fontFamily: mono, fontSize: 28, fontWeight: 700, color: 'var(--osd-accent)' }}>
      {year}
    </span>
    <span style={p(28)}>{text}</span>
  </div>
);

const Era = ({ span, title, children }: { span: string; title: string; children: ReactNode }) => (
  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
    <div style={{ paddingBottom: 16, borderBottom: '4px solid var(--osd-text)' }}>
      <div style={label(c.muted)}>{span}</div>
      <div style={{ fontSize: 36, fontWeight: 800, marginTop: 6 }}>{title}</div>
    </div>
    {children}
  </div>
);

const History: Page = () => (
  <Frame part="02 · Agent 是什麼" title="Agent 不是新詞：五十年的三個時代" source="來源：Stanford CS329Z L1（History of Agents）；分成三個時代是 AI 協助整理">
    <div style={{ display: 'flex', gap: 56 }}>
      <Era span="1973–1995" title="符號與多 agent">
        <HistoryItem year="1973" text="Hewitt 等人的 Actor 形式化，AI 文獻首次索引到 agent" />
        <HistoryItem year="1980" text="Contract Net：agent 之間協商分工" />
        <HistoryItem year="1986" text="Minsky《Society of Mind》" />
        <HistoryItem year="1995" text="Russell & Norvig 的感知—行動定義" />
      </Era>
      <Era span="1998–2015" title="強化學習">
        <HistoryItem year="1998" text="Sutton & Barto：agent 與環境的互動迴圈" />
        <HistoryItem year="2015" text="DQN 從遊戲畫面學會玩 Atari" />
      </Era>
      <Era span="2020–2023" title="LLM">
        <HistoryItem year="2020" text="GPT-3 與 in-context learning" />
        <HistoryItem year="2022" text="MRKL、ReAct（10 月）、ChatGPT（11/30）" />
        <HistoryItem year="2023" text="GPT-4（3/14）、BabyAGI（3/28）、AutoGPT（3/30）" />
      </Era>
    </div>
  </Frame>
);

const FlowBox = ({ text, accent = false }: { text: string; accent?: boolean }) => (
  <span
    style={{
      ...card,
      padding: '18px 26px',
      fontSize: 28,
      fontWeight: 700,
      whiteSpace: 'nowrap',
      ...(accent ? { background: 'var(--osd-accent)', borderColor: 'var(--osd-accent)', color: '#fff' } : {}),
    }}
  >
    {text}
  </span>
);

const ActionsAsTokens: Page = () => (
  <Frame
    part="02 · Agent 是什麼"
    title="從 LLM 到 agent：行動也是 token"
    source="來源：CMU 11-768 L1；Toolformer（Schick et al., NeurIPS 2023）"
    deeper={
      <>
        <b>單元 02</b> 深入工具規格怎麼寫、tool call 解析失敗或工具出錯時 harness 怎麼處理；也會看到直接用程式碼當行動的
        CodeAct，以及保證輸出格式的約束解碼（CMU L2、CS329Z L4）。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 40 }}>
      <div style={{ width: 900, flexShrink: 0 }}>
        <CodeBlock
          caption="① 工具定義：用 JSON Schema 描述，chat template 會把它變成 prompt 裡的文字"
          code={`{
  "name": "read_file",
  "description": "Read a UTF-8 file.",
  "parameters": {
    "type": "object",
    "properties": { "path": { "type": "string" } },
    "required": ["path"] }
}`}
        />
      </div>
      <div style={{ flex: 1 }}>
        <CodeBlock
          caption="② 模型輸出 tool call ③ harness 回填結果"
          code={`{"name": "read_file",
 "arguments": {"path": "test.py"}}

{"role": "tool",
 "content": "def add(a, b): …"}`}
        />
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 44 }}>
      <FlowBox text="模型" />
      <Arrow />
      <FlowBox text="推理" />
      <Arrow />
      <FlowBox text="Tool call（一串 token）" accent />
      <Arrow />
      <FlowBox text="Harness 解析、驗證、執行" />
      <Arrow />
      <FlowBox text="Observation" />
    </div>
  </Frame>
);

const LoopDiagram = () => (
  <svg width={640} height={640} viewBox="0 0 680 680" aria-hidden="true">
    <defs>
      <marker
        id="u01-arrow-loop"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0,0 L10,5 L0,10 z" fill="#b73d23" />
      </marker>
    </defs>
    <g fill="none" stroke="#b73d23" strokeWidth="3" strokeDasharray="10 9" markerEnd="url(#u01-arrow-loop)">
      <path d="M 472 181.6 A 230 230 0 0 1 556.1 291.3" />
      <path d="M 556.1 448.7 A 230 230 0 0 1 472 558.4" />
      <path d="M 208 558.4 A 230 230 0 0 1 123.9 448.7" />
      <path d="M 123.9 291.3 A 230 230 0 0 1 208 181.6" />
    </g>
    <path d="M 340 110 L 340 52" stroke="#18212b" strokeWidth="3" markerEnd="url(#u01-arrow-loop)" />
    <g style={{ fontFamily: 'var(--osd-font-body)' }}>
      <text x="340" y="34" textAnchor="middle" fontSize="26" fontWeight="700" fill="#18212b">
        停止條件成立 → 回覆使用者
      </text>
      <rect x="240" y="110" width="200" height="64" rx="14" fill="#b73d23" />
      <text x="340" y="152" textAnchor="middle" fontSize="28" fontWeight="700" fill="#fff">
        模型推理
      </text>
      <rect x="470" y="338" width="200" height="64" rx="14" fill="#fbf9f3" stroke="#18212b" strokeWidth="2" />
      <text x="570" y="380" textAnchor="middle" fontSize="28" fontWeight="700" fill="#18212b">
        Tool call
      </text>
      <rect x="240" y="566" width="200" height="64" rx="14" fill="#fbf9f3" stroke="#18212b" strokeWidth="2" />
      <text x="340" y="608" textAnchor="middle" fontSize="28" fontWeight="700" fill="#18212b">
        Harness 執行
      </text>
      <rect x="10" y="338" width="200" height="64" rx="14" fill="#fbf9f3" stroke="#18212b" strokeWidth="2" />
      <text x="110" y="380" textAnchor="middle" fontSize="28" fontWeight="700" fill="#18212b">
        觀察結果
      </text>
      <text x="340" y="362" textAnchor="middle" fontSize="32" fontWeight="800" fill="#18212b">
        Context
      </text>
      <text x="340" y="402" textAnchor="middle" fontSize="24" fill="#636b76">
        任務＋歷史紀錄
      </text>
    </g>
  </svg>
);

const Loop: Page = () => (
  <Frame
    part="02 · Agent 是什麼"
    title="Agent＝模型在迴圈裡"
    source="來源：CMU 11-768 L1；ReAct（Yao et al., ICLR 2023）；概念對照 mini-swe-agent"
    deeper={
      <>
        <b>單元 02</b> 把它寫成真正能用的 harness：明確處理工具錯誤、格式錯誤與超過步數，並留下可追查的執行紀錄。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 56, alignItems: 'center', flex: 1 }}>
      <div style={{ flexShrink: 0, marginTop: -20 }}>
        <LoopDiagram />
      </div>
      <div style={{ flex: 1 }}>
        <CodeBlock
          caption="最小的 agent 迴圈（示意）"
          code={`def run(task):
    messages = [system_prompt, task]
    while True:
        reply = model(messages)  # 推理：下一步
        messages.append(reply)
        if is_done(reply):       # 停止條件
            return reply
        obs = execute(reply)     # harness 執行
        messages.append(obs)     # 觀察回到 context`}
        />
        <p style={{ ...p(28, c.ink2), marginTop: 28 }}>
          CMU 11-768 的作業 1 就是實作並擴充這樣的 controller，再加上自己的工具。
        </p>
      </div>
    </div>
  </Frame>
);

const ReActStep = ({ act, obs, done = false }: { act: string; obs: string; done?: boolean }) => (
  <div style={{ paddingLeft: 24, borderLeft: `4px solid ${done ? c.teal : c.line}` }}>
    <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 700, color: done ? c.teal : 'var(--osd-accent)' }}>
      {act}
    </div>
    <p style={{ ...p(28, c.ink2), marginTop: 2 }}>{obs}</p>
  </div>
);

const ReAct: Page = () => (
  <Frame
    part="02 · Agent 是什麼"
    title="推理加上行動：ReAct 的例子"
    source="來源：Stanford CS329Z L1；ReAct（Yao et al., ICLR 2023）"
    deeper={
      <>
        <b>單元 04</b> 比較 ReAct 以外的推理與規劃：任務拆解、樹搜尋（LATS）、多次取樣再用驗證器挑選（CMU L5、CS329A）。
      </>
    }
  >
    <div style={{ ...card, padding: '22px 36px' }}>
      <p style={p(30, undefined, 700)}>
        問題：除了 Apple Remote，還有什麼裝置能控制 Apple Remote 原本設計要操作的那個程式？
      </p>
    </div>
    <div style={{ display: 'flex', gap: 48, marginTop: 32 }}>
      <div style={{ width: 600, flexShrink: 0 }}>
        <div style={label(c.muted)}>只推理（CHAIN OF THOUGHT）</div>
        <p style={{ ...p(28, c.ink2), marginTop: 14 }}>
          「Apple Remote 原本是設計給 Apple TV 的，而 Apple TV 可以用 iPhone、iPad、iPod Touch 控制。」
        </p>
        <p style={{ ...p(30, '#b73d23', 700), marginTop: 14 }}>答：iPhone、iPad、iPod Touch ✗</p>
        <p style={{ ...p(28, undefined, 700), marginTop: 40 }}>
          觀察把推理拉回事實：ReAct 一致勝過只行動，也能減輕 CoT 的幻覺。
        </p>
      </div>
      <div style={{ flex: 1 }}>
        <div style={label(c.teal)}>REACT：推理＋行動</div>
        <Steps>
          <Step>
            <div style={{ marginTop: 14 }}>
              <ReActStep act="Search[Apple Remote]" obs="原本設計用來控制 Front Row 媒體中心程式" />
            </div>
          </Step>
          <Step>
            <div style={{ marginTop: 18 }}>
              <ReActStep act="Search[Front Row]" obs="找不到；相似結果有 Front Row (software)⋯⋯" />
            </div>
          </Step>
          <Step>
            <div style={{ marginTop: 18 }}>
              <ReActStep act="Search[Front Row (software)]" obs="Front Row 是已停產的媒體中心軟體⋯⋯" />
            </div>
          </Step>
          <Step>
            <div style={{ marginTop: 18 }}>
              <ReActStep act="Finish[keyboard function keys]" obs="推理：它可以用 Apple Remote 或鍵盤功能鍵控制。答對 ✓" done />
            </div>
          </Step>
        </Steps>
      </div>
    </div>
  </Frame>
);

const AnatomyDiagram = () => (
  <svg width={640} height={600} viewBox="0 0 640 600" aria-hidden="true">
    <defs>
      <marker
        id="u01-arrow-anatomy"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0,0 L10,5 L0,10 z" fill="#18212b" />
      </marker>
    </defs>
    <rect x="2" y="2" width="416" height="596" rx="20" fill="#fbf9f3" stroke="#18212b" strokeWidth="2" />
    <g stroke="#cdc2ab" strokeWidth="3">
      <line x1="210" y1="150" x2="210" y2="250" />
      <line x1="120" y1="350" x2="120" y2="450" />
      <line x1="300" y1="350" x2="300" y2="450" />
    </g>
    <rect x="40" y="70" width="340" height="80" rx="14" fill="#f4f0e6" stroke="#3d5c9a" strokeWidth="3" />
    <rect x="40" y="250" width="340" height="100" rx="14" fill="#b73d23" />
    <rect x="40" y="450" width="160" height="90" rx="14" fill="#f4f0e6" stroke="#286f60" strokeWidth="3" />
    <rect x="220" y="450" width="160" height="90" rx="14" fill="#f4f0e6" stroke="#a0561f" strokeWidth="3" />
    <rect x="500" y="150" width="138" height="300" rx="20" fill="#f4f0e6" stroke="#18212b" strokeWidth="2" />
    <line x1="500" y1="230" x2="426" y2="230" stroke="#18212b" strokeWidth="3" markerEnd="url(#u01-arrow-anatomy)" />
    <line x1="420" y1="380" x2="494" y2="380" stroke="#18212b" strokeWidth="3" markerEnd="url(#u01-arrow-anatomy)" />
    <g style={{ fontFamily: 'var(--osd-font-body)' }} textAnchor="middle" fontWeight="700">
      <text x="34" y="44" textAnchor="start" fontSize="22" fill="#636b76" style={{ fontFamily: mono }}>
        AGENT
      </text>
      <text x="210" y="122" fontSize="30" fill="#18212b">
        規劃與推理
      </text>
      <text x="210" y="312" fontSize="34" fill="#fff">
        LLM 核心
      </text>
      <text x="120" y="507" fontSize="30" fill="#18212b">
        記憶
      </text>
      <text x="300" y="507" fontSize="30" fill="#18212b">
        工具
      </text>
      <text x="569" y="312" fontSize="32" fill="#18212b">
        環境
      </text>
      <text x="460" y="214" fontSize="24" fill="#18212b">
        觀察
      </text>
      <text x="460" y="364" fontSize="24" fill="#18212b">
        行動
      </text>
    </g>
  </svg>
);

const PartRow = ({ name, react, desc, color }: { name: string; react: string; desc: string; color: string }) => (
  <div style={{ padding: '16px 0', borderBottom: `2px solid ${c.line}` }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
      <span style={{ fontSize: 32, fontWeight: 800, color }}>{name}</span>
      <span style={{ fontFamily: mono, fontSize: 22, color: c.muted }}>{react}</span>
    </div>
    <p style={{ ...p(28, c.ink2), marginTop: 4 }}>{desc}</p>
  </div>
);

const Anatomy: Page = () => (
  <Frame
    part="02 · Agent 是什麼"
    title="Agent 的五個組成"
    source="來源：Stanford CS329Z L1（Anatomy of an Agent）；Weng, LLM Powered Autonomous Agents"
    deeper={
      <>
        工具是<b>單元 02</b>、規劃與推理是<b>單元 04</b>、記憶是<b>單元 05</b>；換成程式、瀏覽器、研究等不同環境是<b>單元 09</b>。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 64, alignItems: 'center' }}>
      <div style={{ flexShrink: 0 }}>
        <AnatomyDiagram />
      </div>
      <div style={{ flex: 1 }}>
        <PartRow name="LLM 核心" react="the model" desc="理解語言、決定下一步" color="#b73d23" />
        <PartRow name="規劃與推理" react="Think[…]" desc="拆解任務、反思、自我修正（CoT、Reflexion）" color={c.blue} />
        <PartRow name="記憶" react="traces so far" desc="超出 context window 的經驗、知識與技能" color={c.teal} />
        <PartRow name="工具" react="Act:" desc="檢索、計算機、執行程式、搜尋、檔案操作" color={c.orange} />
        <PartRow name="環境" react="Obs:" desc="桌面 OS、瀏覽器、手機 app、遊戲、資料庫" color="var(--osd-text)" />
      </div>
    </div>
  </Frame>
);

const MemoryCard = ({
  zh,
  en,
  what,
  gist,
  write,
  read,
  eg,
  color,
}: {
  zh: string;
  en: string;
  what: string;
  gist: string;
  write: string;
  read: string;
  eg: string;
  color: string;
}) => (
  <div style={{ ...card, flex: 1, padding: 40, borderTop: `8px solid ${color}` }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
      <span style={{ fontSize: 40, fontWeight: 800 }}>{zh}</span>
      <span style={label(color)}>{en}</span>
    </div>
    <p style={{ ...p(32, undefined, 700), marginTop: 16 }}>{what}</p>
    <p style={{ ...p(28, color, 700), marginTop: 6 }}>記的是「{gist}」</p>
    <p style={{ ...p(28, c.ink2), marginTop: 16 }}>寫入：{write}</p>
    <p style={{ ...p(28, c.ink2), marginTop: 6 }}>讀取：{read}</p>
    <p style={{ ...p(26, c.muted), marginTop: 16 }}>{eg}</p>
  </div>
);

const Memory: Page = () => (
  <Frame
    part="02 · Agent 是什麼"
    title="記憶：context window 裝不下的東西"
    source="來源：Stanford CS329Z L1；Generative Agents（Park et al., 2023）、Voyager（Wang et al., 2023）；「記的是⋯⋯」為 AI 協助整理"
    deeper={
      <>
        <b>單元 05</b>「脈絡、記憶與多 Agent 協作」：context 壓縮、短期與長期記憶、Skills 的差別，以及 MemGPT、Agent
        Workflow Memory（CMU L3–L4、CS329Z L7）。
      </>
    }
  >
    <p style={p(32, c.ink2)}>
      事件流不可能全塞進 context；就算塞得下，模型也未必找得到重點。依內容分三種：
    </p>
    <div style={{ display: 'flex', gap: 32, marginTop: 36 }}>
      <MemoryCard zh="情節記憶" en="EPISODIC" what="存經驗" gist="那次發生了什麼" write="只追加的事件流" read="依啟發式分數檢索" eg="例：Generative Agents" color="#b73d23" />
      <MemoryCard zh="語意記憶" en="SEMANTIC" what="存知識" gist="我知道什麼是真的" write="LLM 對事件推理後歸納" read="檢索" eg="例（示意）：把多次對話歸納成使用者偏好" color={c.blue} />
      <MemoryCard zh="程序記憶" en="PROCEDURAL" what="存技能" gist="這件事該怎麼做" write="以程式碼表示的技能" read="embedding 檢索" eg="例：Voyager" color={c.teal} />
    </div>
  </Frame>
);

/* ---------- 03 · 固定流程，還是自主迴圈 ---------- */

const Part03: Page = () => (
  <Divider num="03" title="固定流程，還是自主迴圈？" question="關鍵問題只有一個：誰決定下一步？" />
);

const WayCard = ({
  tag,
  title,
  eg,
  pro,
  con,
  color,
}: {
  tag: string;
  title: string;
  eg: string;
  pro: string;
  con: string;
  color: string;
}) => (
  <div style={{ ...card, flex: 1, padding: 48, borderTop: `8px solid ${color}` }}>
    <div style={label(color)}>{tag}</div>
    <div style={{ fontSize: 48, fontWeight: 800, marginTop: 14, lineHeight: 1.3 }}>{title}</div>
    <p style={{ ...p(30, c.ink2), marginTop: 24 }}>{eg}</p>
    <p style={{ ...p(32, c.teal, 700), marginTop: 40 }}>＋ {pro}</p>
    <p style={{ ...p(32, '#b73d23', 700), marginTop: 14 }}>－ {con}</p>
  </div>
);

const WorkflowVsAgent: Page = () => (
  <Frame
    part="03 · 固定流程，還是自主迴圈"
    title="Workflow vs. Agent：誰決定步驟？"
    source="來源：Stanford CS329Z L1；Zaharia et al., BAIR 2024；優缺點為 AI 協助整理"
    deeper={
      <>
        <b>單元 02</b> 讀《Building Effective Agents》的 workflow 模式與編排框架；「大量產生再過濾」屬於
        <b>單元 04</b> 的推論時計算。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 40 }}>
      <WayCard
        tag="WORKFLOW"
        title="程式碼寫死步驟"
        eg="例：Agentless、AlphaCode 2（一題產生最多 100 萬個解，再過濾、評分）"
        pro="可預測、好除錯、成本好估"
        con="遇到沒預料到的情況就卡住"
        color={c.blue}
      />
      <WayCard
        tag="AGENT"
        title="LLM 決定下一步"
        eg="例：SWE-agent，自己決定要讀哪個檔、跑哪個指令、何時提交"
        pro="能依觀察調整，處理開放式任務"
        con="錯誤會累積，難預測、難評估"
        color="#b73d23"
      />
    </div>
    <p style={{ ...p(32, undefined, 500), marginTop: 56 }}>
      兩者都是<b>複合 AI 系統</b>（compound AI system）：LLM 再加上其他元件。差別只在誰掌控流程。
    </p>
  </Frame>
);

const PipeStep = ({ n, text }: { n: string; text: string }) => (
  <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
    <span style={{ flexShrink: 0, width: 36, fontFamily: mono, fontSize: 28, fontWeight: 700, color: 'var(--osd-accent)' }}>
      {n}
    </span>
    <span style={p(30)}>{text}</span>
  </div>
);

const ResultRow = ({ model, score, fact, strong = false }: { model: string; score: string; fact: string; strong?: boolean }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '1fr 150px 170px',
      alignItems: 'baseline',
      padding: '18px 0',
      borderBottom: `2px solid ${c.line}`,
    }}
  >
    <span style={{ fontSize: 30, fontWeight: 700 }}>{model}</span>
    <span style={{ fontSize: 38, fontWeight: 800 }}>{score}</span>
    <span style={{ fontSize: 38, fontWeight: 800, color: strong ? c.teal : '#b73d23' }}>{fact}</span>
  </div>
);

const WikiChat: Page = () => (
  <Frame
    part="03 · 固定流程，還是自主迴圈"
    title="把問題拆成可靠的小步驟：WikiChat"
    source="來源：Stanford CS224V L1；Semnani et al., WikiChat, EMNLP Findings 2023"
    deeper={<><b>單元 03</b> 完整讀 WikiChat，再加上 STORM 的知識整理與 SUQL 的混合資料查詢（CS224V）。</>}
  >
    <div style={{ display: 'flex', gap: 56 }}>
      <div style={{ width: 860, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ ...label(c.muted), marginBottom: 8 }}>固定 WORKFLOW：7 個 PROMPT，每個只做一件小事</div>
        <PipeStep n="1" text="從使用者輸入產生查詢，檢索維基百科" />
        <PipeStep n="2" text="逐一過濾檢索到的文件" />
        <PipeStep n="3" text="讓 LLM 自己產生回答" />
        <PipeStep n="4" text="從回答抽出一條條主張（claim）" />
        <PipeStep n="5" text="逐條查證，刪掉沒有根據的主張" />
        <PipeStep n="6" text="草擬回覆" />
        <PipeStep n="7" text="潤飾" />
        <p style={{ ...p(26, c.muted), marginTop: 12 }}>LLM 呼叫次數：5 + n + c（n：檢索文件數，c：主張數）</p>
      </div>
      <div style={{ ...card, flex: 1, padding: '36px 40px' }}>
        <div style={label(c.muted)}>真實使用者評估</div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 150px 170px',
            marginTop: 16,
            paddingBottom: 10,
            borderBottom: '3px solid var(--osd-text)',
            fontSize: 24,
            color: c.muted,
          }}
        >
          <span>系統</span>
          <span>評分 / 5</span>
          <span>事實正確</span>
        </div>
        <ResultRow model="GPT-4" score="3.4" fact="42.9%" />
        <ResultRow model="WikiChat" score="3.8" fact="97.9%" strong />
        <p style={{ ...p(30, undefined, 700), marginTop: 28 }}>
          GPT-4 超過一半的陳述是錯的，使用者卻沒有察覺。
        </p>
      </div>
    </div>
  </Frame>
);

const GuideRow = ({ n, q, a }: { n: string; q: string; a: string }) => (
  <div style={{ display: 'flex', gap: 28, padding: '18px 0', borderBottom: `2px solid ${c.line}` }}>
    <span style={{ flexShrink: 0, width: 60, fontFamily: mono, fontSize: 44, fontWeight: 700, color: 'var(--osd-accent)', lineHeight: 1.1 }}>
      {n}
    </span>
    <div>
      <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.35 }}>{q}</div>
      <p style={{ ...p(30, c.ink2), marginTop: 4 }}>{a}</p>
    </div>
  </div>
);

const Guide: Page = () => (
  <Frame
    part="03 · 固定流程，還是自主迴圈"
    title="什麼時候該用 agent？四個判斷問題"
    source="AI 協助整理，綜合 Atlas 單元 01、CS329Z L1 與 CS224V L1"
    deeper={
      <>
        第 3 題是<b>單元 08</b> 的主題（權限與人工介入），第 4 題是<b>單元 06</b> 的主題（先定義「完成」，再設計評分器）。
      </>
    }
  >
    <Steps>
      <Step>
        <GuideRow n="1" q="步驟能事先寫清楚嗎？" a="能 → 先用固定流程，便宜、穩定、好測試" />
      </Step>
      <Step>
        <GuideRow n="2" q="下一步要看上一步的結果才能決定嗎？" a="是 → 需要「觀察 → 決定」的迴圈" />
      </Step>
      <Step>
        <GuideRow n="3" q="走錯一步的代價有多高？" a="很高 → 縮小權限、加人工確認，或乾脆不給 agent 做" />
      </Step>
      <Step>
        <GuideRow n="4" q="有辦法自動驗證結果嗎？" a="測試、規則、引用都沒有 → 先把評估做出來，再談自主" />
      </Step>
    </Steps>
    <p style={{ ...p(30, undefined, 700), marginTop: 32 }}>
      常見的折衷：大部分步驟寫死，只把真正需要判斷的地方交給模型。
    </p>
  </Frame>
);

const AskRow = ({ k, q }: { k: string; q: string }) => (
  <div style={{ display: 'flex', gap: 20, alignItems: 'baseline', padding: '18px 0', borderBottom: `2px solid ${c.line}` }}>
    <span style={{ flexShrink: 0, width: 160, fontSize: 34, fontWeight: 800, color: 'var(--osd-accent)' }}>{k}</span>
    <span style={p(32)}>{q}</span>
  </div>
);

const ExampleRow = ({ k, v }: { k: string; v: string }) => (
  <div style={{ display: 'flex', gap: 20, alignItems: 'baseline', marginTop: 24 }}>
    <span style={{ flexShrink: 0, width: 84, fontSize: 30, fontWeight: 800, color: c.teal }}>{k}</span>
    <span style={p(30, c.ink2)}>{v}</span>
  </div>
);

// 第 22、23 頁共用：小練習的線上版（draw-your-assistant.html，和 slides.html 在同一個資料夾）
const exerciseHref =
  'https://agentic-system-lab.github.io/agent-atlas-learning/notes/01-agent-foundations/jimmy/draw-your-assistant.html';

const ExerciseLink = ({ style }: { style?: CSSProperties }) => (
  <div style={{ display: 'flex', alignItems: 'baseline', gap: 24, ...style }}>
    <span style={{ ...label(c.ink2), flexShrink: 0 }}>線上填寫</span>
    <a
      href={exerciseHref}
      target="_blank"
      rel="noopener"
      style={{ fontFamily: mono, fontSize: 22, color: 'var(--osd-accent)', textDecoration: 'none', overflowWrap: 'anywhere' }}
    >
      agentic-system-lab.github.io/agent-atlas-learning/notes/01-agent-foundations/jimmy/draw-your-assistant.html
    </a>
  </div>
);

const Exercise: Page = () => (
  <Frame
    part="03 · 小練習 · 10 分鐘"
    title="畫出你的小型助理"
    source="改編自 Agent Atlas 單元 01 的實作建議（另加「回饋」一項）；範例為 AI 協助示範"
    deeper={
      <>
        這個研究助理就是整合專題的題目：<b>單元 11</b> 接著寫規格、做 MCP／Skills、審查與發布，<b>單元 12</b> 整理成果。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 56 }}>
      <div style={{ width: 760, flexShrink: 0 }}>
        <p style={{ ...p(32, c.ink2), marginBottom: 12 }}>挑一個你想做的助理，寫下這五件事：</p>
        <AskRow k="輸入" q="使用者給它什麼？" />
        <AskRow k="工具" q="它能採取哪些行動？" />
        <AskRow k="環境" q="行動會改變什麼？它觀察得到什麼？" />
        <AskRow k="停止條件" q="什麼時候算完成？什麼時候該放棄或求助？" />
        <AskRow k="回饋" q="怎麼知道它做得好不好？" />
      </div>
      <div style={{ ...card, flex: 1, padding: '32px 48px', borderTop: `8px solid ${c.teal}` }}>
        <div style={label(c.teal)}>範例：整合專題的研究助理</div>
        <ExampleRow k="輸入" v="一個研究問題，加上時間與花費上限" />
        <ExampleRow k="工具" v="web_search、fetch_page、read_pdf、write_note" />
        <ExampleRow k="環境" v="網路、論文 PDF、自己的筆記資料夾" />
        <ExampleRow k="停止" v="每個主張都有來源；或超過 20 次工具呼叫；或連續 3 次查無新資料就回報" />
        <ExampleRow k="回饋" v="引用能點開查證；人工抽查 3 個主張" />
      </div>
    </div>
    <ExerciseLink style={{ marginTop: 'auto', paddingTop: 20 }} />
  </Frame>
);

const TopicCard = ({ title, scene, think }: { title: string; scene: string; think: string }) => (
  <div style={{ ...card, padding: '22px 32px', display: 'flex', flexDirection: 'column' }}>
    <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.35 }}>{title}</div>
    <p style={{ ...p(26, c.ink2), marginTop: 8, textWrap: 'pretty' }}>{scene}</p>
    <p style={{ ...p(24, c.teal, 700), marginTop: 'auto', paddingTop: 16, textWrap: 'pretty' }}>想一想：{think}</p>
  </div>
);

const Topics: Page = () => (
  <Frame part="03 · 小練習 · 題目範例" title="沒有想法？從這些題目挑一個" source="題目為 AI 協助發想的範例，也可以換成自己工作上的題目">
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
      <TopicCard title="會議紀錄助理" scene="讀會議逐字稿，整理出決議與待辦，寄給與會者。" think="寄出前要不要先問你？待辦寫錯了怎麼發現？" />
      <TopicCard title="發票報帳助理" scene="從信箱找出電子發票，填好公司的報帳表。" think="金額或統編對不上時，該停下來問誰？" />
      <TopicCard title="論文追蹤助理" scene="每天從 arXiv 挑出和研究主題相關的新論文，各寫三句摘要。" think="「相關」怎麼判斷？回饋從哪裡來？" />
      <TopicCard title="PR 審查助理" scene="讀 PR 的 diff、跑測試，留下審查意見。" think="測試是現成的回饋；它可以自己按 approve 嗎？" />
      <TopicCard title="旅遊規劃助理" scene="給日期和預算，查交通與住宿，排出行程。" think="找到合適的房間，可以直接下訂嗎？" />
      <TopicCard title="讀書會出題助理" scene="讀這週的投影片，出 5 題測驗，附答案與出處。" think="怎麼確認題目和答案都對得上原文？" />
    </div>
    <div style={{ marginTop: 24, padding: '18px 40px 20px', borderLeft: '8px solid var(--osd-accent)', background: c.accentSoft }}>
      <p style={p(30, undefined, 700)}>挑一題，寫下五件事：輸入、工具、環境、停止條件、回饋。計時 10 分鐘。</p>
      <ExerciseLink style={{ marginTop: 6 }} />
    </div>
  </Frame>
);

/* ---------- 04 · 打開 LLM ---------- */

const Part04: Page = () => (
  <Divider num="04" title="打開 LLM：agent 的引擎" question="模型怎麼產生下一步？每一步要付出什麼成本？" />
);

const ProbBar = ({ token, prob }: { token: string; prob: number }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18, height: 48 }}>
    <span style={{ width: 80, fontFamily: mono, fontSize: 28, fontWeight: 700, textAlign: 'right' }}>{token}</span>
    <span
      style={{
        width: Math.round((prob / 0.3171) * 460),
        height: 30,
        borderRadius: 6,
        background: token === 'to' ? 'var(--osd-accent)' : c.ring,
      }}
    />
    <span style={{ fontFamily: mono, fontSize: 24, color: c.muted }}>{prob.toFixed(4)}</span>
  </div>
);

const SampleRow = ({ k, v }: { k: string; v: string }) => (
  <div style={{ padding: '14px 0', borderBottom: `2px solid ${c.line}` }}>
    <div style={{ fontSize: 30, fontWeight: 800 }}>{k}</div>
    <p style={{ ...p(26, c.ink2), marginTop: 2 }}>{v}</p>
  </div>
);

const Probability: Page = () => (
  <Frame
    part="04 · 打開 LLM"
    title="語言模型：預測下一個 token 的機率分布"
    source="來源：Stanford CS329Z L2（LLMs for Builders）；Harvard CS2680 L9"
    deeper={
      <>
        <b>單元 04</b> 深入取樣與搜尋：beam search、Best-of-N、MBR（11-664/763）；「跑不只一次」要怎麼記錄與比較，在
        <b>單元 06</b>。
      </>
    }
  >
    <div style={{ ...card, background: c.sunk, borderColor: c.sunk, padding: '18px 36px', fontFamily: mono, fontSize: 32 }}>
      P(x₁ … xₙ) = ∏ P(xᵢ | x₁ … xᵢ₋₁)
      <span style={{ fontFamily: 'var(--osd-font-body)', fontSize: 26, color: c.muted, marginLeft: 28 }}>
        每次只預測「下一個 token」，接回去再預測
      </span>
    </div>
    <div style={{ display: 'flex', gap: 64, marginTop: 36 }}>
      <div style={{ width: 760, flexShrink: 0 }}>
        <div style={{ ...label(c.muted), marginBottom: 12 }}>“THE CLASS WAS ABOUT ___”</div>
        <ProbBar token="to" prob={0.3171} />
        <ProbBar token="as" prob={0.0491} />
        <ProbBar token="the" prob={0.036} />
        <ProbBar token="a" prob={0.033} />
        <ProbBar token="two" prob={0.0147} />
        <ProbBar token="how" prob={0.0124} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ ...label(c.muted), marginBottom: 4 }}>取樣：怎麼從分布挑出下一個 token</div>
        <SampleRow k="Greedy / temperature 0" v="每次都挑機率最高的" />
        <SampleRow k="Temperature" v="調整分布的平坦程度，越高越多樣" />
        <SampleRow k="Top-k / Top-p" v="只從前 k 個，或累積機率到 p 的 token 裡抽" />
      </div>
    </div>
    <p style={{ ...p(30, undefined, 700), marginTop: 28 }}>
      同一個模型、同一個 prompt，答案也可能不同：評估 agent 時要跑不只一次。
    </p>
  </Frame>
);

// 第 25 頁的前 6 名。只用這 6 個重新正規化，所以 T = 1 時 to 是 0.69，不是 0.32
const tempTokens: [string, number][] = [
  ['to', 0.3171],
  ['as', 0.0491],
  ['the', 0.036],
  ['a', 0.033],
  ['two', 0.0147],
  ['how', 0.0124],
];

// 把 logit 取成 ln p，除以 T 再做 softmax，等於 p^(1/T) 再正規化；T = 0 當成 greedy，只留第一名
const tempDist = (t: number) => {
  const w = tempTokens.map(([, prob], i) => (t === 0 ? (i === 0 ? 1 : 0) : prob ** (1 / t)));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / sum);
};

const TempPanel = ({ t, name, desc }: { t: number; name: string; desc: string }) => {
  const dist = tempDist(t);
  return (
    <div style={{ ...card, flex: 1, padding: '22px 26px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontFamily: mono, fontSize: 32, fontWeight: 700 }}>{name}</span>
        <span style={{ fontFamily: mono, fontSize: 24, fontWeight: 700, color: 'var(--osd-accent)' }}>
          P(to) {dist[0].toFixed(2)}
        </span>
      </div>
      <p style={{ ...p(24, c.ink2), marginTop: 4 }}>{desc}</p>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 10,
          height: 200,
          marginTop: 20,
          borderBottom: `2px solid ${c.line}`,
        }}
      >
        {dist.map((x, i) => (
          <span
            key={tempTokens[i][0]}
            style={{
              flex: 1,
              height: Math.round(x * 200),
              borderRadius: '6px 6px 0 0',
              background: i === 0 ? 'var(--osd-accent)' : c.ring,
            }}
          />
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        {tempTokens.map(([token]) => (
          <span key={token} style={{ flex: 1, textAlign: 'center', fontFamily: mono, fontSize: 20, fontWeight: 700 }}>
            {token}
          </span>
        ))}
      </div>
    </div>
  );
};

const Temperature: Page = () => (
  <Frame
    part="04 · 打開 LLM"
    title="Temperature：把機率分布壓尖或攤平"
    source="AI 協助整理：公式是標準的 temperature softmax；長條由第 25 頁 CS329Z L2 的機率換算"
  >
    <div
      style={{
        ...card,
        background: c.sunk,
        borderColor: c.sunk,
        padding: '22px 40px',
        display: 'flex',
        alignItems: 'center',
        gap: 56,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: mono, fontSize: 34, flexShrink: 0 }}>
        <span>
          p<sub>i</sub> =
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ padding: '0 12px 6px' }}>
            exp(z<sub>i</sub> / T)
          </span>
          <span style={{ padding: '6px 12px 0', borderTop: '3px solid var(--osd-text)' }}>
            Σ<sub>j</sub> exp(z<sub>j</sub> / T)
          </span>
        </span>
      </div>
      <div style={{ flex: 1 }}>
        <p style={p(26, c.ink2)}>
          <b style={{ color: 'var(--osd-text)' }}>
            z<sub>i</sub>
          </b>
          ：模型給 token i 的原始分數（logit），先除以 T 再做 softmax
        </p>
        <p style={{ ...p(26, c.ink2), marginTop: 8 }}>
          <span style={{ fontFamily: mono, color: 'var(--osd-text)' }}>
            p<sub>i</sub> / p<sub>j</sub> = exp((z<sub>i</sub> − z<sub>j</sub>) / T)
          </span>
          ：T 縮放的是分數的差距
        </p>
      </div>
    </div>
    <div style={{ ...label(c.muted), marginTop: 32, marginBottom: 14 }}>
      同一組分數、不同的 T（示意：第 25 頁的前 6 名，重新正規化）
    </div>
    <div style={{ display: 'flex', gap: 24 }}>
      <TempPanel t={0} name="T → 0" desc="只剩第一名，就是 greedy" />
      <TempPanel t={0.5} name="T = 0.5" desc="差距放大成 2 倍，更尖" />
      <TempPanel t={1} name="T = 1" desc="模型原本的分布" />
      <TempPanel t={1.5} name="T = 1.5" desc="更平；T → ∞ 時趨近均勻" />
    </div>
    <p style={{ ...p(30, undefined, 700), marginTop: 28 }}>
      排名永遠不變：T 只決定第一名有多「獨大」。要穩定就調低，要多樣就調高。
    </p>
  </Frame>
);

const StageBox = ({ n, en, zh, hot = false }: { n: string; en: string; zh: string; hot?: boolean }) => (
  <div
    style={{
      ...card,
      flex: 1,
      padding: '20px 22px',
      ...(hot ? { borderColor: 'var(--osd-accent)', background: c.accentSoft } : {}),
    }}
  >
    <div style={label(hot ? 'var(--osd-accent)' : c.muted)}>{n}</div>
    <div style={{ fontSize: 30, fontWeight: 800, marginTop: 6 }}>{en}</div>
    <div style={{ ...p(24, c.ink2), marginTop: 2 }}>{zh}</div>
  </div>
);

const PhaseCard = ({ title, bound, effect }: { title: string; bound: string; effect: string }) => (
  <div style={{ ...card, flex: 1, padding: '30px 40px', borderLeft: '8px solid var(--osd-accent)' }}>
    <div style={{ fontSize: 34, fontWeight: 800 }}>{title}</div>
    <p style={{ ...p(28, c.ink2), marginTop: 10 }}>{bound}</p>
    <p style={{ ...p(28, undefined, 700), marginTop: 6 }}>{effect}</p>
  </div>
);

const TokenChip = ({ t }: { t: string }) => (
  <span style={{ ...card, padding: '8px 18px', fontFamily: mono, fontSize: 28, whiteSpace: 'pre' }}>{t}</span>
);

const Lifecycle: Page = () => (
  <Frame
    part="04 · 打開 LLM"
    title="一個請求的生命週期"
    source="來源：Harvard CS2680 L9（LLM Serving Basics I）"
    deeper={
      <>
        <b>單元 10</b> 逐段拆開：批次與排程、KV cache 分頁、推測解碼、prefix cache（CS2680；11-664/763 HW3 自己實作）。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 16 }}>
      <StageBox n="1" en="Tokenize" zh="文字切成 token" />
      <StageBox n="2" en="Schedule" zh="排程、批次處理" />
      <StageBox n="3" en="Prefill" zh="整個 prompt 一次跑" hot />
      <StageBox n="4" en="Decode" zh="每個輸出 token 一次" hot />
      <StageBox n="5" en="Detokenize" zh="token 轉回文字" />
      <StageBox n="6" en="Stream" zh="邊產生邊送出" />
    </div>
    <div style={{ display: 'flex', gap: 32, marginTop: 32 }}>
      <PhaseCard title="Prefill" bound="受限於算力（compute-bound）" effect="→ 決定第一個 token 多久出現（TTFT）" />
      <PhaseCard title="Decode" bound="受限於記憶體頻寬；KV cache 每步多一格" effect="→ 決定每秒能吐幾個 token" />
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 36 }}>
      <span style={{ ...p(28, c.ink2), marginRight: 10 }}>「Serving is hard」＝</span>
      <TokenChip t="Serv" />
      <TokenChip t="ing" />
      <TokenChip t=" is" />
      <TokenChip t=" hard" />
      <span style={{ ...p(28, c.ink2), marginLeft: 10 }}>4 個 token，不是 3 個字；token 數決定成本與記憶體</span>
    </div>
  </Frame>
);

// 第 28 頁的 roofline。硬體與模型數字取自 CS2680 L9 第 30 頁（Llama 3 70B、BF16、2× H200），
// roofline 出自 Williams, Waterman & Patterson（CACM 2009）：可達算力 = min(峰值算力, 頻寬 × 運算強度)。
// 兩軸都取對數，x、y 每個數量級一樣長（122px），所以頻寬那條斜線剛好 45°
const roof = { peak: 1978, bw: 9.6 }; // TFLOP/s、TB/s
const roofRidge = roof.peak / roof.bw; // ≈ 206 FLOP/byte
const rl = { left: 104, right: 836, top: 44, bottom: 410, xMin: -0.5, xMax: 5.5, yMin: 0.5, yMax: 3.5 };
const rx = (v: number) => rl.left + ((Math.log10(v) - rl.xMin) / (rl.xMax - rl.xMin)) * (rl.right - rl.left);
const ry = (v: number) => rl.bottom - ((Math.log10(v) - rl.yMin) / (rl.yMax - rl.yMin)) * (rl.bottom - rl.top);
const roofAt = (ai: number) => Math.min(roof.peak, roof.bw * ai);

// 運算強度只算權重的讀取：BF16 每個參數 2 bytes，每個 token 對每個參數做約 2 次運算（乘加），
// 所以一次 decode 一個 token ≈ 1 FLOP/byte；64 個請求一起 decode 共用一次讀取 ≈ 64；prefill 一次算 80K 個 token ≈ 80,000
const RooflineChart = () => {
  const ink = '#18212b';
  const accent = '#b73d23';
  const slopeStart = 10 ** rl.yMin / roof.bw; // 斜線從圖的下緣開始
  const xTicks: [number, string][] = [
    [1, '1'],
    [10, '10'],
    [100, '100'],
    [1000, '1K'],
    [10000, '10K'],
    [100000, '100K'],
  ];
  const yTicks: [number, string][] = [
    [10, '10'],
    [100, '100'],
    [1000, '1,000'],
  ];
  // 標籤加一圈底色的描邊，格線和虛線就不會穿過文字
  const halo = { stroke: '#f4f0e6', strokeWidth: 8, strokeLinejoin: 'round' as const, paintOrder: 'stroke' };
  const slopeLabel = { x: rx(6) - 18, y: ry(roofAt(6)) - 18 };
  const dot = (ai: number, color: string) => (
    <circle cx={rx(ai)} cy={ry(roofAt(ai))} r="12" fill={color} stroke={c.card} strokeWidth="3" />
  );
  return (
    <svg width={860} height={490} viewBox="0 0 860 490" style={{ flexShrink: 0 }} aria-hidden="true">
      <g style={{ fontFamily: 'var(--osd-font-body)' }}>
        {xTicks.map(([v]) => (
          <line key={v} x1={rx(v)} x2={rx(v)} y1={rl.top} y2={rl.bottom} stroke={c.line} strokeWidth="1.5" />
        ))}
        {yTicks.map(([v]) => (
          <line key={v} x1={rl.left} x2={rl.right} y1={ry(v)} y2={ry(v)} stroke={c.line} strokeWidth="1.5" />
        ))}
        <path
          d={`M ${rl.left} ${rl.top} L ${rl.left} ${rl.bottom} L ${rl.right} ${rl.bottom}`}
          fill="none"
          stroke={c.ring}
          strokeWidth="2"
        />
        {xTicks.map(([v, t]) => (
          <text key={v} x={rx(v)} y={rl.bottom + 32} textAnchor="middle" fontSize="22" fill={c.muted} fontFamily={mono}>
            {t}
          </text>
        ))}
        {yTicks.map(([v, t]) => (
          <text key={v} x={rl.left - 12} y={ry(v) + 8} textAnchor="end" fontSize="22" fill={c.muted} fontFamily={mono}>
            {t}
          </text>
        ))}
        <text x={(rl.left + rl.right) / 2} y={rl.bottom + 72} textAnchor="middle" fontSize="22" fill={c.ink2}>
          運算強度：每搬 1 byte 做幾次運算（FLOP/byte）
        </text>
        <text
          x={22}
          y={(rl.top + rl.bottom) / 2}
          textAnchor="middle"
          fontSize="22"
          fill={c.ink2}
          transform={`rotate(-90 22 ${(rl.top + rl.bottom) / 2})`}
        >
          可達算力（TFLOP/s）
        </text>

        <line
          x1={rx(roofRidge)}
          x2={rx(roofRidge)}
          y1={ry(roof.peak)}
          y2={rl.bottom}
          stroke={c.muted}
          strokeWidth="2"
          strokeDasharray="7 7"
        />
        <text {...halo} x={rx(roofRidge) + 12} y={rl.bottom - 14} fontSize="20" fill={c.muted}>
          轉折點 ≈ 206 FLOP/byte
        </text>
        <path
          d={`M ${rx(slopeStart)} ${rl.bottom} L ${rx(roofRidge)} ${ry(roof.peak)} L ${rl.right} ${ry(roof.peak)}`}
          fill="none"
          stroke={ink}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <text {...halo}
          x={slopeLabel.x}
          y={slopeLabel.y}
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill={ink}
          transform={`rotate(-45 ${slopeLabel.x} ${slopeLabel.y})`}
        >
          記憶體頻寬 9.6 TB/s
        </text>
        <text {...halo} x={600} y={ry(roof.peak) - 14} textAnchor="middle" fontSize="20" fontWeight="700" fill={ink}>
          峰值算力 1,978 TFLOP/s
        </text>

        {dot(1, accent)}
        <text {...halo} x={rx(1) + 22} y={ry(roofAt(1)) + 8} fontSize="22" fontWeight="700" fill={accent}>
          Decode · 1 個請求
        </text>
        <text {...halo} x={rx(1) + 22} y={ry(roofAt(1)) + 36} fontSize="20" fill={c.ink2}>
          只用到 0.5% 算力
        </text>

        {dot(64, accent)}
        <text {...halo} x={rx(64) - 22} y={ry(roofAt(64)) - 34} textAnchor="end" fontSize="22" fontWeight="700" fill={accent}>
          Decode · 64 個請求
        </text>
        <text {...halo} x={rx(64) - 22} y={ry(roofAt(64)) - 8} textAnchor="end" fontSize="20" fill={c.ink2}>
          約 31% 算力
        </text>

        {dot(80000, c.blue)}
        <text {...halo} x={rl.right} y={ry(roof.peak) + 44} textAnchor="end" fontSize="22" fontWeight="700" fill={c.blue}>
          Prefill · 80K token
        </text>
        <text {...halo} x={rl.right} y={ry(roof.peak) + 72} textAnchor="end" fontSize="20" fill={c.ink2}>
          頂到峰值算力
        </text>
      </g>
    </svg>
  );
};

const RoofRow = ({ k, color, children }: { k: string; color: string; children: ReactNode }) => (
  <div style={{ padding: '16px 0', borderBottom: `2px solid ${c.line}` }}>
    <div style={{ fontSize: 30, fontWeight: 800, color }}>{k}</div>
    <p style={{ ...p(24, c.ink2), marginTop: 4 }}>{children}</p>
  </div>
);

const Roofline: Page = () => (
  <Frame
    part="04 · 打開 LLM"
    title="Roofline：prefill 卡算力，decode 卡頻寬"
    source="AI 協助整理：數字取自 Harvard CS2680 L9（Llama 3 70B）；roofline 出自 Williams et al., CACM 2009"
  >
    <div
      style={{
        ...card,
        background: c.sunk,
        borderColor: c.sunk,
        padding: '16px 36px',
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: 40,
      }}
    >
      <span style={{ fontSize: 30, fontWeight: 700 }}>可達算力 = min( 峰值算力, 記憶體頻寬 × 運算強度 )</span>
      <span style={p(24, c.muted)}>Llama 3 70B · BF16 · 2× H200</span>
    </div>
    <div style={{ display: 'flex', gap: 48, marginTop: 24 }}>
      <RooflineChart />
      <div style={{ flex: 1, borderTop: `2px solid ${c.line}` }}>
        <RoofRow k="Decode：每搬 1 byte 只算 1 次" color="var(--osd-accent)">
          每一步都讀完 141 GB 權重，只算 1 個 token（141 GFLOPs）：讀要 14.7 ms，算只要 0.07 ms。
        </RoofRow>
        <RoofRow k="Prefill：每搬 1 byte 算上萬次" color={c.blue}>
          讀一次權重就把 80K 個 token 一起算完，頂到算力。下一頁的「約 10 秒」就是這樣算出來的。
        </RoofRow>
        <RoofRow k="Batch：沿著斜線往右爬" color="var(--osd-accent)">
          64 個請求共用一次權重讀取，運算強度 ≈ 64。這頁只算權重；context 一長，還要讀 KV cache。
        </RoofRow>
      </div>
    </div>
    <p style={{ ...p(30, undefined, 700), marginTop: 24 }}>
      decode 每吐一個 token，都要把整份權重搬一遍：GPU 多半在等資料，所以要 batch。
    </p>
  </Frame>
);

const BigStat = ({ num, text }: { num: string; text: string }) => (
  <div style={{ ...card, padding: '30px 40px' }}>
    <div style={{ fontSize: 92, fontWeight: 800, lineHeight: 1.15, color: 'var(--osd-accent)' }}>{num}</div>
    <p style={{ ...p(30, c.ink2), marginTop: 8 }}>{text}</p>
  </div>
);

// 第 29 頁按 → 跳出的推導：和四張卡片同樣的 2×2 位置，一格對一個數字
const CostMath = ({
  num,
  title,
  plain,
  lines,
  note,
}: {
  num: string;
  title: string;
  plain: string;
  lines: ReactNode[];
  note: string;
}) => (
  <div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
      <span style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.15, color: 'var(--osd-accent)' }}>{num}</span>
      <span style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.15 }}>{title}</span>
    </div>
    <p style={{ ...p(26, c.ink2), marginTop: 6 }}>{plain}</p>
    <div
      style={{
        marginTop: 10,
        padding: '10px 18px',
        background: c.sunk,
        borderRadius: 10,
        fontFamily: mono,
        fontSize: 23,
        lineHeight: 1.5,
      }}
    >
      {lines.map((line, i) => (
        <div key={i}>{line}</div>
      ))}
    </div>
    <p style={{ ...p(24, c.muted), marginTop: 8 }}>{note}</p>
  </div>
);

// 第 29 頁第二次按 →：拆開「兩兩比對」那一行，2 × L × d × n² 的每個因子從哪來
const AttnFactor = ({ v, sym, cap }: { v: string; sym: string; cap: string }) => (
  <div style={{ minWidth: 200, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <span style={{ fontFamily: mono, fontSize: 52, fontWeight: 700, lineHeight: 1.15, color: 'var(--osd-accent)' }}>{v}</span>
    <span
      style={{
        alignSelf: 'stretch',
        marginTop: 6,
        paddingTop: 8,
        borderTop: `3px solid ${c.ring}`,
        textAlign: 'center',
        fontFamily: mono,
        fontSize: 22,
        fontWeight: 700,
        lineHeight: 1.35,
      }}
    >
      {sym}
    </span>
    <span style={{ fontSize: 22, lineHeight: 1.35, color: c.ink2, textAlign: 'center' }}>{cap}</span>
  </div>
);

const AttnTimes = ({ s = '×' }: { s?: string }) => (
  <span style={{ fontFamily: mono, fontSize: 44, lineHeight: 1.36, color: c.muted }}>{s}</span>
);

const AttnCard = ({ n, title, aside, children }: { n: string; title: string; aside?: ReactNode; children: ReactNode }) => (
  <div style={{ border: `2px solid ${c.line}`, borderRadius: 14, padding: '18px 24px', display: 'flex', flexDirection: 'column' }}>
    <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.3 }}>
      <span style={{ color: 'var(--osd-accent)', marginRight: 10 }}>{n}</span>
      {title}
    </div>
    <div style={{ display: 'flex', gap: 18, marginTop: 10, alignItems: 'flex-start' }}>
      <p style={{ ...p(24, c.ink2), flex: 1, textWrap: 'pretty' }}>{children}</p>
      {aside}
    </div>
  </div>
);

// 算式和數字不要被拆到兩行
const nb = (s: string) => <span style={{ whiteSpace: 'nowrap' }}>{s}</span>;

// 8×8 的配對表：第 i 個 token 只和第 1～i 個配對，所以只填下三角，約 n²/2
const CausalGrid = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 12px)', gap: 3, flexShrink: 0, marginTop: 6 }}>
    {Array.from({ length: 64 }, (_, k) => {
      const row = Math.floor(k / 8);
      const col = k % 8;
      return (
        <span
          key={k}
          style={{
            width: 12,
            height: 12,
            borderRadius: 2,
            boxSizing: 'border-box',
            ...(col <= row ? { background: 'var(--osd-accent)', opacity: 0.75 } : { border: `1.5px solid ${c.ring}` }),
          }}
        />
      );
    })}
  </div>
);

const CostAttention = () => (
  <>
    <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.3 }}>
      拆開「兩兩比對」：每個 token 都要和前面每個 token 比一次
    </div>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, marginTop: 18 }}>
      <AttnFactor v="2" sym="4 × ½" cap="每組 4d，只算一半" />
      <AttnTimes />
      <AttnFactor v="80" sym="L 層" cap="每一層都重做一次" />
      <AttnTimes />
      <AttnFactor v="8,192" sym="d 模型寬度" cap="每次比對的向量長度" />
      <AttnTimes />
      <AttnFactor v="80K²" sym="n × n" cap="token 兩兩配對" />
      <AttnTimes s="≈" />
      <span style={{ fontFamily: mono, fontSize: 44, fontWeight: 700, lineHeight: 1.36 }}>
        0.84 × 10<sup>16</sup>
      </span>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, marginTop: 22 }}>
      <AttnCard n="①" title="有多少組配對？" aside={<CausalGrid />}>
        第 1 個 token 看 1 個，第 2 個看 2 個⋯⋯第 80,000 個看 80,000 個。只看前面、不看後面，加起來約 {nb('n²/2 ≈ 32 億組')}。
      </AttnCard>
      <AttnCard n="②" title="每組要算幾次？">
        比對（Q·K）：Q 和 K 逐項相乘再加總，{nb('d 次乘')}、{nb('d 次加')}，共 2d。取用{nb('（分數 × V）')}：把分數乘上 V 加進結果，又是 2d。{nb('每組每層 4d')}。
      </AttnCard>
      <AttnCard n="③" title="GQA 為什麼沒省到？">
        GQA 讓 64 個 query head 共用 {nb('8 組 K、V')}，省的是記憶體。比對時 64 個 query head 還是各自和 K 做內積：{nb('64 × 128 = 8,192')}，計算量不變。
      </AttnCard>
    </div>
    <p style={{ ...p(26, undefined, 700), marginTop: 'auto' }}>
      「經過權重」跟 n 成正比，這一行跟 n² 成正比：context 加倍，這一行變 4 倍；80K 時已占總運算量的 43%。
    </p>
  </>
);

// 推導面板蓋在卡片上；縮圖和總覽裡不顯示，維持四個大數字。跳出時往上浮一點
const costMathCss = `
[data-osd-freeze-motion] .u01-cost-math { display: none; }
@media (prefers-reduced-motion: no-preference) {
  [data-osd-step="revealed"] > .u01-cost-math { animation: u01-cost-pop 260ms cubic-bezier(0, 0, 0.2, 1); }
}
@keyframes u01-cost-pop { from { transform: translateY(16px) scale(0.985); } to { transform: none; } }
`;

const Cost: Page = () => (
  <Frame
    part="04 · 打開 LLM"
    title="Context 不是免費的：以 Llama 3 70B 為例"
    source="來源：Harvard CS2680 L9（數據依 Meta Llama 3 論文與 NVIDIA H200 規格估算）；推導說明為 AI 協助整理"
    deeper={<><b>單元 10</b> 談怎麼省：KV cache 最佳化與 GQA 等模型架構、量化與剪枝、路由與負載平衡（CS2680）。</>}
  >
    <style>{costMathCss}</style>
    <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
        <BigStat num="141 GB" text="模型權重（BF16），光載入就要這麼多記憶體" />
        <BigStat num="320 KB" text="每個 token 的 KV cache（用 GQA；傳統 MHA 要 2.5 MB）" />
        <BigStat num="≈10 秒" text="一個 80K token 的 prompt 做 prefill（2 張 H200）" />
        <BigStat num="1,779 GB" text="64 個這樣的請求同時跑，需要的 GPU 記憶體" />
      </div>
      <p style={{ ...p(32, undefined, 700), marginTop: 32 }}>
        Agent 每多跑一輪，context 就更長：延遲、記憶體與花費都跟著漲。
      </p>
      <Steps>
        <Step duration={240}>
          <div
            className="u01-cost-math"
            style={{
              ...card,
              position: 'absolute',
              inset: 0,
              padding: '26px 40px',
              borderTop: '8px solid var(--osd-accent)',
              boxShadow: '0 24px 60px rgba(24, 33, 43, 0.18)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gridTemplateRows: '1fr 1fr',
              columnGap: 56,
              rowGap: 18,
            }}
          >
            <CostMath
              num="141 GB"
              title="模型權重"
              plain="模型就是 706 億個數字，BF16 每個數字占 2 bytes"
              lines={['70.6B 個參數 × 2 B ≈ 141 GB']}
              note="一張 H200 剛好 141 GB，放完權重就滿了，所以要 2 張"
            />
            <CostMath
              num="320 KB"
              title="每個 token 的 KV cache"
              plain="之後每個 token 都要回頭看它的 K、V，算一次就存起來"
              lines={['2（K、V）× 80 層 × 8 KV head × 128 維 × 2 B', '= 327,680 B ≈ 320 KB', '傳統 MHA 有 64 個 KV head：×8 = 2.5 MB']}
              note="GQA 讓 64 個 query head 分成 8 組，每組共用一份 K、V"
            />
            <CostMath
              num="≈10 秒"
              title="80K token 的 prefill"
              plain="每個參數對每個 token 乘一次、加一次；token 還要兩兩比對"
              lines={[
                <>經過權重：2 × 70.6B × 80K ≈ 1.13 × 10<sup>16</sup></>,
                <>兩兩比對：2 × 80 × 8,192 × 80K² ≈ 0.84 × 10<sup>16</sup></>,
                '÷ 2 張 H200 的 1,978 TFLOP/s ≈ 9.95 秒',
              ]}
              note="比對次數跟長度的平方成正比；10 秒是算力全用上的理想值"
            />
            <CostMath
              num="1,779 GB"
              title="64 個請求同時跑"
              plain="權重大家共用一份，KV cache 每個請求各存一份"
              lines={['每個請求：80K × 320 KB = 25.6 GB', '141 GB + 64 × 25.6 GB ≈ 1,779 GB']}
              note="其中 92% 是 KV cache；2 張 H200 卻只有 282 GB"
            />
          </div>
        </Step>
        <Step duration={240}>
          <div
            className="u01-cost-math"
            style={{
              ...card,
              position: 'absolute',
              inset: 0,
              padding: '26px 40px',
              borderTop: '8px solid var(--osd-accent)',
              boxShadow: '0 24px 60px rgba(24, 33, 43, 0.18)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <CostAttention />
          </div>
        </Step>
      </Steps>
    </div>
  </Frame>
);

const Principle = ({ k, v }: { k: string; v: string }) => (
  <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', padding: '26px 0', borderBottom: `2px solid ${c.line}` }}>
    <span style={{ flexShrink: 0, width: 160, fontSize: 32, fontWeight: 800, color: 'var(--osd-accent)' }}>{k}</span>
    <span style={p(32)}>{v}</span>
  </div>
);

const ContextEng: Page = () => (
  <Frame
    part="04 · 打開 LLM"
    title="Context engineering：該放什麼進去？"
    source="來源：Stanford CS329Z L2；Anthropic, Effective Context Engineering for AI Agents（2025）"
    deeper={
      <>
        <b>單元 05</b> 深入 context 管理：什麼時候壓縮、記憶與 sub-agent 怎麼分擔（CMU L3、CS146S〈The Context
        Tax〉）；「往後追加」背後的 prefix cache 在<b>單元 10</b>。
      </>
    }
  >
    <p style={p(30, c.ink2)}>
      為什麼不全部塞進去？context 越長，模型越難推理與彙整（context rot）。
    </p>
    <div style={{ display: 'flex', gap: 48, marginTop: 32 }}>
      <div style={{ ...card, width: 480, flexShrink: 0, padding: '32px 40px' }}>
        <div style={label(c.muted)}>CONTEXT 裡有什麼</div>
        <ul style={{ margin: '20px 0 0', paddingLeft: 36, fontSize: 34, lineHeight: 2 }}>
          <li>系統提示</li>
          <li>對話歷史</li>
          <li>記憶</li>
          <li>工具呼叫結果</li>
          <li>附加檔案</li>
        </ul>
      </div>
      <div style={{ flex: 1 }}>
        <Principle k="少而精" v="工具不用多：Pi 只有 read、write、edit、bash" />
        <Principle k="用檢索" v="只把最相關的記憶或檔案找回來" />
        <Principle k="往後追加" v="不改前面的內容，KV cache 才不會失效" />
        <Principle k="實測" v="用 benchmark 或 eval 比較不同的 context 設計" />
        <Principle k="壓縮" v="留太多很快又要壓縮，丟太多會失去關鍵資訊" />
      </div>
    </div>
  </Frame>
);

/* ---------- 05 · Agent 是系統 ---------- */

const Part05: Page = () => (
  <Divider num="05" title="Agent 是系統，不只是模型" question="能力從哪裡來？模型之外還有哪些零件？" />
);

const MiniStage = ({ k, v }: { k: string; v: string }) => (
  <div style={{ flex: 1, padding: '16px 18px', background: 'var(--osd-bg)', borderRadius: 12 }}>
    <div style={{ fontSize: 26, fontWeight: 800 }}>{k}</div>
    <div style={{ ...p(22, c.ink2), marginTop: 4 }}>{v}</div>
  </div>
);

const TwoPaths: Page = () => (
  <Frame
    part="05 · Agent 是系統"
    title="讓 agent 變強的兩條路"
    source="來源：CMU 11-768 L1（Two ways to build these capabilities）；RLVR 出自 CS329Z L2，下方的串連為 AI 協助整理"
    deeper={
      <>
        <b>單元 07</b> 走訓練這條路：SFT、RL 基礎、GRPO 與 RL 系統（CMU L8–L12，作業 3 實作 GRPO）；harness
        這條路從<b>單元 02</b> 開始。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 40 }}>
      <div style={{ ...card, flex: 1, padding: 40, borderTop: `8px solid ${c.blue}` }}>
        <div style={label(c.blue)}>LLM 訓練</div>
        <div style={{ fontSize: 40, fontWeight: 800, marginTop: 10 }}>改變模型本身</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 24 }}>
          <MiniStage k="預訓練" v="文字、程式碼" />
          <Arrow />
          <MiniStage k="SFT" v="指令、軌跡" />
          <Arrow />
          <MiniStage k="RL" v="獎勵、偏好" />
        </div>
        <p style={{ ...p(28, c.ink2), marginTop: 24 }}>能力變成模型學到的策略的一部分。</p>
      </div>
      <div style={{ ...card, flex: 1, padding: 40, borderTop: '8px solid var(--osd-accent)' }}>
        <div style={label('var(--osd-accent)')}>HARNESS 工程</div>
        <div style={{ fontSize: 40, fontWeight: 800, marginTop: 10 }}>改變模型周圍的系統</div>
        <p style={{ ...p(30), marginTop: 24 }}>prompt、工具、記憶、控制流程</p>
        <p style={{ ...p(30), marginTop: 6 }}>提供 context、驗證、重試、安全邊界</p>
        <p style={{ ...p(28, c.ink2), marginTop: 24 }}>能力來自「模型＋harness」的組合。</p>
      </div>
    </div>
    <div style={{ marginTop: 36, padding: '24px 36px', background: c.accentSoft, borderLeft: '8px solid var(--osd-accent)' }}>
      <p style={p(30, undefined, 800)}>同一個驗證器，兩條路都用得上</p>
      <p style={{ ...p(26, c.ink2), marginTop: 8 }}>
        harness 在執行時用它檢查結果、決定要不要重試；訓練時拿它當獎勵，就是 <b>RLVR</b>
        （可驗證獎勵的 RL）。單元測試、完全比對、系統狀態本來就是環境會給的回饋，所以特別適合數學與程式；但驗證器有漏洞，模型就會學會鑽漏洞。
      </p>
    </div>
  </Frame>
);

const CapRow = ({ cap, harness, train }: { cap: string; harness: string; train: string }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '330px 1fr 560px',
      gap: 24,
      alignItems: 'baseline',
      padding: '20px 0',
      borderBottom: `2px solid ${c.line}`,
    }}
  >
    <span style={{ fontSize: 30, fontWeight: 800 }}>{cap}</span>
    <span style={p(30)}>{harness}</span>
    <span style={p(30, c.ink2)}>{train}</span>
  </div>
);

const Capabilities: Page = () => (
  <Frame
    part="05 · Agent 是系統"
    title="六種能力，兩種做法"
    source="來源：CMU 11-768 L1（Agent capabilities 1–6）"
    deeper={
      <>
        對應 CMU 後面幾講：工具 L2（<b>單元 02</b>）、長 context L3 與記憶 L4（<b>05</b>）、規劃 L5（<b>04</b>）、領域環境
        L6–L7（<b>09</b>）、安全 L13（<b>08</b>）。
      </>
    }
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '330px 1fr 560px',
        gap: 24,
        paddingBottom: 12,
        borderBottom: '3px solid var(--osd-text)',
      }}
    >
      <span style={label(c.muted)}>能力</span>
      <span style={label('var(--osd-accent)')}>HARNESS 工程</span>
      <span style={label(c.blue)}>LLM 訓練</span>
    </div>
    <CapRow cap="準確呼叫工具" harness="文法約束解碼（constrained decoding）" train="SFT：用 tool call 軌跡訓練" />
    <CapRow cap="長 context 一致性" harness="壓縮（compaction）、動態查記憶、sub-agent" train="SFT：長 context 訓練" />
    <CapRow cap="可客製化" harness="記憶、Skills、自訂工具" train="RL：從使用者回饋學習" />
    <CapRow cap="管理複雜任務" harness="規劃與拆解工具、委派給 sub-agent" train="RL：在長程複雜任務上訓練" />
    <CapRow cap="理解環境" harness="對應領域知識的 skills" train="SFT 學觀察格式；領域環境 RL" />
    <CapRow cap="安全" harness="沙盒、限制憑證存取、監控軌跡" train="safety-aware RL" />
  </Frame>
);

const MapRow = ({ from, to }: { from: string; to: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 0', borderBottom: `2px solid ${c.line}` }}>
    <span style={{ width: 230, fontSize: 30, color: c.muted }}>{from}</span>
    <Arrow />
    <span style={{ fontSize: 32, fontWeight: 800 }}>{to}</span>
  </div>
);

const Layer = ({ name, tools, hot = false }: { name: string; tools: string; hot?: boolean }) => (
  <div
    style={{
      ...card,
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 20,
      padding: '18px 28px',
      ...(hot ? { borderColor: 'var(--osd-accent)', background: c.accentSoft } : {}),
    }}
  >
    <span style={{ fontSize: 30, fontWeight: 800 }}>{name}</span>
    <span style={{ fontFamily: mono, fontSize: 22, color: c.muted, textAlign: 'right' }}>{tools}</span>
  </div>
);

const NewComputer: Page = () => (
  <Frame
    part="05 · Agent 是系統"
    title="Agent 是一種新的電腦"
    source="來源：Harvard CS2680 L1（Agents as a new kind of computer）；CMU 11-768 L1（Agents are systems）"
    deeper={
      <>
        右邊的零件在後面一層層打開：Harness <b>單元 02</b>、Monitoring <b>06</b>、Training <b>07</b>、Sandbox{' '}
        <b>08</b>、Inference <b>10</b>。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 64 }}>
      <div style={{ width: 640, flexShrink: 0 }}>
        <div style={{ ...label(c.muted), marginBottom: 6 }}>CS2680 的類比</div>
        <MapRow from="CPU" to="LLM" />
        <MapRow from="記憶體 RAM" to="Context window" />
        <MapRow from="周邊裝置" to="工具" />
        <MapRow from="作業系統" to="Agent harness" />
        <MapRow from="應用程式" to="Agent" />
        <p style={{ ...p(28, c.ink2), marginTop: 24 }}>
          LLM 不只是更聰明的 CPU，它的程式設計方式和出錯方式都完全不同。
        </p>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ ...label(c.muted), marginBottom: 6 }}>CMU 11-768：一個 agent 系統的零件</div>
        <Layer name="Harness" tools="Claude Code · Codex · OpenHands · LangChain" hot />
        <Layer name="Sandbox" tools="Docker · Apptainer · Modal" />
        <Layer name="Inference" tools="vLLM · SGLang" />
        <Layer name="Model" tools="開源或商用 LLM" />
        <Layer name="Training" tools="SkyRL · Miles" />
        <Layer name="Monitoring" tools="Laminar · MLflow" />
      </div>
    </div>
  </Frame>
);

const Seg = ({ text, kind }: { text: string; kind: 'infer' | 'tool' | 'io' }) => {
  const bg = kind === 'infer' ? 'var(--osd-accent)' : kind === 'tool' ? c.teal : c.ring;
  const color = kind === 'io' ? 'var(--osd-text)' : '#fff';
  const width = kind === 'tool' ? 170 : kind === 'infer' ? 160 : 190;
  return (
    <span
      style={{
        width,
        padding: '16px 0',
        textAlign: 'center',
        borderRadius: 10,
        background: bg,
        color,
        fontSize: 28,
        fontWeight: 700,
      }}
    >
      {text}
    </span>
  );
};

const Chip = ({ text }: { text: string }) => (
  <span style={{ ...card, padding: '14px 26px', fontSize: 30, fontWeight: 700 }}>{text}</span>
);

const Serving: Page = () => (
  <Frame
    part="05 · Agent 是系統"
    title="Agent serving：要最佳化的是任務，不是吞吐量"
    source="來源：Harvard CS2680 L1（Why are agents a systems problem? / What are we optimizing?）"
    deeper={
      <>
        <b>單元 10</b> 用完整任務量測成本與延遲：CS2680〈Cost-effective agents〉、agent 的排程與 prefix cache、路由與負載平衡。
      </>
    }
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <span style={{ width: 300, fontSize: 30, fontWeight: 800 }}>傳統 LLM serving</span>
      <div style={{ display: 'flex', gap: 8 }}>
        <Seg text="請求" kind="io" />
        <Seg text="推論" kind="infer" />
        <Seg text="回應" kind="io" />
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 28 }}>
      <span style={{ width: 300, fontSize: 30, fontWeight: 800 }}>Agent serving</span>
      <div style={{ display: 'flex', gap: 8 }}>
        <Seg text="推論" kind="infer" />
        <Seg text="工具" kind="tool" />
        <Seg text="推論" kind="infer" />
        <Seg text="工具" kind="tool" />
        <Seg text="檢索" kind="tool" />
        <Seg text="推論" kind="infer" />
        <Seg text="⋯⋯" kind="io" />
      </div>
    </div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 48 }}>
      <Chip text="步驟彼此相依" />
      <Chip text="每步延遲差很多" />
      <Chip text="等工具時卡住" />
      <Chip text="狀態快速長大" />
      <Chip text="任一步都可能失敗" />
    </div>
    <div style={{ ...card, marginTop: 48, padding: '36px 44px', borderLeft: '8px solid var(--osd-accent)' }}>
      <p style={p(36, undefined, 800)}>最大化任務成功率，同時受限於延遲、成本、資源、可靠性與安全</p>
      <p style={{ ...p(30, c.ink2), marginTop: 14 }}>
        看「每個成功任務花多少錢」，而不是「每秒幾個 token」：吞吐量更高，agent 也可能更慢、更貴。
      </p>
    </div>
  </Frame>
);

/* ---------- 06 · Agent Loop 可視化 ---------- */

const Part06: Page = () => (
  <Divider num="06" title="Agent Loop 可視化" question="把前面講的迴圈、token 與機率，在筆電上實際跑一次" />
);

const Fact = ({ k, v }: { k: string; v: string }) => (
  <div style={{ padding: '14px 0', borderBottom: `2px solid ${c.line}` }}>
    <div style={label(c.muted)}>{k}</div>
    <p style={{ ...p(28, undefined, 600), marginTop: 6 }}>{v}</p>
  </div>
);

const Visualizer: Page = () => (
  <Frame
    part="06 · Agent Loop 可視化"
    title="Agent Loop 可視化：把聊天框背後的迴圈攤開"
    source="Jimmy Yeh 的專案 agent-loop-visualizer（Apache 2.0）；截圖取自專案 README"
    deeper={
      <>
        <b>單元 02</b> 自己寫 harness 時，可以對照專案的 simple_harness.py；畫面上的 vLLM 與 MTP 推測解碼在<b>單元 10</b>。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 48, alignItems: 'flex-start' }}>
      <img
        src={visualizerShot}
        alt="Agent Loop 可視化的畫面：左邊是對話，右邊是迴圈圖，滑鼠停在 <|tool_call> token 上，浮窗顯示它的機率與前 5 名候選"
        style={{
          display: 'block',
          flexShrink: 0,
          width: 880,
          height: 550,
          borderRadius: 'var(--osd-radius)',
          border: `2px solid ${c.line}`,
        }}
      />
      <div style={{ flex: 1 }}>
        <Fact k="模型" v="Gemma 4 E2B 或 Qwen3.5 0.8B，跑在自己的筆電上" />
        <Fact k="HARNESS" v="迴圈是自己寫的，也可以換成 pi 這個 coding agent" />
        <Fact k="看得到" v="每個 token 的機率、tool call、工具結果、停止原因" />
        <Fact k="怎麼做到" v="自己寫解碼迴圈：generate() 不會邊生成邊交出機率分布" />
      </div>
    </div>
  </Frame>
);

// 一輪的流程，每按一次 → 走一拍：先是啟動時的載入，再是實驗 ① 的一輪（第 1 步呼叫工具，第 2 步直接回答）。
// 每一拍亮一格（box）、走進它的箭頭（via）和讀它的檔案（files）；gray 是這一輪沒用到的檔案。
// 第 k 拍的字幕是頁面上的 <TurnSay id="b{k}">，包在第 k 個 <Step> 裡，CSS 靠 open-slide 標在 step 上的 data-osd-step 知道走到哪一拍
const turnBeats: { box?: string; via?: string; files?: string[]; gray?: string[] }[] = [
  { files: ['hf', 'f-config'] },
  { files: ['hf', 'f-config', 'f-tmpl', 'f-tok', 'f-proc', 'f-model', 'f-unused'] },
  { via: 'down-p', files: ['f-tmpl', 'f-tok', 'f-proc'] },
  { via: 'down-m', files: ['f-config', 'f-model'] },
  { gray: ['f-proc'] },
  { gray: ['f-unused'] },
  { box: 'ctx' },
  { box: 'tmpl', via: 'a-ctx', files: ['f-tmpl'] },
  { box: 'tok', via: 'a-tmpl', files: ['f-tok'] },
  { box: 'model', via: 'a-tok', files: ['f-config', 'f-model'] },
  { box: 'parse', via: 'a-model' },
  { box: 'valid', via: 'a-parse' },
  { box: 'exec', via: 'a-valid' },
  { box: 'ctx', via: 'a-exec' },
  { box: 'tmpl', via: 'a-ctx', files: ['f-tmpl'] },
  { box: 'tok', via: 'a-tmpl', files: ['f-tok'] },
  { box: 'model', via: 'a-tok', files: ['f-config', 'f-model'] },
  { box: 'parse', via: 'a-model' },
  { box: 'stop', via: 'a-stop' },
];
// 第 1 步解析完記下 assistant 訊息、執行完接上 tool 訊息；模型在這兩拍寫出輸出
const TURN_PARSE1 = 10;
const TURN_TOOL = 13;
const TURN_MODEL1 = 9;
const TURN_MODEL2 = 16;

const turnCss = (() => {
  // 縮圖、總覽和 inspector 裡不走拍，停在完整的靜態圖
  const live = '.u01-turn:not([data-osd-freeze-motion] *, [data-inspector-editing] *)';
  const seen = (k: number) => `:has([data-osd-step="revealed"] > .u01-turn-b${k})`;
  const reached = (k: number) => `${live}${seen(k)}`;
  const current = (k: number) => (k + 1 < turnBeats.length ? `${reached(k)}:not(${seen(k + 1)})` : reached(k));
  const running = `${live}:has([data-osd-step="revealed"])`;

  // 格子和檔案的底色寫在 inline style 裡，亮起來時要用 !important 蓋過
  const strong = (s: string) => s.replace(/;/g, ' !important;');
  const lightOn = strong('border-color: #b73d23; background-color: #f4e2d9; box-shadow: 0 0 0 6px rgba(183, 61, 35, 0.16);');
  const grayOn = strong(`border-color: ${c.muted}; box-shadow: 0 0 0 6px rgba(99, 107, 118, 0.18);`);
  const darkOn = strong(`border-color: ${c.nightAccent}; box-shadow: 0 0 0 6px rgba(183, 61, 35, 0.3);`);
  const stopOn = strong(`border-color: ${c.teal}; background-color: #dcebe6; box-shadow: 0 0 0 6px rgba(40, 111, 96, 0.16);`);
  const styleOf = (id: string) =>
    id.startsWith('a-') || id.startsWith('down-') ? 'opacity: 1;' : id === 'model' ? darkOn : id === 'stop' ? stopOn : lightOn;

  const lit: Record<string, string[]> = {};
  const grayed: Record<string, string[]> = {};
  turnBeats.forEach((b, k) => {
    for (const id of [b.box, b.via, ...(b.files ?? [])]) if (id) (lit[id] ??= []).push(current(k));
    for (const id of b.gray ?? []) (grayed[id] ??= []).push(current(k));
  });
  const rule = (beats: string[], id: string, style: string) => `${beats.map((s) => `${s} .u01-turn-${id}`).join(', ')} { ${style} }`;

  const rules = [
    '.u01-turn-hot, .u01-turn-out2 { opacity: 0; }',
    ...Object.entries(lit).map(([id, beats]) => rule(beats, id, styleOf(id))),
    ...Object.entries(grayed).map(([id, beats]) => rule(beats, id, grayOn)),
    `${running} .u01-turn-summary { visibility: hidden; }`,
    `.u01-turn:is([data-osd-freeze-motion] *, [data-inspector-editing] *) .u01-turn-say { visibility: hidden; }`,
    ...turnBeats.slice(1).map((_, k) => `${reached(k + 1)} .u01-turn-b${k} { visibility: hidden; }`),
    `${running}:not(${seen(TURN_PARSE1)}) .u01-turn-asst, ${running}:not(${seen(TURN_TOOL)}) .u01-turn-tool { opacity: 0; }`,
    `${running}:not(${seen(TURN_MODEL1)}) .u01-turn-out1, ${reached(TURN_MODEL2)} .u01-turn-out1 { opacity: 0; }`,
    `${reached(TURN_MODEL2)} .u01-turn-out2 { opacity: 1; }`,
  ];
  // 只要求減少動態效果時，拍子照走，只是沒有淡入、打字和虛線流動
  const motion = [
    '.u01-turn-lit { transition: border-color 0.25s, background-color 0.25s, box-shadow 0.25s; }',
    '.u01-turn-hot, .u01-turn-asst, .u01-turn-tool { transition: opacity 0.25s; }',
    '@keyframes u01-turn-type { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }',
    `${reached(TURN_MODEL1)} .u01-turn-out1 { animation: u01-turn-type 1.6s steps(8, end) both; }`,
    `${reached(TURN_MODEL2)} .u01-turn-out2 { animation: u01-turn-type 1.2s steps(6, end) both; }`,
    '@keyframes u01-turn-march { to { stroke-dashoffset: -36; } }',
    `${running} .u01-turn-frame { animation: u01-turn-march 1.2s linear infinite; }`,
  ];
  return `${rules.join('\n')}\n@media (prefers-reduced-motion: no-preference) {\n${motion.join('\n')}\n}`;
})();

const TurnBox = ({
  id,
  left,
  top,
  width,
  height = 152,
  title,
  tag,
  dark = false,
  children,
}: {
  id: string;
  left: number;
  top: number;
  width: number;
  height?: number;
  title: string;
  tag?: string;
  dark?: boolean;
  children: ReactNode;
}) => (
  <div
    className={`u01-turn-lit u01-turn-${id}`}
    style={{
      ...card,
      position: 'absolute',
      left,
      top,
      width,
      height,
      padding: '14px 20px',
      ...(dark ? { background: c.night, borderColor: c.night, color: c.nightText } : {}),
    }}
  >
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
      <span style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.3 }}>{title}</span>
      {tag && <span style={{ fontFamily: mono, fontSize: 22, color: dark ? c.nightMuted : c.muted }}>{tag}</span>}
    </div>
    {children}
  </div>
);

const TurnLine = ({ children, code = false, dark = false }: { children: ReactNode; code?: boolean; dark?: boolean }) => (
  <p
    style={{
      ...p(22, dark ? c.nightMuted : c.ink2),
      lineHeight: 1.4,
      marginTop: 6,
      whiteSpace: 'nowrap',
      ...(code ? { fontFamily: mono, color: dark ? c.nightAccent : 'var(--osd-accent)' } : {}),
    }}
  >
    {children}
  </p>
);

const TurnMsg = ({
  id,
  role,
  color,
  text,
  dashed = false,
}: {
  id?: string;
  role: string;
  color: string;
  text: string;
  dashed?: boolean;
}) => (
  <div
    className={id && `u01-turn-${id}`}
    style={{
      display: 'flex',
      alignItems: 'baseline',
      gap: 12,
      padding: '7px 12px',
      borderRadius: 10,
      background: dashed ? 'transparent' : 'var(--osd-bg)',
      border: `2px ${dashed ? 'dashed' : 'solid'} ${dashed ? c.ring : 'var(--osd-bg)'}`,
    }}
  >
    <span style={{ width: 112, flexShrink: 0, fontSize: 22, fontWeight: 800, color, lineHeight: 1.3 }}>{role}</span>
    <span style={{ fontSize: 22, color: c.ink2, lineHeight: 1.3, whiteSpace: 'nowrap' }}>{text}</span>
  </div>
);

// 模型資料夾裡的一個檔案。idle 是這一輪沒用到的：processor_config.json 只管附件，README.md 和 .gitattributes 不讀（再淡一點）
const TurnFile = ({
  id,
  left,
  top,
  name,
  idle,
}: {
  id: string;
  left: number;
  top: number;
  name: string;
  idle?: 'unused' | 'unread';
}) => (
  <span
    className={`u01-turn-lit u01-turn-${id}`}
    style={{
      ...card,
      position: 'absolute',
      left,
      top,
      padding: '4px 10px',
      borderRadius: 10,
      fontFamily: mono,
      fontSize: 22,
      lineHeight: 1.3,
      whiteSpace: 'nowrap',
      ...(idle ? { borderStyle: 'dashed', color: idle === 'unread' ? c.muted : c.ink2 } : {}),
    }}
  >
    {name}
  </span>
);

const TurnNote = ({ left, top, text, code = true }: { left: number; top: number; text: string; code?: boolean }) => (
  <span
    style={{
      position: 'absolute',
      left,
      top,
      fontFamily: code ? mono : 'var(--osd-font-body)',
      fontSize: 22,
      lineHeight: 1.3,
      color: c.muted,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </span>
);

// 一段箭頭：灰色的底線上疊一條平常看不見的 accent 色線，走到這一拍時才亮
const TurnArrow = ({ id, d, dashed = false }: { id: string; d: string; dashed?: boolean }) => (
  <g fill="none" strokeDasharray={dashed ? '8 7' : undefined}>
    <path d={d} stroke={c.muted} strokeWidth={3} markerEnd="url(#u01-turn-head)" />
    <path className={`u01-turn-hot u01-turn-${id}`} d={d} stroke="#b73d23" strokeWidth={4} markerEnd="url(#u01-turn-head-hot)" />
  </g>
);

const TurnSay = ({ id, k, children }: { id: string; k: string; children: ReactNode }) => (
  <div
    className={`u01-turn-say u01-turn-${id}`}
    style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px' }}
  >
    <span style={{ ...label(c.teal), flexShrink: 0 }}>{k}</span>
    <span style={{ ...p(28), whiteSpace: 'nowrap' }}>{children}</span>
  </div>
);

const Turn: Page = () => (
  <Frame
    part="06 · Agent Loop 可視化"
    title="從載入模型到停止：一輪 agent loop 的全貌"
    source="依專案的 simple_backend.py（載入）與 simple_harness.py（迴圈）整理，AI 協助；例子是實驗 ① 的「台北現在幾點？」"
  >
    <style>{turnCss}</style>
    <div className="u01-turn" style={{ position: 'relative', width: 1640, height: 672 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1640, height: 150, background: c.sunk, borderRadius: 'var(--osd-radius)' }} />
      <svg width={1640} height={672} viewBox="0 0 1640 672" style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
        <defs>
          <marker id="u01-turn-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={c.muted} />
          </marker>
          <marker id="u01-turn-head-hot" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#b73d23" />
          </marker>
        </defs>
        <rect
          className="u01-turn-frame"
          x={1}
          y={200}
          width={1638}
          height={396}
          rx={26}
          fill="none"
          stroke="#b73d23"
          strokeWidth={2}
          strokeDasharray="12 6"
        />
        <TurnArrow id="down-p" d="M 593 98 V 228" dashed />
        <TurnArrow id="down-p" d="M 899 146 V 228" dashed />
        <TurnArrow id="down-m" d="M 1343 146 V 228" dashed />
        <TurnArrow id="a-ctx" d="M 414 312 H 448" />
        <TurnArrow id="a-tmpl" d="M 730 312 H 764" />
        <TurnArrow id="a-tok" d="M 1026 312 H 1060" />
        <TurnArrow id="a-model" d="M 1205 390 V 416" />
        <TurnArrow id="a-parse" d="M 1068 500 H 1034" />
        <TurnArrow id="a-valid" d="M 772 500 H 738" />
        <TurnArrow id="a-exec" d="M 456 500 H 422" />
        <TurnArrow id="a-stop" d="M 1342 500 H 1376" />
      </svg>

      <div style={{ position: 'absolute', left: 24, top: 8, display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={label(c.muted)}>啟動時只做一次</span>
        <span
          className="u01-turn-lit u01-turn-hf"
          style={{ ...card, display: 'flex', alignItems: 'baseline', gap: 12, padding: '2px 12px', borderRadius: 10 }}
        >
          <span style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.4 }}>Hugging Face Hub</span>
          <span style={{ fontFamily: mono, fontSize: 22, lineHeight: 1.4, color: c.ink2 }}>google/gemma-4-E2B-it</span>
        </span>
        <span style={{ fontFamily: mono, fontSize: 22, lineHeight: 1.4, color: c.muted }}>
          → snapshot_download → models/（9 個檔案，固定 commit）
        </span>
      </div>
      <TurnFile id="f-unused" left={40} top={54} name="README.md" idle="unread" />
      <TurnFile id="f-unused" left={193} top={54} name=".gitattributes" idle="unread" />
      <TurnFile id="f-proc" left={40} top={102} name="processor_config.json" idle="unused" />
      <TurnFile id="f-tmpl" left={456} top={54} name="chat_template.jinja" />
      <TurnFile id="f-tok" left={795} top={54} name="tokenizer.json" />
      <TurnFile id="f-tok" left={749} top={102} name="tokenizer_config.json" />
      <TurnFile id="f-config" left={1097} top={54} name="config.json" />
      <TurnFile id="f-model" left={1276} top={54} name="generation_config.json" />
      <TurnFile id="f-model" left={1219} top={102} name="model.safetensors" />
      <TurnNote left={1479} top={108} text="10.2 GB" />
      <TurnNote left={40} top={154} text="這一輪沒用到" code={false} />
      <TurnNote left={660} top={154} text="AutoProcessor" />
      <TurnNote left={990} top={154} text="AutoModelForMultimodalLM" />

      <div
        style={{
          ...label('var(--osd-accent)'),
          position: 'absolute',
          left: 40,
          top: 186,
          padding: '0 12px',
          background: 'var(--osd-bg)',
        }}
      >
        HARNESS：每一步都跑這一圈
      </div>

      <div
        className="u01-turn-lit u01-turn-ctx"
        style={{ ...card, position: 'absolute', left: 24, top: 236, width: 388, height: 340, padding: '14px 18px' }}
      >
        <div style={label(c.muted)}>CONTEXT（messages）</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
          <TurnMsg role="system" color={c.blue} text="可以呼叫工具的助理" />
          <TurnMsg role="tools" color={c.muted} text="工具 schema ×4" dashed />
          <TurnMsg role="user" color="var(--osd-text)" text="台北現在幾點？" />
          <TurnMsg id="asst" role="assistant" color="var(--osd-accent)" text="tool call" />
          <TurnMsg id="tool" role="tool" color={c.teal} text="現在的時間" />
        </div>
      </div>

      <TurnBox id="tmpl" left={458} top={236} width={270} title="Chat template">
        <TurnLine>messages → 一個字串</TurnLine>
        <TurnLine code>{'<|turn>user …'}</TurnLine>
      </TurnBox>
      <TurnBox id="tok" left={774} top={236} width={250} title="Tokenizer">
        <TurnLine>字串 → token id</TurnLine>
        <TurnLine>模型只讀得到數字</TurnLine>
      </TurnBox>
      <TurnBox id="model" left={1070} top={236} width={546} title="模型" tag="Gemma 4 E2B" dark>
        <TurnLine dark>prefill 讀完整段，decode 一次一個 token</TurnLine>
        <div style={{ display: 'grid', marginTop: 10, padding: '4px 14px', borderRadius: 10, background: '#0f161d' }}>
          <span
            className="u01-turn-out1"
            style={{ gridArea: '1 / 1', fontFamily: mono, fontSize: 22, lineHeight: 1.4, color: c.nightAccent, whiteSpace: 'nowrap' }}
          >
            {'<|tool_call>call:get_current_time{…}'}
          </span>
          <span
            className="u01-turn-out2"
            style={{ gridArea: '1 / 1', fontFamily: mono, fontSize: 22, lineHeight: 1.4, color: c.nightText, whiteSpace: 'nowrap' }}
          >
            {'台北現在是 …<turn|>'}
          </span>
        </div>
      </TurnBox>

      <TurnBox id="exec" left={458} top={424} width={270} title="執行工具">
        <TurnLine code>get_current_time</TurnLine>
        <span
          style={{
            display: 'inline-block',
            marginTop: 8,
            padding: '2px 14px',
            border: `2px dashed ${c.ring}`,
            borderRadius: 999,
            fontSize: 22,
            lineHeight: 1.4,
            color: c.ink2,
          }}
        >
          可選：先問你
        </span>
      </TurnBox>
      <TurnBox id="valid" left={774} top={424} width={250} title="驗證">
        <TurnLine>工具存在嗎？</TurnLine>
        <TurnLine>參數合 schema 嗎？</TurnLine>
      </TurnBox>
      <TurnBox id="parse" left={1070} top={424} width={270} title="解析">
        <TurnLine>{'找 <|tool_call>'}</TurnLine>
        <TurnLine>拆出名稱和參數</TurnLine>
      </TurnBox>
      <TurnBox id="stop" left={1386} top={424} width={230} title="停止">
        <TurnLine>沒有 tool call</TurnLine>
        <TurnLine>→ 回覆使用者</TurnLine>
      </TurnBox>

      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 616,
          width: 1640,
          height: 56,
          background: c.sunk,
          borderRadius: 'var(--osd-radius)',
        }}
      >
        <div
          className="u01-turn-summary"
          style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px' }}
        >
          <span style={{ ...label(c.ink2), flexShrink: 0 }}>按 → 一拍一拍走</span>
          <span style={{ ...p(28), whiteSpace: 'nowrap' }}>
            載入只做一次；之後每一步，harness 都把這一圈從頭跑一次，直到沒有 tool call
          </span>
        </div>
        <Steps>
          <Step>
            <TurnSay id="b0" k="啟動時">先只下載 config.json：從 model_type 認出是 Gemma 4，選好它的解析規則和停止 token</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b1" k="啟動時">再下載其餘 8 個檔案，固定在同一個 commit，存進 models/</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b2" k="啟動時">AutoProcessor 載入 chat template 和 tokenizer；tokenizer_config.json 標出控制 token 的角色</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b3" k="啟動時">AutoModelForMultimodalLM 載入架構和 10.2 GB 權重；generation_config.json 給停止 token 和抽樣預設值</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b4" k="啟動時">processor_config.json 也有讀：決定能附加圖片、聲音、影片；這一輪只有文字，用不到</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b5" k="啟動時">README.md 是模型卡、.gitattributes 是 Hub 上 git 的設定：都下載了，但 app 不讀</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b6" k="第 1 步">harness 排好 messages：system prompt、user prompt；工具 schema 另外帶著</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b7" k="第 1 步">chat template 把 messages 和工具 schema 寫成一個字串，標好每段是誰說的</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b8" k="第 1 步">tokenizer 把字串切成 token id：模型讀到的只有這串數字</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b9" k="第 1 步">{'模型 prefill 讀完整段，decode 一次一個 token，寫出 <|tool_call>…，碰到停止 token 就停'}</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b10" k="第 1 步">harness 解析輸出：有一個 tool call，先記成一則 assistant 訊息</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b11" k="第 1 步">驗證：有這個工具嗎？參數合 schema 嗎？不合就把錯誤當觀察送回去</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b12" k="第 1 步">執行 get_current_time；打開「執行工具前先問我」時，會先停在這裡等你</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b13" k="第 1 步">工具結果變成一則 tool 訊息接回 context；第 1 步結束，同一圈再跑一次</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b14" k="第 2 步">重新寫成字串：前面不變，後面多了 tool call 和工具結果</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b15" k="第 2 步">重新切成 token，整段交給模型</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b16" k="第 2 步">{'模型讀到工具結果，這次直接寫出回答，寫到 <turn|> 停止'}</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b17" k="第 2 步">解析輸出：沒有 tool call</TurnSay>
          </Step>
          <Step>
            <TurnSay id="b18" k="第 2 步">沒有 tool call 就停下來，把回答交給使用者；步數或 token 用完也會停</TurnSay>
          </Step>
        </Steps>
      </div>
    </div>
  </Frame>
);

const ScreenRow = ({ part, shows, page }: { part: string; shows: string; page: string }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '180px 1fr 400px',
      gap: 24,
      alignItems: 'baseline',
      padding: '14px 0',
      borderBottom: `2px solid ${c.line}`,
    }}
  >
    <span style={{ fontSize: 30, fontWeight: 800 }}>{part}</span>
    <span style={p(28, c.ink2)}>{shows}</span>
    <span style={{ fontSize: 26, fontWeight: 700, color: 'var(--osd-accent)' }}>{page}</span>
  </div>
);

const ScreenMap: Page = () => (
  <Frame
    part="06 · Agent Loop 可視化"
    title="畫面上的每一格，都是今天講過的一頁"
    source="畫面說明取自專案 README「畫面上看得到什麼」；對應的頁碼為 AI 協助整理"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '180px 1fr 400px',
        gap: 24,
        paddingBottom: 12,
        borderBottom: '3px solid var(--osd-text)',
      }}
    >
      <span style={label(c.muted)}>畫面</span>
      <span style={label(c.muted)}>看得到什麼</span>
      <span style={label('var(--osd-accent)')}>對應投影片</span>
    </div>
    <ScreenRow part="迴圈圖" shows="現在走到脈絡、模型、harness、環境、停止的哪一格" page="第 14 頁：模型在迴圈裡" />
    <ScreenRow part="脈絡" shows="模型讀到的完整字串：system prompt、工具 schema、對話、工具結果" page="第 13、30 頁：context" />
    <ScreenRow part="模型" shows="每個 token 的機率、排名、前 5 名候選，top-k／top-p 剃掉了哪些" page="第 25 頁：機率與取樣" />
    <ScreenRow part="Harness" shows="解析 tool call、驗證 schema、標出重複的呼叫、等你允許或拒絕" page="第 13、21 頁：harness" />
    <ScreenRow part="環境" shows="工具實際回傳的結果與耗時" page="第 11 頁：觀察" />
    <ScreenRow part="停止" shows="停止原因與停止 token；步數上限、token 上限、使用者中斷" page="第 14 頁：停止條件" />
    <ScreenRow part="模型分頁" shows="每一步的 prefill 時間與 tok/s、參數量、所有特殊 token" page="第 27–28 頁：prefill 與 decode" />
  </Frame>
);

const ExpCard = ({
  n,
  title,
  page,
  ask,
  watch,
}: {
  n: string;
  title: string;
  page: string;
  ask: string;
  watch: string;
}) => (
  <div style={{ ...card, padding: '24px 32px' }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
      <span style={{ fontFamily: mono, fontSize: 32, fontWeight: 700, color: 'var(--osd-accent)' }}>{n}</span>
      <span style={{ fontSize: 32, fontWeight: 800 }}>{title}</span>
      <span style={{ ...label(c.blue), marginLeft: 'auto' }}>{page}</span>
    </div>
    <p style={{ ...p(26, c.ink2), marginTop: 12 }}>
      <b style={{ color: c.teal }}>做　</b>
      {ask}
    </p>
    <p style={{ ...p(26, c.ink2), marginTop: 6 }}>
      <b style={{ color: c.teal }}>看　</b>
      {watch}
    </p>
  </div>
);

const Experiments: Page = () => (
  <Frame
    part="06 · Agent Loop 可視化 · 現場 demo"
    title="四個實驗，各自對應前面的一頁"
    source="實驗取自專案 README「可以試試看的實驗」（共 12 個）；對應的頁碼為 AI 協助整理"
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
      <ExpCard
        n="①"
        title="只是聊天機器人？"
        page="第 13–14 頁"
        ask="關掉「使用工具」問「台北現在幾點？」，再打開工具問一次"
        watch="模型寫出 <|tool_call>，harness 執行，結果接回脈絡"
      />
      <ExpCard
        n="②"
        title="同一題，答案不同"
        page="第 25–26 頁"
        ask="同一個問題，temperature 設 0 和 1.5 各跑一次"
        watch="token 的顏色，以及浮窗裡還剩幾個候選"
      />
      <ExpCard
        n="③"
        title="人的位置"
        page="第 8、21 頁"
        ask="打開「執行工具前先問我」，然後按「拒絕」"
        watch="擋下來的是 harness；模型只在下一步看到一則錯誤觀察"
      />
      <ExpCard
        n="④"
        title="迴圈會打轉"
        page="第 15 頁"
        ask="問「ReAct 這篇論文是誰提出的？用 Wikipedia 查。」"
        watch="E2B 常重複同一個搜尋，harness 標出一模一樣的呼叫"
      />
    </div>
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 24,
        marginTop: 24,
        padding: '18px 32px',
        background: c.sunk,
        borderRadius: 'var(--osd-radius)',
      }}
    >
      <span style={{ ...label(c.ink2), flexShrink: 0 }}>時間夠再試</span>
      <span style={p(26, c.ink2)}>換模型、harness 不變（Gemma 對 Qwen）· 圖片也是 token（收據範例）· MTP 推測解碼</span>
    </div>
  </Frame>
);

const RunCard = ({ k, children }: { k: string; children: ReactNode }) => (
  <div style={{ ...card, flex: 1, padding: '28px 32px' }}>
    <div style={label(c.teal)}>{k}</div>
    <div style={{ ...p(26, c.ink2), marginTop: 10 }}>{children}</div>
  </div>
);

const RunIt: Page = () => (
  <Frame
    part="06 · Agent Loop 可視化"
    title="會後自己跑：一台筆電就夠"
    source="取自專案 README「快速開始」「可以試試看的實驗」與「畫面上看得到什麼」"
  >
    <CodeBlock
      caption="需要 uv 0.13.4 以上；第一次啟動會自動下載模型（Qwen3.5 0.8B 約 1.8 GB）"
      code={`git clone https://github.com/Agentic-System-Lab/agent-loop-visualizer
cd agent-loop-visualizer
uv sync
MODEL_ID=Qwen/Qwen3.5-0.8B uv run streamlit run streamlit_app.py`}
    />
    <div style={{ display: 'flex', gap: 28, marginTop: 32 }}>
      <RunCard k="機器">
        macOS（Apple Silicon）、有 CUDA 的 Linux，或只用 CPU（很慢）。Qwen3.5 0.8B 用 8 GB 記憶體就跑得動；Gemma 4 E2B
        用 MPS 或 CUDA 建議 16 GB 以上，只用 CPU 會以 float32 載入，要 24 GB 以上。
      </RunCard>
      <RunCard k="實驗">
        README 有 12 個實驗，每個都寫了要按什麼、看什麼；今天只跑了 4 個，還有 MTP、圖片 token、在 Docker 沙箱裡寫程式。
      </RunCard>
      <RunCard k="程式">
        「運作說明」頁把一輪對話的 18 個階段對到程式碼的檔名與行號，點一下就在 GitHub 打開那幾行。
      </RunCard>
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 24, marginTop: 28 }}>
      <span style={{ ...label(c.ink2), flexShrink: 0 }}>運作說明</span>
      <a
        href="https://agentic-system-lab.github.io/agent-loop-visualizer/zh/"
        target="_blank"
        rel="noopener"
        style={{ fontFamily: mono, fontSize: 24, color: 'var(--osd-accent)', textDecoration: 'none' }}
      >
        agentic-system-lab.github.io/agent-loop-visualizer/zh
      </a>
    </div>
  </Frame>
);

/* ---------- 07 · 難題與討論 ---------- */

const Part07: Page = () => (
  <Divider num="07" title="難題、教訓與討論" question="做 demo 很容易，做到可靠很難" />
);

const ChallengeRow = ({ k, v }: { k: string; v: string }) => (
  <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', padding: '26px 0', borderBottom: `2px solid ${c.line}` }}>
    <span style={{ flexShrink: 0, width: 170, fontSize: 36, fontWeight: 800 }}>{k}</span>
    <span style={p(32, c.ink2)}>{v}</span>
  </div>
);

const Challenges: Page = () => (
  <Frame
    part="07 · 難題與討論"
    title="打造 agent 的五個難題"
    source="來源：Stanford CS329Z L1（Key Challenges）；彈出視窗攻擊：Zhang, Yu & Yang, 2024"
    deeper={
      <>
        五個難題各有單元：長程任務 <b>04</b>、<b>05</b>，評估 <b>06</b>，訓練 <b>07</b>，可靠性與安全 <b>08</b>
        （彈出視窗這類攻擊也在這裡）。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 56 }}>
      <div style={{ flex: 1 }}>
        <ChallengeRow k="可靠性" v="錯誤在多步驟中一路累積" />
        <ChallengeRow k="訓練" v="獎勵稀疏、時間跨度長、rollout 很貴" />
        <ChallengeRow k="長程任務" v="context 不斷變長，也會漂移" />
        <ChallengeRow k="安全" v="完成任務 ≠ 行為安全" />
        <ChallengeRow k="評估" v="要評什麼？怎麼評？" />
      </div>
      <div style={{ ...card, width: 520, flexShrink: 0, padding: 44, background: c.night, borderColor: c.night, color: c.nightText }}>
        <div style={label(c.nightAccent)}>例：彈出視窗攻擊</div>
        <div style={{ fontSize: 128, fontWeight: 800, color: c.nightAccent, lineHeight: 1.1, marginTop: 16 }}>87%</div>
        <p style={{ ...p(30, c.nightText), marginTop: 16 }}>
          對操作電腦的 agent 放彈出視窗，攻擊成功率 87%：agent 被引開，完成不了原本的任務。
        </p>
      </div>
    </div>
  </Frame>
);

const LessonCard = ({ n, text, gloss }: { n: string; text: string; gloss: string }) => (
  <div style={{ ...card, flex: 1, padding: '36px 44px' }}>
    <div style={{ fontFamily: mono, fontSize: 56, fontWeight: 700, color: 'var(--osd-accent)', lineHeight: 1 }}>{n}</div>
    <div style={{ fontSize: 44, fontWeight: 800, marginTop: 20 }}>{text}</div>
    <p style={{ ...p(28, c.ink2), marginTop: 12 }}>{gloss}</p>
  </div>
);

const Lessons: Page = () => (
  <Frame
    part="07 · 難題與討論"
    title="未來的模型還是會幻覺，題目越難越嚴重"
    source="來源：Stanford CS224V L1（三個教訓；說明為 AI 協助補充）；CS329Z L1 引用 Shen & Tamkin, 2026"
    deeper={
      <>
        「系統性地評估」是<b>單元 06</b> 的主題：benchmark 設計、LLM-as-Judge、失敗分析，CMU 作業 2 動手做一次。
      </>
    }
  >
    <div style={{ display: 'flex', gap: 32 }}>
      <LessonCard n="1" text="不要相信 demo" gloss="demo 通常是挑過的那一次" />
      <LessonCard n="2" text="理解底層技術" gloss="知道它為什麼會錯、錯在哪" />
      <LessonCard n="3" text="系統性地評估" gloss="固定題目、跑多次、看分布" />
    </div>
    <div style={{ marginTop: 48, padding: '36px 44px', background: c.accentSoft, borderLeft: '8px solid var(--osd-accent)' }}>
      <div style={label('var(--osd-accent)')}>給正在學的我們</div>
      <p style={{ ...p(30), marginTop: 12 }}>
        一項 52 名工程師學新 Python 函式庫的隨機對照實驗：用 AI 協助的人，事後測驗平均低 17%，debug 的差距最大。
      </p>
      <p style={{ ...p(36, undefined, 800), marginTop: 16 }}>所以我們的原則是：AI 幫你讀懂，但不代替你讀懂。</p>
    </div>
  </Frame>
);

const Takeaway = ({ n, text }: { n: string; text: string }) => (
  <div style={{ display: 'flex', gap: 28, alignItems: 'baseline', padding: '18px 0', borderBottom: `2px solid ${c.line}` }}>
    <span style={{ flexShrink: 0, width: 56, fontFamily: mono, fontSize: 36, fontWeight: 700, color: 'var(--osd-accent)' }}>{n}</span>
    <span style={{ fontSize: 32, lineHeight: 1.5, fontWeight: 600 }}>{text}</span>
  </div>
);

const Takeaways: Page = () => (
  <Frame part="07 · 難題與討論" title="帶走五件事" source="AI 協助整理">
    <Takeaway n="1" text="Agent＝模型在迴圈裡：觀察、推理、行動、接收回饋，直到停止條件成立。" />
    <Takeaway n="2" text="Tool call 也只是 token；真正去執行、去驗證的是 harness。" />
    <Takeaway n="3" text="先問「誰決定下一步」：步驟固定就用 workflow，要邊看邊調整才用 agent。" />
    <Takeaway n="4" text="LLM 是機率模型，context 有成本：取樣帶來隨機性，token 決定延遲與花費。" />
    <Takeaway n="5" text="Agent 是整個系統：模型、推論、harness、沙盒、訓練、監控，而最後 10% 最難。" />
  </Frame>
);

const Question = ({ n, text }: { n: string; text: string }) => (
  <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', padding: '16px 0', borderBottom: `2px solid ${c.line}` }}>
    <span style={{ flexShrink: 0, fontFamily: mono, fontSize: 30, fontWeight: 700, color: 'var(--osd-accent)' }}>Q{n}</span>
    <span style={p(32)}>{text}</span>
  </div>
);

const Level = ({ n, text }: { n: string; text: string }) => (
  <div style={{ ...card, flex: 1, padding: '14px 16px' }}>
    <div style={{ fontFamily: mono, fontSize: 28, fontWeight: 700, color: c.teal }}>L{n}</div>
    <div style={{ ...p(22, c.ink2), marginTop: 2 }}>{text}</div>
  </div>
);

const Discussion: Page = () => (
  <Frame
    part="07 · 難題與討論"
    title="討論題"
    source="Agentic Coding Levels 出自 Harvard CS2680 L1"
    deeper={
      <>
        Q1 接到<b>單元 11</b> AI 原生軟體工程、Q2 接到<b>單元 08</b> 安全與約束、Q3 接到<b>單元 02</b> harness、Q4
        接到<b>單元 05</b> 記憶。
      </>
    }
  >
    <Question n="1" text="你每天用的 coding agent 在下面哪一級？哪一步你還不敢放手？" />
    <Question n="2" text="回到開場的 A–F：你分類的標準是風險、可逆性，還是能不能驗證？" />
    <Question n="3" text="你手上有哪個「agent」，其實寫成固定 workflow 就夠了？" />
    <Question n="4" text="如果 context 無限長又免費，agent 還需要記憶系統嗎？" />
    <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
      <Level n="0" text="不用 AI，全部手寫" />
      <Level n="1" text="AI 自動補全" />
      <Level n="2" text="AI 寫函式，你審" />
      <Level n="3" text="交辦一個任務，審程式碼" />
      <Level n="4" text="AI 全寫，靠測試驗證" />
      <Level n="5" text="多個 agent 平行分工" />
    </div>
  </Frame>
);

const NextItem = ({ title, desc }: { title: string; desc: string }) => (
  <div style={{ padding: '26px 0', borderBottom: `2px solid ${c.line}` }}>
    <div style={{ fontSize: 34, fontWeight: 800 }}>{title}</div>
    <p style={{ ...p(28, c.ink2), marginTop: 6 }}>{desc}</p>
  </div>
);

const Next: Page = () => (
  <Frame part="07 · 難題與討論" title="謝謝！下一站：單元 02 工具使用與 Agent Harness" source="完整連結見最後四頁「參考資料」">
    <div style={{ display: 'flex', gap: 56 }}>
      <div style={{ flex: 1 }}>
        <div style={label(c.teal)}>會後動手（挑一個）</div>
        <NextItem title="跑 Agent Loop 可視化" desc="今天 demo 了 4 個實驗，README 還有 8 個可以自己試" />
        <NextItem title="讀 mini-swe-agent 的主迴圈" desc="對照今天的迴圈圖，換一個模型跑跑看" />
        <NextItem title="How to Build an Agent" desc="只用 read_file、list_files、edit_file 三個工具寫出 coding agent" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={label(c.blue)}>延伸閱讀</div>
        <NextItem title="The Shift from Models to Compound AI Systems" desc="Zaharia et al., BAIR 2024" />
        <NextItem title="LLM Powered Autonomous Agents" desc="Lilian Weng, 2023" />
        <NextItem title="AI Agents That Matter" desc="Kapoor et al., TMLR 2025" />
      </div>
    </div>
  </Frame>
);

/* ---------- 參考資料 ---------- */

const Ref = ({ title, meta, href, shown }: { title: string; meta: string; href?: string; shown: string }) => (
  <div style={{ padding: '14px 0', borderBottom: `2px solid ${c.line}` }}>
    <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.35 }}>{title}</div>
    <div style={{ ...p(22, c.ink2), lineHeight: 1.4, marginTop: 2 }}>{meta}</div>
    {href ? (
      <a
        href={href}
        target="_blank"
        rel="noopener"
        style={{ display: 'block', marginTop: 2, fontFamily: mono, fontSize: 20, color: 'var(--osd-accent)', textDecoration: 'none' }}
      >
        {shown}
      </a>
    ) : (
      <div style={{ marginTop: 2, fontFamily: mono, fontSize: 20, color: c.muted }}>{shown}</div>
    )}
  </div>
);

const refGrid: CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 56 };

const RefSlides: Page = () => (
  <Frame part="參考資料 · 1 / 4" title="課程投影片與講義" source="教材版權屬於各課程作者；本投影片只摘要與轉述，不重製原始教材">
    <div style={refGrid}>
      <Ref title="CMU 11-768 AI Agents · Lecture 1" meta="What Are Agents? · Daniel Fried, Graham Neubig · Fall 2026" href="https://www.cmu-agents.com/slides/lecture-01-agents.pdf" shown="cmu-agents.com/slides/lecture-01-agents.pdf" />
      <Ref title="Stanford CS329Z · Lecture 1" meta="Intro to Agentic Systems · Diyi Yang, Michael Ryan, John Yang · Fall 2026" href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf" shown="web.stanford.edu/class/cs329z/slides/lecture01.pdf" />
      <Ref title="Stanford CS329Z · Lecture 2" meta="LLMs for Builders · Diyi Yang, Michael Ryan, John Yang · Fall 2026" href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf" shown="web.stanford.edu/class/cs329z/slides/lecture02.pdf" />
      <Ref title="Stanford CS224V Agentic AI · Lecture 1" meta="Introduction · Monica Lam · Fall 2026" href="https://web.stanford.edu/class/cs224v/lectures_2026/l-introduction.pdf" shown="web.stanford.edu/class/cs224v/lectures_2026/l-introduction.pdf" />
      <Ref title="Harvard CS2680 · Lecture 1" meta="Course Overview · Juncheng Yang · Fall 2026" href="https://cs2680.com/slides/1_intro.pdf" shown="cs2680.com/slides/1_intro.pdf" />
      <Ref title="Harvard CS2680 · Lecture 9" meta="LLM Serving Basics I: Introduction to LLM · Juncheng Yang · Fall 2026" href="https://cs2680.com/slides/9_llm_serving_basics_1.pdf" shown="cs2680.com/slides/9_llm_serving_basics_1.pdf" />
      <Ref title="Agent Atlas · 單元 01" meta="Agent 基礎與 LLM 系統觀：學習目標、實作建議與導讀" href="https://ai-agent-course-atlas.chihyu-jimmy-yeh.chatgpt.site/" shown="ai-agent-course-atlas.chihyu-jimmy-yeh.chatgpt.site" />
    </div>
  </Frame>
);

const RefPapers: Page = () => (
  <Frame part="參考資料 · 2 / 4" title="投影片中引用的論文" source="依投影片出現順序排列；書目資訊以 arXiv 或期刊頁面為準">
    <div style={refGrid}>
      <Ref title="Large Legal Fictions" meta="Dahl, Magesh, Suzgun & Ho · Journal of Legal Analysis 16(1), 2024 · 第 9 頁" href="https://doi.org/10.1093/jla/laae003" shown="doi.org/10.1093/jla/laae003" />
      <Ref title="Artificial Intelligence: A Modern Approach" meta="Russell & Norvig · 教科書 · 第 11 頁的 agent 定義" href="https://aima.cs.berkeley.edu/" shown="aima.cs.berkeley.edu（教科書官網）" />
      <Ref title="Toolformer" meta="Schick et al. · NeurIPS 2023 · 第 13 頁" href="https://arxiv.org/abs/2302.04761" shown="arxiv.org/abs/2302.04761" />
      <Ref title="ReAct: Synergizing Reasoning and Acting" meta="Yao et al. · ICLR 2023 · 第 14–15 頁" href="https://arxiv.org/abs/2210.03629" shown="arxiv.org/abs/2210.03629" />
      <Ref title="Generative Agents" meta="Park et al. · 2023 · 第 17 頁" href="https://arxiv.org/abs/2304.03442" shown="arxiv.org/abs/2304.03442" />
      <Ref title="Voyager" meta="Wang et al. · 2023 · 第 17 頁" href="https://arxiv.org/abs/2305.16291" shown="arxiv.org/abs/2305.16291" />
      <Ref title="WikiChat" meta="Semnani et al. · EMNLP Findings 2023 · 第 20 頁" href="https://arxiv.org/abs/2305.14292" shown="arxiv.org/abs/2305.14292" />
      <Ref title="Roofline: An Insightful Visual Performance Model" meta="Williams, Waterman & Patterson · CACM 52(4), 2009 · 第 28 頁" href="https://doi.org/10.1145/1498765.1498785" shown="doi.org/10.1145/1498765.1498785" />
      <Ref title="The Llama 3 Herd of Models" meta="Llama Team, Meta · 2024 · 第 28–29 頁" href="https://arxiv.org/abs/2407.21783" shown="arxiv.org/abs/2407.21783" />
      <Ref title="Attacking Vision-Language Computer Agents via Pop-ups" meta="Zhang, Yu & Yang · 2024 · 第 43 頁" href="https://arxiv.org/abs/2411.02391" shown="arxiv.org/abs/2411.02391" />
    </div>
  </Frame>
);

const RefArticles: Page = () => (
  <Frame part="參考資料 · 3 / 4" title="文章、報導與工具" source="依投影片出現順序排列">
    <div style={refGrid}>
      <Ref title="Building a C compiler with a team of parallel Claudes" meta="Nicholas Carlini · Anthropic, 2026 · 第 6 頁" href="https://www.anthropic.com/engineering/building-c-compiler" shown="anthropic.com/engineering/building-c-compiler" />
      <Ref title="News Integrity in AI Assistants" meta="EBU 與 BBC · 新聞稿，2025-10-22 · 第 9 頁" href="https://www.ebu.ch/news/2025/10/ai-s-systemic-distortion-of-news-is-consistent-across-languages-and-territories-international-study-by-public-service-broadcaste" shown="ebu.ch/news/2025/10/ai-s-systemic-distortion-of-news-…" />
      <Ref title="How Accurate Are Google's A.I. Overviews?" meta="The New York Times · 2026-04-07 · 第 9 頁" shown="CS224V L1 轉引，投影片未附連結" />
      <Ref title="AI Hallucination Cases" meta="Damien Charlotin · 資料庫，2026-10-29 更新 · 第 9 頁" href="https://www.damiencharlotin.com/hallucinations/" shown="damiencharlotin.com/hallucinations" />
      <Ref title="AI chatbots top ECRI's list of health technology hazards for 2026" meta="Betsy Lehman Center 轉述 ECRI · 2026-02-12 · 第 9 頁" href="https://betsylehmancenterma.gov/news/normalization-of-ai-chatbots-presents-risks-and-benefits-in-health-care-or-ai-chatbots-top-ecris-list-of-technology-hazards-for-2026" shown="betsylehmancenterma.gov/news/…-hazards-for-2026" />
    </div>
  </Frame>
);

const RefTools: Page = () => (
  <Frame part="參考資料 · 4 / 4" title="文章、報導與工具（續）" source="依投影片出現順序排列">
    <div style={refGrid}>
      <Ref title="mini-swe-agent" meta="SWE-agent team · 第 14 頁與會後動手" href="https://github.com/swe-agent/mini-swe-agent" shown="github.com/swe-agent/mini-swe-agent" />
      <Ref title="LLM Powered Autonomous Agents" meta="Lilian Weng · Lil'Log, 2023 · 第 16 頁與延伸閱讀" href="https://lilianweng.github.io/posts/2023-06-23-agent/" shown="lilianweng.github.io/posts/2023-06-23-agent" />
      <Ref title="The Shift from Models to Compound AI Systems" meta="Zaharia et al. · BAIR Blog, 2024 · 第 19 頁" href="https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/" shown="bair.berkeley.edu/blog/2024/02/18/compound-ai-systems" />
      <Ref title="Effective Context Engineering for AI Agents" meta="Anthropic Engineering · 2025 · 第 30 頁" href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents" shown="anthropic.com/engineering/effective-context-engineering-…" />
      <Ref title="Agent Loop 可視化（agent-loop-visualizer）" meta="Jimmy Yeh · Apache 2.0 · 第 36–41 頁與會後動手" href="https://github.com/Agentic-System-Lab/agent-loop-visualizer" shown="github.com/Agentic-System-Lab/agent-loop-visualizer" />
      <Ref title="How AI assistance impacts the formation of coding skills" meta="Shen & Tamkin · Anthropic, 2026 · 第 44 頁" href="https://www.anthropic.com/research/AI-assistance-coding-skills" shown="anthropic.com/research/AI-assistance-coding-skills" />
      <Ref title="How to Build an Agent" meta="Thorsten Ball · Amp · 會後動手" href="https://ampcode.com/how-to-build-an-agent" shown="ampcode.com/how-to-build-an-agent" />
      <Ref title="AI Agents That Matter" meta="Kapoor et al. · TMLR 2025 · 延伸閱讀" href="https://arxiv.org/abs/2407.01502" shown="arxiv.org/abs/2407.01502" />
    </div>
  </Frame>
);

export const meta: SlideMeta = {
  title: 'Agent 基礎與 LLM 系統觀',
  createdAt: '2026-10-31T03:09:59.245Z',
};

export default [
  Cover,
  Agenda,
  Goals,
  Sources,
  Part01,
  Compiler,
  Poll,
  PollAnswer,
  Reality,
  Part02,
  Definition,
  History,
  ActionsAsTokens,
  Loop,
  ReAct,
  Anatomy,
  Memory,
  Part03,
  WorkflowVsAgent,
  WikiChat,
  Guide,
  Exercise,
  Topics,
  Part04,
  Probability,
  Temperature,
  Lifecycle,
  Roofline,
  Cost,
  ContextEng,
  Part05,
  TwoPaths,
  Capabilities,
  NewComputer,
  Serving,
  Part06,
  Visualizer,
  Turn,
  ScreenMap,
  Experiments,
  RunIt,
  Part07,
  Challenges,
  Lessons,
  Takeaways,
  Next,
  Discussion,
  RefSlides,
  RefPapers,
  RefArticles,
  RefTools,
] satisfies Page[];

export const notes: (string | undefined)[] = [
  `【0:00】開場。今天導讀單元 01「Agent 基礎與 LLM 系統觀」。
先講結論：agent 不是一個更聰明的模型，而是「模型＋迴圈＋周邊系統」。今天就沿著這條線走。`,
  `【0:01】路線圖。90 分鐘是開場加七段：第 03 段有 10 分鐘小練習，第 06 段是 15 分鐘的 Agent Loop 可視化 demo，最後留 12 分鐘討論。
提醒大家可以隨時在聊天室丟問題，我會在每段結尾挑來回答。`,
  `【0:02】學習目標直接取自 Agent Atlas 單元 01。
最下面那句是整個單元的主軸：環境、動作、停止條件，三個缺一不可。今天會反覆回到這句話。`,
  `【0:03】這次讀了四門課的第一堂（CMU、CS329Z、CS224V、CS2680），再加兩堂講 LLM 本身的課。
每門課切入點不同：CMU 從迴圈與 harness，CS329Z 從組成，CS224V 從可靠性，CS2680 從系統。`,
  `【0:04】第一段：為什麼現在大家都在談 agent。`,
  `【0:05】CMU 第一堂開場的例子：16 個平行的 Claude，兩週寫出 10 萬行、能編譯 Linux kernel 的 C 編譯器。
重點不是數字，而是「多個 agent 平行、長時間、自己驗證」這件事已經可行。`,
  `【0:06】現場投票，約 2 分鐘。逐題念 A–F，請大家舉手表態：自主執行／先問我／絕對不行。
挑兩三個意見分歧的題目問理由（常見分歧：B 寄信、E 買票），再翻到下一頁的建議答案。`,
  `【0:08】建議答案，約 1 分鐘。這頁是 AI 協助整理的參考答案（頁尾有標），不是標準答案；講之前先確認自己同意，和大家不同的地方正好拿來討論。
不用逐題念，講最下面那句：與其問「能不能讓 agent 做」，不如問「在什麼授權範圍和風險控制下，可以自主做到哪個階段」。B–E 都是前面的步驟自主、最後一步先問我；E 如果事先設好票價上限、數量和座位條件，就可以授權自主購票。
帶出問題：我們分類時其實在看什麼？風險高低、能不能撤回、結果能不能驗證。第 21 頁的第 3 個判斷問題和討論題 Q2 會再回來。`,
  `【0:09】反過來看 CS224V：高風險場域還沒有真正部署 agent。
這頁只有約 1 分鐘，講 45%、2,241 件和「最後 10%」那句就好。
45% 是 EBU 與 BBC 2025 年 10 月的研究（22 家公共媒體、18 國、14 種語言、3,000 多則回答），Gemini 最差，76%。CS224V 引用的是 BBC 同年 2 月的 51%，兩次範圍不同，不要講成「從 51% 降到 45%」。
後兩個數字來自 Monica Lam 的整理；~10% 是 NYT 對 Google AI Overviews 的報導，不是所有產品的平均。「最後 10% 是 90% 的問題」出自她的經驗法則圖：直接套用 LLM 很快到 70% 正確率，加上專業支援約 85%，要到 95% 得靠研究，時間大多花在這裡。
下方是另補的 2026 年現況：Charlotin 的資料庫截至 10-29 收錄 2,241 件處理 AI 錯誤內容的裁決（美國 1,514 件，律師提交的 884 件）；ECRI 把「誤用 AI 聊天機器人」列為 2026 年醫療科技風險第一名，它依急迫性排序，不是依事故數量。可以接回投票的 F。`,
  `【0:10】第二段：agent 到底是什麼。預計 14 分鐘。`,
  `【0:10】從教科書定義開始：感知環境、對環境行動。這個定義很寬，恆溫器也算。
右邊是 CMU 把它換成 LLM agent 的說法：環境可能是一個 repo，觀察是檔案內容和工具結果，行動是改檔案、下指令，回饋可以是測試有沒有過。`,
  `【0:12】快速帶過歷史，不用記年份。重點是三個時代：
符號與多 agent 時代就有「agent 協商分工」的想法；RL 時代給了 agent–environment 迴圈；LLM 時代讓「用語言推理＋呼叫工具」變得可行。
ReAct 比 ChatGPT 還早一個多月出來，值得一提。`,
  `【0:13】關鍵觀念：對模型來說，tool call 只是另一串 token。
工具定義用 JSON Schema 寫好，chat template 把它變成 prompt 裡的文字；模型輸出一段 tool call；真正執行的是 harness，它把結果當成 observation 接回 context。
這也是為什麼單元 02 叫「工具使用與 Agent Harness」。`,
  `【0:15】把上一頁接成迴圈：模型推理 → tool call → harness 執行 → 觀察結果回到 context → 再推理。
停止條件是迴圈唯一的出口，沒設好就會無限跑或亂停。
右邊程式碼是示意，對照 mini-swe-agent 的 run / step / query / execute_actions。CMU 作業 1 就是寫這個 controller。
預告一句：第 06 段的 demo 會把這張圖在筆電上實際跑一次。`,
  `【0:17】ReAct 的例子，按方向鍵一步步揭露右邊。
左邊只推理：模型憑記憶回答，答錯了。右邊每次搜尋都拿到新觀察，第二步失敗後還能修正查詢。
重點：觀察讓推理有事實可依，這就是「迴圈」的價值。`,
  `【0:19】CS329Z 的組成圖：LLM 核心、規劃與推理、記憶、工具、環境。
右邊灰字對應 ReAct trace 的各部分：Think 是規劃、整段 trace 是記憶、Act 是工具、Obs 來自環境。
CS2680 L1 用 plan、act、observe、adapt、deliver 五個步驟描述 agent 怎麼運作，可以和這五個組成互相對照：一個講零件，一個講流程。`,
  `【0:21】記憶三種：情節（經驗）、語意（知識）、程序（技能）。
不用細講，知道「context window 不是記憶」就好。單元 05 會深入。
每張卡第二行是分辨的小技巧：情節記的是「那次發生了什麼」，語意記的是「我知道什麼是真的」，程序記的是「這件事該怎麼做」。這三句是 AI 協助整理的（頁尾有標）。
以下是 AI 協助整理的備用內容，被問到再講。研究助理的例子、把 reflection 算成語意記憶，都是 AI 的解讀，課程原文沒有。
用第 22 頁的研究助理對照：情節是「10/28 查 RAG 評估時，arXiv 的 PDF 打不開，改抓 HTML 版就成功了」；語意是「使用者在做 RAG 評估，偏好有實驗數據的論文」；程序是「查論文的流程：arxiv_search → 只留近兩年 → 讀摘要篩選 → 抓 HTML 版 → 用固定模板 write_note」。
論文例子：Generative Agents 的 memory stream 依 recency、importance、relevance 三個分數挑記憶，就是投影片上的「啟發式分數」；它的 reflection 會從一串觀察歸納出比較高層的結論，可以看成語意記憶。Voyager 把技能寫成可執行的程式碼，self-verification 確認任務完成後才放進技能庫，並用技能描述的 embedding 當索引來檢索。
常見問題「skill 算不算程序記憶？」：照 CS329Z 依內容的分法大致算，但不能直接畫等號。第一是誰寫的：Voyager 的技能是 agent 自己從經驗寫出來的，多數 Agent Skills 是人事先寫好裝進去的，CMU L1 第 22 頁也把 Agent memory 和 Skills 分開列；agent 會把做成功的流程自己存成 skill、下次再用，才是完整意義的程序記憶，Agent Workflow Memory 就是這個思路。第二是內容：skill 常混著領域知識（CMU L1 第 24 頁：Learn skills corresponding to domain knowledge），那部分比較像語意記憶。讀取方式也不同：Voyager 用 embedding 檢索；Agent Skills 一開始只把每個 skill 的名稱和描述放進 system prompt，判斷和任務相關時才讀完整的 SKILL.md（progressive disclosure）。一句話：skill 是裝程序記憶最常見的容器，但不等於程序記憶。
參考：Agent Skills 官方文件 https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview ；Anthropic, Equipping agents for the real world with Agent Skills https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills ；Agent Workflow Memory（Wang et al., 2024）https://arxiv.org/abs/2409.07429`,
  `【0:24】第三段：固定流程，還是自主迴圈。預計 17 分鐘，含 10 分鐘練習。`,
  `【0:24】CS329Z 的分法很乾淨：兩者都是複合 AI 系統，差別在誰決定步驟。
Workflow 例子：Agentless、AlphaCode 2（產生大量候選解再過濾）。Agent 例子：SWE-agent。
優缺點是 AI 協助整理的（頁尾有標），講之前先確認自己同意；也歡迎大家挑戰。`,
  `【0:26】CS224V 的 WikiChat 是「拆成可靠小步驟」的好例子：7 個 prompt，其中好幾步在查證。
真實使用者評估最驚人：GPT-4 只有 42.9% 的陳述正確，使用者卻給 3.4 分，根本沒發現。
這也說明為什麼「感覺不錯」不等於「正確」。
記得點出：WikiChat 是固定 workflow，不是 agent，可以接回上一頁。`,
  `【0:28】四個判斷問題，逐一揭露。這頁是 AI 協助綜合三門課整理的決策表（頁尾有標），不是哪門課的原文。
最後一句是實務上最常見的做法：大部分寫死，只把需要判斷的節點交給模型。`,
  `【0:29】小練習 10 分鐘：每個人挑一個想做的助理，寫下輸入、工具、環境、停止條件、回饋。
右邊是 AI 協助做的示範，用整合專題的研究助理當例子。特別注意「停止條件」：要有成功的出口，也要有失敗與求助的出口。
下方的「線上填寫」是這個練習的網頁版：邊寫邊畫成 agent loop，寫完可以下載圖片、複製 Markdown 或分享連結。也可以用紙筆。
講完這頁就翻到下一頁的題目範例，開始計時。`,
  `【0:29】題目範例，這頁留在畫面上，計時 10 分鐘。沒有想法的人直接挑一個；每題的「想一想」是這個題目最值得想清楚的地方。
題目是 AI 協助發想的範例（頁尾有標），換成自己工作上的題目更好。線上版的連結也放在這頁下方，網頁裡一樣可以點這六個題目。
練習 10 分鐘、分享 2 分鐘：只請 1 位分享，用線上版的話可以請對方貼分享連結，直接投影他的圖。追問：停止條件夠清楚嗎？哪一步其實可以寫死？`,
  `【0:41】第四段：打開 LLM。前面把模型當黑盒子，現在看它怎麼產生下一步、每一步花多少成本。預計 9 分鐘。`,
  `【0:41】語言模型定義的是 token 序列的機率分布，用連乘拆成「給定前文，下一個 token 的機率」。所以模型每一步輸出的，是整個詞彙表上的機率分布，左邊長條是其中最高的幾個。
左邊是 CS329Z 的例子「The class was about ___」。取樣方式決定挑哪個：greedy、temperature、top-k、top-p。
推論：agent 天生帶有隨機性，同一個任務要跑多次才能評估可靠性。
這頁約 1 分鐘；temperature 留到下一頁展開。`,
  `【0:42】約 2 分鐘。上一頁說 temperature 調整分布的平坦程度，這頁看它在數學上做了什麼。
模型最後輸出的是每個 token 的原始分數 zᵢ（logit），softmax 把分數變成機率；temperature 就是在 softmax 之前把所有分數除以 T。
看右邊的比值：兩個 token 的機率比是 exp((zᵢ − zⱼ) / T)。T < 1 把差距放大，分布變尖；T > 1 把差距縮小，分布變平。T → 0 時第一名拿走全部，就是 greedy（實作上 temperature 0 不會真的除以 0，而是直接取機率最高的）；T → ∞ 時每個 token 一樣大。
排名永遠不變：temperature 不會改變模型覺得哪個最好，只改變冷門 token 被抽到的機會。
下面四格用上一頁的前 6 名畫：把 logit 取成 ln p，除以 T 再做 softmax，等於把機率變成 p^(1/T) 再正規化。只取 6 個重新正規化，所以 T = 1 時 to 是 0.69，不是上一頁的 0.32。to 從 1.00、0.95、0.69 降到 0.50。
T = 1.5 是 demo 實驗 ② 用的值，到時候會在畫面上看到候選變多。這頁的圖與說明是 AI 協助整理的（頁尾有標），講之前先確認自己同意。`,
  `【0:44】約 1 分鐘。CS2680 L9：一個請求的六個階段。最重要的是 prefill 和 decode：
prefill 一次處理整個 prompt，受算力限制，決定首字延遲；decode 一個 token 一次，受記憶體頻寬限制，決定吐字速度。
為什麼一個卡算力、一個卡頻寬，下一頁用 roofline 解釋，這頁先講結論就好。
下面的 tokenize 例子提醒大家：計費和記憶體都是算 token，不是算字。`,
  `【0:45】約 2 分鐘。上一頁說 prefill 卡算力、decode 卡頻寬，這頁解釋為什麼。數字都來自 CS2680 L9 第 30 頁的 Llama 3 70B 例子；roofline 這個分析方法課程投影片沒有講，出自 Williams、Waterman、Patterson 2009 年的論文。這頁是 AI 協助整理的（頁尾有標），講之前先確認自己同意。
先看上面的公式。一段計算能跑多快，看兩個天花板：GPU 每秒能算多少（2 張 H200 合計 1,978 TFLOP/s），和每秒能從記憶體搬多少資料（9.6 TB/s）。運算強度是「每搬 1 byte 做幾次運算」，乘上頻寬就是資料餵得上的算力。兩個天花板在 1,978 ÷ 9.6 ≈ 206 FLOP/byte 交會：低於 206 走斜線，卡在頻寬；高於 206 走平線，卡在算力。
Decode：一次只吐一個 token，每一步都要把 141 GB 權重從記憶體讀一遍，卻只做 141 GFLOPs 的運算。BF16 每個參數 2 bytes，每個 token 對每個參數約做 2 次運算（一次乘、一次加），所以剛好 1 FLOP/byte。讀要 141 GB ÷ 9.6 TB/s ≈ 14.7 ms，算只要 0.07 ms，算力只用到 0.5%；換算下來一個請求理論上每秒最多約 68 個 token。
Prefill：讀一次權重就能把 80K 個 token 一起算，運算強度約 8 萬，遠超過 206，頂到算力。下一頁的「約 10 秒」就是這樣來的：總運算量除以 1,978 TFLOP/s。
Batch：64 個請求一起 decode，讀一次權重給 64 個 token 用，運算強度約 64，用到約 31% 的算力。這就是 L9 第 11 頁那句「Bandwidth-bound, so batch it」，也是上一頁第 2 格「排程、批次處理」存在的理由。
被問到再講：這頁只算權重的讀取。每個請求每一步還要讀自己的 KV cache，80K token 約 26 GB（80,000 × 320 KB），將近權重的五分之一；batch 攤得掉權重，攤不掉各自的 KV cache，所以 agent 的 context 越長，decode 越被頻寬卡住。`,
  `【0:47】約 1 分鐘。同一個 Llama 3 70B，這頁算記憶體與時間的帳（CS2680 L9 的估算）。
141 GB 權重上一頁講過，這頁重點在 KV cache：每個 token 320 KB；80K token 的 prompt 光 prefill 就約 10 秒；64 個請求同時跑要 1,779 GB（約 1.8 TB）記憶體。
agent 一輪輪加長 context，這些成本就一路累積。
來不及的話只講 320 KB 和 1,779 GB 兩個數字。
按一次 → 會跳出四個數字背後的推導，有人問「怎麼算的」再按；再按一次 → 拆開 prefill 裡「兩兩比對」那一行；按 ← 一層層收回。公式取自 CS2680 L9 第 30 頁，白話說明是 AI 協助整理的（頁尾有標）。
「兩兩比對」那一行（2 × L × d × n²）算的是 attention：每個 token 都要和前面每個 token 比對一次，總共要做多少次運算。
① 配對數：每個 token 只看前面，第 1 個看 1 個、第 2 個看 2 個⋯⋯第 80,000 個看 80,000 個，加起來約 n²/2，也就是 32 億組。可以比喻成 8 萬人的派對，每個人進門時和已經在場的每個人握一次手。畫面上的 8×8 小格子只填下三角，就是「只看前面」。
② 每組的運算：在每一層做兩件事。比對（Q·K）：新 token 的 Q 和舊 token 的 K 逐項相乘再加總，向量長度 d = 8,192，d 次乘法加 d 次加法，共 2d；取用（分數 × V）：用比對分數乘上舊 token 的 V，再加進結果，又是 2d。每組每層合計 4d。
③ 乘起來：n²/2 組 × 4d × L 層 = 2 × L × d × n² = 2 × 80 × 8,192 × 80,000² ≈ 0.84 × 10¹⁶。最前面的 2 就是 4 × ½。
被問到「GQA 不是只有 8 組 K、V，為什麼用 8,192？」：GQA 省的是記憶體；比對時 64 個 query head 還是各自和 K 做內積，64 × 128 = 8,192，計算量沒有變少。
這裡只算 attention 裡最大的兩個矩陣乘法，softmax 這類小運算沒有算進去，講義的估算也是這樣。
KV cache：產生下一個 token 時要回頭看前面每個 token 的 K（讓新 token 比對有沒有關係）和 V（有關的話拿來用的內容），每步重算太浪費，所以算一次就存起來。
prefill 的 n² 項：80K 時 attention 已占總運算量的 43%；拉到 160K，權重那項變 2 倍、attention 變 4 倍，總共約 28 秒。
被追問單位的話：320 KB 其實是 327,680 B（320 KiB），講義乘的時候當成 320,000；用精確值算，一個請求 26.2 GB，64 個請求約 1,819 GB，差 2% 左右，結論不變。`,
  `【0:48】所以 context 要經營。CS329Z L2 的原則：工具少而精、用檢索、往後追加不要改前面（保住 KV cache）、用 eval 實測、適時壓縮。
Pi 只有四個工具這件事很值得記：工具多不一定比較好。`,
  `【0:50】第五段：agent 是系統，不只是模型。預計 7 分鐘。`,
  `【0:50】CMU 的框架：能力可以靠訓練長在模型裡，也可以靠 harness 長在系統裡。
我們大多數人能動手的是 harness，但知道訓練做了什麼，才知道 harness 該補哪裡。
下面的框把兩條路接起來：同一個驗證器（測試、完全比對、系統狀態），harness 拿來在執行時檢查、決定要不要重試，訓練拿來當獎勵，就是 RLVR（CS329Z L2）。
可以接回第 11 頁的「回饋」和第 21 頁的第 4 題「有辦法自動驗證結果嗎？」。這個串連是 AI 協助整理的（頁尾有標），講之前先確認自己同意。`,
  `【0:52】六種能力，每種都有兩種做法。挑兩列講就好：
長 context 一致性：harness 用壓縮、sub-agent；訓練用長 context SFT。
安全：harness 用沙盒、限制憑證；訓練用 safety-aware RL。`,
  `【0:54】CS2680 的類比：LLM 是 CPU、context window 是 RAM、工具是周邊、harness 是作業系統、agent 是應用程式。
右邊是 CMU 列的零件和代表軟體。後面的單元基本上就是一層一層打開這張圖。`,
  `【0:55】傳統 serving 是一問一答；agent serving 是推論和工具交錯的長鏈，步驟相依、延遲不穩、隨時可能失敗。
所以要最佳化的不是每秒幾個 token，而是每個成功任務花多少錢、多少時間。單元 10 會再深入。`,
  `【0:57】第六段：實際跑一次。前面講的迴圈、tool call、機率與 prefill，在我自己寫的 Agent Loop 可視化裡都看得到。預計 15 分鐘，含最後 2 分鐘提問。`,
  `【0:57】先用截圖介紹，約 2 分鐘。一般的聊天 app 只讓你看到問題和答案；這個網頁在每一步發生的當下把迴圈畫出來，細到模型寫下的每一個 token。
模型跑在自己的筆電上，所以每個 token 的機率都拿得到；model.generate() 不會邊生成邊交出機率分布（加上 output_scores 也要等整段生成完才拿得到），所以解碼迴圈是自己寫的：每個 token 做一次 forward，套用 temperature、top-k、top-p 再抽樣。
截圖裡滑鼠停在 <|tool_call> 這個特殊 token 上，機率 100%：接回第 13 頁「tool call 也是 token」。
分享前先準備：啟動 app、選好 Gemma 4 E2B 並等它載入（第一次載入加暖機約 10–20 秒）；「讓模型寫程式」保持關閉就不需要 Docker；Wikipedia 工具要網路。現場跑不起來時，用這張截圖和後三頁講完。`,
  `【0:59】一輪的全貌，約 2 分鐘。先講靜態的圖：上面是 Hugging Face 上 google/gemma-4-E2B-it 的 9 個檔案，啟動時只下載、載入一次；下面的虛線框是 harness，每一步都把這一圈從頭跑一次。深色那格才是模型，其他都是 harness 的程式。
接著每按一次 → 走一拍，共 19 拍，下方字幕說明這一拍在做什麼，邊按邊講。
前 6 拍是載入：config.json 最先單獨下載，用 model_type 選出 Gemma 4 的 family，不支援的模型在下載 10 GB 權重之前就會被擋下；AutoProcessor 讀 chat_template.jinja、tokenizer.json 和 tokenizer_config.json（控制 token 的角色）；AutoModelForMultimodalLM 讀 config.json、model.safetensors 和 generation_config.json，後者給停止 token（<eos>、<turn|>、<|tool_response>）和抽樣預設值（temperature 1.0、top-p 0.95、top-k 64）。
processor_config.json 不是不需要：AutoProcessor 啟動時就讀它，processor_class 決定用 Gemma4Processor，圖片、聲音、影片的設定決定網頁能收哪些附件。只是這一輪只有文字，encode() 只用 tokenizer，它的設定派不上用場；附上收據圖片時就會用到。README.md 是模型卡、.gitattributes 是 Hub 上 git 的設定，都會下載但 app 不讀。另外 tokenizer_config.json 裡描述怎麼讀回覆的 response_schema 也沒用到，解析靠的是 family 自己的 parser。時間不夠的話，載入只講 config.json 先下載、README.md 和 .gitattributes 沒用到。
後 13 拍是實驗 ① 的「台北現在幾點？」：第 1 步模型寫出 <|tool_call>，碰到停止 token <|tool_response> 就停，harness 解析、驗證、執行 get_current_time，結果變成 tool 訊息接回 context；第 2 步同一圈再跑一次，模型直接回答，寫到 <turn|> 停止，沒有 tool call 就結束。每一拍，讀檔案的那一格和它的檔案一起亮。
三個重點：模型讀到的只有 token id，看不到 messages；先問你、停止條件都寫在 harness 裡，不在模型裡（接第 21 頁第 3 題）；第 2 步的字串前面不變、只多了新訊息（接第 30 頁的「往後追加」）。
這張圖是 AI 協助依專案的 simple_backend.py 與 simple_harness.py 整理的（頁尾有標），講之前先確認自己同意。`,
  `【1:01】約 1 分鐘，不用逐列念。重點只有一句：畫面上的每一格都是今天講過的一頁，demo 時看到哪一格就回指那一頁。
這張對應表是 AI 協助整理的（頁尾有標），依據是專案 README「畫面上看得到什麼」那張表。講完切到瀏覽器。`,
  `【1:02】切到瀏覽器跑這四個實驗，約 8 分鐘，每個 2 分鐘。先在這頁停幾秒，讓大家知道路線。
① 先關掉工具問「台北現在幾點？」，模型只能猜或說不知道；打開工具再問一次，指出 <|tool_call> token、harness 解析出的呼叫、工具結果接回脈絡，迴圈圖走一圈才停。
② 同一題 temperature 0 和 1.5 各跑一次，滑過顏色深的 token，浮窗裡剩下的候選變多。接回第 25–26 頁：T = 1.5 讓分布變平，評估 agent 要跑不只一次。
③ 打開「執行工具前先問我」再按拒絕：擋下來的是 harness，不是模型；模型只在下一步的脈絡裡看到一則錯誤觀察。接回第 8 頁的投票和第 21 頁第 3 題：權限寫在 harness 裡，不要只寫在 prompt 裡。
④ 問「ReAct 這篇論文是誰提出的？用 Wikipedia 查。」E2B 常重複同一個搜尋，harness 會標出「跟之前一模一樣的呼叫」，正好接下一段的可靠性。小模型不一定每次都重現；沒出現的話就說「demo 通常是挑過的那一次」，接第 44 頁。
時間夠再試：同一題換 Qwen，打開脈絡分頁比較兩種格式，harness 一樣（第 32 頁）；收據範例看一張圖佔幾百個 token（第 27 頁）。`,
  `【1:10】這頁留在畫面上，開放 2 分鐘提問。Qwen3.5 0.8B 約 1.8 GB，8 GB 記憶體就跑得動，最適合會後自己試；Gemma 4 E2B 約 10 GB，用 MPS 或 CUDA 建議 16 GB 以上記憶體，只用 CPU 會以 float32 載入，約 20.5 GB，要 24 GB 以上。
Linux 要 CUDA 13 的驅動（nvidia-smi 右上角的 CUDA Version 13.0 以上），驅動太舊時會改用 CPU 跑；側欄上方會顯示目前用的裝置。
README 的 12 個實驗都寫了要按什麼、看什麼；想看程式，「運作說明」頁把一輪對話的 18 個階段對到程式碼的檔名與行號。`,
  `【1:12】最後一段：難題、教訓與討論。剛才 demo 裡的小模型會打轉、會被 harness 擋下來，正好是這一段要講的事。`,
  `【1:12】CS329Z 列的五個難題，每個都對應到後面的單元：評估（06）、訓練（07）、長程任務（04、05）、安全與可靠性（08）。
右邊的例子：在畫面放個彈出視窗，就能讓操作電腦的 agent 87% 的時候被帶走。
補充：可靠性可以拆成一致性、穩健性、可預測的失敗三面向（HAL）。剛才實驗 ④ 的重複搜尋就是可靠性問題的現場例子。`,
  `【1:14】CS224V 的三個教訓：不要相信 demo、理解底層技術、系統性地評估。第一條也包括我剛才的 demo。
下面這個研究是 CS329Z 第一堂引用的：用 AI 學新函式庫，測驗分數反而低 17%。
這也呼應我們 repo 的 AI 使用原則：AI 幫你讀懂，但不代替你讀懂。`,
  `【1:16】五個重點，快速念過，不展開，約 1 分鐘。`,
  `【1:17】導讀結束。下一次是單元 02「工具使用與 Agent Harness」，會把今天的迴圈真的寫出來。
會後動手三選一，第一個就是剛才的 Agent Loop 可視化；延伸閱讀三篇都是 CS329Z 第一堂的主閱讀。`,
  `【1:18】進入 12 分鐘討論，這頁留在畫面上。時間不多：先用 Q1 暖身（大家各自在 Agentic Coding Level 幾？），再從 Q2–Q4 挑一題深入。`,
  `參考資料：課程投影片。分享時不用講，會後提醒大家連結都在這四頁和筆記裡。`,
  undefined,
  undefined,
  undefined,
];
