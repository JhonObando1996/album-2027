import path from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(() => ({
  root: 'src',
  base: './',
  // retos/N.json: los retos publicados. Las pruebas compilan con otra carpeta mediante RETOS_DIR.
  resolve: { alias: { '@retos': path.resolve(process.env.RETOS_DIR ?? 'retos') } },
  plugins: [svelte({ configFile: false }), viteSingleFile()],
  build: { outDir: '../dist', emptyOutDir: true },
}));
