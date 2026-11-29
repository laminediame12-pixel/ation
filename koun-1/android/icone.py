# Icône de lancement de Koun : Populus (deux points sur chacune des quatre lignes), points crème sur fond brun (la couleur d'accent de la page, #8a4b12).
# Usage : python3 android/icone.py DOSSIER_RES   → DOSSIER_RES/mipmap-*/ic_launcher.png
import os
import sys

from PIL import Image, ImageDraw

TAILLES = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}


def icone(n):
    k = 4  # dessin suréchantillonné, puis réduit : bords lisses
    N = n * k
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, N - 1, N - 1], radius=int(N * 0.22), fill=(138, 75, 18, 255))
    r = N * 0.075
    for i in range(4):
        y = N * (0.24 + 0.173 * i)
        for x in (N * 0.38, N * 0.62):
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 244, 222, 255))
    return im.resize((n, n), Image.Resampling.LANCZOS)


if __name__ == '__main__':
    sortie = sys.argv[1]
    for q, n in TAILLES.items():
        os.makedirs(os.path.join(sortie, 'mipmap-' + q), exist_ok=True)
        icone(n).save(os.path.join(sortie, 'mipmap-' + q, 'ic_launcher.png'))
