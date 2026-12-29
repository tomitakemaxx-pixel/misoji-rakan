# picks.py dir out cols width f f f ... or a-b:step
import sys,os
from PIL import Image,ImageDraw
d,o,c,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); fs=[]
for a in sys.argv[5:]:
    if '-' in a: r,s=(a.split(':')+['1'])[:2]; x,y=map(int,r.split('-')); fs+=list(range(x,y,int(s)))
    else: fs.append(int(a))
h=round(w*16/9); r=(len(fs)+c-1)//c; im=Image.new('RGB',(c*(w+4)+4,r*(h+16)+4),(60,60,66)); dr=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    x=4+(i%c)*(w+4); y=2+(i//c)*(h+16); m=Image.open(f'{d}/f{f:05d}.jpg'); m.draft('RGB',(w*2,h*2)); im.paste(m.convert('RGB').resize((w,h),Image.LANCZOS),(x,y)); dr.text((x+2,y+h+2),f'f{f} b{f/30/(60/126):.2f}',fill=(255,255,255))
im.save(o,quality=88); print(im.size,len(fs))
