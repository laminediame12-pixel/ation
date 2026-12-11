# Icônes de lancement des applications Android.
#   koun     : Populus (deux points sur chacune des quatre lignes), points crème sur fond brun (la couleur d'accent de koun.html, #8a4b12).
#   simple   : Koun Simple : le dessin de Koun (Populus) sur fond vert (#14532d), pour la distinguer de Koun.
#   millions : le logo de la page MILLIONS (millions/1.html) : triangle blanc dans un carré arrondi bleu nuit, cadre cyan
#              (fond radial #0b3154 → #03101c, cadre #38bfff, comme .brand-logo de la page).
# Usage : python3 android/icone.py DOSSIER_RES [koun|millions|simple]   → DOSSIER_RES/mipmap-*/ic_launcher.png
import os
import sys

from PIL import Image, ImageDraw

TAILLES = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
K = 4  # dessin suréchantillonné, puis réduit : bords lisses


def icone_koun(n, fond=(138, 75, 18, 255)):
    N = n * K
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, N - 1, N - 1], radius=int(N * 0.22), fill=fond)
    r = N * 0.075
    for i in range(4):
        y = N * (0.24 + 0.173 * i)
        for x in (N * 0.38, N * 0.62):
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 244, 222, 255))
    return im.resize((n, n), Image.Resampling.LANCZOS)


def icone_millions(n):
    N = n * K
    centre = Image.new('RGBA', (N, N), (11, 49, 84, 255))      # #0b3154
    bord = Image.new('RGBA', (N, N), (3, 16, 28, 255))         # #03101c
    degrade = Image.radial_gradient('L').resize((N, N), Image.Resampling.BICUBIC)  # 0 au centre, 255 au milieu des côtés
    im = Image.composite(bord, centre, degrade)
    masque = Image.new('L', (N, N), 0)
    rayon = int(N * 0.22)
    ImageDraw.Draw(masque).rounded_rectangle([0, 0, N - 1, N - 1], radius=rayon, fill=255)
    im.putalpha(masque)
    d = ImageDraw.Draw(im)
    e = max(2, int(N * 0.045))
    d.rounded_rectangle([0, 0, N - 1, N - 1], radius=rayon, outline=(56, 191, 255, 255), width=e)  # cadre #38bfff, tracé vers l'intérieur
    # triangle (le « △ » du logo), centré
    h, l = N * 0.40, N * 0.46
    haut, bas = N * 0.5 - h * 0.55, N * 0.5 + h * 0.45
    p = [(N * 0.5, haut), (N * 0.5 + l / 2, bas), (N * 0.5 - l / 2, bas)]
    d.line(p + [p[0], p[1]], fill=(238, 250, 255, 255), width=max(2, int(N * 0.06)), joint='curve')
    return im.resize((n, n), Image.Resampling.LANCZOS)


if __name__ == '__main__':
    sortie = sys.argv[1]
    dessin = {'koun': icone_koun, 'millions': icone_millions, 'simple': lambda n: icone_koun(n, (20, 83, 45, 255))}[sys.argv[2] if len(sys.argv) > 2 else 'koun']
    for q, n in TAILLES.items():
        os.makedirs(os.path.join(sortie, 'mipmap-' + q), exist_ok=True)
        dessin(n).save(os.path.join(sortie, 'mipmap-' + q, 'ic_launcher.png'))
