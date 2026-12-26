import {Mesh,Group,PlaneGeometry,LatheGeometry,CylinderGeometry,CircleGeometry,BoxGeometry,Vector2,Texture,CanvasTexture,MeshStandardMaterial,MeshPhysicalMaterial,MeshBasicMaterial,DirectionalLight,HemisphereLight,PMREMGenerator,SRGBColorSpace,LinearMipmapLinearFilter,RepeatWrapping,DoubleSide,Color,WebGLRenderer} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {F} from './flavors-data.js';
export const base=document.documentElement.dataset.base||'./',A=n=>base+'a/'+n;
export const RT=.862,RB=.765,BH=.965,LH=.36,LD=.2,SEG=80;
export const load=src=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=src});
export const srgb=i=>{const t=new Texture(i);t.colorSpace=SRGBColorSpace;t.minFilter=LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;return t};
export const renderer=cv=>{const r=new WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});r.setClearColor(0,0);return r};
export const lights=(sc,env)=>{sc.environment=env;sc.environmentIntensity=.34;const s=new DirectionalLight(0xffffff,1.35);s.position.set(-3,5,6);sc.add(s,new HemisphereLight(0xffffff,0xf2f0ea,1.02))};
export const envOf=rn=>new PMREMGenerator(rn).fromScene(new RoomEnvironment(),.04).texture;
export const kit=()=>{
 const vs=(...a)=>a.map(p=>new Vector2(p[0],p[1]));
 const G={body:new CylinderGeometry(RT,RB,BH,SEG,1,true),bot:new CircleGeometry(RB,SEG),ins:new CylinderGeometry(RT-.03,RB-.03,BH,SEG,1,true),rim:new LatheGeometry(vs([RT-.045,BH/2],[RT-.035,BH/2+.03],[RT-.005,BH/2+.04],[RT+.03,BH/2+.03],[RT+.035,BH/2+.005],[RT+.02,BH/2-.02],[RT,BH/2-.02]),SEG),
  band:new CylinderGeometry(1,.985,LH,SEG,1,true),lip:new LatheGeometry(vs([.985,0],[.996,.018],[.985,.04],[.955,.048],[.925,.04],[.912,.015],[.91,-.09]),SEG),top:new CircleGeometry(.915,SEG),seal:new CircleGeometry(.5,SEG)};
 G.body.rotateY(Math.PI);G.band.rotateY(Math.PI);
 {const g=new PlaneGeometry(1.7,1.7,90,90),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),r=Math.hypot(x,y);if(r>RT-.04){const k=(RT-.04)/r;x*=k;y*=k;r=RT-.04}const th=Math.atan2(y,x),sw=Math.sin(th*2+r*9)*.06*(1-Math.exp(-r*6))+Math.exp(-r*r*14)*.17+Math.sin(x*17+y*9)*.006+Math.sin(y*23-x*7)*.005;a.setXYZ(i,x,y,sw)}g.computeVertexNormals();G.cream=g}
 // tubs show their flavor color at once; the printed label arrives when its picture does
 const lab=F.map(f=>new MeshStandardMaterial({color:new Color(f.c),roughness:.52})),band=new MeshPhysicalMaterial({color:0x161617,roughness:.38,clearcoat:.55,clearcoatRoughness:.3}),lip=new MeshPhysicalMaterial({color:0x111112,roughness:.35,clearcoat:.6,clearcoatRoughness:.3}),top=F.map(f=>new MeshStandardMaterial({color:new Color(f.c),roughness:.5})),seal=new MeshStandardMaterial({transparent:true,opacity:0,roughness:.5}),pap=new MeshStandardMaterial({color:0xf7f5ef,roughness:.7,side:DoubleSide}),cream=new MeshStandardMaterial({color:0xf1ede0,roughness:.7});
 const got={};let common;const K={G,lab,top,
  need:i=>got[i]||(got[i]=load(A('l_'+F[i].k+'.webp')).then(im=>{lab[i].map=srgb(im);lab[i].color.set(0xffffff);lab[i].needsUpdate=true;K.dirty&&K.dirty()}).catch(()=>{})),
  common:()=>common||(common=Promise.all([load(A('band.webp')),load(A('logo.webp'))]).then(([b,l])=>{band.map=srgb(b);band.map.wrapS=RepeatWrapping;band.color.set(0xffffff);band.needsUpdate=true;seal.map=srgb(l);seal.opacity=1;seal.needsUpdate=true;K.dirty&&K.dirty()}).catch(()=>{})),
  tub:(i,open)=>{const g=new Group,b=new Mesh(G.body,lab[i]);g.add(b);const bt=new Mesh(G.bot,pap);bt.rotation.x=Math.PI/2;bt.position.y=-BH/2;g.add(bt);
   if(open){const n=new Mesh(G.ins,pap),r=new Mesh(G.rim,pap),c=new Mesh(G.cream,cream);c.rotation.x=-Math.PI/2;c.position.y=BH/2-.09;g.add(n,r,c)}
   const l=new Group,bd=new Mesh(G.band,band),lp=new Mesh(G.lip,lip),tp=new Mesh(G.top,top[i]),se=new Mesh(G.seal,seal);lp.position.y=LH/2-.005;tp.rotation.x=se.rotation.x=-Math.PI/2;tp.position.y=LH/2-.085;se.position.y=LH/2-.08;l.add(bd,lp,tp,se);l.position.y=BH/2-LH/2+LD;g.add(l);
   g.lid=l;g.body=b;g.top=tp;g.idx=i;g.set=j=>{g.idx=j;b.material=lab[j];tp.material=top[j];K.need(j)};return g}};
 return K};
export const shadowTex=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(.55,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new CanvasTexture(c)};
export const blob=(s=3.1)=>{const m=new Mesh(new PlaneGeometry(s,s),new MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;return m};
export {Mesh,Group,BoxGeometry,MeshStandardMaterial,MeshPhysicalMaterial,Color};
