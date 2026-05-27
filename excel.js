function exportCsv(itemsToExport, fileName, title) {
  const totals = calculateTotals(itemsToExport)

  const rows = [
    [title],
    [],
    ['Souhrn'],
    ['Příjmy', totals.income],
    ['Výdaje', totals.expenses],
    ['Zůstatek', totals.balance],
    [],
    ['Datum', 'Název', 'Typ', 'Kategorie', 'Druh', 'Částka', 'Poznámka'],

    ...itemsToExport.map(item => [
      item.date || '',
      item.title || '',
      item.type === 'income' ? 'Příjem' : 'Výdaj',
      item.category || '',
      typeConfig(item.budget_type).label,
      Number(item.amount || 0),
      item.note || '',
    ]),
  ]

  const csv = rows
    .map(row =>
      row
        .map(value => {
          const text = String(value ?? '').replaceAll('"', '""')
          return `"${text}"`
        })
        .join(';')
    )
    .join('\n')

  downloadFile(
    '\uFEFF' + csv,
    fileName,
    'text/csv;charset=utf-8;'
  )
}

function exportStyledExcel(itemsToExport, fileName, title) {
  const totals = calculateTotals(itemsToExport)
  const summary = categorySummary(itemsToExport)

  const html = `
    <html>
      <head>
        <meta charset="UTF-8">

        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
          }

          h1 {
            color: #4f46e5;
          }

          h2 {
            margin-top: 30px;
            color: #111827;
          }

          table {
            border-collapse: collapse;
            width: 100%;
            margin-top: 15px;
          }

          th, td {
            border: 1px solid #ddd;
            padding: 10px;
            text-align: left;
          }

          th {
            background: #4f46e5;
            color: white;
          }

          .stats {
            margin-bottom: 30px;
          }

          .card {
            display: inline-block;
            width: 220px;
            padding: 18px;
            margin-right: 14px;
            border-radius: 12px;
            background: #f5f7fb;
            border: 1px solid #ddd;
          }

          .income {
            color: #16a34a;
            font-weight: bold;
          }

          .expense {
            color: #dc2626;
            font-weight: bold;
          }

          .positive {
            color: #16a34a;
          }

          .negative {
            color: #dc2626;
          }

          .chart-row {
            margin-bottom: 16px;
          }

          .chart-label {
            margin-bottom: 6px;
            font-weight: bold;
          }

          .bar-bg {
            width: 100%;
            height: 24px;
            background: #e5e7eb;
            border-radius: 999px;
            overflow: hidden;
          }

          .bar-fill {
            height: 100%;
            background: #4f46e5;
          }
        </style>
      </head>

      <body>
        <h1>${title}</h1>

        <div class="stats">
          <div class="card">
            <div>Příjmy</div>
            <h2 class="income">${formatCurrency(totals.income)}</h2>
          </div>

          <div class="card">
            <div>Výdaje</div>
            <h2 class="expense">${formatCurrency(totals.expenses)}</h2>
          </div>

          <div class="card">
            <div>Zůstatek</div>
            <h2 class="${totals.balance >= 0 ? 'positive' : 'negative'}">
              ${formatCurrency(totals.balance)}
            </h2>
          </div>
        </div>

        <h2>Výdaje podle kategorií</h2>

        ${summary.map(item => `
          <div class="chart-row">
            <div class="chart-label">
              ${item.category} — ${formatCurrency(item.amount)} (${item.percent}%)
            </div>

            <div class="bar-bg">
              <div
                class="bar-fill"
                style="width:${item.percent}%"
              ></div>
            </div>
          </div>
        `).join('')}

        <h2>Položky</h2>

        <table>
          <thead>
            <tr>
              <th>Datum</th>
              <th>Název</th>
              <th>Typ</th>
              <th>Kategorie</th>
              <th>Druh</th>
              <th>Částka</th>
              <th>Poznámka</th>
            </tr>
          </thead>

          <tbody>
            ${itemsToExport.map(item => `
              <tr>
                <td>${item.date || ''}</td>
                <td>${item.title || ''}</td>
                <td>${item.type === 'income' ? 'Příjem' : 'Výdaj'}</td>
                <td>${item.category || ''}</td>
                <td>${typeConfig(item.budget_type).label}</td>

                <td class="${item.type}">
                  ${item.type === 'income' ? '+' : '-'}
                  ${formatCurrency(item.amount)}
                </td>

                <td>${item.note || ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
    </html>
  `

  downloadFile(
    html,
    fileName,
    'application/vnd.ms-excel'
  )
}

function downloadFile(content, fileName, type) {
  const blob = new Blob(
    [content],
    { type }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}