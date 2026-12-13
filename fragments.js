import * as T from 'three'
import {createHand} from './hand.js'

const tau=Math.PI*2
const smooth=T.MathUtils.smoothstep
const sat=n=>Math.min(1,Math.max(0,n))
function seedRng(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function mesh(group,geometry,material){
 const m=new T.Mesh(geometry,material)
 group.add(m)
 return m
}
function world(color){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.08,100)
 scene.background=new T.Color(color)
 function setView(s,z=9){
  const aspect=s.aspect||1
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  camera.position.set(.32*s.x,.17*s.y,z)
  camera.lookAt(.11*s.x,.06*s.y,0)
 }
 return {scene,camera,setView}
}
function artwork(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
function halo(){
 return artwork(128,128,(ctx,w)=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.1,'#ffffffbe')
  g.addColorStop(.4,'#ffffff35');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,w)
 })
}
function glow(node,map,color,size){
 const spr=new T.Sprite(new T.SpriteMaterial({map,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 node.add(spr)
 spr.scale.setScalar(size)
 return spr
}

const vertex=`
varying vec2 st;
void main(){
 st=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const velvet=`
uniform float time;
uniform float dark;
uniform float loose;
varying vec2 st;
void main(){
 float u=st.x*123.+sin(st.y*4.+time*.36)*.38+sin(st.x*77.)*.28;
 float fold=.55+.34*cos(u)+.14*sin(2.*u+1.35)+.08*sin(u*2.1);
 float velvet=.6+.3*pow(abs(sin(u+.6)),4.)+.1*sin(st.y*360.);
 float shafts=pow(.5+.5*sin(st.x*32.+st.y*2.35+time*.15),5.)*st.y;
 vec2 q=st-.5;
 float glow=exp(-8.*dot(q,q));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 vec3 tone=mix(vec3(.84,.035,.065),vec3(.09,.28,.26),dark);
 vec3 col=tone*(fold*velvet*glow+.21*shafts+.2*glow);
 col+=vec3(.34,.04,.02)*pow(max(0.,fold),4.)*shafts;
 col+=grain*.013*glow;
 gl_FragColor=vec4(col*loose,1.);
 #include <colorspace_fragment>
}`

function splinter(rng,wide){
 const shape=new T.Shape()
 const verts=wide?[[-1,-.26],[-.85,-.53],[-.35,-.47],[.58,-.51],[.91,-.28],[.98,.17],[.57,.54],[-.29,.49],[-.72,.6],[-1,.31]]:
 [[-.41,-.23],[-.12,-.78],[.45,.5],[-.04,.68]]
 verts.forEach(([x,y],i)=>{
  const a=x+(rng()-.5)*.18,b=y+(rng()-.5)*.11
  if(i===0)shape.moveTo(a,b)
  else shape.lineTo(a,b)
 })
 shape.closePath()
 return new T.ExtrudeGeometry(shape,{depth:wide?.115:.038,bevelSize:wide?.036:.015,bevelThickness:.035,bevelSegments:2})
}

export function theatre(){
 const {scene,camera,setView}=world(0x11090d)
 const rng=seedRng(399)
 const uniforms={time:{value:0},dark:{value:0},loose:{value:1}}
 const curtain=mesh(scene,new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:velvet}))
 curtain.position.z=-5
 const key=new T.DirectionalLight(0xfff4ea,2.7)
 key.position.set(-4,3,4)
 const rim=new T.DirectionalLight(0xff274c,4)
 rim.position.set(2,1,-3)
 const accent=new T.PointLight(0xff2811,12,4)
 const ambient=new T.HemisphereLight(0xe9eaff,0x93243a,1.09)
 scene.add(key,rim,accent,ambient)
 const hand=createHand(true)
 scene.add(hand)
 const map=halo(),spark=glow(hand,map,0xff391a,1.38)
 spark.position.set(-.27,2.82,.27)
 const glass=new T.MeshPhysicalMaterial({
  color:0xfff3ed,roughness:.042,transmission:1,thickness:1.2,
  ior:1.46,dispersion:.15,clearcoat:1,clearcoatRoughness:.09,
  iridescence:.2,iridescenceIOR:1.58,side:T.DoubleSide
 })
 const rimMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 normalV,eye;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   eye=-p.xyz;normalV=normalMatrix*normal;
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec3 normalV,eye;
  void main(){
   vec3 v=normalize(eye),n=normalize(normalV);
   float f=pow(1.-abs(dot(v,n)),10.);
   float h=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.65,1.,.25)))),14.);
   gl_FragColor=vec4(vec3(1.,.91,.74),.015+f*.96+h*.62);
  }`
 })
 const silver=new T.LineBasicMaterial({color:0xffe6e0,transparent:true,opacity:.44})
 const panels=Array.from({length:5},()=>{
  const geom=splinter(rng,true)
  const panel=mesh(scene,geom,glass)
  mesh(panel,geom,rimMat)
  panel.add(new T.LineSegments(new T.EdgesGeometry(geom,28),silver))
  return panel
 })
 const debris=new T.MeshStandardMaterial({color:0xff6856,roughness:.11,metalness:.4,transparent:true,opacity:.38})
 const chips=Array.from({length:66},(_,i)=>{
  const piece=mesh(scene,splinter(rng,false),debris)
  return {piece,a:i*2.4,k:rng(),z:rng()*10-4}
 })
 const start=performance.now()
 return {scene,camera,update(s){
  const {p,t,aspect}=s
  const dark=smooth(p,.8,.98),arrival=.39+.61*smooth(p,0,.29)
  const burst=sat((performance.now()-start)/960)
  setView(s)
  curtain.scale.set(14*aspect+1,14,1)
  uniforms.time.value=t
  uniforms.loose.value=(.07+.93*burst)*(1-.93*dark)
  uniforms.dark.value=dark
  rim.color.setRGB(1-dark,.04+dark*.23,.055+.2*dark)
  hand.userData.pose(t,0)
  hand.position.set(.36*Math.sin(p*10),-5.8+arrival*3.34-3*dark,-.84)
  hand.rotation.set(-.32+Math.cos(t)*.04,.69*Math.sin(p*6),-.13+Math.sin(p*9)*.15)
  hand.scale.setScalar(.88+arrival*.38)
  spark.material.opacity=arrival*(1-dark)*(.79+Math.sin(t*6)*.18)
  spark.getWorldPosition(accent.position)
  accent.position.z+=.5
  accent.intensity=4*spark.material.opacity
  const fit=Math.min(1,aspect*.93)
  panels.forEach((m,i)=>{
   const d=(p-.355-.11*i)/.11
   m.visible=Math.abs(d)<1.1
   if(!m.visible)return
   const side=i%2?1:-1
   m.scale.set(2.22*fit,1.94*Math.max(.62,fit),1)
   m.position.set(side*d*(2.85+aspect*.6),d*2.78+Math.sin(t+i)*.07,1.86+d*3.72)
   m.rotation.set(.08+Math.sin(t+i)*.08,-.16*side+.55*d,side*.078+.43*d)
  })
  chips.forEach(({piece,a,k,z},i)=>{
   const launch=burst<1&&i<42
   const phase=launch?1-(1-burst)**2:1
   const r=launch?phase*(6+6*k):2.3+3*k
   const az=a+t*.042
   piece.position.set(Math.cos(az)*r*aspect,Math.sin(az)*r,launch?phase*7:z)
   piece.rotation.set(az+t*.38,k*7+t*.46,az)
   piece.scale.setScalar((launch?.44+k*.84:.14+k*.6)*(1-dark))
  })
 }}
}

