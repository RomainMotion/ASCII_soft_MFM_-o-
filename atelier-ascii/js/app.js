{
const $=id=>document.getElementById(id);
const DEF={shape:'losange',mode:'trou',size:.9,round:.35,thick:.2,posX:0,posY:0,soft:.12,asym:.85,angle:45,rot:0,fs:17,lh:1.06,ramp:' .:-=+*#%@',lhO:'haut',ls:0,lsO:'gauche',ink:'#974dff',bg:'#fff7ee',inkA:1,bgA:1,bgMode:'color',bgKey:'auto',photoK:0,bgS:1,grain:.04,key:'auto',srcFps:30,fgA:1,fgS:1,fgX:0,fgY:0,fgC:0,anims:{sweep:true},dur:4,fmt:'16:9',keys:{},layers:{}};
const PRESETS=[
 {name:'Vide',s:{mode:'trou'}},
 {name:'Anneau',s:{mode:'anneau',thick:.26,soft:.14}},
 {name:'Plein',s:{mode:'plein',soft:.2}},
 {name:'Orange',s:{mode:'trou',ink:'#ffa300',bg:'#ffffff',size:.95}},
 {name:'Astérisque',s:{shape:'etoile',mode:'plein',soft:.06,asym:.6,anims:{rot:true}}},
 {name:'Fleur',s:{shape:'fleur',mode:'anneau',thick:.12,soft:.08,anims:{breath:true,sweep:true}}},
 {name:'Cercle points',s:{shape:'cercle',mode:'trou',ramp:' ·•●',fs:20,anims:{reveal:true}}},
 {name:'Morph',s:{shape:'losange',mode:'anneau',anims:{morph:true,sweep:true}}},
];
const noSrc=()=>({sign:null,bg:null,fg:null});
const mkS=o=>Object.assign(structuredClone(DEF),structuredClone(o||{}));
let FILES=loadFiles(),cur={k:'file',i:0};
let S=FILES[0].s,SRC=FILES[0].src;
function loadFiles(){try{const o=JSON.parse(localStorage.getItem('ascii-files')||'null');if(o&&o.length)return o.map(f=>({name:f.name,s:mkS(f.s),src:noSrc()}));
  const old=JSON.parse(localStorage.getItem('ascii-atelier')||'null');if(old)return[{name:'En cours',s:mkS(old),src:noSrc()}]}catch(e){}
 return[{name:'En cours',s:mkS(),src:noSrc()}]}
let thT=0;
let HIST=[],HI=-1,histT=0,restoring=false;
function doSnap(){histT=0;const j=JSON.stringify(S);if(HIST[HI]===j)return;HIST=HIST.slice(0,HI+1);HIST.push(j);if(HIST.length>200)HIST.shift();HI=HIST.length-1;typeof toolsUI==='function'&&toolsUI()}
function snap(){if(restoring)return;clearTimeout(histT);histT=setTimeout(doSnap,250)}
function flushSnap(){if(histT){clearTimeout(histT);doSnap()}}
function resetHist(){clearTimeout(histT);histT=0;HIST=[JSON.stringify(S)];HI=0}
function restoreHist(j){restoring=true;const o=JSON.parse(j);S=o;if(cur.k==='file')FILES[cur.i].s=o;SEL=[];buildRows();easeUI();changed();restoring=false;toolsUI()}
function undo(){flushSnap();if(HI>0){HI--;restoreHist(HIST[HI]);tlMsg('Annulé')}}
function redo(){flushSnap();if(HI<HIST.length-1){HI++;restoreHist(HIST[HI]);tlMsg('Rétabli')}}
function save(){snap();if(cur.k!=='file')return;try{localStorage.setItem('ascii-files',JSON.stringify(FILES.map(f=>({name:f.name,s:f.s}))))}catch(e){}
 clearTimeout(thT);thT=setTimeout(()=>fileThumb(cur.i),350)}

// ---------- maths ----------
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
function rot(x,y,a){const c=Math.cos(a),s=Math.sin(a);return[x*c-y*s,x*s+y*c]}
function box(x,y,bx,by,r){const qx=Math.abs(x)-bx+r,qy=Math.abs(y)-by+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r}
// formes dessinées : tracé d'origine + cadre [x, y, largeur, hauteur]
const FORMS={
 triangle:{box:[1016.69,378.34,323.53,323.32],d:'M1107.87,421.96l-82.75,165.5c-26.23,52.47,11.92,114.2,70.58,114.2h165.5c58.66,0,96.82-61.73,70.58-114.2l-82.75-165.5C1219.95,363.8,1136.95,363.8,1107.87,421.96Z'},
 gribouillis:{box:[141.4,351.11,360.3,364.8],d:'M495.78,547.36c-9.3-12.62-32.4-22-50.64-16.36q-19.48,6.03-38.97,12.05,31.83-24.45,63.64-48.92c27.37-21.06,6.52-59.29-27.89-61.18,15.07-24.57-13.62-59.47-51.11-49.51q-13.1,3.47-26.31,6.69c2.06-10.5-1.99-21.84-11.59-29.47-17.16-13.61-42.36-11.83-59.71,0-31.99,21.81-63.48,44.06-94.95,66.34-14.24,10.09-16.11,29.13-6.79,41.77,5.99,8.14,14.99,12.97,25.21,15.14-22.79,14.05-44.25,29.39-62.63,47.39-13.89,13.59-18.14,31.53-3.46,46.16,14.2,14.15,36.93,17.17,57.14,9.05q13.54-5.45,27.15-10.81-25.37,19.53-50.74,39.05c-14.22,10.94-16.91,29.64-7.01,43.08,9.29,12.61,32.36,21.97,50.59,16.34q27.78-8.58,55.57-17.16c-21.88,22.51-6,59.38,33.7,58.89,31-.38,62.14-3.91,91.97-10.64,40.03-9.03,38.8-47.39,14.02-63.21q32.23-26.29,65.8-51.56C503.14,579.7,505.62,560.71,495.78,547.36Z'},
 etoile6:{box:[570.2,354.15,359.61,359.6],d:'M655.5,398.04l57.33,31.88c6.09,3.38,13.76,1.32,17.34-4.65l33.72-56.27c15.74-26.28,56.07-15.48,56.56,15.15l1.07,65.59c.11,6.97,5.73,12.59,12.69,12.7l65.59,1.06c30.63.5,41.44,40.82,15.16,56.56l-56.28,33.72c-5.97,3.58-8.03,11.25-4.64,17.34l31.87,57.34c14.89,26.77-14.63,56.29-41.4,41.4l-57.34-31.87c-6.09-3.39-13.76-1.33-17.34,4.64l-33.72,56.28c-15.74,26.27-56.06,15.47-56.56-15.16l-1.06-65.59c-.11-6.97-5.73-12.58-12.69-12.7l-65.6-1.06c-30.63-.49-41.43-40.82-15.15-56.56l56.27-33.72c5.97-3.58,8.03-11.25,4.65-17.34l-31.88-57.33C599.21,412.67,628.72,383.15,655.5,398.04Z'},
 fleur:{box:[1435.21,349.79,343.39,380.42],d:'M1655.26,386.28h0c7.45,26.1,34.26,41.58,60.59,34.98h0c49.08-12.3,83.55,47.41,48.36,83.76h0c-18.88,19.5-18.88,50.46,0,69.96h0c35.19,36.35.72,96.06-48.36,83.76h0c-26.33-6.6-53.14,8.88-60.59,34.98h0c-13.88,48.65-82.83,48.65-96.72,0h0c-7.45-26.1-34.26-41.58-60.58-34.98h0c-49.08,12.3-83.56-47.41-48.36-83.76h0c18.87-19.5,18.87-50.46,0-69.96h0c-35.2-36.35-.72-96.06,48.36-83.76h0c26.32,6.6,53.13-8.88,60.58-34.98h0C1572.43,337.63,1641.38,337.63,1655.26,386.28Z'},
};
// distance signée à une forme dessinée, calculée une fois par forme sur une grille puis interpolée
const FN=512,FK=440;
function edt(on){const n=FN,INF=1e12,f=new Float64Array(n*n),v=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n);
 for(let i=0;i<n*n;i++)f[i]=on[i]?0:INF;
 const pass=(o,st)=>{for(let q=0;q<n;q++)g[q]=f[o+q*st];let k=0;v[0]=0;z[0]=-INF;z[1]=INF;
  for(let q=1;q<n;q++){let s;do{const p=v[k];s=(g[q]+q*q-g[p]-p*p)/(2*(q-p))}while(s<=z[k]&&--k>=0);k++;v[k]=q;z[k]=s;z[k+1]=INF}
  k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const p=v[k];f[o+q*st]=(q-p)*(q-p)+g[p]}};
 for(let x=0;x<n;x++)pass(x,n);for(let y=0;y<n;y++)pass(y*n,1);return f}
function formField(F){const c=document.createElement('canvas');c.width=c.height=FN;const x=c.getContext('2d',{willReadFrequently:true}),[bx,by,bw,bh]=F.box,k=FK/Math.max(bw,bh);
 x.translate(FN/2,FN/2);x.scale(k,k);x.translate(-bx-bw/2,-by-bh/2);x.fill(new Path2D(F.d));
 const a=x.getImageData(0,0,FN,FN).data,on=new Uint8Array(FN*FN),off=new Uint8Array(FN*FN);for(let i=0;i<on.length;i++){on[i]=a[i*4+3]>127?1:0;off[i]=1-on[i]}
 const o=edt(on),n=edt(off),d=new Float32Array(FN*FN);for(let i=0;i<d.length;i++)d[i]=on[i]?.5-Math.sqrt(n[i]):Math.sqrt(o[i])-.5;return d}
function formDist(F,x,y,s){const f=F.f||(F.f=formField(F)),u=FN/2-.5+x/s*FK,v=FN/2-.5-y/s*FK,m=FN-1.001,a=cl(u,0,m),b=cl(v,0,m),i=a|0,j=b|0,p=a-i,q=b-j,o=j*FN+i;
 return((f[o]*(1-p)+f[o+1]*p)*(1-q)+(f[o+FN]*(1-p)+f[o+FN+1]*p)*q+Math.hypot(u-a,v-b))/FK*s}
function sdf(shape,x,y,s,r){
 if(FORMS[shape])return formDist(FORMS[shape],x,y,s);
 switch(shape){
  case 'cercle':return Math.hypot(x,y)-s/2;
  case 'carre':{const b=s/2;return box(x,y,b,b,r*b)}
  case 'croix':{ // n'est plus proposée, gardée pour les anciens fichiers
   const a=s/2,b=s/6;return Math.min(box(x,y,a,b,r*b),box(x,y,b,a,r*b))}
  case 'etoile':{let d=1e9;const a=s/2,b=s/13;for(let k=0;k<3;k++){const[p,q]=rot(x,y,k*Math.PI/3+Math.PI/2);d=Math.min(d,box(p,q,a,b,b*(.3+r*.7)))}return d}
  default:{const[p,q]=rot(x,y,Math.PI/4);const b=(s/2)/(1.4142-r*.4142);return box(p,q,b,b,r*b)}
 }
}

// ---------- sources importées (image, vidéo, séquence, GIF, Lottie) ----------
const dims=im=>[im.videoWidth||im.naturalWidth||im.width||1,im.videoHeight||im.naturalHeight||im.height||1];
const natSort=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true});
const isImg=n=>/\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(n);
function loadScript(u){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=ko;document.head.append(s)})}
function mkStill(im){return{kind:'image',dur:0,seek(){},sync(){},pause(){},frame:()=>im}}
function mkSeq(frames,durs,kind){let i=0;const n=frames.length;
 const D=()=>durs||frames.map(()=>1/S.srcFps);
 return{kind,n,fixed:!durs,get dur(){return D().reduce((a,b)=>a+b,0)},
  seek(tm){const d=D();let acc=0;for(i=0;i<n-1;i++){acc+=d[i];if(tm<acc)break}},
  sync(tm){this.seek(tm)},pause(){},frame:()=>frames[i]}}
function mkVideo(v){return{kind:'vidéo',get dur(){return v.duration||0},
 async seek(tm){if(Math.abs(v.currentTime-tm)<.01&&v.readyState>=2)return;v.pause();await new Promise(r=>{const d=()=>{v.removeEventListener('seeked',d);r()};v.addEventListener('seeked',d);v.currentTime=tm;setTimeout(d,700)})},
 sync(tm){if(v.paused)v.play().catch(()=>{});const dr=Math.abs(v.currentTime-tm);if(dr>.2&&dr<v.duration-.2)v.currentTime=tm},
 pause(){v.pause()},frame:()=>v}}
async function mkLottie(file){
 if(!window.lottie)await loadScript('vendor/lottie.min.js');
 const data=JSON.parse(await file.text()),c=document.createElement('canvas');c.width=data.w;c.height=data.h;
 const anim=lottie.loadAnimation({container:document.createElement('div'),renderer:'canvas',loop:false,autoplay:false,animationData:data,rendererSettings:{context:c.getContext('2d'),clearCanvas:true}});
 if(!anim.isLoaded)await new Promise(r=>{anim.addEventListener('DOMLoaded',r);setTimeout(r,1500)});
 const dur=(data.op-data.ip)/data.fr;
 return{kind:'lottie',dur,alpha:true,seek(tm){anim.goToAndStop(Math.min(tm,dur-1e-3)*data.fr,true)},sync(tm){this.seek(tm)},pause(){},frame:()=>c}}
async function decodeAnimated(file){
 if(!('ImageDecoder' in window))return null;
 try{const dec=new ImageDecoder({data:await file.arrayBuffer(),type:file.type});await dec.tracks.ready;const n=dec.tracks.selectedTrack.frameCount;if(n<2)return null;
  const fr=[],du=[];for(let i=0;i<n;i++){const{image}=await dec.decode({frameIndex:i});du.push((image.duration||1e5)/1e6);fr.push(await createImageBitmap(image));image.close();msg(`Décodage ${i+1}/${n}…`)}
  return mkSeq(fr,du,'gif/animé')}catch(e){return null}}
