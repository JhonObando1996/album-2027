<!-- Ficha de un reto en un diálogo nativo. -->
<script lang="ts">
  import { MASCOTAS, SILUETAS } from '../../art/mascotas';
  import { fechaLarga } from '../../domain/formato';
  import { urlCrear, urlEditar } from '../../domain/publicacion';
  import { reto, TECNOLOGIAS_TEXTO } from '../../domain/retos';
  import type { NumeroReto } from '../../domain/tipos';
  import { album } from '../../state/album.svelte';
  import { interfaz } from '../../state/interfaz.svelte';
  import Links from './Links.svelte';

  let { n }: { n: NumeroReto } = $props();

  const NOMBRES = { bloqueado: 'Bloqueado', disponible: 'Disponible', sobre: 'En el sobre', completado: 'Completado' };
  const datos = $derived(reto(n));
  const estado = $derived(album.estado(n));
  const completado = $derived(estado === 'completado');
  const entrada = $derived(completado ? album.entrada(n) : undefined);
  const fecha = $derived(fechaLarga(entrada?.fecha));
  const sinPublicar = $derived(completado && album.sinPublicar(n));

  let editando = $state(false);
  let guardado = $state(false);

  function editar() {
    editando = true;
    guardado = false;
    // lo publicado se cambia en GitHub; lo pendiente, aquí mismo
    if (album.publicados[n]) window.open(urlEditar(n), '_blank', 'noopener');
  }
  function alGuardar() {
    editando = false;
    guardado = true;
  }

  const abierta = (dialogo: HTMLDialogElement) => dialogo.showModal();
  const cerrar = () => (interfaz.fichaDe = null);
</script>

