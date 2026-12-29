/* deterministic motion engine: every frame is a pure function of time */
const W=1080,H=1920,BEAT=60/126,BAR=BEAT*4;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const prog=(t,a,b)=>clamp((t-a)/(b-a));
const E={lin:x=>x,out2:x=>1-(1-x)*(1-x),out3:x=>1-Math.pow(1-x,3),out5:x=>1-Math.pow(1-x,5),expo:x=>x>=1?1:1-Math.pow(2,-10*x),in2:x=>x*x,in3:x=>x*x*x,inExpo:x=>x<=0?0:Math.pow(2,10*x-10),io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,back:x=>{const c=1.5;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}};
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const n1=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(rnd(i),rnd(i+1),u)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

const VS=`#version 300 es
in vec2 a; out vec2 v; void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.);} `;
const NOISE=`
uvec2 pcg(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v=v^(v>>16u);v.x+=v.y*1664525u;v.y+=v.x*1664525u;v=v^(v>>16u);return v;}
float hs(vec2 p){return float(pcg(uvec2(ivec2(floor(p))+32768)).x)*(1./4294967296.);}
float hn(vec2 p,float s){return float(pcg(uvec2(ivec2(p))+uvec2(uint(s)*7919u,uint(s)*10473u)).x)*(1./4294967296.);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),u.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),u.x),u.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.3;a*=.5;}return s;}
`;
const FS_PHOTO=`#version 300 es
precision highp float; in vec2 v; out vec4 o; ${NOISE}
uniform sampler2D T; uniform float asp,rot,t,fog,fogH,flick,duo,soft,under; uniform vec3 cam,fogC,dA,dB,tint; uniform vec2 fogV; uniform vec4 rip,haze,gr,sh; uniform float bloom,sky;
const float A=1080./1920.;
vec2 cov(vec2 p){vec2 s=asp>A?vec2(A/asp,1.):vec2(1.,asp/A);vec2 q=p-.5;q.x*=A;float c=cos(rot),n=sin(rot);q=mat2(c,-n,n,c)*q;q.x/=A;return cam.xy+q*s/cam.z;}
void main(){
 vec2 uv=cov(v);
 if(under>0.){uv+=under*vec2(sin(v.y*17.+t*3.1)+.6*sin(v.y*31.-t*4.3),sin(v.x*13.+t*2.7)+.5*sin(v.x*27.+t*3.9))*.006;}
 if(rip.y>0.&&uv.y>rip.x){float d=(uv.y-rip.x)/(1.-rip.x);float k=1./(d*.9+.07);
  float w=sin(k*rip.z*3.1+t*rip.w*3.)+.6*sin(k*rip.z*5.3-t*rip.w*2.2+uv.x*9.)+.55*sin(uv.x*24.+k*2.2+t*rip.w*1.7)+.35*sin(uv.x*47.-k*3.-t*rip.w*2.6);
  float a=rip.y*smoothstep(0.,.10,d)*(.3+d);uv+=vec2(w*a*.55,w*a);}
 if(haze.w>0.){float m=smoothstep(haze.z,0.,abs(uv.x-haze.x))*smoothstep(haze.y+.02,haze.y-.06,uv.y)*smoothstep(haze.y-.27,haze.y-.14,uv.y);
  uv+=haze.w*m*(vec2(vn(uv*vec2(26.,15.)+vec2(0.,t*4.2)),vn(uv*vec2(22.,13.)+vec2(9.,t*4.8)))-.5);}
 uv=clamp(uv,.001,.999);
 vec3 c=texture(T,uv,soft).rgb;
 if(bloom>0.){vec3 b=textureLod(T,uv,4.6).rgb;vec3 b2=textureLod(T,uv,6.2).rgb;b=max(b-.42,0.)*1.5+max(b2-.38,0.)*1.3;c+=b*bloom;}
 float l=dot(c,vec3(.299,.587,.114));
 if(flick>0.){float f=(vn(vec2(t*10.,3.))-.5)+.6*(vn(vec2(t*23.,9.))-.5);c*=1.+flick*f*smoothstep(.12,.65,l);}
 c*=gr.x;c=(c-.5)*gr.y+.5;l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,gr.z);c*=vec3(1.+gr.w,1.,1.-gr.w);
 c*=tint;
 if(sky>0.){float hz=exp(-pow((uv.y-.185)/.085,2.));float up=smoothstep(.22,0.,uv.y);c+=sky*(vec3(1.,.40,.10)*hz*.95+vec3(.62,.16,.22)*up*.75);c=mix(c,c*vec3(1.16,.92,.86),sky*.6);}
 if(duo>0.){float q=clamp(l,0.,1.);q=q*q*(3.-2.*q);c=mix(c,mix(dA,dB,q),duo);}
 if(fog>0.){float f=fb(v*vec2(2.1,3.)+fogV*t+fb(v*vec2(3.,4.)-fogV*t*.6)*.8);f=smoothstep(.32,.95,f)*smoothstep(fogH-.55,fogH,v.y+.12*f);c=1.-(1.-c)*(1.-fogC*f*fog);}
 vec2 q=(v-.5)*vec2(.9,1.);
 c*=1.-sh.z*smoothstep(.12,.62,dot(q,q)*1.6);
 c*=1.-sh.x*smoothstep(.24,0.,v.y);
 c*=1.-sh.y*smoothstep(sh.w,sh.w+.34,v.y);
 o=vec4(clamp(c,0.,1.),1.);
}`;
const FS_COMP=`#version 300 es
precision highp float; in vec2 v; out vec4 o; ${NOISE}
uniform sampler2D SA,SB,K; uniform int mode,kM,kD; uniform float pr,ca,zb,grain,seed,t,kR,kA,kX,win; uniform vec2 zc,db,shk; uniform vec4 flash,leak,kT; uniform vec3 kC,ink,edge;
const float A=1080./1920.;
vec4 kan(vec2 p){ // alpha of the giant character
 vec2 q=(p-kT.xy);q.x*=A;float c=cos(kR),n=sin(kR);q=mat2(c,-n,n,c)*q;vec2 u=q/kT.z+.5;
 if(kD==1)u+=vec2(sin(u.y*15.+t*4.)*.014+.008*sin(u.y*33.-t*6.),sin(u.x*12.+t*3.)*.007)*kX;
 if(kD==2)u+=(vec2(vn(u*9.+vec2(0.,t*3.6)),vn(u*8.+vec2(7.,t*4.2)))-.5)*.045*kX;
 if(kD==3){float w=vn(u*vec2(3.,7.)+vec2(-t*3.,0.));u.x+=(w-.5)*.09*kX*(1.-u.y*.4);}
 float a=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?0.:texture(K,u).a;
 return vec4(a,u,0.);
}
vec3 scn(vec2 p){
 if(mode==0)return texture(SA,vec2(p.x,1.-p.y)).rgb;
 vec2 pa=p,pb=p;float m=pr;vec3 add=vec3(0.);
 if(mode==1){m=pr;}
 else if(mode==2){pa.y+=pr;pb.y+=pr-1.;m=step(1.,p.y+pr);}
 else if(mode==3){pa.x+=pr;pb.x+=pr-1.;m=step(1.,p.x+pr);}
 else if(mode==4){float n=fb(p*vec2(4.,7.))+.25*vn(p*vec2(22.,38.));float th=pr*1.35-.1;m=smoothstep(th+.02,th-.02,n);float e=smoothstep(.10,0.,abs(n-th-.02));add=edge*e*2.2*step(.001,pr)*step(pr,.999);}
 else if(mode==5){float s=p.x<.5?-1.:1.;float d=pr*.5;pa.x=p.x-s*d;m=step(abs(p.x-.5),d);}
 else if(mode==6){float g=p.x*.42+p.y;float e=pr*1.5;m=step(g,e);}
 else if(mode==7){pa=(p-.5)/(1.+pr*2.4)+.5;pb=(p-.5)/(.72+.28*pr)+.5;m=smoothstep(.25,.75,pr);}
 vec3 a=texture(SA,vec2(pa.x,1.-pa.y)).rgb,b=texture(SB,vec2(clamp(pb.x,0.,1.),1.-clamp(pb.y,0.,1.))).rgb;
 return mix(a,b,m)+add;
}
vec3 full(vec2 p){
 vec3 c=scn(p);
 if(kM>0){vec4 k=kan(p);float a=k.x;
  if(kM==1)c=mix(c,kC,a*kA);
  else if(kM==2)c=mix(c,mix(ink,c,a),win);
  else if(kM==3)c=mix(c,1.-(1.-c)*(1.-kC),a*kA);
  else if(kM==4){vec3 ov=mix(2.*c*kC,1.-2.*(1.-c)*(1.-kC),step(.5,c));c=mix(c,ov,a*kA);}
  else if(kM==5){float n=fb(k.yz*6.)+.2*vn(k.yz*34.);float m=smoothstep(kX-.03,kX+.03,n);float e=smoothstep(.13,0.,abs(n-kX));c=mix(c,kC,a*kA*m);c+=edge*a*kA*e*step(.01,kX)*1.6;}
 }
 return c;}
void main(){
 vec2 p=v+shk;vec3 c;float mb=abs(db.x)+abs(db.y);
 if(zb>.0005||ca>.0003||mb>.0005){
  vec3 s=vec3(0.),w=vec3(0.);const int N=11;float j=hn(v*vec2(1080.,1920.),seed)-.5;
  for(int i=0;i<N;i++){float f=(float(i)+.5+j*.9)/float(N)-.5;vec2 q=zc+(p-zc)*(1.-zb*(f+.5)-ca*f*2.)+db*f;
   vec3 x=vec3(clamp(1.-abs(f+.34)*2.6,0.,1.),clamp(1.-abs(f)*2.6,0.,1.),clamp(1.-abs(f-.34)*2.6,0.,1.));
   x=mix(vec3(1.),x,clamp(ca*400.,0.,.85));s+=full(q)*x;w+=x;}
  c=s/w;
 } else c=full(p);
 if(leak.a>0.){vec2 q=v-vec2(.5+.55*sin(t*.7+1.),.25+.2*cos(t*.9));float g=exp(-dot(q,q)*3.2);c=1.-(1.-c)*(1.-leak.rgb*g*leak.a);}
 if(flash.a>0.){float a=clamp(flash.a,0.,1.);c=min(c*(1.+2.4*a)*mix(vec3(1.),flash.rgb,a)+flash.rgb*a*a*.95,vec3(1.));}
 float g=hn(v*vec2(720.,1280.),seed)+hn(v*vec2(1080.,1920.),seed+501.)-1.;
 float l=dot(c,vec3(.3,.6,.1));c+=g*grain*(1.-abs(l-.45)*1.1);
 o=vec4(clamp(c,0.,1.),1.);
}`;