function noteMap(){
 return artwork(960,408,(c,w,h)=>{
  c.fillStyle='#d6dac7';c.fillRect(0,0,w,h)
  c.strokeStyle='#375948';c.fillStyle='#224439'
  for(let k=0;k<9;k++)c.strokeRect(15+k*2,15+k*2,w-30-k*4,h-30-k*4)
  for(const x of [182,480,778]){
   c.save();c.translate(x,203)
   for(let i=0;i<92;i++){
    c.beginPath();c.ellipse(0,0,110,58,i*.068,0,tau)
    c.strokeStyle='#50775c78';c.lineWidth=.68;c.stroke()
   }
   c.restore()
  }
  c.textAlign='center'
  c.font='bold 22px Georgia'
  c.fillText('WEBNXT     •     STUDIO     CREDIT',480,65)
  c.font='bold 99px Georgia'
  c.fillText('100',183,238);c.fillText('100',779,238)
  c.beginPath();c.ellipse(480,199,93,129,0,0,tau);c.fill()
  c.fillStyle='#e6eed8';c.font='italic bold 147px Georgia';c.fillText('W',470,244)
  c.fillStyle='#224439';c.font='bold 19px monospace';c.fillText('NOT LEGAL TENDER',480,362)
  c.fillText('WX 0014',160,74);c.fillText('WX 0014',792,348)
  const rng=seedRng(7)
  for(let i=0;i<50000;i++){c.fillStyle=i%2?'#0c1b1b33':'#fff4';c.fillRect(rng()*w,rng()*h,1,1)}
 })
}
const curl=`
uniform float time;
uniform float burn;
varying vec2 st;
void main(){
 st=uv;
 vec3 p=position;
 p.z+=sin(uv.x*6.28+time)*.23+cos(uv.y*4.+time*.61)*.13;
 p.z+=burn*.55*sin(uv.x*10.+uv.y*3.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fire=`
