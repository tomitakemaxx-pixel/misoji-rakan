// node still.js outdir beat[,beat...]   -> stills for checking
const {chromium}=require('playwright');const serve=require('./mvserve.js');const fs=require('fs');
(async()=>{const out=process.argv[2];fs.mkdirSync(out,{recursive:true});const bs=process.argv[3].split(',').map(Number);const [srv,port]=await serve(require('path').join(__dirname,'..','app'));
const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>console.log('LOG',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://127.0.0.1:${port}/index.html`);await p.evaluate(()=>film.init());const B=60/126;const cdp=await p.context().newCDPSession(p);
for(const b of bs){const t0=Date.now();await p.evaluate(async t=>{await film.prep(t-.3,t+.3);film.seek(t);},b*B);const t1=Date.now();const r=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:90,optimizeForSpeed:true});fs.writeFileSync(`${out}/b${String(b.toFixed(2)).padStart(6,'0')}.jpg`,Buffer.from(r.data,'base64'));console.log(b,'seek',t1-t0,'shot',Date.now()-t1);}
await br.close();srv.close();})();
