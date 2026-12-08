import { describe, it, expect } from 'vitest';
import { mount } from 'nucleo/test';
import PaginaNonTrovata from './pagina-non-trovata';

describe('pagina-non-trovata', () => {
  it('rimanda alla programmazione', async () => {
    const el = await mount(PaginaNonTrovata, {});
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/contenuti');
  });
});
