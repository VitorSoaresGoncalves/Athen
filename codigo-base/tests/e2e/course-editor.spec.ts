import { test, expect, ids } from './support/platform'

test('rascunho privado abre pré-carregado no popup e falha de gravação preserva IDs e conteúdo', async ({ page, platform }, testInfo) => {
  Object.assign(platform.tables.courses[0], { creator_id: ids.user, status: 'draft', visibility: 'private', tags: ['iniciante'] })
  platform.tables.course_tags = [{ name: 'iniciante', label: 'Iniciante', position: 320 }, { name: 'programacao', label: 'Programação', position: 330 }]
  let falhar = true
  platform.on('save_course_editor', call => {
    if (falhar) return { status: 400, data: { message: 'Gravação recusada para teste' } }
    const payload = call.body.p_payload as { titulo: string; tags: string[] }
    Object.assign(platform.tables.courses[0], { title: payload.titulo, tags: payload.tags })
    return { data: platform.tables.courses[0] }
  })
  await page.goto('/catalogo')
  await page.getByRole('button', { name: 'Gerenciar cursos', exact: true }).click()
  await page.getByRole('button', { name: 'Editar curso Lógica de Programação', exact: true }).click()
  const editor = page.getByRole('dialog', { name: 'Editar curso', exact: true })
  await expect(editor.getByLabel('Título', { exact: true })).toHaveValue('Lógica de Programação')
  await expect(editor.getByLabel('Título da aula', { exact: true })).toHaveValue('Primeira aula')
  await expect(editor.getByLabel('Enunciado', { exact: true })).toHaveValue('Quanto é 1 + 1?')
  await editor.getByRole('button', { name: 'Fechar editor', exact: true }).click()
  await expect(editor).toHaveCount(0)
  const abrirEditor = page.getByRole('button', { name: 'Editar curso Lógica de Programação', exact: true })
  await expect(abrirEditor).toBeFocused()
  await abrirEditor.click()
  await editor.getByLabel('Título', { exact: true }).fill('Curso revisado')
  await expect(editor.getByLabel('Iniciante', { exact: true })).toBeChecked()
  await editor.getByLabel('Programação', { exact: true }).check()
  await editor.getByRole('button', { name: 'Salvar rascunho', exact: true }).click()
  await expect(editor.getByRole('alert')).toContainText('Gravação recusada para teste')
  await expect(editor.getByLabel('Título', { exact: true })).toHaveValue('Curso revisado')
  const request = platform.calls.find(call => call.path === 'save_course_editor')!
  expect(request.body).toMatchObject({ p_course_id: ids.course, p_payload: { titulo: 'Curso revisado', status: 'draft', tags: ['iniciante', 'programacao'], modulos: [{ id: ids.module, aulas: [{ id: ids.lesson, questoes: [{ id: ids.question }] }] }] } })
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport)
    const box = await editor.boundingBox()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width)
    await page.screenshot({ path: testInfo.outputPath(`course-editor-${viewport.width}.png`) })
  }
  falhar = false
  await editor.getByRole('button', { name: 'Salvar rascunho', exact: true }).click()
  await expect(editor).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Editar curso Curso revisado', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Editar curso Curso revisado', exact: true }).click()
  await expect(editor.getByLabel('Título', { exact: true })).toHaveValue('Curso revisado')
  await expect(editor.getByLabel('Programação', { exact: true })).toBeChecked()
})

test('publicado protege módulos existentes e salva módulo novo sem despublicar', async ({ page, platform }) => {
  Object.assign(platform.tables.courses[0], { creator_id: ids.user, published_at: '2026-10-01T00:00:00Z' })
  platform.tables.course_tags = []
  platform.on('save_course_editor', () => ({ data: platform.tables.courses[0] }))
  await page.goto('/catalogo')
  await page.getByRole('button', { name: 'Gerenciar cursos', exact: true }).click()
  await page.getByRole('button', { name: 'Editar curso Lógica de Programação', exact: true }).click()
  const editor = page.getByRole('dialog', { name: 'Editar curso', exact: true })
  await expect(editor.getByLabel('Título do módulo', { exact: true })).toBeDisabled()
  await expect(editor.getByLabel('Título da aula', { exact: true })).toBeDisabled()
  await expect(editor.getByRole('button', { name: 'Salvar rascunho', exact: true })).toHaveCount(0)
  await editor.getByRole('button', { name: 'Adicionar módulo', exact: true }).click()
  await editor.getByLabel('Título do módulo', { exact: true }).nth(1).fill('Novo módulo')
  await editor.getByLabel('Título da aula', { exact: true }).nth(1).fill('Nova aula')
  await editor.getByRole('button', { name: 'Salvar alterações', exact: true }).click()
  await expect(editor).toHaveCount(0)
  const request = platform.calls.find(call => call.path === 'save_course_editor')!
  expect(request.body).toMatchObject({ p_course_id: ids.course, p_payload: { status: 'published', modulos: [{ id: ids.module }, { titulo: 'Novo módulo', aulas: [{ titulo: 'Nova aula' }] }] } })
  expect(platform.calls.filter(call => call.path === 'courses' && call.method === 'PATCH')).toHaveLength(0)
})

