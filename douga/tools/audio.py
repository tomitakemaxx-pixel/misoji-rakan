# builds the soundtrack: music edit + synthesised effects, all on the same beat grid as film.js
# usage: python3 audio.py   (needs numpy, scipy, ffmpeg)   ../work/music/Movement_Proposition.mp3 -> ../work/mix_raw.wav
import sys,os,subprocess; W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work')
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,stft,istft,fftconvolve
SR=48000; BEAT=60/126; BAR=4*BEAT; TOT=174*BEAT+.6; N=int(TOT*SR); rng=np.random.default_rng(7)
raw=subprocess.run(['ffmpeg','-v','error','-i',W+'/music/Movement_Proposition.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
M=np.frombuffer(raw,dtype=np.float32).reshape(-1,2).astype(np.float64); PH=.023
def filt(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x,axis=0)
mus=np.zeros((N,2)); fx=np.zeros((N,2)); wet=np.zeros((N,2))
def seg(bar,n,src,g=1.,fn=None,fi=.004,fo=0.):   # each piece stops just before the next downbeat, so no stray attack leaks across a splice
    a=int(round((PH+src*BAR)*SR)); L=int(round(n*BAR*SR)); pre=int(.004*SR); x=M[max(0,a-pre):a+L+(int(fo*SR) if fo else -int(.0015*SR))].copy()
    if fn: x=fn(x)
    e=np.ones(len(x)); k=int(fi*SR); e[:k]=np.linspace(0,1,k); k=int((fo or .010)*SR); e[-k:]=np.linspace(1,0,k); x=x*e[:,None]*g
    i=int(round(bar*BAR*SR))-min(pre,a); i0=max(0,i); x=x[i0-i:]; j=min(N,i0+len(x)); mus[i0:j]+=x[:j-i0]
db=lambda d:10**(d/20)
def under(x):   # the plunge: everything goes muffled
    y=filt(filt(x,hi=330,o=2),hi=420,o=2)*1.15; k=int(.10*SR); w=np.linspace(0,1,k)[:,None]; y[:k]=x[:k]*(1-w)+y[:k]*w; return y
seg(0,4,57,db(5)); seg(4,1,0,db(3)); seg(5,7,1); seg(12,1,8,db(-1),under); seg(13,1,50,db(9),lambda x:filt(x,lo=350)); seg(14,6,33); seg(20,2,31,db(-.5)); seg(22,4,45); seg(26,1,49,db(-1)); seg(27,4,17,db(1.5)); seg(31,6,25,db(-1)); seg(37,2,31,db(0)); seg(39,2,69); seg(41,2.75,71,db(0),fo=.8)
def lvl(b0,b1,d,f=.25):
    a,z=int(b0*BEAT*SR),int(min(b1*BEAT*SR,N)); g=np.ones(N); g[a:z]=db(d); k=int(f*SR)
    if k: from scipy.ndimage import uniform_filter1d as _u; g=_u(g,k,mode='nearest')
    mus[:]*=g[:,None]
lvl(8,12,-1.5); lvl(56,104,-1.0); lvl(108,148,.8); lvl(156,164,1.5,.05)
def mute(b0,b1,f=.03):
    a,z=int(b0*BEAT*SR),int(b1*BEAT*SR); k=int(f*SR); mus[a:a+k]*=np.linspace(1,0,k)[:,None]; mus[a+k:z-24]=0
mute(19.5,20,.05); mute(155,156,.10)
# ---------- synth kit
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)
def T(d): return np.arange(int(d*SR))/SR
def noise(n): return rng.standard_normal(n)
def fade(x,s): k=min(len(x),int(s*SR)); x[-k:]*=np.cos(np.linspace(0,np.pi/2,k))**2; return x
def taiko(f=72,d=.42,g=1.,br=1.):
    t=T(max(1.3,4.5*d)); ph=2*np.pi*np.cumsum(f*(1+.75*np.exp(-t/.022)+.18*np.exp(-t/.12)))/SR; x=np.sin(ph)*np.exp(-t/d)+.35*np.sin(ph*1.594)*np.exp(-t/(d*.4))+.16*np.sin(ph*2.14)*np.exp(-t/(d*.25))
    s=filt(noise(len(t)),180,1900)*np.exp(-t/.030)*.55*br+filt(noise(len(t)),2200,7000)*np.exp(-t/.008)*.35*br; return fade(np.tanh((x+s)*1.5)*g*.8,.35)
def boom(g=1.,f=44,d=.85):
    t=T(max(3.0,4.2*d)); ph=2*np.pi*np.cumsum(f*(1+2.1*np.exp(-t/.045)))/SR; x=np.sin(ph)*np.exp(-t/d); n=filt(noise(len(t)),hi=420)*np.exp(-t/.16)*1.4; c=filt(noise(len(t)),1500,9000)*np.exp(-t/.045)*.35; return fade(np.tanh((x*1.3+n*.5+c)*1.5)*g*.85,1.2)
def sweep(d,f0,f1,w=.55,pk=.75,curve=1.):   # moving band of noise
    n=int(d*SR); x=noise(n+4096); f,t,Z=stft(x,SR,nperseg=1024,noverlap=768); u=np.clip(t/d,0,1)**curve; c=np.log(f0)+(np.log(f1)-np.log(f0))*u; m=np.exp(-.5*((np.log(np.maximum(f,20))[:,None]-c[None])/w)**2); _,y=istft(Z*m,SR,nperseg=1024,noverlap=768); y=y[:n]; tt=np.arange(n)/n
    e=np.where(tt<pk,(tt/pk)**2.2,np.maximum(0,(1-tt)/(1-pk))**1.4); y=y*e; return y/(np.abs(y).max()+1e-9)
def tick(f=2600,g=1.,d=.006): t=T(.06); return (np.sin(2*np.pi*f*t)*np.exp(-t/d)+filt(noise(len(t)),1800,8000)*np.exp(-t/.0035)*.6)*g*.6
def tok(f=620,g=1.): t=T(.22); return (np.sin(2*np.pi*f*t)*np.exp(-t/.030)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.014)+filt(noise(len(t)),800,5000)*np.exp(-t/.006)*.35)*g*.6
def bell(f=523.25,d=2.6,g=1.):
    t=T(max(5.0,3.2*d)); x=sum(a*np.sin(2*np.pi*f*r*t+p)*np.exp(-t/(d*k)) for r,a,k,p in [(1,1,1,0),(1.0035,.6,1,1),(2.71,.45,.5,.4),(2.722,.3,.5,2),(5.15,.22,.25,1),(8.3,.08,.12,0)]); return fade(x*np.minimum(1,t/.004)*g*.30,2.2)
