# Compone la mascota de «Tareas del hogar»: palo largo con cara, cerdas abajo.
# Dibuja el cuerpo en SVG (lo pinta Chrome), pega guantes, botines y balón, y añade el borde de cromo.
#   python diseno/escoba/recortar.py && python diseno/escoba/componer.py
import base64
import io
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

AQUI = Path(__file__).parent
DESTINO = AQUI.parents[1] / 'src/lib/assets/mascotas/escoba.webp'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
W, H = 760, 880
TINTA = '#14110c'


def pieza(nombre: str) -> str:
    """La pieza sin el borde crema anterior, como data URI."""
    px = np.array(Image.open(AQUI / f'{nombre}.png').convert('RGBA'))
    r, b, a = px[..., 0].astype(int), px[..., 2].astype(int), px[..., 3]
    claro = (a > 0) & (r > 244) & (b > 222)
    fuera = a < 60
    zonas, _ = ndimage.label(claro | fuera)
    exterior = np.isin(zonas, np.unique(zonas[fuera]))
    px[..., 3] = np.where(exterior, 0, a)
    salida = io.BytesIO()
    Image.fromarray(px).save(salida, 'PNG')
    return 'data:image/png;base64,' + base64.b64encode(salida.getvalue()).decode()


def imagen(nombre: str, x: int, y: int, ancho: int, giro: int = 0) -> str:
    original = Image.open(AQUI / f'{nombre}.png')
    alto = ancho * original.height / original.width
    return (f'<image href="{pieza(nombre)}" x="{x}" y="{y}" width="{ancho}" height="{alto:.0f}" '
            f'transform="rotate({giro} {x + ancho / 2} {y + alto / 2:.0f})"/>')


def miembro(d: str, grosor: int = 24) -> str:
    return f'<path d="{d}" fill="none" stroke="{TINTA}" stroke-width="{grosor}" stroke-linecap="round"/>'


CERDAS = ('M268 500 L392 500 C430 540 470 600 506 668 L466 650 L472 700 L430 668 L420 712 '
          'L386 672 L362 718 L340 674 L310 716 L292 672 L256 710 L248 666 L204 694 L212 650 '
          'L166 668 C196 602 232 540 268 500Z')
VETAS = ''.join(
    f'<path d="M{x0} 522 Q{(x0 + x1) / 2 + c} 590 {x1} {y1}" />'
    for x0, x1, y1, c in [(286, 222, 646, -14), (300, 262, 668, -8), (316, 302, 660, -4), (332, 340, 650, 0),
                          (346, 374, 662, 4), (360, 412, 650, 10), (374, 456, 638, 16)]
)

