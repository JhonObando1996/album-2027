# Recorta de la escoba anterior las piezas que se reutilizan: guantes, botines y balón.
from pathlib import Path
from PIL import Image, ImageDraw

AQUI = Path(__file__).parent
PIEZAS = {
    'guante-izq': [(8, 372), (60, 360), (118, 366), (132, 385), (126, 410), (100, 418), (90, 468), (55, 462), (40, 420), (8, 400)],
    'guante-der': [(424, 325), (440, 300), (446, 268), (475, 268), (500, 285), (535, 280), (548, 305), (535, 355), (505, 362), (490, 335), (462, 352), (438, 362)],
    'botin-der': [(382, 578), (420, 556), (440, 530), (470, 528), (506, 545), (508, 575), (470, 610), (420, 632), (400, 625)],
    'botin-izq': [(136, 628), (168, 610), (190, 625), (192, 655), (215, 690), (212, 720), (180, 732), (150, 728), (130, 690), (128, 650)],
    'balon': [(484, 470), (500, 434), (535, 418), (575, 424), (604, 455), (610, 492), (592, 525), (555, 544), (515, 538), (492, 515)],
}
original = Image.open(AQUI / 'anterior.webp').convert('RGBA')
for nombre, puntos in PIEZAS.items():
    mascara = Image.new('L', original.size, 0)
    ImageDraw.Draw(mascara).polygon(puntos, fill=255)
    pieza = Image.new('RGBA', original.size, (0, 0, 0, 0))
    pieza.paste(original, (0, 0), mascara)
    pieza.crop(mascara.getbbox()).save(AQUI / f'{nombre}.png')
