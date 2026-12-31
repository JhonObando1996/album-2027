<!-- Carta de espaldas: en la tapa y antes de girar. -->
<script lang="ts">
  import { balonDorado } from '../../art/balon';
  import Escudo, { FORMA, VISTA } from './Escudo.svelte';
</script>

<svg viewBox={VISTA} aria-hidden="true">
  <Escudo tipo="negra" />
  <path d={FORMA} fill="none" stroke="#e8b931" stroke-width="3" transform="translate(27 39) scale(.85)" />
  <image href={balonDorado()} x="90" y="130" width="180" height="180" />
  <text x="180" y="396" font-size="74" text-anchor="middle" fill="#ffd34a">2027</text>
</svg>

<style>
  svg {
    overflow: visible;
  }
  text {
    font-family: var(--titular);
  }
</style>
