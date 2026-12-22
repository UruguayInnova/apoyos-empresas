"""Vectoriza los logos institucionales en dos versiones:
  <id>-c.svg  color (vtracer, para la primera fase de la animación)
  <id>-m.svg  monocromo limpio (potrace), relleno blanco
Recorta cada logo a su contenido y lo amplía antes de trazar para que las curvas queden suaves.
Uso: python3 -I vectorizar.py <carpeta originales> <carpeta salida>"""
import sys, os, subprocess, re, tempfile
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
LOGOS = [('anii', 'anii.png'), ('ande', 'ande.png'), ('inia', 'inia.png'), ('latu', 'latu.png'),
         ('miem', 'miem.png'), ('inefop', 'inefop.png'), ('inacoop', 'inacoop.jpg'), ('uruguayxxi', 'uruguayxxi.jpg')]

def load(f):
    im = Image.open(os.path.join(SRC, f)).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im)
    return bg.convert('RGB'), im.getchannel('A')

def ink(rgb, a):
    """máscara: píxeles que no son fondo (ni transparentes ni casi blancos)"""
    px, pa = rgb.load(), a.load()
    m = Image.new('L', rgb.size, 0); pm = m.load()
    for y in range(rgb.size[1]):
        for x in range(rgb.size[0]):
            r, g, b = px[x, y]
            if pa[x, y] > 110 and min(r, g, b) < 205: pm[x, y] = 255
    return m

NCOL = {'anii': 3, 'ande': 7, 'inia': 2, 'latu': 3, 'miem': 9, 'inefop': 12, 'inacoop': 8, 'uruguayxxi': 4}
for id_, f in LOGOS:
    rgb, a = load(f)
    m = ink(rgb, a)
    bb = m.getbbox(); pad = max(2, int(min(rgb.size) * .01))
    bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(rgb.size[0], bb[2] + pad), min(rgb.size[1], bb[3] + pad))
    rgb, m = rgb.crop(bb), m.crop(bb)
    k = max(1, round(600 / rgb.size[1]))          # altura de trabajo ~600 px
    big = rgb.resize((rgb.size[0] * k, rgb.size[1] * k), Image.LANCZOS)
    mb = m.resize(big.size, Image.LANCZOS).point(lambda v: 255 if v > 127 else 0)
    w, h = big.size
    def trace(mask, fill, turd='6'):
        """traza una máscara (255 = tinta) con potrace y devuelve (viewBox, transform, paths)"""
        with tempfile.TemporaryDirectory() as td:
            pbm = os.path.join(td, 'm.pbm')
            mask.point(lambda v: 0 if v else 255).convert('1').save(pbm)
            svg = os.path.join(td, 'm.svg')
            subprocess.run(['potrace', pbm, '-s', '-o', svg, '-t', turd, '-a', '1.1', '-O', '0.4', '--flat'], check=True)
            t = open(svg).read()
        paths = re.sub(r'\s+', ' ', ''.join(re.findall(r'<path[^>]*/>', t, re.S)))
        tr = re.search(r'<g transform="([^"]+)"', t).group(1)
        vb = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', t).groups()
        return vb, f'<g transform="{tr}" fill="{fill}">{paths}</g>'
    # monocromo (blanco)
    vb, g = trace(mb, '#fff')
    open(os.path.join(OUT, f'{id_}-m.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb[0]} {vb[1]}">{g}</svg>')
    # color: una capa por color dominante, trazada igual que el monocromo
    import numpy as np
    from PIL import ImageFilter
    arr = np.asarray(big, dtype=np.float32); msk = np.asarray(mb) > 0
    pts = arr[msk]
    K = NCOL.get(id_, 6); rng = np.random.default_rng(0)
    smp = pts[rng.choice(len(pts), min(len(pts), 40000), replace=False)]
    cen = smp[rng.choice(len(smp), K, replace=False)]
    for _ in range(25):                                   # k-means solo sobre los píxeles del logo
        lab = ((smp[:, None, :] - cen[None]) ** 2).sum(-1).argmin(1)
        cen = np.array([smp[lab == k].mean(0) if (lab == k).any() else cen[k] for k in range(K)])
    full = np.full(msk.shape, -1)
    full[msk] = ((pts[:, None, :] - cen[None]) ** 2).sum(-1).argmin(1)
    layers = []
    for k in sorted(range(K), key=lambda k: -(full == k).sum()):
        n = (full == k).sum(); r, gg, b = [int(v) for v in cen[k]]
        if n < msk.size * .0003: continue
        cm = Image.fromarray(((full == k) * 255).astype('uint8'))
        cm = cm.filter(ImageFilter.MaxFilter(3))          # cubre las uniones entre colores
        cm = cm.resize((w // 2, h // 2), Image.LANCZOS).point(lambda v: 255 if v > 110 else 0)   # media resolución: alcanza para la fase color
        layers.append('<g transform="scale(2)">' + trace(cm, '#%02x%02x%02x' % (r, gg, b), '30')[1] + '</g>')
    open(os.path.join(OUT, f'{id_}-c.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb[0]} {vb[1]}">{"".join(layers)}</svg>')
    print(id_, (w, h), 'm', os.path.getsize(os.path.join(OUT, f'{id_}-m.svg')) // 1024, 'KB  c', os.path.getsize(os.path.join(OUT, f'{id_}-c.svg')) // 1024, 'KB')
