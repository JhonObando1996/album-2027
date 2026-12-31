<!-- Carta ganada. La compacta (celular) lleva solo número, mascota y nombre. -->
<script lang="ts">
  import { MASCOTAS } from '../../art/mascotas';
  import { numeroDeCarta } from '../../domain/formato';
  import { TECNOLOGIAS } from '../../domain/retos';
  import type { Reto } from '../../domain/tipos';
  import Escudo, { TIPOS, VISTA } from './Escudo.svelte';

  let { reto, compacta = false }: { reto: Reto; compacta?: boolean } = $props();
  const tinta = $derived(TIPOS[reto.tipo].tinta);
  // la mascota crece en la carta compacta sin salirse por los lados
  const ampliar = $derived(Math.max(1, Math.min(1.12, 400 / reto.encuadre.w)));
  const numero = $derived(numeroDeCarta(reto.n));
</script>

<svg class="naipe" viewBox={VISTA} role="img" aria-label="Carta {numero}, {reto.nombre}">
  <Escudo tipo={reto.tipo} />
  <image
    href={MASCOTAS[reto.mascota]}
    x={reto.encuadre.x}
    y={reto.encuadre.y}
    width={reto.encuadre.w}
    height={reto.encuadre.h}
    transform={compacta ? `translate(180 -44) scale(${ampliar}) translate(-180 44)` : undefined}
  />

  <path d="M-14 56 L106 48 L112 170 L50 190 L-10 172Z" fill="#14110c" stroke="#fffaf0" stroke-width="6" stroke-linejoin="round" />
  <g text-anchor="middle">
    <text class="titular" x="49" y="138" font-size="86" fill="#f8c016">{numero}</text>
    <text x="49" y="171" font-size="27" fill="#fffaf0">{reto.jugada.toUpperCase()}</text>
  </g>

  <g transform={compacta ? 'translate(0 66)' : undefined}>
  <path d="M16 314 L344 308 L348 364 L12 370Z" fill="#14110c" />
  <text class="titular" x="180" y="356" font-size={reto.nombre.length > 12 ? 42 : 48} text-anchor="middle" fill="#fffaf0">
    {reto.nombre.toUpperCase()}
  </text>
  </g>

  {#if !compacta}
    <path d="M180 384 V458" stroke={tinta} stroke-width="2.5" />
    <g fill={tinta} text-anchor="middle">
      {#each TECNOLOGIAS as tecnologia, i (tecnologia)}
        <text x={i % 2 ? 258 : 102} y={i < 2 ? 410 : 450} font-size="31">{tecnologia}</text>
      {/each}
    </g>
  {/if}
</svg>

<style>
  .naipe {
    overflow: visible;
  }
  text {
    font-family: var(--letra);
    font-weight: 700;
  }
  .titular {
    font-family: var(--titular);
    font-weight: 400;
  }
</style>
