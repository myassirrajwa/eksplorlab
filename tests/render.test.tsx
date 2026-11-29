// Uji asap (smoke test): setiap simulasi bisa dirender tanpa error.
import { describe, expect, it } from 'vitest';
import type { ComponentType } from 'react';
import { renderToString } from 'react-dom/server';

const modules = import.meta.glob<{ default: ComponentType }>('../src/simulations/*/Simulation.tsx');

describe('Render setiap simulasi', () => {
  it('ditemukan 14 modul simulasi', () => expect(Object.keys(modules)).toHaveLength(14));
  it.each(Object.keys(modules).map((p) => [p.split('/').at(-2)!, p]))('%s dirender dengan visualisasi SVG', async (_, path) => {
    const { default: Sim } = await modules[path]();
    const html = renderToString(<Sim />);
    expect(html).toContain('<svg');
    expect(html.length).toBeGreaterThan(1000);
  });
});
