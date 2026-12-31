# Silueta de un solo color a partir del contorno exterior de cada mascota, sin huecos.
#   python diseno/siluetas.py
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ASSETS = Path(__file__).parents[1] / 'src/lib/assets'
(ASSETS / 'siluetas').mkdir(exist_ok=True)

# El calendario lleva llamas que tapan su forma: aquí se marcan las partes que sí cuentan
# (coordenadas sobre assets/mascotas/calendario.webp) y las anillas se dibujan aparte.
CALENDARIO = {
    'hoja': [(108, 344), (322, 220), (366, 262), (480, 386), (442, 500), (420, 558), (332, 604), (252, 610), (206, 560), (170, 480)],
    'brazo-izq': [(10, 575), (48, 522), (118, 528), (182, 462), (224, 484), (160, 576), (170, 632), (104, 668), (30, 640)],
    'brazo-der': [(372, 182), (466, 180), (492, 270), (460, 312), (446, 350), (418, 396), (384, 372), (412, 306), (380, 280)],
    'pierna-arriba': [(523, 192), (548, 179), (580, 186), (602, 218), (642, 250), (644, 286), (620, 306), (588, 314), (532, 446), (482, 420), (562, 296), (540, 262), (527, 232)],
    'pantalon-y-pierna-abajo': [(436, 384), (500, 388), (566, 520), (548, 622), (552, 735), (462, 766), (415, 660), (494, 610), (502, 566), (430, 602), (330, 606), (420, 500)],
}
ANILLAS = [(150, 322), (189, 299), (228, 277), (267, 254)]


def partes_del_calendario(rgb: np.ndarray) -> np.ndarray:
    tamano = (rgb.shape[1], rgb.shape[0])
    mascara = Image.new('L', tamano, 0)
    for puntos in CALENDARIO.values():
        ImageDraw.Draw(mascara).polygon(puntos, fill=255)
    ImageDraw.Draw(mascara).ellipse([532, 46, 654, 168], fill=255)  # balón
    partes = np.array(mascara) > 0
    # detrás de la mano derecha hay fuego: allí solo cuentan el trazo negro y el guante crema
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    mano = np.zeros_like(partes)
    mano[180:322, 372:500] = True
    guante_o_trazo = (rgb[..., 3] > 110) & (((r < 90) & (g < 90) & (b < 90)) | ((r > 222) & (g > 212) & (b > 180)))
    limpia = ndimage.binary_opening(partes & mano & guante_o_trazo, iterations=2)
    limpia = ndimage.binary_dilation(ndimage.binary_closing(limpia, iterations=6), iterations=3)
    return (partes & ~mano) | ndimage.binary_fill_holes(limpia)


def anillas(tamano: tuple[int, int]) -> np.ndarray:
    mascara = Image.new('L', tamano, 0)
    lapiz = ImageDraw.Draw(mascara)
    for x, y in ANILLAS:
        punta = (x - 29, y - 50)
        lapiz.line([(x, y + 8), punta], fill=255, width=22)
        lapiz.ellipse([punta[0] - 15, punta[1] - 15, punta[0] + 15, punta[1] + 15], fill=255)
    return np.array(mascara) > 0

for origen in sorted((ASSETS / 'mascotas').glob('*.webp')):
    pixeles = np.array(Image.open(origen).convert('RGBA'))
    alfa = pixeles[..., 3]
    # se descuenta el borde crema; la apertura quita las líneas de movimiento
    forma = ndimage.binary_erosion(np.pad(alfa > 110, 20), iterations=8)
    forma = ndimage.binary_opening(forma, iterations=4)
    # recortar antes de rellenar: las llamas encierran fondo vacío
    if origen.stem == 'calendario':
        forma[20:-20, 20:-20] &= partes_del_calendario(pixeles)
    forma = ndimage.binary_fill_holes(forma)[20:-20, 20:-20]
    tamano = (alfa.shape[1], alfa.shape[0])
    zonas, n = ndimage.label(forma)
    areas = ndimage.sum(forma, zonas, range(1, n + 1))
    forma = np.isin(zonas, np.nonzero(areas >= areas.max() * 0.02)[0] + 1)
    if origen.stem == 'calendario':
        forma |= anillas(tamano)
    imagen = Image.new('RGBA', (alfa.shape[1], alfa.shape[0]), (20, 17, 12, 0))
    imagen.putalpha(Image.fromarray((forma * 255).astype('uint8')))
    imagen.save(ASSETS / 'siluetas' / f'{origen.stem}.png', optimize=True)
    print(origen.stem, imagen.size)
