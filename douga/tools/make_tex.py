# usage: python3 make_tex.py [name ...]   ../work/src/*.jpg -> ../app/tex/*.jpg   (needs numpy, Pillow)
# With ncnn and the Real-ESRGAN general x4 v3 model in ../work/up/models the crops are sharpened; without them they are only enlarged.
import sys,os,time
from PIL import Image
from crops import C,path,W
OUT=os.path.join(W,'..','app','tex'); H=2200; os.makedirs(OUT,exist_ok=True)
try:
    import numpy as np
    from upscale import load,run
    net,i,o=load(4)
except Exception as e:
    net=None; print('no upscaler, plain enlargement:',e)
only=set(sys.argv[1:])
for k,(n,x,y,w,h) in C.items():
    if only and k not in only: continue
    dst=f'{OUT}/{k}.jpg'
    if os.path.exists(dst) and not only: continue
    t=time.time(); im=Image.open(path(n)).convert('RGB').crop((x,y,x+w,y+h))
    if h>1500: im=im.resize((round(w*1400/h),1400),Image.LANCZOS)
    size=(round(im.width*H/im.height),H); b=im.resize(size,Image.LANCZOS)
    if net: b=Image.blend(b,Image.fromarray(run(net,i,o,np.asarray(im))).resize(size,Image.LANCZOS),.78)
    b.save(dst,quality=93,subsampling=0); print(k,im.size,'->',size,'%.1fs'%(time.time()-t),flush=True)
