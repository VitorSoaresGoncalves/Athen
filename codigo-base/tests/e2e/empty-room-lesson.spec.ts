import { test, expect, ids } from './support/platform';

for (const failFirst of [false, true]) {
  test(`aula vazia na sala conclui e persiste após reload${failFirst ? ' com retry' : ''}`, async ({ page, platform }) => {
    const room = '48000000-0000-4000-8000-000000000040';
    platform.tables.questions = [];
    platform.tables.rooms.push({ id: room, course_id: ids.course, educator_id: ids.educator, name: 'Sala de leitura' });
    platform.tables.room_members.push({ room_id: room, user_id: ids.user, status: 'active', joined_at: '2026-01-01T00:00:00Z', progress: 0 });
    let fail = failFirst;
    platform.on('complete_empty_room_lesson', call => {
      expect(call.body).toEqual({ p_lesson_id: ids.lesson, p_room_id: room });
      if (fail) return { status: 400, data: { message: 'Conclusão recusada para teste' } };
      platform.tables.attempts = [{ id: ids.attempt, user_id: ids.user, course_id: ids.course, lesson_id: ids.lesson, room_id: room, finished_at: '2026-11-30T12:00:00Z' }];
      platform.tables.completions = [{ user_id: ids.user, lesson_id: ids.lesson, context: 'room', room_id: room, attempt_id: ids.attempt }];
      return { status: 204 };
    });
    await page.goto(`/dashboard?curso=${ids.course}&sala=${room}`);
    await page.getByRole('button', { name: 'Aula Primeira aula', exact: true }).click();
    const conclude = page.getByRole('button', { name: 'Marcar como concluída', exact: true });
    await expect(conclude).toBeEnabled();
    await conclude.click();
    if (failFirst) {
      await expect(page.getByRole('alert')).toContainText('Conclusão recusada para teste');
      await expect(page.getByRole('heading', { name: 'Aula concluída!', exact: true })).toHaveCount(0);
      fail = false;
      await conclude.click();
    }
    await expect(page.getByRole('heading', { name: 'Aula concluída!', exact: true })).toBeVisible();
    await expect(page.getByText('Esta aula não tinha atividades, então não vale XP.', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Voltar à trilha', exact: true }).click();
    await expect(page.getByLabel('Progresso do módulo: 100%')).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Progresso do módulo: 100%')).toBeVisible();
    expect(platform.tables.enrollments).toEqual([]);
    expect(platform.calls.filter(call => ['complete_empty_lesson', 'finalize_attempt', 'start_attempt'].includes(call.path))).toEqual([]);
    expect(platform.calls.filter(call => call.path === 'complete_empty_room_lesson')).toHaveLength(failFirst ? 2 : 1);
  });
}
