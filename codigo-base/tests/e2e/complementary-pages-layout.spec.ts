import { expect, test, type Page } from '@playwright/test'
import { installPlatform } from './support/platform'

const viewports = [
  { width: 320, height: 480 },
  { width: 844, height: 390 },
  { width: 1024, height: 360 },
  { width: 1280, height: 720 },
]

async function expectReachableContent(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => window.scrollTo(0, 0))
  const needsScroll = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight + 1)
  if (needsScroll) {
    const viewport = page.viewportSize()!
    await page.mouse.move(viewport.width - 5, viewport.height / 2)
    await page.mouse.wheel(0, viewport.height)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  }
  const issues = await page.evaluate(() => {
    const problems: string[] = []
    window.scrollTo(0, 0)
    const visible = (element: Element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden'
    const describe = (element: Element) => `${element.tagName}: ${element.textContent?.trim().slice(0, 65)}`
    // Measure actual text as well as boxes: overflow-x:hidden can conceal a cut word.
    const walker = document.createTreeWalker(document.querySelector('#root')!, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (!node.textContent?.trim() || !node.parentElement || !visible(node.parentElement) || node.parentElement.closest('[aria-hidden="true"]')) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const rect of range.getClientRects()) {
        if (rect.width > 0 && (rect.left < -1 || rect.right > window.innerWidth + 1)) problems.push(`Texto cortado: ${node.textContent.slice(0, 65)}`)
      }
    }
    const targets = document.querySelectorAll('h1, h2, h3, p, a, button, input, select, summary, dt, dd, footer')
    for (const element of targets) {
      if (!visible(element) || element.closest('[aria-hidden="true"]')) continue
      element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
      const rect = element.getBoundingClientRect()
      const header = document.querySelector('.home-header')
      const coveredTop = header && !header.contains(element) ? Math.max(0, header.getBoundingClientRect().bottom) : 0
      if (rect.left < -1 || rect.right > window.innerWidth + 1) problems.push(`Largura: ${describe(element)}`)
      // Long paragraphs may span several screens; small controls must fit entirely.
      if (rect.bottom <= coveredTop || rect.top >= window.innerHeight || (rect.height <= window.innerHeight - coveredTop && (rect.top < coveredTop - 1 || rect.bottom > window.innerHeight + 1))) problems.push(`Não alcançável: ${describe(element)}`)
      // An ancestor with overflow:hidden may prevent access despite scrollIntoView.
      for (let ancestor = element.parentElement; ancestor && ancestor.id !== 'root'; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor)
        if (!['hidden', 'clip'].includes(style.overflowY)) continue
        const bounds = ancestor.getBoundingClientRect()
        if (rect.top < bounds.top - 1 || rect.bottom > bounds.bottom + 1) problems.push(`Corte vertical em ${ancestor.className}: ${describe(element)}`)
      }
    }
    window.scrollTo(0, 0)
    return [...new Set(problems)]
  })
  expect(issues).toEqual([])
}

for (const viewport of viewports) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport })
    test.beforeEach(async ({ page }) => { await installPlatform(page, false) })

    test('formulários e páginas de erro permitem alcançar todo o conteúdo', async ({ page }) => {
      for (const path of ['/login-page', '/register-page', '/dashboard', '/acesso-negado', '/erro', '/manutencao', `/inexistente?origem=${'rota-longa-'.repeat(35)}`]) {
        await test.step(path.split('?')[0], async () => {
          await page.goto(path)
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
          await expectReachableContent(page)
        })
      }
    })

    test('páginas informativas e índices não cortam textos ou controles', async ({ page }) => {
      for (const path of ['/sobre', '/ajuda', '/termos', '/privacidade']) {
        await test.step(path, async () => {
          await page.goto(path)
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
          if (path === '/ajuda') await page.locator('details').evaluateAll(elements => elements.forEach(element => { element.setAttribute('open', '') }))
          await expectReachableContent(page)
          if (viewport.width < 768) {
            await page.getByRole('button', { name: 'Menu', exact: true }).click()
            await expectReachableContent(page)
          }
        })
      }
    })
  })
}

test('mensagens longas e confirmação do cadastro cabem em tela estreita', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 })
  const backend = await installPlatform(page, false)
  const message = `Serviço indisponível: ${'referencia'.repeat(35)}`
  backend.on('token', () => ({ status: 400, data: { msg: message } }))
  backend.on('signup', () => ({ status: 422, data: { msg: message } }))
  for (const route of ['/login-page', '/register-page']) {
    await page.goto(route)
    await page.getByLabel('E-mail', { exact: true }).fill('nova@example.test')
    await page.getByLabel('Senha', { exact: true }).fill('senha-123')
    if (route === '/register-page') {
      await page.getByLabel('Cargo', { exact: true }).selectOption('student')
      await page.getByLabel('Nome de usuário', { exact: true }).fill('nova_aluna')
    }
    await page.getByRole('button', { name: route === '/login-page' ? 'Entrar' : 'Cadastrar', exact: true }).click()
    await expect(page.getByText(/Falha no (login|cadastro)/)).toBeVisible()
    await expectReachableContent(page)
  }
  backend.on('signup', () => ({ data: { user: { id: backend.user.id }, session: null } }))
  await page.getByRole('button', { name: 'Cadastrar', exact: true }).click()
  await expect(page.getByText('Cadastro realizado com sucesso!')).toBeVisible()
  await page.setViewportSize({ width: 320, height: 201 })
  await expectReachableContent(page)
  await page.setViewportSize({ width: 320, height: 480 })
  await page.goto('/ajuda')
  await page.getByLabel('Buscar uma dúvida').fill('busca'.repeat(50))
  await expect(page.getByRole('status')).toBeVisible()
  await expectReachableContent(page)
})
