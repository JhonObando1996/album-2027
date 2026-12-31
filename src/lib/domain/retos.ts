import type { NumeroReto, Reto } from './tipos';

/** En la carta van una a una; en la ficha, en una frase. */
export const TECNOLOGIAS = ['React', 'TypeScript', 'Vite', 'Vitest'];
export const TECNOLOGIAS_TEXTO = 'React, TypeScript, Vite y pruebas con Vitest';

const COMUNES = [
  'TypeScript estricto sin any.',
  'Al menos 5 pruebas de la lógica.',
  'Funciona a 360 px y con teclado.',
  'README en español e inglés, con capturas y demo en línea.',
];

export const RETOS: readonly Reto[] = [
  {
    n: 1,
    nombre: 'Rutina diaria',
    jugada: 'Saque',
    tipo: 'oro',
    mascota: 'despertador',
    encuadre: { x: 22, y: -44, w: 372, h: 350 },
    objetivo: 'Una app para armar tu rutina de la mañana y marcar cada paso al cumplirlo.',
    incluye: [
      'Permite añadir una tarea con nombre y hora.',
      'Marcar una tarea actualiza el avance, por ejemplo "3 de 5".',
      'La lista se ordena sola por hora.',
      'Al recargar la página no se pierde nada.',
      'Modo niño con dibujos y botones grandes.',
      ...COMUNES,
    ],
  },
  {
    n: 2,
    nombre: 'Hábitos',
    jugada: 'Pase',
    tipo: 'negra',
    mascota: 'calendario',
    encuadre: { x: 6, y: -46, w: 384, h: 356 },
    objetivo: 'Un registro de hábitos que cuente tu racha de días seguidos.',
    incluye: [
      'Permite crear y borrar un hábito.',
      'Marcar el día suma uno a la racha y no deja marcarlo dos veces.',
      'Si pasa un día sin marcar, la racha vuelve a cero.',
      'Muestra los últimos 30 días de cada hábito.',
      'Gráfico de cumplimiento mensual.',
      ...COMUNES,
    ],
  },
  {
    n: 3,
    nombre: 'Medicinas',
    jugada: 'Regate',
    tipo: 'cesped',
    mascota: 'pastillero',
    encuadre: { x: -28, y: 0, w: 416, h: 300 },
    objetivo: 'Un pastillero digital que diga qué medicina toca y cuándo.',
    incluye: [
      'Registra medicina, dosis y horarios.',
      'La pantalla principal muestra la próxima toma.',
      'Marcar una toma la guarda con hora y evita repetirla.',
      'Hay un historial de los últimos 7 días.',
      'Modo de letra grande y aviso de toma atrasada.',
      ...COMUNES,
    ],
  },
  {
    n: 4,
    nombre: 'Tareas del hogar',
    jugada: 'Gol',
    tipo: 'marfil',
    mascota: 'escoba',
    encuadre: { x: 30, y: -46, w: 360, h: 354 },
    objetivo: 'Un tablero para repartir las tareas de la casa entre varias personas.',
    incluye: [
      'Permite crear personas y tareas.',
      'Reparte las tareas y las rota cada semana.',
      'Cada persona puede marcar las suyas como hechas.',
      'Se puede filtrar por persona.',
      'Puntos y tabla semanal.',
      ...COMUNES,
    ],
  },
];

export const reto = (n: NumeroReto): Reto => RETOS[n - 1]!;
