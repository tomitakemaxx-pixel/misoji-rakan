(()=>{
const {W,H,BEAT,BAR,clamp,lerp,prog,E,rnd,n1,hex,GLX,FX,UI}=ENG;
const B=b=>b*BEAT, DUR=B(174), ui=document.getElementById('ui');
const C={ink:hex('#0E0F12'),pap:hex('#ECE8E1'),emb:hex('#E2622B'),wat:hex('#4FB3C4'),sak:hex('#E88BA6'),wht:[1,1,1],dusk:hex('#2B2350')};
const css={ink:'#0E0F12',pap:'#ECE8E1',emb:'#E2622B',wat:'#4FB3C4',sak:'#E88BA6'};
const dec=(t,k)=>t<0?0:Math.exp(-t*k);
let G;

/* ================= picture track ================= */
const FLAT={sh:[0,0,.10,.9],gr:[1,1,1,0]};
const DARK={gr:[.62,1.12,.25,0],sh:[.5,.6,.55,.5]};
const shots=[
 // ---- hook
 {b:0,e:.92,tex:'pond',cam:[[.5,.5,1.03],[.5,.5,1.05]],p:t=>({rip:[.62,.0045,1,1],gr:[1.05,1.12,1.08,0],sh:[.3,.55,.3,.55]})},
 {b:.92,e:4,tex:'steam',cam:[[.5,.5,1.05],[.5,.48,1.16]],p:t=>({gr:[lerp(.05,.34,E.out2(clamp(t/1.1))),1.1,.0,-.04],fog:.55,fogH:.95,fogC:[.42,.46,.52],sh:[.6,.4,.6,.6]})},
 {b:4,e:8,tex:'stove',cam:[[.5,.5,1.02],[.5,.5,1.12]],p:t=>({gr:[lerp(.62,.10,E.io(clamp((t-.75)/1.0))),1.25,lerp(.42,0,E.io(clamp((t-.55)/.9))),0],flick:lerp(.5,.1,clamp(t/1.6)),fog:.35*clamp((t-.7)/.9),fogH:.8,fogC:[.5,.5,.54],sh:[.55,.5,.65,.5],haze:[.5,.62,.4,.02*(1-clamp(t/1.6))]})},
 {b:8,e:12,color:[.020,.022,.030],cam:[[.5,.5,1],[.5,.5,1]],p:t=>({...FLAT,fog:.30,fogH:1.05,fogC:[.32,.36,.42]})},
 {b:12,e:16,tex:'stove',cam:[[.5,.52,1.22],[.5,.50,1.04]],p:t=>{const k=E.out3(clamp((t-B(2))/.5));return {gr:[lerp(.05,1.12,k),lerp(1.3,1.12,k),lerp(0,1.12,k),0],flick:.55,bloom:.5*k,haze:[.5,.70,.40,.045*k],sh:[.35,.55,.5,.55]}}},
 // ---- montage
 ...[['sauna',16],['mizu',16.5],['niku',17],['kaisen',17.5],['gaiki',18],['nabe',18.25],['grill',18.5],['nakasu',18.75],['dusk',19],['chaya',19.25]].map(([tex,b],i,a)=>({b,e:i<a.length-1?a[i+1][1]:19.5,tex,hit:.75,cam:[[.5,.5,1.22-.02*(i%3)],[.5,.5,1.06]],p:()=>({gr:[1.05,1.16,1.1,0],sh:[.2,.2,.35,.6]}),k:t=>({k:'薪水肉海風鍋串唄宵桜'[i],kM:1,kC:C.wht,kA:.94,kT:[.5,.47,lerp(.50,.46,E.expo(clamp(t/.12)))+i*.006,0]})})),
 {b:19.5,e:20,color:[0,0,0],cam:[[.5,.5,1],[.5,.5,1]],p:()=>FLAT},
 // ---- title
 {b:20,e:21,tex:'stove',hit:1.4,big:1,cam:[[.5,.5,1.16],[.5,.5,1.08]],p:t=>({gr:[.92,1.15,1.1,0],flick:.5,bloom:.4,haze:[.5,.70,.40,.045],sh:[.4,.4,.4,.55]})},
 {b:21,e:22,tex:'mizu',hit:1,cam:[[.5,.5,1.14],[.5,.5,1.07]],p:t=>({gr:[.72,1.15,1.1,-.05],rip:[.66,.010,1,1.3],sh:[.4,.4,.4,.55]})},
 {b:22,e:23,tex:'niku',hit:1,cam:[[.5,.5,1.14],[.5,.5,1.07]],p:t=>({gr:[.82,1.15,1.1,0],sh:[.4,.4,.4,.55]})},
 {b:23,e:28,tex:'pond',hit:1.3,cam:[[.5,.5,1.16],[.5,.5,1.03]],ease:E.out3,p:t=>({rip:[.62,.0055,1,1],gr:[lerp(.98,.84,clamp((t-.5)/.6)),1.12,1.08,0],bloom:.25,sh:[.3,.75,.35,.50]})},
 // ---- day 1
 {b:28,e:32,tex:'cliff',tr:{m:2,d0:.10,d1:.16},cam:[[.5,.56,1.18],[.5,.50,1.04]],ease:E.out3,p:t=>({gr:[.95,1.16,1.10,.03],sh:[.30,.74,.22,.42]})},
 {b:32,e:36,tex:'hakata',hit:.9,cam:[[.46,.5,1.04],[.56,.5,1.13]],p:t=>({duo:.86,dA:[.055,.05,.07],dB:[1.,.80,.62],gr:[1.06,1.22,1,0],sh:[.35,.85,.35,.46]}),k:t=>slam('集',t,C.emb,B(1.55))},
 {b:36,e:39,tex:'kaisen',hit:.8,cam:[[.5,.42,1.16],[.5,.44,1.02]],ease:E.out3,p:t=>({gr:[1.04,1.12,1.12,.02],sh:[.30,.88,.22,.50]}),k:t=>slam('海',t,C.wht,B(1.05))},
 {b:39,e:42,tex:'kamome',tr:{m:3,d0:.10,d1:.14,blur:[.35,0]},cam:[[.60,.47,1.01],[.50,.50,1.10]],p:t=>({gr:[1.42,1.16,.95,-.03],sh:[.30,.86,.22,.50]}),fxl:.9,k:t=>slam('走',t,C.wht,B(1.05))},
 {b:42,e:45,tex:'stove',tr:{m:1,d0:.02,d1:.02},cam:[[.5,.63,1.66],[.5,.52,1.02]],ease:u=>E.io(clamp((u-.30)/.70)),p:t=>({gr:[1.12,1.10,1.10,0],flick:.6,bloom:.5,haze:[.5,.70,.40,.045],sh:[.30,.80,.3,.56]}),k:t=>windowed('薪',t,{hold:B(1.05),zt:B(.78),z:.575,y:.40,dist:2,amp:.8})},
 {b:45,e:48,tex:'sauna',tr:{m:4,d0:.06,d1:.34},cam:[[.5,.5,1.04],[.5,.5,1.15]],p:t=>({gr:[1.55,1.14,1.15,.04],fog:.30,fogH:.75,fogC:[.75,.60,.48],sh:[.35,.80,.35,.48]})},
 {b:48,e:52,tex:'mizu',tr:{m:2,d0:.09,d1:.12,blur:[0,.30]},hit:.7,cam:[[.5,.66,1.34],[.5,.62,1.16]],ease:E.out3,p:t=>({gr:[1.10,1.10,1.20,-.05],tint:[.88,1.04,1.10],rip:[.66,.015*(1+4*dec(t,2.2)),1,1.25],under:4.0*dec(t,3.2),sh:[.30,.58,.22,.60]}),k:t=>({k:'水',kM:t<B(3.2)?1:0,kC:C.wht,kA:.93*(1-E.in3(prog(t,B(2.0),B(3.1)))),kD:1,kX:lerp(3.4,.50,E.out3(clamp(t/.8))),kT:[.5,lerp(.33,.40,E.out3(clamp(t/.7))),lerp(.60,.50,E.expo(clamp(t/.35))),0]})},
 {b:52,e:56,tex:'gaiki',tr:{m:1,d0:.10,d1:.55,ez:E.io},cam:[[.5,.46,1.16],[.5,.52,1.02]],p:t=>({gr:[1.02,1.06,1.06,.02],rip:[.80,.012,1,.8],bloom:.28,sh:[.25,.72,.3,.54]}),leak:[1,.86,.80,.34],k:t=>({k:'風',kM:t<B(3.4)?1:0,kC:C.wht,kA:.92*E.out2(prog(t,.10,.62))*(1-E.in2(prog(t,B(2.2),B(3.3)))),kD:3,kX:lerp(1.9,.9,E.out2(clamp(t/1.2)))+1.6*E.in2(prog(t,B(1.9),B(3.3))),kT:[.5+.05*E.in2(prog(t,B(1.9),B(3.3))),.39,.50,0]})},
 {b:56,e:60,tex:'niku',tr:{m:1,d0:.02,d1:.02},cam:[[.52,.62,1.30],[.5,.52,1.06]],ease:E.out2,p:t=>({gr:[1.10,1.12,1.12,.02],bloom:.15,sh:[.30,.84,.24,.54]}),k:t=>windowed('肉',t,{hold:B(1.05),zt:B(.75),z:.60,y:.42})},
 {b:60,e:62,tex:'nabe',tr:{m:2,d0:.08,d1:.12,blur:[0,.25]},cam:[[.5,.42,1.20],[.5,.46,1.08]],ease:E.out3,p:t=>({gr:[1.06,1.10,1.1,.02],fog:.85,fogH:.30,fogV:[.05,.22],fogC:[.95,.95,.95],sh:[.3,.86,.35,.46]})},
 {b:62,e:65,tex:'chaya',tr:{m:4,d0:.05,d1:.38,edge:C.sak},cam:[[.5,.5,1.14],[.5,.5,1.04]],p:t=>({gr:[1.02,1.12,1.08,.02],bloom:.35,sh:[.3,.78,.35,.50]}),k:t=>({k:'桜',kM:5,kC:hex('#FFD9E3'),edge:C.sak,kA:E.out3(prog(t,.04,.22)),kX:lerp(-.05,1.25,E.io(prog(t,B(1.15),B(2.75)))),kT:[.5,.40,lerp(.60,.53,E.expo(clamp(t/.4))),0]})},
 {b:65,e:68,tex:'pond3',tr:{m:7,d0:.10,d1:.22,ez:E.io},cam:[[.5,.5,1.12],[.5,.5,1.02]],p:t=>({rip:[.60,.0065,1,1],gr:[1.06,1.12,1.1,0],bloom:.30,sh:[.3,.72,.35,.54]})},
 // ---- day 2
 {b:68,e:74,tex:'asa',tr:{m:2,d0:.10,d1:.16,blur:[0,.3]},cam:[[.5,.46,1.18],[.5,.52,1.04]],ease:E.out2,p:t=>({rip:[.66,.010,1,.9],gr:[1.10,1.12,1.10,-.01],fog:.42,fogH:.66,fogC:[.80,.88,.94],sh:[.32,.78,.24,.50]}),k:t=>{const q=t-B(2);return q<0?{}:slam('朝',q,C.wht,B(1.3))}},
 {b:74,e:77,tex:'motsu',hit:.9,cam:[[.55,.56,1.24],[.52,.54,1.08]],ease:E.out3,p:t=>({gr:[.86,1.10,1.02,.01],fog:.55,fogH:.35,fogV:[.05,.22],fogC:[1,.97,.92],sh:[.40,.88,.35,.46]}),k:t=>slam('鍋',t,C.wht,B(1.05))},
 {b:77,e:80,tex:'spa',tr:{m:2,d0:.09,d1:.12,blur:[0,.25]},cam:[[.5,.56,1.16],[.5,.44,1.06]],p:t=>({gr:[1.24,1.10,1.20,.02],tint:[1.05,.99,.93],rip:[.80,.006,1,.7],fog:.20,fogH:.85,fogC:[.95,.86,.7],sh:[.28,.84,.22,.52]}),k:t=>slam('空',t,C.wht,B(1.05))},
 {b:80,e:85,tex:'dusk',tr:{m:1,d0:.10,d1:.30,ez:E.io},cam:[[.5,.42,1.05],[.5,.52,1.16]],p:t=>{const n=E.io(prog(t,B(1.3),B(4.0)));return {gr:[lerp(1.12,1.12,n),lerp(1.02,1.12,n),lerp(1.12,.86,n),lerp(.20,.02,n)],tint:[lerp(1.26,1.02,n),lerp(.88,1,n),lerp(.82,1.02,n)],sky:1-n,bloom:lerp(.12,.70,n),sh:[lerp(.05,.30,n),.80,.24,.52]}},k:t=>({k:'宵',kM:t<B(3.6)?1:0,kC:hex('#FFF1E2'),kA:.94*E.out3(prog(t,.02,.20))*(1-E.in2(prog(t,B(2.2),B(3.4)))),kT:[.5,.40,lerp(.57,.50,E.expo(clamp(t/.4)))+.02*t,0]})},
 {b:85,e:88,tex:'sashimi',tr:{m:7,d0:.08,d1:.18},cam:[[.52,.58,1.22],[.5,.54,1.08]],ease:E.out2,p:t=>({gr:[.93,1.14,1.08,.02],sh:[.35,.88,.4,.46]})},
 {b:88,e:91,tex:'grill',hit:1.3,big:.7,cam:[[.46,.66,1.58],[.46,.655,1.42]],ease:E.out3,p:t=>({gr:[1.06,1.15,1.12,.05],fog:.5,fogH:.35,fogV:[.06,.25],fogC:[.9,.8,.7],bloom:.4,sh:[.4,.86,.4,.48]}),k:t=>slam('串',t,C.wht,B(1.05))},
 {b:91,e:96,tex:'nakasu',tr:{m:3,d0:.09,d1:.14,blur:[.32,0]},cam:[[.46,.5,1.10],[.54,.5,1.20]],p:t=>{const n=E.io(prog(t,B(2.3),B(3.4)));return {rip:[.555,.011,1,1.4],gr:[lerp(.50,1.08,n),lerp(1.0,1.10,n),1.10,0],bloom:lerp(.25,.42,n),sh:[.25,.72,.28,.56]}},k:t=>{const f=(t<.10?.25:t<.16?.95:t<.24?.35:1)*(1-E.in2(prog(t,B(2.4),B(3.4))));return {k:'唄',kM:t<B(3.5)?1:0,kC:hex('#FF5FA0'),kA:.97*f,kT:[.5,.40,.50,0]}}},
 // ---- day 3
 {b:96,e:101,tex:'sushi',tr:{m:2,d0:.10,d1:.16,blur:[0,.3]},cam:[[.5,.48,1.03],[.47,.47,1.17]],p:t=>({gr:[1.05,1.12,1.10,.01],sh:[.34,.86,.24,.50]}),k:t=>{const q=t-B(2);return q<0?{}:slam('鮨',q,C.wht,B(1.05))}},
 {b:101,e:104,tex:'mentai',hit:.7,cam:[[.5,.46,1.20],[.5,.44,1.08]],ease:E.out3,p:t=>({gr:[.90,1.12,1.10,.02],sh:[.35,.90,.4,.44]}),k:t=>slam('土',t,C.wht,B(1.05))},
 // ---- reminders
 {b:104,e:108,color:[.030,.032,.040],cam:[[.5,.5,1],[.5,.5,1]],tr:{m:5,d0:.03,d1:.20},p:t=>({...FLAT,fog:.24,fogH:1.05,fogC:[.36,.36,.42]})},
 {b:108,e:120,color:C.emb,tr:{m:6,d0:.05,d1:.26},p:()=>FLAT,cam:[[.5,.5,1],[.5,.5,1]]},
 {b:120,e:126,color:C.ink,tr:{m:2,d0:.05,d1:.24},p:()=>FLAT,cam:[[.5,.5,1],[.5,.5,1]]},
 {b:126,e:132,color:C.wat,tr:{m:6,d0:.05,d1:.24},p:()=>FLAT,cam:[[.5,.5,1],[.5,.5,1]]},
 {b:132,e:140,tex:'kamome',tr:{m:3,d0:.05,d1:.22},cam:[[.58,.46,1.12],[.46,.46,1.22]],p:t=>({duo:1,dA:[.045,.05,.075],dB:[.30,.36,.46],gr:[.95,1.15,1,0],sh:[.6,.7,.5,.5]})},
 {b:140,e:148,color:C.pap,tr:{m:6,d0:.05,d1:.24},p:()=>FLAT,cam:[[.5,.5,1],[.5,.5,1]]},
 // ---- finale
 {b:148,e:150,color:[.02,.022,.03],tr:{m:5,d0:.03,d1:.2},p:t=>({...FLAT,fog:.3,fogH:1.0,fogC:[.5,.34,.26]}),cam:[[.5,.5,1],[.5,.5,1]]},
 ...[['stove',C.emb,'#170806'],['nakasu',hex('#E0559A'),'#10081A'],['mizu',C.wat,'#04141A'],['gaiki',hex('#F2B8C8'),'#1A0C14'],['chaya',hex('#F0B25A'),'#140B04']].map(([tex,c,d],i)=>({b:150+i,e:151+i,tex,hit:1.0,cam:[[.5,.5,1.24],[.5,.5,1.10]],ease:E.out3,p:t=>({duo:.92,dA:hex(d),dB:c,gr:[.80,1.25,1,0],sh:[.35,.45,.45,.55]})})),
 {b:155,e:156,color:[0,0,0],cam:[[.5,.5,1],[.5,.5,1]],p:()=>FLAT},
 {b:156,e:164,tex:'pond',hit:1.6,big:1.2,cam:[[.5,.52,1.22],[.5,.5,1.02]],ease:E.out3,p:t=>({rip:[.62,.0055,1,1],gr:[1.02,1.12,1.10,0],bloom:.35,sh:[.35,.78,.35,.50]})},
 {b:164,e:174,tex:'pond3',hit:1.2,big:1,cam:[[.5,.5,1.10],[.5,.5,1.02]],ease:E.out2,p:t=>({rip:[.60,.0055,1,.9],gr:[lerp(.75,.40,E.out2(clamp(t/1.2))),1.1,.9,0],soft:lerp(0,2.4,E.out2(clamp(t/1.2))),sh:[.4,.6,.4,.45]})},
];
shots.forEach(s=>{s.t0=B(s.b);s.t1=B(s.e);});

/* ----- giant characters ----- */
const inner={}; // best point inside a stroke, for zoom-through
function innerPt(ch){if(inner[ch])return inner[ch];const S=128,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.font=`900 ${S*.92}px "Zen Old Mincho"`;x.textAlign='center';x.textBaseline='alphabetic';const m=x.measureText(ch);x.fillText(ch,S/2-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,S/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);const d=x.getImageData(0,0,S,S).data,on=(i,j)=>i>=0&&j>=0&&i<S&&j<S&&d[(j*S+i)*4+3]>140;let best=[S/2,S/2,0];
 for(let j=4;j<S-4;j++)for(let i=4;i<S-4;i++){if(!on(i,j))continue;let r=1;for(;r<16;r++){let ok=true;for(let a=0;a<16;a++){if(!on(Math.round(i+Math.cos(a*.3927)*r),Math.round(j+Math.sin(a*.3927)*r))){ok=false;break;}}if(!ok)break;}const cen=1-.004*Math.hypot(i-S/2,j-S/2);if((r-1)*cen>best[2])best=[i,j,(r-1)*cen];}
 return inner[ch]=[best[0]/S-.5,best[1]/S-.5,Math.max(best[2],1.5)/S];}
function windowed(ch,t,o){const {hold,zt,z,y}=o;if(t>hold+zt)return {};const P=innerPt(ch),zm=1.25*1101/(P[2]*H);const e=clamp((t-hold)/zt),q=e<=0?0:Math.pow(e,2.1);const s0=z*lerp(1.10,1,E.expo(clamp(t/.16)))*(1+.035*clamp(t/hold));const zz=s0*Math.exp(Math.log(zm/s0)*q);
 const S0=[.5+P[0]*s0/(W/H),y+P[1]*s0],Sx=lerp(S0[0],.5,E.io(clamp(e*1.2))),Sy=lerp(S0[1],.5,E.io(clamp(e*1.2)));return {k:ch,kM:2,win:1,kT:[Sx-P[0]*zz/(W/H),Sy-P[1]*zz,zz,0],kD:o.dist||0,kX:(o.amp||1)*(1-clamp(e*1.6)),zb:.16*Math.sin(Math.PI*clamp(e))};}
const SEAL=[(72+79)/W,(1296+79)/H];
function slam(ch,t,col,out){const a=E.expo(clamp(t/.14)),q=E.io(prog(t,out-.20,out+.10));if(t>out+.12)return {};return {k:ch,kM:1,kC:col,kA:.95*clamp(t/.03),kT:[lerp(.5,SEAL[0],q),lerp(.405,SEAL[1],q),lerp(lerp(.78,.50,a)+.012*t,.066,q),0]};}

/* ================= typography track ================= */
const scenes=[];const scene=(b0,b1,build)=>{const box=UI.el(ui,''),el=UI.el(box,'a','',{left:0,top:0,width:'1080px',height:'1920px'});const up=build(el);scenes.push({t0:B(b0),t1:B(b1),box,el,up});};
// text sheets that travel with the wipe: same geometry as the shader modes 2,3,5,6
const SHEET=new Set([104,108,120,126,132,140,148]);let wipe=null,half=null;const same=(a,b)=>Math.abs(a-b)<1e-4,pc=x=>(x*100).toFixed(3)+'%';
function place(s,w){const st=s.box.style;st.transform='';st.clipPath='';if(!w)return;const inc=same(s.t0,w.t0),e=w.e,k=e*1.5,d=e*.5;
 if(w.m===2){st.transform=`translateY(${((inc?1-e:-e)*H).toFixed(2)}px)`;st.clipPath='inset(0)';}
 else if(w.m===3){st.transform=`translateX(${((inc?1-e:-e)*W).toFixed(2)}px)`;st.clipPath='inset(0)';}
 else if(w.m===6)st.clipPath=inc?`polygon(0 0,100% 0,100% ${pc(k-.42)},0 ${pc(k)})`:`polygon(0 ${pc(k)},100% ${pc(k-.42)},100% 100%,0 100%)`;
 else if(w.m===5){if(inc)st.clipPath=`inset(0 ${pc(.5-d)})`;else{half=s.box.cloneNode(true);s.box.after(half);half.style.clipPath='inset(0 0 0 50%)';half.style.transform=`translateX(${(d*W).toFixed(2)}px)`;st.clipPath='inset(0 50% 0 0)';st.transform=`translateX(${(-d*W).toFixed(2)}px)`;}}}
const rise=(cs,t,o={})=>{const st=o.st??.022,d=o.d??.30,dy=o.dy??70,dx=o.dx??0;cs.forEach((c,i)=>{const p=E.out5(clamp((t-i*st)/d));c.style.transform=`translate(${(dx*(1-p)).toFixed(2)}px,${(dy*(1-p)).toFixed(2)}px)`;c.style.opacity=clamp((t-i*st)/(d*.45)).toFixed(3);});};
const blurIn=(cs,t,o={})=>{const st=o.st??.055,d=o.d??.5;cs.forEach((c,i)=>{const p=E.out3(clamp((t-i*st)/d));c.style.opacity=p.toFixed(3);const b=(1-p)*18;c.style.filter=b>.25?`blur(${b.toFixed(2)}px)`:'none';c.style.transform=`translateY(${((1-p)*-26).toFixed(2)}px)`;});};
const fit=(txt,max,cap)=>{const n=[...txt].reduce((a,c)=>a+('、。'.includes(c)?.56:/[0-9A-Za-z]/.test(c)?.58:1),0);return Math.min(cap,Math.floor(max/n));};

function lock4(el,sz=506){const P=[[290,560],[790,560],[290,1080],[790,1080]];return [...'三十路会'].map((c,i)=>UI.el(el,'a m sh',c,{left:(P[i][0]-sz/2)+'px',top:(P[i][1]-sz/2)+'px',width:sz+'px',height:sz+'px',fontSize:sz+'px',lineHeight:sz+'px',textAlign:'center',color:'#fff'}));}
function dateLines(el){const a=UI.el(el,'a m sh nw','佐賀・福岡',{left:'70px',top:'1392px',fontSize:'118px',lineHeight:'140px'});const b=UI.el(el,'a o sh nw','2027.3.20<span style="font-size:.6em;font-weight:500"> SAT</span> – 22<span style="font-size:.6em;font-weight:500"> MON</span>',{left:'70px',top:'1546px',fontSize:'104px',lineHeight:'124px',letterSpacing:'-.005em'});const c=UI.el(el,'a g sh nw','第4回　2泊3日',{right:'72px',top:'1424px',fontSize:'46px',lineHeight:'60px',textAlign:'right'});return [a,b,c];}

// poster (thumbnail)
scene(0,.92,el=>{lock4(el);dateLines(el);return ()=>{};});
// hook lines
const vline=(el,txt,x,y,s,col)=>UI.chars(UI.el(el,'a m v nw',txt,{left:x+'px',top:y+'px',fontSize:s+'px',lineHeight:s*1.1+'px',color:col||css.pap,letterSpacing:'.02em'}));
scene(.92,4,el=>{const a=vline(el,'二〇二三年、夏。',470,430,150);return t=>{blurIn(a,t-.22,{st:.05,d:.45});el.style.opacity=1-E.in2(prog(t,B(2.78),B(3.08)));};});
scene(4,8,el=>{const a=vline(el,'薪サウナには、',610,430,146),b=vline(el,'入れなかった。',330,560,146);return t=>{blurIn(a,t-.02,{st:.04,d:.35});blurIn(b,t-.55,{st:.045,d:.4});el.style.opacity=1-E.in2(prog(t,B(3.7),B(4)));};});
scene(8,12,el=>{const n=UI.el(el,'a o nw','',{left:0,width:'1080px',top:'690px',fontSize:'290px',lineHeight:'320px',textAlign:'center',letterSpacing:'-.01em',fontWeight:600});const g=UI.el(el,'a o nw','',{left:0,width:'1080px',top:'690px',fontSize:'290px',lineHeight:'320px',textAlign:'center',letterSpacing:'-.01em',opacity:.16});const l=UI.chars(UI.el(el,'a m nw','あれから、三年八か月。',{left:0,width:'1080px',top:'1060px',fontSize:'92px',lineHeight:'120px',textAlign:'center'}));
 const bar=UI.el(el,'a','',{left:'120px',top:'1034px',height:'5px',background:css.emb});
 const f=m=>{const k=6+m;return (2023+Math.floor(k/12))+'.'+String(k%12+1).padStart(2,'0');};
 return t=>{const u=E.io(clamp((t-.12)/B(2.3))),x=44*u,m=Math.round(x);n.textContent=f(m);const v=Math.abs(E.io(clamp((t-.12+.03)/B(2.3)))-u)*44;g.textContent=f(Math.max(0,m-1));g.style.transform=`translateY(${(v*26).toFixed(1)}px)`;g.style.opacity=clamp(v*.5)*.35;n.style.color=u>=1?css.emb:css.pap;n.style.transform=`scale(${(1+.06*dec(t-B(2.3)-.12,9)).toFixed(4)})`;bar.style.width=840*u+'px';blurIn(l,t-.25,{st:.035,d:.3});el.style.opacity=1-E.in2(prog(t,B(3.72),B(4)));};});
scene(12,16,el=>{const sh=UI.el(el,'a','',{left:'540px',top:'180px',width:'420px',height:'1160px',background:'radial-gradient(closest-side,rgba(4,3,3,.86),rgba(4,3,3,.62) 55%,rgba(4,3,3,0))'});const a=vline(el,'取り返しに、',676,240,150);const b=UI.el(el,'a m v nw sh','行く。',{left:'150px',top:'760px',fontSize:'330px',lineHeight:'360px',color:'#fff'});return t=>{sh.style.opacity=clamp((t-B(2))/.12);blurIn(a,t-.02,{st:.045,d:.35});const q=t-B(2);const p=E.expo(clamp(q/.16));b.style.opacity=clamp(q/.04);b.style.transform=`scale(${lerp(1.5,1,p)+.02*Math.max(0,q)})`;};});
// title
scene(20,28,el=>{const L=lock4(el),D=dateLines(el);const nu=[UI.chars(D[0])];const rl=UI.el(el,'a','',{left:'70px',top:'1378px',height:'6px',background:css.emb});return t=>{L.forEach((e,i)=>{const q=t-B(i),p=E.expo(clamp(q/.15));e.style.opacity=clamp(q/.02);const pu=1+.03*dec(((t/BEAT)%1)*BEAT,9)*(t<B(4)?1:0);e.style.transform=`scale(${(lerp(1.9,1,p)*pu).toFixed(4)})`;});rl.style.width=940*E.expo(prog(t,B(4),B(4)+.5))+'px';rise(nu[0],t-B(4),{st:.03});[D[1],D[2]].forEach((e,i)=>{const p=E.out5(prog(t,B(4.5+i*.5),B(4.5+i*.5)+.35));e.style.opacity=p;e.style.transform=`translateX(${(1-p)*(i?60:-60)}px)`;});};});

/* day heading */
function dayHead(b0,b1,n,date,place,sz){scene(b0,b1,el=>{const v=UI.chars(UI.el(el,'a m v nw sh',place,{right:'60px',top:([...place].length>4?170:250)+'px',fontSize:sz+'px',lineHeight:sz*1.12+'px',color:'#fff'}));const d=UI.el(el,'a o sh nw',`DAY <span style="color:${css.emb}">${n}</span>`,{left:'62px',top:'1236px',fontSize:'350px',lineHeight:'350px',fontWeight:700,letterSpacing:'-.02em',color:'#fff'});const e=UI.el(el,'a o sh nw',date,{left:'72px',top:'1588px',fontSize:'92px',lineHeight:'110px',fontWeight:500,letterSpacing:'.03em'});const len=B(b1-b0);
 return t=>{const p=E.expo(clamp((t-.03)/.22));d.style.opacity=clamp((t-.02)/.05);d.style.transform=`translateX(${(1-p)*-260}px)`;const q=E.out5(clamp((t-.16)/.3));e.style.opacity=q;e.style.transform=`translateX(${(1-q)*-80}px)`;rise(v,t-.08,{st:.05,d:.34,dy:-90});};});}
dayHead(28,32,'1','3.20 SAT','武雄温泉',232);
dayHead(68,70,'2','3.21 SUN','博多・天神',206);
dayHead(96,98,'3','3.22 MON<span class="m" style="font-size:.72em;margin-left:.45em;letter-spacing:.06em">振替休日</span>','長浜・博多',206);

/* event lock-up */
function ev(b0,b1,o){scene(b0,b1,el=>{
 UI.el(el,'a','',{left:0,top:0,width:'1080px',height:'380px',background:'linear-gradient(180deg,rgba(6,7,10,.66),rgba(6,7,10,.44) 42%,rgba(6,7,10,0))'});const h=UI.el(el,'a hud');UI.el(h,'a d o nw','DAY<span class="dn">'+o.day+'</span>');UI.el(h,'a dt o sh nw',{1:'3.20 SAT',2:'3.21 SUN',3:'3.22 MON'}[o.day]);const pl=UI.el(h,'a pl m sh nw',o.pl);if(o.im)UI.el(h,'a im g sh nw','写真はイメージ');
 let clk,cols=[];const seal=UI.el(el,'a seal m',o.seal,{background:o.sc||css.emb,display:o.seal?'block':'none'});
 if(o.tm){clk=UI.el(el,'a clk o sh','',{left:o.seal?'262px':'66px'});const a=(o.pv||o.tm).padStart(5,'\u2007'),b=o.tm.padStart(5,'\u2007');for(let i=0;i<5;i++){if(b[i]===':'){UI.el(clk,'co',':');continue;}if(b[i]==='\u2007'&&a[i]==='\u2007')continue;const d=UI.el(clk,'dg','');const x=UI.el(d,'','');x.outerHTML='<i></i><i></i>';d.children[0].textContent=a[i];d.children[1].textContent=b[i];cols.push([d.children[0],d.children[1],a[i]!==b[i],i]);if(b[i]==='\u2007')d.dataset.z=1;}if(o.sx)UI.el(clk,'sx m',o.sx);}
 if(o.num)clk=UI.el(el,'a clk o sh nw',o.num,{left:o.seal?'262px':'66px'});
 const ti=UI.el(el,'a ti m sh nw',o.ti);ti.dataset.fit=936;ti.dataset.base=112;const s=fit(ti.textContent,940,112);ti.style.fontSize=s+'px';ti.style.top=(1500+(112-s)*.55)+'px';const tc=UI.chars(ti);
 const su=o.su?UI.el(el,'a su g sh nw',o.su):null,no=o.no?UI.el(el,'a no g sh nw',o.no):null;const d0=o.d0||0,sd=B(o.sealAt??1.15);
 return t=>{const q=t-d0;cols.forEach(([x,y,ch,i])=>{const p=ch?E.io(clamp((q-.01-(4-i)*.028)/.24)):1;x.style.transform=`translateY(${-p*100}%)`;y.style.transform=`translateY(${(1-p)*100}%)`;x.style.opacity=1-p*.6;const dg=y.parentNode;if(dg.dataset.z)dg.style.width=(.482*(1-p))+'em';else if(x.textContent==='\u2007')dg.style.width=(.482*p)+'em';});if(clk){const p=o.first?E.out5(clamp(q/.25)):1;clk.style.opacity=p;clk.style.transform=`translateX(${(1-p)*-50}px)`;}
  if(o.seal){const p=E.back(prog(t,sd,sd+.18));seal.style.opacity=prog(t,sd,sd+.05);seal.style.transform=`scale(${lerp(1.7,1,p)}) rotate(${lerp(-10,-3,p)}deg)`;}
  rise(tc,q-(o.td??.10),{st:.018,d:.26,dy:64});if(su){const p=E.out3(clamp((q-(o.sd??.30))/.28));su.style.opacity=p;su.style.transform=`translateX(${(1-p)*-36}px)`;}if(no){no.style.opacity=.86*clamp((q-.6)/.3);}
  const pp=E.out3(clamp(q/.25));pl.style.opacity=pp;pl.style.transform=`translateX(${(1-pp)*40}px)`;};});}
ev(32,36,{day:1,pl:'博多',tm:'11:00',pv:'08:10',first:1,seal:'集',ti:'博多駅に、集合。',su:'浅野とも、ここで合流',sealAt:1.62});
ev(36,39,{day:1,pl:'博多駅',im:1,tm:'11:15',pv:'11:00',seal:'海',sc:css.wat,ti:'まずは、海鮮。',su:'喜水丸（博多駅の地下）'});
ev(39,42,{day:1,pl:'博多 → 武雄温泉',tm:'12:50',pv:'11:15',sx:'ごろ',seal:'走',sc:'#3B4A6B',ti:'特急で、武雄へ。',su:'リレーかもめ・約1時間'});
ev(42,45,{day:1,pl:'武雄温泉',tm:'15:00',pv:'12:50',seal:'薪',ti:'復活した、薪サウナ。',su:'御船山楽園ホテル　らかんの湯',sealAt:1.75,td:.18,sd:.42});
ev(45,48,{day:1,pl:'武雄温泉',tm:'15:00',seal:'薪',sealAt:-1,ti:'3年連続、全国1位。',su:'サウナシュラン殿堂入り'});
ev(48,52,{day:1,pl:'武雄温泉',num:'16<span style="font-size:.62em;align-self:flex-start;line-height:1.35">℃</span>',first:1,seal:'水',sc:css.wat,ti:'深さ120cmの、水風呂。',su:'地下にも、もうひとつ',sealAt:2.6,td:.22,sd:.5});
ev(52,56,{day:1,pl:'武雄温泉',ti:'そして、ととのう。',su:'外気浴デッキで、ひと休み',td:.45,sd:.8});
ev(56,60,{day:1,pl:'武雄温泉',tm:'18:00',pv:'15:00',seal:'肉',sc:'#B8323A',ti:'佐賀牛A5の、すき焼き。',su:'1人100g。〆は、うどんすき',sealAt:1.75,td:.18,sd:.45});
ev(60,62,{day:1,pl:'武雄温泉',tm:'18:00',seal:'肉',sc:'#B8323A',sealAt:-1,ti:'名物、楽園鍋も。',su:'佐賀の地酒と、いっしょに',td:.03,sd:.16});
ev(62,68,{day:1,pl:'御船山楽園',tm:'19:45',pv:'18:00',seal:'桜',sc:css.sak,ti:'夜桜の、ライトアップ。',su:'約2,000本。宿泊者は入園無料',no:'※2027年の開催日は、まだ発表待ちです',sealAt:2.4,td:.2,sd:.5});
ev(70,74,{day:2,pl:'武雄温泉',tm:'6:00',pv:'19:45',seal:'朝',sc:css.wat,ti:'朝も、サウナから。',su:'男女が入れ替わり、前日と逆側へ',sealAt:1.38});
ev(74,77,{day:2,pl:'赤坂',im:1,tm:'12:40',pv:'06:00',seal:'鍋',ti:'昼は、もつ鍋。',su:'やま中 赤坂店'});
ev(77,80,{day:2,pl:'天神',tm:'16:30',pv:'12:40',seal:'空',sc:'#8C6A2F',ti:'最上階で、ひと整い。',su:'カンデオホテルズ スカイスパ'});
ev(80,85,{day:2,pl:'桜坂',im:1,tm:'18:30',pv:'16:30',seal:'宵',sc:'#5B4BA0',ti:'夕焼けから、夜景へ。',su:'丘の上の和食　IMURI',sealAt:2.5,td:.2,sd:.5});
ev(85,88,{day:2,pl:'桜坂',im:1,tm:'18:30',seal:'宵',sc:'#5B4BA0',sealAt:-1,ti:'魚も、肉も。',su:'コースを予約済み'});
ev(88,91,{day:2,pl:'六本松',im:1,tm:'20:30',pv:'18:30',seal:'串',ti:'二軒目は、焼き鳥。',su:'道楽　こちらも予約済み'});
ev(91,96,{day:2,pl:'福岡のどこか',im:1,tm:'22:00',pv:'20:30',seal:'唄',sc:'#C8407F',ti:'〆は、カラオケ。',su:'店は浅野におまかせ。参加は自由',sealAt:2.6,td:.2,sd:.45});
ev(98,101,{day:3,pl:'長浜',im:1,tm:'11:10',pv:'22:00',seal:'鮨',sc:css.wat,ti:'市場で、寿司。',su:'市場ずし 魚辰'});
ev(101,104,{day:3,pl:'博多駅',im:1,tm:'12:45',pv:'11:10',seal:'土',ti:'お土産を買って、解散。',su:'解散は14:45、博多駅で'});

/* ================= reminders ================= */
scene(104,108,el=>{const a=UI.chars(UI.el(el,'a m nw','その前に、',{left:'0',width:'1080px',textAlign:'center',top:'720px',fontSize:'150px',lineHeight:'180px'}));const b=UI.el(el,'a m nw','お願いが、<span style="color:'+css.emb+';font-size:1.5em">5</span>つ。',{left:'0',width:'1080px',textAlign:'center',top:'920px',fontSize:'132px',lineHeight:'220px'});return t=>{blurIn(a,t-.12,{st:.04,d:.3});const q=t-B(2),p=E.expo(clamp(q/.2));b.style.opacity=clamp(q/.05);b.style.transform=`scale(${lerp(1.35,1,p)})`;};});
function rem(b0,b1,o){scene(b0,b1,el=>{const c=o.fg;
 const lab=UI.el(el,'a g nw','お願い',{left:'72px',top:'150px',fontSize:'46px',lineHeight:'60px',color:c});const dots=[1,2,3,4,5].map(i=>UI.el(el,'a','',{left:(230+i*34)+'px',top:'171px',width:'20px',height:'20px',borderRadius:'50%',border:'3px solid '+c,background:i<=o.n?c:'transparent'}));
 const num=UI.el(el,'a o nw',String(o.n),{right:'62px',top:'96px',fontSize:'420px',lineHeight:'420px',fontWeight:700,color:o.nc,letterSpacing:'-.03em'});
 const sz=Math.min(o.sz||160,...o.h.map(x=>fit(x,936,170)));const hs=o.h.map((x,i)=>UI.chars(UI.el(el,'a m nw',x,{left:'66px',top:(i?300+sz*1.24:300)+'px',fontSize:sz+'px',lineHeight:sz*1.2+'px',color:c})));
 const ft=o.f.map((x,i)=>{const e=UI.el(el,'a g nw',x,{left:'72px',top:(1716-(o.f.length-1-i)*84-70)+'px',fontSize:Math.min(60,fit(x.replace(/<[^>]+>/g,''),936,60))+'px',lineHeight:'78px',color:c});e.dataset.fit=936;return e;});
 const up=o.art(el,c);el.style.transformOrigin='540px 900px';el.style.willChange='transform';return t=>{el.style.transform=`scale(${(1+.0045*t).toFixed(5)})`;const p=E.expo(clamp((t-.02)/.3));num.style.opacity=clamp(t/.06);num.style.transform=`translateY(${(1-p)*-160}px)`;rise(hs[0],t-.08,{st:.026,d:.3,dy:90});rise(hs[1],t-(o.h2??.30),{st:.026,d:.3,dy:90});ft.forEach((e,i)=>{const q=E.out3(clamp((t-B(o.ft[i]))/.28));e.style.opacity=q;e.style.transform=`translateX(${(1-q)*-50}px)`;});up(t);};});}
// 1 flight
rem(108,120,{n:1,fg:css.ink,nc:'rgba(14,15,18,.16)',h:['飛行機は、','各自で予約。'],f:['便も席も、バラバラでOK。','取ったら、便名と時刻を髙山へ。'],ft:[5.5,7.5],art:(el)=>{
 const w=UI.el(el,'a','',{left:'70px',top:'820px',width:'940px',height:'640px'});
 const card=UI.el(w,'a','',{left:0,top:0,width:'940px',height:'600px',background:css.pap,borderRadius:'34px',color:css.ink,boxShadow:'0 40px 70px rgba(60,16,0,.35)',overflow:'hidden'});
 UI.el(card,'a','',{left:0,top:0,width:'100%',height:'96px',background:css.ink});UI.el(card,'a o nw','BOARDING PASS',{left:'44px',top:0,fontSize:'46px',lineHeight:'96px',color:css.pap,letterSpacing:'.08em',fontWeight:500});UI.el(card,'a g nw','行きも、帰りも',{right:'44px',top:0,fontSize:'42px',lineHeight:'96px',color:css.pap});
 UI.el(card,'a o nw','TYO',{left:'42px',top:'116px',fontSize:'190px',lineHeight:'210px'});UI.el(card,'a o nw','FUK',{left:'462px',top:'116px',fontSize:'190px',lineHeight:'210px'});
 const pl=UI.el(card,'a','<svg width="104" height="104" viewBox="0 0 24 24"><path fill="#E2622B" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)"/></svg>',{left:'344px',top:'172px'});
 [['予約する人','自分'],['便','好きな便'],['座席','どこでも']].forEach(([a,b],i)=>{const x=[46,262,512][i];UI.el(card,'a g nw',a,{left:x+'px',top:'350px',fontSize:'34px',lineHeight:'44px',opacity:.62});UI.el(card,'a g nw',b,{left:x+'px',top:'394px',fontSize:'54px',lineHeight:'68px',fontWeight:900});});
 UI.el(card,'a','',{left:'770px',top:'96px',height:'504px',width:0,borderLeft:'5px dashed rgba(14,15,18,.32)'});let bars='';for(let i=0;i<38;i++)bars+=`<rect x="0" y="${i*11.6}" width="104" height="${2+rnd(i*3.3)*7}" fill="#0E0F12"/>`;UI.el(card,'a',`<svg width="104" height="440" viewBox="0 0 104 440">${bars}</svg>`,{left:'804px',top:'128px'});
 const st=UI.el(w,'a m nw','お早めに',{left:'384px',top:'492px',width:'460px',height:'160px',border:'13px solid #C8202A',borderRadius:'24px',color:'#C8202A',fontSize:'100px',lineHeight:'128px',textAlign:'center',background:'rgba(240,236,229,.96)'});
 return t=>{const p=E.out5(clamp((t-.30)/.5));w.style.transform=`translateY(${(1-p)*1260}px) rotate(${lerp(9,-3,p)+.35*Math.sin(t*1.3)}deg)`;pl.style.transform=`translateX(${lerp(-34,8,E.io(clamp((t-.5)/1.2)))}px)`;const q=t-B(4),s=E.expo(clamp(q/.14));st.style.opacity=clamp(q/.03);st.style.transform=`scale(${lerp(2.4,1,s)}) rotate(-6deg)`;};}});
// 2 meet
rem(120,126,{n:2,fg:css.pap,nc:'rgba(226,98,43,.55)',h:['集合は、','1回だけ。'],f:['空港での集合は、ありません。'],ft:[2.8],art:(el)=>{
 const rows=[['3.20 SAT',124,752],['11:00',232,942],['博多駅',250,1254]];const out=[];rows.forEach(([s,sz,y],r)=>{const n=[...s].length,cw=(936-(n-1)*12)/n,x0=72;[...s].forEach((c,i)=>{if(c===' ')return;const e=UI.el(el,'a '+(r==2?'m':'o'),'',{left:(x0+i*(cw+12))+'px',top:y+'px',width:cw+'px',height:sz*1.24+'px',background:'#1C1E24',borderRadius:'14px',fontSize:sz+'px',lineHeight:sz*1.24+'px',textAlign:'center',color:r==1?css.emb:'#fff',overflow:'hidden',boxShadow:'inset 0 0 0 2px rgba(255,255,255,.07)'});const g=UI.el(e,'','');const ln=UI.el(e,'a','',{left:0,right:0,top:'50%',height:'4px',background:'rgba(0,0,0,.6)'});out.push([g,c,r,i,e]);});});
 const pool={0:'0123456789ASTMON.',1:'0123456789:',2:'東京成田羽田福岡天神中洲博多駅'};return t=>{out.forEach(([g,c,r,i,e])=>{const st=.12+r*.12+i*.035,en=st+.24+r*.05;if(t<st){g.textContent='';}else if(t<en){const k=Math.floor((t-st)*24);const p=[...pool[r]];g.textContent=p[Math.floor(rnd(k*3.1+i*7+r*13)*p.length)];}else g.textContent=c;const f=t>=st&&t<en?((t-st)*24)%1:1;g.style.transform=`scaleY(${lerp(.25,1,Math.min(1,f*1.6))})`;e.style.opacity=clamp((t-.05-r*.05)/.12);});};}});
// 3 luggage
rem(126,132,{n:3,fg:css.ink,nc:'rgba(14,15,18,.15)',h:['荷物は、','機内持ち込みで。'],f:['預けると、11時に間に合わないかも。'],ft:[2.0],h2:.2,art:(el)=>{
 const w=UI.el(el,'a',`<svg width="700" height="860" viewBox="0 0 700 860"><g stroke="#0E0F12" stroke-width="14" fill="none" stroke-linejoin="round"><path d="M260 190V54a18 18 0 0 1 18-18h144a18 18 0 0 1 18 18v136" stroke-width="18"/><rect x="96" y="190" width="508" height="588" rx="58" fill="#ECE8E1"/><path d="M196 196v576M300 196v576M400 196v576M504 196v576" stroke-width="9" opacity=".34"/><circle cx="188" cy="806" r="32" fill="#0E0F12"/><circle cx="512" cy="806" r="32" fill="#0E0F12"/></g><rect x="168" y="372" width="364" height="190" rx="24" fill="#E2622B"/></svg>`,{left:'190px',top:'740px',width:'700px',height:'860px',transformOrigin:'50% 97%'});
 UI.el(w,'a m nw','手荷物',{left:'168px',top:'372px',width:'364px',textAlign:'center',fontSize:'104px',lineHeight:'186px',color:'#fff'});
 const ok=UI.el(el,'a g nw','○ 機内へ',{left:'72px',top:'760px',fontSize:'72px',lineHeight:'96px',color:css.ink,fontWeight:900});const ng=UI.el(el,'a g nw','× 預ける',{right:'72px',top:'760px',fontSize:'72px',lineHeight:'96px',color:css.ink,fontWeight:900});
 return t=>{const q=t-.20,d=.34;let y=0,sx=1,sy=1;if(q<d){y=-1720*(1-E.in2(clamp(q/d)));}else{const r=q-d;const k=Math.exp(-r*7)*Math.cos(r*24);sy=1-.13*k;sx=1+.08*k;}w.style.transform=`translateY(${y}px) scale(${sx},${sy}) scale(.86)`;[ok,ng].forEach((e,i)=>{const p=E.out3(prog(t,.66+i*.14,.92+i*.14));e.style.opacity=p;e.style.transform=`translateY(${(1-p)*30}px)`;});};}});
// 4 organiser
rem(132,140,{n:4,fg:css.pap,nc:'rgba(236,232,225,.20)',h:['宿と特急は、','幹事におまかせ。'],f:['立て替えて、旅のあとに精算します。'],ft:[4.4],h2:.2,art:(el)=>{
 const D=[['3.20','宿','御船山楽園ホテル','予約済み',css.emb],['3.21','宿','カンデオホテルズ','予約済み',css.emb],['往復','特急','博多 ⇄ 武雄温泉','2月に、まとめて取ります','#2E6F5E']];
 const T=D.map(([d,k,n,s,c],i)=>{const e=UI.el(el,'a','',{left:'72px',top:(770+i*268)+'px',width:'936px',height:'240px',background:css.pap,borderRadius:'24px',color:css.ink,boxShadow:'0 18px 44px rgba(0,0,0,.5)',overflow:'hidden'});const L=UI.el(e,'a','',{left:0,top:0,width:'196px',height:'240px',background:c,color:'#fff',textAlign:'center'});UI.el(L,'a m nw',k,{left:0,width:'196px',top:'26px',fontSize:(k.length>1?80:112)+'px',lineHeight:'116px'});UI.el(L,'a '+(i<2?'o':'g')+' nw',d,{left:0,width:'196px',top:'158px',fontSize:'46px',lineHeight:'52px'});UI.el(e,'a m nw',n,{left:'236px',top:'36px',fontSize:'80px',lineHeight:'100px'});UI.el(e,'a g nw',(i<2?'<span style="color:'+css.emb+'">✓</span> ':'')+s,{left:'238px',top:'146px',fontSize:'48px',lineHeight:'62px'});return e;});
 return t=>{T.forEach((e,i)=>{const q=t-B(.75+i*1.0),p=E.out5(clamp(q/.42));e.style.opacity=clamp(q/.06);e.style.transform=`translateX(${(1-p)*(i%2?-1000:1000)}px) rotate(${(i%2?1.1:-1.3)*p+(1-p)*(i%2?-8:8)}deg)`;});};}});
// 5 packing
rem(140,148,{n:5,fg:css.ink,nc:'rgba(226,98,43,.30)',h:['持ち物は、','この4つ。'],f:[],ft:[],h2:.2,art:(el)=>{
 const I=[['サウナハット','貸出・販売はありません'],['着替えのTシャツ','サウナのあとに'],['羽織るもの','朝晩は冷えます'],['現金','夜の店用に、少し多めに']];const R=I.map(([a,b],i)=>{const e=UI.el(el,'a','',{left:'72px',top:(792+i*226)+'px',width:'936px',height:'206px',borderTop:'5px solid '+css.ink,color:css.ink});const bx=UI.el(e,'a','<svg width="112" height="112" viewBox="0 0 112 112"><rect x="6" y="6" width="100" height="100" rx="18" fill="none" stroke="#0E0F12" stroke-width="9"/><path d="M26 58l24 24 46-62" fill="none" stroke="#E2622B" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>',{left:'4px',top:'42px'});UI.el(e,'a m nw',a,{left:'158px',top:'26px',fontSize:'92px',lineHeight:'108px'});UI.el(e,'a g nw',b,{left:'160px',top:'136px',fontSize:'42px',lineHeight:'56px',opacity:.72});return [e,bx.querySelector('path')];});
 return t=>{R.forEach(([e,p],i)=>{const q=E.out5(clamp((t-B(1+i*1.25))/.3));e.style.opacity=clamp((t-B(1+i*1.25))/.08);e.style.transform=`translateX(${(1-q)*160}px)`;p.setAttribute('stroke-dashoffset',String(1-E.out3(clamp((t-B(1.5+i*1.25))/.2))));});};}});

/* ================= finale ================= */
scene(148,150,el=>{const a=UI.chars(UI.el(el,'a m nw','今度は、',{left:0,width:'1080px',textAlign:'center',top:'660px',fontSize:'170px',lineHeight:'210px'}));const b=UI.el(el,'a m nw','<span style="color:'+css.emb+';font-size:1.7em">5</span>人で。',{left:0,width:'1080px',textAlign:'center',top:'880px',fontSize:'210px',lineHeight:'380px'});return t=>{blurIn(a,t-.03,{st:.035,d:.25});const q=t-B(1),p=E.expo(clamp(q/.16));b.style.opacity=clamp(q/.03);b.style.transform=`scale(${lerp(1.5,1,p)})`;};});
[['髙山','幹事　東京から'],['浅野','福岡で待つ'],['多田','東京から'],['森本','東京から'],['安','東京から']].forEach(([n,s],i)=>scene(150+i,151+i,el=>{const one=[...n].length<2,sz=one?760:590;const e=UI.el(el,'a m v nw sh',n,{left:0,width:'1080px',top:one?'520px':'330px',fontSize:sz+'px',lineHeight:'1080px',color:'#fff',letterSpacing:'.0em'});const l=UI.el(el,'a g nw sh',s,{left:0,width:'1080px',top:'1610px',textAlign:'center',fontSize:'60px',lineHeight:'80px',letterSpacing:'.1em'});const k=UI.el(el,'a o nw sh',`${i+1}<span style="opacity:.82">/5</span>`,{left:0,width:'1080px',top:'150px',textAlign:'center',fontSize:'88px',lineHeight:'104px'});return t=>{const p=E.expo(clamp(t/.13));e.style.transform=`scale(${lerp(1.45,1,p)+.05*t})`;e.style.opacity=clamp(t/.02);l.style.opacity=clamp((t-.06)/.1);k.style.opacity=1;};}));
scene(156,164,el=>{const d=UI.el(el,'a o nw sh','3.20 <span style="font-size:.58em;font-weight:500">SAT</span>',{left:'70px',top:'250px',fontSize:'210px',lineHeight:'230px',letterSpacing:'-.01em'});const c=UI.el(el,'a o nw sh','11:00',{left:'58px',top:'470px',fontSize:'430px',lineHeight:'450px',fontWeight:700,letterSpacing:'-.02em',color:'#fff'});const a=UI.el(el,'a m nw sh','博多駅で、',{left:'62px',top:'1330px',fontSize:'172px',lineHeight:'200px'}),b=UI.el(el,'a m nw sh','会おう。',{left:'62px',top:'1534px',fontSize:'172px',lineHeight:'200px'});const A=UI.chars(a),Z=UI.chars(b);return t=>{let p=E.expo(clamp(t/.18));d.style.transform=`translateX(${(1-p)*-200}px)`;d.style.opacity=clamp(t/.03);p=E.expo(clamp((t-B(1))/.18));c.style.opacity=clamp((t-B(1))/.03);c.style.transform=`scale(${lerp(1.4,1,p)})`;c.style.transformOrigin='0 50%';rise(A,t-B(2),{st:.03,dy:110});rise(Z,t-B(3.5),{st:.045,dy:110});};});
scene(164,174,el=>{const w=UI.el(el,'a','',{left:0,top:'-110px',width:'1080px',height:'1920px',transformOrigin:'50% 38%'});const L=lock4(w,330);const P=[[380,560],[700,560],[380,890],[700,890]];L.forEach((e,i)=>{e.style.left=(P[i][0]-165)+'px';e.style.top=(P[i][1]-165)+'px';});
 const a=UI.el(el,'a o nw sh','2027.3.20 SAT – 22 MON',{left:0,width:'1080px',top:'992px',textAlign:'center',fontSize:'74px',lineHeight:'90px',letterSpacing:'.02em'});const b=UI.el(el,'a m nw sh','くわしくは、しおりで。',{left:0,width:'1080px',top:'1120px',textAlign:'center',fontSize:'84px',lineHeight:'110px'});const s=UI.el(el,'a g nw','時刻と店は予定です。変わったら、しおりを直して知らせます。',{left:0,width:'1080px',top:'1240px',textAlign:'center',fontSize:'34px',lineHeight:'50px',opacity:.85});
 const c=UI.el(el,'a g',window.CREDITS,{left:'72px',width:'936px',top:'1376px',fontSize:'23px',lineHeight:'34px',color:'rgba(236,232,225,.78)',fontWeight:700});
 return t=>{const p=E.out5(clamp(t/.4));w.style.transform=`scale(${lerp(1.16,1,p)})`;w.style.opacity=clamp(t/.04);[a,b,s,c].forEach((e,i)=>{const q=E.out3(clamp((t-.18-i*.16)/.4));e.style.opacity=q*(i===2?.85:1);e.style.transform=`translateY(${(1-q)*24}px)`;});};});

/* ================= particles track ================= */
function particles(T){const b=T/BEAT;FX.clear();
 const env=(a,z,i=.4,o=.4)=>clamp((b-a)/i)*clamp((z-b)/o);
 if(b>=4&&b<8)FX.embers(T,40,.75*(1-clamp((b-4.6)/2.0)),3,{y0:.86,sp:.3,v:.7});
 if(b>=14&&b<16){FX.embers(T,150,E.out2(clamp((b-14)/.8)),5,{y0:.95,sp:.55,v:1.1});FX.burst(T-B(14),130,{cx:.5,cy:.62});}
 if(b>=20&&b<21){FX.burst(T-B(20),190,{cx:.5,cy:.42,seed:9});FX.embers(T,90,.9,5);}
 if(b>=23&&b<28)FX.petals(T,46,env(23,28.1,1.2,.2)*.95);
 if(b>=28&&b<32)FX.petals(T,34,env(28,32,.3,.05)*.9,{wind:150});
 if(b>=39&&b<42)FX.lines(T,.8*env(39,42,.2,.1));
 if(b>=42&&b<45)FX.embers(T,b<43.8?40:110,b<43.8?.5:.95,11,{y0:1.0,sp:.5});
 if(b>=45&&b<48)FX.embers(T,26,.5,17,{y0:1.0,sp:.5,v:.6});
 if(b>=48&&b<52)FX.bokeh(T,26,.55*env(48,52,.3,.3),['#bfeef6','#ffffff','#7fd3e2']);
 if(b>=52&&b<56)FX.petals(T,30,env(52,56.1,1,.1),{wind:260,fall:95});
 if(b>=62&&b<68){FX.petals(T,64,env(62,68.1,1.2,.1),{wind:110});}
 if(b>=80&&b<85)FX.bokeh(T,20,.55*clamp((b-82)/2),['#ffcf8a','#ff9d5c','#8fb4ff']);
 if(b>=88&&b<91)FX.embers(T,110,.95,23,{y0:.86,sp:.5,v:.9});
 if(b>=91&&b<96)FX.bokeh(T,22,.55*env(91,96,.5,.2),['#ff5fa2','#4fd0ff','#ffd35f','#7dff9a']);
 if(b>=148&&b<150)FX.embers(T,36,.6*env(148,150,.6,.1),31,{y0:1.0});
 if(b>=156&&b<164){FX.petals(T,70,env(156,164.1,.4,.1),{wind:120});FX.burst(T-B(156),160,{cx:.5,cy:.45,seed:77,a:.9});}
 if(b>=164)FX.petals(T,30,.55,{wind:60,fall:80});
}

/* ================= seek ================= */
function camOf(s,T){const u=(s.ease||E.lin)(clamp((T-s.t0)/(s.t1-s.t0),-.2,1.2));const a=s.cam[0],b=s.cam[1],t=T-s.t0;const kick=1+.10*(s.hit||0)*dec(t,10);return [lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)*kick];}
const loud=b=>(b>=20&&b<48)||(b>=56&&b<80)||(b>=88&&b<104)||(b>=156&&b<164);
function shotState(s,T){const t=T-s.t0,p=s.p?s.p(t):{};const cam=camOf(s,T);if(loud(T/BEAT)&&s.tex)cam[2]*=1+.010*dec(((T/BEAT)%1)*BEAT,8);if(s.tex&&G.tex[s.tex]){const a=G.tex[s.tex].asp,hx=(W/H/a)/cam[2]/2,hy=.5/cam[2];cam[0]=clamp(cam[0],hx+.004,1-hx-.004);cam[1]=clamp(cam[1],hy+.004,1-hy-.004);}const o={tex:s.tex,color:s.color,cam,...p};if(p.sky){o.sky=p.sky;}return o;}
function frame(T){const b=T/BEAT;let i=shots.findIndex(s=>b<s.e);if(i<0)i=shots.length-1;let A=shots[i],Bs=null,c={};const nx=shots[i+1];
 const tw=s=>({a:s.t0-s.tr.d0,z:s.t0+s.tr.d1});
 if(nx&&nx.tr&&T>=tw(nx).a){Bs=nx;}
 else if(A.tr&&i>0&&T<tw(A).z){Bs=A;A=shots[i-1];}
 G.photo(G.fa,shotState(A,T),T);let top=A;wipe=null;
 if(Bs){G.photo(G.fb,shotState(Bs,T),T);const w=tw(Bs),u=clamp((T-w.a)/(w.z-w.a)),e=(Bs.tr.ez||E.io)(u);c.mode=Bs.tr.m;c.pr=e;if(SHEET.has(Bs.b))wipe={t0:Bs.t0,m:Bs.tr.m,e};if(Bs.tr.edge)c.edge=Bs.tr.edge;if(Bs.tr.blur){const k=Math.sin(Math.PI*u);c.db=[Bs.tr.blur[0]*k,Bs.tr.blur[1]*k];}if(T>=Bs.t0-.001)top=Bs;}
 const s=T>=((Bs||A).t0)-.0005?(Bs||A):A,t=T-s.t0;const h=s.hit||0;if(h&&t>=0){c.ca=.016*h*dec(t,9);c.zb=.13*h*dec(t,13);c.shk=[.007*h*dec(t,9)*Math.sin(t*71),.006*h*dec(t,9)*Math.cos(t*59)];c.flash=[1,.97,.93,(s.big?.92*Math.min(1,s.big):.34*h)*dec(t,s.big?7.5:17)];}
 if(s.leak)c.leak=[s.leak[0],s.leak[1],s.leak[2],s.leak[3]*E.io(clamp(t/.7))];if(s.k&&t>=-.0005){const k=s.k(t);if(k.zb){k.zb+=(c.zb||0);}Object.assign(c,k);}
 if(b>=164)c.grain=.012;if(b>=104&&b<156&&!s.tex)c.grain=.010;
 G.comp(c,T);}
window.film={DUR,shots,async init(){FX.init(document.getElementById('fx'));await Promise.all([['900 100px "Zen Old Mincho"',document.body.textContent+'薪水肉海風鍋串唄宵桜集走朝空鮨土三十路会髙山浅野多田森本安'],['700 100px "Zen Kaku Gothic New"',document.body.textContent],['900 100px "Zen Kaku Gothic New"',document.body.textContent],['500 100px Oswald','0123456789:./–DAYSTMONUFKBRIGP '],['600 100px Oswald','0123456789:./–DAYSTMONUFKBRIGP '],['700 100px Oswald','0123456789:./–DAYSTMONUFKBRIGP ']].map(([f,x])=>document.fonts.load(f,x)));await document.fonts.ready;const vis=[...scenes].map(s=>[s.box,s.box.style.display]);vis.forEach(([e])=>e.style.display='block');document.querySelectorAll('[data-fit]').forEach(e=>{const r=document.createRange();r.selectNodeContents(e);const w=r.getBoundingClientRect().width,m=+e.dataset.fit;const s0=parseFloat(e.style.fontSize);if(w>m){const s=Math.floor(s0*m/w*10)/10;e.style.fontSize=s+'px';if(e.dataset.base)e.style.top=(1500+(+e.dataset.base-s)*.55)+'px';}});vis.forEach(([e,d])=>e.style.display=d);G=new GLX(document.getElementById('gl'));},
 async prep(a,z){for(const s of shots)if(s.tex&&s.t1>=a-1&&s.t0<=z+1)await G.load(s.tex);},
 seek(T){T=clamp(T,0,DUR-1e-4);frame(T);particles(T);if(half){half.remove();half=null;}for(const s of scenes){const on=T>=s.t0-1e-6&&T<s.t1-1e-6,part=wipe&&(same(s.t0,wipe.t0)||same(s.t1,wipe.t0)),show=on||(part&&T>=s.t0);s.box.style.display=show?'block':'none';if(show){s.up(T-s.t0);place(s,part?wipe:null);}}G.g.finish();return T;}};
})();
