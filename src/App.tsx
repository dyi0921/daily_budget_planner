import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { categories, summarize, goalSummary, dateKey, monthLabel, money, emptyBudget, emptyGoal, amountValid, monthValid, dateValid, readData, storageKey, type Data, type Entry, type Category, type Budget, type Goal } from './budget'
import { startAnalytics, track } from './analytics'

const icons = {
  wallet: 'M19 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5m18 6h-5a2 2 0 0 0 0 4h5m-5-2h.01',
  home: 'M3 10 12 3l9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm6 11v-7h6v7',
  chart: 'M21 12A9 9 0 1 1 12 3v9zm-6-9v6h6a8 8 0 0 0-6-6Z',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-4a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0-4a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-3-10 2 2 4-4',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 5h18M8 3v4m8-4v4',
  left: 'm15 18-6-6 6-6',
  right: 'm9 18 6-6-6-6',
  plus: 'M12 5v14M5 12h14',
  up: 'M7 17 17 7M7 7h10v10',
  down: 'm7 7 10 10M7 17h10V7',
  spark: 'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z',
  edit: 'm14 5 5 5M4 20l4-.8L20 7a2 2 0 0 0-3-3L5 16z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6',
  close: 'm6 6 12 12M18 6 6 18',
  receipt: 'M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2zm4 6h6m-6 5h6',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-11v6m0-10h.01',
}
type IconName = keyof typeof icons
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={icons[name]} /></svg>
}

