let items = loadItems()

let selectedMonth = currentMonth
let selectedType = 'all'
let searchText = ''
let editingId = null

const app = document.getElementById('app')

function filteredItems() {
  return items.filter(item => {
    const monthOk = String(item.date || '').startsWith(selectedMonth)

    const typeOk =
      selectedType === 'all' ||
      item.type === selectedType

    const text = `
      ${item.title || ''}
      ${item.category || ''}
      ${item.note || ''}
      ${typeConfig(item.budget_type).label || ''}
    `.toLowerCase()

    return (
      monthOk &&
      typeOk &&
      text.includes(searchText.toLowerCase())
    )
  })
}

function pieGradient(summary) {
  if (summary.length === 0) {
    return '#e5e7eb'
  }

  let start = 0

  return `conic-gradient(
    ${summary.map((item, index) => {
      const end = start + item.percent

      const segment =
        `${chartColors[index % chartColors.length]}
        ${start}% ${end}%`

      start = end

      return segment
    }).join(',')}
  )`
}

function renderPieChart(list) {
  const summary = categorySummary(list)

  const total = summary.reduce(
    (sum, item) => sum + item.amount,
    0
  )

  if (summary.length === 0 || total <= 0) {
    return ''
  }

  return `
    <section class="form">

      <h2>Výdaje</h2>

      <div
        class="pie-chart"
        style="background:${pieGradient(summary)}"
      >

        <div class="pie-hole">
          <strong>
            ${formatCurrency(total)}
          </strong>

          <span>celkem</span>
        </div>

      </div>

      <div class="legend">

        ${summary.map((item, index) => `
          <div class="legend-item">

            <div class="legend-left">

              <div
                class="color-dot"
                style="
                  background:
                  ${chartColors[index % chartColors.length]}
                "
              ></div>

              <span>${item.category}</span>

            </div>

            <strong>${item.percent}%</strong>

          </div>
        `).join('')}

      </div>

    </section>
  `
}

function renderCategorySummary(list) {
  const summary = categorySummary(list)

  if (summary.length === 0) {
    return `
      <section class="form">
        <h2>Výdaje podle kategorií</h2>

        <div class="empty">
          Zatím nejsou žádné výdaje.
        </div>
      </section>
    `
  }

  return `
    <section class="form">

      <h2>Výdaje podle kategorií</h2>

      ${summary.map(item => `
        <div class="category-row">

          <div class="category-head">
            <strong>${item.category}</strong>

            <span>
              ${formatCurrency(item.amount)}
              ·
              ${item.percent} %
            </span>
          </div>

          <div class="bar">
            <div style="width:${item.percent}%"></div>
          </div>

        </div>
      `).join('')}

    </section>
  `
}

function renderLimits(list) {
  const expenses = list.filter(
    item => item.type === 'expense'
  )

  const grouped = {}

  expenses.forEach(item => {
    const category = item.category || 'Ostatní'

    grouped[category] =
      (grouped[category] || 0) +
      Number(item.amount || 0)
  })

  const rows = Object.entries(grouped)

  if (rows.length === 0) return ''

  return `
    <section class="limit-card">

      <h2>Rozpočtové limity</h2>

      ${rows.map(([category, amount]) => {

        const limit =
          limits[category] || 5000

        const percent = Math.min(
          Math.round((amount / limit) * 100),
          100
        )

        let status = ''

        if (percent >= 100) {
          status = 'danger'
        } else if (percent >= 80) {
          status = 'warning'
        }

        return `
          <div class="limit-row">

            <div class="limit-header">

              <strong>${category}</strong>

              <span>
                ${formatCurrency(amount)}
                /
                ${formatCurrency(limit)}
              </span>

            </div>

            <div class="limit-bar">

              <div
                class="limit-fill ${status}"
                style="width:${percent}%"
              ></div>

            </div>

          </div>
        `
      }).join('')}

    </section>
  `
}

