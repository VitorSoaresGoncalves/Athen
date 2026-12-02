import { test, expect, installPlatform } from './support/platform'
import { installGoogle } from './support/google'

const protectedRoutes = ['/crud', '/dashboard', '/salas', '/profile', '/configuracoes', '/amigos', '/caderno', '/notificacoes', '/catalogo', '/criar-curso', '/ligas', '/missoes', '/missoes/inexistente']
for (const path of protectedRoutes) {
  test(`visitante não acessa ${path}`, async ({ page }) => {
    const backend = await installPlatform(page, false)
    await page.goto(path)
    // Visitante que nunca entrou vê a página 401 na própria URL, sem redirecionar.
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { name: 'Entre para acessar esta página' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Entrar', exact: true })).toHaveAttribute('href', '/login-page')
    await expect(page.getByRole('link', { name: 'Criar conta', exact: true })).toHaveAttribute('href', '/register-page')
    expect(backend.calls.some(call => call.path === 'token')).toBe(false)
  })
}

test('login inválido mantém o formulário e permite tentar novamente', async ({ page }) => {
  const backend = await installPlatform(page, false)
  backend.on('token', () => ({ status: 400, data: { error_code: 'invalid_credentials', msg: 'Credenciais inválidas' } }))
  await page.goto('/login-page')
  await page.getByLabel('E-mail', { exact: true }).fill('carla@example.test')
  await page.getByLabel('Senha', { exact: true }).fill('senha-invalida')
  await page.getByRole('button', { name: 'Mostrar', exact: true }).click()
  await expect(page.getByLabel('Senha', { exact: true })).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page.getByText(/Falha no login/)).toBeVisible()
  await expect(page).toHaveURL('/login-page')
  await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeEnabled()
})

test('conta Google existente entra sem pedir nome ou cargo', async ({ page }) => {
  const backend = await installPlatform(page, false)
  await installGoogle(page)
  await page.route('**/api/google-auth', route => route.fulfill({ json: { requiresProfile: false } }))
  await page.goto('/login-page')
  await page.getByRole('button', { name: 'Entrar com Google', exact: true }).click()
  await expect(page).toHaveURL('/dashboard')
  expect(backend.calls.find(call => call.path === 'token')?.body).toMatchObject({ provider: 'google', id_token: 'fixture-google-token' })
})

