import './common.js';
import {Scene,PerspectiveCamera,OrthographicCamera,Mesh,PlaneGeometry,Vector2,Vector3,Texture,CanvasTexture,VideoTexture,ShaderMaterial,DirectionalLight,NoColorSpace,LinearFilter,DataTexture,RGBAFormat} from 'three';
import {F as FD} from './flavors-data.js';
import {A,base as BASE,load as img,renderer,kit,lights,envOf,blob,BH,LH,LD,RT,RB} from './tub.js';
import Matter from 'matter-js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t,trap=(v,a,b,c,d)=>Math.min(ss(a,b,v),1-ss(c,d,v));
const F=FD.map(f=>[f.n,f.c,f.line,f.ing,f.slug]);
// one fact per flavor; every flavor carries the same panel, so each number is true of the tub on screen
const Q=[[1,' g','sugar per ounce'],[80,'','calories per ounce'],[5,'','servings in every tub'],[5,' g','protein per ounce'],[45,' mg','sodium per ounce'],[1,' g','carbohydrate per ounce'],[0,' g','trans fat'],[4,'','ingredients. That is all.']];
const FULL='Per 1 oz: 80 calories, 6 g fat (4 g saturated), 20 mg cholesterol, 45 mg sodium, 1 g carbohydrate, 1 g sugars, 5 g protein.',JFULL='Per 1 oz: 80 calories, 4 g saturated fat, 45 mg sodium, 1 g sugars.';
const boot=async()=>{
const cv=$('#gl'),rn=renderer(cv);rn.autoClear=false;
await document.fonts.ready;await Promise.all(['800 40px Besley','40px Cookie'].map(f=>document.fonts.load(f)));
const T=i=>{const t=new Texture(i);t.colorSpace=NoColorSpace;t.generateMipmaps=false;t.minFilter=LinearFilter;t.needsUpdate=true;return t};
const [bg,fg,gr]=await Promise.all(['bg','fg','grass'].map(n=>img(A(n+'.webp'))));
let W=1,H=1,dpr=1,P=false;
const ortho=new OrthographicCamera(-1,1,1,-1,0,1),plane=new PlaneGeometry(2,2);
const V='varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}';
const quad=(fs,u,tr)=>{const m=new Mesh(plane,new ShaderMaterial({vertexShader:V,fragmentShader:fs,uniforms:u,transparent:!!tr,premultipliedAlpha:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;const s=new Scene;s.add(m);s.u=u;return s};
/* ---------- text drawn as texture so the scene can move it ---------- */
const mk=()=>{const c=document.createElement('canvas'),t=new CanvasTexture(c);t.generateMipmaps=false;t.minFilter=LinearFilter;t.colorSpace=NoColorSpace;t.flipY=false;return{c,x:c.getContext('2d'),t}};
const word=(o,lines,size,align,x,y,lh=.86,font='800 #px Besley',track=-.045)=>{const k=Math.min(dpr,1.6);if(o.c.width!==Math.round(W*k)||o.c.height!==Math.round(H*k)){o.c.width=Math.round(W*k);o.c.height=Math.round(H*k);o.t.dispose()}const c=o.x;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,H);c.fillStyle='#000';c.font=font.replace('#',size);c.letterSpacing=track*size+'px';c.textAlign=align;c.textBaseline='alphabetic';lines.forEach((l,i)=>c.fillText(l,x+(align==='center'?track*size/2:0),y+size*(.72+i*lh)));o.t.needsUpdate=true};
/* ---------- 1. the goat ---------- */
const head=mk();
const goat=quad(`precision highp float;varying vec2 v;uniform sampler2D B,F,G,X;uniform float t,eL,eR,bl,ch,z,sc,wh,ta,tz,ph,rise;uniform vec2 m,R,c,fo;const vec2 S=vec2(1500.,789.);const vec3 gold=vec3(.796,.671,.322);
vec2 rot(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;return c+vec2(k*p.x-s*p.y,s*p.x+k*p.y);}
vec2 ear(vec2 p,vec2 b,vec2 e,float a){vec2 d=e-b;float L=length(d);d/=L;vec2 q=p-b;float al=dot(q,d)/L,pr=abs(dot(q,vec2(-d.y,d.x)));float w=smoothstep(.05,.75,al)*(1.-smoothstep(85.,130.,pr));return rot(p,b,a*w);}
void main(){vec2 scr=v*R;vec2 p=c+(scr-R*.5)/sc;
 vec2 pb=fo+(p-fo)/pow(z,.82),pf=fo+(p-fo)/z;
 float g=texture2D(G,clamp(pb/S,0.,1.)).r;vec2 q=pb+m*vec2(-9.,-5.);q.x+=g*(3.4*sin(t*1.5+pb.y*.018+pb.x*.006)+1.8*sin(t*2.7+pb.x*.021));
 vec3 b=texture2D(B,clamp(q/S,.002,.998)).rgb;
 float haze=1.-smoothstep(120.,290.,pb.y);haze=max(haze,(1.-smoothstep(60.,690.,pb.x+(pb.y-400.)*.5))*.9*(1.-ph));
 vec3 lum=vec3(dot(b,vec3(.3,.6,.1)));b=mix(b,mix(gold*(.72+.42*lum),gold,.55+.45*haze),haze);
 vec2 tuv=(vec2(.5)+(v-vec2(.5))/tz);tuv.x+=.0016*sin(t*1.3+v.y*9.);float a=texture2D(X,tuv).a*ta*step(0.,tuv.y)*step(tuv.y,1.)*step(0.,tuv.x)*step(tuv.x,1.);
 b=mix(b,vec3(.09),a);
 vec2 r=pf;r.y-=rise;float hw=1.-smoothstep(470.,690.,r.y);r-=m*vec2(16.,8.)*hw;r=rot(r,vec2(890.,600.),(m.x*.05+.012*sin(t*.9))*-hw);r.y+=2.5*sin(t*1.7)*hw;
 r=ear(r,vec2(772.,285.),vec2(690.,128.),eL);r=ear(r,vec2(978.,298.),vec2(1085.,158.),eR);
 vec2 e=r-vec2(836.,520.);float w=exp(-dot(e/vec2(52.,34.),e/vec2(52.,34.)));r-=ch*w*vec2(8.*sin(t*8.),5.*cos(t*8.)-2.);
 vec2 l=(r-vec2(780.,325.))/vec2(30.,24.),k=(r-vec2(957.,341.))/vec2(34.,25.);r.y-=bl*24.*(exp(-dot(l,l)*1.1)+exp(-dot(k,k)*1.1));
 vec4 f=texture2D(F,clamp(r/S,.001,.999));f*=step(0.,r.y);
 vec3 o=b*(1.-f.a)+f.rgb;o*=1.-mix(.62,.78,ph)*smoothstep(mix(.62,.54,ph),mix(1.,.94,ph),v.y)*(1.-smoothstep(1.,2.4,z));
 o=mix(o,vec3(.992,.988,.972),wh);gl_FragColor=vec4(o,1.);}`,
 {B:{value:null},F:{value:null},G:{value:null},X:{value:head.t},t:{value:0},eL:{value:0},eR:{value:0},bl:{value:0},ch:{value:0},z:{value:1},sc:{value:1},wh:{value:0},ta:{value:1},tz:{value:1},ph:{value:0},rise:{value:0},m:{value:new Vector2},R:{value:new Vector2},c:{value:new Vector2},fo:{value:new Vector2(985,455)}});
const Tn=(i,pm)=>{const t=T(i);t.flipY=false;t.premultiplyAlpha=!!pm;return t};
goat.u.B.value=Tn(bg);goat.u.F.value=Tn(fg,true);goat.u.G.value=Tn(gr);
/* ---------- 2. the milk ---------- */
const mt=mk(),NR=10,rip=Array.from({length:NR},()=>new Vector3(0,0,-99));let ri=0;
const milk=quad(`precision highp float;varying vec2 v;uniform sampler2D X;uniform float t,rev,warm,fall,hole,gate;uniform vec2 R;uniform vec3 rp[${NR}];
float h(vec2 p){float s=.10*sin(p.x*2.3+t*.7+1.3*sin(p.y*1.7-t*.5))+.09*sin(p.y*3.1-t*.9-fall*9.+1.1*sin(p.x*1.9+t*.4))+.035*sin((p.x+p.y)*6.+t*1.4);
 for(int i=0;i<${NR};i++){float a=t-rp[i].z;if(a<4.5&&a>0.){float d=length(p-rp[i].xy);s+=.62*sin(d*26.-a*13.)*exp(-d*2.6)*exp(-a*1.15)*smoothstep(a*.62+.03,a*.62-.12,d);}}return s;}
void main(){vec2 p=(v-.5)*R/min(R.x,R.y)*1.6;float e=.012;float h0=h(p);vec2 n=vec2(h(p+vec2(e,0.))-h0,h(p+vec2(0.,e))-h0)/e;
 vec3 N=normalize(vec3(-n*.34,1.));vec3 L=normalize(vec3(-.45,-.7,.75));float d=dot(N,L);float s=pow(max(dot(reflect(-L,N),vec3(0.,0.,1.)),0.),38.);
 vec3 lo=mix(vec3(.80,.81,.83),vec3(.90,.76,.50),warm),hi=mix(vec3(1.,.998,.985),vec3(1.,.965,.86),warm);
 vec3 c=mix(lo,hi,smoothstep(.12,.86,d));c+=s*.35;
 vec2 nn=n/(1.+length(n)*.55);vec2 tu=v+nn*vec2(.0085)*R.yx/max(R.x,R.y);tu.y-=(1.-rev)*.05;float a=texture2D(X,tu).a;
 float edge=.5+.5*sin(p.x*5.+sin(p.y*7.+t))*.6+h0*.8;float k=smoothstep(edge-.25,edge+.25,rev*1.7-.3);
 vec3 ink=mix(vec3(.10,.10,.105),vec3(.30,.13,.02),warm);c=mix(c,ink+s*.25,a*k);
 float r=length((v-.5)*R)/length(R)*2.;float wob=.03*sin(atan(p.y,p.x)*6.+t*2.)+.02*sin(atan(p.y,p.x)*11.-t*3.);float al=smoothstep(hole-.004,hole+.004,r+wob*step(.001,hole)+step(hole,.0005));
 c=mix(vec3(.992,.988,.972),c,gate);gl_FragColor=vec4(c*al,al);}`,
 {X:{value:mt.t},t:{value:0},rev:{value:0},warm:{value:0},fall:{value:0},hole:{value:0},gate:{value:1},R:{value:new Vector2},rp:{value:rip}},true);
const drop=(x,y)=>{const m=Math.min(W,H);rip[ri].set((x/W-.5)*W/m*1.6,(y/H-.5)*H/m*1.6,clock);ri=(ri+1)%NR};
/* ---------- 3. the tub ---------- */
const sc3=new Scene,cam=new PerspectiveCamera(30,1,.02,200);
const env=envOf(rn);lights(sc3,env);const K=kit(),tub=K.tub;
const hero=tub(0,true);sc3.add(hero);
const shadow=blob();shadow.position.y=-BH/2-.02;sc3.add(shadow);
/* ---------- 4. photo flight ---------- */
const fl=new Scene,PV='varying vec2 v;uniform float bend;void main(){v=uv;vec3 p=position;p.z-=bend*p.x*p.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
 PF='precision highp float;varying vec2 v;uniform sampler2D X;uniform vec2 sz,cr,off;uniform float op,rad;void main(){vec2 q=abs((v-.5)*sz)-sz*.5+rad;float d=length(max(q,0.))-rad;float aa=fwidth(d);float a=(1.-smoothstep(-aa,aa,d))*op;vec3 c=texture2D(X,(v-.5)*cr+.5+off).rgb;gl_FragColor=vec4(c*a,a);}';
const PH=[['HERD',2.1,-1.5,.3,-12.5,.24],['SMILE',.68,1.55,-.15,-15.5,-.22],['DOOR',1.48,-1.6,-.3,-26,.2],['UP',.68,1.5,.3,-24,-.25],['COUPLE',.72,1.15,0,-35.5,-.14],['FIELD',1.3,-1.6,.35,-37,.2],['BARN',.68,-1.45,-.2,-40.5,.22],['WINE',.68,1.45,-.3,-42.5,-.2]];
const DIM={HERD:3.024,DOOR:1.484,FIELD:1.343},blank=new DataTexture(new Uint8Array([230,228,222,255]),1,1,RGBAFormat);blank.needsUpdate=true;
const pics=PH.map(([k,r,x,y,z,ry])=>{const h=r>1?1.75:2.35,w=h*r,ia=DIM[k]||.662,k2=.86,cr=ia>r?new Vector2(r/ia*k2,k2):new Vector2(k2,ia/r*k2);
 const m=new Mesh(new PlaneGeometry(w,h,24,1),new ShaderMaterial({vertexShader:PV,fragmentShader:PF,transparent:true,premultipliedAlpha:true,depthWrite:false,uniforms:{X:{value:blank},sz:{value:new Vector2(w,h)},cr:{value:cr},off:{value:new Vector2},op:{value:0},rad:{value:.09},bend:{value:.05}}}));m.b={x,y,z,ry};m.renderOrder=z;fl.add(m);m.k=k;return m});
let pl=false,ll=false;const loadPics=()=>{if(pl)return;pl=true;pics.forEach(m=>img(A(m.k.toLowerCase()+'.webp')).then(i=>{m.material.uniforms.X.value=T(i)}).catch(()=>{}));img(A('poster.webp')).then(i=>{poster=T(i);if(!vid.src)film.material.uniforms.X.value=poster}).catch(()=>{})};
const loadLabels=async()=>{if(ll)return;ll=true;K.common();for(let i=0;i<8;i++)await K.need(i)};
const vid=$('#vid'),FZ=-50;let vt=null,vload=false,film=null;
const loadVid=()=>{if(vload)return;vload=true;vid.src=A(P?'film-p.mp4':'film-l.mp4');vid.play().catch(()=>{})};
let poster=blank;vt=new VideoTexture(vid);vt.colorSpace=NoColorSpace;
film=new Mesh(new PlaneGeometry(1,1,1,1),new ShaderMaterial({vertexShader:PV,fragmentShader:PF,transparent:true,premultipliedAlpha:true,depthWrite:false,uniforms:{X:{value:poster},sz:{value:new Vector2(1,1)},cr:{value:new Vector2(1,1)},off:{value:new Vector2},op:{value:1},rad:{value:.05},bend:{value:0}}}));film.position.z=FZ;fl.add(film);
/* ---------- 5. tubs that rain ---------- */
const st=new Scene;lights(st,env);
let rain=null;const M=Matter;
const mkRain=()=>{if(rain)rain.g.forEach(g=>st.remove(g));const n=P?9:12,w=cl(W*(P?.28:.155),96,236),k=w/2,h=(BH+.13+LH/2)*0+(.13+BH)*k+LH*0,E=M.Engine.create({enableSleeping:true,gravity:{y:1.3}}),wall=(x,y,a,b)=>M.Bodies.rectangle(x,y,a,b,{isStatic:true});
 M.Composite.add(E.world,[wall(W/2,H+100,W*4,200),wall(-100,H/2-2000,200,H+6000),wall(W+100,H/2-2000,200,H+6000)]);
 const top=LD+BH/2,bot=-BH/2,V=[[-1,top],[1,top],[.985,top-LH],[.83,top-LH-.02],[RB,bot],[-RB,bot],[-.83,top-LH-.02],[-.985,top-LH]].map(([x,y])=>({x:x*k,y:-y*k})),c=M.Vertices.centre(V);
 const g=[...Array(n)].map((_,i)=>{const b=M.Bodies.fromVertices(k+((i*.618+.12)%1)*(W-w),-w-i*w*.55,[V],{restitution:.3,friction:.5,density:.002,angle:(i%5-2)*.4});const t=tub((i*3)%8,false);t.scale.setScalar(k);t.b=b;t.rx=.2;t.ry=(i%3-1)*.22;t.c=c;st.add(t);return t});M.Composite.add(E.world,g.map(t=>t.b));rain={E,g,k,on:false}};
const stCam=new OrthographicCamera(0,1,0,-1,-3000,3000);
const push=(x,y)=>rain&&rain.g.forEach(t=>{const b=t.b,dx=b.position.x-x,dy=b.position.y-y,d=Math.hypot(dx,dy),R=rain.k*3.4;if(d<R){M.Sleeping.set(b,false);M.Body.setVelocity(b,{x:b.velocity.x+dx/R*18,y:b.velocity.y-22*(1-d/R*.6)});M.Body.setAngularVelocity(b,dx/R*.16)}});
/* ---------- DOM ---------- */
const bA=$('#bgA'),bB=$('#bgB'),nm=$('#name'),fact=$('#facts');let bgc='#cbab52',cur=-1;
const setBg=(c,flood)=>{if(c===bgc)return;bA.style.background=bgc;bB.style.background=c;bgc=c;bB.classList.remove('go');if(flood){void bB.offsetWidth;bB.classList.add('go')}};
const fit=()=>{const s=nm.firstChild;nm.style.fontSize='200px';const w=s.offsetWidth,h=s.offsetHeight;nm.style.fontSize=200*Math.min(W*(P?.92:.95)/w,H*(P?.23:.36)/h)+'px'};
let cn=0,cnr=0;const count=(to,suf)=>{const from=cn,t0=performance.now();cancelAnimationFrame(cnr);const f=n=>{const k=cl((n-t0)/520),v=Math.round(mix(from,to,1-(1-k)**3));$('#qn').innerHTML=v+(suf?'<small>'+suf.trim()+'</small>':'');cn=v;if(k<1)cnr=requestAnimationFrame(f)};f(t0)};
const show=i=>{if(i===cur)return;cur=i;const f=F[i];nm.firstChild.textContent=P?f[0].replace(' ','\n'):f[0];fit();nm.classList.remove('w');void nm.offsetWidth;nm.classList.add('w');hero.set(i);
 $('#fd').textContent=f[2];$('#fi').textContent=f[3];$('#fa').hidden=i!==7;$('#fl').href=BASE+'flavors/'+f[4]+'/';$('#fl').textContent='Explore '+f[0];count(Q[i][0],Q[i][1]);$('#ql').textContent=Q[i][2];$('#fq').textContent=i===1?JFULL:FULL;const s=$('#stat');s.classList.remove('w');void s.offsetWidth;s.classList.add('w')};
const sec=['s1','s2','s3','s4','s5'].map(i=>$('#'+i));let tops=[],hs=[];
const IN=100,PER=46;
const beats=$$('#s2 .bt'),MB=[['The milk never','leaves the farm'],['Gravity moves','the milk'],['145°'],['Dipped','by hand'],['24 hours']],MBp=[['The milk','never','leaves','the farm'],['Gravity','moves','the milk'],['145°'],['Dipped','by hand'],['24','hours']];let mk0='';
const drawBeat=(i,count)=>{let l=(P?MBp:MB)[i];if(i===2)l=[Math.round(145*count)+'°'];if(i===4)l=P?[Math.round(24*count)+'','hours']:[Math.round(24*count)+' hours'];const key=i+l.join()+W+H;if(key===mk0)return;mk0=key;
 const ref=i===2?['145°']:l,x=mt.x;x.setTransform(1,0,0,1,0,0);x.font='800 100px Besley';x.letterSpacing='-4.5px';const w=Math.max(...ref.map(s=>x.measureText(s).width)),lh=.92;const size=Math.min(W*.9/w*100,H*(P?.5:.56)/(.72+lh*(l.length-1)));const th=size*(.72+lh*(l.length-1));word(mt,l,size,'center',W/2,H*(P?.40:.43)-th/2,lh)};
const fbs=$$('#s4 .bt');
/* ---------- layout ---------- */
const size=()=>{W=innerWidth;H=cv.clientHeight||innerHeight;P=W<760&&H>W;dpr=Math.min(devicePixelRatio||1,P?2:1.75);rn.setPixelRatio(dpr);rn.setSize(W,H,false);
 tops=sec.map(s=>s.offsetTop);hs=sec.map(s=>s.offsetHeight);tops.push(tops[4]+hs[4]);
 const g=goat.u;g.R.value.set(W,H);milk.u.R.value.set(W,H);g.ph.value=P?1:0;
 let s=P?W/455:cl(H*.88/689,W/1500,W/1300);const vw=W/s,vh=H/s;let cx=P?884:cl(865-.67*vw+vw/2,vw/2,1500-vw/2),cy=789-vh/2;const ear=(128-(cy-vh/2))/vh;/* phones: type and photo both give way so the goat never covers the headline */const hz=Math.min(W*.212,H*.115),ey=Math.max(H-W*1.4527,78+hz*2.02);if(P)cy=128+vh/2-ey/s;else if(ear<.13)cy=128-.13*vh+vh/2;g.sc.value=s;g.c.value.set(cx,cy);
 const pad=P?20:Math.min(72,W*.045);if(P){const z=hz;word(head,['Maine','goat','cheese'],z,'left',pad-z*.03,Math.max(78,ey-z*2.02),.84)}else{const z=Math.min(W*.158,H*.255);word(head,['Maine','goat','cheese'],z,'left',pad-z*.04,Math.max(92,H*.115),.86)}
 cam.aspect=W/H;cam.updateProjectionMatrix();stCam.right=W;stCam.bottom=-H;stCam.updateProjectionMatrix();
 const va=P?720/1280:1280/720,a=W/H,fh=3,fw=fh*a;film.scale.set(fw,fh,1);film.material.uniforms.sz.value.set(a,1);film.material.uniforms.cr.value.copy(va>a?new Vector2(a/va,1):new Vector2(1,va/a));film.fd=fh/2/Math.tan(Math.PI/12);
 mk0='';mkRain();cur=-1;show(0);last=0};
/* ---------- run ---------- */
let shown=false,fr0=0,S=scrollY,clock=0,last=0,mx=0,my=0,tx=0,ty=0,paused=false,fL=-9,fR=-9,bk=-9,nL=1.7,nB=2.4,nD=0,spin=0,sv=0,drag=null,intro=1;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/W*2-1;ty=e.clientY/H*2-1}if(chap===1){const d=Math.hypot(e.clientX-lx,e.clientY-ly);if(d>34){lx=e.clientX;ly=e.clientY;drop(lx,ly)}}if(drag){const d=e.clientX-drag.x;drag.x=e.clientX;spin+=d*.011;sv=d*.011}},{passive:true});
let lx=0,ly=0,chap=0;
addEventListener('pointerdown',e=>{if(e.target.closest('a,button,input,#menu,.nav'))return;if(chap===0){fL=fR=bk=clock}if(chap===1)drop(e.clientX,e.clientY);if(chap===2)drag={x:e.clientX};if(chap===4)push(e.clientX,e.clientY)},{passive:true});
const up=()=>drag=null;addEventListener('pointerup',up);addEventListener('pointercancel',up);
const flick=(t,s)=>{const d=t-s;return d<0||d>.9?0:Math.sin(d*26)*Math.exp(-d*4.5)};
const ob=(e,o,tr)=>{e.style.opacity=o.toFixed(3);e.style.visibility=o<.01?'hidden':'visible';if(tr!==undefined)e.style.transform=tr};
const frame=now=>{const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(!paused)clock+=dt;S+=(scrollY-S)*(1-Math.exp(-dt*(window.__snap?999:10)));if(Math.abs(scrollY-S)<.3)S=scrollY;
 mx+=(tx-mx)*.06;my+=(ty-my)*.06;const coarse=!matchMedia('(hover:hover)').matches;if(coarse){tx=Math.sin(clock*.6)*.6;ty=Math.sin(clock*.43)*.4}
 const vh=H/100,q=i=>(S-tops[i])/vh;
 chap=S<tops[1]-H*.02?0:S<tops[2]-H*.05?1:S<tops[3]?2:S<tops[4]-H*.5?3:4;document.body.dataset.c=chap;
 rn.clear();intro=Math.min(1,intro+dt/1.1);
 /* goat */
 if(S>4)loadLabels();if(S>tops[1]-H)loadPics();
 if(S<tops[1]){const g=goat.u,k=ss(.12,1,S/tops[1]),z=Math.exp(k*k*3.4);if(clock>nL){Math.random()<.5?fL=clock:fR=clock;if(Math.random()<.35)fL=fR=clock;nL=clock+1.6+Math.random()*2.6}if(clock>nB){bk=clock;nB=clock+2.4+Math.random()*3}
  const c=clock%7,b=clock-bk;g.t.value=clock;g.eL.value=flick(clock,fL)*.36+.03*Math.sin(clock*1.1);g.eR.value=-flick(clock,fR)*.36-.03*Math.sin(clock*1.3);g.bl.value=b<.24&&b>0?Math.sin(b/.24*Math.PI):0;g.ch.value=cl(Math.min(c-.8,4.6-c)*3);g.m.value.set(mx,my);
  g.z.value=z;g.tz.value=Math.pow(z,.7);g.ta.value=(1-ss(3,9,z))*ss(0,.5,intro);g.wh.value=ss(.62,.97,k);const o=1-(1-intro)**3;g.rise.value=(1-o)*340;rn.render(goat,ortho);
  if(shown)ob($('#h0'),1-ss(.06,.2,S/tops[1]));else if(S>2||++fr0>2){shown=true;document.body.classList.add('live')}}
 /* milk */
 const q2=q(1),q3=q(2);if(S>=tops[1]&&q3<IN*.8){const u=milk.u,n=5,L=hs[1]/vh-100,per=L/n,i=cl(Math.floor(q2/per),0,n-1),f=q2/per-i,r=q2>L?0:trap(f,.02,.3,.72,.94);u.t.value=clock;u.rev.value=r;drawBeat(i,ss(.05,.55,f));u.warm.value+=((i===2?trap(f,.1,.4,.75,1):0)-u.warm.value)*.12;u.fall.value=i===1?f:i>1?1:0;u.gate.value=ss(0,18,q2);u.hole.value=ss(8,72,q3)*1.35;
  if(!paused&&clock>nD){drop(W*(.08+.84*Math.random()),H*(Math.random()<.5?.04+.1*Math.random():.7+.26*Math.random()));nD=clock+(i===0?.9:1.5)}
  if(q3>8)0;rn.render(milk,ortho);beats.forEach((e,j)=>ob(e,j===i?trap(f,.16,.36,.72,.88)*(q2>L?0:1):0,`translateY(${(1-ss(.12,.4,f))*40}px)`))}else beats.forEach(e=>ob(e,0));
 /* tubs */
 const LF=IN+8*PER,out=q3-LF+6;
 if(q3>0&&S<tops[3]+H*.1){const a=cl((q3-IN)/PER,0,7.0001),i=Math.min(7,Math.floor(a)),f=a-i,e=i<7?ss(.5,1,f):0,idx=e>.5?i+1:i;if(idx!==cur)show(idx);setBg(F[idx][1],q3>IN);
  if(!drag){spin+=sv;sv*=.94;const home=Math.round(spin/(2*Math.PI))*2*Math.PI;if(Math.abs(sv)<.02)spin+=(home-spin)*.05}
  const inn=ss(8,96,q3),o=ss(0,62,out),dive=ss(34,104,out);hero.rotation.y=(1-inn)*-5.2+(i+e)*Math.PI*2+spin+(mx*.16)*(1-o);hero.rotation.z=Math.sin(e*Math.PI)*-.16;hero.position.y=Math.sin(e*Math.PI)*.22+Math.sin(clock*1.3)*.015*(1-o);
  const lid=hero.lid;lid.position.y=BH/2-LH/2+LD+ss(0,46,out)**1.4*4.2;lid.rotation.z=ss(4,46,out)*-.9;lid.position.x=ss(6,46,out)*1.4;
  const tan=2*Math.tan(Math.PI/12),Dd=Math.max(1.36/(tan*(P?.30:.47)),2.16/(tan*cam.aspect*.76)),near=.42;let d=mix(near+RT,Dd,Math.pow(inn,1.5)),el=mix(.02,.165,inn),ty0=mix(-.18,.06,inn);d=mix(d,1.0,dive);el=mix(el,1.5,ss(6,70,out));ty0=mix(ty0,BH/2-.1,ss(10,70,out));d=mix(d,.52,ss(80,112,out));
  const sy=P?0:.0;cam.position.set(0,ty0+Math.sin(el)*d,Math.cos(el)*d);cam.up.set(0,1,0);cam.lookAt(0,ty0,0);const ofs=(P?.075:-.085)*inn*(1-ss(0,60,out));cam.setViewOffset(W,H,0,ofs*H,W,H);
  shadow.material.opacity=inn*(1-ss(0,50,out));shadow.scale.setScalar(1-hero.position.y*.5);rn.clearDepth();rn.render(sc3,cam);
  const vis=ss(62,96,q3)*(1-ss(0,26,out));ob(nm,vis);ob(fact,ss(84,100,q3)*(1-ss(0,16,out)));fact.style.pointerEvents=vis>.5?'auto':'none';
  const w=ss(86,116,out);if(w>0){milk.u.gate.value=0;milk.u.hole.value=0;rn.domElement.style.opacity=1;white.u.a.value=w;rn.render(white,ortho)}if(out>112)setBg('#ffffff')}
 else{ob(nm,0);ob(fact,0);fact.style.pointerEvents='none'}
 /* flight */
 const q4=q(3),q5=q(4);if(S>=tops[3]+H*.1&&q5<75){setBg(q5>-56?'#cbab52':'#ffffff');const L4=hs[3]/vh,k=cl((q4-6)/(L4-6-88)),ez=k<.9?k/.9*.88:mix(.88,1,ss(.9,1,k)),z0=5,z1=FZ+film.fd*.985,z=mix(z0,z1,ez),xs=P?.42:cl(cam.aspect*.72,.8,1.5);
  cam.clearViewOffset();cam.position.set(Math.sin(ez*13)*.28*(1-ss(.86,1,k))+mx*.22*(1-ss(.86,1,k)),(-my*.12)*(1-ss(.86,1,k)),z);cam.rotation.set(0,Math.sin(ez*13+1)*.035*(1-ss(.86,1,k)),0);
  pics.forEach(m=>{const b=m.b,d=z-b.z;m.visible=d>.3&&d<10;if(!m.visible)return;const s=P?.62:1;m.scale.setScalar(s);m.position.set(b.x*xs*(P?1.15:1),b.y*(P?1.7:1),b.z);m.rotation.y=b.ry*(P?.7:1);m.material.uniforms.op.value=(1-ss(6.2,9.6,d))*ss(1.5,3,d);m.material.uniforms.off.value.set(cl((d-6)/9,-1,1)*.06*Math.sign(b.x),0)});
  const up=ss(-52,2,q5);film.position.y=up*3.5;film.visible=z-FZ<12.5;film.material.uniforms.op.value=1-ss(9.5,12.5,z-FZ);film.material.uniforms.rad.value=.06*(1-ss(.93,1,k))+up*.05;if(film.visible){loadVid();if(!paused&&vid.paused)vid.play().catch(()=>{});film.material.uniforms.X.value=vid.readyState>1?vt:poster;film.material.uniforms.X.value===vt&&(vt.needsUpdate=true)}
  if(q5>-40)storm(dt);rn.clearDepth();rn.render(fl,cam);
  fbs.forEach(e=>{const a=+e.dataset.a,b=+e.dataset.b,o=trap(k,a,a+.035,b-.035,b),t=cl((k-a)/(b-a));ob(e,o,`translateY(-50%) scale(${mix(.86,1.1,t)})`);e.style.pointerEvents=o>.5?'auto':'none'})}
 else{fbs.forEach(e=>{ob(e,0);e.style.pointerEvents='none'});if(!vid.paused)vid.pause()}
 {const o=ss(-16,3,q5);ob($('#s5c'),o,`translateY(${(1-o)*50}px)`)}
 /* store */
 if(q5>=75){setBg('#cbab52');storm(dt)}
 if(!window.__hold)requestAnimationFrame(frame)};