function renderMonthlySummary() {
  const summary = monthlySummary(items)

  if (summary.length === 0) {
    return `
      <section class="form">
        <h2>Měsíční historie</h2>

        <div class="empty">
          Zatím nejsou dostupná data.
        </div>
      </section>
    `
  }

  return `
    <section class="form">

      <h2>Měsíční historie</h2>

      ${summary.map(month => `
        <div class="month-row">

          <div>

            <strong>${month.month}</strong>

            <div class="meta">
              Příjmy:
              ${formatCurrency(month.income)}

              ·

              Výdaje:
              ${formatCurrency(month.expenses)}
            </div>

          </div>

          <strong
            class="${
              month.balance >= 0
                ? 'positive'
                : 'negative'
            }"
          >
            ${formatCurrency(month.balance)}
          </strong>

        </div>
      `).join('')}

    </section>
  `
}

function render() {
  const visibleItems = filteredItems()

  const totals =
    calculateTotals(visibleItems)

  const editingItem = items.find(
    item => item.id === editingId
  )

  app.innerHTML = `
    <div class="container">

      <h1>Offline domácí rozpočet</h1>
      <button
  id="installButton"
  type="button"
  style="display:none; margin-bottom:20px;"
  onclick="installApp()"
>
  Instalovat aplikaci
</button>

      <div class="stats">

        <div class="card">
          <span>Příjmy</span>

          <strong>
            ${formatCurrency(totals.income)}
          </strong>
        </div>

        <div class="card">
          <span>Výdaje</span>

          <strong>
            ${formatCurrency(totals.expenses)}
          </strong>
        </div>

        <div class="card">
          <span>Zůstatek</span>

          <strong>
            ${formatCurrency(totals.balance)}
          </strong>
        </div>

      </div>

      <form id="budgetForm" class="form">

        <input
          type="text"
          id="title"
          placeholder="Název položky"
          required
        >

        <input
          type="number"
          id="amount"
          placeholder="Částka"
          required
        >

        <input
          type="date"
          id="date"
          required
        >

        <input
          type="text"
          id="note"
          placeholder="Poznámka"
        >

        <select id="budget_type"></select>

        <select id="category"></select>

        <button type="submit">
          ${
            editingItem
              ? 'Uložit změny'
              : 'Přidat položku'
          }
        </button>

        ${
          editingItem
            ? `
              <button
                type="button"
                class="cancel-btn"
                onclick="cancelEdit()"
              >
                Zrušit úpravu
              </button>
            `
            : ''
        }

      </form>

      <section class="form">

        <input
          type="month"
          id="monthFilter"
          value="${selectedMonth}"
        >

        <select id="typeFilter">

          <option value="all">
            Všechny položky
          </option>

          <option value="income">
            Jen příjmy
          </option>

          <option value="expense">
            Jen výdaje
          </option>

        </select>

        <input
          type="text"
          id="searchInput"
          placeholder="
            Hledat podle názvu,
            kategorie nebo poznámky
          "
          value="${searchText}"
        >

      </section>

      <section class="form">

        <h2>Export a záloha</h2>

        <button
          type="button"
          onclick="
            exportCsv(
              filteredItems(),
              'rodinny-rozpocet-${selectedMonth}.csv',
              'Rodinný rozpočet ${selectedMonth}'
            )
          "
        >
          Exportovat měsíc CSV
        </button>

        <button
          type="button"
          onclick="
            exportStyledExcel(
              filteredItems(),
              'rodinny-rozpocet-${selectedMonth}.xls',
              'Rodinný rozpočet ${selectedMonth}'
            )
          "
        >
          Barevný export Excel
        </button>

        <button
          type="button"
          onclick="exportBackup(items)"
        >
          Stáhnout zálohu dat
        </button>

        <input
          type="file"
          id="backupInput"
          accept=".json"
          style="display:none"
          onchange="
            importBackupFile(
              this.files[0],
              function(newItems) {
                items = newItems
                render()
              }
            )
          "
        >

        <button
          type="button"
          class="cancel-btn"
          onclick="
            document
              .getElementById('backupInput')
              .click()
          "
        >
          Obnovit data ze zálohy
        </button>

      </section>

      ${renderCategorySummary(visibleItems)}

      ${renderPieChart(visibleItems)}

      ${renderLimits(visibleItems)}

      ${renderMonthlySummary()}

      <div class="items">

        ${
          visibleItems.length === 0
            ? `
              <div class="empty">
                Žádné položky
                pro vybraný filtr.
              </div>
            `
            : visibleItems.map(item => `
              <div
                class="item"
                style="
                  border-left:
                  6px solid
                  ${
                    typeColors[item.budget_type]
                    || '#4f46e5'
                  }
                "
              >

                <div class="item-left">

                  <strong>
                    ${item.title}
                  </strong>

                  <div class="meta">
                    📅 ${item.date || '-'}
                  </div>

                  <div class="meta">
                    📂 ${item.category || '-'}
                  </div>

                  <div class="meta">
                    🏷️
                    ${
                      typeConfig(
                        item.budget_type
                      ).label
                    }
                  </div>

                  ${
                    item.note
                      ? `
                        <div class="note">
                          📝 ${item.note}
                        </div>
                      `
                      : ''
                  }

                </div>

                <div class="item-right">

                  <strong>
                    ${
                      item.type === 'income'
                        ? '+'
                        : '-'
                    }

                    ${formatCurrency(item.amount)}
                  </strong>

                  <button
                    onclick="
                      startEdit('${item.id}')
                    "
                  >
                    Upravit
                  </button>

                  <button
                    class="delete-btn"
                    onclick="
                      removeItem('${item.id}')
                    "
                  >
                    Smazat
                  </button>

                </div>

              </div>
            `).join('')
        }

      </div>

    </div>
  `

  setupForm(editingItem)

  setupFilters()
}

