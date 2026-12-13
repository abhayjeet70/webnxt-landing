import * as T from 'three'
import {createHand,garden} from './hand.js'
import {theatre,paper} from './fragments.js'
import {city} from './city.js'

function winter(){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.1,50)
 const hand=createHand()
 scene.add(hand,new T.HemisphereLight(0xe5fff8,0x006e80,2))
 const key=new T.DirectionalLight(0xfff9ce,2.4), rim=new T.DirectionalLight(0x6ceaff,3)
 key.position.set(-2,4,4);rim.position.set(3,3,-2)
 scene.add(key,rim)
 return {scene,camera,update(s){
  camera.aspect=s.aspect;camera.updateProjectionMatrix()
  camera.position.z=9
  hand.userData.pose(s.t,1)
  const k=Math.min(1,s.aspect*1.35)
  hand.scale.setScalar(k)
  hand.position.set(.58*k+s.x*.23,-2.48*k-(1-s.rise)*4+Math.sin(s.t*1.2)*.065+s.burst*1.25,s.burst*3)
  hand.rotation.set(-.28,.36,.27+s.x*.08)
 }}
}
const vertexShader=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
const fragmentShader=`
uniform sampler2D frame,trace;
uniform float aspect,time,burst,ice,hold,grain,progress;
uniform vec2 mouse;
varying vec2 vUv;
float hash(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fb(vec2 p){
 return noise(p)*.5+noise(p*2.1)*.26+noise(p*4.41)*.14+noise(p*8.82)*.07+noise(p*18.)*.03;
}
vec2 cells(vec2 p){
 vec2 g=floor(p),f=fract(p);float a=5.,b=5.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 o=vec2(i,j),r=o+vec2(hash(g+o),hash(g+o+18.4))-f;
  float d=dot(r,r);b=min(b,max(a,d));a=min(a,d);
 }
 return vec2(sqrt(b)-sqrt(a),sqrt(a));
}
void main(){
 vec2 uv=vUv,q=(uv-.5)*vec2(aspect,1.),m=(uv-mouse)*vec2(aspect,1.);
 float dist=length(q),rnd=hash(gl_FragCoord.xy+floor(time*18.));
 vec3 col;
 if(ice>.5){
  float frost=fb(q*8.),detail=fb(q*68.),snow=fb(q*18.+frost*.9+time*.04);
  vec2 d=vec2(frost,snow)-.5;
  vec2 cell=cells(q*5.+d*.35+detail*.065);
  float seam=cell.x;
  float splinter=cells(q*14.+d*.6).x;
  float branch=pow(1.-min(1.,seam),22.)*.5+exp(-seam*218.)*.8+exp(-splinter*100.)*.26;
  float r=length(q-vec2(.0,-.47)+d*.16);
  vec3 base=mix(vec3(.51,.91,.83),vec3(.064,.36,.37),smoothstep(.0,.77,r));
  base=mix(base,vec3(.013,.087,.135),smoothstep(.58,1.23,r));
  base+=vec3(.27,.36,.36)*(snow-.46)+.045*sin(26.*frost+time*.38+q.y*7.);
  float mask=texture2D(trace,uv).r;
  float ridge=4.*mask*(1.-mask);
  float hover=exp(-dot(m,m)*95.);
  vec2 bend=(d*(.055+branch*.13)+(detail-.5)*.013)*(1.-mask);
  vec4 hand=texture2D(frame,uv+bend);
  col=mix(base,hand.rgb,hand.a*(.94-.14*detail));
  col=mix(col,vec3(.83,.995,1.),clamp((.06+.18*detail+.18*hover+branch*(.11+snow*.64))*(1.-mask),0.,.9));
  col*=.76+.24*smoothstep(.0,.8,dist);
  col+=pow(detail,6.)*.42+pow(snow,7.)*.36;
  col=mix(col,vec3(.01,.17,.18)+hand.rgb*.7,mask*.78);
  col+=vec3(.56,.91,.94)*ridge;
  if(burst>0.){
   float front=burst*1.7-dist+snow*.12;
   col+=smoothstep(-.04,.1,front)*(branch*3.+.11);
   col=mix(col,vec3(.95,1.,.99),smoothstep(.05,.56,front));
  }
 }else{
  vec2 u=(uv-.5)*(1.-hold*.17)+.5;
  float v=smoothstep(.27,.71,length(uv-.5));
  vec2 shift=(uv-.5)*v*.005;
  col=texture2D(frame,u).rgb*.5+.25*(texture2D(frame,u+shift).rgb+texture2D(frame,u-shift).rgb);
  col*=1.-.17*v;
  if(hold>0.&&progress<1.5){
   col=mix(col,vec3(.12,.003,.008),hold*.84);
   col+=vec3(.8,.035,.02)*exp(-cells(q*6.+hold*.04).x*70.)*hold;
  }
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(rnd-.5)*grain;
}`

