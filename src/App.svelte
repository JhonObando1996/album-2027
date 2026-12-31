<script lang="ts">
  import Aviso from './lib/components/Aviso.svelte';
  import Album from './lib/components/album/Album.svelte';
  import Ficha from './lib/components/ficha/Ficha.svelte';
  import Mesa from './lib/components/Mesa.svelte';
  import Revelado from './lib/components/Revelado.svelte';
  import { interfaz } from './lib/state/interfaz.svelte';

  // ?vista=enero&pag=5 abre directamente una página
  const consulta = new URLSearchParams(location.search);
  if (consulta.get('vista') === 'enero') interfaz.vista = 'enero';
  if (consulta.get('pag') === '5') interfaz.paginaDerecha = true;
</script>

<svelte:window bind:innerWidth={interfaz.ancho} bind:innerHeight={interfaz.alto} />

<Mesa />
<Album />
{#if interfaz.fichaDe}
  {#key interfaz.fichaDe}
    <Ficha n={interfaz.fichaDe} />
  {/key}
{/if}
<Revelado />
<Aviso />
