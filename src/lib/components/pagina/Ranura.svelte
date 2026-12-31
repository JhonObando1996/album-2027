<!-- Un reto en la página: hueco o carta pegada. Al tocarlo abre su ficha. -->
<script lang="ts">
  import { urlCrear } from '../../domain/publicacion';
  import { reto } from '../../domain/retos';
  import type { NumeroReto } from '../../domain/tipos';
  import { album } from '../../state/album.svelte';
  import { interfaz } from '../../state/interfaz.svelte';
  import Carta from '../cartas/Carta.svelte';
  import Hueco from '../cartas/Hueco.svelte';
  import { colocar } from './colocar';

  let { n }: { n: NumeroReto } = $props();

  const NOMBRES = { bloqueado: 'Bloqueado', disponible: 'Disponible', sobre: 'Carta en el sobre', completado: 'Completado' };
  const datos = $derived(reto(n));
  const estado = $derived(album.estado(n));
  const pendiente = $derived(estado === 'completado' && album.sinPublicar(n) ? album.entrada(n) : undefined);
</script>

<div class="lugar" style={colocar(interfaz.composicion.ranuras[n])}>
  <button
    type="button"
    class={['ranura', { pegada: estado === 'completado' }]}
    data-n={n}
    data-estado={estado}
    aria-label="Reto {n}, {datos.nombre}: {NOMBRES[estado]}"
    onclick={() => (estado === 'sobre' ? interfaz.irAlSobre() : (interfaz.fichaDe = n))}
  >
    {#if estado === 'completado'}
      <Carta reto={datos} compacta={interfaz.movil} />
    {:else}
      <Hueco reto={datos} {estado} rompe={interfaz.efectos.rompe === n && !interfaz.calma} publico={!album.dueno} />
    {/if}
  </button>
  {#if pendiente}
    <span class="etiqueta">Sin publicar</span>
    <a class="publicar" href={urlCrear(n, pendiente)} target="_blank" rel="noopener">Publicar en GitHub</a>
  {/if}
</div>

<style>
  .lugar {
    position: absolute;
    z-index: 2;
  }
  .lugar:has(.pegada:hover, .pegada:focus-visible) {
    z-index: 5;
  }
  .ranura {
    display: block;
    width: 100%;
    background: none;
    filter: drop-shadow(3px 5px 2px rgba(0, 0, 0, 0.45));
    transition: translate 0.2s, scale 0.2s, filter 0.2s;
  }
  .ranura:hover,
  .ranura:focus-visible {
    translate: 0 -6px;
  }
  .pegada {
    filter: drop-shadow(5px 9px 4px rgba(0, 0, 0, 0.55));
  }
  .pegada:hover,
  .pegada:focus-visible {
    translate: 0 -12px;
    scale: 1.04;
    filter: drop-shadow(10px 22px 9px rgba(0, 0, 0, 0.5));
  }
  .ranura :global(.reflejo) {
    transition: transform 0.7s ease-out;
  }
  .pegada:hover :global(.reflejo),
  .pegada:focus-visible :global(.reflejo) {
    transform: translateX(520px);
  }
  .etiqueta,
  .publicar {
    position: absolute;
    white-space: nowrap;
    font-weight: 700;
    line-height: 1.1;
    border: 3px solid var(--tinta);
  }
  .etiqueta {
    right: 0;
    top: 2%;
    rotate: 6deg;
    background: #fffaf0;
    color: var(--rojo);
    font-size: 17px;
    padding: 2px 8px 3px;
    pointer-events: none;
  }
  .publicar {
    left: 50%;
    bottom: 3%;
    translate: -50% 0;
    background: var(--amarillo);
    color: var(--tinta);
    font-size: 17px;
    padding: 3px 10px 4px;
    text-decoration: none;
  }
  @media (max-width: 760px) {
    .etiqueta,
    .publicar {
      font-size: 14px;
      border-width: 2px;
    }
  }
</style>
