/** Azar repetible: el mismo dibujo en cada carga. */
export function aleatorio(semilla: number): () => number {
  let s = semilla;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
