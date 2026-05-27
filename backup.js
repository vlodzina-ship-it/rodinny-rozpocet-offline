function exportBackup(items) {
  const backup = {
    app: 'Rodinný rozpočet',
    version: '1.0',
    createdAt: new Date().toISOString(),
    items,
  }

  const content = JSON.stringify(backup, null, 2)

  const blob = new Blob(
    [content],
    { type: 'application/json' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `zaloha-rodinny-rozpocet-${new Date().toISOString().slice(0, 10)}.json`

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}

function importBackupFile(file, onSuccess) {
  const reader = new FileReader()

  reader.onload = function () {
    try {
      const data = JSON.parse(reader.result)

      const importedItems = Array.isArray(data)
        ? data
        : data.items

      if (!Array.isArray(importedItems)) {
        alert('Soubor neobsahuje platnou zálohu.')
        return
      }

      const confirmed = confirm(
        'Opravdu chceš obnovit data ze zálohy? Aktuální data budou nahrazena.'
      )

      if (!confirmed) return

      saveItems(importedItems)

      if (typeof onSuccess === 'function') {
        onSuccess(importedItems)
      }

      alert('Data byla úspěšně obnovena ze zálohy.')
    } catch (error) {
      alert('Zálohu se nepodařilo načíst.')
    }
  }

  reader.readAsText(file)
}