async function loadSource(files){
 files=[...files].sort(natSort);const f=files[0];if(!f)return null;
 if(/\.json$/i.test(f.name))return await mkLottie(f);
 if(/\.zip$/i.test(f.name)){const z=await JSZip.loadAsync(f);const es=Object.values(z.files).filter(e=>!e.dir&&isImg(e.name)&&!e.name.includes('__MACOSX')).sort(natSort);
  const fr=[];for(const e of es){fr.push(await createImageBitmap(await e.async('blob')));msg(`Lecture ${fr.length}/${es.length}…`)}return fr.length>1?mkSeq(fr,null,'séquence'):fr.length?mkStill(fr[0]):null}
 if(f.type.startsWith('video/')||/\.(mp4|webm|mov|m4v)$/i.test(f.name)){
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.loop=true;v.preload='auto';v.src=URL.createObjectURL(f);
  await new Promise((ok,ko)=>{v.onloadeddata=ok;v.onerror=()=>ko(new Error('format vidéo non lu par le navigateur'))});return mkVideo(v)}
 if(files.length>1){const fr=[];for(const x of files.filter(x=>isImg(x.name))){fr.push(await createImageBitmap(x));msg(`Lecture ${fr.length}/${files.length}…`)}return mkSeq(fr,null,'séquence')}
 if(/gif|webp|png|avif/i.test(f.type)){const a=await decodeAnimated(f);if(a)return a}
 return mkStill(await createImageBitmap(f));
}
function hasAlpha(im){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0,64,64);const d=x.getImageData(0,0,64,64).data;for(let i=3;i<d.length;i+=4)if(d[i]<250)return true;return false}
const srcTime=(s,t)=>s.dur>0?(t*S.dur)%s.dur:0;
const allSrc=()=>Object.values(SRC).filter(Boolean);
const seekAll=t=>Promise.all(allSrc().map(s=>s.seek(srcTime(s,t))));
function info(s){return s?`${s.kind}${s.n?' · '+s.n+' img':''}${s.dur?' · '+s.dur.toFixed(2)+'s':''}${s.alpha?' · alpha':''}`:''}

// ---------- images clés ----------
const LAYERS=[['fg','Sujet'],['forme','Forme'],['fond','Fond']];
const PROPS={fg:['fgA','fgS','fgX','fgY'],forme:['size','round','thick','rot','posX','posY','soft','asym','angle','grain','fs','lh','ls','inkA','ink'],fond:['bg','bgA','bgS','photoK']};
const LBL={ink:'Couleur',bg:'Couleur'},COLK=new Set(['ink','bg']);
const EASES=[['lin','Linéaire',null],['in','Entrée',[.42,0,1,1]],['out','Sortie',[0,0,.58,1]],['inout','Entrée-sortie',[.42,0,.58,1]],['fort','Fort',[.85,0,.15,1]],['doux','Doux',[.25,.1,.25,1]],['back','Rebond',[.34,1.56,.64,1]],['hold','Maintien','hold']];
function hex2rgb(h){h=String(h).replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16)||0;return[n>>16&255,n>>8&255,n&255]}
const rgb2hex=a=>'#'+a.map(v=>Math.round(cl(v,0,255)).toString(16).padStart(2,'0')).join('');
function bez(e,p){if(!e)return p;const[x1,y1,x2,y2]=e;let lo=0,hi=1,u=p;
 for(let i=0;i<28;i++){u=(lo+hi)/2;const x=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u;if(x<p)lo=u;else hi=u}
 return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u}
function evalKey(a,tm,col){if(tm<=a[0].t)return a[0].v;const L=a[a.length-1];if(tm>=L.t)return L.v;
 let i=0;while(i<a.length-2&&tm>=a[i+1].t)i++;const A=a[i],B=a[i+1];if(A.e==='hold')return A.v;
 const p=bez(A.e,(tm-A.t)/((B.t-A.t)||1));
 if(col){const x=hex2rgb(A.v),y=hex2rgb(B.v);return rgb2hex(x.map((c,j)=>c+(y[j]-c)*p))}return A.v+(B.v-A.v)*p}
function evalState(s,tm){if(!s.keys)return s;let o=null;for(const k in s.keys){const a=s.keys[k];if(!a||!a.length)continue;o=o||{...s};o[k]=evalKey(a,tm,COLK.has(k))}return o||s}
function vis(s){const L=s.layers||{},solo=LAYERS.some(([k])=>L[k]&&L[k].solo),r={};LAYERS.forEach(([k])=>r[k]=solo?!!(L[k]&&L[k].solo):!(L[k]&&L[k].off));return r}

// ---------- rendu ----------
const FMT={'16:9':[1920,1080],'1:1':[1080,1080],'9:16':[1080,1920],'4:5':[1080,1350]};
function fitDraw(ctx,im,W,H,cover,sc=1,ang=0,ox=0,oy=0){const[w,h]=dims(im),k=(cover?Math.max:Math.min)(W/w,H/h)*sc;ctx.save();ctx.translate(W/2+ox,H/2+oy);ctx.rotate(ang);ctx.drawImage(im,-w*k/2,-h*k/2,w*k,h*k);ctx.restore()}
function sampler(im,W,H,blur,sc,ang,ox,oy,key,md){
 const w=Math.max(8,Math.round(W/4)),h=Math.max(8,Math.round(H/4));const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});
 if(blur>0)x.filter=`blur(${blur*md/4}px)`;fitDraw(x,im,w,h,false,sc,ang,ox/4,oy/4);const d=x.getImageData(0,0,w,h).data;
 return(u,v)=>{const i=(cl(Math.floor(v/H*h),0,h-1)*w+cl(Math.floor(u/W*w),0,w-1))*4,a=d[i+3]/255,l=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;return key==='alpha'?a:key==='clair'?a*l:a*(1-l)}}
// rendu « Nuances » : les tons de l'image donnent directement la densité des signes
const lumHex=h=>{const[a,b,c]=hex2rgb(h);return(a*.299+b*.587+c*.114)/255};
function toneS(im,W,H,sc,ang,ox,oy,key,s,still,cover=false){
 const w=Math.max(8,Math.round(W/4)),h=Math.max(8,Math.round(H/4)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});fitDraw(x,im,w,h,cover,sc,ang,ox/4,oy/4);const d=x.getImageData(0,0,w,h).data;
 const L=new Float32Array(w*h),hist=new Uint32Array(256);let n=0;for(let i=0;i<w*h;i++){L[i]=(d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114)/255;if(d[i*4+3]>200){hist[Math.min(255,L[i]*255|0)]++;n++}}
 // contraste étiré sur les tons de l'image (fixe seulement : une vidéo scintillerait)
 let lo=0,hi=1;if(still&&n){let a=0,i=0;while(i<255&&(a+=hist[i])<n*.01)i++;lo=i/255;a=0;i=255;while(i>0&&(a+=hist[i])<n*.01)i--;hi=i/255;if(hi-lo<.1){lo=0;hi=1}}
 // auto : l'encre dessine les ombres si elle est plus foncée que le fond, sinon les lumières
 const clair=key==='clair'||key==='auto'&&lumHex(s.ink)>lumHex(s.bg);
 return(u,v)=>{const i=cl(Math.floor(v/H*h),0,h-1)*w+cl(Math.floor(u/W*w),0,w-1),a=d[i*4+3]/255;if(key==='alpha'||!a)return a;const t=cl((L[i]-lo)/(hi-lo));return a*(.08+.92*(clair?t:1-t))}}
function lumS(im,W,H,sc){const w=Math.round(W/4),h=Math.round(H/4);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});fitDraw(x,im,w,h,true,sc);const d=x.getImageData(0,0,w,h).data;return(u,v)=>{const i=(cl(Math.floor(v/H*h),0,h-1)*w+cl(Math.floor(u/W*w),0,w-1))*4;return(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255}}

// déformations animées : renvoie le point de la forme à lire pour un point de la scène (boucle parfaite sur t)
function warper(A,s,t,size){const T=2*Math.PI*t;if(!A.wave&&!A.kaleido&&!A.glitch)return null;
 const gs=Math.max(4,Math.round(s.dur*8)),st=Math.floor(t*gs)%gs,burst=hash(st,91)>.35;
 return(x,y,yn)=>{
  if(A.glitch&&burst){const b=Math.floor(yn*22);if(hash(b,st)>.62)x+=(hash(st,b+40)-.5)*.45}
  if(A.wave){const x0=x;x+=.06*Math.sin(y*13+2*T);y+=.03*Math.sin(x0*9-T)}
  if(A.kaleido){const q=Math.PI/3,r=Math.hypot(x,y)*1.5;let a=Math.atan2(y,x);a=Math.abs(((a%q)+q)%q-q/2);const o=size*.3;[x,y]=rot(r*Math.cos(a)-o,r*Math.sin(a),T)}
  return[x,y]}}
// positions d'une suite de caractères : pas réglable, origine fixe au début, au centre ou à la fin
function track(len,step,glyph,origin){
 if(origin==='fin')return{p0:len-glyph,lo:-Math.ceil((len-glyph)/step),hi:0};
 if(origin==='centre'){const m=Math.ceil((len-glyph)/2/step);return{p0:(len-glyph)/2,lo:-m,hi:m}}
 return{p0:0,lo:0,hi:Math.ceil(len/step)-1}}
const ORIG={haut:'debut',gauche:'debut',centre:'centre',bas:'fin',droite:'fin'};

function render(ctx,W,H,s,t,wantText,src={}){
 const md=Math.min(W,H),k=md/1080,fs=Math.max(2,s.fs*k),A=s.anims||{};
 ctx.clearRect(0,0,W,H);
 const bgIm=s.bgMode==='photo'&&src.bg?src.bg.frame():null;
 const V=vis(s),bA=V.fond?cl(s.bgA??1):0;ctx.globalAlpha=bA;
 if(s.bgMode!=='transparent'&&bA>0){ctx.fillStyle=s.bg;ctx.fillRect(0,0,W,H)}
 if(bgIm&&bA>0)fitDraw(ctx,bgIm,W,H,true,s.bgS);ctx.globalAlpha=1;
 ctx.font=`500 ${fs}px "IBM Plex Mono",monospace`;ctx.textBaseline='top';
 const gw=ctx.measureText('M').width,cw=gw*Math.max(.2,1+s.ls/100),ch=fs*Math.max(.2,s.lh),X=track(W,cw,gw,ORIG[s.lsO]),Y=track(H,ch,fs,ORIG[s.lhO]);
 const T=2*Math.PI*t;
 const ro=(s.rot+(A.rot?360*t:0))*Math.PI/180, an=(s.angle+(A.sweep?360*t:0))*Math.PI/180;
 const size=s.size*(A.breath?1+.1*Math.sin(T):1), mo=A.morph?.5-.5*Math.cos(T):0;
 const warp=warper(A,s,t,size),fl=t*Math.max(1,Math.round(s.dur*2)),flash=A.strobe?1-.92*ss(.12,.75,fl-Math.floor(fl)):1;
 const rev=A.reveal?ss(0,1,t<.5?t*2.2:(1-t)*2.2):1;
 const ramp=[...(s.ramp||' @')],n=ramp.length;
 let mask=null,tone=null;const blurB=Math.max(.015,Math.min(s.soft,.25)*.5);
 if(s.shape==='image'&&src.sign&&s.mode==='nuances')tone=toneS(src.sign.frame(),W,H,size,ro,s.posX*md,-s.posY*md,s.key,s,!src.sign.dur);
 else if(s.shape==='image'&&src.sign){const sg=src.sign,key=s.key==='auto'?(sg.alpha?'alpha':'sombre'):s.key;mask=sampler(sg.frame(),W,H,blurB,size,ro,s.posX*md,-s.posY*md,key,md)}
 const lum=(bgIm&&s.photoK>0)?lumS(bgIm,W,H,s.bgS):null;
 // fond converti en ASCII : même grille que le motif, qui densifie l'image sans la cacher
 const back=s.bgMode==='ascii'&&src.bg&&bA>0?toneS(src.bg.frame(),W,H,s.bgS,0,0,0,s.bgKey,s,!src.bg.dur,true):null,inkA=cl(s.inkA);
 ctx.fillStyle=s.ink;
 const fe=.006,lines=wantText?[]:null;
 for(let r=Y.lo;r<=Y.hi&&(V.forme||lines||back);r++){
  let line='';const gy=Y.p0+r*ch,py=gy+fs/2;if(gy+fs<=0)continue;
  for(let c=X.lo;c<=X.hi;c++){
   const gx=X.p0+c*cw,px=gx+gw/2;let x=(px-W/2)/md-s.posX,y=-(py-H/2)/md-s.posY,mx=px,my=py;if(gx+gw<=0)continue;
   if(warp){[x,y]=warp(x,y,py/H);mx=(x+s.posX)*md+W/2;my=H/2-(y+s.posY)*md}
   let v,d;
   const th=Math.atan2(y,x),cf=Math.max(.12,1+s.asym*Math.cos(2*(th-an))),w=Math.max(.008,s.soft*cf);
   if(tone){v=tone(mx,my);d=Math.hypot(x,y)-size/2}else{const[p,q]=rot(x,y,-ro);
    if(mask)d=(.5-mask(mx,my))*blurB*2.6;
    else{d=sdf(s.shape,p,q,size,s.round);if(mo>0)d=d*(1-mo)+mo*(Math.hypot(p,q)-size/2)}
    if(s.mode==='anneau')d=Math.abs(d+s.thick/2)-s.thick/2;
    const f=ss(0,1,(-d+fe)/(w+fe));v=s.mode==='trou'?1-f:f;
   }
   if(A.tunnel)v*=ss(.2,.8,.5+.5*Math.cos(2*Math.PI*(d/.16-2*t)));
   const h=hash(c,r);
   v+=(h-.5)*s.grain;
   if(A.flicker)v*=.72+.28*Math.sin(2*Math.PI*(t*2+h));
   if(A.reveal)v*=ss(h*.75,h*.75+.25,rev);
   v*=flash;
   if(lum)v*=1-s.photoK+s.photoK*cl((1-lum(px,py))*1.6);
   // l'opacité de la forme agit sur la densité : elle fait descendre dans la rampe de caractères
   v=cl(v);let own=V.forme;
   if(back){const b=back(px,py);if(V.forme){own=v>.5;v*=inkA;v=b*.5*(1-v)+v*(.35+.65*b)}else v=b}else v*=inkA;
   const i=Math.round(v*(n-1)),chr=ramp[i];
   if(chr!==' '&&(own||back)){if(back)ctx.globalAlpha=own?1:bA;ctx.fillText(chr,gx,gy)}
   if(lines)line+=chr;
  }
  if(lines)lines.push(line.replace(/\s+$/,''));
 }
 ctx.globalAlpha=1;
 if(src.fg&&V.fg){ctx.globalAlpha=cl(s.fgA);fitDraw(ctx,src.fg.frame(),W,H,!!s.fgC,s.fgS,0,s.fgX*md,-s.fgY*md);ctx.globalAlpha=1}
 return lines?lines.join('\n'):null;
}

