// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary, diagnostic } from '../../src/app/ErrorBoundary';
import { game } from '../../src/state/gameStore';

function Boom(): never {
  throw new Error('pantalla rota');
}

describe('errores de pantalla', () => {
  it('en vez de quedarse en blanco enseña el error con «Copiar diagnóstico»', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Algo ha fallado');
    expect(screen.getByRole('button', { name: 'Copiar diagnóstico' })).toBeInTheDocument();
    expect(screen.getByText(/pantalla rota/)).toBeInTheDocument();
    spy.mockRestore();
  });

  it('el diagnóstico lleva la partida (semilla, acto, pantalla) y no datos personales', () => {
    game.newExpedition(42);
    const d = JSON.parse(diagnostic(new Error('x')));
    expect(d).toMatchObject({ error: 'x', screen: 'prep', expedition: { seed: 42, act: 0 } });
    expect(JSON.stringify(d)).not.toMatch(/@/);
  });
});
