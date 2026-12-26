"""Draws the three Masid icon concepts: flat black marks (256) and finished app icons (1024)."""
import math, pathlib
OUT = pathlib.Path(__file__).parent

def save(name, body, size):
    (OUT / name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">{body}</svg>\n', encoding='utf-8')

DEFS = '''<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222222"/><stop offset="1" stop-color="#080808"/></linearGradient>
<linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E0E0E0"/></linearGradient>
<linearGradient id="off" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#484848"/><stop offset="1" stop-color="#303030"/></linearGradient>
<filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="30"/></filter>
</defs><rect width="1024" height="1024" fill="url(#bg)"/>'''

def rr(x, y, w, h, tl, tr=None, br=None, bl=None):
    tr = tl if tr is None else tr; br = tl if br is None else br; bl = tl if bl is None else bl
    f = lambda *v: ' '.join(f'{n:.2f}'.rstrip('0').rstrip('.') for n in v)
    return (f'M{f(x+tl,y)}H{f(x+w-tr)}A{f(tr,tr)} 0 0 1 {f(x+w,y+tr)}V{f(y+h-br)}A{f(br,br)} 0 0 1 {f(x+w-br,y+h)}'
            f'H{f(x+bl)}A{f(bl,bl)} 0 0 1 {f(x,y+h-bl)}V{f(y+tl)}A{f(tl,tl)} 0 0 1 {f(x+tl,y)}Z')

def key(d, lit, depth, glow=.6):
    """One raised key: glow, lower edge, top face."""
    s = f'<path d="{d}" fill="#fff" opacity="{glow}" filter="url(#glow)"/>' if lit and glow else ''
    s += f'<path d="{d}" transform="translate(0 {depth})" fill="{"#8F8F8F" if lit else "#151515"}"/>'
    return s + f'<path d="{d}" fill="url(#{"lit" if lit else "off"})"/>'

def lens(cx, cy, w, h):
    r = (w*w + h*h) / (2*h)
    return f'M{cx-w} {cy}A{r:.2f} {r:.2f} 0 0 1 {cx+w} {cy}A{r:.2f} {r:.2f} 0 0 1 {cx-w} {cy}Z'

# A: one key that looks back at you
save('a-mark.svg', f'<path fill-rule="evenodd" d="{rr(24,24,208,208,54)}{lens(128,128,76,48)}{rr(104,104,48,48,12)}"/>', 256)
k = rr(182, 166, 660, 660, 168)
save('a-icon.svg', DEFS + key(k, True, 40, .45)
     + f'<path d="{lens(512,496,244,154)}" fill="#0C0C0C"/>'
     + key(rr(435, 419, 154, 154, 40), True, 0, .55), 1024)

# B: the pattern to remember is an M
M = ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X']
def gridm(x0, y0, c, g, r):
    return [(rr(x0+i*(c+g), y0+j*(c+g), c, c, r), M[j][i] == 'X') for j in range(5) for i in range(5)]
save('b-mark.svg', '<path d="' + ''.join(d for d, l in gridm(28, 28, 36, 5, 8) if l) + '"/>', 256)
cells = gridm(192, 182, 108, 25, 27)
save('b-icon.svg', DEFS + ''.join(key(d, False, 14) for d, l in cells if not l) + ''.join(key(d, True, 16, .4) for d, l in cells if l), 1024)

# C: a bold M with one lit key resting in its notch (all angles 45 or 90 degrees)
def rounded(pts, radii):
    """Polygon with a true tangent arc at every corner."""
    out = []; n = len(pts)
    for i, (px, py) in enumerate(pts):
        ax, ay = pts[i-1]; bx, by = pts[(i+1) % n]; r = radii[i]
        ua = ((ax-px)/math.dist((ax, ay), (px, py)), (ay-py)/math.dist((ax, ay), (px, py)))
        ub = ((bx-px)/math.dist((bx, by), (px, py)), (by-py)/math.dist((bx, by), (px, py)))
        ang = math.acos(ua[0]*ub[0] + ua[1]*ub[1]); t = r / math.tan(ang/2)
        sweep = 1 if ua[0]*ub[1] - ua[1]*ub[0] < 0 else 0
        out.append(f'{"L" if i else "M"}{px+ua[0]*t:.2f} {py+ua[1]*t:.2f}A{r} {r} 0 0 {sweep} {px+ub[0]*t:.2f} {py+ub[1]*t:.2f}')
    return ''.join(out) + 'Z'

def mark_m(ox, oy, k):
    m = [(0,0),(150,0),(320,170),(490,0),(640,0),(640,590),(490,590),(490,195),(320,365),(150,195),(150,590),(0,590)]
    r = [44,30,16,30,44,44,44,16,30,16,44,44]
    h = 92; cy = 170 - 50 - h
    d = [(320,cy-h),(320+h,cy),(320,cy+h),(320-h,cy)]
    pt = lambda q: [(ox+x*k, oy+y*k) for x, y in q]
    return rounded(pt(m), [round(v*k, 2) for v in r]), rounded(pt(d), [round(26*k, 2)]*4)

m, d = mark_m(28, 42, 200/640)
save('c-mark.svg', f'<path d="{m}{d}"/>', 256)
m, d = mark_m(192, 226, 1)
save('c-icon.svg', DEFS + key(m, True, 34, .3) + key(d, True, 14, .9), 1024)
