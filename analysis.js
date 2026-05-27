function typeConfig(value) {
  return budgetTypes.find(type => type.value === value) || budgetTypes[2]
}

function calculateTotals(list) {
  const income = list
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const expenses = list
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  return {
    income,
    expenses,
    balance: income - expenses,
  }
}

function categorySummary(list) {
  const expenses = list.filter(item => item.type === 'expense')
  const total = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const summary = {}

  expenses.forEach(item => {
    const category = item.category || 'Ostatní'
    summary[category] = (summary[category] || 0) + Number(item.amount || 0)
  })

  return Object.entries(summary)
    .map(([category, amount]) => ({
      category,
      amount,
      percent: total > 0 ? Math.round((amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
}

function monthlySummary(items) {
  const grouped = {}

  items.forEach(item => {
    const month = String(item.date || '').slice(0, 7)
    if (!month) return

    if (!grouped[month]) {
      grouped[month] = []
    }

    grouped[month].push(item)
  })

  return Object.entries(grouped)
    .map(([month, list]) => {
      const totals = calculateTotals(list)

      return {
        month,
        income: totals.income,
        expenses: totals.expenses,
        balance: totals.balance,
      }
    })
    .sort((a, b) => b.month.localeCompare(a.month))
}
function calculateTotals(list) {
  const income = list
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const expenses = list
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  return {
    income,
    expenses,
    balance: income - expenses,
  }
}