function formatCurrency(value) {
  return new Intl.NumberFormat('cs-CZ', {
    style: 'currency',
    currency: 'CZK',
  }).format(value)
}

function generateId() {
  return crypto.randomUUID()
}

function getTypeLabel(type) {
  return (
    budgetTypes.find((t) => t.value === type)?.label || ''
  )
}

function getTypeInfo(type) {
  return budgetTypes.find((t) => t.value === type)
}

function getMonthFromDate(date) {
  return date.slice(0, 7)
}

function isExpense(item) {
  return item.type === 'expense'
}

function isIncome(item) {
  return item.type === 'income'
}

function getAmountColor(item) {
  return isExpense(item)
    ? '#dc2626'
    : '#16a34a'
}

function calculatePercent(part, total) {
  if (!total) return 0
  return Math.round((part / total) * 100)
}
function typeConfig(value) {
  return budgetTypes.find(
    type => type.value === value
  ) || budgetTypes[0]
}