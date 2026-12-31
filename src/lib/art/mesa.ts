/** Mesa de madera oscura con unos pocos objetos dibujados. */
import { aleatorio } from './aleatorio';

const TINTA = '#120e08';

export function pintarMesa(lienzo: HTMLCanvasElement, W: number, H: number): void {
  const g = lienzo.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  lienzo.width = W * dpr;
  lienzo.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  const forma = (d: string, color: string, grosor = 4) => {
    const p = new Path2D(d);
    g.fillStyle = color;
    g.fill(p);
    g.strokeStyle = TINTA;
    g.lineWidth = grosor;
    g.lineJoin = g.lineCap = 'round';
    g.stroke(p);
  };
  const objeto = (x: number, y: number, giro: number, escala: number, dibujo: () => void) => {
    g.save();
    g.translate(x, y);
    g.rotate(giro);
    g.scale(escala, escala);
    g.shadowColor = 'rgba(0,0,0,.6)';
    g.shadowBlur = 6;
    g.shadowOffsetX = 7;
    g.shadowOffsetY = 10;
    dibujo();
    g.restore();
  };

  const tijeras = () => {
    forma('M-6 -4 L96 -44 C104 -44 108 -38 100 -32 L8 10Z', '#cfc8b4');
    forma('M-6 4 L96 44 C104 44 108 38 100 32 L8 -10Z', '#aaa28c');
    for (const s of [-1, 1]) {
      forma(`M0 ${s * 2} C-18 ${s * 8} -26 ${s * 16} -44 ${s * 16} C-70 ${s * 6} -90 ${s * 22} -84 ${s * 42} C-76 ${s * 62} -42 ${s * 56} -36 ${s * 38} C-30 ${s * 28} -12 ${s * 16} 4 ${s * 10}Z`, '#f8c016');
      g.shadowColor = 'transparent';
      forma(`M-72 ${s * 32} C-72 ${s * 22} -50 ${s * 24} -50 ${s * 34} C-50 ${s * 46} -72 ${s * 44} -72 ${s * 32}Z`, '#2a1a0c', 3);
    }
    forma('M-5 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0', '#e6dfca', 3);
  };
  const sobreAbierto = (color: string) => () => {
    forma('M-52 -58 L-40 -70 L-26 -60 L-12 -72 L2 -60 L16 -71 L30 -59 L42 -69 L52 -58 L52 72 L40 78 L28 72 L16 78 L4 72 L-8 78 L-20 72 L-32 78 L-44 72 L-52 76Z', color);
    g.shadowColor = 'transparent';
    forma('M-52 -58 L-40 -70 L-26 -60 L-12 -72 L2 -60 L16 -71 L30 -59 L42 -69 L52 -58 C20 -44 -22 -44 -52 -58Z', '#3a2a0e', 3);
    g.fillStyle = 'rgba(255,250,220,.55)';
    g.beginPath();
    g.moveTo(-30, -44);
    g.lineTo(-12, -46);
    g.lineTo(-40, 66);
    g.lineTo(-50, 62);
    g.fill();
    g.fillStyle = TINTA;
    g.fillRect(-26, 0, 60, 9);
    g.fillRect(-18, 18, 44, 9);
  };
  const tira = () => forma('M-54 -12 L-40 -16 L-28 -10 L-14 -17 L0 -10 L14 -16 L28 -10 L42 -16 L54 -10 L52 12 L38 6 L26 13 L12 6 L-2 13 L-16 6 L-30 13 L-42 6 L-54 11Z', '#e0aa10', 3);
  const silbato = () => {
    g.strokeStyle = '#2f7a3d';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-34, -30);
    g.bezierCurveTo(-110, -90, -130, 30, -60, 50);
    g.bezierCurveTo(-10, 66, -70, 110, -130, 90);
    g.stroke();
    forma('M-8 -30 L74 -30 L74 -4 L36 -2 C44 30 14 50 -12 44 C-40 36 -46 0 -28 -18 C-22 -26 -16 -30 -8 -30Z', '#d9d2bd', 5);
    g.shadowColor = 'transparent';
    forma('M-18 8 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0', '#2a241a');
    forma('M22 -30 L40 -30 L36 -20 L26 -20Z', '#2a241a', 3);
    forma('M-40 -30 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0', '#b9b09a', 3);
  };

  /* tablas con vetas irregulares */
  const azar = aleatorio(53);
  let y = -20;
  while (y < H) {
    const alto = 110 + azar() * 70;
    g.fillStyle = ['#2b1c10', '#33210f', '#2f1e11', '#271a0f'][Math.floor(azar() * 4)]!;
    g.fillRect(0, y, W, alto);
    for (let i = 0; i < 16; i++) {
      let vy = y + 6 + azar() * (alto - 12);
      let x = -40 + azar() * W * 0.5;
      g.strokeStyle = azar() > 0.7 ? 'rgba(170,115,60,.16)' : 'rgba(0,0,0,.28)';
      g.lineWidth = 0.8 + azar() * 2.4;
      g.beginPath();
      g.moveTo(x, vy);
      const fin = x + W * (0.25 + azar() * 0.8);
      while (x < fin) {
        x += 70;
        vy += (azar() - 0.5) * 5;
        g.lineTo(x, vy);
      }
      g.stroke();
    }
    if (azar() > 0.35) {
      const nx = azar() * W;
      const ny = y + alto * (0.3 + azar() * 0.4);
      for (let k = 4; k > 0; k--) {
        g.strokeStyle = 'rgba(8,4,1,.5)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.ellipse(nx, ny, k * 9 + azar() * 4, k * 3.6, 0.02, 0, 7);
        g.stroke();
      }
    }
    g.fillStyle = '#100a05';
    g.fillRect(0, y + alto - 4, W, 4);
    g.fillStyle = 'rgba(190,135,75,.18)';
    g.fillRect(0, y + alto, W, 1.5);
    y += alto;
  }

  if (W <= 760) {
    objeto(70, H - 46, -0.5, 0.7, tijeras);
    objeto(W - 40, H - 30, 0.5, 0.6, sobreAbierto('#f8c016'));
    return;
  }
  const k = Math.max(0.7, Math.min(1.2, W / 1440));
  objeto(78, H - 118, -1.05, k, tijeras);
  objeto(92, 112, -0.35, k * 0.8, silbato);
  // a la derecha están las pestañas: todo lo demás va al lado izquierdo
  objeto(30, H * 0.36, 0.42, k * 0.85, sobreAbierto('#f8c016'));
  objeto(52, H * 0.59, -0.5, k * 0.8, sobreAbierto('#2f7a3d'));
  objeto(150, H - 26, 0.2, k * 0.75, tira);
}
