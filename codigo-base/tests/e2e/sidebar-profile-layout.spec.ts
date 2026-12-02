import { expect, test } from './support/platform'

for (const height of [650, 500]) {
  test(`abrir opções de perfil conserva o card e a largura útil da sidebar desktop em ${height}px`, async ({ page, platform }) => {
    await page.setViewportSize({ width: 1280, height })
    await page.goto('/dashboard')
    const sidebar = page.locator('.sidebarL')
    const profile = page.getByRole('button', { name: 'Abrir opções de conta', exact: true })
    await expect(profile).toContainText('Carla Estudante')
    const measure = () => sidebar.evaluate(element => {
      const scroll = element.querySelector('.sidebarL__scroll')!
      const card = element.querySelector('.sidebarL__profile > button')!
      return {
        width: element.getBoundingClientRect().width,
        cardWidth: card.getBoundingClientRect().width,
        cardHeight: card.getBoundingClientRect().height,
        scrollClientWidth: scroll.clientWidth,
        scrollHeight: scroll.scrollHeight,
        clientHeight: scroll.clientHeight,
      }
    })
    const before = await measure()
    await profile.click()
    await expect(page.getByRole('group', { name: 'Opções de conta' })).toBeVisible()
    const after = await measure()
    expect(before.width).toBe(260)
    expect(after.width).toBe(before.width)
    expect(after.cardWidth, JSON.stringify({ before, after })).toBe(before.cardWidth)
    expect(after.cardHeight, JSON.stringify({ before, after })).toBe(before.cardHeight)
    expect(after.scrollClientWidth, JSON.stringify({ before, after })).toBe(before.scrollClientWidth)
    expect(after.scrollHeight, JSON.stringify({ before, after })).toBe(before.scrollHeight)
    await expect(page.getByRole('button', { name: 'Sair da conta', exact: true })).toBeInViewport()
    await page.keyboard.press('Escape')
    await expect(profile).toBeFocused()
    await expect(page.getByRole('group', { name: 'Opções de conta' })).toBeHidden()
    expect(platform.unexpected).toEqual([])
  })
}
