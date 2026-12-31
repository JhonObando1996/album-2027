/** Balón con volumen: esfera iluminada con los pentágonos calculados. */
type V3 = [number, number, number];
type RGB = V3;

const unitario = (v: V3): V3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function caras(): { centro: V3; negra: boolean; peso: number }[] {
  const f = (1 + Math.sqrt(5)) / 2;
  const pent: V3[] = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) pent.push(unitario([0, a, b]), unitario([a, b, 0]), unitario([b, 0, a]));
  const hex: V3[] = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++) {
        const [p, q, r] = [pent[i]!, pent[j]!, pent[k]!];
        if (punto(p, q) > 0.4 && punto(p, r) > 0.4 && punto(q, r) > 0.4)
          hex.push(unitario([p[0] + q[0] + r[0], p[1] + q[1] + r[1], p[2] + q[2] + r[2]]));
      }
  return [...pent.map((centro) => ({ centro, negra: true, peso: 0 })), ...hex.map((centro) => ({ centro, negra: false, peso: 0.035 }))];
}

function dibujar(oscuro: RGB, claro: RGB): string {
  const n = 420;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = n;
  const g = lienzo.getContext('2d')!;
  const img = g.createImageData(n, n);
  const todas = caras();
  const luz = unitario([-0.55, -0.6, 0.75]);
  const [cr, sr, cq, sq] = [Math.cos(0.45), Math.sin(0.45), Math.cos(0.3), Math.sin(0.3)];

  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = ((x + 0.5) / n) * 2 - 1;
      const v = ((y + 0.5) / n) * 2 - 1;
      const r2 = u * u + v * v;
      if (r2 > 1) continue;
      const w = Math.sqrt(1 - r2);
      const a = u * cr + w * sr;
      const b = -u * sr + w * cr;
      const q: V3 = [a, v * cq - b * sq, v * sq + b * cq];
      let primera = -9;
      let segunda = -9;
      let negra = false;
      for (const cara of todas) {
        const s = punto(q, cara.centro) + cara.peso;
        if (s > primera) {
          segunda = primera;
          primera = s;
          negra = cara.negra;
        } else if (s > segunda) segunda = s;
      }
      const base = negra ? oscuro : claro;
      const difusa = Math.max(0, punto([u, v, w], luz));
      const sombra = (0.28 + 0.82 * difusa) * (primera - segunda < 0.009 ? 0.45 : 1);
      const brillo = Math.pow(difusa, 28) * 150;
      const i = (y * n + x) * 4;
      for (let t = 0; t < 3; t++) img.data[i + t] = Math.min(255, base[t]! * sombra + brillo);
      img.data[i + 3] = Math.min(255, (1 - Math.sqrt(r2)) * n * 128);
    }
  g.putImageData(img, 0, 0);
  return lienzo.toDataURL();
}

let cache: string | undefined;
export const balonDorado = (): string => (cache ??= dibujar([30, 24, 14], [255, 214, 90]));
