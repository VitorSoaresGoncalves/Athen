import type { Page } from '@playwright/test'

export async function installGoogle(page: Page) {
  await page.addInitScript(() => {
    let callback: (response: { credential: string }) => void = () => {}
    window.google = { accounts: { id: {
      initialize: options => { callback = options.callback },
      renderButton: (element, options) => {
        element.replaceChildren()
        const button = document.createElement('button')
        button.textContent = options.text === 'signup_with' ? 'Cadastrar com Google' : 'Entrar com Google'
        button.type = 'button'
        button.onclick = () => callback({ credential: 'fixture-google-token' })
        element.appendChild(button)
      },
    } } }
  })
}