<dialog id="ficha" aria-label="Ficha del reto" {@attach abierta} onclose={cerrar} onclick={(e) => e.target === e.currentTarget && cerrar()}>
  <div class="hoja">
    <button type="button" class="cerrar" onclick={cerrar}>Cerrar</button>
    <header>
      <img src={(estado === 'bloqueado' ? SILUETAS : MASCOTAS)[datos.mascota]} alt="" class={{ silueta: estado === 'bloqueado' }} />
      <div>
        <h3>{datos.nombre}</h3>
        <p>Semana {datos.n}. Jugada: {datos.jugada.toLowerCase()}.</p>
        <p class="estado {estado}">{NOMBRES[estado]}</p>
      </div>
    </header>

    {#if estado === 'bloqueado'}
      <p class="nota">Se desbloquea cuando {album.dueno ? 'completes' : 'esté completado'} {reto((n - 1) as NumeroReto).nombre}.</p>
    {/if}

    <h4>Objetivo</h4>
    <p>{datos.objetivo}</p>
    <h4>Qué incluye</h4>
    <ul class={['requisitos', { lectura: !album.dueno }]}>
      {#each datos.incluye as punto, i (i)}
        <li>
          {#if album.dueno}
            <label>
              <input type="checkbox" disabled={estado === 'bloqueado'} checked={album.marcas[n]?.[i] ?? false} onchange={(e) => album.marcar(n, i, e.currentTarget.checked)} />
              {punto}
            </label>
          {:else}
            {punto}
          {/if}
        </li>
      {/each}
    </ul>
    <h4>Tecnologías</h4>
    <p>{TECNOLOGIAS_TEXTO}</p>
    {#if fecha}
      <h4>Fecha</h4>
      <p>Completado el {fecha}.</p>
    {/if}

    {#if sinPublicar && entrada}
      <div class="publicar">
        <p>Sin publicar. Falta un paso: pulsa Commit changes en GitHub para que todos lo vean.</p>
        <a class="boton" href={urlCrear(n, entrada)} target="_blank" rel="noopener">Publicar en GitHub</a>
      </div>
    {/if}
    {#if guardado}<p class="nota" aria-live="polite">Links guardados. Publícalos para que todos los vean.</p>{/if}

    {#if album.dueno && (estado === 'disponible' || editando)}
      <Links {n} {editando} {alGuardar} />
    {/if}
  </div>

  {#if entrada}
    <footer>
      {#if editando}
        <button type="submit" form="links" class="boton">{album.publicados[n] ? 'Copiar y abrir GitHub' : 'Guardar links'}</button>
      {:else}
        <a class="boton" href={entrada.demo} target="_blank" rel="noopener">Ver demo</a>
        <a class="boton" href={entrada.repo} target="_blank" rel="noopener">Ver código</a>
        {#if album.dueno}<button type="button" class="secundario" onclick={editar}>Editar links</button>{/if}
      {/if}
    </footer>
  {:else if album.dueno && estado === 'disponible'}
    <footer><button type="submit" form="links" class="boton">Completar reto</button></footer>
  {/if}
</dialog>

<style>
  dialog {
    width: min(600px, 94vw);
    max-height: 90dvh;
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: 0;
    background: var(--grano), var(--crema);
    color: var(--tinta);
    font-size: 20px;
    line-height: 1.3;
    box-shadow: 9px 9px 0 var(--amarillo), 18px 18px 0 rgba(0, 0, 0, 0.5);
  }
  dialog::backdrop {
    background: rgba(10, 7, 3, 0.82);
  }
  dialog[open] {
    display: flex;
    flex-direction: column;
  }
  .hoja {
    min-height: 0;
    overflow: auto;
    padding: 26px 30px 30px;
  }
  footer {
    flex: none;
    padding: 12px 30px 16px;
    border-top: 4px solid var(--tinta);
  }
  header {
    display: flex;
    gap: 18px;
    align-items: center;
    margin-bottom: 6px;
  }
  img {
    width: 132px;
    height: 132px;
    object-fit: contain;
  }
  .silueta {
    opacity: 0.3;
  }
  h3 {
    font: 400 42px/1.05 var(--titular);
    text-transform: uppercase;
  }
  h4 {
    font: 400 24px/1.1 var(--titular);
    margin: 18px 0 6px;
  }
  .cerrar {
    float: right;
    background: var(--tinta);
    color: var(--crema);
    padding: 5px 14px;
    font-weight: 700;
    margin-left: 10px;
  }
  .estado {
    display: inline-block;
    margin-top: 6px;
    padding: 1px 10px 3px;
    font-weight: 700;
    border: 3px solid var(--tinta);
  }
  .disponible {
    background: var(--amarillo);
  }
  .completado,
  .sobre {
    background: #2b7038;
    color: #fffaf0;
  }
  .nota {
    margin-top: 10px;
    font-weight: 700;
  }
  .requisitos {
    list-style: none;
  }
  .requisitos label {
    display: flex;
    gap: 10px;
    padding: 5px 0;
  }
  .lectura {
    list-style: disc;
    padding-left: 22px;
  }
  input {
    width: 22px;
    height: 22px;
    flex: none;
    accent-color: #2b7038;
  }
  .publicar {
    margin-top: 18px;
    border: 4px solid var(--amarillo);
    padding: 12px 14px;
  }
  .publicar p {
    font-weight: 700;
    margin-bottom: 10px;
  }
  .publicar a {
    display: inline-block;
    text-decoration: none;
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  footer .boton {
    flex: 1 1 180px;
    text-align: center;
    text-decoration: none;
  }
  footer .secundario {
    flex-basis: 100%;
    background: none;
    font-size: 19px;
    font-weight: 700;
    text-decoration: underline;
  }
  @media (max-width: 760px) {
    dialog {
      font-size: 18px;
    }
    .hoja {
      padding: 18px 18px 24px;
    }
    footer {
      padding: 10px 18px 12px;
    }
    img {
      width: 92px;
      height: 92px;
    }
    h3 {
      font-size: 30px;
    }
  }
</style>
