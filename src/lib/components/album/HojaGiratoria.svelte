<!-- Tapa u hoja que gira desde el lomo, con reverso y sombra. -->
<script lang="ts">
  import type { Attachment } from 'svelte/attachments';
  import { interfaz, type Giro } from '../../state/interfaz.svelte';
  import Pagina from '../pagina/Pagina.svelte';
  import Portada from './Portada.svelte';

  let { giro }: { giro: Giro } = $props();
  const esTapa = $derived(giro.tipo === 'abrir' || giro.tipo === 'cerrar');

  const girar: Attachment<HTMLElement> = (hoja) => {
    const opciones = { duration: 850, easing: 'cubic-bezier(.42,.02,.32,1)', fill: 'forwards' as const };
    const angulo = (g: number) => ({ transform: `perspective(2400px) rotateY(${g}deg)` });
    hoja.querySelectorAll('.cara').forEach((cara) => cara.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.55)' }, { filter: 'brightness(1)' }], opciones));
    const animacion = hoja.animate([angulo(giro.desde), angulo(giro.hasta)], opciones);
    animacion.onfinish = () => interfaz.terminarGiro();
    return () => animacion.cancel();
  };
</script>

<div class="hoja" inert {@attach girar}>
  <div class="cara">
    {#if esTapa}<Portada />{:else}<Pagina lado="izq" />{/if}
  </div>
  <div class="cara atras">
    {#if esTapa && !interfaz.movil}<Pagina lado="izq" />{/if}
  </div>
</div>

<style>
  .hoja {
    position: absolute;
    left: 600px;
    top: 0;
    width: 600px;
    height: 820px;
    z-index: 10;
    transform-origin: left center;
    transform-style: preserve-3d;
    pointer-events: none;
  }
  .cara {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    background: var(--grano), var(--crema);
    box-shadow: 0 0 34px rgba(0, 0, 0, 0.45);
  }
  .atras {
    transform: rotateY(180deg);
  }
  @media (max-width: 760px) {
    .hoja {
      left: 0;
      width: 420px;
      height: 700px;
    }
  }
</style>
