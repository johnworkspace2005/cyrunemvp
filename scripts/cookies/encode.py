from pathlib import Path
import argparse
from PIL import Image, ImageDraw, ImageFont

source=Path('review/studio-robots')
assets=Path('public/assets/cookies-studio')
assets.mkdir(exist_ok=True)
names=['Nila','Ori','Milo','Luma','Tavi']
def frame(image,bounds,side,coverage):
    canvas=Image.new('RGBA',(side,side))
    art=image.crop(bounds)
    ratio=side*coverage/max(art.size)
    art=art.resize(tuple(round(axis*ratio) for axis in art.size),Image.Resampling.LANCZOS)
    canvas.alpha_composite(art,((side-art.width)//2,(side-art.height)//2))
    return canvas
def bounds_of(im):
    return im.getchannel('A').point(lambda alpha:255 if alpha>14 else 0).getbbox()

parser=argparse.ArgumentParser()
parser.add_argument('--only', choices=names)
only=parser.parse_args().only
for name in names:
    if only and name!=only: continue
    slug=name.lower()
    art=Image.open(source/(name+'.png')).convert('RGBA')
    frame(art,bounds_of(art),1024,.82).save(assets/(slug+'.webp'),quality=92,method=6)
    poses=[Image.open(source/(slug+'-frames')/(str(i)+'.png')).convert('RGBA') for i in range(64)]
    bounds=[bounds_of(p) for p in poses]
    union=(min(b[0] for b in bounds),min(b[1] for b in bounds),max(b[2] for b in bounds),max(b[3] for b in bounds))
    # Only the selected gallery character needs full detail. The five smaller
    # orbit portraits run together and have a separate mobile transfer budget.
    for suffix,side,quality in [('motion-small',256,81),('motion',352,82),('motion-hd',768,85)]:
        sequence=[frame(p,union,side,.91) for p in poses]
        sequence[0].save(assets/(slug+'-'+suffix+'.webp'),save_all=True,
                         append_images=sequence[1:],duration=60,loop=0,method=4,
                         quality=quality,minimize_size=True)
        del sequence
    del poses
    print(name,'portrait and studio motion ready',flush=True)

im=Image.new('RGB',(1200,630),'#f5f3ec')
d=ImageDraw.Draw(im)
d.text((65,58),'CYRUNE',font=ImageFont.truetype('segoeuib.ttf',27),fill='#151818')
d.text((65,110),'Meet the Cookies',font=ImageFont.truetype('georgia.ttf',70),fill='#151818')
for i,(name,color) in enumerate(zip(names,['#dfedff','#d3f5ee','#ffe5d0','#efdefa','#fff4b8'])):
 x=62+i*217
 d.rounded_rectangle((x,232,x+205,550),radius=18,fill=color)
 art=Image.open(assets/(name.lower()+'.webp')).convert('RGBA').resize((202,202),Image.Resampling.LANCZOS)
 im.paste(art,(x+1,270),art)
 d.text((x+102,514),name,font=ImageFont.truetype('segoeuib.ttf',24),fill='#151818',anchor='mm')
im.save(assets/'social-cookies.jpg',quality=89,optimize=True)