const white=quad('precision mediump float;uniform float a;void main(){gl_FragColor=vec4(vec3(1.)*a,a);}',{a:{value:0}},true);
const storm=dt=>{const r=rain,q5=(S-tops[4])/(H/100);if(!r)return;if(q5>-12)r.on=true;if(r.on&&!paused){M.Engine.update(r.E,16.6)}const c=Math.cos,s=Math.sin;
 // tubs stand on the bottom of the screen until the footer slides over them
 const lift=0;r.g.forEach(t=>{const b=t.b,a=b.angle,ox=-t.c.x,oy=-t.c.y,x=b.position.x+ox*c(a)-oy*s(a),y=b.position.y+ox*s(a)+oy*c(a);t.position.set(x,-y+lift,0);t.rotation.set(0,0,-a);t.children.forEach(k=>{});t.rotateX(t.rx);t.rotateY(t.ry)});rn.clearDepth();rn.render(st,stCam)};
if($('#pz'))$('#pz').onclick=()=>{paused=!paused;$('#pz').textContent=paused?'Play motion':'Pause motion';$('#pz').setAttribute('aria-pressed',paused);if(paused)vid.pause()};
let rw=0,rh=0;const ro=new ResizeObserver(()=>{if(innerWidth!==rw||Math.abs(innerHeight-rh)>140){rw=innerWidth;rh=innerHeight;size()}else{tops=sec.map(s=>s.offsetTop);tops.push(tops[4]+sec[4].offsetHeight)}});rw=innerWidth;rh=innerHeight;size();ro.observe(document.documentElement);
window.__t=()=>({S,tops,H,chap,clock,rain});window.__storm=n=>{for(let i=0;i<n;i++)M.Engine.update(rain.E,16.6)};requestAnimationFrame(frame);
};
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const still=()=>{document.body.classList.add('flat');$$('[data-src]').forEach(i=>i.src=A(i.dataset.src+'.webp'))};
const go=()=>boot().catch(e=>{console.error(e);still()});
if(reduced)still();else requestAnimationFrame(()=>setTimeout(go,60));
