# Real-ESRGAN general x4 v3 on the CPU through ncnn (pip install ncnn); model files go to ../work/up/models
import os
import numpy as np, ncnn
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','up','models','RealESRGAN_General_x4_v3')
def load(threads):
    net=ncnn.Net(); net.opt.use_vulkan_compute=False; net.opt.num_threads=threads
    if net.load_param(P+'.param') or net.load_model(P+'.bin'): raise RuntimeError('model files not found')
    return net,'data','output'
def run(net,i,o,a,tile=192,pad=12):
    H,W,_=a.shape; out=np.zeros((H*4,W*4,3),np.float32)
    for y in range(0,H,tile):
        for x in range(0,W,tile):
            y0,x0=max(0,y-pad),max(0,x-pad); y1,x1=min(H,y+tile+pad),min(W,x+tile+pad)
            t=np.ascontiguousarray(a[y0:y1,x0:x1].transpose(2,0,1).astype(np.float32)/255)
            ex=net.create_extractor(); ex.input(i,ncnn.Mat(t)); r,m=ex.extract(o); m=np.array(m).transpose(1,2,0)
            ye,xe=min(H,y+tile),min(W,x+tile)
            out[y*4:ye*4,x*4:xe*4]=m[(y-y0)*4:(ye-y0)*4,(x-x0)*4:(xe-x0)*4]
    return np.clip(out*255+.5,0,255).astype(np.uint8)