const nav = [
  { id: 'overview', label: '預算總覽', icon: 'home' },
  { id: 'analysis', label: '支出分析', icon: 'chart' },
  { id: 'savings', label: '存錢目標', icon: 'target' },
  { id: 'records', label: '收支紀錄', icon: 'list' },
] as const
const panel = 'min-w-0 rounded-[18px] border border-line bg-white p-5 shadow-[0_2px_5px_#304c6404] sm:p-6'
const control = 'min-h-11 w-full min-w-0 rounded-[9px] border border-line bg-[#faf9f6] px-3 text-sm text-ink'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-ink px-4 text-sm font-bold text-white transition-colors hover:bg-[#223a4e]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-white px-4 text-sm font-bold text-ink hover:bg-[#f3f5f6]'
const muted = 'text-sm leading-relaxed text-muted'

function HeroArt() {
  return <svg aria-hidden="true" viewBox="0 0 420 198" className="pointer-events-none absolute -right-2 bottom-0 hidden h-full w-[40%] min-w-[290px] sm:block lg:right-5">
    <defs>
      <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#c7af98" opacity=".56"/></pattern>
      <linearGradient id="leather" x2="1" y2="1"><stop stopColor="#c98265"/><stop offset="1" stopColor="#a9553c"/></linearGradient>
      <linearGradient id="coin" x2="1" y2="1"><stop stopColor="#f9e5ae"/><stop offset="1" stopColor="#dcae62"/></linearGradient>
    </defs>
    <path d="M99 165C78 127 104 69 150 47c32-17 60-16 94-26 48-15 108 5 120 43 9 29-22 36-10 65 17 43-30 59-82 57l-144-2c-13-1-24-8-29-19Z" fill="#f0e4d5"/>
    <path d="M292 34h66v79h-66zM72 116h49v46H72z" fill="url(#dots)"/>
    <ellipse cx="226" cy="168" rx="130" ry="12" fill="#c5a98e" opacity=".22"/>
    <path d="M287 159c25-22 28-54 48-82m-23 56c18-6 31-13 39-27m-42 32c-9-19-10-31-7-44m17 25c13-22 25-27 41-30" fill="none" stroke="#748679" strokeWidth="2" strokeLinecap="round"/>
    <path d="M330 90c-3-11 2-21 14-27-1 12-6 21-14 27Zm-27 19c-9-6-12-17-8-27 8 7 11 16 8 27Zm34 5c4-11 15-15 25-14-5 10-15 15-25 14Zm-16-2c0-11 6-18 16-21-2 11-7 17-16 21Zm-5 25c10-9 22-9 31-4-9 8-20 9-31 4Zm-13 11c-10-5-15-15-13-26 9 6 14 15 13 26Z" fill="#879a88"/>
    <g transform="rotate(-10 213 115)">
      <rect x="141" y="73" width="139" height="83" rx="16" fill="#914b39"/>
      <rect x="156" y="53" width="117" height="77" rx="10" fill="#304c64" transform="rotate(8 156 53)"/>
      <path d="m170 71 103 14" stroke="#d9e1df" opacity=".7" strokeWidth="4"/>
      <rect x="133" y="82" width="151" height="79" rx="15" fill="url(#leather)" stroke="#9a523e" strokeWidth="1.3"/>
      <rect x="140" y="88" width="136" height="66" rx="11" fill="none" stroke="#f5c8ab" strokeWidth="1.15" strokeDasharray="3 4"/>
      <path d="M284 105h-33a13 13 0 0 0 0 26h33a5 5 0 0 0 5-5v-16a5 5 0 0 0-5-5Z" fill="#ac5e47" stroke="#934c39" strokeWidth="1.4"/>
      <circle cx="253" cy="118" r="4" fill="#f2d498"/>
    </g>
    <g stroke="#b78b50" strokeWidth="1.3">
      <circle cx="118" cy="128" r="21" fill="url(#coin)"/><circle cx="118" cy="128" r="16" fill="none" stroke="#cba15d"/>
      <ellipse cx="152" cy="166" rx="24" ry="8" fill="#d6a65c"/><ellipse cx="152" cy="162" rx="24" ry="7" fill="url(#coin)"/>
      <circle cx="283" cy="49" r="13" fill="url(#coin)"/><circle cx="283" cy="49" r="9" fill="none"/>
    </g>
    <path d="M123 122h-7a3 3 0 1 0 0 6h4a3 3 0 1 1 0 6h-7m5-15v18" fill="none" stroke="#936637" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M105 74q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10Zm254 57q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7ZM303 25q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z" fill="#b98056"/>
  </svg>
}

function Badge({ icon, color }: { icon: IconName; color: string }) {
  return <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-[11px] ${color}`}><Icon name={icon} size={19} /></span>
}

function PanelHeading({ icon, color, title, detail }: { icon: IconName; color: string; title: string; detail: string }) {
  return <div className="flex items-center gap-3">
    <Badge icon={icon} color={color} />
    <div><h2 className="text-lg font-bold tracking-tight text-ink">{title}</h2><p className={muted}>{detail}</p></div>
  </div>
}

function Measure({ label, value, text, icon, color, negative }: { label: string; value: string; text: string; icon: IconName; color: string; negative?: boolean }) {
  return <article className="min-w-0 rounded-[16px] border border-line bg-white p-4 shadow-[0_2px_5px_#304c6404] sm:p-5">
    <div className="flex items-center gap-2.5"><Badge icon={icon} color={color} /><h2 className="text-sm font-bold text-ink">{label}</h2></div>
    <p className={`mt-3 break-words text-[clamp(1.35rem,2.4vw,1.875rem)] leading-tight font-bold tracking-[-.035em] tabular-nums ${negative ? 'text-rust' : 'text-ink'}`}>{value}</p>
    <p className={`mt-1.5 ${muted}`}>{text}</p>
  </article>
}

function Breakdown({ summary }: { summary: ReturnType<typeof summarize> }) {
  let offset = 0
  return <section id="analysis" className={`${panel} scroll-mt-5`}>
    <PanelHeading icon="chart" color="bg-[#f5e7df] text-rust" title="支出分析" detail="看看這個月的錢都花在哪裡" />
    <div className="mt-5 grid items-center gap-5 sm:grid-cols-[minmax(146px,0.9fr)_minmax(0,1.1fr)] xl:gap-7">
      <div className="relative mx-auto aspect-square w-full max-w-[188px]">
        <svg viewBox="0 0 160 160" role="img" aria-label={summary.expense ? '本月支出比例環形圖，明細列於旁邊' : '本月還沒有支出'} className="size-full">
          <circle cx="80" cy="80" r="65" stroke="#eeeae3" strokeWidth="16" fill="none" />
          {summary.expense > 0 && categories.map(({ id, color }) => {
            const share = 100 * summary.byCategory[id] / summary.expense
            const start = offset
            offset += share
            return share > 0 && <circle key={id} cx="80" cy="80" r="65" pathLength="100" stroke={color} strokeWidth="16" fill="none" strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-start} transform="rotate(-90 80 80)" />
          })}
        </svg>
        <div aria-hidden="true" className="absolute inset-[17%] flex flex-col items-center justify-center text-center"><span className={muted}>總支出</span><strong className="max-w-full break-words text-[clamp(1rem,2vw,1.4rem)] tracking-tight text-ink tabular-nums">{money(summary.expense)}</strong></div>
      </div>
      <ul aria-label="支出分類明細" className="min-w-0">
        {categories.map(({ id, label, color }) => <li key={id} className="grid grid-cols-[minmax(3rem,1fr)_auto_3.35rem] items-center gap-2 border-b border-[#f0ede8] py-2.5 text-sm last:border-0">
          <span className="flex items-center gap-2 text-ink"><span className="size-2.5 shrink-0 rounded-full" style={{ background: color }} />{label}</span>
          <strong className="min-w-0 break-words text-right font-semibold text-ink tabular-nums">{money(summary.byCategory[id])}</strong>
          <span className="text-right text-muted tabular-nums">{summary.expense ? Number((summary.byCategory[id] / summary.expense * 100).toFixed(1)) : 0}%</span>
        </li>)}
      </ul>
    </div>
    <p className={`mt-4 flex items-start gap-2 rounded-[9px] bg-paper px-3 py-2.5 ${muted}`}><Icon name="info" size={17}/>{summary.expense ? '未列入紀錄的固定與日常支出歸入「其他」。' : '尚無支出；輸入預算金額或新增紀錄後即可查看分類比例。'}</p>
  </section>
}

function MoneyField({ label, value, onChange, error, autoFocus }: { label: string; value: string; onChange: (value: string) => void; error?: string; autoFocus?: boolean }) {
  return <label className="block min-w-0 text-sm font-semibold text-ink">
    <span>{label}</span>
    <span className="relative mt-1.5 block"><span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-normal text-muted">NT$</span>
      <input className={`${control} pl-11 font-medium tabular-nums ${error ? 'border-rust' : ''}`} type="text" inputMode="numeric" placeholder="0" value={value} onChange={event => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${label}-error` : undefined} autoFocus={autoFocus} />
    </span>
    {error && <span id={`${label}-error`} className="mt-1 block font-medium text-rust">{error}</span>}
  </label>
}

