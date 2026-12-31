/**
 * Vista pública por defecto. `?modo=dueno` activa sobres y envíos y se recuerda en el navegador;
 * `?modo=publico` lo olvida. Es comodidad, no seguridad.
 */
import { guardar, leer } from './almacen';

export function esDueno(consulta: string = location.search): boolean {
  const pedido = new URLSearchParams(consulta).get('modo');
  if (pedido === 'dueno' || pedido === 'publico') guardar('modo', pedido);
  return (pedido ?? leer<string>('modo', 'publico')) === 'dueno';
}
