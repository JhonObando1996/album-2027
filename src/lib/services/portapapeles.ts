/**
 * Copia texto. Primero con execCommand, que funciona al abrir el archivo con doble clic;
 * si falla, con la API del portapapeles. `contenedor` debe estar dentro del diálogo abierto.
 */
export async function copiar(texto: string, contenedor: HTMLElement = document.body): Promise<boolean> {
  const area = document.createElement('textarea');
  area.value = texto;
  contenedor.appendChild(area);
  area.select();
  let copiado = false;
  try {
    copiado = document.execCommand('copy');
  } catch {
    copiado = false;
  }
  area.remove();
  if (copiado) return true;
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}
