import calendario from '../assets/mascotas/calendario.webp';
import despertador from '../assets/mascotas/despertador.webp';
import escoba from '../assets/mascotas/escoba.webp';
import pastillero from '../assets/mascotas/pastillero.webp';
import sCalendario from '../assets/siluetas/calendario.png';
import sDespertador from '../assets/siluetas/despertador.png';
import sEscoba from '../assets/siluetas/escoba.png';
import sPastillero from '../assets/siluetas/pastillero.png';
import type { Mascota } from '../domain/tipos';

export const MASCOTAS: Record<Mascota, string> = { despertador, calendario, pastillero, escoba };
export const SILUETAS: Record<Mascota, string> = { despertador: sDespertador, calendario: sCalendario, pastillero: sPastillero, escoba: sEscoba };
