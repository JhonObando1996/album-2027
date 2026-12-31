<!-- Pestañas de papel que sobresalen del álbum. -->
<script lang="ts">
  import { interfaz, type Vista } from '../../state/interfaz.svelte';

  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const pestanas: { nombre: string; corto: string; vista?: Vista }[] = [
    { nombre: 'Portada', corto: 'Tapa', vista: 'portada' },
    ...MESES.map((nombre, i) => ({ nombre, corto: nombre.slice(0, 3), vista: i === 0 ? ('enero' as const) : undefined })),
  ];
</script>

<nav class={{ cerrado: interfaz.vista === 'portada' && !interfaz.giro }} aria-label="Meses del álbum">
  {#each pestanas as { nombre, corto, vista } (nombre)}
    <button
      type="button"
      aria-label={nombre}
      aria-current={vista === interfaz.vista}
      disabled={!vista}
      title={vista ? undefined : `${nombre}: todavía sin retos`}
      onclick={() => vista && interfaz.ir(vista)}>{corto}</button
    >
  {/each}
</nav>

<style>
  nav {
    position: absolute;
    left: calc(100% + 4px);
    top: 30px;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .cerrado {
    left: 612px;
  }
  button {
    width: 66px;
    height: 52px;
    text-align: right;
    padding-right: 10px;
    font: 19px var(--titular);
    color: var(--tinta);
    background: var(--grano), var(--crema);
    clip-path: polygon(0 0, 86% 2%, 100% 18%, 98% 84%, 87% 100%, 0 98%);
  }
  button[aria-current='true'] {
    width: 80px;
    background: var(--grano), var(--amarillo);
  }
  button:disabled {
    cursor: default;
    background: var(--grano), #b9ab85;
    color: #5d533c;
  }

  @media (max-width: 760px) {
    nav,
    .cerrado {
      left: 6px;
      top: auto;
      bottom: calc(100% + 1px);
      flex-direction: row;
      width: 408px;
      overflow-x: auto;
      align-items: flex-end;
    }
    button {
      flex: 0 0 54px;
      height: 46px;
      text-align: center;
      padding: 0;
      clip-path: polygon(0 100%, 1% 14%, 14% 0, 86% 2%, 100% 16%, 99% 100%);
    }
    button[aria-current='true'] {
      width: 54px;
      height: 56px;
    }
  }
</style>