export function engine(canvas,s){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'})
 const target=new T.WebGLRenderTarget(1,1)
 const mask=document.createElement('canvas')
 mask.width=1024;mask.height=1024
 const ctx=mask.getContext('2d'),trace=new T.CanvasTexture(mask)
 trace.generateMipmaps=false;trace.minFilter=T.LinearFilter
 const uniforms={}
 for(const [name,value] of Object.entries({frame:target.texture,trace,ice:1,time:0,burst:0,hold:0,progress:0,grain:.068,aspect:1,mouse:new T.Vector2(-2,-2)}))uniforms[name]={value}
 const post=new T.Scene(),flat=new T.Camera()
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms})))
 const worlds=[],factories=[winter,garden,theatre,paper,city]
 let prev=performance.now(),raf,last=0,disposed=false
 function resize(){
  s.aspect=innerWidth/innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.45,Math.sqrt(1200000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false)
  target.setSize(canvas.width,canvas.height)
 }
 function draw(now){
  const dt=Math.min(.1,(now-prev)/1000)
  prev=now
  if(!s.reduced)s.t+=dt
  s.x=T.MathUtils.damp(s.x,s.reduced?0:s.mx,5,dt)
  s.y=T.MathUtils.damp(s.y,s.reduced?0:s.my,5,dt)
  const id=Math.min(s.stage,4)
  const world=worlds[id]??=factories[id]()
  world.update(s)
  renderer.setRenderTarget(target)
  renderer.setClearColor(0x000000,0)
  renderer.render(world.scene,world.camera)
  renderer.setRenderTarget(null)
  for(const [key,value] of Object.entries({ice:id===0?1:0,time:s.t,hold:s.hold,aspect:s.aspect,burst:s.burst,progress:s.stage,grain:id===0?.083:.045}))uniforms[key].value=value
  uniforms.mouse.value.set((s.mx+1)/2,(s.my+1)/2)
  renderer.render(post,flat)
  last=now
 }
 function tick(now){
  if(disposed)return
  if(!document.hidden&&now-last>=(s.reduced?65:15))draw(now)
  raf=requestAnimationFrame(tick)
 }
 resize();draw(prev);raf=requestAnimationFrame(tick)
 window.addEventListener('resize',resize)
 return {
  map:()=>worlds[4],
  photo(){draw(performance.now());return canvas.toDataURL('image/jpeg',.78)},
  melt(a,b){
   ctx.save();ctx.scale(1024/innerWidth,1024/innerHeight)
   ctx.strokeStyle='white';ctx.lineWidth=Math.min(innerWidth,innerHeight)*.044
   ctx.lineCap='round';ctx.shadowColor='white';ctx.shadowBlur=9
   ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.restore()
   trace.needsUpdate=true
  },
  clear(){ctx.clearRect(0,0,1024,1024);trace.needsUpdate=true},
  dispose(){
   disposed=true;cancelAnimationFrame(raf);window.removeEventListener('resize',resize)
   for(const root of [post,...worlds.filter(Boolean).map(w=>w.scene)])root.traverse(o=>{
    o.geometry?.dispose()
    for(const mat of [o.material].flat())if(mat){mat.map?.dispose();mat.dispose()}
   })
   target.dispose();trace.dispose();renderer.dispose()
  }
 }
}
