/** Estado del juego. Las reglas viven en domain/; aquí solo se guarda y reacciona. */
import { diaDe } from '../domain/formato';
import { crearEntrada, estaCompletado, estadoDe, linksValidos, type Situacion } from '../domain/reglas';
import { RETOS } from '../domain/retos';
import type { Entrada, Entradas, Estado, Links, NumeroReto } from '../domain/tipos';
import { guardar, leer } from '../services/almacen';
import { esDueno } from '../services/modo';
import { PUBLICADOS } from '../services/publicados';

class Album {
  readonly dueno = esDueno();
  readonly publicados: Entradas = PUBLICADOS;
  /** Completados en este navegador y todavía sin publicar. El visitante no los ve. */
  locales = $state<Entradas>(this.dueno ? leer('retos', {}) : {});
  marcas = $state<Record<number, boolean[]>>(leer('marcas', {}));
  /** Recién completado: su sobre aún está cerrado. */
  porAbrir = $state(0);
  /** La carta salió del sobre y todavía no se pegó. */
  enMano = $state(0);

  /** Lo publicado manda sobre lo guardado en el navegador. */
  get entradas(): Entradas {
    return { ...this.locales, ...this.publicados };
  }

  entrada(n: NumeroReto): Entrada | undefined {
    return this.entradas[n];
  }

  #situacion(): Situacion {
    return { entradas: this.entradas, porPegar: this.porAbrir || this.enMano };
  }

  estado(n: NumeroReto): Estado {
    return estadoDe(this.#situacion(), n);
  }

  sinPublicar(n: NumeroReto): boolean {
    return this.dueno && !this.publicados[n] && estaCompletado(this.entradas, n);
  }

  /** Cartas pegadas seguidas desde la primera: hasta aquí llega la línea amarilla. */
  get avance(): number {
    let n = 0;
    while (n < RETOS.length && this.estado((n + 1) as NumeroReto) === 'completado') n++;
    return n;
  }

  completar(n: NumeroReto, links: Links): Entrada | null {
    if (!linksValidos(links)) return null;
    const entrada = crearEntrada(links, diaDe(new Date()));
    this.#guardar(n, entrada);
    this.porAbrir = n;
    return entrada;
  }

  /** Cambia los links de un reto que aún no está publicado. */
  editar(n: NumeroReto, links: Links): void {
    const actual = this.locales[n];
    if (actual && linksValidos(links)) this.#guardar(n, crearEntrada(links, actual.fecha));
  }

  #guardar(n: NumeroReto, entrada: Entrada): void {
    this.locales[n] = entrada;
    guardar('retos', this.locales);
  }

  marcar(n: NumeroReto, indice: number, hecho: boolean): void {
    (this.marcas[n] ??= [])[indice] = hecho;
    guardar('marcas', this.marcas);
  }

  abrirSobre(): void {
    if (!this.porAbrir) return;
    this.enMano = this.porAbrir;
    this.porAbrir = 0;
  }

  pegar(): void {
    this.enMano = 0;
  }
}

export const album = new Album();