SVG = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="-50 -40 {W} {H}">
<g stroke-linejoin="round" transform="rotate(8 330 420)">
  <!-- líneas de movimiento -->
  <g fill="none" stroke="{TINTA}" stroke-width="7" stroke-linecap="round">
    <path d="M196 756 Q300 784 404 752"/><path d="M118 172 Q150 150 188 146"/><path d="M110 206 Q136 192 164 190"/>
  </g>
  <!-- piernas, por detrás de las cerdas -->
  {miembro('M290 620 C276 700 220 660 206 726')}
  {miembro('M368 620 C380 720 450 724 488 668')}
  <!-- brazos -->
  {miembro('M282 378 C220 404 176 388 128 330', 22)}
  {miembro('M374 356 C432 376 470 352 504 296', 22)}
  <!-- palo largo -->
  <path d="M290 46 C290 8 370 8 370 46 L376 480 L284 480Z" fill="#b8742c" stroke="{TINTA}" stroke-width="10"/>
  <path d="M348 40 C356 160 358 330 356 470 L370 470 L364 46Z" fill="#8c531b"/>
  <path d="M302 52 C300 90 300 130 300 168" fill="none" stroke="#e2a458" stroke-width="10" stroke-linecap="round"/>
  <g fill="none" stroke="#7a4716" stroke-width="5" stroke-linecap="round">
    <path d="M322 70 V132"/><path d="M340 96 V150"/><path d="M304 392 V450"/><path d="M332 410 V462"/><path d="M352 380 V420"/>
  </g>
  <circle cx="330" cy="44" r="13" fill="{TINTA}"/>
  <!-- cerdas -->
  <g transform="translate(0 500) scale(1 .8) translate(0 -500)"><path d="{CERDAS}" fill="#f7bd1c" stroke="{TINTA}" stroke-width="10"/>
  <g fill="none" stroke="#c98a0a" stroke-width="7" stroke-linecap="round">{VETAS}</g>
  <path d="M276 528 Q246 566 226 608" fill="none" stroke="#ffe27a" stroke-width="9" stroke-linecap="round"/></g>
  <!-- atadura verde y blanca -->
  <path d="M262 462 Q330 486 398 462 L404 522 Q330 548 256 522Z" fill="#2b7038" stroke="{TINTA}" stroke-width="10"/>
  <path d="M262 488 Q330 514 399 488" fill="none" stroke="#fffaf0" stroke-width="15"/>
  <!-- cara en el palo -->
  <path d="M276 188 Q330 170 384 188 Q400 270 380 336 Q330 366 280 336 Q260 270 276 188Z" fill="#cf8a3c"/>
  <g stroke="{TINTA}" stroke-width="7" fill="#fffaf0">
    <ellipse cx="304" cy="232" rx="24" ry="32"/><ellipse cx="356" cy="232" rx="24" ry="32"/>
  </g>
  <g fill="{TINTA}">
    <ellipse cx="312" cy="238" rx="13" ry="19"/><ellipse cx="350" cy="238" rx="13" ry="19"/>
  </g>
  <g fill="#fffaf0"><path d="M312 238 l15 -16 v16z"/><path d="M350 238 l15 -16 v16z"/></g>
  <g fill="none" stroke="{TINTA}" stroke-width="13" stroke-linecap="round">
    <path d="M272 186 L322 204"/><path d="M388 186 L338 204"/>
  </g>
  <path d="M283 288 Q330 300 377 288 C374 336 354 354 330 354 C306 354 286 336 283 288Z" fill="#2a120a" stroke="{TINTA}" stroke-width="8"/>
  <path d="M290 294 Q330 304 370 294 L368 308 Q330 318 292 308Z" fill="#fffaf0"/>
  <path d="M308 342 Q330 320 354 342 Q332 356 308 342Z" fill="#ef7b2e"/>
  <g fill="#ee6c2b" opacity=".85"><ellipse cx="281" cy="274" rx="13" ry="9"/><ellipse cx="379" cy="274" rx="13" ry="9"/></g>
</g>
<g transform="rotate(8 330 420)">{imagen('guante-izq', 36, 250, 122, 48)}
{imagen('guante-der', 476, 212, 122, 0)}
{imagen('botin-izq', 154, 680, 86, 8)}
{imagen('botin-der', 456, 604, 122, -10)}
{imagen('balon', 534, 494, 116)}</g>
</svg>'''

with tempfile.TemporaryDirectory() as tmp:
    pagina = Path(tmp) / 'escoba.svg'
    captura = Path(tmp) / 'escoba.png'
    pagina.write_text(SVG, encoding='utf-8')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', f'--user-data-dir={tmp}/perfil',
                    '--default-background-color=00000000', f'--window-size={W},{H}',
                    f'--screenshot={captura}', pagina.as_uri()], check=True, capture_output=True, timeout=60)
    cuerpo = Image.open(captura).convert('RGBA')

# mismo acabado que las otras tres: recorte ajustado y borde crema de cromo
cuerpo = cuerpo.crop(cuerpo.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
cuerpo.thumbnail((720, 720), Image.LANCZOS)
lienzo = Image.new('RGBA', (cuerpo.width + 32, cuerpo.height + 32), (0, 0, 0, 0))
lienzo.paste(cuerpo, (16, 16))
y, x = np.ogrid[-9:10, -9:10]
borde = ndimage.binary_dilation(np.array(lienzo.getchannel('A')) > 110, structure=(x * x + y * y <= 81))
fondo = Image.new('RGBA', lienzo.size, (255, 250, 236, 0))
fondo.putalpha(Image.fromarray((borde * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)))
fondo.alpha_composite(lienzo)
fondo.save(DESTINO, quality=92, method=6)
print(DESTINO.name, fondo.size)
