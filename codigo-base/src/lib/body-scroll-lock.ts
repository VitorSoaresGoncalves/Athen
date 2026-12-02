// Todas as camadas compartilham a reserva: a ordem de desmontagem não determina
// quando restaurar a rolagem. O último diálogo restaura o valor original.
const locks = new WeakMap<HTMLElement, { count: number; previous: string }>();

export function lockBodyScroll(): () => void {
  const body = document.body;
  const state = locks.get(body) ?? { count: 0, previous: body.style.overflow };
  state.count += 1;
  locks.set(body, state);
  body.style.overflow = 'hidden';
  let released = false;
  return () => {
    if (released) return;
    released = true;
    state.count -= 1;
    if (state.count === 0) {
      body.style.overflow = state.previous;
      locks.delete(body);
    }
  };
}
