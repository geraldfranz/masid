"""Builds the Masid app icon SVGs and Android XML. The PNGs are rendered from the SVGs."""
import sys, pathlib
OUT = pathlib.Path(__file__).parent; RES = OUT / 'android-res'
def rr(x, y, s, r):
    return (f'M{x+r:g} {y:g}H{x+s-r:g}A{r:g} {r:g} 0 0 1 {x+s:g} {y+r:g}V{y+s-r:g}A{r:g} {r:g} 0 0 1 {x+s-r:g} {y+s:g}'
            f'H{x+r:g}A{r:g} {r:g} 0 0 1 {x:g} {y+s-r:g}V{y+r:g}A{r:g} {r:g} 0 0 1 {x+r:g} {y:g}Z')
def lens(cx, cy, w, h):
    r = round((w*w + h*h) / (2*h), 3)
    return f'M{cx-w:g} {cy:g}A{r:g} {r:g} 0 0 1 {cx+w:g} {cy:g}A{r:g} {r:g} 0 0 1 {cx-w:g} {cy:g}Z'
KEY, EYE, PUPIL = rr(182, 166, 660, 168), lens(512, 496, 244, 154), rr(435, 419, 154, 40)
DEFS = '''<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222222"/><stop offset="1" stop-color="#080808"/></linearGradient>
<linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E0E0E0"/></linearGradient>
<filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="30"/></filter></defs>
'''
ART = f'''<path d="{KEY}" fill="#FFFFFF" opacity=".45" filter="url(#glow)"/>
<path d="{KEY}" transform="translate(0 40)" fill="#8F8F8F"/>
<path d="{KEY}" fill="url(#lit)"/>
<path d="{EYE}" fill="#0C0C0C"/>
<path d="{PUPIL}" fill="#FFFFFF" opacity=".55" filter="url(#glow)"/>
<path d="{PUPIL}" fill="url(#lit)"/>'''
def svg(name, box, body):
    (OUT/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"><title>Masid</title>\n{body}\n</svg>\n', encoding='utf-8', newline='\n')
svg('masid-icon.svg', '0 0 1024 1024', DEFS + '<rect width="1024" height="1024" fill="url(#bg)"/>\n' + ART)
# Android layers are 108 dp with the middle 72 dp visible, so 1024 units become 1536.
svg('masid-foreground.svg', '-256 -256 1536 1536', DEFS + ART)
svg('masid-mark.svg', '0 0 1024 1024', f'<path fill-rule="evenodd" d="{rr(182,182,660,168)}{lens(512,512,244,154)}{rr(435,435,154,40)}"/>')
def xml(path, body):
    (RES/path).write_text('<?xml version="1.0" encoding="utf-8"?>\n' + body + '\n', encoding='utf-8', newline='\n')
A = 'xmlns:android="http://schemas.android.com/apk/res/android"'
xml('drawable/masid_icon_background.xml', f'<shape {A} android:shape="rectangle">\n    <gradient android:angle="270" android:startColor="#222222" android:endColor="#080808" />\n</shape>')
xml('drawable/masid_icon_monochrome.xml', f'''<vector {A}
    android:width="108dp" android:height="108dp"
    android:viewportWidth="1536" android:viewportHeight="1536">
    <group android:translateX="256" android:translateY="256">
        <path android:fillColor="#FFFFFFFF" android:fillType="evenOdd"
            android:pathData="{rr(182,182,660,168)}{lens(512,512,244,154)}{rr(435,435,154,40)}" />
    </group>
</vector>''')
for n in ('ic_launcher', 'ic_launcher_round'):
    xml(f'mipmap-anydpi-v26/{n}.xml', f'<adaptive-icon {A}>\n    <background android:drawable="@drawable/masid_icon_background" />\n    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n    <monochrome android:drawable="@drawable/masid_icon_monochrome" />\n</adaptive-icon>')