class GLX{
 constructor(cv){const g=this.g=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:false});
  this.pp=this.prog(FS_PHOTO);this.pc=this.prog(FS_COMP);
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  this.fa=this.fbo();this.fb=this.fbo();this.tex={};this.kj={};this.blk=this.solid([0,0,0]);}
 prog(fs){const g=this.g,p=g.createProgram();for(const [ty,s] of [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(ty);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));g.attachShader(p,h);}
  g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));const u={};const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const x=g.getActiveUniform(p,i);u[x.name]={l:g.getUniformLocation(p,x.name),t:x.type};}return {p,u};}
 set(P,k,v){const g=this.g,u=P.u[k];if(!u||v===undefined)return;switch(u.t){case g.FLOAT:g.uniform1f(u.l,v);break;case g.FLOAT_VEC2:g.uniform2fv(u.l,v);break;case g.FLOAT_VEC3:g.uniform3fv(u.l,v);break;case g.FLOAT_VEC4:g.uniform4fv(u.l,v);break;default:g.uniform1i(u.l,v);}}
 fbo(){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,W,H,0,g.RGBA,g.UNSIGNED_BYTE,null);this.par(false);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f};}
 par(m){const g=this.g;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,m?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);}
 solid(c){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([c[0]*255,c[1]*255,c[2]*255,255]));this.par(false);return{t,asp:1};}
 async load(n){if(this.tex[n])return;const im=new Image();im.src='tex/'+n+'.jpg';await im.decode();const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);this.par(true);this.tex[n]={t,asp:im.width/im.height};}
 kanji(ch){if(this.kj[ch])return this.kj[ch];const S=1536,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.font=`900 ${S*.92}px "Zen Old Mincho"`;x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#fff';const m=x.measureText(ch);const cy=S/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,cx=S/2-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2;x.fillText(ch,cx,cy);const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);this.par(true);return this.kj[ch]=t;}
 photo(f,s,T){const g=this.g,P=this.pp,x=s.tex?this.tex[s.tex]:this.solid0(s.color);if(!x)throw new Error('tex '+s.tex);g.bindFramebuffer(g.FRAMEBUFFER,f.f);g.viewport(0,0,W,H);g.useProgram(P.p);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,x.t);
  const d={T:0,asp:x.asp,cam:[.5,.5,1],rot:0,t:T,rip:[1,0,1,1],haze:[.5,.5,.3,0],fog:0,fogH:.6,fogV:[.03,-.05],fogC:[.8,.85,.9],flick:0,duo:0,soft:0,under:0,dA:[0,0,0],dB:[1,1,1],tint:[1,1,1],gr:[1,1.06,1.02,0],sh:[.35,.72,.35,.52],bloom:0,sky:0,...s};for(const k in P.u)this.set(P,k,d[k]);g.drawArrays(g.TRIANGLES,0,3);}
 solid0(c){const k=(c||[0,0,0]).join();this._s=this._s||{};return this._s[k]=this._s[k]||this.solid(c||[0,0,0]);}
 comp(s,T){const g=this.g,P=this.pc;g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H);g.useProgram(P.p);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.fa.t);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.fb.t);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,s.k?this.kanji(s.k):this.blk.t);
  const d={SA:0,SB:1,K:2,mode:0,pr:0,ca:0,zb:0,zc:[.5,.46],db:[0,0],shk:[0,0],grain:.016,seed:Math.floor(T*30)%997,t:T,flash:[1,1,1,0],leak:[1,.5,.2,0],kM:0,kD:0,kX:1,kR:0,kA:1,kT:[.5,.4,.5,0],kC:[1,1,1],ink:hex('#0E0F12'),edge:hex('#E2622B'),win:1,...s};for(const k in P.u)this.set(P,k,d[k]);g.drawArrays(g.TRIANGLES,0,3);}
}

