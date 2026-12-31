<!-- El álbum: lienzo de medidas fijas que se escala entero. -->
<script lang="ts">
  import { interfaz } from '../../state/interfaz.svelte';
  import Pagina from '../pagina/Pagina.svelte';
  import HojaGiratoria from './HojaGiratoria.svelte';
  import Pestanas from './Pestanas.svelte';
  import Portada from './Portada.svelte';

  const giro = $derived(interfaz.giro);
  const escala = $derived(interfaz.escala);
  const abierto = $derived(interfaz.vista === 'enero');
  // En móvil solo se monta una página; en escritorio, las dos.
  const verIzquierda = $derived(!interfaz.movil || !interfaz.paginaDerecha);
  const verDerecha = $derived(!interfaz.movil || interfaz.paginaDerecha);
  const tapandoIzquierda = $derived(!interfaz.movil && (giro?.tipo === 'abrir' || giro?.tipo === 'cerrar'));

  /** Mientras la tapa gira, el lomo se desplaza entre el centro de la tapa y el del libro abierto. */
  function acompanar(nodo: HTMLElement) {
    $effect(() => {
      const tipo = interfaz.giro?.tipo;
      if (interfaz.movil || (tipo !== 'abrir' && tipo !== 'cerrar')) return;
      const recorrido = [{ translate: `${-300 * interfaz.escala}px 0` }, { translate: '0 0' }];
      const animacion = nodo.animate(tipo === 'abrir' ? recorrido : recorrido.reverse(), { duration: 850, easing: 'ease-in-out', fill: 'forwards' });
      return () => animacion.cancel();
    });
  }
</script>

<main>
  <div class="caja" style:width="{interfaz.lienzo.w * escala}px" style:height="{interfaz.lienzo.h * escala}px" {@attach acompanar}>
    <div id="album" data-vista={interfaz.vista} style:transform="scale({escala})">
      <Pestanas />
      {#if abierto}
        <section class="abierto" aria-label="Enero">
          {#if verIzquierda}
            <div class={{ oculta: tapandoIzquierda }}><Pagina lado="izq" /></div>
          {/if}
          {#if verDerecha}<Pagina lado="der" />{/if}
        </section>
        {#if interfaz.movil}
          <button type="button" class="pasar boton" onclick={() => interfaz.pasarPagina()}>
            {interfaz.paginaDerecha ? 'Página anterior' : 'Pasar página'}
          </button>
        {/if}
      {:else}
        <section class="cerrado" aria-label="Portada"><Portada /></section>
      {/if}
      {#if giro}<HojaGiratoria {giro} />{/if}
    </div>
  </div>
</main>

<style>
  main {
    position: relative;
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .caja {
    position: relative;
  }
  #album {
    position: absolute;
    top: 0;
    left: 0;
    transform-origin: 0 0;
  }
  .abierto {
    position: relative;
    z-index: 1;
    display: flex;
    filter: drop-shadow(18px 26px 10px rgba(0, 0, 0, 0.45));
  }
  .cerrado {
    position: relative;
    z-index: 1;
  }
  .oculta {
    visibility: hidden;
  }
  .pasar {
    position: absolute;
    right: 8px;
    top: calc(100% + 20px);
  }
  @media (max-width: 760px) {
    main {
      align-items: flex-start;
      padding-top: 60px;
    }
  }
</style>