def crackle(d,rate=26,g=1.):
    n=int(d*SR); y=filt(noise(n),60,300)*.10*(1+.5*np.sin(2*np.pi*.9*np.arange(n)/SR))
    for i in rng.integers(0,max(1,n-2400),int(d*rate)):
        L=int(rng.uniform(.002,.02)*SR); y[i:i+L]+=noise(L)*np.exp(-np.arange(L)/(L*.25))*rng.uniform(.15,1)**2.2
    return filt(y,90,7500)*g
def rumble(d,lo=40,hi=160,g=1.,am=0.,amf=8.):
    n=int(d*SR); t=np.arange(n)/SR; y=filt(noise(n),lo,hi); y/=np.abs(y).max(); y*=1+am*np.sin(2*np.pi*amf*t); e=np.minimum(1,t/(.12))*np.minimum(1,(d-t)/.18); return y*np.clip(e,0,1)*g
def splash(g=1.):
    t=T(1.6); y=filt(noise(len(t)),350,6500)*(np.exp(-t/.11)+.35*np.exp(-t/.42))+filt(noise(len(t)),80,420)*np.exp(-t/.20)*1.5; return np.tanh(y*1.1)*g*.7
def bubble(f,g=1.): t=T(.14); return np.sin(2*np.pi*np.cumsum(f*(1+.9*(t/.14)**1.4))/SR)*np.exp(-t/.035)*np.minimum(1,t/.004)*g*.4
def heart(g=1.): return taiko(48,.12,g,.1)
def shimmer(g=1.): 
    y=np.zeros(int(3.2*SR)); 
    for i,f in enumerate([1046.5,1568,2093,3136,2093,4186]): b=bell(f,.55,.5); k=int(i*.075*SR); m=min(len(b),len(y)-k); y[k:k+m]+=b[:m]
    return y*g
