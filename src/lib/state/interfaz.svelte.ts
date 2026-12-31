/** Lo que se está viendo: vista, página, tamaño de pantalla y efectos en curso. */
import { MediaQuery } from 'svelte/reactivity';
import { ANCHO, MOVIL, type Composicion } from '../domain/composicion';
import type { NumeroReto } from '../domain/tipos';

export type Vista = 'portada' | 'enero';

export interface Giro {
  tipo: 'abrir' | 'cerrar' | 'avanzar' | 'retroceder';
  /** Grados de la hoja al empezar y al terminar. */
  desde: number;
  hasta: number;
}

const movil = new MediaQuery('max-width: 760px');
const calma = new MediaQuery('prefers-reduced-motion: reduce');

class Interfaz {
  ancho = $state(window.innerWidth);
  alto = $state(window.innerHeight);
  vista = $state<Vista>('portada');
  paginaDerecha = $state(false);
  giro = $state<Giro | null>(null);
  fichaDe = $state<NumeroReto | null>(null);
  efectos = $state<{ nuevo?: number; rompe?: number }>({});
  /** Reto recién completado del que falta recordar la publicación. */
  aviso = $state<NumeroReto | null>(null);

  get movil(): boolean {
    return movil.current;
  }

  get calma(): boolean {
    return calma.current;
  }

  get composicion(): Composicion {
    return this.movil ? MOVIL : ANCHO;
  }

  /** Ancho y alto del lienzo sin escalar. Durante un giro manda la doble página. */
  get lienzo(): { w: number; h: number } {
    const { w, h } = this.composicion.pagina;
    const cerrado = this.vista === 'portada' && !this.giro;
    return { w: this.movil || cerrado ? w : w * 2, h };
  }

  get escala(): number {
    const { w, h } = this.lienzo;
    // en computadora el álbum se encoge un poco para que el aviso no lo tape
    const margen = this.movil ? 130 : this.aviso ? 144 : 66;
    const s = Math.min((this.ancho - (this.movil ? 30 : 180)) / w, (this.alto - margen) / h);
    return Math.max(s, this.movil ? 0.6 : 0.45);
  }

  ir(vista: Vista): void {
    if (this.giro || vista === this.vista) return;
    if (this.calma) {
      this.vista = vista;
      return;
    }
    this.paginaDerecha = false;
    if (vista === 'enero') {
      this.vista = vista;
      this.giro = { tipo: 'abrir', desde: 0, hasta: -180 };
    } else {
      this.giro = { tipo: 'cerrar', desde: -180, hasta: 0 };
    }
  }

  pasarPagina(): void {
    if (this.giro) return;
    const haciaDerecha = !this.paginaDerecha;
    if (this.calma) {
      this.paginaDerecha = haciaDerecha;
      return;
    }
    if (haciaDerecha) {
      this.paginaDerecha = true;
      this.giro = { tipo: 'avanzar', desde: 0, hasta: -180 };
    } else {
      this.giro = { tipo: 'retroceder', desde: -180, hasta: 0 };
    }
  }

  /** En móvil el sobre está en la segunda página. */
  irAlSobre(): void {
    if (this.movil && !this.paginaDerecha) this.pasarPagina();
  }

  terminarGiro(): void {
    if (this.giro?.tipo === 'cerrar') this.vista = 'portada';
    if (this.giro?.tipo === 'retroceder') this.paginaDerecha = false;
    this.giro = null;
  }
}

export const interfaz = new Interfaz();
