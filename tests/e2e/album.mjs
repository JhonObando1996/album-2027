// Prueba el álbum en Chrome real (protocolo DevTools): 0, 1 y 4 retos, en ambas vistas, a 1440 y 390 px.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const RAIZ = fileURLToPath(new URL('../..', import.meta.url));
const CAPTURAS = path.join(RAIZ, 'tests/e2e/capturas');
const TMP = path.join(RAIZ, 'tests/e2e/.tmp');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

const entrada = (n) => ({ repo: `https://github.com/usuario/reto-${n}`, demo: `https://reto-${n}.ejemplo.dev`, fecha: `2027-01-0${n}` });
const entradas = (cuantas) => Object.fromEntries(Array.from({ length: cuantas }, (_, i) => [i + 1, entrada(i + 1)]));
const esperados = (cuantas) => [1, 2, 3, 4].map((n) => (n <= cuantas ? 'completado' : n === cuantas + 1 ? 'disponible' : 'bloqueado')).join(' ');

const fallos = [];
const errores = [];
function comprobar(nombre, ok, detalle) {
  if (!ok) fallos.push(nombre);
  console.log(`${ok ? '  ok ' : 'FALLA'}  ${nombre}${ok || detalle === undefined ? '' : '  ' + JSON.stringify(detalle)}`);
}

/* ---------- una compilación por cada cantidad de retos publicados ---------- */
/** Compila con su propia carpeta de retos; la carpeta real `retos/` no se toca. */
async function compilar(cuantos) {
  const retos = path.join(TMP, `retos-${cuantos}`);
  const salida = path.join(TMP, `web-${cuantos}`);
  fs.mkdirSync(retos, { recursive: true });
  for (const [n, e] of Object.entries(entradas(cuantos))) fs.writeFileSync(path.join(retos, `${n}.json`), JSON.stringify(e));
  process.env.RETOS_DIR = retos;
  await build({ configFile: path.join(RAIZ, 'vite.config.ts'), root: path.join(RAIZ, 'src'), logLevel: 'error', build: { outDir: salida } });
  delete process.env.RETOS_DIR;
  return pathToFileURL(path.join(salida, 'index.html')).href;
}
fs.rmSync(TMP, { recursive: true, force: true });
const WEB = { 0: await compilar(0), 1: await compilar(1), 4: await compilar(4) };

/* ---------- conexión con Chrome ---------- */
fs.mkdirSync(CAPTURAS, { recursive: true });
const perfil = path.join(os.tmpdir(), 'album-e2e-' + Date.now());
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + perfil, '--hide-scrollbars', '--disable-gpu', 'about:blank']);

async function conectar(buscar) {
  for (let i = 0; i < 50; i++) {
    await dormir(200);
    try {
      const destino = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(buscar);
      if (destino) return destino;
    } catch {}
  }
  throw new Error('Chrome no respondió');
}

