import type { Posicion } from '../../domain/composicion';

export const colocar = ({ x, y, w, giro }: Posicion): string => `left:${x}px; top:${y}px; width:${w}px; rotate:${giro}deg`;
