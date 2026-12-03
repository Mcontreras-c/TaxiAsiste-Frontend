import { describe, expect, it } from 'vitest';

// Todo campo donde se escribe debe filtrar lo que recibe con una funcion `limpiar*`.
const FUENTES = import.meta.glob('../**/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
// Selectores y controles nativos: ahi no se puede escribir texto libre.
const SIN_ESCRITURA = /\sselect(?=[\s/>])|type="(date|datetime-local|file|checkbox|radio)"/;

/** Texto de cada etiqueta de apertura, sin cortarse en los `>` que van dentro de llaves o comillas. */
function aperturas(fuente: string): string[] {
  return [...fuente.matchAll(/<(TextField|input|textarea)(?=[\s/>])/g)].map(({ index }) => {
    let llaves = 0;
    let comilla = '';
    let fin = index;
    for (; fin < fuente.length; fin += 1) {
      const c = fuente[fin];
      if (comilla) { if (c === comilla) comilla = ''; }
      else if (c === '"' || c === "'" || c === '`') comilla = c;
      else if (c === '{') llaves += 1;
      else if (c === '}') llaves -= 1;
      else if (c === '>' && llaves === 0) break;
    }
    return fuente.slice(index, fin + 1);
  });
}

describe('campos del panel', () => {
  it('ningún campo de texto queda sin filtro', () => {
    const campos = Object.entries(FUENTES)
      .filter(([ruta]) => !ruta.includes('.test.'))
      .flatMap(([ruta, fuente]) => aperturas(fuente).map(etiqueta => ({ ruta, etiqueta })));
    const sinFiltro = campos.filter(({ etiqueta }) => !SIN_ESCRITURA.test(etiqueta) && !etiqueta.includes('limpiar'));

    expect(campos.length).toBeGreaterThan(40);
    expect(sinFiltro.map(c => `${c.ruta}: ${c.etiqueta.slice(0, 80)}`)).toEqual([]);
  });

  it('ningún campo usa type="email" (deja ver lo que el filtro quita)', () => {
    const conTipo = Object.entries(FUENTES)
      .filter(([ruta, fuente]) => !ruta.includes('.test.') && aperturas(fuente).some(e => e.includes('type="email"')));

    expect(conTipo.map(([ruta]) => ruta)).toEqual([]);
  });
});
