<!-- Marco común de las cartas: forma de escudo propia, rayos y reflejo de lámina. -->
<script lang="ts" module>
  export const FORMA =
    'M180 6 C206 28 238 34 270 28 C282 50 310 60 348 56 C340 82 342 104 354 122 L354 410 C354 446 320 462 274 474 C234 486 200 498 180 516 C160 498 126 486 86 474 C40 462 6 446 6 410 L6 122 C18 104 20 82 12 56 C50 60 78 50 90 28 C122 34 154 28 180 6Z';
  export const VISTA = '-30 -50 420 590';

  export const TIPOS = {
    oro: { fondo: ['#fff0ad', '#e8b931', '#9c6f10'], tinta: '#2b1d03', filo: '#fff3bd', rayo: '#fff6cc' },
    negra: { fondo: ['#3a3226', '#14110c', '#050403'], tinta: '#ffd34a', filo: '#e8b931', rayo: '#e8b931' },
    cesped: { fondo: ['#55a761', '#2b7038', '#0f3a1a'], tinta: '#fdf3cf', filo: '#f8c016', rayo: '#fdf3cf' },
    marfil: { fondo: ['#fffaf0', '#f0e2b9', '#bfa66c'], tinta: '#191510', filo: '#c9961c', rayo: '#c9961c' },
  } as const;

  const RAYOS = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const b = a + 0.16;
    return `M180 180 L${180 + 520 * Math.cos(a)} ${180 + 520 * Math.sin(a)} L${180 + 520 * Math.cos(b)} ${180 + 520 * Math.sin(b)}Z`;
  }).join(' ');
</script>

<script lang="ts">
  import type { TipoCarta } from '../../domain/tipos';

  let { tipo }: { tipo: TipoCarta } = $props();
  const id = $props.id();
  const colores = $derived(TIPOS[tipo]);
</script>

<defs>
  <linearGradient id="f-{id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color={colores.fondo[0]} />
    <stop offset=".48" stop-color={colores.fondo[1]} />
    <stop offset="1" stop-color={colores.fondo[2]} />
  </linearGradient>
  <clipPath id="c-{id}"><path d={FORMA} /></clipPath>
</defs>
<path d={FORMA} fill="none" stroke="#fffdf4" stroke-width="19" stroke-linejoin="round" />
<path d={FORMA} fill="url(#f-{id})" />
<g clip-path="url(#c-{id})">
  <path d={RAYOS} fill={colores.rayo} opacity=".15" />
  <path class="reflejo" d="M-190 560 L60 -40 L120 -40 L-130 560Z M-100 560 L150 -40 L168 -40 L-82 560Z" fill="#fff" opacity=".18" />
</g>
<path d={FORMA} fill="none" stroke={colores.filo} stroke-width="6" />
