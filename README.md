# Temporada 2027

Álbum de cromos con los retos de programación de cada mes. Hecho con Svelte 5, TypeScript y Vite.

## Verlo

Ejecuta `npm install` y `npm run build` una vez; después abre `index.html` con doble clic. No necesita servidor ni internet. Los retos completados aparecen pegados; su ficha muestra qué incluye, la fecha y los botones **Ver demo** y **Ver código**.

## Completar un reto

1. Abre el álbum con `?modo=dueno` al final de la dirección. El navegador lo recuerda; `?modo=publico` lo quita. Es comodidad, no seguridad.
2. Toca el reto, pega el repositorio de GitHub y la demo (`https`) y pulsa **Completar reto**. La carta se pega y se desbloquea el siguiente.
3. Se abre GitHub con el archivo `retos/N.json` ya escrito: pulsa **Commit changes**.
4. Hasta que la web se vuelva a compilar con ese archivo, la carta dice **Sin publicar** y solo la ves tú.

**Editar links** abre el archivo en GitHub y copia el contenido nuevo para pegarlo encima.

## Datos

Un reto está completado si existe `retos/N.json`, sus links son válidos y los anteriores también están completados.

```json
{ "repo": "https://github.com/usuario/proyecto", "demo": "https://proyecto.ejemplo.dev", "fecha": "2027-01-03" }
```

Los archivos se incluyen al compilar. El repositorio y la rama a los que se publica están en `src/lib/config.ts`.

## Publicar la web

El proyecto debe estar en el repositorio configurado y el alojamiento debe compilarlo de nuevo en cada commit:

- Orden de compilación: `npm run build`
- Carpeta que se publica: `dist`

## Desarrollar

```
npm install
npm run dev        # servidor con recarga al guardar
npm run check      # tipos y componentes
npm test           # reglas
npm run test:e2e   # compila y prueba 0, 1 y 4 retos en Chrome a 1440 y 390 px
npm run build      # genera dist/ e index.html
```

`index.html` de la raíz es el resultado de compilar: no lo edites a mano.

## Dónde está cada cosa

| Carpeta | Contenido |
|---|---|
| `retos` | Un archivo por reto completado. La crea el primer commit. |
| `src/lib/domain` | Reglas, retos, formato y direcciones de publicación. Sin DOM. |
| `src/lib/state` | Estado del juego y de la interfaz. |
| `src/lib/services` | Retos publicados, almacenamiento, modo y portapapeles. |
| `src/lib/art` | Dibujo en lienzo: mesa, página, balón, confeti. |
| `src/lib/components` | Álbum, página, cartas y ficha. |
| `src/lib/assets` | Mascotas y siluetas. |
| `tests` | Pruebas unitarias y en navegador. |
| `diseno` | Imágenes originales y guiones que generan la escoba y las siluetas. |