test('cadastro Google exige nome e cargo antes de iniciar a sessão', async ({ page }) => {
  const backend = await installPlatform(page, false)
  await installGoogle(page)
  const requests: Record<string, unknown>[] = []
  await page.route('**/api/google-auth', route => {
    const body = route.request().postDataJSON()
    requests.push(body)
    return route.fulfill({ json: { requiresProfile: !body.profile } })
  })
  await page.goto('/register-page')
  await page.getByRole('button', { name: 'Cadastrar com Google', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Complete seu cadastro' })
  await expect(dialog).toBeVisible()
  expect(backend.calls.some(call => call.path === 'token')).toBe(false)
  await dialog.getByLabel('Nome de usuário').fill('nova_educadora')
  await dialog.getByLabel('Cargo').selectOption('educator')
  await dialog.getByRole('button', { name: 'Concluir cadastro' }).click()
  await expect(page).toHaveURL('/dashboard')
  expect(requests).toHaveLength(2)
  expect(requests[1]).toMatchObject({ profile: { username: 'nova_educadora', role: 'educator' } })
  expect(backend.calls.filter(call => call.path === 'token')).toHaveLength(1)
})

test('conta Google nova pelo login também precisa concluir o cadastro; cancelar não cria sessão', async ({ page }) => {
  const backend = await installPlatform(page, false)
  await installGoogle(page)
  let requests = 0
  await page.route('**/api/google-auth', route => { requests++; return route.fulfill({ json: { requiresProfile: true } }) })
  await page.goto('/login-page')
  await page.getByRole('button', { name: 'Entrar com Google', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Complete seu cadastro' })
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Nome de usuário').fill('rascunho')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  expect(requests).toBe(1)
  expect(backend.calls.some(call => call.path === 'token')).toBe(false)
  await page.getByRole('button', { name: 'Entrar com Google', exact: true }).click()
  await expect(dialog).toBeVisible()
  await expect(dialog.getByLabel('Nome de usuário')).toHaveValue('')
  await dialog.getByRole('button', { name: 'Cancelar' }).click()
  await expect(page).toHaveURL('/login-page')
})

test('conflito de nome mantém os campos e permite nova tentativa sem sessão prematura', async ({ page }) => {
  const backend = await installPlatform(page, false)
  await installGoogle(page)
  let completions = 0
  await page.route('**/api/google-auth', route => {
    const body = route.request().postDataJSON()
    if (!body.profile) return route.fulfill({ json: { requiresProfile: true } })
    completions++
    return completions === 1 ? route.fulfill({ status: 409, json: { message: 'Nome em uso. Escolha outro.' } })
      : route.fulfill({ json: { requiresProfile: false } })
  })
  await page.goto('/register-page')
  await page.getByRole('button', { name: 'Cadastrar com Google', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Complete seu cadastro' })
  await dialog.getByLabel('Nome de usuário').fill('nome_existente')
  await dialog.getByLabel('Cargo').selectOption('student')
  await dialog.getByRole('button', { name: 'Concluir cadastro' }).click()
  await expect(dialog.getByText('Nome em uso. Escolha outro.')).toBeVisible()
  await expect(dialog.getByLabel('Cargo')).toHaveValue('student')
  expect(backend.calls.some(call => call.path === 'token')).toBe(false)
  await dialog.getByLabel('Nome de usuário').fill('outro_nome')
  await dialog.getByRole('button', { name: 'Concluir cadastro' }).click()
  await expect(page).toHaveURL('/dashboard')
})

test('pedido pendente não permite duplicar o cadastro nem fechar a confirmação', async ({ page }) => {
  const backend = await installPlatform(page, false)
  await installGoogle(page)
  let complete!: () => void
  const pending = new Promise<void>(resolve => { complete = resolve })
  let requests = 0
  await page.route('**/api/google-auth', async route => {
    const body = route.request().postDataJSON()
    if (!body.profile) return route.fulfill({ json: { requiresProfile: true } })
    requests++
    await pending
    return route.fulfill({ json: { requiresProfile: false } })
  })
  await page.goto('/login-page')
  await page.getByRole('button', { name: 'Entrar com Google', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Complete seu cadastro' })
  await dialog.getByLabel('Nome de usuário').fill('nome_novo')
  await dialog.getByLabel('Cargo').selectOption('educator')
  await dialog.getByRole('button', { name: 'Concluir cadastro' }).click()
  await expect(dialog.getByRole('button', { name: 'Criando conta...' })).toBeDisabled()
  await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  expect(requests).toBe(1)
  expect(backend.calls.some(call => call.path === 'token')).toBe(false)
  complete()
  await expect(page).toHaveURL('/dashboard')
})

test('token expirado mantém o cadastro e permite voltar à escolha de conta Google', async ({ page }) => {
  const backend = await installPlatform(page, false)
  await installGoogle(page)
  await page.route('**/api/google-auth', route => route.fulfill({
    status: route.request().postDataJSON().profile ? 401 : 200,
    json: route.request().postDataJSON().profile ? { message: 'Autenticação expirada. Entre novamente.' } : { requiresProfile: true },
  }))
  await page.goto('/login-page')
  await page.getByRole('button', { name: 'Entrar com Google', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Complete seu cadastro' })
  await dialog.getByLabel('Nome de usuário').fill('nome_novo')
  await dialog.getByLabel('Cargo').selectOption('student')
  await dialog.getByRole('button', { name: 'Concluir cadastro' }).click()
  await expect(dialog.getByText('Autenticação expirada. Entre novamente.')).toBeVisible()
  expect(backend.calls.some(call => call.path === 'token')).toBe(false)
  await dialog.getByRole('button', { name: 'Cancelar' }).click()
  await expect(page.getByRole('button', { name: 'Entrar com Google', exact: true })).toBeEnabled()
})

for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) {
  test(`popup Google acessível em ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await installPlatform(page, false)
    await installGoogle(page)
    await page.route('**/api/google-auth', route => route.fulfill({ json: { requiresProfile: true } }))
    await page.goto('/register-page')
    await page.getByRole('button', { name: 'Cadastrar com Google', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Complete seu cadastro' })
    await expect(dialog.getByLabel('Nome de usuário')).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(dialog.getByLabel('Nome de usuário')).toBeFocused()
    await dialog.getByLabel('Nome de usuário').fill('nome_escolhido')
    await dialog.getByLabel('Cargo').selectOption('educator')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await page.evaluate(() => `${JSON.stringify(localStorage)}${JSON.stringify(sessionStorage)}${location.href}`)).not.toContain('fixture-google-token')
    await page.screenshot({ path: `test-results/google-profile-${viewport.width}.png` })
  })
}

test('cadastro envia papel e nome de usuário e oferece retorno ao login', async ({ page }) => {
  const backend = await installPlatform(page, false)
  await page.goto('/register-page')
  await page.getByLabel('E-mail', { exact: true }).fill('nova@example.test')
  await page.getByLabel('Senha', { exact: true }).fill('nova-senha-123')
  await page.getByLabel('Cargo', { exact: true }).selectOption('student')
  await page.getByLabel('Nome de usuário', { exact: true }).fill('nova_aluna')
  await page.getByRole('button', { name: 'Cadastrar', exact: true }).click()
  await expect(page.getByText('Cadastro realizado com sucesso!')).toBeVisible()
  expect(backend.calls.find(call => call.path === 'signup')?.body).toMatchObject({ email: 'nova@example.test', data: { role: 'student', username: 'nova_aluna' } })
  await page.getByRole('link', { name: 'Ir para o login' }).click()
  await expect(page).toHaveURL('/login-page')
})

test('cadastro recusado preserva os dados para correção', async ({ page }) => {
  const backend = await installPlatform(page, false)
  backend.on('signup', () => ({ status: 422, data: { msg: 'Usuário já cadastrado' } }))
  await page.goto('/register-page')
  await page.getByLabel('E-mail', { exact: true }).fill('existente@example.test')
  await page.getByLabel('Senha', { exact: true }).fill('senha-123')
  await page.getByLabel('Cargo', { exact: true }).selectOption('educator')
  await page.getByLabel('Nome de usuário', { exact: true }).fill('existente')
  await page.getByRole('button', { name: 'Cadastrar', exact: true }).click()
  await expect(page.getByText(/Falha no cadastro/)).toBeVisible()
  await expect(page.getByLabel('Nome de usuário', { exact: true })).toHaveValue('existente')
})

test('login válido abre a área de estudo e mantém a sessão ao recarregar', async ({ page }) => {
  const backend = await installPlatform(page, false)
  await page.goto('/login-page')
  await page.getByLabel('E-mail', { exact: true }).fill('carla@example.test')
  await page.getByLabel('Senha', { exact: true }).fill('senha-123')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page).toHaveURL('/dashboard')
  await expect(page.getByText(/Você ainda não está matriculado/)).toBeVisible()
  expect(backend.calls.find(call => call.path === 'token')?.body).toMatchObject({ email: 'carla@example.test', password: 'senha-123' })
  await page.reload()
  await expect(page).toHaveURL('/dashboard')
  await expect(page.getByText(/Você ainda não está matriculado/)).toBeVisible()
})