const budgetFields = [
  ['income', '月收入'],
  ['fixed', '固定支出'],
  ['daily', '日常支出'],
] as const

function BudgetPanel({ budget, change, summary }: { budget: Budget; change: (key: keyof Budget, value: string) => void; summary: ReturnType<typeof summarize> }) {
  return <section id="budget" className={`${panel} scroll-mt-5`}>
    <PanelHeading icon="wallet" color="bg-[#e8eef2] text-ink" title="每月預算" detail="設定收支，立即掌握可用餘額" />
    <div className="mt-5 grid gap-3.5">
      {budgetFields.map(([key, label]) => <MoneyField key={key} label={label} value={budget[key]} onChange={value => change(key, value)} error={amountValid(budget[key]) ? undefined : '請輸入 0 至 9,999,999,999 的整數'} />)}
    </div>
    <div className="mt-4 flex flex-wrap justify-between gap-2 rounded-[9px] bg-[#edf2f5] px-3.5 py-3 text-sm font-bold text-ink"><span>剩餘預算</span><span className={`break-all tabular-nums ${summary.balance < 0 ? 'text-rust' : ''}`}>{money(summary.balance)}</span></div>
    <p className={`mt-3 ${muted}`}>只填未記帳的收支；收支紀錄會另外加總。</p>
  </section>
}