def down(d=.42,f0=420,f1=38,g=1.): t=T(d); return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(t/d))/SR)*np.minimum(1,(d-t)/.05)*g*.5
def buzz(d,g=1.): 
    t=T(d); x=np.tanh(4*np.sin(2*np.pi*120*t))*.4+filt(noise(len(t)),2500,7000)*.05; gate=np.interp(t,[0,.05,.051,.10,.101,.16,.161,.24,.241,d],[.8,.8,.05,.05,.9,.9,.2,.2,1,0]); return filt(x*gate,150,3000)*g
def put(b,x,g=1.,pan=0.,rv=0.,dt=0.):
    x=np.array(x); i=int(round((b*BEAT+dt)*SR)); 
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x)); 
    if j<=i: return
    l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414; y=np.stack([x[:j-i]*l,x[:j-i]*r],1)*g; fx[i:j]+=y; wet[i:j]+=y*rv
def into(b,d,f0,f1,g=.5,pk=.86,**k): put(b,sweep(d,f0,f1,pk=pk),g,rv=.15,dt=-d*pk,**k)
# ---------- hook
put(0,boom(1.,46,.7),.95,rv=.5); put(.92,down(),.45,rv=.2)
put(1.0,rumble(15*BEAT,45,130,.13)); put(1.6,taiko(58,.5,.5,.5),.6,rv=.6)
put(3.6,crackle(1.7,34,.9)*np.linspace(1,0,int(1.7*SR))**1.4,.55); put(4,taiko(62,.55,1,.7),.62,rv=.7)
last=-1; prev=-9.
for k in range(0,int(2.4*BEAT*200)):
    t=k/200; u=np.clip((t-.12)/(2.3*BEAT),0,1); u=4*u**3 if u<.5 else 1-(-2*u+2)**3/2; m=round(44*u)
    if m!=last and t-prev>.030: put(8,tick(1900+18*m,.75),.55,pan=.25*(-1)**m,dt=t,rv=.1); last=m; prev=t
put(8,taiko(66,.4,.8,.6),.55,rv=.6); put(8,taiko(80,.35,1),.75,rv=.6,dt=2.3*BEAT+.12)
put(12,taiko(62,.5,1,.8),.70,rv=.7); put(14,sweep(1.0,160,900,w=.9,pk=.18),.75,rv=.4,dt=-.05); put(14,boom(.9,42,.8),.85,rv=.5); put(14,crackle(3.4*BEAT*1.6,46,1.),.55)
put(14.2,sweep(5.3*BEAT,220,7800,w=.5,pk=.985,curve=1.25),.52,rv=.25)
for i,b in enumerate([16,16.5,17,17.5,18,18.25,18.5,18.75,19,19.25]): put(b,taiko(92+7*i,.16,1,1.2),.40+.045*i,pan=.3*(-1)**i,rv=.25)
# ---------- title
put(20,boom(1.15,40,1.1),1.10,rv=.75); put(20,taiko(64,.5,1),.75,rv=.5)
for i,b in enumerate([21,22,23]): put(b,taiko(70+4*i,.45,1),.85,rv=.5); 
put(21,boom(.7,52,.35),.5,rv=.3); put(22,boom(.7,52,.35),.5,rv=.3); put(23,boom(1.,42,.9),.85,rv=.6)
into(24,.5,500,5200,.36); put(24.5,tok(560,.8),.30,rv=.3); put(25,tok(620,.8),.30,rv=.3)
# ---------- days
def roll(b,g=.40):
    for i in range(6): put(b,tick(2300+160*i,.8),g,pan=-.25+.1*i,dt=.012+i*.036)