test('fechamento protege rascunho e exclusão exige confirmação, conserva popup em erro e remove após retry', async ({ page, platform }) => {
  Object.assign(platform.tables.courses[0], { creator_id: ids.user, status: 'draft' })
  platform.tables.course_tags = []
  let falhar = true
  let liberarExclusao = () => {}
  const exclusaoPendente = new Promise<void>(resolve => { liberarExclusao = resolve })
  platform.on('courses', async call => {
    if (call.method === 'DELETE') {
      if (falhar) {
        await exclusaoPendente
        return { status: 400, data: { message: 'Exclusão recusada para teste' } }
      }
      const removidos = platform.tables.courses.filter(course => course.id === ids.course)
      platform.tables.courses = []
      return { data: removidos }
    }
    return { data: platform.tables.courses }
  })
  await page.goto('/catalogo')
  await page.getByRole('button', { name: 'Gerenciar cursos', exact: true }).click()
  await page.getByRole('button', { name: 'Editar curso Lógica de Programação', exact: true }).click()
  const editor = page.getByRole('dialog', { name: 'Editar curso', exact: true })
  await editor.getByLabel('Título', { exact: true }).fill('Rascunho mantido')
  await editor.getByRole('button', { name: 'Fechar editor', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Descartar alterações?', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).last().click()
  await expect(editor.getByLabel('Título', { exact: true })).toHaveValue('Rascunho mantido')
  await editor.getByRole('button', { name: 'Excluir curso', exact: true }).click()
  expect(platform.calls.filter(call => call.method === 'DELETE')).toHaveLength(0)
  await page.getByRole('dialog', { name: 'Excluir curso?', exact: true }).getByRole('button', { name: 'Excluir curso', exact: true }).click()
  try {
    await expect(editor.getByLabel('Título', { exact: true })).toBeDisabled()
    await expect(editor.getByRole('button', { name: 'Salvar rascunho', exact: true })).toBeDisabled()
    await expect(editor.getByRole('button', { name: 'Cancelar', exact: true })).toBeDisabled()
    expect(platform.calls.filter(call => call.path === 'save_course_editor')).toHaveLength(0)
  } finally { liberarExclusao() }
  await expect(editor.getByRole('alert')).toContainText('Exclusão recusada para teste')
  await expect(editor.getByLabel('Título', { exact: true })).toHaveValue('Rascunho mantido')
  falhar = false
  await editor.getByRole('button', { name: 'Excluir curso', exact: true }).click()
  await page.getByRole('dialog', { name: 'Excluir curso?', exact: true }).getByRole('button', { name: 'Excluir curso', exact: true }).click()
  await expect(editor).toHaveCount(0)
  const gerenciamento = page.getByRole('dialog', { name: 'Gerenciar cursos', exact: true })
  await expect(gerenciamento.getByRole('heading', { name: 'Você ainda não criou cursos', exact: true })).toBeVisible()
  await expect(gerenciamento.getByRole('button', { name: /^Editar curso / })).toHaveCount(0)
})

test('aluno não recebe edição de curso alheio e admin pode editar conteúdo publicado', async ({ page, platform }) => {
  platform.tables.course_tags = []
  await page.goto('/catalogo')
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  await expect(page.getByRole('button', { name: 'Editar curso', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Fechar informações do curso', exact: true }).click()
  Object.assign(platform.tables.profiles[0], { role: 'admin' })
  await page.reload()
  await page.getByRole('button', { name: 'Gerenciar cursos', exact: true }).click()
  await page.getByRole('button', { name: 'Editar curso Lógica de Programação', exact: true }).click()
  const editor = page.getByRole('dialog', { name: 'Editar curso', exact: true })
  await expect(editor.getByLabel('Título do módulo', { exact: true })).toBeEnabled()
  await expect(editor.getByLabel('Título da aula', { exact: true })).toBeEnabled()
})

test('salvar pelo detalhe fecha as camadas e libera a rolagem do documento', async ({ page, platform }) => {
  Object.assign(platform.tables.courses[0], { creator_id: ids.user })
  platform.tables.course_tags = []
  platform.on('save_course_editor', () => ({ data: platform.tables.courses[0] }))
  await page.goto('/catalogo')
  const originalOverflow = await page.evaluate(() => document.body.style.overflow)
  await page.getByRole('button', { name: /Lógica de Programação/ }).first().click()
  await page.getByRole('button', { name: 'Editar curso', exact: true }).click()
  const editor = page.getByRole('dialog', { name: 'Editar curso', exact: true })
  await editor.getByRole('button', { name: 'Salvar alterações', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe(originalOverflow)
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
})