function setupForm(editingItem) {
  const form =
    document.getElementById('budgetForm')

  const titleInput =
    document.getElementById('title')

  const amountInput =
    document.getElementById('amount')

  const dateInput =
    document.getElementById('date')

  const noteInput =
    document.getElementById('note')

  const typeSelect =
    document.getElementById('budget_type')

  const categorySelect =
    document.getElementById('category')

  typeSelect.innerHTML =
    budgetTypes.map(type => `
      <option value="${type.value}">
        ${type.label}
      </option>
    `).join('')

  if (editingItem) {
    titleInput.value =
      editingItem.title || ''

    amountInput.value =
      editingItem.amount || ''

    dateInput.value =
      editingItem.date || today

    noteInput.value =
      editingItem.note || ''

    typeSelect.value =
      editingItem.budget_type
  } else {
    dateInput.value = today
  }

  function updateCategories() {
    const selected =
      typeConfig(typeSelect.value)

    const list =
      selected.type === 'income'
        ? categories.income
        : categories.expense

    categorySelect.innerHTML =
      list.map(category => `
        <option value="${category}">
          ${category}
        </option>
      `).join('')

    if (
      editingItem &&
      categories[selected.type]
        .includes(editingItem.category)
    ) {
      categorySelect.value =
        editingItem.category
    }
  }

  updateCategories()

  typeSelect.addEventListener(
    'change',
    updateCategories
  )

  form.addEventListener(
    'submit',
    event => {
      event.preventDefault()

      const selected =
        typeConfig(typeSelect.value)

      const payload = {
        title:
          titleInput.value.trim(),

        amount:
          Number(amountInput.value),

        date:
          dateInput.value,

        note:
          noteInput.value.trim(),

        budget_type:
          typeSelect.value,

        category:
          categorySelect.value,

        type:
          selected.type,
      }

      if (editingId) {

        items = items.map(item =>
          item.id === editingId
            ? {
                ...item,
                ...payload,
              }
            : item
        )

        editingId = null

      } else {

        items.unshift({
          id: generateId(),
          ...payload,
        })

      }

      saveItems(items)

      render()
    }
  )
}

function setupFilters() {
  const monthFilter =
    document.getElementById('monthFilter')

  const typeFilter =
    document.getElementById('typeFilter')

  const searchInput =
    document.getElementById('searchInput')

  monthFilter.addEventListener(
    'change',
    event => {
      selectedMonth =
        event.target.value

      render()
    }
  )

  typeFilter.value = selectedType

  typeFilter.addEventListener(
    'change',
    event => {
      selectedType =
        event.target.value

      render()
    }
  )

  searchInput.addEventListener(
    'input',
    event => {
      searchText =
        event.target.value

      render()
    }
  )
}

function startEdit(id) {
  editingId = id

  render()

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

function cancelEdit() {
  editingId = null
  render()
}

function removeItem(id) {
  if (
    !confirm(
      'Opravdu smazat položku?'
    )
  ) return

  items = items.filter(
    item => item.id !== id
  )

  if (editingId === id) {
    editingId = null
  }

  saveItems(items)

  render()
}

render()