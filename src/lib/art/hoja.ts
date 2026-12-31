/** Arte impreso de la doble página de enero (1200 x 820). */
import { aleatorio } from './aleatorio';

type Punto = [number, number];

function dibujar(): string {
  const W = 1200;
  const H = 820;
  const lienzo = document.createElement('canvas');
  lienzo.width = W * 1.5;
  lienzo.height = H * 1.5;
  const g = lienzo.getContext('2d')!;
  g.scale(1.5, 1.5);
  const azar = aleatorio(27);

  const trazar = (puntos: Punto[]) => {
    g.beginPath();
    puntos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  };
  /** Borde de papel rasgado, de izquierda a derecha. */
  const borde: Punto[] = Array.from({ length: 101 }, (_, i) => [(W * i) / 100, 318 - (168 * i) / 100 + (azar() - 0.5) * 9]);
  const franja = (subida: number, color: string) => {
    g.fillStyle = color;
    trazar([...borde.map(([x, y]): Punto => [x, y - subida]), [W, H], [0, H]]);
    g.fill();
  };

  g.fillStyle = '#f4e9c9';
  g.fillRect(0, 0, W, H);
  franja(56, '#14110c');
  franja(34, '#f8c016');
  franja(8, '#fffaf0');

  g.save();
  trazar([...borde, [W, H], [0, H]]);
  g.clip();
  g.translate(600, 540);
  g.rotate(-0.139);
  for (let i = -10; i < 10; i++) {
    g.fillStyle = i % 2 ? '#1f6a33' : '#2a7d3d';
    g.fillRect(i * 92, -560, 92, 1120);
  }
  g.strokeStyle = 'rgba(244,233,201,.85)';
  g.lineWidth = 5;
  g.strokeRect(-560, -250, 1120, 500);
  trazar([[0, -250], [0, 250]]);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, 130, 0, 7);
  g.stroke();
  g.strokeRect(-560, -150, 170, 300);
  g.strokeRect(390, -150, 170, 300);
  for (let i = 0; i < 9000; i++) {
    const x = azar() * 1400 - 700;
    const y = azar() * 1100 - 550;
    g.fillStyle = azar() > 0.5 ? 'rgba(6,32,12,.35)' : 'rgba(200,235,140,.2)';
    g.fillRect(x, y, 1.4, 3 + azar() * 3);
  }
  g.restore();
  return lienzo.toDataURL('image/jpeg', 0.92);
}

let cache: string | undefined;
export const hojaEnero = (): string => (cache ??= dibujar());
