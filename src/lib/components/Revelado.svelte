<!-- La carta sale del sobre de espaldas, muestra posición y número, gira y vuela a su hueco. -->
<script lang="ts">
  import { tick } from 'svelte';
  import { lanzarConfeti } from '../art/confeti';
  import { ladoDe } from '../domain/composicion';
  import { numeroDeCarta } from '../domain/formato';
  import { reto } from '../domain/retos';
  import type { NumeroReto } from '../domain/tipos';
  import { album } from '../state/album.svelte';
  import { interfaz } from '../state/interfaz.svelte';
  import Carta from './cartas/Carta.svelte';
  import Dorso from './cartas/Dorso.svelte';

  const n = $derived(album.enMano as NumeroReto | 0);
  let paso = $state<'dorso' | 'posicion' | 'numero' | 'lista'>('dorso');
  let volando = $state<NumeroReto | null>(null);
  let naipe = $state<HTMLElement>();
  let vuelo = $state<HTMLElement>();

  $effect(() => {
    if (!n) return;
    if (interfaz.calma) {
      paso = 'lista';
      return;
    }
    paso = 'dorso';
    const relojes = [
      setTimeout(() => (paso = 'posicion'), 900),
      setTimeout(() => (paso = 'numero'), 2000),
      setTimeout(() => (paso = 'lista'), 3200),
    ];
    const saltar = () => relojes.forEach(clearTimeout);
    detener = saltar;
    return saltar;
  });

  let detener = () => {};
  function mostrar() {
    detener();
    paso = 'lista';
  }

  // la carta se pega sola; el botón solo adelanta el momento
  $effect(() => {
    if (!n || paso !== 'lista') return;
    const reloj = setTimeout(pegar, 2000);
    return () => clearTimeout(reloj);
  });

  async function pegar() {
    const carta = album.enMano as NumeroReto;
    if (!carta || volando || !naipe) return;
    const origen = naipe.getBoundingClientRect();
    if (interfaz.movil) interfaz.paginaDerecha = ladoDe(carta) === 'der';
    await tick();
    const hueco = () => document.querySelector<HTMLElement>(`section [data-n="${carta}"]`)!;

    if (!interfaz.calma) {
      volando = carta;
      await tick();
      const destino = hueco().getBoundingClientRect();
      const dx = origen.left + origen.width / 2 - (destino.left + destino.width / 2);
      const dy = origen.top + origen.height / 2 - (destino.top + destino.height / 2);
      Object.assign(vuelo!.style, { left: `${destino.left}px`, top: `${destino.top}px`, width: `${destino.width}px` });
      await vuelo!.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${origen.width / destino.width})` },
          { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 90}px) scale(1.5) rotate(-9deg)`, offset: 0.55 },
          { transform: 'none' },
        ],
        { duration: 800, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' },
      ).finished;
      volando = null;
    }

    interfaz.efectos = { nuevo: carta, rompe: carta + 1 };
    album.pegar();
    await tick();
    if (!interfaz.calma) {
      hueco().animate([{ scale: '1.12 .82' }, { scale: '.95 1.06' }, { scale: '1 1' }], { duration: 380, easing: 'ease-out' });
      lanzarConfeti();
    }
    hueco().focus({ preventScroll: true });
  }

  function teclas(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !n) return;
    if (paso === 'lista') pegar();
    else mostrar();
  }

  const enfocar = (boton: HTMLElement) => boton.focus();
</script>

<svelte:window onkeydown={teclas} />

{#if n && !volando}
  <div id="revelado" class={{ listo: paso === 'lista' }} role="dialog" aria-modal="true" aria-label="Carta nueva">
    <div class="naipe" bind:this={naipe}>
      <div class={['giro', { vuelta: paso === 'lista' }]}>
        <div class="cara">
          <Dorso />
          {#if paso === 'posicion'}<p class="pista">{reto(n).jugada.toUpperCase()}</p>{/if}
          {#if paso === 'numero'}<p class="pista numero">{numeroDeCarta(n)}</p>{/if}
        </div>
        <div class="cara frente"><Carta reto={reto(n)} /></div>
      </div>
    </div>
    {#if paso === 'lista'}
      <button type="button" id="pegar" class="boton" onclick={pegar} {@attach enfocar}>Pegar en el álbum</button>
    {:else}
      <button type="button" id="saltar" onclick={mostrar} {@attach enfocar}>Saltar</button>
    {/if}
  </div>
{/if}

{#if volando}
  <div class="vuelo" bind:this={vuelo}><Carta reto={reto(volando)} compacta={interfaz.movil} /></div>
{/if}

<style>
  #revelado {
    position: fixed;
    inset: 0;
    z-index: 20;
    background: #0c0a07;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
  }
  .naipe {
    width: min(400px, 82vw, 48vh);
    aspect-ratio: 420 / 590;
    perspective: 1400px;
    animation: salir 0.8s cubic-bezier(0.2, 0.9, 0.3, 1.1) both;
  }
  @keyframes salir {
    from {
      transform: translateY(70vh) rotate(-12deg) scale(0.5);
    }
  }
  .giro {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .vuelta {
    transform: rotateY(180deg);
  }
  .cara {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
  }
  .frente {
    transform: rotateY(180deg);
  }
  .pista {
    position: absolute;
    left: 0;
    right: 0;
    top: 27%;
    text-align: center;
    font: 400 58px/1 var(--titular);
    color: var(--crema);
    text-shadow: 4px 4px 0 var(--tinta), -3px -3px 0 var(--tinta);
  }
  .numero {
    font-size: 130px;
    color: var(--amarillo);
  }
  #saltar {
    background: none;
    color: var(--crema);
    font-size: 22px;
    font-weight: 600;
    text-decoration: underline;
    padding: 6px 18px;
  }
  .vuelo {
    position: fixed;
    z-index: 25;
    pointer-events: none;
    aspect-ratio: 420 / 590;
    filter: drop-shadow(10px 18px 8px rgba(0, 0, 0, 0.5));
  }
</style>
