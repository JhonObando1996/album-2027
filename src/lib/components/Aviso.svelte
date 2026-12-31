<!-- Recordatorio tras completar un reto: hasta publicarlo, solo se ve en este navegador. -->
<script lang="ts">
  import { urlCrear } from '../domain/publicacion';
  import { album } from '../state/album.svelte';
  import { interfaz } from '../state/interfaz.svelte';

  const n = $derived(interfaz.aviso);
  const entrada = $derived(n ? album.entrada(n) : undefined);
  const visible = $derived(n !== null && !album.porAbrir && !album.enMano && album.sinPublicar(n));
</script>

{#if visible && n && entrada}
  <div id="aviso" role="status">
    <p>Falta un paso: pulsa Commit changes en GitHub para que todos lo vean</p>
    <a class="boton" href={urlCrear(n, entrada)} target="_blank" rel="noopener">Publicar en GitHub</a>
    <button type="button" onclick={() => (interfaz.aviso = null)}>Entendido</button>
  </div>
{/if}

<style>
  #aviso {
    position: fixed;
    left: 50%;
    bottom: 12px;
    translate: -50% 0;
    z-index: 15;
    width: max-content;
    max-width: calc(100vw - 20px);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8px 16px;
    padding: 10px 16px;
    background: var(--tinta);
    border: 3px solid var(--amarillo);
    font-size: 21px;
    font-weight: 700;
    text-align: center;
  }
  a {
    font-size: 19px;
    padding: 6px 18px;
    text-decoration: none;
  }
  button {
    background: none;
    color: var(--crema);
    text-decoration: underline;
  }
  @media (max-width: 760px) {
    #aviso {
      width: calc(100vw - 20px);
      bottom: 8px;
      gap: 6px 14px;
      padding: 7px 10px;
      font-size: 16px;
      line-height: 1.1;
    }
    a {
      font-size: 16px;
      padding: 4px 14px;
    }
  }
</style>
