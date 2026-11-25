/**
 * Ayudas emergentes accesibles sin ratón. Los navegadores solo enseñan `title` al pasar el ratón; aquí se enseñan también al tocar
 * (móvil) y al llegar con el teclado (foco), en una burbuja con `role="tooltip"`. Un único gestor para toda la app.
 */
export function installTips(doc: Document = document): () => void {
  const tip = doc.createElement('div');
  tip.className = 'tiptoast';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  doc.body.append(tip);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const hide = () => {
    tip.hidden = true;
    clearTimeout(timer);
  };
  const show = (el: Element) => {
    const text = el.getAttribute('title');
    if (!text) return;
    tip.textContent = text;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = Math.min(320, doc.documentElement.clientWidth - 16);
    tip.style.maxWidth = `${w}px`;
    tip.style.left = `${Math.max(8, Math.min(r.left, doc.documentElement.clientWidth - w - 8))}px`;
    tip.style.top = `${r.bottom + 6}px`;
    clearTimeout(timer);
    timer = setTimeout(hide, 4000);
  };
  const withTitle = (t: EventTarget | null) => (t instanceof Element ? t.closest('[title]') : null);

  const onFocus = (ev: FocusEvent) => {
    const el = withTitle(ev.target);
    // Solo con el teclado (foco visible): con el ratón ya está la ayuda del navegador.
    if (el && (ev.target as Element).matches?.(':focus-visible')) show(el);
  };
  const onPointer = (ev: PointerEvent) => {
    if (ev.pointerType === 'mouse') return;
    const el = withTitle(ev.target);
    if (el) show(el);
    else hide();
  };
  doc.addEventListener('focusin', onFocus);
  doc.addEventListener('focusout', hide);
  doc.addEventListener('pointerup', onPointer);
  doc.addEventListener('keydown', (ev) => ev.key === 'Escape' && hide());
  return () => {
    doc.removeEventListener('focusin', onFocus);
    doc.removeEventListener('focusout', hide);
    doc.removeEventListener('pointerup', onPointer);
    tip.remove();
  };
}
