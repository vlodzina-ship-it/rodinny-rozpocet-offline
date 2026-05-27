let deferredInstallPrompt = null

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  deferredInstallPrompt = event

  const installButton = document.getElementById('installButton')

  if (installButton) {
    installButton.style.display = 'block'
  }
})

function installApp() {
  if (!deferredInstallPrompt) {
    alert('Instalace zatím není dostupná. Zkus aplikaci otevřít přes http://127.0.0.1:5500 a chvíli počkat.')
    return
  }

  deferredInstallPrompt.prompt()

  deferredInstallPrompt.userChoice.then(() => {
    deferredInstallPrompt = null

    const installButton = document.getElementById('installButton')

    if (installButton) {
      installButton.style.display = 'none'
    }
  })
}