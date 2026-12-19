export const categories = [
  { id: 'food', label: '餐飲', color: '#b76548' },
  { id: 'transit', label: '交通', color: '#55758d' },
  { id: 'fun', label: '娛樂', color: '#809582' },
  { id: 'shopping', label: '購物', color: '#d0a35d' },
  { id: 'other', label: '其他', color: '#a58b9e' },
] as const

export type Category = typeof categories[number]['id']
export type Entry = { id: string; kind: 'income' | 'expense'; name: string; category: Category; amount: number; date: string }
export type Budget = { income: string; fixed: string; daily: string }
export type Goal = { target: string; saved: string; end: string }
export type Data = { months: Record<string, Budget>; goal: Goal; records: Entry[] }
export const emptyBudget: Budget = { income: '', fixed: '', daily: '' }
export const emptyGoal: Goal = { target: '', saved: '', end: '' }
export const storageKey = 'daily-budget-planner-v1'
const format = new Intl.NumberFormat('zh-TW')
export const money = (value: number) => `${value < 0 ? '−' : ''}NT$${format.format(Math.abs(value))}`
export const amountValid = (value: string) => /^\d{0,10}$/.test(value)
const amount = (value: string) => amountValid(value) ? Number(value) : 0
export const monthValid = (value: string) => /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value)
export const dateValid = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && monthValid(value.slice(0, 7)) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
export const dateKey = (date = new Date()) => `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const monthLabel = (month: string) => `${Number(month.slice(0, 4))} 年 ${Number(month.slice(5))} 月`

export function summarize(data: Data, month: string) {
  const base = data.months[month] || emptyBudget
  const records = data.records.filter(record => record.date.slice(0, 7) === month).sort((a, b) => b.date.localeCompare(a.date))
  const byCategory: Record<Category, number> = { food: 0, transit: 0, fun: 0, shopping: 0, other: amount(base.fixed) + amount(base.daily) }
  let income = amount(base.income)
  for (const entry of records) {
    if (entry.kind === 'income') income += entry.amount
    else byCategory[entry.category] += entry.amount
  }
  const expense = Object.values(byCategory).reduce((total, value) => total + value, 0)
  return { income, expense, balance: income - expense, byCategory, records }
}

export function goalSummary(goal: Goal, from: string) {
  const target = amount(goal.target)
  const saved = amount(goal.saved)
  const remaining = Math.max(0, target - saved)
  const months = monthValid(goal.end) ? Math.max(0, (Number(goal.end.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + Number(goal.end.slice(5)) - Number(from.slice(5)) + 1) : 0
  return { target, remaining, months, percent: target && amountValid(goal.saved) ? Math.min(100, saved / target * 100) : 0, monthly: target && months && amountValid(goal.saved) ? Math.ceil(remaining / months) : null }
}

export function readData(): Data {
  const fresh: Data = { months: {}, goal: emptyGoal, records: [] }
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (!parsed || typeof parsed !== 'object') return fresh
    const str = (value: unknown) => typeof value === 'string' ? value : ''
    for (const [month, fields] of Object.entries(parsed.months || {})) {
      if (!monthValid(month) || !fields || typeof fields !== 'object') continue
      const budget = fields as Partial<Budget>
      fresh.months[month] = { income: str(budget.income), fixed: str(budget.fixed), daily: str(budget.daily) }
    }
    if (parsed.goal && typeof parsed.goal === 'object') {
      fresh.goal = { target: str(parsed.goal.target), saved: str(parsed.goal.saved), end: monthValid(str(parsed.goal.end)) ? parsed.goal.end : '' }
    }
    if (Array.isArray(parsed.records)) fresh.records = parsed.records.filter((record: Entry) => record && typeof record.id === 'string' && typeof record.name === 'string' && typeof record.date === 'string' && dateValid(record.date) && Number.isSafeInteger(record.amount) && record.amount > 0 && (record.kind === 'income' || (record.kind === 'expense' && categories.some(item => item.id === record.category))))
  } catch { /* A blocked store or invalid JSON starts with an empty budget. */ }
  return fresh
}
