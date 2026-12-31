<!-- Una hoja de enero. El lado decide qué lleva impreso. -->
<script lang="ts">
  import { hojaEnero } from '../../art/hoja';
  import type { Lado } from '../../domain/composicion';
  import { RETOS } from '../../domain/retos';
  import { album } from '../../state/album.svelte';
  import { interfaz } from '../../state/interfaz.svelte';
  import { colocar } from './colocar';
  import Jugada from './Jugada.svelte';
  import Ranura from './Ranura.svelte';
  import Sobre from './Sobre.svelte';

  let { lado }: { lado: Lado } = $props();
  const porteria = $derived(interfaz.composicion.porteria);
  const pie = $derived.by(() => {
    const siguiente = RETOS.find((r) => album.estado(r.n) !== 'completado');
    if (!siguiente) return 'Gol: enero completo';
    const textos = {
      disponible: `Reto ${siguiente.n} disponible`,
      sobre: 'Tienes un sobre',
      bloqueado: '',
      completado: '',
    };
    return textos[album.estado(siguiente.n)];
  });
</script>

{#snippet marcador()}
  <p class="marcador" aria-live="polite"><b>{album.avance} / 4</b>{pie}</p>
{/snippet}

<div class="pagina {lado}" style:--hoja="url({hojaEnero()})">
  <Jugada {lado} />
  {#if lado === 'izq'}
    <h2>Enero</h2>
    <p class="subtitulo">Saque inicial</p>
    <Ranura n={1} />
    <Ranura n={2} />
    {#if interfaz.movil}{@render marcador()}{/if}
    <p class="cronica">Cuatro retos, una jugada. Completas uno y el balón avanza.</p>
  {:else}
    <svg class="porteria" viewBox="0 0 270 370" preserveAspectRatio="none" aria-hidden="true" style="{colocar(porteria)}; height:{porteria.w * 1.36}px">
      <rect x="14" y="14" width="242" height="348" fill="#14110c" />
      <path d="M14 366 L14 14 L256 14 L256 366" fill="none" stroke="#14110c" stroke-width="24" stroke-linejoin="round" />
      <path d="M14 366 L14 14 L256 14 L256 366" fill="none" stroke="#fffaf0" stroke-width="14" stroke-linejoin="round" />
    </svg>
    {@render marcador()}
    <Ranura n={3} />
    <Ranura n={4} />
    <Sobre />
  {/if}
</div>

<style>
  .pagina {
    position: relative;
    width: 600px;
    height: 820px;
    background: var(--crema);
  }
  /* el arte va impreso en la hoja, con margen blanco */
  .pagina::before {
    content: '';
    position: absolute;
    inset: 14px;
    background: var(--hoja) no-repeat;
    background-size: 1172px 792px;
  }
  /* grano del papel y doblez central */
  .pagina::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: var(--grano);
    z-index: 6;
  }
  .izq {
    border-radius: 10px 0 0 5px;
    box-shadow: -4px 4px 0 #c9b98d, -8px 8px 0 var(--crema), -12px 12px 0 #8d6a12;
  }
  .der {
    border-radius: 0 14px 6px 0;
    box-shadow: 4px 4px 0 #c9b98d, 8px 8px 0 var(--crema), 12px 12px 0 #8d6a12;
  }
  .izq::before {
    right: 0;
    background-position: 0 0;
  }
  .der::before {
    left: 0;
    background-position: -586px 0;
  }
  .izq::after {
    box-shadow: inset -54px 0 38px -30px rgba(0, 0, 0, 0.75);
  }
  .der::after {
    box-shadow: inset 54px 0 38px -30px rgba(0, 0, 0, 0.75), inset 3px 0 0 rgba(0, 0, 0, 0.6);
  }

  h2,
  .subtitulo,
  .cronica,
  .marcador {
    position: absolute;
    rotate: -3deg;
  }
  h2 {
    left: 36px;
    top: 34px;
    font: 400 150px/1 var(--titular);
    text-transform: uppercase;
    color: var(--tinta);
    text-shadow: 7px 6px 0 var(--amarillo);
  }
  .subtitulo {
    left: 42px;
    top: 206px;
    font: 400 36px/1 var(--titular);
    color: var(--crema);
    background: var(--tinta);
    padding: 4px 14px 5px;
  }
  .cronica {
    left: 34px;
    bottom: 22px;
    width: 520px;
    rotate: -1deg;
    font-size: 23px;
    font-weight: 600;
    line-height: 1.15;
    background: var(--tinta);
    padding: 8px 14px 10px;
    z-index: 1;
  }
  .marcador {
    left: 50px;
    top: 40px;
    rotate: -2deg;
    font-size: 27px;
    font-weight: 700;
    line-height: 1.1;
    background: var(--tinta);
    padding: 10px 22px 14px;
    z-index: 1;
  }
  .marcador b {
    display: block;
    font: 400 62px/1.05 var(--titular);
    color: var(--amarillo);
  }
  .porteria {
    position: absolute;
    z-index: 1;
  }

  @media (max-width: 760px) {
    .pagina {
      width: 420px;
      height: 700px;
      border-radius: 8px;
    }
    .pagina::before {
      inset: 14px;
      background-size: 999px 672px;
    }
    .izq::before {
      background-position: -20px 0;
    }
    .der::before {
      background-position: right -20px top 0;
    }
    h2 {
      font-size: 112px;
      top: 24px;
      left: 26px;
    }
    .subtitulo {
      top: 154px;
      left: 30px;
      font-size: 28px;
    }
    .cronica {
      left: 26px;
      width: 368px;
      font-size: 20px;
    }
    .marcador {
      left: 24px;
      top: 30px;
      max-width: 160px;
      font-size: 20px;
      padding: 8px 14px 10px;
    }
    .marcador b {
      font-size: 46px;
    }
    .izq .marcador {
      left: auto;
      right: 18px;
      top: 138px;
      max-width: 150px;
      font-size: 17px;
    }
    .izq .marcador b {
      font-size: 34px;
    }
  }
</style>
