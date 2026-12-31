/** localStorage con prefijo y sin romperse si el navegador lo bloquea. */
const PREFIJO = 't2027.';

export function leer<T>(clave: string, porDefecto: T): T {
  try {
    return JSON.parse(localStorage.getItem(PREFIJO + clave) ?? 'null') ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

export function guardar(clave: string, valor: unknown): void {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento: el álbum sigue funcionando durante la sesión.
  }
}