/* ---------- particles (2D canvas over the picture) ---------- */
const FX={
 init(cv){this.x=cv.getContext('2d');this.pet=[0,3,8].map((bl,q)=>{const c=document.createElement('canvas');c.width=c.height=120;const x=c.getContext('2d');x.filter=bl?`blur(${bl}px)`:'none';x.translate(60,60);const g=x.createLinearGradient(0,-34,0,34);g.addColorStop(0,'#fff4f7');g.addColorStop(1,'#f2a9bf');x.fillStyle=g;x.beginPath();x.moveTo(0,34);x.bezierCurveTo(-30,14,-27,-24,-8,-33);x.lineTo(0,-24);x.lineTo(8,-33);x.bezierCurveTo(27,-24,30,14,0,34);x.fill();return c;});
  const g=this.glow=document.createElement('canvas');g.width=g.height=64;const y=g.getContext('2d'),r=y.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,236,200,1)');r.addColorStop(.18,'rgba(255,170,80,.95)');r.addColorStop(.45,'rgba(226,98,43,.35)');r.addColorStop(1,'rgba(226,98,43,0)');y.fillStyle=r;y.fillRect(0,0,64,64);
  const b=this.bok=document.createElement('canvas');b.width=b.height=128;const z=b.getContext('2d'),q=z.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(.75,'rgba(255,255,255,.42)');q.addColorStop(.9,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');z.fillStyle=q;z.fillRect(0,0,128,128);},
 clear(){this.x.setTransform(1,0,0,1,0,0);this.x.globalAlpha=1;this.x.globalCompositeOperation='source-over';this.x.clearRect(0,0,W,H);},
 embers(t,n,amp,seed=0,o={}){const x=this.x;x.globalCompositeOperation='lighter';const cx=o.cx??.5,sp=o.sp??.55,y0=o.y0??1.02,v=o.v??1;for(let i=0;i<n;i++){const L=lerp(1.5,3.6,rnd(i+seed)),ph=rnd(i*3.3+seed)*L,a=((t+ph)%L)/L,cy=Math.floor((t+ph)/L),r1=rnd(i*7.7+cy*13.1+seed),r2=rnd(i*5.1+cy*3.7+seed);
   const px=W*(cx+(r1-.5)*sp*2)+Math.sin(t*lerp(1,3.2,r2)+i)*lerp(18,70,r1)+a*lerp(-90,130,r2),py=H*y0-a*H*lerp(.45,1.15,r2)*v,s=lerp(7,34,Math.pow(rnd(i*9.1+cy+seed),2.6))*(1-.45*a);x.globalAlpha=clamp(amp*Math.sin(Math.PI*Math.min(1,a*1.02))*(.55+.45*Math.sin(t*17+i*2)));x.drawImage(this.glow,px-s,py-s,s*2,s*2);}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';},
 burst(t,n,o={}){if(t<0||t>1.4)return;const x=this.x;x.globalCompositeOperation='lighter';const cx=(o.cx??.5)*W,cy=(o.cy??.5)*H;for(let i=0;i<n;i++){const a=rnd(i+(o.seed||0))*6.283,v=lerp(300,2100,Math.pow(rnd(i*3.1+1),1.7)),d=v*(1-Math.exp(-2.6*t))/2.6,px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d+240*t*t,s=lerp(6,24,rnd(i*8.3));x.globalAlpha=clamp((1-t/1.3)*(o.a??1));x.drawImage(this.glow,px-s,py-s,s*2,s*2);}x.globalAlpha=1;x.globalCompositeOperation='source-over';},
 petals(t,n,amp,o={}){const x=this.x,wind=o.wind??70,fall=o.fall??150;for(let i=0;i<n;i++){const z=rnd(i*2.7+4),dep=lerp(.32,1.5,Math.pow(z,1.8)),L=(H+300)/(fall*lerp(.6,1.5,dep/1.5)),ph=rnd(i*5.9)*L,q=(t+ph)%L,cy=Math.floor((t+ph)/L),r=rnd(i*4.3+cy*9.7);
   const py=-150+q/L*(H+300),px=((r*1.5-.25)*W)+wind*q*dep*.6+Math.sin(t*lerp(.8,1.9,rnd(i))+i*2)*60*dep,rot=t*lerp(-1.6,1.6,rnd(i*6.1))+i,fl=Math.cos(t*lerp(1.2,3,rnd(i*1.9))+i*1.3);
   const im=this.pet[dep>1.15?2:dep<.5?1:0],s=dep*.62;x.setTransform(Math.cos(rot)*s,Math.sin(rot)*s,-Math.sin(rot)*s*fl,Math.cos(rot)*s*fl,px,py);x.globalAlpha=clamp(amp*(dep>1.15?.62:dep<.5?.6:.95));x.drawImage(im,-60,-60);}
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;},
 bokeh(t,n,amp,cols,o={}){const x=this.x;x.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const px=(rnd(i*3.1+7)*1.2-.1)*W+Math.sin(t*.35+i)*50,py=(rnd(i*7.3+2)*1.1-.05)*H-t*lerp(6,26,rnd(i)),s=lerp(24,120,Math.pow(rnd(i*2.2),1.6));x.globalAlpha=clamp(amp*lerp(.12,.5,rnd(i*8.8))*(.7+.3*Math.sin(t*1.7+i*3)));x.fillStyle=cols[i%cols.length];x.beginPath();x.arc(px,((py%H)+H)%H,s,0,6.283);x.fill();}x.globalAlpha=1;x.globalCompositeOperation='source-over';},
 lines(t,amp,o={}){ // speed lines
  const x=this.x;x.save();x.globalCompositeOperation='lighter';x.strokeStyle=o.c||'#fff';for(let i=0;i<34;i++){const y=rnd(i*3.7+Math.floor(t*30)*.13)*H,l=lerp(200,900,rnd(i*9.1+Math.floor(t*30)));const px=((rnd(i+.5)*2-t*lerp(2.5,5,rnd(i*2)))%1.6+1.6)%1.6*W-300;x.globalAlpha=amp*lerp(.06,.3,rnd(i*4.4));x.lineWidth=lerp(1,5,rnd(i*6));x.beginPath();x.moveTo(px,y);x.lineTo(px+l,y);x.stroke();}x.restore();}
};
/* ---------- DOM helpers ---------- */
const UI={
 el(p,cls,html,st){const e=document.createElement('div');e.className=cls||'';if(html!=null)e.innerHTML=html;if(st)Object.assign(e.style,st);p.appendChild(e);return e;},
 chars(e){const o=[];const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3){const f=document.createDocumentFragment();for(const ch of c.textContent){if(ch===' '||ch==='\u3000'){f.appendChild(document.createTextNode(ch));continue;}const s=document.createElement('i');s.textContent=ch;s.className='ch';f.appendChild(s);o.push(s);}n.replaceChild(f,c);}else walk(c);}};walk(e);return o;},
 tf(e,x,y,s=1,r=0,o=1){e.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(4)}) rotate(${r.toFixed(3)}deg)`;e.style.opacity=o.toFixed(3);}
};
window.ENG={W,H,BEAT,BAR,clamp,lerp,prog,E,rnd,n1,hex,GLX,FX,UI};
