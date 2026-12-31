<!-- Pide los dos links. Completa el reto, o cambia los links de uno ya completado. -->
<script lang="ts">
  import { tick } from 'svelte';
  import { esDemo, esRepositorioGitHub } from '../../domain/enlaces';
  import { crearEntrada } from '../../domain/reglas';
  import { contenidoDe, urlCrear, urlEditar } from '../../domain/publicacion';
  import type { NumeroReto } from '../../domain/tipos';
  import { copiar } from '../../services/portapapeles';
  import { album } from '../../state/album.svelte';
  import { interfaz } from '../../state/interfaz.svelte';

  let { n, editando = false, alGuardar }: { n: NumeroReto; editando?: boolean; alGuardar?: () => void } = $props();

  // los campos parten de lo que ya había; la ficha se crea de nuevo para cada reto
  // svelte-ignore state_referenced_locally
  const inicial = album.entrada(n);
  let repo = $state(inicial?.repo ?? '');
  let demo = $state(inicial?.demo ?? '');
  let error = $state('');
  let contenido = $state('');
  let aviso = $state('');
  let formulario = $state<HTMLFormElement>();

  const abrir = (url: string) => window.open(url, '_blank', 'noopener');
  const avisar = (ok: boolean) =>
    (aviso = ok ? 'Contenido copiado. En GitHub, reemplaza el archivo por él y pulsa Commit changes.' : 'No se pudo copiar: selecciónalo y cópialo a mano.');
  const ver = () => tick().then(() => formulario?.scrollIntoView({ block: 'end' }));

  async function enviar(e: SubmitEvent) {
    e.preventDefault();
    const links = { repo: repo.trim(), demo: demo.trim() };
    error = !esRepositorioGitHub(links.repo)
      ? 'Pega el enlace de un repositorio, como https://github.com/usuario/proyecto'
      : !esDemo(links.demo)
        ? 'Pega el enlace de la demo en línea, que empiece por https://'
        : '';
    if (error) return ver();

    // abrir y copiar van antes de cualquier espera: el navegador solo lo permite durante el clic
    if (!editando) {
      const entrada = album.completar(n, links)!;
      abrir(album.publicados[n] ? urlEditar(n) : urlCrear(n, entrada));
      // primero el aviso: al cerrar la ficha, `n` deja de tener valor
      interfaz.aviso = n;
      interfaz.fichaDe = null;
      interfaz.irAlSobre();
      return;
    }
    if (!album.publicados[n]) {
      album.editar(n, links);
      alGuardar?.();
      return;
    }
    contenido = contenidoDe(crearEntrada(links, album.publicados[n].fecha));
    const copiado = copiar(contenido, formulario);
    abrir(urlEditar(n));
    avisar(await copiado);
    ver();
  }
</script>

<form id="links" novalidate onsubmit={enviar} bind:this={formulario}>
  <label>Repositorio en GitHub<input name="repo" type="url" placeholder="https://github.com/usuario/proyecto" bind:value={repo} /></label>
  <label>Demo en línea<input name="demo" type="url" placeholder="https://" bind:value={demo} /></label>
  <p class="error" role="alert">{error}</p>
  {#if contenido}
    <p class="aviso" aria-live="polite">{aviso}</p>
    <textarea readonly rows="5" value={contenido}></textarea>
    <button type="button" class="boton" onclick={async () => avisar(await copiar(contenido, formulario))}>Copiar contenido</button>
  {/if}
</form>

<style>
  form {
    margin-top: 20px;
    border-top: 5px solid var(--tinta);
    padding-top: 12px;
  }
  label {
    display: block;
    font-weight: 700;
    margin-bottom: 10px;
  }
  input,
  textarea {
    display: block;
    width: 100%;
    margin-top: 4px;
    padding: 9px 10px;
    font: 18px var(--letra);
    background: #fffaf0;
    border: 3px solid var(--tinta);
    color: var(--tinta);
  }
  textarea {
    margin-bottom: 10px;
    resize: vertical;
  }
  .error {
    color: var(--rojo);
    font-weight: 700;
    margin-bottom: 8px;
  }
  .aviso {
    font-weight: 700;
  }
</style>
