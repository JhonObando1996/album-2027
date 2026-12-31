/** Los archivos retos/N.json que había al compilar: lo que ve cualquier visitante. */
import type { Entrada, Entradas } from '../domain/tipos';

const archivos = import.meta.glob<Entrada>('@retos/*.json', { eager: true, import: 'default' });

export const PUBLICADOS: Entradas = Object.fromEntries(
  Object.entries(archivos).map(([ruta, entrada]) => [Number(/(\d+)\.json$/.exec(ruta)?.[1]), entrada]),
);