def hit(b,g=.7,f=74): put(b,taiko(f,.38,1),g,rv=.35)
def seal(b): put(b,tok(430,1),.42,rv=.25); put(b,taiko(120,.10,.8,1.4),.30,rv=.15)
into(28,.55,350,4200,.5); put(28,boom(.8,46,.6),.65,rv=.45)
hit(32,.85); roll(32); seal(33.62); hit(36,.75,80); roll(36); seal(37.15)
into(39,.42,500,3600,.62,pan=-.3); hit(39,.7,70); roll(39); seal(40.15); put(39,rumble(3*BEAT,55,420,.30,.55,9.5))
put(42,sweep(1.0,140,1000,w=.9,pk=.16),.85,rv=.4,dt=-.04); put(42,boom(.9,44,.7),.8,rv=.5); roll(42); put(42,crackle(6*BEAT,40,1.),.55); into(43.75,.55,240,3200,.45); seal(43.75)
put(45,sweep(.6,260,1500,w=.8,pk=.25),.45,rv=.3,dt=-.05); hit(45,.6,70)
put(48,splash(1.1),1.0,rv=.5,dt=-.02); put(48,boom(.8,40,.9),.7,rv=.5); put(48,rumble(4*BEAT,40,150,.34))
for b in (49,49.35,50.5,50.85,51.6): put(b,heart(1.),.62 if b in (49,50.5) else .42)
for i in range(16): put(48.4+3.2*rng.random(),bubble(rng.uniform(280,760),1),.20,pan=rng.uniform(-.6,.6),rv=.3)
put(52,bell(523.25,2.4,1.),.80,rv=.7); put(52,bell(1046.5,1.4,.5),.35,rv=.7,pan=.2); put(51.8,rumble(4.1*BEAT,350,1700,.085,.35,.55)); put(52,sweep(1.5,900,2600,w=.6,pk=.4),.14,rv=.4)
for i,b in enumerate((53.5,54.6)): put(b,bubble(900+140*i,1),.16,pan=.3*(-1)**i,rv=.8)
put(56,sweep(1.0,400,7000,w=.6,pk=.985),.42,dt=-.985,rv=.2)
put(56,boom(1.,43,.8),.95,rv=.5); hit(56,.7,68); roll(56); siz=filt(noise(int(5.6*BEAT*SR)),3200,9500); siz*=np.interp(np.arange(len(siz))/SR,[0,.6,1.1,2.2,5.6*BEAT],[0,.2,1,.8,0]); put(56.3,siz+crackle(5.6*BEAT,30,.8)[:len(siz)],.060); into(57.75,.5,260,3400,.40); seal(57.75); into(60,.40,400,2600,.40); hit(60,.65,78)
put(62,shimmer(1.),.50,rv=.7); hit(62,.65,66); put(62,boom(.6,46,.6),.5,rv=.5); roll(62); put(63.3,sweep(1.0,1200,5200,w=.7,pk=.5),.20,rv=.5); seal(64.4); into(65,.6,350,2200,.32); put(65,bell(784,1.6,.6),.30,rv=.7)
into(68,.55,350,4200,.52); put(68,boom(.9,45,.6),.75,rv=.45); hit(70,.8); roll(70); seal(71.38); hit(74,.8,80); roll(74); seal(75.15); into(77,.42,420,3400,.42); hit(77,.7,76); roll(77); seal(78.15)
put(80,bell(392,2.2,.8),.45,rv=.7); put(80,boom(.55,44,.8),.5,rv=.5); roll(80,.28); seal(82.5); into(85,.45,420,3000,.34); hit(85,.5,72)
put(86.4,sweep(1.6*BEAT,300,7600,w=.5,pk=.985),.36,rv=.2)
put(88,boom(1.05,42,.85),1.0,rv=.6); hit(88,.8,68); roll(88); seal(89.15); put(88,crackle(3*BEAT,42,1.),.42); into(91,.42,500,3800,.52,pan=.3); hit(91,.7,72); roll(91); put(91,buzz(1.1),.16); seal(93.6)
into(96,.55,350,4200,.52); put(96,boom(.9,45,.6),.75,rv=.45); hit(98,.8); roll(98); seal(99.15); hit(101,.75,78); roll(101); seal(102.15)
# ---------- reminders
put(104,boom(1.,38,1.3),.90,rv=.9); put(104,down(.6,300,34),.30,rv=.4); hit(106,.75,64); put(106,tok(520,1),.28,rv=.4)
into(108,.40,420,3600,.48); put(108,boom(.6,50,.4),.55,rv=.3); put(108.35,sweep(.5,700,3200,w=.6,pk=.4),.32,rv=.15); put(112,taiko(96,.18,1,1.8),1.0,rv=.35); put(112,boom(.6,60,.22),.6,rv=.25)
for b in (113.5,115.5): put(b,tok(700,.9),.34,rv=.25)
into(120,.40,420,3600,.44); hit(120,.6)
for r,n,c in ((0,8,1),(1,5,1),(2,3,1)):
    for i in range(n):
        if r==0 and i==4: continue
        st=.12+r*.12+i*.035; en=st+.24+r*.05
        for k in range(int((en-st)*24)+1): put(120,tick(1500+300*r+rng.uniform(-120,120),.7,.004),.17,pan=rng.uniform(-.5,.5),dt=st+k/24)
