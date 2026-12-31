/** Dónde va cada cosa en la doble página (ancho) y en la página suelta (móvil). */
import type { NumeroReto } from './tipos';

export type Lado = 'izq' | 'der';

export interface Posicion {
  x: number;
  y: number;
  w: number;
  giro: number;
}

export interface Composicion {
  pagina: { w: number; h: number };
  ranuras: Record<NumeroReto, Posicion>;
  porteria: Posicion;
  sobre: Posicion;
  /** El tramo n-1 de la jugada llega al reto n. */
  jugada: Record<Lado, { vista: string; tramos: (string | null)[] }>;
}

const DOBLE = [
  'M40 322 C96 312 150 340 150 414',
  'M262 640 C326 708 450 712 450 614',
  'M462 288 C496 218 726 226 770 408',
  'M882 590 C956 622 1038 596 1038 516',
];

export const ANCHO: Composicion = {
  pagina: { w: 600, h: 820 },
  ranuras: {
    1: { x: 23, y: 390, w: 253, giro: -3 },
    2: { x: 324, y: 262, w: 253, giro: 3 },
    3: { x: 44, y: 385, w: 253, giro: -3 },
    4: { x: 302, y: 138, w: 271, giro: 2 },
  },
  porteria: { x: 296, y: 124, w: 284, giro: 0 },
  sobre: { x: 404, y: 622, w: 132, giro: 5 },
  jugada: {
    izq: { vista: '0 0 600 820', tramos: DOBLE },
    der: { vista: '600 0 600 820', tramos: DOBLE },
  },
};

export const MOVIL: Composicion = {
  pagina: { w: 420, h: 700 },
  ranuras: {
    1: { x: 18, y: 232, w: 176, giro: -2 },
    2: { x: 222, y: 330, w: 176, giro: 2 },
    3: { x: 20, y: 300, w: 176, giro: -2 },
    4: { x: 219, y: 90, w: 176, giro: 2 },
  },
  porteria: { x: 210, y: 74, w: 194, giro: 0 },
  sobre: { x: 250, y: 452, w: 132, giro: 5 },
  jugada: {
    izq: {
      vista: '0 0 420 700',
      tramos: ['M30 210 C70 200 106 206 106 244', 'M106 476 C116 600 296 622 310 574', 'M310 336 C316 262 390 246 440 262'],
    },
    der: {
      vista: '0 0 420 700',
      tramos: [null, null, 'M-20 262 C30 246 108 250 108 308', 'M194 440 C260 462 310 420 310 334'],
    },
  },
};

export const ladoDe = (n: NumeroReto): Lado => (n <= 2 ? 'izq' : 'der');
