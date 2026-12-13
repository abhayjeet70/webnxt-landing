import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// A model-scale waterfront. Bake static details into coloured meshes, while
// keeping interactive buildings and animated elements independently movable.
export function city(){
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-20,20,15,-15,.1,160)
 const ray=new T.Raycaster()
 const clamp=T.MathUtils.clamp
 const land=new T.Group()
 scene.add(land)
 const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.69})
 const white=0xfffdf5, blue=0x2397b0, navy=0x153853, glass=0x75cbd4
 const lawn=0x91d9ae, pine=0x087c76, mint=0x2ce1bd, road=0x6b929f
 let seed=43673
 function rand(){ seed=seed*16807%2147483647; return seed/2147483647 }
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  parent.add(g)
  g.position.set(x,y,z)
  return g
 }
 function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z)
  parent.add(m)
  return m
 }
 const cube=new T.BoxGeometry().toNonIndexed()
 const sphere=new T.SphereGeometry(1,12,8).toNonIndexed()
 const cylinder=new T.CylinderGeometry(1,1,1,28).toNonIndexed()
 let batch=[]
 function stamp(form,c,x,y,z,w,h,d,ry=0,rz=0){
  const g=form.clone()
  g.scale(w,h,d).rotateZ(rz).rotateY(ry).translate(x,y,z)
  const color=new T.Color(c)
  const colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)color.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  batch.push(g)
 }
 function box(...args){stamp(cube,...args)}
 function drum(c,x,y,z,r,h){stamp(cylinder,c,x,y,z,r,h,r)}
 function bake(parent,material=lit){
  const m=mesh(parent,mergeGeometries(batch,false),material)
  batch.forEach(g=>g.dispose())
  batch=[]
  return m
 }
 function texture(w,h,paint){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  paint(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
 }
 const pool=new T.ShaderMaterial({
  uniforms:{time:{value:0}},
  vertexShader:`varying vec2 position2;
    void main(){position2=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 position2;uniform float time;
   void main(){
    vec2 p=position2;
    float t=time*.55;
    float d=length(p);
    float wave=sin(3.*p.x+sin(8.*p.y+t)*2.+t)+sin(14.*p.y+cos(p.x*4.-t));
    vec3 sea=mix(vec3(.21,.83,.76),vec3(.045,.53,.68),smoothstep(10.,25.,d+wave*.5));
    sea+=.18*smoothstep(1.75,2.,wave);
    sea=mix(sea,vec3(.87,.99,1.),smoothstep(17.,34.,d));
    gl_FragColor=vec4(sea,1.);
    #include <colorspace_fragment>
   }`
 })
 mesh(scene,new T.PlaneGeometry(170,170),pool,0,-.34,0).rotation.x=-Math.PI/2
 scene.background=new T.Color(0xeffffe)
 scene.add(new T.HemisphereLight(0xf9ffff,0xc9e6fb,1.72))
 const key=new T.DirectionalLight(0xfff4d2,2.35)
 key.position.set(12,18,-5)
 scene.add(key)
 const front=new T.DirectionalLight(0xcaf6fc,.92)
 front.position.set(4,6,18)
 scene.add(front)
 const shadeMap=texture(128,128,(ctx,w,h)=>{
  const fill=ctx.createRadialGradient(64,64,5,64,64,64)
  fill.addColorStop(0,'#001b31cc');fill.addColorStop(1,'#001b3100')
  ctx.fillStyle=fill;ctx.fillRect(0,0,w,h)
 })
 const shade=new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity:.68,depthWrite:false})
 function shadow(x,y,z,w,h){
  mesh(land,new T.PlaneGeometry(w,h),shade,x,y,z).rotation.x=-Math.PI/2
 }
 function tree(x,z,s=1){
  box(0x638477,x,.56,z,.1,.72,.1)
  stamp(sphere,rand()<.44?0x25af7e:pine,x,.62+.32*s,z,.29*s,.56*s,.29*s)
 }
 function park(x,z){
  box(lawn,x,.2,z,3.88,.13,3.88)
  box(white,x,.271,z,3.86,.02,.32)
  for(let i=0;i<9;i++)tree(x+rand()*3.1-1.55,z+(i%2?1:-1)*(.5+rand()),.66+rand()*.5)
 }
 // Sand, sea walls, promenades, avenues and crosswalks.
 box(road,0,-.16,0,24.5,.52,24.5)
 for(let i=-2;i<=2;i++){
  const run=4.6
  box(0xfae2b1,12.66,-.2,i*run,1.2,.27,run)
  for(let j=0;j<7;j++){
   const z=i*run+(j-3)*.66
   stamp(sphere,0xffefc8,13.1,-.24,z,.59+rand()*.48,.18,.72)
  }
  box(white,i*run,-.15,12.32,run,.54,.25)
  box(white,12.10,.09,i*run,.23,.32,run)
  box(white,-12.1,.09,i*run,.23,.32,run)
  for(let j=-2;j<=2;j++){
   const x=i*run,z=j*run
   box(0xe8f0eb,x,.125,z,4.02,.12,4.02)
   for(let k=-3;k<=3;k++){
    box(white,x+k*.5,.106,z+2.3,.28,.011,.028)
    box(white,x+2.3,.106,z+k*.5,.028,.011,.28)
   }
   for(let k=-2;k<=2;k++){
    box(white,x+1.8,.11,z+2.3+k*.094,.19,.01,.046)
    box(white,x+2.3+k*.094,.11,z+1.8,.046,.01,.19)
   }
   if(Math.abs(i)+Math.abs(j)===4 || (i===-1&&j===1)){
    park(x,z);continue
   }
   tree(x-1.67,z+1.63,.73)
   tree(x+1.65,z-1.62,.95)
   tree(x-1.66,z-1.60,.63)
   shadow(x-.36,.198,z+.3,5.8,5.2)
  }
 }
 for(let j=-9;j<11;j+=2){
  const c=j%3?mint:0xff9061
  box(navy,12.64,.4,j,.045,1,.045)
  stamp(new T.ConeGeometry(.43,.25,12).toNonIndexed(),c,12.64,.92,j,1,1,1)
 }
 // Timber marina with moored sailboats.
 for(let i=0;i<3;i++){
  const x=-7+i*2.9
  box(0xcda977,x,-.13,14.2,.45,.19,3.85)
  for(let j=0;j<14;j++)box(white,x,-.028,12.55+j*.25,.49,.014,.018)
  for(const z of [13.45,15.56]){
   stamp(sphere,white,x+.8,-.25,z,.36,.26,.82)
   box(navy,x+.8,.44,z,.033,1.4,.033)
   stamp(new T.ConeGeometry(.34,1.14,3).toNonIndexed(),white,x+.81,.61,z,.27,1,1,.3)
  }
 }
 bake(land)
 const buildings=[],targets=[]
 const sites=[
  ['Netflix',-2,-1,5.7,0xc94342],['Amazon',-1,-2,3.4,0xe39629],
  ['Samsung',0,-2,6.4,0x184590],['Uber',1,-2,4.1,0x142d3b],
  ['Airbnb',2,-1,3.65,0xeb736f],['Stripe',2,0,4.1,0x6060c6],
  ['Intel',2,1,2.2,0x158bcc],['Apple',1,1,2.1,0x49667f],
  ['Launchpad',-2,1,4.7,pine],['Webnxt',0,0,4.4,pine],
  ['Design',-1,0,3.1,blue],['Studio',1,0,2.2,pine],
  ['Motion',-1,-1,5.35,blue],['Software',0,-1,6.4,navy],
  ['Research',1,-1,5.2,blue],['Marketing',-2,0,2.6,navy],
  ['Media',0,1,1.65,pine],['Commerce',-1,2,1.78,blue],
  ['Analytics',0,2,1.5,pine],['Branding',1,2,1.7,navy]
 ]
 function label(parent,name,c,h,w,d){
  const icon=texture(512,144,(ctx,width,height)=>{
   ctx.fillStyle='#'+new T.Color(c).getHexString()
   ctx.fillRect(0,0,width,height)
   ctx.fillStyle='white'
   ctx.font='bold 95px Arial'
   ctx.textAlign='center'
   ctx.fillText(name,256,106,450)
  })
  const mat=new T.MeshBasicMaterial({map:icon})
  mesh(parent,new T.PlaneGeometry(w,w*.28),mat,0,h,d/2+.03)
  mesh(parent,new T.PlaneGeometry(d,d*.28),mat,w/2+.03,h,0).rotation.y=Math.PI/2
 }
 const halo=group(land)
 for(const [name,i,j,h,c] of sites){
  const lot=group(land,i*4.6,.19,j*4.6)
  if(name==='Webnxt'){
   drum(white,0,.15,0,1.95,.3)
   drum(pine,0,.35,0,1.7,.1)
   stamp(sphere,white,0,.39,0,1.53,1.65,1.53)
   for(let a=0;a<20;a++)drum(white,1.57*Math.sin(a*Math.PI/10),.7,1.57*Math.cos(a*Math.PI/10),.06,.72)
  }else if(name==='Launchpad'){
   drum(0xa3bfd0,0,.13,0,1.45,.26)
   drum(white,0,2.26,0,.49,3.9)
   stamp(new T.ConeGeometry(.49,1.1,24).toNonIndexed(),white,0,4.76,0,1,1,1)
   for(const dx of [-.62,.62]){
    drum(0xe88d48,dx,1.5,0,.22,2.4)
    stamp(sphere,white,dx,2.72,0,.22,.46,.22)
   }
   drum(navy,0,3.62,0,.505,.38)
   for(let k=0;k<9;k++)box(pine,-.95,.25+k*.5,-.58,.66,.08,.85)
   for(const x of [-1.24,-.68])box(navy,x,2.25,-.57,.08,4.4,.73)
  }else if(name==='Amazon'||name==='Apple'){
   drum(white,0,.18,0,1.84,.36)
   if(name==='Amazon'){
    stamp(sphere,glass,0,.39,0,1.74,2.25,1.74)
    mesh(lot,new T.SphereGeometry(1.76,18,10,0,Math.PI*2,0,Math.PI/2),new T.MeshBasicMaterial({color:white,wireframe:true}),0,.39,0).scale.y=1.29
   }else{
    drum(glass,0,.84,0,1.64,1.1)
    drum(white,0,1.47,0,1.78,.22)
    drum(pine,0,1.6,0,.92,.055)
   }
   label(lot,name,c,.91,1.85,3.42)
  }else{
   const w=i===0?2.81:2.42, d=2.4
   box(glass,0,h*.5,0,w,h,d)
   for(let y=.25;y<h-.5;y+=.36)box(y<.6?navy:white,0,y,0,w+.03,.09,d+.03)
   for(let n=0;n<=6;n++){
    box(n%3?blue:white,-w/2+w*n/6,h*.5,0,.065,h,d+.06)
    box(n%3?blue:white,0,h*.5,-d/2+d*n/6,w+.06,h,.065)
   }
   box(white,0,h,0,w+.12,.16,d+.12)
   box(0xbcd9df,0,h+.12,0,w-.32,.11,d-.32)
   for(let n=-1;n<=1;n++)box(white,n*.59,h+.24,-.45,.49,.29,.69)
   if(name==='Netflix'){
    box(navy,0,h+.59,0,1.9,.95,.65)
    for(const x of [-.32,.32])box(c,x,h+.76,.39,.19,1.22,.18)
    box(0xff2638,0,h+.76,.44,.19,1.36,.18,0,.5)
   }
   label(lot,name,c,h-.43,w+.08,d+.08)
  }
  const body=bake(lot,lit.clone())
  body.name=name
  targets.push(body)
  buildings.push({lot,body})
 }
 const ticker=texture(2048,160,(ctx,w,h)=>{
  ctx.fillStyle='#008e74';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='white';ctx.font='bold 82px monospace'
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(let n=0;n<2;n++)ctx.fillText('JOIN THE WAITLIST •',w*(.25+n*.5),h*.51,w/2-26)
 })
 const haloBody=mesh(halo,new T.CylinderGeometry(1.71,1.71,4.5,72,1,true),
  new T.MeshBasicMaterial({color:mint,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}),0,2.7,0)
 const textRing=mesh(halo,new T.CylinderGeometry(1.74,1.74,.74,72,1,true),new T.MeshBasicMaterial({map:ticker}),0,4.08,0)
 const lightBand=mesh(halo,new T.TorusGeometry(1.73,.07,8,64),new T.MeshBasicMaterial({color:0xcffff5}),0,3.5,0)
 lightBand.rotation.x=Math.PI/2
 const ripples=[]
 for(let j=0;j<3;j++){
  const ripple=mesh(halo,new T.RingGeometry(.978,1,80),new T.MeshBasicMaterial({color:mint,transparent:true,opacity:1,depthWrite:false}),0,.42,0)
  ripple.rotation.x=-Math.PI/2
  ripples.push(ripple)
 }
 const marker=group(halo,0,5.7,0)
 const star=new T.Shape()
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,r=i%2?.18:.67
  star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
 }
 star.closePath()
 mesh(marker,new T.ExtrudeGeometry(star,{depth:.1,bevelThickness:.04,bevelSize:.04,bevelSegments:3}),new T.MeshStandardMaterial({color:0xffc540,emissive:0xd98f23}))
 const cars=[]
 for(let j=0;j<17;j++){
  const car=group(land)
  box(j%3===0?0xffbe49:white,0,.225,0,.46,.16,.18)
  box(navy,0,.32,0,.28,.09,.15)
  bake(car)
  if(j%2)car.rotation.y=Math.PI/2
  cars.push(car)
 }
 const fog=texture(384,256,(ctx,w,h)=>{
  for(let j=0;j<70;j++){
   const x=w*(.28+rand()*.44),y=h*(.35+rand()*.3),r=24+rand()*76
   const fill=ctx.createRadialGradient(x,y,0,x,y,r)
   fill.addColorStop(0,'rgba(255,255,255,.56)')
   fill.addColorStop(1,'rgba(232,255,255,0)')
   ctx.fillStyle=fill
   ctx.fillRect(0,0,w,h)
  }
 })
 const clouds=[]
 for(let i=0;i<16;i++){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:fog,depthTest:false,depthWrite:false,transparent:true}))
  scene.add(sprite)
  sprite.renderOrder=5
  clouds.push(sprite)
 }
 const target=new T.Vector3(),offset=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3()
 const view=new T.Vector3(.71,1.05,1).normalize()
 const shift=new T.Vector2(),goal=new T.Vector2()
 let mag=1,wanted=1,hovered=null,last=0
 function reset(){goal.set(0,0);wanted=1;hovered=null}
 function pick(x,y){
  ray.setFromCamera({x,y},camera)
  return ray.intersectObjects(targets,false)[0]?.object.name??null
 }
 function pan(dx,dy){
  goal.x=clamp(goal.x-dx*camera.right*2,-14,14)
  goal.y=clamp(goal.y+dy*camera.top*2,-10,10)
 }
 function update({stage,p,t,x=0,y=0,aspect}){
  const map=stage===5
  const f=map?1:T.MathUtils.smoothstep(p,0,1)
  const dt=clamp(t-last,.016,.1)
  last=t
  if(!map)reset()
  mag=T.MathUtils.damp(mag,wanted,10,dt)
  shift.lerp(goal,1-Math.exp(-12*dt))
  const height=Math.max(29,37/aspect)*(1.42-.42*f)/mag
  camera.left=-(camera.right=height*aspect/2)
  camera.bottom=-(camera.top=height/2)
  camera.updateProjectionMatrix()
  offset.copy(view).applyAxisAngle(new T.Vector3(0,1,0),-.46*(1-f)+.026*x)
  offset.y+=.42*(1-f)+.014*y
  offset.normalize()
  right.crossVectors(camera.up,offset).normalize()
  up.crossVectors(offset,right)
  target.set(0,.55,0).addScaledVector(right,shift.x).addScaledVector(up,shift.y)
  camera.position.copy(target).addScaledVector(offset,62)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  land.updateMatrixWorld()
  pool.uniforms.time.value=t
  textRing.rotation.y=-t*.43
  haloBody.material.opacity=.32+Math.sin(t*2)*.07
  lightBand.position.y=.44+(t*.37%1)*4.5
  marker.position.y=5.88+.18*Math.sin(t*2.4)
  marker.quaternion.copy(camera.quaternion)
  ripples.forEach((r,i)=>{
   const a=(t*.39+i/3)%1
   r.scale.setScalar(1.72+a*2.75)
   r.material.opacity=1-a
  })
  buildings.forEach(({lot,body})=>{
   const over=body.name===hovered
   lot.position.y=T.MathUtils.damp(lot.position.y,over?.62:.19,16,dt)
   body.material.emissive.setHex(over?0x006951:0)
  })
  cars.forEach((car,i)=>{
   const lane=4.6*(i%5-2)+2.16
   const pos=(t*(1.05+i*.07)+i*6.37)%22-11
   car.position.set(i%2?lane:pos,0,i%2?pos:lane)
  })
  clouds.forEach((s,i)=>{
   s.visible=!map&&p<.995
   if(!s.visible)return
   const a=i*2.4
   const radius=(.04+i*.021+f*.57)
   const size=.68+.2*Math.sin(i)
   s.scale.set(height*size*1.6,height*size,1)
   s.position.copy(target).addScaledVector(offset,28+i)
    .addScaledVector(right,(Math.sin(a)*radius+.07*Math.cos(t*.2+a))*height*aspect)
    .addScaledVector(up,Math.cos(a)*radius*height)
   s.material.opacity=1-T.MathUtils.smoothstep(p,.14,1)
  })
 }
 cube.dispose();sphere.dispose();cylinder.dispose()
 return {scene,camera,update,pick,pan,reset,
  hover(x,y){hovered=Number.isFinite(x+y)?pick(x,y):null;return hovered},
  zoom(factor){wanted=clamp(wanted*factor,.75,4.8)}
 }
}

