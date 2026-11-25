"""Pinta los fondos de combate de cada acto: jungla de la Grieta, río de los dragones y base enemiga en ruinas.

Uso (desde design/):  python tools/paint_battles.py [act1 act2 act3]  ->  assets/battle/<acto>.jpg (1600×900)
El tercio inferior queda oscuro y despejado: ahí se colocan los campeones y los enemigos.
"""
import pathlib
import sys
import numpy as np
import paintlib as P

P.setup(1600, 900)
from paintlib import *  # noqa: E402,F401
from paint_regions import trees  # noqa: E402  (mismos pinos dentados)

OUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "battle"


def ground(img, top, base, seed):
    """Suelo del escenario: banda oscura con textura, para que las figuras destaquen."""
    g = smooth(top, top + 70, Y)
    tex = (0.75 + 0.4 * fbm(40, 14, 4, seed))[..., None]
    img = mix(img, base * tex, g)
    return mix(img, col(0, 0, 0), smooth(top + 40, 900, Y) * 0.55)


def act1():
    # Jungla de la Grieta: dosel verde, haces de luz entre los árboles y niebla teal a ras de suelo.
    img = vgrad(col(6, 20, 16), col(18, 52, 40), 0, 0.75, 1.1)
    img = add(img, col(120, 220, 170), smooth(0.6, 0.9, warp(fbm(400, 120, 6, 1), 160, 260, 2)) * (1 - yy) * 0.18)
    for sx, w in [(420, 90), (760, 60), (1180, 110)]:
        beam = np.exp(-((X - sx - (Y * 0.25)) / w) ** 2) * smooth(0.0, 0.5, yy) * (1 - smooth(0.55, 0.8, yy))
        img = add(img, col(200, 255, 200), beam * 0.18)
    far = polys(trees(60, 660, 220, 460, 3), rough=6, cell=10, seed=4, soft=1.2)
    img = mix(img, col(12, 34, 26), far * 0.85)
    img = add(img, col(80, 200, 160), particles(180, 120, 560, 1.0, 5) * 0.55)  # luciérnagas
    near = polys(trees(9, 900, 360, 600, 6, xmax=300) + trees(9, 900, 360, 600, 7, xmin=1300), rough=10, cell=14, seed=8)
    img = mix(img, col(3, 10, 8), near)
    rocks = polys([[(560, 640), (640, 600), (720, 640)], [(980, 650), (1060, 612), (1130, 652)]], rough=8, cell=10, seed=9, soft=1)
    img = mix(img, col(30, 40, 34), rocks * 0.9)
    img = ground(img, 620, col(20, 34, 26), 10)
    img = add(img, col(70, 180, 150), warp(fbm(500, 60, 5, 11), 140, 200, 12) * np.exp(-((Y - 600) / 90) ** 2) * 0.18)
    return img


def act2():
    # Río de los dragones: agua oscura que brilla, rocas del foso y un cielo nublado azul.
    img = vgrad(col(10, 18, 36), col(24, 46, 78), 0, 0.6, 1.0)
    img = add(img, col(150, 190, 255), smooth(0.55, 0.85, warp(fbm(600, 150, 6, 21), 200, 300, 22)) * (1 - smooth(0.2, 0.55, yy)) * 0.25)
    cliffs = polys([[(0, 380), (260, 300), (420, 360), (520, 330), (520, 900), (0, 900)],
                    [(1080, 340), (1240, 280), (1420, 330), (1600, 300), (1600, 900), (1080, 900)]], rough=14, cell=18, seed=23)
    img = mix(img, col(16, 22, 34) * (0.7 + 0.5 * fbm(30, 30, 4, 24))[..., None], cliffs)
    # foso de los dragones: arco de piedra al fondo
    arch = polys([[(560, 520), (650, 420), (760, 380), (880, 395), (980, 440), (1060, 520)]], rough=18, cell=20, seed=25, soft=1.4)
    img = mix(img, col(22, 28, 44) * (0.7 + 0.5 * fbm(20, 20, 4, 29))[..., None], arch * 0.95)
    img = add(img, col(255, 140, 60), np.exp(-np.hypot(X - 800, (Y - 430) * 1.5) / 70) * 0.35)  # brasa en el foso
    # agua: bandas brillantes con ondas
    water = smooth(520, 560, Y) * (1 - smooth(700, 760, Y))
    ripple = 0.5 + 0.5 * np.sin(X * 0.012 + warp(fbm(260, 30, 5, 26), 60, 120, 30) * 10 + Y * 0.12)
    img = mix(img, col(16, 34, 60) * (0.8 + 0.3 * ripple)[..., None], water * 0.85)
    img = add(img, col(140, 200, 255), water * smooth(0.9, 1.0, ripple) * fbm(120, 40, 4, 39) * 0.3)
    img = add(img, col(200, 230, 255), particles(120, 0, 420, 0.8, 27) * 0.35)
    img = ground(img, 660, col(24, 30, 40), 28)
    return img


def act3():
    # Base enemiga en ruinas: cielo rojo, torres rotas, niebla negra con destellos teal de la Ruina.
    img = vgrad(col(40, 8, 10), col(80, 24, 20), 0, 0.65, 1.1)
    img = add(img, col(255, 120, 80), smooth(0.6, 0.9, warp(fbm(500, 140, 6, 31), 200, 300, 32)) * (1 - smooth(0.15, 0.55, yy)) * 0.3)
    towers = []
    for x, h, w in [(180, 380, 70), (420, 300, 54), (1150, 340, 64), (1400, 420, 80)]:
        top = 620 - h
        towers.append([(x - w * 0.75, 660), (x - w * 0.5, top + 120), (x - w * 0.35, top + 40), (x - w * 0.1, top + 70), (x, top), (x + w * 0.2, top + 55),
                       (x + w * 0.4, top + 20), (x + w * 0.55, top + 140), (x + w * 0.8, 660)])
    tw = polys(towers, rough=10, cell=12, seed=33, soft=1.1)
    img = mix(img, col(20, 10, 12), tw * 0.95)
    img = add(img, col(90, 255, 200), tw * particles(40, 200, 640, 1.0, 34, 120, 1480) * 0.9)  # runas de la Ruina
    # nexo agrietado al centro, al fondo
    nexus = polys([[(700, 620), (740, 470), (790, 430), (850, 460), (900, 620)]], rough=14, cell=14, seed=40, soft=1.2)
    img = mix(img, col(26, 12, 16), nexus)
    img = add(img, col(60, 255, 200), nexus * smooth(0.6, 1.0, fbm(18, 40, 4, 41)) * 0.5)
    # Niebla Negra: velos teal que suben desde el suelo
    img = add(img, col(255, 140, 90), particles(140, 0, 600, 1.0, 37) * 0.45)  # brasas
    img = ground(img, 660, col(28, 18, 20), 38)
    # Niebla Negra: velos teal sobre el suelo y la base de las torres (después del suelo para que se vean)
    mist = warp(fbm(380, 70, 6, 35), 160, 240, 36) * np.exp(-((Y - 640) / 120) ** 2)
    img = mix(img, col(14, 56, 50), smooth(0.35, 0.8, mist) * 0.6)
    img = add(img, col(80, 255, 210), smooth(0.65, 0.95, mist) * 0.18)
    return img


ACTS = {"act1": act1, "act2": act2, "act3": act3}

if __name__ == "__main__":
    for name in sys.argv[1:] or ACTS:
        finish(ACTS[name](), OUT / f"{name}.jpg", vig=0.7)