function Savings({ goal, change, month }: { goal: Goal; change: (goal: Goal) => void; month: string }) {
  const result = goalSummary(goal, month)
  return <section id="savings" className={`${panel} scroll-mt-5`}>
    <PanelHeading icon="target" color="bg-[#f6eddb] text-[#785524]" title="存錢目標計算器" detail="把你的目標拆成每月可以做到的小步驟" />
    <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
      <MoneyField label="目標金額" value={goal.target} onChange={target => change({ ...goal, target })} error={!amountValid(goal.target) || (goal.target !== '' && Number(goal.target) === 0) ? '請輸入大於 0 的有效整數' : undefined}/>
      <MoneyField label="現有存款" value={goal.saved} onChange={saved => change({ ...goal, saved })} error={amountValid(goal.saved) ? undefined : '請輸入 0 至 9,999,999,999 的整數'}/>
      <label className="text-sm font-semibold text-ink sm:col-span-2">預計完成月份
        <input aria-invalid={Boolean(goal.end && !result.months)} aria-describedby={goal.end && !result.months ? 'goal-end-error' : undefined} className={`${control} mt-1.5 block`} type="month" min={month} value={goal.end} onChange={event => change({ ...goal, end: event.target.value })} />
        {goal.end && !result.months && <span id="goal-end-error" className="mt-1 block text-rust">請選擇本月或之後的有效月份。</span>}
      </label>
    </div>
    <div className="mt-4 rounded-[10px] bg-[#faf4e8] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-bold text-ink"><span>每月需要存下</span><strong className="break-all text-xl tabular-nums">{result.monthly === null ? '—' : money(result.monthly)}</strong></div>
      <progress className="mt-3 block h-2 w-full accent-ink" value={result.percent} max={100} aria-label="存錢進度" />
      <p className={`mt-2 ${muted}`}>{result.monthly === null ? '填寫目標金額及完成月份，即可試算。' : result.remaining === 0 ? '已達成存錢目標！' : `還差 ${money(result.remaining)}，分 ${result.months} 個月存下（含本月）。`}</p>
    </div>
  </section>
}

function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog?.showModal()
    return () => {
      dialog?.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close() }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-[19px] border border-line bg-white p-5 text-ink shadow-2xl backdrop:bg-[#243748]/45 sm:p-6">
    <div className="mb-3 flex items-center justify-between gap-2"><h2 id="dialog-title" className="text-xl font-bold">{title}</h2><button className="grid size-11 place-items-center rounded-lg hover:bg-paper" aria-label="關閉" onClick={close}><Icon name="close"/></button></div>
    {children}
  </dialog>
}

