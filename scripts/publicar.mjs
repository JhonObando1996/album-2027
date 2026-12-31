// Deja el álbum en la raíz para abrirlo con doble clic. Lo que se publica es dist/.
import { copyFileSync } from 'node:fs';

copyFileSync('dist/index.html', 'index.html');
console.log('index.html actualizado');