uniform sampler2D note;
uniform float burn;
uniform float time;
varying vec2 st;
float hash(vec2 a){return fract(sin(dot(a,vec2(12.97,78.1)))*43758.541);}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
 vec2 uv=gl_FrontFacing?st:vec2(1.-st.x,st.y);
 vec2 edge=min(st,1.-st)*vec2(1.92,1.);
 float grit=noise(st*vec2(15.,8.))*.11+noise(st*43.)*.045+noise(st*112.)*.025;
 float d=min(edge.x,edge.y)+grit-.84*burn+.036;
 if(d<0.)discard;
 vec3 paper=texture2D(note,uv).rgb*(.71+.25*cos(st.x*6.28+time));
 vec3 p=mix(vec3(.022,.005,.001),paper,smoothstep(.015,.06,d));
 p+=vec3(2.,.33,.013)*exp(-d*96.)*smoothstep(.0,.04,burn);
 p+=vec3(1.,.86,.25)*(1.-smoothstep(.001,.007,d));
 gl_FragColor=vec4(p,1.);
 #include <colorspace_fragment>
}`

function clipping(title,lines,id){
 return artwork(768,354,(c,w,h)=>{
  c.fillStyle='#d6e7d6';c.fillRect(0,0,w,h)
  c.fillStyle='#123c37';c.textAlign='left'
  c.font='bold 23px Georgia';c.fillText('THE DAILY BRIEF',38,48)
  c.font='bold 16px monospace';c.fillText('WORK    /    0'+id,576,48)
  c.fillRect(38,61,692,3)
  c.font='italic 46px Georgia'
  lines.forEach((line,i)=>c.fillText(line,40,132+i*52))
  c.fillRect(38,216,692,1)
  c.beginPath();c.arc(76,264,33,0,tau);c.fill()
  c.fillStyle='#d6e7d6';c.beginPath();c.arc(76,256,11,0,tau);c.fill()
  c.beginPath();c.arc(76,291,23,Math.PI,tau);c.fill()
  c.fillStyle='#123c37';c.font='bold 21px Georgia';c.fillText(title,127,272)
  c.font='16px monospace';c.fillText('WEBNXT    /    STUDIO LETTERS',442,271)
  for(let i=0;i<3;i++)c.fillRect(38,305+i*8,692,2)
 })
}
function rag(width,height,rng){
 const strip=new T.PlaneGeometry(width,height,15,5)
 const pos=strip.attributes.position
 for(let i=0;i<pos.count;i++){
  const u=strip.attributes.uv.getX(i),v=strip.attributes.uv.getY(i)
  if(v===0||v===1)pos.setY(i,pos.getY(i)+(rng()-.5)*Math.min(.15,height*.26))
  if(u===0||u===1)pos.setX(i,pos.getX(i)+(rng()-.5)*.16)
  pos.setZ(i,.11*Math.sin(u*6.28)+.035*Math.cos(u*15+v*4))
 }
 strip.computeVertexNormals()
 return strip
}
function glyphs(){
 return artwork(1600,1024,(c,w,h)=>{
  const rand=seedRng(844)
  const equations=['f(x) = ax² + bx + c','y = mx + b','∑ n = n(n + 1) / 2','A = P(1 + r/n)ⁿ','X → ∞','∫ f(t) dt','Δv = aΔt','P(A ∩ B)','sin²θ + cos²θ = 1']
  for(let i=0;i<28;i++){
   c.save();c.translate(rand()*w,rand()*h);c.rotate((rand()-.5)*.7)
   c.strokeStyle=c.fillStyle='#b4e8c5'
   c.font='italic '+Math.round(24+28*rand())+'px Georgia'
   if(i%3===0){
    c.beginPath();c.moveTo(-50,0);c.lineTo(50,0);c.lineTo(50,-70);c.closePath();c.stroke()
    c.beginPath();c.arc(0,0,32,0,tau);c.stroke()
   }else c.fillText(equations[i%equations.length],0,0)
   c.restore()
  }
 })
}
function portal(scene,map){
 const root=new T.Group()
 scene.add(root)
 const mint=new T.MeshBasicMaterial({color:0xd7fff3,side:T.DoubleSide})
 const teal=new T.MeshBasicMaterial({color:0x3df1af,side:T.DoubleSide})
 const edge=new T.MeshBasicMaterial({color:0x8cffd0,transparent:true,opacity:.24,blending:T.AdditiveBlending,side:T.DoubleSide})
 const marks=new T.RingGeometry(.963,1,10,1,0,tau/20*.78)
 const loop=new T.TorusGeometry(1,.008,5,84)
 const haze=new T.TorusGeometry(1,.032,6,84)
 const arches=Array.from({length:16},(_,i)=>{
  const arch=new T.Group()
  root.add(arch)
  const ring=mesh(arch,loop,i%2?mint:teal)
  ring.scale.setScalar(1.056)
  const light=mesh(arch,haze,edge)
  light.scale.setScalar(1.056)
  const dashes=new T.InstancedMesh(marks,i%2?teal:mint,20)
  for(let j=0;j<20;j++)dashes.setMatrixAt(j,new T.Matrix4().makeRotationZ(j*tau/20))
  arch.add(dashes)
  return arch
 })
 const beacon=glow(root,map,0xadffce,14)
 beacon.position.z=-35
 const flash=mesh(root,new T.PlaneGeometry(50,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthTest:false,depthWrite:false}))
 flash.renderOrder=20
 return (p,hold,t,fit)=>{
  const onset=smooth(p,.82,.97)
  root.visible=onset>.001
  if(!root.visible)return
  const dive=smooth(hold,.06,1)
  arches.forEach((arch,i)=>{
   arch.position.z=-i*2.35+2.25+20*dive
   const r=onset*fit*(1.03+Math.min(i,3)*.5)*(1-.27*hold)
   arch.scale.setScalar(r)
   arch.rotation.z=(i%2?1:-1)*(i+t*(.29+i*.012)+dive*1.8)
  })
  beacon.scale.setScalar(13+140*dive**5)
  beacon.material.opacity=.8*onset
  flash.material.opacity=smooth(hold,.82,1)
 }
}

export function paper(){
 const {scene,camera,setView}=world(0x021919)
 const rng=seedRng(1414),map=halo()
 const cloth=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glyphs(),transparent:true,opacity:.15,depthWrite:false}))
 cloth.position.z=-10
 const fog=glow(scene,map,0x166854,19)
 fog.position.z=-8
 const cash=noteMap()
 const bill=new T.PlaneGeometry(3.95,1.68,32,10)
 bill.computeBoundingSphere()
 const notes=Array.from({length:14},(_,i)=>{
  const uniforms={time:{value:0},burn:{value:0},note:{value:cash}}
  const material=new T.ShaderMaterial({vertexShader:curl,fragmentShader:fire,uniforms,side:T.DoubleSide})
  const m=mesh(scene,bill,material)
  return {m,uniforms,i,a:rng()*tau,k:rng()}
 })
 const sparks=new Float32Array(550*3)
 const sparksGeo=new T.BufferGeometry()
 sparksGeo.setAttribute('position',new T.BufferAttribute(sparks,3))
 const embers=new T.Points(sparksGeo,new T.PointsMaterial({map,size:.12,transparent:true,color:0xff8335,blending:T.AdditiveBlending,depthWrite:false}))
 embers.frustumCulled=false
 scene.add(embers)
 const sky=new T.HemisphereLight(0xc4ffe9,0x286559,1.32)
 const key=new T.DirectionalLight(0xe7fff9,1.25)
 key.position.set(-2,4,3)
 scene.add(sky,key)
 const scraps=new T.MeshStandardMaterial({color:0xc5e4ce,side:T.DoubleSide,roughness:.9})
 const lengths=Array.from({length:7},()=>rag(.76+rng()*1.28,.07+rng()*.29,rng))
 const shreds=Array.from({length:115},(_,i)=>{
  const m=mesh(scene,lengths[i%lengths.length],scraps)
  return {m,a:rng()*tau,r:rng(),d:rng()*22,k:rng()}
 })
 const press=[
  ['Beyond a degree',['Your work can speak','before your résumé does.']],
  ['On hiring',['What’s the most impressive','thing you’ve built?']],
  ['Proof of skill',['The best way to show a skill','is to use it.']]
 ].map(([title,lines],i)=>mesh(scene,rag(4.6,2.1,rng),new T.MeshBasicMaterial({map:clipping(title,lines,i+1),side:T.DoubleSide})))
 const gate=portal(scene,map)
 return {scene,camera,update(s){
  const {p,t,aspect,hold=0}=s
  const fit=Math.min(1,aspect*1.05)
  const phase=smooth(p,.32,.58),ash=smooth(p,.03,.16)*(1-smooth(p,.41,.58))
  setView(s,9-hold*1.8)
  cloth.scale.set(18*aspect+4,19,1)
  cloth.position.x=Math.sin(t*.27)*.4
  cloth.material.opacity=.13*(1-phase)
  fog.material.opacity=.5+phase*.37
  notes.forEach(({m,uniforms,i,a,k})=>{
   const progress=(p-.017*i)/.32
   m.visible=progress<1
   if(!m.visible)return
   const z=progress*12-5
   const dist=(9-z)*.41
   const slot=i%2?1:-1
   const hero=i===0
   m.position.set(slot*aspect*dist*(hero?.24:.22+.62*k)+.35*Math.sin(t+a),dist*.74*Math.sin(a)+Math.sin(t*.84+a)*.38,z+(hero?2:0))
   m.rotation.set(.3*Math.sin(a+t*.67)+progress*.54,.28*Math.cos(a+t*.55)+progress*(i%3?1.5:4),.45*Math.sin(a+t*.38)+progress*.63*slot)
   m.scale.setScalar((hero?1.28:.76+.4*k)*Math.max(.62,fit))
   uniforms.time.value=t*.92+a
   uniforms.burn.value=smooth(progress,.09,1)
  })
  embers.visible=ash>.001||phase>.05
  embers.material.opacity=ash*.82+.16*phase
  embers.material.color.setRGB(1-.4*phase,.22+.6*phase,.03+.72*phase)
  for(let i=0;i<sparks.length/3;i++){
   const n=i/550
   sparks[3*i]=6.8*aspect*Math.sin(i*98)+Math.cos(t+i)*.28
   sparks[3*i+1]=(t*(.67+n*1.84)+i*.71)%12-6
   sparks[3*i+2]=Math.cos(i)*6
  }
  sparksGeo.attributes.position.needsUpdate=true
  const scatter=phase*(1-smooth(p,.83,.98))
  shreds.forEach(({m,a,r,d,k})=>{
   m.visible=scatter>.001
   if(!m.visible)return
   const z=((p*65+d+t*.29)%22)-14
   const radius=1.42+r*(9-z)*.58
   m.position.set(radius*Math.cos(a)*aspect,radius*Math.sin(a)+.3*Math.sin(t*.79+d),z)
   m.rotation.set(a+t*.49+k,t*.63+d,a+p*9)
   m.scale.setScalar(scatter*(.29+k)*smooth(8-z,0,2))
  })
  press.forEach((m,i)=>{
   const d=(p-.53-i*.116)/.126
   m.visible=Math.abs(d)<1
   if(!m.visible)return
   const side=i%2?1:-1
   m.position.set(side*(aspect>1?2.6:.32)*Math.cos(d),side*1.25-3.48*d,d*5.9)
   m.rotation.set(.13*Math.sin(t),side*.29*Math.cos(t*.82+i),side*.22+Math.sin(t*.61)*.1)
   m.scale.setScalar(Math.max(.59,fit)*smooth(1-Math.abs(d),0,.45))
  })
  gate(p,hold,t,Math.max(.67,fit))
 }}
}


