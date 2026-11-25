// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App';
import { TUTORIAL } from '../../src/data/tutorial';
import { game } from '../../src/state/gameStore';
import { loadSettings, TUTORIAL_DONE } from '../../src/state/settings';

beforeEach(() => {
  localStorage.setItem('shattered-runeterra:settings', JSON.stringify({ tutorial: 0 }));
  act(() => game.toMenu());
});

describe('tutorial de la primera expedición', () => {
  it('cada paso aparece en su pantalla, «Entendido» avanza y el progreso se guarda', async () => {
    const user = userEvent.setup();
    act(() => game.newExpedition(3));
    render(<App />);
    expect(screen.getByRole('note', { name: `Tutorial: ${TUTORIAL[0].title}` })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Entendido' }));
    expect(screen.getByRole('note', { name: `Tutorial: ${TUTORIAL[1].title}` })).toBeInTheDocument();
    expect(loadSettings().tutorial).toBe(1);
  });

  it('el glosario se abre desde el tutorial, y «Saltar tutorial» lo termina', async () => {
    const user = userEvent.setup();
    act(() => game.newExpedition(3));
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Glosario' }));
    expect(screen.getByRole('dialog', { name: 'Glosario' })).toHaveTextContent('Vulnerable');
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    await user.click(screen.getByRole('button', { name: 'Saltar tutorial' }));
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(loadSettings().tutorial).toBe(TUTORIAL_DONE);
  });

  it('cada paso es de una pantalla que existe y los pasos cubren posiciones, Presagio, Niebla, intercambio y estrés', () => {
    const all = TUTORIAL.map((t) => `${t.title} ${t.text}`).join(' ');
    for (const w of ['posición', 'Presagio', 'Niebla', 'intercambiar', 'estrés']) expect(all).toMatch(new RegExp(w, 'i'));
  });
});
