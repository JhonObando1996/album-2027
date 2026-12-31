<!-- Fondo fijo: mesa de madera. No se anima. -->
<script lang="ts">
  import { pintarMesa } from '../art/mesa';
  import { interfaz } from '../state/interfaz.svelte';

  let lienzo: HTMLCanvasElement;

  $effect(() => pintarMesa(lienzo, interfaz.ancho, interfaz.alto));
</script>

<canvas bind:this={lienzo} aria-hidden="true"></canvas>

<style>
  canvas {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
  }
</style>
