// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { installTips } from '../../src/ui/tips';

describe('ayudas emergentes sin ratón', () => {
  it('al tocar un elemento con title se enseña su texto, y Escape lo oculta', () => {
    const off = installTips(document);
    const el = document.createElement('span');
    el.title = 'Niebla: las intenciones de estrés suman +3.';
    document.body.append(el);
    const ev = new Event('pointerup', { bubbles: true });
    Object.defineProperty(ev, 'pointerType', { value: 'touch' });
    el.dispatchEvent(ev);
    const tip = document.querySelector('[role="tooltip"]') as HTMLElement;
    expect(tip.hidden).toBe(false);
    expect(tip.textContent).toBe(el.title);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(tip.hidden).toBe(true);
    off();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('con el ratón no hace nada (ya lo enseña el navegador)', () => {
    const off = installTips(document);
    const el = document.createElement('span');
    el.title = 'x';
    document.body.append(el);
    const ev = new Event('pointerup', { bubbles: true });
    Object.defineProperty(ev, 'pointerType', { value: 'mouse' });
    el.dispatchEvent(ev);
    expect((document.querySelector('[role="tooltip"]') as HTMLElement).hidden).toBe(true);
    off();
  });
});
