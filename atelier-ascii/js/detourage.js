// Détourage : sépare le sujet d'une image de son fond, dans le navigateur.
// Moteur ONNX Runtime Web (MIT) et modèle ormbg (Apache 2.0), téléchargés au premier usage.
// L'image ne quitte pas l'ordinateur : seuls le moteur et le modèle viennent du réseau.
// Le calcul tourne dans un worker pour ne jamais figer la page.
{
const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
// empreintes : le navigateur refuse un fichier du moteur qui aurait changé
const ORT_FILES={js:['ort.webgpu.min.js','A/RCO9Ev2/XrT/z2waPEccdg4QwqFTPxymT1p2GcdzE='],mjs:['ort-wasm-simd-threaded.asyncify.mjs','Wc94FTDhoW3yopHXh5jj7BFSRn7a7EAtb5WZ2FBHwwI='],wasm:['ort-wasm-simd-threaded.asyncify.wasm','yjGelTnNDx4pHPVgdHYBIerzllD12/hLblLAf0spROw=']};
const MODEL='https://huggingface.co/onnx-community/ormbg-ONNX/resolve/034e2d884afbab897e10e78fc5bb566b29533fd6/onnx/';
const N=1024,MAX=3840; // taille d'entrée du modèle, plus grand côté de l'image rendue

// code du worker (fonction convertie en texte : marche aussi en ouvrant index.html depuis le disque)
function workerMain(){
 const N=1024;let S=null;
 async function getModel(url){let cache=null;
  try{cache=await caches.open('ascii-detourage');const hit=await cache.match(url);if(hit)return await hit.arrayBuffer()}catch(e){}
  const r=await fetch(url);if(!r.ok)throw new Error('téléchargement du modèle refusé ('+r.status+')');
  const total=+r.headers.get('content-length')||0,parts=[];let got=0,last=-1;const rd=r.body.getReader();
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;const p=total?Math.min(99,Math.floor(got/total*100)):0;if(p!==last){last=p;postMessage({step:'model',p})}}
  const b=new Blob(parts);try{cache&&await cache.put(url,new Response(b))}catch(e){}
  return await b.arrayBuffer()}
 async function init(m){
  ort.env.logLevel='error';ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=m.wasm;
  ort.env.wasm.wasmPaths={mjs:URL.createObjectURL(new Blob([m.mjs],{type:'text/javascript'}))};
  let gpu=false;try{const a=navigator.gpu&&!m.cpu&&await navigator.gpu.requestAdapter();gpu=!!a&&a.features.has('shader-f16')}catch(e){}
  const b=await getModel(m.model+(gpu?'model_fp16.onnx':'model_quantized.onnx'));postMessage({step:'run',gpu});
  S=await ort.InferenceSession.create(b,{executionProviders:[gpu?'webgpu':'wasm']});return gpu}
 let gpu=false;
 onmessage=async({data:m})=>{try{
  if(m.model){gpu=await init(m);postMessage({ready:true});return}
  postMessage({step:'run',gpu});
  const p=N*N,d=m.px,f=new Float32Array(3*p);for(let i=0;i<p;i++){f[i]=d[i*4]/255;f[p+i]=d[i*4+1]/255;f[2*p+i]=d[i*4+2]/255}
  const o=await S.run({[S.inputNames[0]]:new ort.Tensor('float32',f,[1,3,N,N])}),a=await o[S.outputNames[0]].getData(),al=new Uint8ClampedArray(p);
  for(let i=0;i<p;i++)al[i]=a[i]*255;
  postMessage({al},[al.buffer])}catch(e){postMessage({err:e&&e.message||String(e),gpu})}}}

let W=null,ready=null,cpu=false,kill=null,turn=0;
const cancelled=()=>Object.assign(new Error('annulé'),{cancel:true});
const stop=()=>{if(W)W.terminate();W=null;ready=null};
const ask=(m,tr,on)=>new Promise((ok,ko)=>{kill=ko;
 W.onmessage=({data:r})=>{if(r.step)on(r);else if(r.err)ko(Object.assign(new Error(r.err),{gpu:r.gpu}));else ok(r)};
 W.onerror=e=>ko(new Error(e.message||'calcul interrompu'));W.postMessage(m,tr||[])});
async function start(on,id){on({step:'engine'});
 const get=async k=>{const[f,h]=ORT_FILES[k];const r=await fetch(ORT+f,{integrity:'sha256-'+h});return k==='wasm'?r.arrayBuffer():r.text()};
 const[js,mjs,wasm]=await Promise.all(['js','mjs','wasm'].map(get)).catch(()=>{throw new Error('moteur non téléchargé, vérifie la connexion')});
 if(id!==turn)throw cancelled();
 const u=URL.createObjectURL(new Blob([js,'\n;(',workerMain.toString(),')()'],{type:'text/javascript'}));W=new Worker(u);URL.revokeObjectURL(u);
 await ask({mjs,wasm,model:MODEL,cpu},[wasm],on)}

// im : image décodée. Renvoie un canvas avec le sujet seul, fond transparent.
async function run(im,on){const id=++turn;
 const iw=im.width,ih=im.height,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,N,N);
 let r;
 for(;;){try{if(!W||!ready){stop();await start(on,id);ready=true}r=await ask({px:x.getImageData(0,0,N,N).data},null,on);break}
  catch(e){if(id!==turn)throw cancelled();stop();if(e.gpu&&!cpu){cpu=true;continue}throw e}} // carte graphique en échec : on recommence sans elle
 const g=x.createImageData(N,N);let sum=0;for(let i=0;i<r.al.length;i++){g.data[i*4+3]=r.al[i];sum+=r.al[i]}
 if(sum/r.al.length<255*.002)throw new Error('aucun sujet trouvé dans cette image');
 x.clearRect(0,0,N,N);x.putImageData(g,0,0);
 const k=Math.min(1,MAX/Math.max(iw,ih)),o=document.createElement('canvas');o.width=Math.max(1,Math.round(iw*k));o.height=Math.max(1,Math.round(ih*k));const y=o.getContext('2d');y.imageSmoothingQuality='high';
 y.drawImage(c,0,0,o.width,o.height);y.globalCompositeOperation='source-in';y.drawImage(im,0,0,o.width,o.height);return o}
window.Detourage={run,cancel(){turn++;stop();const k=kill;kill=null;k&&k(cancelled())}};
}
