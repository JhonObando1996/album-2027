<!-- Candado cerrado. Solo al romperse aparece la grieta y se parte en dos. -->
<script lang="ts">
  let { roto = false }: { roto?: boolean } = $props();
</script>

<g class={{ roto }}>
  <g class="arco"><path d="M-34 0 V-30 C-34 -76 34 -76 34 -30 V0" fill="none" stroke="#14110c" stroke-width="20" /></g>
  {#if roto}
    <g class="izquierda"><path class="cuerpo" d="M-54 -6 L2 -8 L-8 18 L8 40 L-4 72 L-50 70Z" /></g>
    <g class="derecha"><path class="cuerpo" d="M2 -8 L54 -4 L52 68 L-4 72 L8 40 L-8 18Z" /></g>
  {:else}
    <path class="cuerpo" d="M-54 -6 L54 -4 L52 70 L-50 72Z" />
  {/if}
  <g class="ojo">
    <circle cx="0" cy="24" r="11" fill="#14110c" />
    <path d="M-5 28 L5 28 L8 52 L-8 52Z" fill="#14110c" />
  </g>
</g>

<style>
  .cuerpo {
    fill: #f8c016;
    stroke: #14110c;
    stroke-width: 8;
    stroke-linejoin: round;
  }
  .roto > g {
    transform-box: fill-box;
    transform-origin: center;
    animation: caer 1s cubic-bezier(0.5, 0, 0.9, 0.4) 0.35s forwards;
  }
  .izquierda {
    --x: -120px;
    --giro: -70deg;
  }
  .derecha {
    --x: 120px;
    --giro: 70deg;
  }
  .arco {
    --x: 20px;
    --giro: 35deg;
  }
  @keyframes caer {
    20% {
      transform: translate(calc(var(--x, 0px) * 0.15), -18px) rotate(calc(var(--giro, 0deg) * 0.2));
    }
    to {
      transform: translate(var(--x, 0px), 260px) rotate(var(--giro, 0deg));
      opacity: 0;
    }
  }
</style>
