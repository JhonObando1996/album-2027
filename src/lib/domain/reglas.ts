/** Reglas del juego, sin DOM ni almacenamiento: fáciles de probar. */
import { esDemo, esRepositorioGitHub } from './enlaces';
import type { Entrada, Entradas, Estado, Links, NumeroReto } from './tipos';

export const linksValidos = (links: Partial<Links> | undefined): boolean => esRepositorioGitHub(links?.repo) && esDemo(links?.demo);

/** Completado: su entrada existe, sus links son válidos y los anteriores también lo están. */
export function estaCompletado(entradas: Entradas, n: number): boolean {
  return linksValidos(entradas[n]) && (n === 1 || estaCompletado(entradas, n - 1));
}

export interface Situacion {
  entradas: Entradas;
  /** Reto recién completado cuya carta aún no se pegó (0 si ninguno). */
  porPegar: number;
}

export const estaPegada = (s: Situacion, n: number): boolean => estaCompletado(s.entradas, n) && s.porPegar !== n;

export function estadoDe(s: Situacion, n: NumeroReto): Estado {
  if (estaPegada(s, n)) return 'completado';
  if (estaCompletado(s.entradas, n)) return 'sobre';
  if (n > 1 && !estaPegada(s, n - 1)) return 'bloqueado';
  return 'disponible';
}

export const crearEntrada = ({ repo, demo }: Links, fecha: string): Entrada => ({ repo: repo.trim(), demo: demo.trim(), fecha });
