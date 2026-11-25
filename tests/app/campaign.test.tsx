// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App';
import { game } from '../../src/state/gameStore';

const go = (fn: () => void) => act(fn);

beforeEach(() => {
  go(() => {
    game.resetProgress();
    game.toMenu();
  });
});

describe('campaña en pantalla', () => {
  it('el sanatorio de Equipo cura una herida pagando Esquirlas', async () => {
    const user = userEvent.setup();
    go(() => {
      const m = game.getState().meta;
      m.shards = 100;
      m.campaign.leona = { wounds: 2, stress: 30, lockedRuns: 0 };
      game.openMenuScreen('roster');
    });
    render(<App />);
    expect(screen.getByText(/Heridas graves ×2/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Curar una herida/ }));
    expect(game.getState().meta.campaign.leona!.wounds).toBe(1);
    expect(game.getState().meta.shards).toBeLessThan(100);
  });

  it('el Archivo enseña los logros y las reliquias vistas', async () => {
    const user = userEvent.setup();
    go(() => {
      const m = game.getState().meta;
      m.achievements.push('first_steps');
      m.seen.relics.push('heart');
      game.openMenuScreen('archive');
    });
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Logros' }));
    expect(screen.getByLabelText(/Primeros pasos: conseguido/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Reliquias' }));
    expect(screen.getByText('Corazón incandescente')).toBeInTheDocument();
  });
});
