export type NumeroReto = 1 | 2 | 3 | 4;
export type Estado = 'bloqueado' | 'disponible' | 'sobre' | 'completado';
export type TipoCarta = 'oro' | 'negra' | 'cesped' | 'marfil';
export type Mascota = 'despertador' | 'calendario' | 'pastillero' | 'escoba';

export interface Caja {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Reto {
  n: NumeroReto;
  nombre: string;
  jugada: 'Saque' | 'Pase' | 'Regate' | 'Gol';
  tipo: TipoCarta;
  mascota: Mascota;
  /** Dónde va la mascota dentro del lienzo de la carta. */
  encuadre: Caja;
  objetivo: string;
  incluye: string[];
}

export interface Links {
  repo: string;
  demo: string;
}

/** El contenido de retos/N.json. */
export interface Entrada extends Links {
  /** AAAA-MM-DD */
  fecha: string;
}

export type Entradas = Partial<Record<number, Entrada>>;