put(120,taiko(88,.22,1),.55,rv=.3,dt=.80); put(122.8,tok(700,.9),.34,rv=.25)
into(126,.40,420,3600,.44); hit(126,.5); put(126,taiko(70,.22,1,1.6),.95,rv=.35,dt=.54); put(126,tick(1500,.8),.4,dt=.60); put(126,tick(1300,.8),.3,dt=.66); put(126,tok(640,.9),.30,dt=.70,rv=.2); put(126,tok(520,.9),.30,dt=.84,rv=.2); put(128,tok(700,.9),.34,rv=.25,dt=.12)
into(132,.42,500,3600,.44,pan=-.3); hit(132,.6)
for i in range(3): put(132.75+i,sweep(.34,900,4200,w=.6,pk=.55),.30,pan=(.5,-.5,.5)[i],dt=-.06); put(132.75+i,tok(480+60*i,1),.40,rv=.25,dt=.16)
put(136.4,tok(700,.9),.34,rv=.25)
into(140,.40,420,3600,.44); hit(140,.6)
for i in range(4): put(141+i*1.25,tok(430+40*i,1),.32,rv=.2); put(141.5+i*1.25,sweep(.16,1800,5200,w=.5,pk=.5),.36,pan=-.4); put(141.5+i*1.25,tok(900+90*i,1),.34,rv=.25,dt=.07)
# ---------- finale
put(148,boom(.9,40,1.0),.75,rv=.7); hit(149,.75,66)
for i in range(5): put(150+i,taiko(68+5*i,.42,1),.80+.05*i,rv=.5); put(150+i,boom(.7+.06*i,50,.35),.50,rv=.3)
put(150,sweep(5.0*BEAT,240,8200,w=.5,pk=.99,curve=1.3),.42,rv=.2)
put(156,boom(1.25,38,1.5),1.20,rv=.95); put(156,taiko(60,.6,1),.8,rv=.6); put(156,shimmer(1.),.30,rv=.7); hit(157,.9,72); put(157,boom(.7,50,.4),.5,rv=.4); hit(158,.6,78); hit(159.5,.65,70)
put(163.0,sweep(1.0*BEAT,400,6500,w=.6,pk=.985),.32,rv=.2); put(164,boom(1.15,40,1.6),1.05,rv=1.); put(164,taiko(60,.6,1),.7,rv=.7); put(164.5,bell(523.25,2.6,.9),.45,rv=.8); put(164.5,bell(784,2.0,.5),.22,rv=.8)
# ---------- mix
t=T(2.0); ir=np.stack([filt(rng.standard_normal(len(t)),180,6500)*np.exp(-t/.48) for _ in range(2)],1); ir*=np.minimum(1,t/.012)[:,None]; ir/=np.sqrt((ir**2).sum(0))
rev=np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in range(2)],1)*.30
low=np.abs(filt(fx.mean(1),hi=160)); k=int(.004*SR); a=np.maximum.reduceat(low,np.arange(0,N,k)); e=np.zeros(len(a)); r=np.exp(-k/SR/.14)
for i in range(len(a)): e[i]=max(a[i],e[i-1]*r if i else 0)
duck=1/(1+.60*np.interp(np.arange(N),np.arange(len(e))*k,e)); GM,GF=1.0,.44; mix=mus*duck[:,None]*GM+fx*GF+rev
mix[:,:]=filt(mix,lo=38)
fo=int(1.3*SR); end=int(174*BEAT*SR); mix=mix[:end]; mix[-fo:]*=(np.cos(np.linspace(0,np.pi,fo))*.5+.5)[:,None]
from scipy.signal import resample_poly,lfilter as _lf
def _k(x): x=_lf([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0); return _lf([1,-2,1],[1,-1.99004745483398,.99007225036621],x,axis=0)
def loud(x):
    y=_k(x); w=int(.4*SR); h=int(.1*SR); c=np.vstack([np.zeros((1,2)),np.cumsum(y**2,0)]); p=np.array([(c[i+w]-c[i]).sum()/w for i in range(0,len(y)-w,h)]); L=-.691+10*np.log10(p+1e-12); g=L>-70; m=-.691+10*np.log10(p[g].mean()); g&=L>m-10; return -.691+10*np.log10(p[g].mean())
def limit(x,ceil):
    pk=np.abs(resample_poly(x,4,1,axis=0)).max(1); pk=pk[:len(pk)//4*4].reshape(-1,4).max(1); pk=np.pad(pk,(0,max(0,len(x)-len(pk))),'edge')[:len(x)]
    need=np.minimum(1,ceil/np.maximum(pk,1e-9)); la=int(.004*SR)
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    g=minimum_filter1d(need,2*la+1); k=int(.0005*SR*20); r=np.exp(-1/(.09*SR)); out=np.empty(len(g)); cur=1.
    G=g.tolist()
    for n in range(len(G)): cur=min(G[n],1-(1-cur)*r); out[n]=cur
    return x*uniform_filter1d(out,la)[:,None],out
TARGET=-14.
for _ in range(4):
    g0=db(TARGET-loud(mix)); mix=mix*g0
    lim,gr=limit(mix,db(-1.3)); 
    if abs(loud(lim)-TARGET)<.1: break
    mix=mix*db(TARGET-loud(lim))
    lim,gr=limit(mix,db(-1.3))
    if abs(loud(lim)-TARGET)<.1: break
mix=lim; print('loudness %.2f LUFS, max gain reduction %.1f dB, time limited >3dB %.1f%%'%(loud(mix),-20*np.log10(gr.min()),100*(gr<db(-3)).mean()))
def wr(p,x): 
    x=np.clip(x,-1,1).astype(np.float32); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',p],input=x.tobytes(),check=True)
wr(W+'/mix_raw.wav',mix); wr(W+'/stem_music.wav',(mus*duck[:,None]*GM)[:end]); wr(W+'/stem_fx.wav',(fx*GF+rev)[:end])

from scipy.signal import lfilter
def kw(x):  # K-weighting, 48 kHz (ITU-R BS.1770)
    x=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0); return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],x,axis=0)
b=int(BAR*SR); A={'mix':mix,'mus':(mus*duck[:,None]*GM)[:end],'fx':(fx*GF+rev)[:end]}; K={k:kw(v) for k,v in A.items()}; lu=lambda x:-.691+10*np.log10((x**2).mean(0).sum()+1e-12)
print('bar  mix   mus   fx  (LUFS per bar)')
for i in range(end//b+1):
    s=slice(i*b,min(end,(i+1)*b)); print('%2d %6.1f %6.1f %6.1f'%(i,*[lu(K[k][s]) for k in ('mix','mus','fx')]),end='   |  ' if i%3<2 else '\n')
print('\npeak',np.abs(mix).max())
