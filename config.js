const STORAGE_KEY = 'rodinny-rozpocet-data'

const today = new Date().toISOString().slice(0, 10)
const currentMonth = today.slice(0, 7)

const budgetTypes = [
  { value: 'regular_income', label: 'Pravidelný příjem', type: 'income' },
  { value: 'irregular_income', label: 'Nepravidelný příjem', type: 'income' },
  { value: 'fixed_expense', label: 'Pevný výdaj', type: 'expense' },
  { value: 'controllable_expense', label: 'Kontrolovatelný výdaj', type: 'expense' },
  { value: 'extra_expense', label: 'Mimořádný výdaj', type: 'expense' },
  { value: 'reserve_fund', label: 'Rezerva', type: 'expense' },
]

const typeColors = {
  regular_income: '#16a34a',
  irregular_income: '#22c55e',
  fixed_expense: '#ef4444',
  controllable_expense: '#f59e0b',
  extra_expense: '#dc2626',
  reserve_fund: '#3b82f6',
}

const chartColors = [
  '#4f46e5',
  '#ef4444',
  '#22c55e',
  '#f59e0b',
  '#06b6d4',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
]

const categories = {
  income: ['Mzda', 'Podnikání', 'Dávky', 'Důchod', 'Pronájem', 'Ostatní'],

  expense: [
    'Bydlení',
    'Energie',
    'Jídlo',
    'Doprava',
    'Pojištění',
    'Telefon',
    'Internet',
    'Zdraví',
    'Děti',
    'Auto',
    'Zábava',
    'Rezerva',
    'Ostatní',
  ],
}

const limits = {
  Bydlení: 15000,
  Energie: 7000,
  Jídlo: 10000,
  Doprava: 5000,
  Pojištění: 7000,
  Telefon: 1500,
  Internet: 1000,
  Zdraví: 3000,
  Děti: 6000,
  Auto: 5000,
  Zábava: 3000,
  Rezerva: 5000,
  Ostatní: 5000,
}