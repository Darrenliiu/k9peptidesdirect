import cairosvg, io, os
from PIL import Image, ImageDraw, ImageFont
B="public/brand/"
def r(name, w=None, h=None):
    return Image.open(io.BytesIO(cairosvg.svg2png(url=B+name, output_width=w, output_height=h))).convert("RGBA")
S=Image.new("RGB",(1800,1300),"white"); d=ImageDraw.Draw(S)
f=ImageFont.truetype("/usr/share/fonts/truetype/sand-box/google/JetBrains Mono/JetBrainsMono-VariableFont_wght.ttf",20)
def put(im,x,y,label,bg=None):
    if bg: d.rounded_rectangle((x-30,y-30,x+im.width+30,y+im.height+30),18,fill=bg)
    S.paste(im,(x,y),im); d.text((x-30,y-62),label,fill="#0B2D5B",font=f)
put(r("logo-horizontal.svg",h=150),80,100,"HORIZONTAL")
put(r("logo-horizontal-reverse.svg",h=150),980,100,"HORIZONTAL · REVERSE",bg="#0B2D5B")
put(r("logo-stacked.svg",h=330),80,420,"STACKED")
put(r("mark.svg",h=220),110,880,"MARK")
put(r("app-icon.svg",w=260),980,450,"APP ICON")
# favicon / small-size variant (fill only, no stroke) at real size + 3x zoom
for i,s in enumerate([64,48,32,16]):
    put(r("app-icon-small.svg",w=s),1300+i*110,450,"" if i else "FAVICON 64/48/32/16 · SMALL VARIANT")
for i,s in enumerate([32,16]):
    im=r("app-icon-small.svg",w=s).resize((s*3,s*3),Image.NEAREST)
    put(im,1300+i*130,570,"" if i else "ZOOM 3x (32, 16)")
put(r("logo-horizontal-notag.svg",h=64),1300,760,"HEADER LOCKUP")
og=Image.open("public/images/og-k9.png").convert("RGBA").resize((600,315))
d.rectangle((979,899,1581,1216),outline="#DDE3EC")
put(og,980,900,"OG IMAGE 1200x630")
S.save("/workspace/k9-rebrand/b-full/logo-sheet-v4.png"); print("ok")
