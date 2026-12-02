import { test, expect, ids, type installPlatform } from './support/platform'

type Platform = Awaited<ReturnType<typeof installPlatform>>
const writes = (platform: Platform) => platform.calls.filter(call => ['enrollments', 'attempts', 'answers', 'completions'].includes(call.path) && ['POST', 'PATCH', 'DELETE'].includes(call.method))

function addLessons(platform: Platform) {
  platform.tables.modules.push({ ...platform.tables.modules[0], id: 'segundo-modulo', title: 'Avançado', position: 1 })
  platform.tables.lessons.push(
    { ...platform.tables.lessons[0], id: 'segunda-aula', title: 'Segunda aula', position: 1 },
    { ...platform.tables.lessons[0], id: 'terceira-aula', module_id: 'segundo-modulo', title: 'Terceira aula', position: 0 },
    { ...platform.tables.lessons[0], id: 'quarta-aula', module_id: 'segundo-modulo', title: 'Quarta aula', position: 1 },
  )
}

test('primeira aula sem matrícula pede confirmação e cancelar conserva o catálogo', async ({ page, platform }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/catalogo')
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  const course = page.getByRole('dialog', { name: 'Lógica de Programação', exact: true })
  const first = course.getByRole('button', { name: /Primeira aula/ })
  await first.click()
  const confirmation = page.getByRole('dialog', { name: 'Matricular-se no curso?', exact: true })
  await expect(confirmation).toBeVisible()
  await expect(confirmation.getByRole('button', { name: 'Não', exact: true })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(confirmation.getByRole('button', { name: 'Sim, matricular-me', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(confirmation.getByRole('button', { name: 'Não', exact: true })).toBeFocused()
  await page.screenshot({ path: testInfo.outputPath('confirmacao-matricula-390.png') })
  await confirmation.getByRole('button', { name: 'Não', exact: true }).click()
  await expect(confirmation).toHaveCount(0)
  await expect(course).toBeVisible()
  await expect(first).toBeFocused()
  await expect(page).toHaveURL('/catalogo')
  await first.click()
  await page.keyboard.press('Escape')
  await expect(confirmation).toHaveCount(0)
  await expect(course).toBeVisible()
  await expect(first).toBeFocused()
  expect(writes(platform)).toEqual([])
  expect(platform.tables.enrollments).toEqual([])
})

test('aula posterior sem matrícula permanece bloqueada e não abre atividade', async ({ page, platform }) => {
  platform.tables.lessons.push({ ...platform.tables.lessons[0], id: 'segunda-aula', title: 'Segunda aula', position: 1 })
  await page.goto('/catalogo')
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  const course = page.getByRole('dialog', { name: 'Lógica de Programação', exact: true })
  const second = course.getByRole('button', { name: /Segunda aula/ })
  await expect(second).toBeDisabled()
  await second.dispatchEvent('click')
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await expect(page).toHaveURL('/catalogo')
  expect(platform.tables.enrollments).toEqual([])
  expect(platform.calls.some(call => call.path === 'questions')).toBe(false)
  expect(writes(platform)).toEqual([])
})

for (const status of [null, 'dropped'] as const) {
  test(`confirmar a primeira aula ${status ? 'reativa' : 'cria'} matrícula e seleciona o curso no Dashboard`, async ({ page, platform }, testInfo) => {
    if (status) platform.tables.enrollments.push({ user_id: ids.user, course_id: ids.course, status, progress: 0 })
    // Outro curso já matriculado não pode tomar o lugar do curso confirmado.
    platform.tables.courses.push({ ...platform.tables.courses[0], id: 'outro-curso', title: 'Outro curso' })
    platform.tables.enrollments.push({ user_id: ids.user, course_id: 'outro-curso', status: 'active', progress: 0 })
    await page.goto('/catalogo')
    await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
    await page.getByRole('dialog', { name: 'Lógica de Programação', exact: true }).getByRole('button', { name: /Primeira aula/ }).click()
    const confirmation = page.getByRole('dialog', { name: 'Matricular-se no curso?', exact: true })
    await expect(confirmation).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath('confirmacao-matricula-desktop.png') })
    expect(writes(platform)).toEqual([])
    await confirmation.getByRole('button', { name: 'Sim, matricular-me', exact: true }).click()
    await expect(page).toHaveURL('/dashboard')
    await expect(page.getByRole('button', { name: 'Aula Primeira aula', exact: true })).toBeVisible()
    expect(platform.tables.enrollments.filter(row => row.course_id === ids.course)).toEqual([expect.objectContaining({ user_id: ids.user, status: 'active' })])
    expect(writes(platform).filter(call => call.path === 'enrollments')).toHaveLength(1)
    expect(writes(platform).filter(call => call.path !== 'enrollments')).toEqual([])
  })
}

for (const status of ['active', 'completed']) {
  test(`matrícula ${status} respeita desbloqueio sequencial entre módulos`, async ({ page, platform }) => {
    addLessons(platform)
    platform.tables.enrollments.push({ user_id: ids.user, course_id: ids.course, status, progress: 100 })
    // Matrícula/progresso e conclusões da sala ou de outra pessoa não liberam aulas individuais.
    platform.tables.completions.push(
      { user_id: ids.user, lesson_id: ids.lesson, context: 'room', room_id: 'uma-sala' },
      { user_id: ids.friend, lesson_id: ids.lesson, context: 'course' },
      { user_id: ids.user, lesson_id: 'terceira-aula', context: 'course' },
    )
    await page.goto('/catalogo')
    await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
    const course = page.getByRole('dialog', { name: 'Lógica de Programação', exact: true })
    await expect(course.getByRole('button', { name: /Primeira aula/ })).toBeEnabled()
    await expect(course.getByRole('button', { name: /Segunda aula/ })).toBeDisabled()
    await course.getByRole('button', { name: /Avançado/ }).click()
    await expect(course.getByRole('button', { name: /Terceira aula/ })).toBeEnabled()
    await expect(course.getByRole('button', { name: /Quarta aula/ })).toBeEnabled()
    await course.getByRole('button', { name: /Terceira aula/ }).click()
    await expect(page.getByRole('heading', { name: 'Terceira aula', exact: true })).toBeVisible()
    await expect(page.getByRole('dialog', { name: 'Matricular-se no curso?', exact: true })).toHaveCount(0)
    expect(writes(platform)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(course).toBeVisible()
    // Após concluir a última aula de um módulo, libera a primeira do seguinte.
    platform.tables.completions = [{ user_id: ids.user, lesson_id: 'segunda-aula', context: 'course' }]
    await course.getByRole('button', { name: 'Fechar informações do curso', exact: true }).click()
    await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
    await course.getByRole('button', { name: /Avançado/ }).click()
    await expect(course.getByRole('button', { name: /Terceira aula/ })).toBeEnabled()
    await expect(course.getByRole('button', { name: /Quarta aula/ })).toBeDisabled()
  })
}

test('primeira aula após módulo vazio também pede matrícula', async ({ page, platform }) => {
  platform.tables.modules.unshift({ ...platform.tables.modules[0], id: 'modulo-vazio', title: 'Apresentação', position: -1 })
  await page.goto('/catalogo')
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  const course = page.getByRole('dialog', { name: 'Lógica de Programação', exact: true })
  await course.getByRole('button', { name: /Fundamentos/ }).click()
  await course.getByRole('button', { name: /Primeira aula/ }).click()
  await expect(page.getByRole('dialog', { name: 'Matricular-se no curso?', exact: true })).toBeVisible()
  expect(writes(platform)).toEqual([])
})

test('falha de matrícula conserva o catálogo e permite confirmar novamente', async ({ page, platform }) => {
  let fail = true
  platform.on('enrollments', call => {
    if (call.method === 'POST') {
      if (fail) return { status: 503, data: { message: 'Matrícula indisponível' } }
      const row = { ...call.body, status: 'active', progress: 0 }
      platform.tables.enrollments.push(row)
      return { data: row }
    }
    if (!call.query.has('course_id')) return { data: platform.tables.enrollments }
    const row = platform.tables.enrollments.find(row => row.course_id === ids.course)
    return row ? { data: row } : { status: 406, data: { code: 'PGRST116', message: 'No rows' } }
  })
  await page.goto('/catalogo')
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  const course = page.getByRole('dialog', { name: 'Lógica de Programação', exact: true })
  await course.getByRole('button', { name: /Primeira aula/ }).click()
  await page.getByRole('button', { name: 'Sim, matricular-me', exact: true }).click()
  await expect(course.getByRole('alert')).toContainText('Matrícula indisponível')
  await expect(page).toHaveURL('/catalogo')
  expect(platform.tables.enrollments).toEqual([])
  fail = false
  await course.getByRole('button', { name: /Primeira aula/ }).click()
  await page.getByRole('button', { name: 'Sim, matricular-me', exact: true }).click()
  await expect(page).toHaveURL('/dashboard')
})

test('falha ao consultar matrícula não autoriza aula nem inscrição', async ({ page, platform }) => {
  await page.goto('/catalogo')
  const card = page.getByRole('button', { name: /Lógica de Programação/ }).first()
  await expect(card).toBeVisible()
  platform.on('enrollments', () => ({ status: 400, data: { message: 'Consulta indisponível' } }))
  await card.click()
  const course = page.getByRole('dialog', { name: 'Lógica de Programação', exact: true })
  await expect(course.getByRole('alert')).toContainText('Consulta indisponível')
  await expect(course.getByRole('button', { name: /Matricular-se/ })).toBeDisabled()
  expect(writes(platform)).toEqual([])
  expect(platform.calls.some(call => call.path === 'questions')).toBe(false)
})

test('concluir uma aula atualiza o desbloqueio no próprio popup', async ({ page, platform }) => {
  addLessons(platform)
  platform.tables.enrollments.push({ user_id: ids.user, course_id: ids.course, status: 'active', progress: 0 })
  platform.tables.questions = []
  platform.on('complete_empty_lesson', () => {
    platform.tables.completions.push({ user_id: ids.user, lesson_id: ids.lesson, context: 'course' })
    return { status: 204 }
  })
  await page.goto('/catalogo')
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  const course = page.getByRole('dialog', { name: 'Lógica de Programação', exact: true })
  await expect(course.getByRole('button', { name: /Segunda aula/ })).toBeDisabled()
  await course.getByRole('button', { name: /Primeira aula/ }).click()
  await page.getByRole('button', { name: 'Marcar como concluída', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(course.getByRole('button', { name: /Segunda aula/ })).toBeEnabled()
  await course.getByRole('button', { name: /Segunda aula/ }).click()
  await expect(page.getByRole('heading', { name: 'Segunda aula', exact: true })).toBeVisible()
})

test('matrícula pendente bloqueia novos cliques e só navega após sucesso', async ({ page, platform }) => {
  let release = () => {}
  const pending = new Promise<void>(resolve => { release = resolve })
  platform.on('enrollments', async call => {
    if (call.method === 'POST') {
      await pending
      const row = { ...call.body, status: 'active', progress: 0 }
      platform.tables.enrollments.push(row)
      return { data: row }
    }
    if (!call.query.has('course_id')) return { data: platform.tables.enrollments }
    return { status: 406, data: { code: 'PGRST116', message: 'No rows' } }
  })
  await page.goto('/catalogo')
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  const course = page.getByRole('dialog', { name: 'Lógica de Programação', exact: true })
  const first = course.getByRole('button', { name: /Primeira aula/ })
  await first.click()
  await page.getByRole('button', { name: 'Sim, matricular-me', exact: true }).click()
  await expect.poll(() => writes(platform).length).toBe(1)
  await expect(first).toBeDisabled()
  await expect(course.getByRole('button', { name: /Abrindo/ })).toBeDisabled()
  await first.dispatchEvent('click')
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await expect(page).toHaveURL('/catalogo')
  release()
  await expect(page).toHaveURL('/dashboard')
  expect(writes(platform)).toHaveLength(1)
})

test('confirmar relê matrícula criada em outra aba sem duplicar inscrição', async ({ page, platform }) => {
  await page.goto('/catalogo')
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  await page.getByRole('dialog', { name: 'Lógica de Programação', exact: true }).getByRole('button', { name: /Primeira aula/ }).click()
  platform.tables.enrollments.push({ user_id: ids.user, course_id: ids.course, status: 'active', progress: 0 })
  await page.getByRole('button', { name: 'Sim, matricular-me', exact: true }).click()
  await expect(page).toHaveURL('/dashboard')
  await expect(page.getByRole('button', { name: 'Aula Primeira aula', exact: true })).toBeVisible()
  expect(writes(platform)).toEqual([])
})
