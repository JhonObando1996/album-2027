/** Lluvia de papelitos. Solo se usa al pegar una carta recién completada. */
export function lanzarConfeti(): void {
  const lienzo = document.createElement('canvas');
  const g = lienzo.getContext('2d')!;
  lienzo.className = 'confeti';
  lienzo.width = window.innerWidth;
  lienzo.height = window.innerHeight;
  document.body.appendChild(lienzo);

  const colores = ['#f8c016', '#f4e9c9', '#2f7a3d', '#fffaf0'];
  const trozos = Array.from({ length: 170 }, (_, i) => ({
    x: lienzo.width / 2 + (Math.random() - 0.5) * 240,
    y: lienzo.height * 0.55,
    vx: (Math.random() - 0.5) * lienzo.width * 0.9,
    vy: -300 - Math.random() * 620,
    a: Math.random() * 6,
    color: colores[i % colores.length]!,
  }));

  let inicio = 0;
  let antes = 0;
  requestAnimationFrame(function paso(ms) {
    inicio ||= antes = ms;
    const dt = Math.min(0.04, (ms - antes) / 1000);
    antes = ms;
    g.clearRect(0, 0, lienzo.width, lienzo.height);
    for (const p of trozos) {
      p.vy += 800 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += 7 * dt;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.fillStyle = p.color;
      g.fillRect(-6, -3, 12, 6 * Math.abs(Math.cos(p.a * 1.7)) + 1);
      g.restore();
    }
    if (ms - inicio < 2600) requestAnimationFrame(paso);
    else lienzo.remove();
  });
}
