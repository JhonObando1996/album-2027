<!-- Hueco impreso del álbum según el estado del reto. -->
<script lang="ts">
  import { SILUETAS } from '../../art/mascotas';
  import type { Estado, Reto } from '../../domain/tipos';
  import Candado from './Candado.svelte';
  import { FORMA, VISTA } from './Escudo.svelte';

  let { reto, estado, rompe = false, publico = false }: { reto: Reto; estado: Estado; rompe?: boolean; publico?: boolean } = $props();

  const PIES: Partial<Record<Estado, { texto: string; fondo: string; letra: string }>> = {
    disponible: { texto: 'Toca para jugar', fondo: '#f8c016', letra: '#14110c' },
    sobre: { texto: 'Ábrelo en el sobre', fondo: '#2b7038', letra: '#fffaf0' },
  };
  const PIES_PUBLICOS: typeof PIES = {
    disponible: { texto: 'Ver el reto', fondo: '#f8c016', letra: '#14110c' },
  };
  const pie = $derived((publico ? PIES_PUBLICOS : PIES)[estado]);
</script>

<svg viewBox={VISTA} class={estado}>
  <path d={FORMA} class="papel" />
  <path d={FORMA} class="filete" transform="translate(14 20) scale(.922 .925)" />
  <image class="silueta" href={SILUETAS[reto.mascota]} x="44" y="106" width="272" height="216" />
  <text class="titular" x="180" y="92" font-size="52">{reto.jugada.toUpperCase()}</text>
  <path class="franja" d="M14 332 L346 328 L346 414 L14 418Z" />
  <text x="180" y="362" font-size="32">Semana {reto.n}</text>
  <text class="titular" x="180" y="406" font-size={reto.nombre.length > 12 ? 40 : 46}>{reto.nombre.toUpperCase()}</text>

  {#if estado === 'bloqueado' || rompe}
    <g transform="translate(308 270) scale(.58)"><Candado roto={rompe} /></g>
  {/if}
  {#if pie}
    <path d="M42 425 L320 421 L316 465 L46 470Z" fill={pie.fondo} stroke="#14110c" stroke-width="4" />
    <text x="180" y="457" font-size="35" style:fill={pie.letra}>{pie.texto}</text>
  {/if}
</svg>

<style>
  svg {
    overflow: visible;
  }
  text {
    font-family: var(--letra);
    font-weight: 700;
    text-anchor: middle;
    fill: var(--tinta);
  }
  .titular {
    font-family: var(--titular);
    font-weight: 400;
  }
  .papel {
    fill: var(--crema);
    stroke: var(--tinta);
    stroke-width: 8;
  }
  .filete {
    fill: none;
    stroke: #b7a67a;
    stroke-width: 4;
  }
  .franja {
    fill: #e6d6a6;
    stroke: var(--tinta);
    stroke-width: 4;
  }
  .silueta {
    opacity: 0.22;
  }
  .disponible .papel {
    stroke: var(--amarillo);
    stroke-width: 15;
  }
  .disponible .silueta {
    opacity: 0.45;
  }
</style>
