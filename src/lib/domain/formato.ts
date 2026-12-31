/** Número de la carta dentro del año, de 01 a 48. */
export const numeroDeCarta = (n: number, mes = 1): string => String((mes - 1) * 4 + n).padStart(2, '0');

const dos = (v: number) => String(v).padStart(2, '0');

/** AAAA-MM-DD en la hora local. */
export const diaDe = (fecha: Date): string => `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;

/** «3 de enero de 2027», o vacío si la fecha no se entiende. */
export function fechaLarga(dia: string | undefined): string {
  const fecha = new Date(`${dia}T00:00`);
  return Number.isNaN(fecha.getTime()) ? '' : fecha.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
}