// ---------- UI ----------
const ic=p=>`<svg viewBox="0 0 24 24" fill="currentColor">${p}</svg>`;
const formIc=({box:[x,y,w,h],d})=>{const m=Math.max(w,h)*1.25;return`<svg viewBox="${x+w/2-m/2} ${y+h/2-m/2} ${m} ${m}" fill="currentColor"><path d="${d}"/></svg>`};
const SH=[['losange',ic('<rect x="6" y="6" width="12" height="12" rx="3" transform="rotate(45 12 12)"/>'),'Losange'],['cercle',ic('<circle cx="12" cy="12" r="8"/>'),'Cercle'],['carre',ic('<rect x="4" y="4" width="16" height="16" rx="4"/>'),'Carré'],['etoile',ic('<g stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></g>'),'Astérisque'],...Object.entries({triangle:'Triangle',gribouillis:'Gribouillis',etoile6:'Étoile',fleur:'Fleur'}).map(([k,n])=>[k,formIc(FORMS[k]),n]),['image',ic('<path d="M4 5h16v14H4zM6 17l4-5 3 3 2-2 3 4z" fill-rule="evenodd" opacity=".85"/>'),'Forme importée']];
const MODES=[['plein','Plein'],['anneau','Contour'],['trou','Vide'],['nuances','Nuances']];
const RAMPS=[[' .:-=+*#%@','Classique'],[' ·•●','Points'],[' ░▒▓█','Blocs'],[' 01','Binaire'],[' .oO@','Bulles'],[' -+*✱','Astérisques']];
const ANIMS=[['sweep','Balayage'],['rot','Rotation'],['breath','Respiration'],['morph','Morph → cercle'],['reveal','Apparition'],['flicker','Scintillement'],['wave','Onde'],['kaleido','Kaléidoscope'],['tunnel','Tunnel'],['glitch','Glitch'],['strobe','Stroboscope']];
// gamme Made for Med
const PAL=['#0f0f0f','#1e282d','#ffffff','#fff7ee','#ffeddb','#ffd8a5','#ffc878','#ffa300','#c48000','#6b4700','#d0b2fd','#b580ff','#974dff','#822eef','#6e1fd2','#5e22a9'];
const PAL_V1=['#9d7cf5','#ffa414','#fff5ec','#ffffff','#1b1a1d','#e94f37','#2a9d8f'];
const syncers=[],SY={},KB={};
const isAnim=k=>!!(S.keys&&S.keys[k]&&S.keys[k].length);
const fpsT=()=>EXfps(),snapT=x=>TLP.snap?Math.round(x*fpsT())/fpsT():x;
const nowT=()=>snapT(t*S.dur);
const getVal=k=>isAnim(k)?evalKey(S.keys[k],t*S.dur,COLK.has(k)):S[k];
const keyAt=(k,tm)=>isAnim(k)?S.keys[k].find(x=>Math.abs(x.t-tm)<.5/fpsT()):null;
function sortK(k){S.keys[k].sort((a,b)=>a.t-b.t)}
function setVal(k,v){if(isAnim(k)){const tm=nowT(),f=keyAt(k,tm);if(f)f.v=v;else{S.keys[k].push({t:tm,v,e:null});sortK(k)}}else S[k]=v}
function toggleKey(k){S.keys=S.keys||{};const tm=nowT();
 if(!isAnim(k)){S.keys[k]=[{t:tm,v:S[k],e:null}];TLX[layerOf(k)]=true}
 else{const f=keyAt(k,tm);if(f){S.keys[k]=S.keys[k].filter(x=>x!==f);SEL=SEL.filter(x=>x.k!==f);if(!S.keys[k].length){S[k]=f.v;delete S.keys[k]}}else{S.keys[k].push({t:tm,v:getVal(k),e:null});sortK(k)}}
 buildRows();changed()}
const layerOf=k=>LAYERS.find(([L])=>PROPS[L].includes(k))?.[0];
const KSVG='<svg viewBox="0 0 16 16"><path d="M8 1.5 14.5 8 8 14.5 1.5 8z"/></svg>';
function kbBtn(k,label){const b=document.createElement('button');b.className='kb';b.type='button';b.innerHTML=KSVG;b.title='Image clé — '+label;b.setAttribute('aria-label','Image clé '+label);b.onclick=()=>toggleKey(k);(KB[k]=KB[k]||[]).push(b);return b}
function updKB(){for(const k in KB){const a=isAnim(k),on=a&&!!keyAt(k,nowT());KB[k].forEach(b=>{b.classList.toggle('anim',a);b.classList.toggle('on',on)})}}
function seg(id,items,get,set,multi){const el=$(id);el.innerHTML=items.map(([k,l,n])=>`<button data-k="${k}"${n?` title="${n}" aria-label="${n}"`:''}>${l}</button>`).join('');
 const sync=()=>el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',multi?!!get()[b.dataset.k]:get()===b.dataset.k));
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(set(b.dataset.k)===false)return;changed()};syncers.push(sync)}
// échelle affichée ≠ valeur interne : la taille .1 → 4 se lit 0,1 → 100
const SCALE={size:{to:v=>.1+(v-.1)*99.9/3.9,from:u=>.1+(u-.1)*3.9/99.9}};
const toUI=(k,v)=>SCALE[k]?SCALE[k].to(+v):+v,fromUI=(k,u)=>SCALE[k]?SCALE[k].from(u):u;
const fixVal=(k,v)=>/A$/.test(k)?cl(v):k==='size'?Math.max(.1,v):v;
function slider(host,key,label,min,max,step,dec=2,unit='',anim=true){const d=document.createElement('div');d.className='row';const id=`s-${host}-${key}`;LBL[key]=LBL[key]||label;
 d.innerHTML=`<span></span><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}"><span class="val"><input type="text" inputmode="decimal" aria-label="${label}, valeur"><small>${unit}</small></span>`;$(host).append(d);
 if(anim)d.firstChild.replaceWith(kbBtn(key,label));
 const[i,o]=d.querySelectorAll('input'),ui=()=>toUI(key,getVal(key)),put=u=>setVal(key,fixVal(key,fromUI(key,u)));
 const sync=()=>{const v=ui();i.value=v;if(document.activeElement!==o)o.value=v.toFixed(dec)};
 i.oninput=()=>{put(+i.value);changed()};i.ondblclick=()=>{setVal(key,DEF[key]);changed()};
 const commit=()=>{const v=parseFloat(String(o.value).replace(',','.'));if(isFinite(v)){put(v);changed()}o.value=ui().toFixed(dec)};
 o.onchange=commit;o.onkeydown=e=>{if(e.key==='Enter'){commit();o.blur()}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const st=step*(e.shiftKey?10:1)*(e.key==='ArrowUp'?1:-1);put(+(ui()+st).toFixed(4));o.value=ui().toFixed(dec);changed()}};
 o.onfocus=()=>o.select();syncers.push(sync);(SY[key]=SY[key]||[]).push(sync)}
