import { esEditable } from './ventana-edicion.funcion';

describe('esEditable', () => {
  const ahora = new Date('2026-01-10T15:00:00Z');

  it('es true si editable_hasta está en el futuro', () => {
    expect(esEditable('2026-01-10T16:00:00Z', ahora)).toBe(true);
  });

  it('es false si editable_hasta está en el pasado', () => {
    expect(esEditable('2026-01-10T14:59:00Z', ahora)).toBe(false);
  });

  it('es false justo en el límite', () => {
    expect(esEditable('2026-01-10T15:00:00Z', ahora)).toBe(false);
  });
});