async function abrirPagina(destino) {
  const ws = new WebSocket(destino.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const espera = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) {
      espera.get(m.id)?.(m);
      espera.delete(m.id);
    }
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errores.push(`${m.params.entry.text} ${m.params.entry.url || ''}`);
  };
  const cdp = (method, params = {}) =>
    new Promise((r) => {
      espera.set(++id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const js = async (expr) => {
    const r = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true });
    if (r.result.exceptionDetails) errores.push(`${expr} -> ${r.result.exceptionDetails.exception.description}`);
    return r.result.result.value;
  };
  const foto = async (nombre) => {
    const r = await cdp('Page.captureScreenshot');
    fs.writeFileSync(path.join(CAPTURAS, nombre + '.png'), Buffer.from(r.result.data, 'base64'));
  };
  const medidas = (ancho, alto) => cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: 1, mobile: ancho < 500 });

  let inyeccion;
  /** Abre una web con el almacenamiento indicado; `window.open` solo queda anotado. */
  async function cargar(url, local = {}) {
    if (inyeccion) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: inyeccion });
    const fuente = `if (!sessionStorage.getItem('sembrado')) { localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(local)})) localStorage.setItem('t2027.' + k, JSON.stringify(v)); sessionStorage.setItem('sembrado', '1'); }
      window.__abiertos = []; window.open = (u) => { window.__abiertos.push(u); return null; };
      window.__oculta = false; Object.defineProperty(document, 'hidden', { get: () => window.__oculta });`;
    inyeccion = (await cdp('Page.addScriptToEvaluateOnNewDocument', { source: fuente })).result.identifier;
    await cdp('Runtime.evaluate', { expression: 'try { sessionStorage.clear() } catch {}' });
    await navegar(url);
  }
  async function navegar(url) {
    await cdp('Page.navigate', { url });
    await dormir(1400);
  }
  async function clic(selector) {
    const p = await js(`(() => { const e = ${selector}; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, ...p, button: 'left', clickCount: 1 });
    await dormir(350);
  }

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Log.enable');
  return { cdp, js, foto, medidas, cargar, navegar, clic };
}

/* ---------- mediciones ---------- */
const MEDIR = `(() => {
  const vis = (el) => el.getClientRects().length > 0 && !el.closest('[inert]');
  const rec = (el) => el.getBoundingClientRect();
  const cruza = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const escudos = [...document.querySelectorAll('.ranura')].filter(vis).map((el) => ({ n: el.dataset.n, r: rec(el.querySelector('svg > path')), h: rec(el.closest('.pagina')) }));
  const choques = [], fuera = [];
  const textos = [...document.querySelectorAll('.marcador, .cronica, h2, .subtitulo')].filter(vis);
  escudos.forEach((a, i) => {
    escudos.slice(i + 1).forEach((b) => cruza(a.r, b.r) && choques.push(a.n + '-' + b.n));
    if (a.r.left < a.h.left + 4 || a.r.right > a.h.right - 4 || a.r.top < a.h.top + 4 || a.r.bottom > a.h.bottom - 4) fuera.push(a.n);
    textos.forEach((t) => cruza(a.r, rec(t)) && choques.push(a.n + '-' + t.className.split(' ')[0]));
  });
  [...document.querySelectorAll('.etiqueta, .publicar')].filter(vis).forEach((el) => textos.forEach((t) => cruza(rec(el), rec(t)) && choques.push(el.className.split(' ')[0] + '-' + t.className.split(' ')[0])));
  const marcador = textos.find((t) => t.matches('.marcador'));
  const arco = [...document.querySelectorAll('.porteria')].find(vis);
  // puntos de la trayectoria tapados por algo
  const tapados = [];
  document.querySelectorAll('.jugada').forEach((svg) => {
    if (!vis(svg.closest('.pagina'))) return;
    const caja = rec(svg.closest('.pagina'));
    svg.querySelectorAll(':scope > path.plan').forEach((p, i) => {
      const L = p.getTotalLength(), M = p.getScreenCTM();
      for (let k = 8; k <= 92; k += 4) {
        const q = p.getPointAtLength((L * k) / 100).matrixTransform(M);
        if (q.x < caja.left || q.x > caja.right || q.y > innerHeight || q.y < 0) continue;
        for (const s of document.querySelectorAll('.ranura svg > path:first-of-type, .marcador, .cronica, h2, .subtitulo, #sobre, .etiqueta, .publicar')) {
          if (!vis(s)) continue;
          const r = rec(s);
          const dentro = s.tagName === 'path' ? document.elementsFromPoint(q.x, q.y).includes(s) : q.x > r.left && q.x < r.right && q.y > r.top && q.y < r.bottom;
          if (dentro) tapados.push('tramo ' + (i + 1) + ' bajo ' + (s.closest('.ranura')?.dataset.n || s.id || s.className || s.tagName));
        }
      }
    });
  });
  return {
    estados: Object.fromEntries([...document.querySelectorAll('.ranura')].filter(vis).map((e) => [e.dataset.n, e.dataset.estado])),
    etiquetas: [...document.querySelectorAll('.etiqueta')].filter(vis).length,
    marcador: marcador?.textContent.trim(),
    problemas: [...choques, ...fuera.map((n) => n + ' fuera'), ...new Set(tapados), ...(marcador && arco && cruza(rec(marcador), rec(arco)) ? ['marcador sobre el arco'] : [])],
  };
})()`;

const FICHA = `(() => { const d = document.getElementById('ficha'); const pie = [...d.querySelectorAll('footer .boton, footer button')];
  return { titulos: [...d.querySelectorAll('h4')].map((h) => h.textContent).join(), texto: d.textContent,
    campos: d.querySelectorAll('input').length, formulario: !!d.querySelector('form'), error: d.querySelector('.error')?.textContent || '',
    pie: pie.map((b) => b.textContent.trim()).join(), enlaces: [...d.querySelectorAll('footer a')].map((a) => a.href),
    pieVisible: pie.every((b) => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }) }; })()`;

/* ---------- recorrido ---------- */
const principal = await abrirPagina(await conectar((t) => t.type === 'page'));
// la vista normal se prueba en un contexto privado, sin nada guardado
const version = await (await fetch('http://127.0.0.1:9333/json/version')).json();
const navegador = await abrirPagina(version);
const { result: contexto } = await navegador.cdp('Target.createBrowserContext');
const { result: nueva } = await navegador.cdp('Target.createTarget', { url: 'about:blank', browserContextId: contexto.browserContextId });
const privada = await abrirPagina(await conectar((t) => t.id === nueva.targetId));

function herramientas(pagina, ancho) {
  const m = ancho < 500;
  const { js, foto, clic, cdp } = pagina;
  const pasar = async () => {
    await js(`document.querySelector('.pasar').click()`);
    await dormir(1200);
  };
  /** Pone a la vista la página del reto. */
  const irA = async (n) => {
    if (m && !(await js(`!!document.querySelector('.ranura[data-n="${n}"]')`))) await pasar();
  };
  /** Mide las dos páginas; deja a la vista la primera. */
  async function revisar(nombre) {
    await irA(1);
    const paginas = [await js(MEDIR)];
    await foto(nombre);
    if (m) {
      await pasar();
      paginas.push(await js(MEDIR));
      await foto(nombre + '-b');
      await pasar();
    }
    const problemas = paginas.flatMap((p) => p.problemas);
    comprobar(`${nombre}: nada se pisa`, problemas.length === 0, problemas);
    const estados = Object.assign({}, ...paginas.map((p) => p.estados));
    return {
      estados: [1, 2, 3, 4].map((n) => estados[n]).join(' '),
      etiquetas: paginas.reduce((total, p) => total + p.etiquetas, 0),
      marcadores: paginas.map((p) => p.marcador),
    };
  }
  const abrirFicha = async (n) => {
    await irA(n);
    await js(`document.querySelector('.ranura[data-n="${n}"]').click()`);
    await dormir(350);
  };
  const cerrarFicha = () => js(`document.querySelector('#ficha .cerrar').click()`);
  const escribir = async (campo, texto) => {
    await js(`(() => { const i = document.querySelector('#ficha input[name=${campo}]'); i.focus(); i.select(); })()`);
    await cdp('Input.insertText', { text: texto });
  };
  const enviar = () => clic(`document.querySelector('#ficha footer button[type=submit]')`);
  return { m, pasar, irA, revisar, abrirFicha, cerrarFicha, escribir, enviar };
}

for (const [ancho, alto] of [[1440, 900], [390, 844]]) {
  /* ----- vista normal ----- */
  console.log(`\n=== ${ancho} px, vista normal ===`);
  await privada.medidas(ancho, alto);
  const v = herramientas(privada, ancho);
  for (const cuantos of [0, 1, 4]) {
    const P = `p${ancho}-normal-${cuantos}`;
    // con retos guardados en el navegador y sin publicar: la vista normal no debe verlos
    await privada.cargar(WEB[cuantos] + '?vista=enero', { retos: entradas(4) });
    const r = await v.revisar(P);
    comprobar(`${cuantos} retos: ${esperados(cuantos)}`, r.estados === esperados(cuantos), r.estados);
    comprobar(`${cuantos} retos: avance ${cuantos}/4 en cada página`, r.marcadores.every((t) => t?.startsWith(`${cuantos} / 4`)), r.marcadores);
    const sobras = await privada.js(`document.querySelectorAll('.etiqueta, .publicar, #sobre, #aviso').length`);
    comprobar(`${cuantos} retos: sin nada de dueño en la página`, sobras === 0 && r.etiquetas === 0, sobras);

    await v.abrirFicha(1);
    await privada.foto(P + '-ficha');
    const f = await privada.js(FICHA);
    comprobar(`${cuantos} retos: ficha sin formulario ni revisiones`, !f.formulario && f.campos === 0 && !/revisi|sin publicar|editar|github/i.test(f.texto), f.texto);
    if (cuantos > 0) {
      comprobar(`${cuantos} retos: Objetivo, Qué incluye, Tecnologías y Fecha`, f.titulos === 'Objetivo,Qué incluye,Tecnologías,Fecha' && f.texto.includes('1 de enero de 2027'), f.titulos);
      comprobar(`${cuantos} retos: «Ver demo» y «Ver código» a la vista`, f.pie === 'Ver demo,Ver código' && f.pieVisible && f.enlaces.join() === `${entrada(1).demo}/,${entrada(1).repo}`, f);
    } else {
      comprobar('0 retos: sin botones ni fecha', f.pie === '' && f.titulos === 'Objetivo,Qué incluye,Tecnologías', f);
    }
    await v.cerrarFicha();
    if (cuantos > 0) {
      await v.irA(1);
      const carta = await privada.js(`document.querySelector('.ranura[data-n="1"] svg').textContent`);
      comprobar(`${cuantos} retos: carta con 01, jugada${v.m ? '' : ' y tecnologías'}`, carta.includes('01') && carta.includes('SAQUE') && carta.includes('TypeScript') === !v.m, carta);
    }
  }

  /* ----- modo dueño ----- */
  console.log(`\n=== ${ancho} px, modo dueño ===`);
  const { js, foto, cargar, clic, cdp, medidas } = principal;
  await medidas(ancho, alto);
  const d = herramientas(principal, ancho);
  const P = `p${ancho}-dueno`;
  const dueno = '?modo=dueno&vista=enero';

  for (const cuantos of [0, 1, 4]) {
    await cargar(WEB[0] + dueno, { retos: entradas(cuantos) });
    let r = await d.revisar(`${P}-${cuantos}-sin-publicar`);
    comprobar(`${cuantos} sin publicar: estados y etiquetas`, r.estados === esperados(cuantos) && r.etiquetas === cuantos, r);
    await cargar(WEB[cuantos] + dueno);
    r = await d.revisar(`${P}-${cuantos}-publicados`);
    comprobar(`${cuantos} publicados: sin etiquetas`, r.estados === esperados(cuantos) && r.etiquetas === 0, r);
  }

  // lo publicado se ve pegado aunque el navegador no recuerde nada
  await cargar(WEB[4] + dueno, { retos: entradas(2), marcas: {} });
  await js(`localStorage.clear()`);
  await cdp('Page.reload');
  await dormir(4000);
  comprobar('localStorage borrado: sigue en modo dueño sin retos guardados', (await js(`localStorage.getItem('t2027.retos')`)) === null);
  const borrado = await d.revisar(`${P}-4-publicados-sin-almacenamiento`);
  comprobar('4 publicados sin localStorage: los 4 pegados', borrado.estados === esperados(4) && borrado.etiquetas === 0, borrado);
  const sobres = await js(`document.querySelectorAll('#sobre, #revelado, #aviso').length`);
  comprobar('4 publicados sin localStorage: ningún sobre', sobres === 0, sobres);

  // completar el primer reto como lo haría el dueño
  await cargar(WEB[0] + dueno);
  await d.abrirFicha(1);
  let f = await js(FICHA);
  comprobar('ficha: pide dos links y muestra «Completar reto»', f.campos >= 11 && f.pie === 'Completar reto' && f.pieVisible, f);
  await d.escribir('repo', 'https://gitlab.com/a/b');
  await d.enviar();
  comprobar('rechaza un repositorio que no es de GitHub', (await js(FICHA)).error.includes('repositorio'));
  await d.escribir('repo', entrada(1).repo);
  await d.enviar();
  comprobar('la demo es obligatoria', (await js(FICHA)).error.includes('demo'));
  await d.escribir('demo', 'http://inseguro.dev');
  await d.enviar();
  comprobar('rechaza una demo sin https', (await js(FICHA)).error.includes('https'));
  await foto(P + '-ficha-error');

  // GitHub se abre en otra pestaña: mientras esta esté oculta, el sobre espera
  await d.escribir('demo', entrada(1).demo);
  await js(`window.__oculta = true`);
  await d.enviar();
  await dormir(2500);
  comprobar('con la pestaña oculta el sobre espera sin abrirse', await js(`!!document.getElementById('sobre') && !document.getElementById('revelado')`));
  const url = new URL(await js(`window.__abiertos[0]`));
  const archivo = JSON.parse(url.searchParams.get('value'));
  comprobar('abre el archivo nuevo en GitHub', url.href.startsWith('https://github.com/JhonObando1996/album-2027/new/main?') && url.searchParams.get('filename') === 'retos/1.json', url.href);
  comprobar('con los links y la fecha', archivo.repo === entrada(1).repo && archivo.demo === entrada(1).demo && /^\d{4}-\d\d-\d\d$/.test(archivo.fecha), archivo);
  await js(`window.__oculta = false; document.dispatchEvent(new Event('visibilitychange'))`);
  await dormir(5000);
  comprobar('al volver, el sobre se abre y sale la carta', await js(`!!document.getElementById('revelado')`));
  await foto(P + '-reveal');
  await dormir(5500);
  await foto(P + '-aviso');
  comprobar('avisa del paso que falta', await js(`document.querySelector('#aviso')?.textContent.includes('Falta un paso: pulsa Commit changes en GitHub para que todos lo vean') ?? false`));
  const encima = await js(`(() => { const a = document.getElementById('aviso').getBoundingClientRect();
    return [...document.querySelectorAll('.cronica, .marcador, .pasar, .ranura, .publicar')].filter((e) => { const r = e.getBoundingClientRect(); return !e.closest('[inert]') && r.left < a.right && a.left < r.right && r.top < a.bottom && a.top < r.bottom; }).map((e) => e.className); })()`);
  comprobar('el aviso no tapa textos ni botones', encima.length === 0, encima);
  await js(`document.querySelector('#aviso button').click()`);
  let r = await d.revisar(P + '-completado');
  comprobar('la carta queda pegada, sin publicar, y abre el siguiente', r.estados === esperados(1) && r.etiquetas === 1, r);
  await cdp('Page.reload');
  await dormir(1400);
  r = await d.revisar(P + '-recargado');
  comprobar('tras recargar sigue igual y sin sobre', r.estados === esperados(1) && !(await js(`!!document.getElementById('sobre')`)), r);

  await d.abrirFicha(1);
  await foto(P + '-ficha-sin-publicar');
  f = await js(FICHA);
  comprobar('ficha sin publicar: botones y «Publicar en GitHub»', f.pie === 'Ver demo,Ver código,Editar links' && f.pieVisible && f.texto.includes('Publicar en GitHub'), f.pie);
  await clic(`document.querySelector('#ficha footer .secundario')`);
  await d.escribir('demo', 'https://otra.ejemplo.dev');
  await d.enviar();
  f = await js(FICHA);
  comprobar('editar sin publicar actualiza los links', f.enlaces[0] === 'https://otra.ejemplo.dev/', f.enlaces);
  await d.cerrarFicha();

  // editar un reto ya publicado
  await cargar(WEB[1] + dueno);
  await d.abrirFicha(1);
  await clic(`document.querySelector('#ficha footer .secundario')`);
  await d.escribir('demo', 'https://nueva.ejemplo.dev');
  await d.enviar();
  const edicion = 'https://github.com/JhonObando1996/album-2027/edit/main/retos/1.json';
  comprobar('editar abre el archivo en GitHub', await js(`window.__abiertos.length === 2 && window.__abiertos.every((u) => u === '${edicion}')`));
  const copia = await js(`({ aviso: document.querySelector('#ficha .aviso').textContent, contenido: document.querySelector('#ficha textarea').value })`);
  comprobar('copia el contenido nuevo', copia.aviso.startsWith('Contenido copiado') && JSON.parse(copia.contenido).demo === 'https://nueva.ejemplo.dev' && JSON.parse(copia.contenido).fecha === '2027-01-01', copia);
  await foto(P + '-ficha-editar');
  await d.cerrarFicha();

  // los cuatro seguidos, con movimiento reducido
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await cargar(WEB[0] + dueno);
  for (let n = 1; n <= 4; n++) {
    await d.abrirFicha(n);
    await d.escribir('repo', entrada(n).repo);
    await d.escribir('demo', entrada(n).demo);
    await d.enviar();
    await dormir(300);
    await js(`document.getElementById('pegar')?.click()`);
    await dormir(300);
  }
  r = await d.revisar(P + '-cuatro-seguidos');
  comprobar('se completan los cuatro en orden', r.estados === esperados(4) && r.etiquetas === 4, r);
  comprobar('movimiento reducido: sin confeti', !(await js(`!!document.querySelector('.confeti')`)));
  await cdp('Emulation.setEmulatedMedia', { features: [] });
}

/* ---------- el index.html real, como con doble clic ---------- */
console.log('\n=== index.html de la raíz ===');
await privada.cargar(new URL('../../index.html', import.meta.url).href + '?vista=enero');
const publicados = fs.existsSync(path.join(RAIZ, 'retos')) ? fs.readdirSync(path.join(RAIZ, 'retos')).filter((a) => a.endsWith('.json')).length : 0;
comprobar(`abre con ${publicados} retos publicados`, await privada.js(`document.querySelector('.marcador').textContent.startsWith('${publicados} / 4')`));

comprobar('sin errores de JavaScript', errores.length === 0, errores);
console.log(fallos.length ? `\n${fallos.length} comprobaciones fallan` : '\nTodo correcto');
await navegador.cdp('Target.disposeBrowserContext', { browserContextId: contexto.browserContextId });
chrome.kill();
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(fallos.length ? 1 : 0);