function EntryEditor({ entry, month, close, save }: { entry?: Entry; month: string; close: () => void; save: (entry: Entry) => void }) {
  const today = dateKey()
  const [form, setForm] = useState(entry ? { ...entry, amount: String(entry.amount) } : { id: '', kind: 'expense' as Entry['kind'], category: 'food' as Category, amount: '', date: today.startsWith(month) ? today : `${month}-01`, name: '' })
  const [attempt, setAttempt] = useState(false)
  const errors = {
    amount: !amountValid(form.amount) || Number(form.amount) <= 0,
    date: !dateValid(form.date),
    name: !form.name.trim(),
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAttempt(true)
    if (Object.values(errors).some(Boolean)) {
      event.currentTarget.querySelector<HTMLElement>(errors.name ? '[name="entry-name"]' : errors.amount ? '[inputmode="numeric"]' : '[name="entry-date"]')?.focus()
      return
    }
    save({ ...form, amount: Number(form.amount), name: form.name.trim(), id: form.id || crypto.randomUUID() })
  }
  return <Modal title={entry ? '編輯紀錄' : '新增紀錄'} close={close}>
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <div role="group" aria-label="收支類型" className="grid grid-cols-2 gap-1 rounded-[10px] bg-paper p-1">
        {(['expense', 'income'] as const).map(kind => <button key={kind} type="button" aria-pressed={form.kind === kind} onClick={() => setForm({ ...form, kind })} className={`min-h-11 rounded-lg text-sm font-bold ${form.kind === kind ? 'bg-ink text-white' : 'text-ink hover:bg-white'}`}>{kind === 'expense' ? '支出' : '收入'}</button>)}
      </div>
      <label className="text-sm font-semibold">項目名稱<input autoFocus name="entry-name" maxLength={60} className={`${control} mt-1.5 block`} value={form.name} aria-invalid={attempt && errors.name} aria-describedby={attempt && errors.name ? 'name-error' : undefined} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="例如：午餐" />
        {attempt && errors.name && <span id="name-error" className="mt-1 block text-rust">請輸入項目名稱。</span>}
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <MoneyField label="金額" value={form.amount} onChange={amount => setForm({ ...form, amount })} error={attempt && errors.amount ? '請輸入大於 0 的有效整數。' : undefined}/>
        <label className="min-w-0 text-sm font-semibold">日期<input name="entry-date" type="date" className={`${control} mt-1.5 block`} value={form.date} aria-invalid={attempt && errors.date} aria-describedby={attempt && errors.date ? 'date-error' : undefined} onChange={event => setForm({ ...form, date: event.target.value })} />
          {attempt && errors.date && <span id="date-error" className="mt-1 block text-rust">請輸入有效日期。</span>}
        </label>
      </div>
      {form.kind === 'expense' && <label className="text-sm font-semibold">分類<select className={`${control} mt-1.5 block`} value={form.category} onChange={event => setForm({ ...form, category: event.target.value as Category })}>{categories.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>}
      <div className="mt-1 flex justify-end gap-2"><button type="button" onClick={close} className={secondary}>取消</button><button type="submit" className={primary}>儲存紀錄</button></div>
    </form>
  </Modal>
}

export default function App() {
  const [data, setData] = useState<Data>(readData)
  const [storageError, setStorageError] = useState(false)
  const [notice, setNotice] = useState('')
  const [month, setMonth] = useState(() => dateKey().slice(0, 7))
  const [active, setActive] = useState<string>(() => nav.find(item => `#${item.id}` === location.hash)?.id || 'overview')
  const [editor, setEditor] = useState<{ entry?: Entry } | null>(null)
  const [deleting, setDeleting] = useState<Entry | null>(null)
  const [filter, setFilter] = useState('all')
  const current = dateKey().slice(0, 7)
  const budget = data.months[month] || emptyBudget
  const summary = summarize(data, month)
  const goal = goalSummary(data.goal, current)
  const visible = summary.records.filter(record => filter === 'all' || (filter === 'income' ? record.kind === 'income' : filter === 'expense' ? record.kind === 'expense' : record.kind === 'expense' && record.category === filter))

  useEffect(() => { startAnalytics() }, [])
  useEffect(() => {
    const syncNav = () => setActive(nav.find(item => `#${item.id}` === location.hash)?.id || 'overview')
    window.addEventListener('hashchange', syncNav)
    return () => window.removeEventListener('hashchange', syncNav)
  }, [])
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(data)); setStorageError(false) }
    catch { setStorageError(true) }
  }, [data])

  function newEntry() {
    setNotice('')
    track('add_record_click')
    setEditor({})
  }

  function save(entry: Entry) {
    setData(previous => ({ ...previous, records: previous.records.some(record => record.id === entry.id) ? previous.records.map(record => record.id === entry.id ? entry : record) : [...previous.records, entry] }))
    setMonth(entry.date.slice(0, 7))
    setFilter('all')
    setEditor(null)
    setNotice('已儲存紀錄。')
  }

  return <div className="min-h-dvh bg-paper text-ink">
    <a href="#main" className="sr-only z-30 rounded bg-white p-3 focus:not-sr-only focus:fixed focus:top-1 focus:left-1">跳至主要內容</a>
    <aside className="border-b border-line bg-[#fdfcf9] lg:fixed lg:inset-y-0 lg:left-0 lg:z-10 lg:flex lg:w-[226px] lg:flex-col lg:border-r lg:border-b-0">
      <div className="flex items-center gap-3 px-4 pt-4 pb-3 sm:px-6 lg:pt-7 lg:pb-0">
        <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-clay text-[#231b17]"><Icon name="wallet" size={22} /></span>
        <div><div className="text-[17px] font-bold tracking-tight">日常預算規劃器</div><p className="text-sm text-muted">把日子過得有預算</p></div>
      </div>
      <nav aria-label="主要功能" className="grid grid-cols-4 gap-1 px-2 pb-2 sm:px-5 lg:mt-10 lg:grid-cols-1 lg:gap-1.5 lg:px-3.5">
        <p className="mb-1 hidden px-3 text-sm font-semibold tracking-[.12em] text-muted lg:block">理財工具</p>
        {nav.map(({ id, label, icon }) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => { setActive(id); track(`nav_${id}`) }} className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-[9px] px-1 py-2 text-center text-sm font-bold sm:flex-row sm:gap-2 lg:justify-start lg:gap-3 lg:px-3 ${active === id ? 'bg-[#e7edf1] text-ink' : 'text-muted hover:bg-paper'}`}><Icon name={icon} size={18}/>{label}</a>)}
      </nav>
      <div className="mx-4 mt-auto mb-5 hidden gap-2.5 rounded-[12px] border border-line bg-paper p-3.5 lg:flex"><Icon name="shield" size={18}/><div><p className="text-sm font-bold">資料留在你的裝置</p><p className={`mt-1 ${muted}`}>無須登入，僅儲存於目前的瀏覽器。</p></div></div>
    </aside>

    <main id="main" className="lg:ml-[226px]" tabIndex={-1}>
      <header className="border-b border-line bg-[#fdfcf9]">
        <div className="mx-auto flex max-w-[1450px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-7 lg:px-8">
          <span className="hidden items-center gap-2 text-sm font-bold sm:flex"><Icon name="home" size={17}/><span className="text-muted">我的工作區</span><Icon name="right" size={14}/>{nav.find(item => item.id === active)?.label}</span>
          <label className="flex min-w-0 items-center gap-2 rounded-[9px] border border-line bg-white px-2.5 text-ink"><Icon name="calendar" size={17}/><span className="sr-only">檢視月份</span>
            <input className="min-h-11 min-w-0 max-w-full bg-transparent text-sm font-semibold" type="month" value={month} onClick={() => track('month_picker_click')} onChange={event => { if (monthValid(event.target.value)) setMonth(event.target.value) }} />
          </label>
        </div>
      </header>
      <div className="mx-auto max-w-[1450px] space-y-5 px-4 pt-5 pb-7 sm:px-7 sm:pt-7 lg:px-8">
        <section id="overview" className="relative isolate min-h-[190px] scroll-mt-4 overflow-hidden rounded-[19px] border border-[#eaddcf] bg-[#f5ecdf] px-5 py-5 sm:px-7 sm:py-6">
          <HeroArt/>
          <div className="relative sm:max-w-[65%]">
            <p className="mb-1.5 flex items-center gap-2 text-sm font-bold tracking-[.08em] text-rust"><Icon name="spark" size={15}/> 你的日常理財工具</p>
            <h1 className="text-[clamp(1.9rem,4vw,2.65rem)] leading-tight font-bold tracking-[-.045em]">日常預算規劃器</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">掌握每一筆收支，讓存錢目標一步步實現。</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button className={primary} onClick={newEntry}><Icon name="plus" size={19}/>新增紀錄</button>
              <a href="#budget" className="inline-flex min-h-11 items-center gap-1.5 rounded-[9px] px-2.5 text-sm font-bold hover:bg-[#eee1d1]" onClick={() => track('set_budget_click')}>設定每月預算<Icon name="right" size={15}/></a>
            </div>
          </div>
        </section>

        {storageError && <p role="alert" className="rounded-lg border border-rust bg-white p-3 text-sm text-rust">無法寫入瀏覽器儲存空間，重新整理後可能遺失變更。</p>}
        <div className="sr-only" role="status">{notice}</div>
        <section aria-label="每月財務摘要">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">{month === current ? '本月概況' : '每月概況'}</h2><span className="rounded-full border border-line bg-white px-3 py-1 text-sm font-medium text-muted">{monthLabel(month)}</span></div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 min-[1160px]:grid-cols-4">
            <Measure label="總收入" value={money(summary.income)} text="月收入與收入紀錄" icon="up" color="bg-[#e8efe8] text-[#355a45]" />
            <Measure label="總支出" value={money(summary.expense)} text="固定、日常及記帳支出" icon="down" color="bg-[#f5e6df] text-rust" />
            <Measure label="剩餘預算" value={money(summary.balance)} text={summary.balance < 0 ? '支出已超過收入' : '總收入扣除總支出'} icon="wallet" color="bg-[#e7eef3] text-ink" negative={summary.balance < 0} />
            <Measure label="存錢進度" value={`${Number(goal.percent.toFixed(1))}%`} text={goal.target ? `目標 ${money(goal.target)}` : '尚未設定存錢目標'} icon="target" color="bg-[#f6eddb] text-[#785524]" />
          </div>
        </section>

        <div className="grid items-stretch gap-5 xl:grid-cols-[1.2fr_1fr]">
          <Breakdown summary={summary} />
          <BudgetPanel budget={budget} summary={summary} change={(key, value) => setData(previous => ({ ...previous, months: { ...previous.months, [month]: { ...(previous.months[month] || emptyBudget), [key]: value } } }))}/>
          <section id="records" className={`${panel} scroll-mt-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3"><PanelHeading icon="list" color="bg-[#e8eef2] text-ink" title="收支紀錄" detail="管理當月每一筆收入和支出" /><button className={secondary} onClick={newEntry}><Icon name="plus" size={17}/>新增紀錄</button></div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><p className={muted}>共 {visible.length} 筆紀錄</p><select aria-label="篩選收支紀錄" className={`${control} w-auto`} value={filter} onClick={() => track('record_filter_click')} onChange={event => setFilter(event.target.value)}><option value="all">所有分類</option><option value="income">收入</option><option value="expense">所有支出</option>{categories.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
            {!visible.length ? <div className="mt-3 grid justify-items-center gap-2 rounded-xl border border-dashed border-line bg-[#faf9f6] p-6 text-center"><Badge icon="receipt" color="bg-[#eeeae2] text-ink" /><p className="text-sm font-bold">{summary.records.length ? '沒有符合篩選的紀錄' : '本月還沒有收支紀錄'}</p><p className={muted}>{summary.records.length ? '試試其他分類。' : '從新增第一筆收入或支出開始吧。'}</p></div> :
              <ul className="mt-2 divide-y divide-line">{visible.map(entry => <li key={entry.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 py-2">
                <div className="min-w-0"><p className="break-words text-sm font-bold">{entry.name}</p><p className={muted}>{entry.date.replaceAll('-', '/')} · {entry.kind === 'income' ? '收入' : categories.find(item => item.id === entry.category)?.label}</p></div>
                <p className={`max-w-[10rem] break-all text-right text-sm font-bold tabular-nums ${entry.kind === 'expense' ? 'text-rust' : 'text-[#355a45]'}`}>{entry.kind === 'expense' ? '−' : '+'}{money(entry.amount)}</p>
                <div className="col-span-2 flex justify-end gap-1"><button aria-label={`編輯 ${entry.name}`} onClick={() => { track('edit_record_click'); setNotice(''); setEditor({ entry }) }} className="grid size-11 place-items-center rounded-lg hover:bg-paper"><Icon name="edit" size={17}/></button><button aria-label={`刪除 ${entry.name}`} onClick={() => { track('delete_record_click'); setNotice(''); setDeleting(entry) }} className="grid size-11 place-items-center rounded-lg text-rust hover:bg-[#f5e6df]"><Icon name="trash" size={17}/></button></div>
              </li>)}</ul>}
          </section>
          <Savings goal={data.goal || emptyGoal} change={newGoal => setData(previous => ({ ...previous, goal: newGoal }))} month={current}/>
        </div>
        <footer className={`flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 ${muted}`}><span className="flex items-center gap-2"><Icon name="shield" size={17}/>收支與存款資料僅儲存於此瀏覽器</span><span>金額皆以新台幣（TWD）計算</span></footer>
      </div>
    </main>
    {editor && <EntryEditor entry={editor.entry} month={month} close={() => setEditor(null)} save={save}/>}
    {deleting && <Modal title="刪除紀錄？" close={() => setDeleting(null)}>
      <p className={`${muted} break-words`}>「{deleting.name}」將從收支紀錄中移除，這個動作無法復原。</p>
      <div className="mt-5 flex justify-end gap-2"><button autoFocus className={secondary} onClick={() => setDeleting(null)}>取消</button><button className={`${primary} bg-rust hover:bg-[#793b29]`} onClick={() => {
        setData(previous => ({ ...previous, records: previous.records.filter(record => record.id !== deleting.id) }))
        setDeleting(null)
        setNotice('已刪除紀錄。')
        requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('#records button')?.focus())
      }}>確認刪除</button></div>
    </Modal>}
  </div>
}
