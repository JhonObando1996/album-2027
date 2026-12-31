<!-- Trayectoria del balón. La línea amarilla llega hasta el último reto pegado. -->
<script lang="ts">
  import type { Lado } from '../../domain/composicion';
  import { album } from '../../state/album.svelte';
  import { interfaz } from '../../state/interfaz.svelte';

  let { lado }: { lado: Lado } = $props();
  const id = $props.id();
  const trazado = $derived(interfaz.composicion.jugada[lado]);
  const avance = $derived(album.avance);
</script>

<svg class="jugada" viewBox={trazado.vista} aria-hidden="true">
  {#each trazado.tramos as d, i (i)}
    {#if d}
      <path class="plan" {d} />
      {#if i < avance}
        <mask id="{id}-{i}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1500" height="1100">
          <path class={{ avanza: interfaz.efectos.nuevo === i + 1 }} {d} pathLength="1" />
        </mask>
        <g mask="url(#{id}-{i})">
          <path class="sombra" {d} />
          <path class="linea" {d} />
        </g>
      {/if}
    {/if}
  {/each}
</svg>

<style>
  .jugada {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
    fill: none;
    stroke-linecap: round;
    pointer-events: none;
    overflow: hidden;
  }
  .plan {
    stroke: #fffaf0;
    stroke-width: 6;
    stroke-dasharray: 2 17;
    opacity: 0.85;
  }
  .linea {
    stroke: var(--amarillo);
    stroke-width: 10;
    stroke-dasharray: 22 18;
  }
  .sombra {
    stroke: var(--tinta);
    stroke-width: 18;
    stroke-dasharray: 22 18;
  }
  mask path {
    fill: none;
    stroke: #fff;
    stroke-width: 34;
  }
  .avanza {
    stroke-dasharray: 1;
    animation: avanzar 0.9s ease-in-out both;
  }
  @keyframes avanzar {
    from {
      stroke-dashoffset: 1;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
</style>
