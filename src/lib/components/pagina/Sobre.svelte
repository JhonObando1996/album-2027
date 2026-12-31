<!-- Sobre metalizado de un reto recién completado. Se abre solo, o rasgándolo. -->
<script lang="ts">
  import { album } from '../../state/album.svelte';
  import { interfaz } from '../../state/interfaz.svelte';
  import { colocar } from './colocar';

  let roto = $state(false);
  let tiron = $state<{ x: number; ancho: number; p: number; sentido: number } | null>(null);

  let boton = $state<HTMLButtonElement>();

  // Completar abre GitHub en otra pestaña: el sobre espera a que vuelvas para que veas la animación.
  $effect(() => {
    // La copia de la hoja que gira es inerte: no cuenta.
    if (!boton || boton.closest('[inert]')) return;
    let reloj: ReturnType<typeof setTimeout>;
    const programar = () => {
      clearTimeout(reloj);
      if (!document.hidden) reloj = setTimeout(abrir, interfaz.calma ? 0 : 900);
    };
    programar();
    document.addEventListener('visibilitychange', programar);
    return () => {
      clearTimeout(reloj);
      document.removeEventListener('visibilitychange', programar);
    };
  });

  async function abrir() {
    if (roto) return;
    tiron = null;
    roto = true;
    if (!interfaz.calma) await new Promise((ok) => setTimeout(ok, 550));
    album.abrirSobre();
    roto = false;
  }

  function empezar(e: PointerEvent) {
    const boton = e.currentTarget as HTMLElement;
    boton.setPointerCapture?.(e.pointerId);
    tiron = { x: e.clientX, ancho: boton.getBoundingClientRect().width, p: 0, sentido: 1 };
  }
  function mover(e: PointerEvent) {
    if (!tiron || roto) return;
    tiron.p = Math.min(1, Math.abs(e.clientX - tiron.x) / tiron.ancho);
    tiron.sentido = e.clientX < tiron.x ? -1 : 1;
  }
  function soltar() {
    if (!tiron) return;
    const { p } = tiron;
    tiron = null;
    if (p < 0.05 || p > 0.5) abrir();
  }

  const rasgado = $derived(
    tiron && !roto ? `transition:none; transform:translate(${tiron.sentido * tiron.p * 55}%, ${-tiron.p * 45}%) rotate(${tiron.sentido * tiron.p * 24}deg)` : '',
  );
</script>

{#if album.porAbrir}
  <button
    type="button"
    id="sobre"
    bind:this={boton}
    class={{ roto }}
    style={colocar(interfaz.composicion.sobre)}
    aria-label="Abrir el sobre: rásgalo arrastrando o con un toque"
    onpointerdown={empezar}
    onpointermove={mover}
    onpointerup={soltar}
    onpointercancel={() => (tiron = null)}
    onclick={(e) => e.detail === 0 && abrir()}
  >
    <span class="tira" style={rasgado}></span>
    <span class="bolsa"><b>Sobre<br />nuevo</b><small>Rasga</small></span>
  </button>
{/if}

<style>
  button {
    position: absolute;
    aspect-ratio: 5 / 7;
    touch-action: none;
    background: none;
    container-type: inline-size;
    z-index: 4;
    filter: drop-shadow(6px 10px 4px rgba(0, 0, 0, 0.55));
  }
  button:hover {
    scale: 1.04;
  }
  .tira,
  .bolsa {
    position: absolute;
    left: 0;
    right: 0;
    display: block;
    background: var(--grano), linear-gradient(108deg, #8d6a12 0 8%, #ffe27a 8% 15%, #e0aa10 15% 31%, #fff6cc 31% 34%, #f0b812 34% 57%, #a87c0c 57% 70%, #ffda55 70% 77%, #c2920b 77%);
  }
  .tira {
    top: 0;
    height: 19%;
    transition: transform 0.5s cubic-bezier(0.4, 0, 0.8, 0.4), opacity 0.2s 0.35s;
    clip-path: polygon(0 9%, 6% 0, 12% 9%, 18% 0, 24% 9%, 30% 0, 36% 9%, 42% 0, 48% 9%, 54% 0, 60% 9%, 66% 0, 72% 9%, 78% 0, 84% 9%, 90% 0, 96% 9%, 100% 3%, 100% 92%, 91% 100%, 84% 87%, 73% 98%, 66% 85%, 55% 99%, 47% 88%, 36% 97%, 29% 84%, 18% 98%, 9% 87%, 0 96%);
  }
  .bolsa {
    top: 16.5%;
    bottom: 0;
    color: var(--tinta);
    text-align: center;
    padding: 27cqw 8cqw 0;
    clip-path: polygon(0 3%, 9% 0, 18% 4%, 29% 0.5%, 36% 3.5%, 47% 1%, 55% 4%, 66% 0.5%, 73% 4%, 84% 0, 91% 3.5%, 100% 1%, 100% 98%, 94% 100%, 88% 97%, 82% 100%, 76% 97%, 70% 100%, 64% 97%, 58% 100%, 52% 97%, 46% 100%, 40% 97%, 34% 100%, 28% 97%, 22% 100%, 16% 97%, 10% 100%, 4% 97%, 0 99%);
  }
  b {
    display: block;
    font: 400 21cqw/1.08 var(--titular);
    text-transform: uppercase;
  }
  small {
    display: inline-block;
    margin-top: 9cqw;
    font-size: 14cqw;
    font-weight: 700;
    background: var(--tinta);
    color: var(--crema);
    padding: 2cqw 7cqw;
  }
  .roto .tira {
    transform: translate(75%, -95%) rotate(36deg);
    opacity: 0;
  }
  .roto .bolsa {
    translate: 0 6%;
  }
</style>