function origin(key,items){const d=document.createElement('div');d.className='orow';d.innerHTML=`<span>Origine</span><div class="seg" id="o-${key}" role="group"></div>`;$('g-type').append(d);seg('o-'+key,items,()=>S[key],k=>S[key]=k)}
seg('g-shape',SH,()=>S.shape,k=>{if(k==='image'&&!SRC.sign){const id=S.signId&&LIB.some(e=>e.id===S.signId)?S.signId:LIB[0]&&LIB[0].id;if(id)libUse(id);return false}if(k!=='image'&&S.mode==='nuances')S.mode='trou';S.shape=k});
seg('g-key',[['auto','Auto'],['alpha','Alpha'],['sombre','Sombre = plein'],['clair','Clair = plein']],()=>S.key,k=>S.key=k);
slider('g-fps','srcFps','Cadence src',6,60,1,0,'i/s',false);
seg('g-mode',MODES,()=>S.mode,k=>S.mode=k);
slider('g-form','size','Taille',.1,100,.1,1);
slider('g-form','round','Arrondi',0,1,.01,2);
// l'arrondi ne joue que sur les formes géométriques
syncers.push(()=>$('s-g-form-round').parentElement.classList.toggle('off',!['losange','carre','croix','etoile'].includes(S.shape)));
slider('g-form','thick','Épaisseur',.02,.5,.01,2);
slider('g-form','rot','Rotation',-180,180,1,0,'°');
slider('g-form','posX','Position X',-1,1,.005,2);
slider('g-form','posY','Position Y',-1,1,.005,2);
slider('g-grad','soft','Douceur',0,.5,.005,2);
slider('g-grad','asym','Asymétrie',0,1.5,.01,2);
slider('g-grad','angle','Angle',-180,180,1,0,'°');
slider('g-grad','grain','Grain',0,.4,.01,2);
seg('g-ramp',RAMPS,()=>S.ramp,k=>S.ramp=k);
slider('g-type','fs','Corps',6,100,1,0,'px');
slider('g-type','lh','Interligne',.8,5,.01,2);
origin('lhO',[['haut','<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h18v2H3zM6 7h4v13H6zM14 7h4v8h-4z"/></svg>','Interligne depuis le haut'],['centre','<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 11h3V5h4v6h4V8h4v3h3v2h-3v3h-4v-3h-4v6H6v-6H3z"/></svg>','Interligne depuis le centre'],['bas','<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 19h18v2H3zM6 4h4v13H6zM14 9h4v8h-4z"/></svg>','Interligne depuis le bas']]);
slider('g-type','ls','Interlettrage',-50,400,1,0,'%');
origin('lsO',[['gauche','<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h2v18H3zM7 6h13v4H7zM7 14h8v4H7z"/></svg>','Interlettrage depuis la gauche'],['centre','<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 3h2v3h6v4h-6v4h3v4h-3v3h-2v-3H8v-4h3v-4H5V6h6z"/></svg>','Interlettrage depuis le centre'],['droite','<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h2v18h-2zM4 6h13v4H4zM9 14h8v4H9z"/></svg>','Interlettrage depuis la droite']]);
slider('g-colI','inkA','Opacité forme',0,1,.01,2);
slider('g-colB','bgA','Opacité fond',0,1,.01,2);
let bgWant='photo'; // mode voulu quand on choisit Image ou ASCII avant d'avoir une image
seg('g-bg',[['photo','Image'],['ascii','ASCII'],['color','Remplir'],['transparent','Transparent']],()=>S.bgMode,k=>{if((k==='photo'||k==='ascii')&&!SRC.bg){bgWant=k;$('fBG').click();return false}S.bgMode=k});
$('bgKey').onchange=e=>{S.bgKey=e.target.value;changed()};syncers.push(()=>{$('bgKey').value=S.bgKey;$('g-fill').hidden=S.bgMode!=='color';$('g-akey').hidden=S.bgMode!=='ascii'});
slider('g-photo','bgS','Échelle',.5,3,.01,2);
slider('g-photo','photoK','Lien photo',0,1,.01,2);
slider('g-fg','fgA','Opacité',0,1,.01,2);
slider('g-fg','fgS','Échelle',.1,3,.01,2);
slider('g-fg','fgX','Position X',-1,1,.005,2);
slider('g-fg','fgY','Position Y',-1,1,.005,2);
seg('g-anim',ANIMS,()=>S.anims,k=>{S.anims={...S.anims,[k]:!S.anims[k]}},true);
slider('g-tdur','dur','Durée',.5,30,.1,1,'s',false);
seg('g-fmt',Object.keys(FMT).map(k=>[k,k]),()=>S.fmt,k=>S.fmt=k);
// couleurs : sélecteur, hexa, pastilles éditables
// couleurs ajoutées à la main : ni dans la gamme, ni dans l'ancienne palette par défaut
const ownCols=a=>a.filter(c=>!PAL.includes(c)&&!PAL_V1.includes(c));
let PALS=(()=>{try{const o=JSON.parse(localStorage.getItem('ascii-pal')||'null');if(o&&o.ink&&o.bg)return o.v===2?o:{v:2,ink:[...PAL,...ownCols(o.ink)],bg:[...PAL,...ownCols(o.bg)]}}catch(e){}return{v:2,ink:[...PAL],bg:[...PAL]}})();
const palUI=[];
const savePal=()=>{try{localStorage.setItem('ascii-pal',JSON.stringify(PALS))}catch(e){}};
const parseHex=v=>{v=String(v).trim().replace(/^#/,'');return/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)?'#'+(v.length===3?[...v].map(c=>c+c).join(''):v).toLowerCase():null};
function colorRow(key,label){const host=$('c-'+key);LBL[key]='Couleur';
 const r=document.createElement('div');r.className='crow';r.append(kbBtn(key,'couleur '+label));
 const l=document.createElement('span');l.textContent=label;const ci=document.createElement('input');ci.type='color';ci.setAttribute('aria-label','Couleur '+label);
 const hx=document.createElement('input');hx.type='text';hx.spellcheck=false;hx.setAttribute('aria-label','Valeur hexadécimale '+label);r.append(l,ci,hx);
 const sw=document.createElement('div');sw.className='sws';host.append(r,sw);
 const set=c=>{setVal(key,c);changed()};
 ci.oninput=()=>set(ci.value);
 const commit=()=>{const c=parseHex(hx.value);if(c)set(c);else hx.value=getVal(key)};
 hx.oninput=()=>{const c=parseHex(hx.value);if(c&&hx.value.replace('#','').length===6)set(c)};hx.onchange=commit;hx.onkeydown=e=>{if(e.key==='Enter'){commit();hx.blur()}};hx.onfocus=()=>hx.select();
 const buildSw=()=>{sw.innerHTML='';PALS[key].forEach((c,i)=>{const w=document.createElement('span');w.className='swi';
   const b=document.createElement('button');b.className='sc';b.style.background=c;b.title=c;b.setAttribute('aria-label','Appliquer '+c);b.onclick=()=>set(c);
   const x=document.createElement('button');x.className='sx';x.textContent='×';x.setAttribute('aria-label','Retirer '+c+' des pastilles');x.onclick=()=>{PALS[key].splice(i,1);savePal();palUI.forEach(f=>f())};
   w.append(b,x);sw.append(w)});
  const a=document.createElement('button');a.className='sadd';a.textContent='+';a.title='Ajouter la couleur actuelle aux pastilles';a.setAttribute('aria-label',a.title);a.onclick=()=>{const c=getVal(key);if(!PALS[key].includes(c)){PALS[key].push(c);savePal();palUI.forEach(f=>f())}};sw.append(a)};
 buildSw();palUI.push(buildSw);
 const sync=()=>{const c=getVal(key);ci.value=c;if(document.activeElement!==hx)hx.value=c};syncers.push(sync);(SY[key]=SY[key]||[]).push(sync)}
colorRow('ink','Forme');colorRow('bg','Fond');
// remplissage du fond : seulement les couleurs de la palette
function buildFill(){const el=$('g-fill');el.innerHTML='';PALS.bg.forEach(c=>{const b=document.createElement('button');b.className='sc';b.style.background=c;b.dataset.c=c;b.title=c;b.setAttribute('aria-label','Remplir avec '+c);b.onclick=()=>{setVal('bg',c);changed()};const w=document.createElement('span');w.className='swi';w.append(b);el.append(w)});syncFill()}
function syncFill(){const c=getVal('bg');$('g-fill').querySelectorAll('.sc').forEach(b=>{const on=b.dataset.c===c;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
buildFill();palUI.push(buildFill);syncers.push(syncFill);
const rampI=$('ramp');
syncers.push(()=>{if(document.activeElement!==rampI)rampI.value=S.ramp});
rampI.oninput=()=>{S.ramp=rampI.value||' ';changed()};
function syncSrcUI(){const im=S.shape==='image';$('lib').hidden=!im;$('g-signsrc').hidden=!im||!SRC.sign;$('g-mode').lastElementChild.style.display=im?'':'none';$('g-fps').hidden=!(SRC.sign&&SRC.sign.fixed);
 // on n'importe plus d'image comme signe : le bouton reste pour les signes déjà en bibliothèque
 $('g-shape').lastElementChild.style.display=im||LIB.length?'':'none';
 $('i-fg').textContent=SRC.fg?info(SRC.fg):'Aucun sujet';$('rFG').hidden=!SRC.fg;$('g-fg').hidden=!SRC.fg;cutUI()}
function syncAll(){syncers.forEach(f=>f());syncSrcUI();updKB();if(typeof buildLib==='function'&&LIB.length)$('lib').querySelectorAll('.li>button:first-child').forEach((b,i)=>b.classList.toggle('on',S.shape==='image'&&LIB[i]&&S.signId===LIB[i].id))}
function changed(){syncAll();save();setFmt();if(typeof exUI==='function')exUI();if(!playing)seekAll(t).then(draw)}

// imports
async function prepSource(files){files=[...files];const s=await loadSource(files);if(!s)return null;await s.seek(0);if(s.alpha===undefined)s.alpha=hasAlpha(s.frame());s.files=files;return s}
async function importTo(slot,files,after){if(!files.length)return;msg('Chargement…');
 try{const s=await prepSource(files);if(!s){msg('Aucune image trouvée.');return}
  if(SRC[slot])SRC[slot].pause();SRC[slot]=s;
  if(s.dur>0&&slot==='sign'||s.dur>0&&!(SRC.sign&&SRC.sign.dur))S.dur=Math.round(s.dur*10)/10||S.dur;
  after&&after(s);msg('');changed()}catch(e){msg('Import impossible : '+(e.message||e))}}
// bibliothèque de signes (IndexedDB)
const idb=(()=>{let dbp=null;const open=()=>dbp||(dbp=new Promise((ok,ko)=>{const r=indexedDB.open('ascii-atelier',1);r.onupgradeneeded=()=>r.result.createObjectStore('signs',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}));
 const run=async(mode,fn)=>{const db=await open();return new Promise((ok,ko)=>{const tr=db.transaction('signs',mode),q=fn(tr.objectStore('signs'));tr.oncomplete=()=>ok(q&&q.result);tr.onerror=()=>ko(tr.error)})};
 return{all:()=>run('readonly',st=>st.getAll()),put:o=>run('readwrite',st=>st.put(o)),del:id=>run('readwrite',st=>st.delete(id))}})();
let LIB=[];const LIBSRC={};
function thumbOf(im){const c=document.createElement('canvas');c.width=c.height=96;fitDraw(c.getContext('2d'),im,96,96,false,.92);return c.toDataURL('image/png')}
function buildLib(){const el=$('lib');el.innerHTML='';
 LIB.forEach(e=>{const d=document.createElement('div');d.className='li';const b=document.createElement('button');b.className=S.shape==='image'&&S.signId===e.id?'on':'';b.title=e.name;b.setAttribute('aria-label','Utiliser '+e.name);
  const im=document.createElement('img');im.src=e.thumb;im.alt='';b.append(im);b.onclick=()=>libUse(e.id);
  const x=document.createElement('button');x.className='x';x.textContent='×';x.setAttribute('aria-label','Supprimer '+e.name+' de la bibliothèque');x.onclick=()=>libDel(e.id);d.append(b,x);
  if(e.kind&&e.kind!=='image'){const k=document.createElement('span');k.className='k';k.textContent=e.kind==='vidéo'?'vid':e.kind==='lottie'?'lottie':'anim';d.append(k)}
  el.append(d)})}
const libSrc=async e=>LIBSRC[e.id]=LIBSRC[e.id]||await prepSource(e.files.map(f=>new File([f.blob],f.name,{type:f.type})));
async function libUse(id,quiet){const e=LIB.find(x=>x.id===id);if(!e)return false;let s=LIBSRC[id];
 if(!s){try{if(!quiet)msg('Chargement…');s=await libSrc(e);msg('')}catch(err){msg('Signe illisible : '+(err.message||err));return false}}
 if(SRC.sign&&SRC.sign!==s)SRC.sign.pause();SRC.sign=s;S.signId=id;S.shape='image';if(!quiet&&s.dur>0)S.dur=Math.round(s.dur*10)/10||S.dur;
 buildLib();changed();return true}
async function libDel(id){LIB=LIB.filter(e=>e.id!==id);buildLib();syncSrcUI();try{await idb.del(id)}catch(e){}}
function restoreSign(){if(S.shape==='image'&&!SRC.sign){if(S.signId&&LIB.some(e=>e.id===S.signId))libUse(S.signId,true);else if(LIB.length===0||!S.signId){}}}
// image de fond : la photo derrière, le motif ASCII au milieu, le sujet détouré devant
const isStill=s=>s.kind==='image',isCut=s=>!!s&&(s===SRC.bg||!!s.files&&/ - sujet\.png$/.test(s.files[0].name));
function dropFg(){if(SRC.fg&&SRC.fg!==SRC.bg)SRC.fg.pause();SRC.fg=null}
async function importFond(files){files=[...files];const want=bgWant;bgWant='photo';if(!files.length)return;let got=null,holder=null;
 await importTo('bg',files,s=>{got=s;holder=SRC;if(SRC.fg)dropFg();S.bgMode=S.bgMode==='ascii'?'ascii':want;
  // le sujet est cadré comme la photo, pour rester aligné quel que soit le format
  S.fgC=1;S.fgS=S.bgS;S.fgX=S.fgY=0;if(isStill(s)&&s.alpha)SRC.fg=s});
 if(got&&isStill(got)&&!got.alpha)cutStart(got,holder)}
$('fBG').onchange=e=>{const f=[...e.target.files];e.target.value='';importFond(f)};$('fBG').oncancel=()=>{bgWant='photo'};
$('fFG').onchange=e=>{const f=[...e.target.files];e.target.value='';if(SRC.bg)cutCancel(SRC.bg);importTo('fg',f,()=>{S.fgC=0;S.fgS=1;S.fgX=S.fgY=0})};
$('rBG').onclick=()=>{const s=SRC.bg;if(!s)return;cutCancel(s);if(isCut(SRC.fg))dropFg();s.pause();SRC.bg=null;if(S.bgMode==='photo'||S.bgMode==='ascii')S.bgMode='color';changed()};
$('rFG').onclick=()=>{dropFg();changed()};
// séparation du sujet (js/detourage.js), une image à la fois ; s.job suit l'image, s.cut garde le résultat
let cutQ=Promise.resolve(),cutNow=null;
const CUT_STEP={engine:()=>'Préparation…',model:r=>`Téléchargement du modèle ${r.p} % (une seule fois)`,run:r=>r.gpu?'Séparation du sujet…':'Séparation du sujet… (environ 10 s ou plus)'};
function cutStart(s,holder){if(s.job)return;s.job={label:'En attente…'};s.err='';cutUI();cutQ=cutQ.then(()=>cutRun(s,holder,s.job))}
function cutCancel(s){if(!s.job)return;s.job=null;if(cutNow===s)Detourage.cancel();cutUI()}
async function cutRun(s,holder,job){const live=()=>s.job===job&&holder.bg===s;
 try{if(!job||!live())return;cutNow=s;
  if(!s.cut){const c=await Detourage.run(s.frame(),r=>{job.label=CUT_STEP[r.step](r);cutUI()}),b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b)throw new Error('image trop grande');
   s.cut=await prepSource([new File([b],s.files[0].name.replace(/\.[^.]+$/,'')+' - sujet.png',{type:'image/png'})])}
  if(live()){holder.fg=s.cut;s.job=null;if(SRC===holder)changed()}}
 catch(e){if(!e.cancel)s.err='Sujet non séparé : '+(e.message||e)}
 finally{cutNow=null;if(s.job===job)s.job=null;cutUI()}}
function cutUI(){const s=SRC.bg;$('g-img').hidden=!s;if(!s)return;
 if(!s.thumb)s.thumb=thumbOf(s.frame());if($('im-th').src!==s.thumb)$('im-th').src=s.thumb;
 $('i-bg').textContent=s.files?s.files[0].name:info(s);
 const can=isStill(s)&&!s.alpha,b=$('b-cut');
 $('i-cut').textContent=s.job?s.job.label:s.err||(s.alpha?'Image déjà détourée':!can?'Pas de séparation pour une vidéo ou une animation':isCut(SRC.fg)?'Sujet séparé':'');
 b.hidden=!can||!s.job&&!!SRC.fg;b.textContent=s.job?'Annuler':'Séparer le sujet';
 b.onclick=()=>{if(s.job)cutCancel(s);else{S.fgC=1;S.fgS=S.bgS;S.fgX=S.fgY=0;cutStart(s,SRC)}}}
// glisser-déposer sur la scène = image de fond
const view=document.querySelector('.view');view.ondragover=e=>e.preventDefault();view.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.files;if(f.length===1&&/\.atelier$/i.test(f[0].name))openProject(f[0]);else importFond(f)};

// scène
const cv=$('cv'),ctx=cv.getContext('2d');
function setFmt(){const[w,h]=FMT[S.fmt];if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
let playing=true,t=0,t0=performance.now();
const ES=tt=>evalState(S,tt*S.dur);
const fmtTC=sec=>{const f=fpsT(),fr=Math.round(sec*f),s=Math.floor(fr/f);return String(s).padStart(2,'0')+':'+String(fr-s*f).padStart(2,'0')};
function draw(){render(ctx,cv.width,cv.height,ES(t),t,false,SRC);$('tc').textContent=fmtTC(t*S.dur)+' / '+fmtTC(S.dur);drawTL();
 if(S.keys)for(const k in S.keys)if(isAnim(k)&&SY[k])SY[k].forEach(f=>f());updKB()}
function loop(now){if(playing&&!busy){let x=(now-t0)/1000/S.dur;if(!TLP.loop&&x>=1){t=1;setPlay(false);draw()}else{t=x%1;allSrc().forEach(s=>s.sync(srcTime(s,t)));draw()}}requestAnimationFrame(loop)}
const IC_PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',IC_PAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>';
function setPlay(p){playing=p;$('play').innerHTML=p?IC_PAUSE:IC_PLAY;if(p){if(t>=1)t=0;t0=performance.now()-t*S.dur*1000}else allSrc().forEach(s=>s.pause())}
$('play').onclick=()=>setPlay(!playing);
async function goTo(tt){t=cl(tt,0,1);if(playing)setPlay(false);await seekAll(t);draw();syncAll()}
const typing=e=>/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range'&&e.target.type!=='checkbox';
addEventListener('keydown',e=>{const mod=e.metaKey||e.ctrlKey,k=e.key.toLowerCase();
 if(e.key==='Escape'&&!$('kpop').hidden){closePop();return}
 if(mod&&!e.shiftKey&&!e.altKey&&k==='s'){e.preventDefault();saveProject();return}
 if(mod&&!e.shiftKey&&!e.altKey&&k==='o'){e.preventDefault();$('fProj').click();return}
 if(typing(e))return;
 if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
 if(mod&&k==='y'){e.preventDefault();redo();return}
 if(mod&&k==='c'&&SEL.length){e.preventDefault();copySel();return}
 if(mod&&k==='x'&&SEL.length){e.preventDefault();copySel();delSel();return}
 if(mod&&k==='v'&&CLIP){e.preventDefault();pasteClip();return}
 if(mod&&k==='a'){e.preventDefault();selectAll();return}
 if(mod)return;
 if(k==='j'||k==='k'){e.preventDefault();jumpKey(k==='k'?1:-1);return}
 if(k==='h'){e.preventDefault();hideTL(!TLP.hide);return}
 if(e.code==='Space'){e.preventDefault();setPlay(!playing)}
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(e.target.type==='range')return;e.preventDefault();const st=(e.shiftKey?10:1)/fpsT()/S.dur;goTo(snapT((t+(e.key==='ArrowRight'?st:-st))*S.dur)/S.dur)}
 else if(e.key==='Home'||e.key==='End'){e.preventDefault();goTo(e.key==='Home'?0:1)}
 else if((e.key==='Delete'||e.key==='Backspace')&&SEL.length){e.preventDefault();delSel()}
 else if(e.key==='F9'&&SEL.length){e.preventDefault();applyEase([.42,0,.58,1])}});

// ---------- timeline ----------
let TLP=(()=>{try{return Object.assign({snap:true,loop:true},JSON.parse(localStorage.getItem('ascii-tl')||'{}'))}catch(e){return{snap:true,loop:true}}})();
const saveTLP=()=>{try{localStorage.setItem('ascii-tl',JSON.stringify(TLP))}catch(e){}};
const TLX={fg:false,forme:true,fond:false};
let SEL=[],rows=[];
const RU=26,RH=28,PX=12,tlc=$('tlc'),tx=tlc.getContext('2d'),tlLeft=$('tlLeft');
const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function lay(L){S.layers=S.layers||{};return S.layers[L]=S.layers[L]||{}}
function buildRows(){rows=[];LAYERS.forEach(([L,name])=>{rows.push({L,name});if(TLX[L])PROPS[L].filter(isAnim).forEach(p=>rows.push({L,p}))});
 tlLeft.innerHTML='<div class="ru"><span style="width:52px">Vis. Solo</span>Calque</div>';const V=vis(S);
 rows.forEach(r=>{const d=document.createElement('div');
  if(r.p){d.className='prop';d.append(kbBtn(r.p,LBL[r.p]));const s=document.createElement('button');s.className='tw';s.title='Sélectionner toutes ses images clés';s.textContent=(r.p==='ink'||r.p==='bg')?'Couleur':LBL[r.p];s.onclick=e=>{const l=S.keys[r.p].map(k=>({p:r.p,k}));SEL=e.shiftKey?SEL.concat(l.filter(a=>!SEL.some(x=>x.k===a.k))):l;easeUI();toolsUI();drawTL()};d.append(s)}
  else{d.className='lay'+(V[r.L]?'':' off');const st=lay(r.L);
   const e=document.createElement('button');e.className='ib'+(st.off?'':' on');e.innerHTML=EYE;e.title=(st.off?'Afficher ':'Masquer ')+r.name;e.setAttribute('aria-label',e.title);e.setAttribute('aria-pressed',String(!st.off));e.onclick=()=>{st.off=!st.off;buildRows();changed()};
   const so=document.createElement('button');so.className='ib'+(st.solo?' on':'');so.textContent='S';so.title='Solo '+r.name;so.setAttribute('aria-label',so.title);so.setAttribute('aria-pressed',String(!!st.solo));so.onclick=()=>{st.solo=!st.solo;buildRows();changed()};
   const tw=document.createElement('button');tw.className='tw'+(TLX[r.L]?' open':'');tw.innerHTML='<i>▶</i>';const nm=document.createElement('span');nm.textContent=r.name;tw.append(nm);
   const n=PROPS[r.L].filter(isAnim).length;if(n){const c=document.createElement('small');c.style.cssText='color:var(--mute);font-weight:400';c.textContent=' · '+n;tw.append(c)}
   tw.setAttribute('aria-expanded',String(!!TLX[r.L]));tw.onclick=()=>{TLX[r.L]=!TLX[r.L];buildRows()};d.append(e,so,tw)}
  tlLeft.append(d)});
 for(const k in KB)KB[k]=KB[k].filter(b=>b.isConnected);
 sizeTL();updKB()}
function sizeTL(){const w=tlc.clientWidth||600,h=RU+rows.length*RH,dpr=devicePixelRatio||1;tlc.style.height=h+'px';tlc.width=Math.round(w*dpr);tlc.height=Math.round(h*dpr);drawTL()}
new ResizeObserver(()=>sizeTL()).observe($('tlTrack'));
const t2x=tm=>PX+tm/S.dur*((tlc.clientWidth||600)-2*PX),x2t=x=>cl((x-PX)/((tlc.clientWidth||600)-2*PX),0,1)*S.dur;
const probe=document.createElement('i');probe.style.display='none';document.body.append(probe);
const cssv=n=>{probe.style.color=`var(${n})`;return getComputedStyle(probe).color||'#888'};
function easeIcon(c,x,y,e){c.beginPath();if(e==='hold'){c.moveTo(x-5,y+4);c.lineTo(x+1,y+4);c.lineTo(x+1,y-4);c.lineTo(x+5,y-4)}else if(!e){c.moveTo(x-5,y+4);c.lineTo(x+5,y-4)}else{c.moveTo(x-5,y+4);c.bezierCurveTo(x-5+e[0]*10,y+4-e[1]*8,x-5+e[2]*10,y+4-e[3]*8,x+5,y-4)}c.stroke()}
function drawTL(){const dpr=devicePixelRatio||1,W=tlc.width/dpr,H=tlc.height/dpr,c=tx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
 const ink=cssv('--ink'),mute=cssv('--mute'),line=cssv('--line'),chip=cssv('--chip'),acc=cssv('--accT');
 // règle
 const pps=(W-2*PX)/S.dur,steps=[.04,.1,.2,.25,.5,1,2,5,10],st=steps.find(v=>v*pps>=56)||10;
 c.font='11px "IBM Plex Mono",monospace';c.textBaseline='middle';c.strokeStyle=line;c.fillStyle=mute;c.lineWidth=1;
 c.beginPath();c.moveTo(0,RU-.5);c.lineTo(W,RU-.5);c.stroke();
 for(let v=0;v<=S.dur+1e-6;v+=st){const x=Math.round(t2x(v))+.5;c.beginPath();c.moveTo(x,RU-8);c.lineTo(x,RU);c.stroke();c.fillText(fmtTC(v),Math.min(x+3,W-38),10)}
 for(let v=0;v<=S.dur+1e-6;v+=st/4){const x=Math.round(t2x(v))+.5;c.beginPath();c.moveTo(x,RU-4);c.lineTo(x,RU);c.stroke()}
 const V=vis(S);
 rows.forEach((r,i)=>{const y=RU+i*RH;if(!r.p){c.fillStyle=chip;c.fillRect(0,y,W,RH)}c.strokeStyle=line;c.beginPath();c.moveTo(0,y+RH-.5);c.lineTo(W,y+RH-.5);c.stroke();
  const cy=y+RH/2;c.globalAlpha=V[r.L]?1:.4;
  if(r.p){const a=S.keys[r.p];
   for(let j=0;j<a.length-1;j++){const x1=t2x(a[j].t),x2=t2x(a[j+1].t);c.strokeStyle=acc;c.globalAlpha=(V[r.L]?1:.4)*.5;c.lineWidth=2;c.beginPath();c.moveTo(x1,cy);c.lineTo(x2,cy);c.stroke();c.globalAlpha=V[r.L]?1:.4;
    if(x2-x1>28){const mx=(x1+x2)/2,sel=SEL.some(s=>s.k===a[j]);c.fillStyle=sel?acc:cssv('--panel');c.strokeStyle=acc;c.lineWidth=1.2;c.beginPath();c.roundRect(mx-9,cy-8,18,16,4);c.fill();c.stroke();c.strokeStyle=sel?'#fff':acc;c.lineWidth=1.5;easeIcon(c,mx,cy,a[j].e)}}
   a.forEach(k=>{const x=t2x(k.t),sel=SEL.some(s=>s.k===k);c.fillStyle=sel?acc:ink;c.strokeStyle=sel?'#fff':cssv('--panel');c.lineWidth=1.5;c.beginPath();c.moveTo(x,cy-7);c.lineTo(x+7,cy);c.lineTo(x,cy+7);c.lineTo(x-7,cy);c.closePath();c.fill();c.stroke()})}
  else{const ts=new Set();PROPS[r.L].filter(isAnim).forEach(p=>S.keys[p].forEach(k=>ts.add(Math.round(k.t*1000))));
   c.fillStyle=mute;ts.forEach(m=>{const x=t2x(m/1000);c.beginPath();c.moveTo(x,cy-5);c.lineTo(x+5,cy);c.lineTo(x,cy+5);c.lineTo(x-5,cy);c.fill()})}
  c.globalAlpha=1});
 if(MQ){c.fillStyle=acc;c.strokeStyle=acc;c.lineWidth=1;const x0=Math.min(MQ.x0,MQ.x1),y0=Math.min(MQ.y0,MQ.y1);c.globalAlpha=.12;c.fillRect(x0,y0,Math.abs(MQ.x1-MQ.x0),Math.abs(MQ.y1-MQ.y0));c.globalAlpha=1;c.strokeRect(x0+.5,y0+.5,Math.abs(MQ.x1-MQ.x0),Math.abs(MQ.y1-MQ.y0))}
 const px=Math.round(t2x(t*S.dur))+.5;c.strokeStyle=acc;c.lineWidth=1.5;c.beginPath();c.moveTo(px,0);c.lineTo(px,H);c.stroke();c.fillStyle=acc;c.beginPath();c.moveTo(px-6,0);c.lineTo(px+6,0);c.lineTo(px+6,8);c.lineTo(px,14);c.lineTo(px-6,8);c.fill()}
function hitTL(x,y){if(y<RU)return{type:'ruler'};const i=Math.floor((y-RU)/RH),r=rows[i];if(!r)return{type:'none'};const cy=RU+i*RH+RH/2;
 if(r.p){const a=S.keys[r.p];for(const k of a)if(Math.abs(t2x(k.t)-x)<=8&&Math.abs(y-cy)<=10)return{type:'key',p:r.p,k};
  for(let j=0;j<a.length-1;j++){const x1=t2x(a[j].t),x2=t2x(a[j+1].t);if(x2-x1>28&&Math.abs((x1+x2)/2-x)<=10)return{type:'ease',p:r.p,k:a[j]}}return{type:'track',r}}
 const hits=[];PROPS[r.L].filter(isAnim).forEach(p=>S.keys[p].forEach(k=>{if(Math.abs(t2x(k.t)-x)<=7)hits.push({p,k})}));
 return hits.length?{type:'lkeys',hits}:{type:'track',r}}
let drag=null;
tlc.addEventListener('pointerdown',e=>{const b=tlc.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,h=hitTL(x,y);tlc.setPointerCapture(e.pointerId);
 if(h.type==='key'||h.type==='lkeys'){const list=h.type==='key'?[{p:h.p,k:h.k}]:h.hits;const already=list.every(l=>SEL.some(s=>s.k===l.k));
  if(e.shiftKey){if(already)SEL=SEL.filter(s=>!list.some(l=>l.k===s.k));else SEL=SEL.concat(list)}else if(!already)SEL=list;
  drag={mode:'key',x0:x,orig:SEL.map(s=>s.k.t),moved:false};easeUI();toolsUI();drawTL()}
 else if(h.type==='ease'){SEL=[{p:h.p,k:h.k}];easeUI(true);toolsUI();drawTL()}
 else if(h.type==='ruler'){drag={mode:'scrub'};goTo(x2t(x)/S.dur)}
 else{drag={mode:'mq',x0:x,y0:y,x1:x,y1:y,add:e.shiftKey,base:SEL.slice(),moved:false}}});
tlc.addEventListener('pointermove',e=>{const b=tlc.getBoundingClientRect(),x=e.clientX-b.left;
 if(!drag){const h=hitTL(x,e.clientY-b.top);tlc.style.cursor=h.type==='key'||h.type==='lkeys'?'ew-resize':h.type==='ease'?'pointer':'default';return}
 if(drag.mode==='scrub'){goTo(x2t(x)/S.dur);return}
 if(drag.mode==='mq'){drag.x1=x;drag.y1=e.clientY-b.top;if(Math.hypot(drag.x1-drag.x0,drag.y1-drag.y0)>3)drag.moved=true;if(drag.moved){const f=inRect(drag);SEL=drag.add?drag.base.concat(f.filter(a=>!drag.base.some(s=>s.k===a.k))):f;MQ=drag;drawTL()}return}
 const dt=(x-drag.x0)/((tlc.clientWidth-2*PX)/S.dur);if(Math.abs(x-drag.x0)>2)drag.moved=true;
 SEL.forEach((s,i)=>{s.k.t=cl(snapT(drag.orig[i]+dt),0,S.dur)});new Set(SEL.map(s=>s.p)).forEach(sortK);draw();if(!playing)render(ctx,cv.width,cv.height,ES(t),t,false,SRC)});
tlc.addEventListener('pointerup',()=>{if(drag&&drag.mode==='key'&&drag.moved){dedupe();save();easeUI();syncAll()}
 if(drag&&drag.mode==='mq'){if(!drag.moved){if(!drag.add)SEL=[];goTo(x2t(drag.x0)/S.dur)}MQ=null;easeUI();toolsUI();drawTL()}
 if(drag&&drag.mode==='key')toolsUI();drag=null});
tlc.addEventListener('dblclick',e=>{const b=tlc.getBoundingClientRect(),h=hitTL(e.clientX-b.left,e.clientY-b.top);
 if(h.type==='key'){SEL=[{p:h.p,k:h.k}];drawTL();openPop(h.p,h.k,e.clientX,e.clientY);return}
 if(h.type==='track'&&h.r.p){goTo(x2t(e.clientX-b.left)/S.dur).then(()=>{toggleKey(h.r.p)})}});
let MQ=null,CLIP=null;
function inRect(d){const x0=Math.min(d.x0,d.x1),x1=Math.max(d.x0,d.x1),y0=Math.min(d.y0,d.y1),y1=Math.max(d.y0,d.y1),out=[];
 rows.forEach((r,i)=>{const cy=RU+i*RH+RH/2;if(cy<y0-8||cy>y1+8)return;const ps=r.p?[r.p]:(TLX[r.L]?[]:PROPS[r.L].filter(isAnim));
  ps.forEach(p=>S.keys[p].forEach(k=>{const x=t2x(k.t);if(x>=x0-6&&x<=x1+6&&!out.some(o=>o.k===k))out.push({p,k})}))});return out}
function allKeys(){const o=[];for(const p in S.keys||{})if(isAnim(p))S.keys[p].forEach(k=>o.push({p,k}));return o}
function selectAll(){SEL=allKeys();LAYERS.forEach(([L])=>{if(PROPS[L].some(isAnim))TLX[L]=true});buildRows();easeUI();toolsUI();tlMsg(SEL.length+' images clés sélectionnées')}
function jumpKey(dir){const now=t*S.dur,src=SEL.length?SEL.map(s=>s.p):Object.keys(S.keys||{}).filter(isAnim);let best=null;
 new Set(src).forEach(p=>S.keys[p].forEach(k=>{const d=(k.t-now)*dir;if(d>1e-4&&(best===null||d<best))best=d}));if(best!==null)goTo((now+best*dir)/S.dur)}
function copySel(){const m=Math.min(...SEL.map(s=>s.k.t));CLIP=SEL.map(s=>({p:s.p,dt:s.k.t-m,v:s.k.v,e:Array.isArray(s.k.e)?[...s.k.e]:s.k.e}));toolsUI();tlMsg(CLIP.length+' image(s) clé(s) copiée(s)')}
function pasteClip(){if(!CLIP)return;const base=nowT();SEL=[];S.keys=S.keys||{};
 CLIP.forEach(c=>{if(!isAnim(c.p))S.keys[c.p]=[];const tm=cl(snapT(base+c.dt),0,S.dur),a=S.keys[c.p];let k=a.find(x=>Math.abs(x.t-tm)<.5/fpsT());
  if(k){k.v=c.v;k.e=Array.isArray(c.e)?[...c.e]:c.e}else{k={t:tm,v:c.v,e:Array.isArray(c.e)?[...c.e]:c.e};a.push(k);sortK(c.p)}SEL.push({p:c.p,k});TLX[layerOf(c.p)]=true});
 buildRows();easeUI();changed();tlMsg('Collé à '+fmtTC(base))}
const revE=e=>Array.isArray(e)?[+(1-e[2]).toFixed(3),+(1-e[3]).toFixed(3),+(1-e[0]).toFixed(3),+(1-e[1]).toFixed(3)]:e;
function groups(){const g={};SEL.forEach(s=>(g[s.p]=g[s.p]||[]).push(s.k));for(const p in g)g[p].sort((a,b)=>a.t-b.t);return g}
function reverseSel(){const g=groups(),all=SEL.map(s=>s.k.t),mn=Math.min(...all),mx=Math.max(...all);let n=0;
 for(const p in g){const ks=g[p];if(ks.length<2)continue;n++;const segE=ks.slice(0,-1).map(k=>k.e),lastE=ks[ks.length-1].e;
  ks.forEach(k=>k.t=+(mn+mx-k.t).toFixed(5));for(let i=0;i<ks.length-1;i++)ks[i+1].e=revE(segE[i]);ks[0].e=lastE;sortK(p)}
 if(!n){tlMsg('Sélectionne au moins 2 images clés d\'une même propriété');return}changed();easeUI();tlMsg('Images clés inversées')}
function pingPong(){const g=groups(),all=SEL.map(s=>s.k.t),mx=Math.max(...all),mn=Math.min(...all);let n=0,end=mx;
 for(const p in g){const ks=g[p];if(ks.length<2)continue;n++;const a=S.keys[p],L=ks.length;
  ks[L-1].e=revE(ks[L-2].e);
  for(let i=L-2;i>=0;i--){const tm=+(2*mx-ks[i].t).toFixed(5);end=Math.max(end,tm);const e=i>0?revE(ks[i-1].e):null;let k=a.find(x=>Math.abs(x.t-tm)<1e-4);
   if(k){k.v=ks[i].v;k.e=e}else{k={t:tm,v:ks[i].v,e};a.push(k)}SEL.push({p,k})}sortK(p)}
 if(!n){tlMsg('Sélectionne au moins 2 images clés d\'une même propriété');return}
 if(end>S.dur+1e-6){S.dur=+end.toFixed(3);tlMsg('Aller-retour créé · durée portée à '+S.dur.toFixed(2)+' s')}else tlMsg('Aller-retour créé');changed();easeUI()}
// éditeur de valeur d'une image clé
function parseT(v){v=String(v).trim().replace(',','.');if(v.includes(':')){const[a,b]=v.split(':');return(+a||0)+(+b||0)/fpsT()}return parseFloat(v)}
function closePop(){$('kpop').hidden=true}
function openPop(p,k,cx,cy){const el=$('kpop'),col=COLK.has(p);
 el.innerHTML=`<h4>${(col?(p==='ink'?'Couleur forme':'Couleur fond'):LBL[p]).replace(/</g,'&lt;')}</h4>
 <div class="r"><label for="kp-v">Valeur</label><div class="r2">${col?'<input type="color" id="kp-c">':''}<input type="text" id="kp-v" inputmode="${col?'text':'decimal'}"></div></div>
 <div class="r"><label for="kp-t">Temps</label><input type="text" id="kp-t"></div>
 <div class="ok"><button class="btn" id="kp-x">Annuler</button><button class="btn pri" id="kp-ok">OK</button></div>`;
 const v=$('kp-v'),tt=$('kp-t');v.value=col?k.v:toUI(p,k.v).toFixed(3).replace(/\.?0+$/,'');tt.value=fmtTC(k.t);if(col){$('kp-c').value=k.v;$('kp-c').oninput=()=>v.value=$('kp-c').value}
 el.hidden=false;const w=el.offsetWidth,h=el.offsetHeight;el.style.left=cl(cx-w/2,8,innerWidth-w-8)+'px';el.style.top=(cy-h-14>8?cy-h-14:cy+14)+'px';
 const ok=()=>{if(col){const c=parseHex(v.value);if(c)k.v=c}else{const n=parseFloat(v.value.replace(',','.'));if(isFinite(n))k.v=fixVal(p,fromUI(p,n))}
  const nt=parseT(tt.value);if(isFinite(nt))k.t=cl(snapT(nt),0,S.dur);sortK(p);SEL=[{p,k}];dedupe();closePop();changed();easeUI()};
 $('kp-ok').onclick=ok;$('kp-x').onclick=closePop;[v,tt].forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')ok();if(e.key==='Escape')closePop()});setTimeout(()=>{v.focus();v.select()},0)}
document.addEventListener('pointerdown',e=>{const k=$('kpop');if(!k.hidden&&!k.contains(e.target))closePop()});
// barre d'outils de la timeline
const TI={undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',paste:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6"/>',rev:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',pp:'<path d="M3 17 9 7l6 10 6-10"/>',del:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'};
const TOOLS=[['undo','Annuler (⌘Z)',undo,''],['redo','Rétablir (⇧⌘Z)',redo,''],['copy','Copier les images clés (⌘C)',copySel,''],['paste','Coller à la tête de lecture (⌘V)',pasteClip,''],['rev','Inverser le sens des images clés sélectionnées',reverseSel,'Inverser'],['pp','Aller-retour : ajoute la copie inversée à la suite',pingPong,'Aller-retour'],['del','Supprimer (Suppr)',()=>delSel(),'']];
$('tools').innerHTML=TOOLS.map(([k,l,,txt])=>`<button class="tbtn" data-k="${k}" title="${l}" aria-label="${l}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${TI[k]}</svg>${txt}</button>`).join('');
$('tools').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;TOOLS.find(x=>x[0]===b.dataset.k)[2]()};
function toolsUI(){const en={undo:HI>0,redo:HI<HIST.length-1,copy:SEL.length>0,paste:!!CLIP,rev:SEL.length>1,pp:SEL.length>1,del:SEL.length>0};$('tools').querySelectorAll('button').forEach(b=>b.disabled=!en[b.dataset.k])}
let tmT=0;function tlMsg(m){const el=$('tlMsg');el.textContent=m;clearTimeout(tmT);tmT=setTimeout(()=>el.textContent='',2500)}
function dedupe(){new Set(SEL.map(s=>s.p)).forEach(p=>{const a=S.keys[p];if(!a)return;for(let i=a.length-1;i>0;i--)if(Math.abs(a[i].t-a[i-1].t)<1e-4){const drop=SEL.some(s=>s.k===a[i])?a[i-1]:a[i];a.splice(a.indexOf(drop),1)}})}
function delSel(){if(!SEL.length)return;SEL.forEach(({p,k})=>{const a=S.keys[p];if(!a)return;const i=a.indexOf(k);if(i>=0)a.splice(i,1);if(!a.length){S[p]=k.v;delete S.keys[p]}});SEL=[];buildRows();easeUI();toolsUI();changed()}
// panneau easing
function segs(){return SEL.filter(({p,k})=>{const a=S.keys[p];return a&&a.indexOf(k)<a.length-1})}
function applyEase(e){segs().forEach(s=>{s.k.e=e?(e==='hold'?'hold':[...e]):null});save();easeUI();drawTL();if(!playing)draw()}
function easeUI(flash){const el=$('ease'),sg=segs(),on=sg.length>0;
 const s0=sg[0],a=on?S.keys[s0.p]:null,nx=on?a[a.indexOf(s0.k)+1]:null,e=on?s0.k.e:null,cur=!on?'':e==='hold'?'hold':e?EASES.find(x=>Array.isArray(x[2])&&x[2].every((v,i)=>Math.abs(v-e[i])<1e-3))?.[0]:'lin';
 const sub=on?(sg.length>1?sg.length+' segments':LBL[s0.p].replace(/</g,'&lt;')+' · '+fmtTC(s0.k.t)+' → '+fmtTC(nx.t)):(SEL.length?'Dernière image clé : pas de segment après elle.':'Clique le bouton entre deux images clés, ou sélectionne-en une.');
 el.innerHTML=`<h3>Easing</h3><div class="sub">${sub}</div><div class="${on?'':'dis'}">
 <div class="ez">${EASES.map(([k,l])=>`<button data-k="${k}" class="${cur===k?'on':''}">${l}</button>`).join('')}</div>
 <svg class="cv" viewBox="-20 -45 140 165" id="ezc"></svg>
 <div class="nums">${['x1','y1','x2','y2'].map((n,i)=>`<input aria-label="${n}" data-i="${i}" value="${Array.isArray(e)?e[i]:[0,0,1,1][i]}">`).join('')}</div></div>`;
 if(flash){el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
 el.querySelector('.ez').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const E=EASES.find(x=>x[0]===b.dataset.k);applyEase(E[2])};
 el.querySelectorAll('.nums input').forEach(inp=>inp.onchange=()=>{const v=[...el.querySelectorAll('.nums input')].map(x=>parseFloat(x.value.replace(',','.')));if(v.every(isFinite)){v[0]=cl(v[0]);v[2]=cl(v[2]);applyEase(v)}});
 drawCurve()}
function drawCurve(){const svg=$('ezc');if(!svg)return;const sg=segs();let e=sg.length?sg[0].k.e:null;const hold=e==='hold';if(!Array.isArray(e))e=[0,0,1,1];
 const X=v=>v*100,Y=v=>100-v*100;let d=`M0 100`;if(hold)d+=' L100 100 L100 0';else d+=` C${X(e[0])} ${Y(e[1])} ${X(e[2])} ${Y(e[3])} 100 0`;
 svg.innerHTML=`<rect x="0" y="0" width="100" height="100" fill="none" stroke="var(--line)"/><path d="M0 100 L100 0" stroke="var(--line)" stroke-dasharray="3 3"/>
 ${hold?'':`<path d="M0 100 L${X(e[0])} ${Y(e[1])}M100 0 L${X(e[2])} ${Y(e[3])}" stroke="var(--mute)"/>`}<path d="${d}" fill="none" stroke="var(--accT)" stroke-width="2.5"/>
 ${hold?'':`<circle data-h="0" cx="${X(e[0])}" cy="${Y(e[1])}" r="6" fill="var(--accT)" style="cursor:grab"/><circle data-h="1" cx="${X(e[2])}" cy="${Y(e[3])}" r="6" fill="var(--accT)" style="cursor:grab"/>`}
 <text x="0" y="114" font-size="9" fill="var(--mute)">temps →</text>`;
 svg.onpointerdown=ev=>{const h=ev.target.dataset&&ev.target.dataset.h;if(h===undefined)return;svg.setPointerCapture(ev.pointerId);
  const mv=m=>{const p=svg.createSVGPoint();p.x=m.clientX;p.y=m.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());const v=Array.isArray(sg[0].k.e)?[...sg[0].k.e]:[0,0,1,1];
   v[h*2]=+cl(q.x/100).toFixed(3);v[h*2+1]=+cl((100-q.y)/100,-.5,1.5).toFixed(3);segs().forEach(s=>s.k.e=[...v]);drawCurve();const n=$('ease').querySelectorAll('.nums input');v.forEach((x,i)=>n[i]&&(n[i].value=x));drawTL();if(!playing)draw()};
  const up=()=>{svg.removeEventListener('pointermove',mv);svg.removeEventListener('pointerup',up);save();easeUI()};svg.addEventListener('pointermove',mv);svg.addEventListener('pointerup',up)}}
// hauteur et masquage de la timeline
const TLMIN=90,tlEl=$('tl'),tlBody=$('tlBody'),tlSize=$('tlSize');
// hauteur maximale : l'aperçu garde toujours sa hauteur minimale
const tlMax=()=>{const v=document.querySelector('.view');return Math.max(TLMIN,Math.floor(tlBody.offsetHeight+v.offsetHeight-parseFloat(getComputedStyle(v).minHeight)))};
function applyTL(){const sized=TLP.h>0;tlEl.classList.toggle('closed',!!TLP.hide);tlEl.classList.toggle('sized',sized);
 if(sized&&!TLP.hide){tlEl.style.setProperty('--tl-h',TLMIN+'px');tlEl.style.setProperty('--tl-h',cl(TLP.h,TLMIN,tlMax())+'px')}
 const b=$('tlHideB');b.title=(TLP.hide?'Afficher':'Masquer')+' la timeline (H)';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',String(!TLP.hide));
 tlSize.setAttribute('aria-valuemin',0);tlSize.setAttribute('aria-valuemax',tlMax());tlSize.setAttribute('aria-valuenow',tlBody.offsetHeight)}
// la sélection est vidée au masquage : Suppr ne doit pas effacer des clés invisibles
function hideTL(v){if(v&&SEL.length){SEL=[];easeUI();toolsUI();drawTL()}TLP.hide=v;applyTL();saveTLP()}
// sous la moitié du minimum, la timeline se masque ; en remontant, elle réapparaît
function resizeTL(h){if(h<TLMIN/2){if(!TLP.hide)hideTL(true);return}TLP.hide=false;TLP.h=Math.round(cl(h,TLMIN,tlMax()));applyTL()}
$('tlHideB').onclick=()=>hideTL(!TLP.hide);
tlSize.onpointerdown=e=>{if(e.button)return;const y=e.clientY,h=tlBody.offsetHeight,h0=TLP.h;let moved=false;tlSize.setPointerCapture(e.pointerId);tlSize.classList.add('drag');
 tlSize.onpointermove=m=>{if(!moved&&Math.abs(m.clientY-y)<3)return;moved=true;resizeTL(h+y-m.clientY)};
 tlSize.onlostpointercapture=()=>{tlSize.onpointermove=tlSize.onlostpointercapture=null;tlSize.classList.remove('drag');if(TLP.hide)TLP.h=h0;saveTLP()}};
tlSize.ondblclick=()=>{TLP.h=0;hideTL(false)};
tlSize.onkeydown=e=>{const d=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;if(!d)return;e.preventDefault();
 if(TLP.hide){if(d>0)hideTL(false);return}
 const h=tlBody.offsetHeight;if(d<0&&h<=TLMIN)hideTL(true);else{resizeTL(Math.max(TLMIN,h+d*(e.shiftKey?60:20)));saveTLP()}};
addEventListener('resize',applyTL);applyTL();
// propriétés de la timeline
$('tlPropsB').onclick=()=>{const p=$('tlPanel');p.hidden=!p.hidden;$('tlPropsB').setAttribute('aria-expanded',String(!p.hidden))};
document.addEventListener('pointerdown',e=>{const p=$('tlPanel');if(!p.hidden&&!p.contains(e.target)&&!$('tlPropsB').contains(e.target)){p.hidden=true;$('tlPropsB').setAttribute('aria-expanded','false')}});
$('tl-snap').onchange=e=>{TLP.snap=e.target.checked;saveTLP()};$('tl-loop').onchange=e=>{TLP.loop=e.target.checked;saveTLP()};
$('tl-fps').onchange=e=>{EX.fps=+e.target.value;saveEX();exUI();draw()};
syncers.push(()=>{$('tl-snap').checked=TLP.snap;$('tl-loop').checked=TLP.loop;if(typeof EX!=='undefined')$('tl-fps').value=EX.fps});

// fichiers & préréglages
const pr=$('presets'),fl=$('files');
function tile(host,name,onSel,onDel,onRename){const d=document.createElement('div');d.className='tile';const b=document.createElement('button');b.setAttribute('aria-label',name);const c=document.createElement('canvas');c.width=272;c.height=152;b.append(c);b.onclick=onSel;
 const l=document.createElement('span');l.className='lb';l.textContent=name;d.append(b,l);
 if(onRename){l.title='Double-clic pour renommer';const edit=()=>{const i=document.createElement('input');i.value=l.textContent;i.setAttribute('aria-label','Nom du fichier');l.textContent='';l.append(i);i.focus();i.select();
   const done=ok=>{const v=i.value.trim();if(ok&&v)onRename(v);l.textContent=ok&&v?v:name};i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')done(true);if(e.key==='Escape')done(false)};i.onblur=()=>done(true)};
  l.ondblclick=edit;b.ondblclick=edit;d.edit=edit}
 if(onDel){const x=document.createElement('button');x.className='x';x.textContent='×';x.setAttribute('aria-label','Supprimer '+name);x.onclick=onDel;d.append(x)}host.append(d);return{b,c,d}}
let PHID=(()=>{try{return JSON.parse(localStorage.getItem('ascii-preset-hidden')||'[]').map(n=>n==='Trou'?'Vide':n)}catch(e){return[]}})();
function buildPresets(){pr.innerHTML='';PRESETS.forEach((p,i)=>{p.b=null;if(PHID.includes(p.name))return;const{b,c}=tile(pr,p.name,()=>activate('preset',i),()=>{PHID.push(p.name);try{localStorage.setItem('ascii-preset-hidden',JSON.stringify(PHID))}catch(e){}buildPresets();if(cur.k==='preset'&&cur.i===i)activate('file',0);else markTiles()});p.b=b;p.c=c});
 if(PHID.length){const r=document.createElement('button');r.className='restore';r.textContent='↺ Rétablir les préréglages';r.onclick=()=>{PHID=[];try{localStorage.removeItem('ascii-preset-hidden')}catch(e){}buildPresets();markTiles()};pr.append(r)}
 presetThumbs()}
function thumbS(s){const o=structuredClone(s);o.fs=o.fs*1.6;return o}
function presetThumbs(){PRESETS.forEach(p=>p.c&&p.b&&render(p.c.getContext('2d'),272,152,thumbS(mkS(p.s)),.15))}
function fileThumb(i){const f=FILES[i];if(f&&f.c)render(f.c.getContext('2d'),272,152,thumbS(evalState(f.s,.15*f.s.dur)),.15,false,f.src)}
const persistFiles=()=>{try{localStorage.setItem('ascii-files',JSON.stringify(FILES.map(f=>({name:f.name,s:f.s}))))}catch(e){}};
function buildFiles(){fl.innerHTML='';FILES.forEach((f,i)=>{const{b,c,d}=tile(fl,f.name,()=>activate('file',i),FILES.length>1?()=>delFile(i):null,v=>{f.name=v;persistFiles();markTiles();exUI()});f.b=b;f.c=c;f.d=d;fileThumb(i)});
 const a=document.createElement('button');a.className='add';a.innerHTML='<span><b>+</b>Nouveau<br>fichier</span>';a.title='Garder l\'état actuel dans un nouveau fichier';a.onclick=addFile;fl.append(a);markTiles()}
function markTiles(){FILES.forEach((f,i)=>f.b.classList.toggle('on',cur.k==='file'&&cur.i===i));PRESETS.forEach((p,i)=>p.b&&p.b.classList.toggle('on',cur.k==='preset'&&cur.i===i));
 $('hint').textContent=cur.k==='file'?'Tes modifications sont gardées dans « '+FILES[cur.i].name+' » (double-clic sur un nom pour le renommer).':'Exploration de « '+PRESETS[cur.i].name+' » — rien n\'est gardé. Clique + pour en faire un fichier.'}
function activate(k,i){allSrc().forEach(x=>x.pause());cur={k,i};
 if(k==='file'){S=FILES[i].s;SRC=FILES[i].src}else{S=mkS(PRESETS[i].s);SRC=noSrc()}
 SEL=[];closePop();markTiles();buildRows();easeUI();changed();resetHist();toolsUI();buildLib();restoreSign()}
function addFile(){let n=FILES.length+1;while(FILES.some(f=>f.name==='Fichier '+n))n++;
 FILES.push({name:'Fichier '+n,s:structuredClone(S),src:{...SRC}});buildFiles();activate('file',FILES.length-1);const f=FILES[FILES.length-1];f.d&&f.d.edit&&f.d.edit()}
function delFile(i){const f=FILES[i];Object.values(f.src).forEach(x=>x&&x.pause());FILES.splice(i,1);
 let j=cur.k==='file'?(cur.i>i?cur.i-1:cur.i===i?Math.max(0,i-1):cur.i):-1;buildFiles();persistFiles();if(j>=0)activate('file',j);else markTiles()}

// export
function msg(m){$('msg').textContent=m}
function give(name,data){const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);msg('Téléchargé : '+name)}
const EXD={q:'1080',fmt:'mp4',fps:30,crf:'',alpha:false,loops:1,name:''};
function EXfps(){return EX.fps}
let EX=(()=>{try{return Object.assign({},EXD,JSON.parse(localStorage.getItem('ascii-export')||'{}'))}catch(e){return{...EXD}}})();
const saveEX=()=>{try{localStorage.setItem('ascii-export',JSON.stringify(EX))}catch(e){}};
const outDims=()=>{const[w,h]=FMT[S.fmt],k=EX.q==='4k'?2:1;return[w*k,h*k]};
const off=()=>{const[w,h]=outDims();const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const defName=()=>cur.k==='file'?FILES[cur.i].name:'ascii-'+S.shape+'-'+(S.mode==='trou'?'vide':S.mode);
const baseName=()=>(EX.name.trim()||defName()).replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'ascii';
async function frameAt(x,c,tt,txt){await seekAll(tt);return render(x,c.width,c.height,ES(tt),tt,txt,SRC)}
function pill(id,items,key){const el=$(id);el.innerHTML=items.map(([k,l])=>`<button data-k="${k}">${l}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;EX[key]=b.dataset.k;saveEX();exUI()}}
pill('e-q',[['1080','1080p'],['4k','4K']],'q');
pill('e-fmt',[['mp4','MP4'],['webm','WebM'],['webp','WebP animé'],['png','Séquence PNG']],'fmt');
$('e-fps').onchange=e=>{EX.fps=+e.target.value;saveEX();exUI();syncAll();draw()};
$('e-crf').oninput=e=>{EX.crf=e.target.value;saveEX();exUI()};
$('e-alpha').onchange=e=>{EX.alpha=e.target.checked;saveEX();exUI()};
$('e-loops').oninput=e=>{EX.loops=Math.max(1,Math.min(20,+e.target.value||1));saveEX();exUI()};
$('e-name').oninput=e=>{EX.name=e.target.value;saveEX()};
function exUI(){$('e-q').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===EX.q));$('e-fmt').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===EX.fmt));
 $('e-fps').value=EX.fps;if(document.activeElement!==$('e-crf'))$('e-crf').value=EX.crf;$('e-alpha').checked=EX.alpha;$('e-loops').value=EX.loops;$('e-name').value=EX.name;$('e-name').placeholder=defName();
 $('e-alphaW').hidden=!(EX.fmt==='webm'||EX.fmt==='webp');
 const[w,h]=outDims(),N=Math.max(1,Math.round(S.dur*EX.fps))*EX.loops;
 $('e-sum').textContent=`${w}×${h} · ${EX.fps} i/s · ${N} images · ${(N/EX.fps).toFixed(2)} s`;
 $('e-go').textContent=`Rendre ${EX.q==='4k'?'4K':'1080p'} ${{png:'PNG',webp:'WebP animé'}[EX.fmt]||EX.fmt.toUpperCase()}`}
let busy=false,stop=false;
async function job(fn){if(busy)return;busy=true;stop=false;const was=playing;setPlay(false);$('e-go').disabled=true;
 try{await fn()}catch(e){msg('Erreur : '+(e.message||e))}
 busy=false;$('e-go').disabled=false;$('e-prog').hidden=true;await seekAll(t);draw();if(was)setPlay(true)}
function prog(f,n,t1){const el=(performance.now()-t1)/1000,left=f?el/f*(n-f):0;$('e-prog').hidden=false;$('e-bar').style.width=(f/n*100)+'%';$('e-pt').textContent=`${f}/${n} · ${left.toFixed(0)} s restantes`}
$('e-stop').onclick=()=>{stop=true};
const libs={mp4:['vendor/mp4-muxer.js','Mp4Muxer'],webm:['vendor/webm-muxer.js','WebMMuxer']};
async function pickCodec(fmt,w,h,fps,alpha,quant){
 const list=fmt==='mp4'?['avc1.640034','avc1.640033','avc1.4d0034','avc1.640028','avc1.4d0028','avc1.42e034','avc1.42e028']
  :['vp09.00.51.08','vp09.00.41.08','vp09.00.31.08','vp09.00.10.08','vp8','av01.0.12M.08','av01.0.08M.08'];
 for(const codec of list){
  const base={codec,width:w,height:h,framerate:fps,bitrate:Math.round(w*h*fps*.25)};if(fmt==='mp4')base.avc={format:'avc'};
  if(alpha)base.alpha='keep';
  const variants=[{...base,latencyMode:'quality',bitrateMode:quant?'quantizer':'variable'},{...base,bitrateMode:quant?'quantizer':'variable'},{...base},{...base,hardwareAcceleration:'prefer-software'},{...base,hardwareAcceleration:'prefer-hardware'}];
  for(const cfg of variants){if(quant&&cfg.bitrateMode!=='quantizer')continue;
   try{const r=await VideoEncoder.isConfigSupported(cfg);if(r.supported)return cfg}catch(e){}}}
 return null}
function opaque(x,c){x.globalCompositeOperation='destination-over';x.fillStyle=S.bgMode==='transparent'||S.bgA===0?'#000':S.bg;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='source-over'}
// WebP animé : assemble des WebP fixes (VP8/VP8L/ALPH) dans un conteneur ANIM/ANMF
function webpAnim(frames,W,H,fps,alpha){const parts=[];let size=4;
 const u24=n=>[n&255,n>>8&255,n>>16&255],u32=n=>[n&255,n>>8&255,n>>16&255,n>>>24&255],str=s=>[...s].map(ch=>ch.charCodeAt(0));
 const chunk=(id,data)=>{const pad=data.length&1;const h=new Uint8Array([...str(id),...u32(data.length)]);parts.push(h,data);if(pad)parts.push(new Uint8Array(1));size+=8+data.length+pad};
 chunk('VP8X',new Uint8Array([(alpha?0x10:0)|0x02,0,0,0,...u24(W-1),...u24(H-1)]));
 chunk('ANIM',new Uint8Array([0,0,0,0,0,0]));
 frames.forEach((b,i)=>{const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),sub=[];let o=12;
  while(o+8<=b.length){const id=String.fromCharCode(b[o],b[o+1],b[o+2],b[o+3]),sz=dv.getUint32(o+4,true);if(id==='ALPH'||id==='VP8 '||id==='VP8L')sub.push(b.subarray(o,o+8+sz+(sz&1)));o+=8+sz+(sz&1)}
  const d=Math.round((i+1)*1000/fps)-Math.round(i*1000/fps),hdr=[...u24(0),...u24(0),...u24(W-1),...u24(H-1),...u24(d),0x02];
  const len=hdr.length+sub.reduce((a,x)=>a+x.length,0),data=new Uint8Array(len);data.set(hdr,0);let p=hdr.length;sub.forEach(x=>{data.set(x,p);p+=x.length});chunk('ANMF',data)});
 return new Blob([new Uint8Array([...str('RIFF'),...u32(size),...str('WEBP')]),...parts],{type:'image/webp'})}
const muxCodec=c=>c.startsWith('vp8')?'V_VP8':c.startsWith('av01')?'V_AV1':'V_VP9';
$('e-go').onclick=()=>job(async()=>{
 const fps=EX.fps,N=Math.max(1,Math.round(S.dur*fps)),total=N*EX.loops,c=off(),x=c.getContext('2d'),name=baseName(),t1=performance.now();
 if(EX.fmt==='png'){if(!window.JSZip)throw new Error('bibliothèque zip non chargée');const z=new JSZip();
  for(let f=0;f<total&&!stop;f++){await frameAt(x,c,(f%N)/N);const b=await new Promise(r=>c.toBlob(r,'image/png'));z.file(`${name}_${String(f).padStart(4,'0')}.png`,b);prog(f+1,total,t1)}
  if(stop){msg('Rendu annulé.');return}msg('Compression…');await give(`${name}_${fps}fps.zip`,await z.generateAsync({type:'blob'}));return}
 if(EX.fmt==='webp'){const fr=[],q=EX.crf===''?.92:cl(1-(+EX.crf)/51*.9,.1,1);
  for(let f=0;f<total&&!stop;f++){await frameAt(x,c,(f%N)/N);if(!EX.alpha)opaque(x,c);const b=await new Promise(r=>c.toBlob(r,'image/webp',q));
   if(!b||b.type!=='image/webp')throw new Error('ce navigateur ne sait pas encoder le WebP (essaie Chrome ou Edge)');fr.push(new Uint8Array(await b.arrayBuffer()));prog(f+1,total,t1)}
  if(stop){msg('Rendu annulé.');return}msg('Assemblage…');await give(`${name}.webp`,webpAnim(fr,c.width,c.height,fps,EX.alpha));return}
 if(!window.VideoEncoder)throw new Error('ce navigateur ne sait pas encoder la vidéo (essaie Chrome ou Edge)');
 const[url,g]=libs[EX.fmt];if(!window[g])await loadScript(url);
 const crf=EX.crf===''?null:Math.max(0,Math.min(51,+EX.crf));let alpha=EX.fmt==='webm'&&EX.alpha;
 let quant=crf!==null,note=[];msg('Recherche d\'un encodeur…');
 let cfg=await pickCodec(EX.fmt,c.width,c.height,fps,alpha,quant);
 if(!cfg&&quant){cfg=await pickCodec(EX.fmt,c.width,c.height,fps,alpha,false);if(cfg){quant=false;note.push('CRF non pris en charge ici, débit automatique')}}
 if(!cfg&&alpha){cfg=await pickCodec(EX.fmt,c.width,c.height,fps,false,false);if(cfg){alpha=false;quant=false;note.push('transparence WebM non prise en charge ici, fond opaque')}}
 if(!cfg)throw new Error(`aucun encodeur ${EX.fmt.toUpperCase()} disponible dans ce navigateur (${c.width}×${c.height}). Essaie MP4 ou la séquence PNG, ou ouvre la page dans Chrome.`);
 const M=window[g],target=new M.ArrayBufferTarget();
 const mux=EX.fmt==='mp4'?new M.Muxer({target,video:{codec:'avc',width:c.width,height:c.height,frameRate:fps},fastStart:'in-memory'})
  :new M.Muxer({target,video:{codec:muxCodec(cfg.codec),width:c.width,height:c.height,frameRate:fps,alpha}});
 let err=null;const enc=new VideoEncoder({output:(ch,m)=>mux.addVideoChunk(ch,m),error:e=>err=e});enc.configure(cfg);
 const q=crf===null?0:EX.fmt==='mp4'?crf:Math.round(crf*63/51),us=1e6/fps;
 for(let f=0;f<total&&!stop;f++){if(err)throw err;
  await frameAt(x,c,(f%N)/N);
  if(EX.fmt==='mp4'||!alpha)opaque(x,c);
  const fr=new VideoFrame(c,{timestamp:Math.round(f*us),duration:Math.round(us)}),o={keyFrame:f%(fps*2)===0};
  if(quant)o[EX.fmt==='mp4'?'avc':cfg.codec.startsWith('vp8')?'vp8':cfg.codec.startsWith('av01')?'av1':'vp9']={quantizer:cfg.codec.startsWith('av01')?q:q};
  enc.encode(fr,o);fr.close();while(enc.encodeQueueSize>4)await new Promise(r=>setTimeout(r,4));prog(f+1,total,t1)}
 await enc.flush();enc.close();if(err)throw err;if(stop){msg('Rendu annulé.');return}
 mux.finalize();await give(`${name}.${EX.fmt}`,new Blob([target.buffer]));
 if(note.length)msg($('msg').textContent+' — '+note.join(' ; ')+'.')});
$('xPng').onclick=()=>job(async()=>{const c=off();await frameAt(c.getContext('2d'),c,t);const b=await new Promise(r=>c.toBlob(r,'image/png'));await give(baseName()+'.png',b)});
$('xTxt').onclick=()=>job(async()=>{const c=off();await give(baseName()+'.txt',await frameAt(c.getContext('2d'),c,t,true))});
$('xCopy').onclick=async()=>{const c=off();const txt=render(c.getContext('2d'),c.width,c.height,ES(t),t,true,SRC);try{await navigator.clipboard.writeText(txt);msg('Texte copié.')}catch(e){msg('Copie refusée par le navigateur.')}};

// projet : tous les fichiers, signes, images et sujets dans un seul .atelier (zip : projet.json + médias)
const PROJ_V=1,ID_RE=/^[\w-]{1,40}$/;
const pjMsg=m=>{msg(m);tlMsg(m)};
let pjBusy=false;
async function pjRun(fn){if(pjBusy||busy)return;pjBusy=true;$('pSave').disabled=$('fProj').disabled=true;
 try{await fn()}catch(e){pjMsg('Projet : '+(e.message||e))}
 pjBusy=false;$('pSave').disabled=$('fProj').disabled=false}
const saveProject=()=>pjRun(async()=>{if(!window.JSZip)throw new Error('bibliothèque zip non chargée');
 document.activeElement&&document.activeElement.blur();pjMsg('Enregistrement du projet…');
 const z=new JSZip(),media=new Map(),signs=[];let n=0;
 const addFiles=async list=>{const out=[];for(const f of list){const b=f.blob||f,path=`medias/${n++}`;
   let data;try{data=await b.arrayBuffer()}catch(e){throw new Error(`« ${f.name} » est illisible (déplacé ou modifié ?), réimporte-le puis recommence`)}
   z.file(path,data);out.push({name:f.name,type:f.type||b.type||'',path})}return out};
 const srcRef=async s=>{if(!s||!s.files)return null;if(!media.has(s))media.set(s,await addFiles(s.files));return media.get(s)};
 for(const e of LIB)signs.push({id:e.id,at:e.at,name:e.name,kind:e.kind,thumb:e.thumb,files:await addFiles(e.files)});
 const files=[];
 for(const f of FILES){const g=f.src.sign,id=f.s.signId;
  // signe encore utilisé mais retiré de la bibliothèque
  if(g&&g.files&&id&&!signs.some(e=>e.id===id))signs.push({id,at:Date.now(),name:g.files[0].name.replace(/\.[^.]+$/,''),kind:g.kind,thumb:thumbOf(g.frame()),files:await addFiles(g.files)});
  files.push({name:f.name,s:f.s,bg:await srcRef(f.src.bg),fg:await srcRef(f.src.fg)})}
 z.file('projet.json',JSON.stringify({app:'atelier-ascii',version:PROJ_V,date:new Date().toISOString(),fps:EX.fps,current:cur.k==='file'?cur.i:0,palettes:PALS,files,signs}));
 const name=(FILES[cur.k==='file'?cur.i:0].name.replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'projet')+'.atelier';
 give(name,await z.generateAsync({type:'blob',mimeType:'application/octet-stream'}));pjMsg('Projet enregistré : '+name)});
// ne garde d'un état lu dans un fichier que des valeurs connues et du bon type
function cleanS(o){const s=mkS(),num=v=>typeof v==='number'&&isFinite(v);o=o&&typeof o==='object'?o:{};
 for(const k in DEF){const v=o[k];if(k==='keys'||k==='anims'||k==='layers')continue;
  if(COLK.has(k)){const c=parseHex(v);if(c)s[k]=c}else if(typeof DEF[k]==='number'?num(v):typeof v==='string')s[k]=v}
 const A=o.anims||{};s.anims={};ANIMS.forEach(([k])=>{if(A[k])s.anims[k]=true});
 const L=o.layers||{};LAYERS.forEach(([k])=>{if(L[k])s.layers[k]={off:!!L[k].off,solo:!!L[k].solo}});
 for(const k of Object.values(PROPS).flat()){const a=o.keys&&o.keys[k];if(!Array.isArray(a))continue;
  const r=a.filter(x=>x&&num(x.t)).map(x=>({t:x.t,v:COLK.has(k)?parseHex(x.v):num(x.v)?x.v:null,e:x.e==='hold'?'hold':Array.isArray(x.e)&&x.e.length===4&&x.e.every(num)?[...x.e]:null})).filter(x=>x.v!==null).sort((p,q)=>p.t-q.t);
  if(r.length)s.keys[k]=r}
 if(!FMT[s.fmt])s.fmt=DEF.fmt;if(s.shape!=='croix'&&!SH.some(([k])=>k===s.shape))s.shape=DEF.shape;if(!MODES.some(([k])=>k===s.mode))s.mode=DEF.mode;
 if(!['color','transparent','photo','ascii'].includes(s.bgMode))s.bgMode='color';if(!['auto','clair','sombre'].includes(s.bgKey))s.bgKey='auto';
 s.dur=cl(s.dur,.1,600);s.fs=cl(s.fs,4,200);s.lh=cl(s.lh,.5,10);s.ls=cl(s.ls,-80,1000);if(!['haut','centre','bas'].includes(s.lhO))s.lhO='haut';if(!['gauche','centre','droite'].includes(s.lsO))s.lsO='gauche';s.srcFps=cl(s.srcFps,1,120);
 if(ID_RE.test(o.signId||''))s.signId=o.signId;return s}
const openProject=file=>pjRun(async()=>{pjMsg('Ouverture du projet…');let z,p;
 try{z=await JSZip.loadAsync(file);p=JSON.parse(await z.file('projet.json').async('string'))}catch(e){throw new Error('ce fichier n\'est pas un projet de l\'atelier')}
 if(p.app!=='atelier-ascii'||!Array.isArray(p.files)||!p.files.length)throw new Error('ce fichier n\'est pas un projet de l\'atelier');
 if(p.version>PROJ_V)throw new Error('projet créé avec une version plus récente de l\'atelier, recharge la page');
 const bad=[],seen=new Map();
 const read=async list=>{const out=[];for(const f of list||[]){const e=z.file(String(f.path));if(!e)throw new Error('média manquant');out.push(new File([await e.async('arraybuffer')],String(f.name),{type:String(f.type||'')}))}return out};
 const src=async(list,label)=>{if(!Array.isArray(list)||!list.length)return null;const k=list.map(f=>f.path).join();
  if(!seen.has(k)){let s=null;try{s=await prepSource(await read(list))}catch(e){}if(!s)bad.push(label);seen.set(k,s)}return seen.get(k)};
 for(const e of Array.isArray(p.signs)?p.signs:[]){if(!e||!ID_RE.test(e.id||'')||LIB.some(x=>x.id===e.id))continue;
  try{const fs=await read(e.files);if(!fs.length)continue;
   const n={id:e.id,at:+e.at||Date.now(),name:String(e.name),kind:String(e.kind||'image'),thumb:/^data:image\/png;base64,/.test(e.thumb)?e.thumb:'',files:fs.map(f=>({name:f.name,type:f.type,blob:f}))};
   LIB.push(n);try{await idb.put(n)}catch(err){bad.push('bibliothèque non gardée dans ce navigateur')}}catch(err){bad.push('signe '+e.name)}}
 LIB.sort((x,y)=>(y.at||0)-(x.at||0));
 const add=[];
 for(const f of p.files){const s=cleanS(f&&f.s),so=noSrc(),nm=String(f&&f.name||'Projet').slice(0,80);let name=nm,i=2;
  while([...FILES,...add].some(x=>x.name===name))name=`${nm} (${i++})`;
  so.bg=await src(f.bg,'fond de '+nm);so.fg=await src(f.fg,'sujet de '+nm);
  if(s.shape==='image'){const e=LIB.find(x=>x.id===s.signId);try{so.sign=e?await libSrc(e):null}catch(err){}if(!so.sign){s.shape='losange';bad.push('signe de '+nm)}}
  if(!so.bg&&(s.bgMode==='photo'||s.bgMode==='ascii'))s.bgMode='color';
  add.push({name,s,src:so})}
 ['ink','bg'].forEach(k=>{const a=p.palettes&&p.palettes[k];if(Array.isArray(a))ownCols(a.map(parseHex)).forEach(c=>{if(c&&!PALS[k].includes(c))PALS[k].push(c)})});savePal();palUI.forEach(f=>f());
 if([24,25,30,50,60].includes(p.fps)){EX.fps=p.fps;saveEX()}
 const base=FILES.length;FILES.push(...add);buildFiles();buildLib();persistFiles();
 activate('file',base+(Number.isInteger(p.current)&&add[p.current]?p.current:0));
 pjMsg(`Projet ouvert : ${add.length} fichier${add.length>1?'s':''} ajouté${add.length>1?'s':''}`+(bad.length?' — non chargé : '+[...new Set(bad)].join(', '):''))});
const menu=o=>{$('menuP').hidden=!o;$('menuB').setAttribute('aria-expanded',String(o))};
$('menuB').onclick=()=>menu($('menuP').hidden);
document.addEventListener('pointerdown',e=>{if(!$('menuP').hidden&&!$('menu').contains(e.target))menu(false)});
$('menu').onkeydown=e=>{if(e.key==='Escape'&&!$('menuP').hidden){e.stopPropagation();menu(false);$('menuB').focus()}};
$('fProj').onclick=()=>menu(false);
$('pSave').onclick=()=>{menu(false);saveProject()};
$('fProj').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openProject(f)};

FILES.forEach(f=>{if(f.s.shape==='image'&&!f.s.signId)f.s.shape='losange';if(f.s.bgMode==='photo'||f.s.bgMode==='ascii')f.s.bgMode='color'});
buildPresets();buildFiles();buildRows();easeUI();resetHist();toolsUI();setPlay(true);
idb.all().then(a=>{LIB=(a||[]).sort((x,y)=>(y.at||0)-(x.at||0));buildLib();restoreSign();syncSrcUI()}).catch(()=>{});syncAll();exUI();setFmt();draw();presetThumbs();requestAnimationFrame(loop);
document.fonts&&document.fonts.load('500 17px "IBM Plex Mono"').then(()=>{presetThumbs();FILES.forEach((f,i)=>fileThumb(i));draw()});
}
