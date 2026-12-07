import { es } from '@/i18n/es';

describe('i18n/es', () => {
  it('defines the brand logo text in lowercase with a trailing dot', () => {
    expect(es.app.brandName).toBe('kaja chica');
    expect(es.app.brandDot).toBe('.');
    expect(`${es.app.brandName}${es.app.brandDot}`).toBe('kaja chica.');
  });
});
