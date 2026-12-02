import { test, expect, installPlatform } from './support/platform'

test('marcas de fundo preservam a proporção no mobile', async ({ page }) => {
  await installPlatform(page, false)
  await page.goto('/')
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 })
    const sizes = await page.locator('img[src="/Athen_ghost.png"]').evaluateAll(images =>
      images.map(image => {
        const { width, height } = image.getBoundingClientRect()
        return { width, height }
      }),
    )
    expect(sizes).toHaveLength(3)
    for (const size of sizes) expect(Math.abs(size.width - size.height)).toBeLessThan(1)
  }
})

test('carrega a página inicial do Athen', async ({ page }) => {
  await installPlatform(page, false)
  await page.goto('/')

  await expect(page).toHaveTitle(/Athen/i)
  await expect(
    page.getByRole('heading', { name: /Aprenda qualquer coisa/i }),
  ).toBeVisible()
})

test('visitante inicia o cadastro pela ação principal', async ({ page }) => {
  await installPlatform(page, false)
  await page.goto('/')
  await page.getByRole('button', { name: 'Começar grátis', exact: true }).click()
  await expect(page).toHaveURL('/register-page')
  await expect(page.getByRole('heading', { name: 'Criar conta', exact: true })).toBeVisible()
})

test('Ver catálogo da landing abre o catálogo para a pessoa autenticada', async ({ page, platform: _platform }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Ver catálogo →', exact: true }).click()
  await expect(page).toHaveURL('/catalogo')
  await expect(page.getByRole('heading', { name: 'Catálogo', exact: true })).toBeVisible()
})

for (const mobile of [false, true]) {
  for (const authenticated of [false, true]) {
    test(`destinos da landing em ${mobile ? 'mobile' : 'desktop'} como ${authenticated ? 'autenticado' : 'visitante'}`, async ({ page }, testInfo) => {
      const backend = await installPlatform(page, authenticated)
      if (authenticated) backend.tables.profiles[0].display_name = 'Nome de estudante bastante longo para conferir o alinhamento'
      await page.setViewportSize({ width: mobile ? 390 : 1440, height: 900 })
      for (const [name, path] of [
        ['Cursos', '/#cursos'],
        ['Como funciona', '/#como-funciona'],
        ['Gamificação', '/#gamificacao'],
      ] as const) {
        await page.goto('/')
        if (mobile) await page.getByRole('button', { name: 'Menu', exact: true }).click()
        await expect(page.getByRole('link', { name: 'Criar curso', exact: true })).toHaveCount(0)
        await expect(page.locator('a[href="/#cursos"], a[href="/#como-funciona"], a[href="/#gamificacao"]').filter({ visible: true })).toHaveText(['Cursos', 'Como funciona', 'Gamificação'])
        if (!mobile && path === '/#cursos') {
          await expect(page.getByRole('button', { name: authenticated ? 'Acessar Plataforma' : 'Começar grátis', exact: true })).toBeVisible()
          for (const width of [768, 1024, 1440]) {
            await page.setViewportSize({ width, height: 900 })
            const nav = await page.locator('.home-header__nav').boundingBox()
            const hero = await page.getByRole('heading', { name: /Aprenda qualquer coisa/ }).boundingBox()
            const brand = await page.locator('.home-header__brand').boundingBox()
            const account = await page.locator('.home-header__account').boundingBox()
            expect(Math.abs(nav!.x + nav!.width / 2 - (hero!.x + hero!.width / 2))).toBeLessThan(1)
            expect(brand!.x + brand!.width).toBeLessThan(nav!.x)
            expect(nav!.x + nav!.width).toBeLessThan(account!.x)
          }
        }
        const link = page.getByRole('link', { name, exact: true }).filter({ visible: true })
        await expect(link).toHaveAttribute('href', path)
        if (path === '/#cursos') await page.screenshot({ path: testInfo.outputPath('landing-direcionamento.png'), animations: 'disabled' })
        await link.click()
        await expect(page).toHaveURL(path)
        await expect(page.locator(path.slice(1))).toBeInViewport()
        if (mobile) await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute('aria-expanded', 'false')
      }
      await page.goto('/')
      if (mobile) await page.getByRole('button', { name: 'Menu', exact: true }).click()
      await page.getByRole('button', { name: authenticated ? 'Acessar Plataforma' : 'Entrar', exact: true }).click()
      await expect(page).toHaveURL(authenticated ? '/dashboard' : '/login-page')
      await page.goto('/')
      await page.getByRole('button', { name: 'Ver catálogo →', exact: true }).click()
      await expect(page).toHaveURL(authenticated ? '/catalogo' : '/register-page')
      await page.goto('/')
      if (authenticated) {
        await page.getByRole('button', { name: 'Ver cursos em destaque', exact: true }).click()
        await expect(page.locator('#cursos')).toBeInViewport()
        await expect(page).toHaveURL('/')
      }
      await page.getByRole('button', { name: authenticated ? 'Explorar cursos →' : 'Criar minha conta grátis →', exact: true }).click()
      await expect(page).toHaveURL(authenticated ? '/catalogo' : '/register-page')
    })
  }
}

test('links públicos do rodapé e âncoras da landing apontam para os conteúdos anunciados', async ({ page }) => {
  await installPlatform(page, false)
  for (const [name, path] of [['Sobre', '/sobre'], ['Ajuda', '/ajuda'], ['Privacidade', '/privacidade'], ['Termos', '/termos']]) {
    await page.goto('/')
    const link = page.getByRole('contentinfo').getByRole('link', { name, exact: true })
    await expect(link).toHaveAttribute('href', path)
    await link.click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  await page.goto('/')
  await page.getByRole('link', { name: 'Como funciona', exact: true }).filter({ visible: true }).click()
  await expect(page.locator('#como-funciona')).toBeInViewport()
  await expect(page).toHaveURL('/#como-funciona')
})

test('hero sem formulário, botão explicativo ou avaliação média', async ({ page }) => {
  await installPlatform(page, false)
  await page.goto('/')
  const hero = page.locator('section').first()
  await expect(hero.getByRole('textbox')).toHaveCount(0)
  await expect(hero.getByRole('button', { name: /Criar conta|Ver como funciona/ })).toHaveCount(0)
  await expect(page.getByText('Avaliação média', { exact: true })).toHaveCount(0)
  await expect(hero).toContainText('Alunos cadastrados')
  await expect(hero).toContainText('Cursos publicados')
  await expect(hero).toContainText('Categorias')
})

test('header de página complementar abre a seção da landing', async ({ page }) => {
  await installPlatform(page, false)
  await page.goto('/sobre')
  await page.getByRole('link', { name: 'Como funciona', exact: true }).filter({ visible: true }).click()
  await expect(page).toHaveURL('/#como-funciona')
  await expect(page.locator('#como-funciona')).toBeInViewport()
})
