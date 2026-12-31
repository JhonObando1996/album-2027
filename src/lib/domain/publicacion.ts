/** Archivo de un reto y las direcciones del editor de GitHub para publicarlo. */
import { RAMA, REPOSITORIO } from '../config';
import type { Entrada } from './tipos';

const GITHUB = `https://github.com/${REPOSITORIO}`;

export const rutaDe = (n: number): string => `retos/${n}.json`;
export const contenidoDe = (entrada: Entrada): string => JSON.stringify(entrada, null, 2) + '\n';

export const urlCrear = (n: number, entrada: Entrada): string =>
  `${GITHUB}/new/${RAMA}?filename=${encodeURIComponent(rutaDe(n))}&value=${encodeURIComponent(contenidoDe(entrada))}`;

export const urlEditar = (n: number): string => `${GITHUB}/edit/${RAMA}/${rutaDe(n)}`;
