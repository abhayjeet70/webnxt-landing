import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const ink=0x102333, pine=0x04645f, mint=0x69e8cd, snow=0xf1ffff, gold=0xffb65c
const clamp=T.MathUtils.clamp
function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 parent.add(g)
 g.position.set(x,y,z)
 return g
}

function buildOffice(scene,texture){
 const stage=group(scene)
 const camera=new T.OrthographicCamera(-7.65,7.65,5.94,-5.94,.1,80)
 const materials=new Map(),geometry=new Map()
 function object(g,shape,color,x,y,z){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.57}))
  const mesh=new T.Mesh(shape,materials.get(color))
  mesh.castShadow=mesh.receiveShadow=true
  mesh.position.set(x,y,z)
  g.add(mesh)
  return mesh
 }
 function box(g,color,x,y,z,w,h,d,r=0){
  const key=[w,h,d,r].join()
  if(!geometry.has(key))geometry.set(key,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d))
  return object(g,geometry.get(key),color,x,y,z)
 }
 const sphere=new T.SphereGeometry(1,16,12)
 function oval(g,c,x,y,z,w,h=w,d=w){
  const m=object(g,sphere,c,x,y,z)
  m.scale.set(w,h,d)
  return m
 }
 function drum(g,c,x,y,z,r,h,base=r){
  return object(g,new T.CylinderGeometry(r,base,h,24),c,x,y,z)
 }
 function screen(g,file,x,y,z,w,h){
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(file),transparent:true}))
  plane.position.set(x,y,z)
  g.add(plane)
  return plane
 }
 function plant(parent,x,y,z,s){
  const pot=group(parent,x,y,z)
  pot.scale.setScalar(s)
  drum(pot,snow,0,.32,0,.38,.64,.27)
  drum(pot,ink,0,.65,0,.34,.025)
  for(let j=0;j<10;j++){
   const leaf=group(pot,0,.66,0)
   leaf.rotation.y=j*2.4
   leaf.rotateZ(.2+j*.105)
   oval(leaf,[pine,mint,0x149580][j%3],0,.57,0,.16,.69,.065)
  }
 }
 const sun=new T.DirectionalLight(0xfff8ed,2.25)
 sun.position.set(5,10,4)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:32})
 sun.shadow.mapSize.set(1024,1024)
 sun.shadow.normalBias=.024
 sun.shadow.bias=-.0003
 scene.add(sun,new T.HemisphereLight(0xf1ffff,0xb6e5f8,1.76))
 box(stage,ink,0,-.31,0,10.2,.6,8.2,.2)
 box(stage,mint,0,-.11,0,10.22,.08,8.21,.04)
 box(stage,0xd2eae8,0,.005,0,10,.1,8,.05)
 for(let n=-4;n<5;n++)box(stage,0xa8cece,n,.057,0,.014,.005,8)
 for(let n=-3;n<4;n++)box(stage,0xa8cece,0,.057,n,10,.005,.014)
 box(stage,pine,0,2.28,-3.94,10,4.55,.22,.08)
 box(stage,0xbededc,-4.94,2.28,0,.22,4.55,8,.08)
 box(stage,ink,0,4.57,-3.94,10.12,.1,.28)
 box(stage,ink,-4.94,4.57,0,.28,.1,8.08)
 // Illuminated studio sign and ribbed wall
 for(let i=0;i<17;i++)box(stage,0x0e8781,-4.63+i*.295,2.31,-3.78,.1,4.35,.11)
 box(stage,snow,-2.23,3.02,-3.59,4.1,1.23,.18,.09)
 screen(stage,'webnxtlogo.png',-2.23,3.03,-3.49,3.8,1.06)
 box(stage,ink,2.53,2.64,-3.77,4.18,3.18,.13)
 box(stage,0xbefaff,2.53,2.64,-3.69,3.98,2.98,.06)
 for(let i=0;i<15;i++){
  const h=.3+Math.sin(i*7)**2*1.1
  box(stage,i%2?0x81cbd4:0x9cdde6,.75+i*.25,1.17+h/2,-3.64,.24,h,.018)
 }
 for(let i=0;i<5;i++)box(stage,ink,.55+i*.99,2.64,-3.6,.07,3,.08)
 box(stage,ink,2.53,3.31,-3.59,4.02,.075,.08)
 box(stage,snow,2.53,1.12,-3.51,4.4,.13,.46)
 const wall=group(stage,-4.79,0,.5)
 wall.rotation.y=Math.PI/2
 box(wall,ink,0,2.73,0,5.8,2.9,.14,.07)
 screen(wall,'windsor.webp',0,2.73,.08,5.55,2.67)
 box(wall,pine,0,.56,.32,5.85,1,.7,.08)
 for(let j=-2;j<=2;j++){
  box(wall,0x57c9b6,j*1.14,.57,.69,1.1,.91,.05)
  box(wall,ink,j*1.14,.87,.72,.28,.045,.04)
 }
 plant(wall,2.52,1.06,.29,.45)
 plant(stage,4.15,.055,-2.87,1.32)
 plant(stage,-3.52,.055,3.18,.89)
 box(stage,0x3cafa8,0,.077,.2,6.5,.04,5.2,.02)
 for(let n=0;n<7;n++)box(stage,0x8ee3cf,0,.1,2.1+n*.09,6.24,.01,.032)
 const heads=[]
 function worker(x,z,shirt,skin,hair,file,rotation){
  const desk=group(stage,x,.11,z)
  desk.rotation.y=rotation
  box(desk,snow,0,1.08,0,2.68,.14,1.16,.065)
  for(const dx of [-1.12,1.12])box(desk,ink,dx,.51,0,.1,1,.9,.035)
  box(desk,ink,0,1.42,-.28,.14,.56,.1)
  box(desk,ink,0,1.92,-.29,1.75,1.02,.12,.055)
  screen(desk,file,0,1.92,-.222,1.64,.91)
  box(desk,ink,0,1.18,.32,.85,.055,.25,.02)
  drum(desk,gold,.95,1.32,.17,.12,.34)
  drum(desk,ink,.95,1.494,.17,.092,.01)
  drum(desk,ink,0,.36,1.1,.09,.69)
  drum(desk,ink,0,.055,1.1,.43,.09)
  box(desk,ink,0,.68,1.1,.88,.19,.88,.08)
  box(desk,ink,0,1.13,1.49,.9,1,.17,.08)
  box(desk,shirt,0,1.19,1.04,.74,.94,.54,.22)
  for(const side of [-1,1]){
   box(desk,ink,.21*side,.76,.66,.32,.32,.76,.13)
   box(desk,ink,.21*side,.43,.35,.31,.74,.31,.13)
   box(desk,snow,.21*side,.12,.22,.33,.2,.52,.09)
   oval(desk,shirt,.39*side,1.34,.84,.15,.18,.35).rotation.x=.38
   oval(desk,skin,.32*side,1.29,.48,.13,.1,.27)
  }
  drum(desk,skin,0,1.65,1.04,.16,.32)
  const head=group(desk,0,1.71,1.04)
  heads.push(head)
  oval(head,skin,0,.29,0,.34,.4,.34)
  oval(head,hair,0,.48,.06,.37,.3,.37)
  oval(head,hair,0,.3,.19,.34,.32,.22)
  for(const side of [-1,1]){
   oval(head,ink,.14*side,.28,-.31,.032,.05,.03)
   oval(head,skin,.32*side,.25,0,.075,.1,.07)
  }
  if(shirt===gold)oval(head,hair,0,.77,.18,.2)
 }
 worker(-1.45,-1.5,gold,0xc77d56,ink,'sharda.webp',0)
 worker(1.48,-1.5,ink,0xf0b085,0x542e26,'kota.webp',0)
 worker(-.38,1.55,pine,0xa56142,ink,'manasvi.webp',Math.PI)
 const table=group(stage,3.74,0,1.85)
 drum(table,pine,0,.56,0,.16,1)
 drum(table,pine,0,.14,0,.56,.14)
 drum(table,snow,0,1.09,0,.89,.12)
 plant(table,0,1.16,0,.43)
 for(const z of [-1.23,1.23]){
  drum(table,ink,0,.38,z,.35,.63)
  drum(table,gold,0,.73,z,.41,.16)
 }
 for(const x of [-2.8,1.5]){
  box(stage,ink,x,4.44,-2.53,.07,.07,2.64)
  drum(stage,ink,x,4.04,-1.24,.024,.8)
  drum(stage,ink,x,3.55,-1.24,.15,.33,.49)
  drum(stage,0xffebb0,x,3.375,-1.24,.43,.045)
 }
 return {camera,draw(t,x,y,scroll){
  const angle=.78+x*.12+scroll*.54
  camera.position.set(Math.sin(angle)*18,13+y*3,Math.cos(angle)*18)
  camera.lookAt(0,2.08,0)
  heads.forEach((h,i)=>{h.rotation.y=Math.sin(t*.8+i*2)*.26;h.rotation.x=Math.sin(t*1.8+i)*.08})
 }}
}

function buildReel(scene,texture,files,index){
 const camera=new T.PerspectiveCamera(40,2,.1,60)
 const wheel=group(scene)
 let angle=index(),target=angle,last=angle
 const rim=new T.MeshStandardMaterial({color:0x275661,metalness:.68,roughness:.3})
 const edge=new T.MeshBasicMaterial({color:0x66ffe9})
 const body=new RoundedBoxGeometry(6.24,3.58,.34,4,.15)
 const stripe=new RoundedBoxGeometry(6.26,3.59,.09,3,.045)
 const display=new T.PlaneGeometry(6.03,3.38)
 const spacing=Math.PI*2/files.length
 const panels=files.map((src,i)=>{
  const arm=group(wheel)
  arm.rotation.y=i*spacing
  const panel=group(arm,0,0,7)
  panel.add(new T.Mesh(body,rim))
  panel.add(new T.Mesh(stripe,edge))
  const screen=new T.Mesh(display,new T.MeshBasicMaterial({map:texture(src+'.webp',6.03/3.38)}))
  screen.position.z=.175
  panel.add(screen)
  return screen
 })
 const glow=new T.PointLight(0x73f9ff,110)
 glow.position.set(2,4,9)
 scene.add(glow,new T.HemisphereLight(0xffffff,0x224466,1.5))
 const dust=new T.BufferGeometry()
 const coords=[]
 for(let i=0;i<2200;i++){
  const a=i*2.4,r=3+Math.random()*9
  coords.push(Math.cos(a)*r,Math.sin(a)*r*.6,Math.random()*10)
 }
 dust.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const stars=new T.Points(dust,new T.PointsMaterial({size:.034,color:0xa1fff2,transparent:true,opacity:.65}))
 scene.add(stars)
 const rings=group(scene,0,0,2)
 for(let j=0;j<4;j++){
  const ring=new T.Mesh(new T.TorusGeometry(6+j*.54,.014,6,128),new T.MeshBasicMaterial({color:0x47edcd,transparent:true,opacity:.35}))
  ring.rotation.set(1.04,j*.26,.45)
  rings.add(ring)
 }
 return {camera,draw(t,x,y,scroll,dt,reduced,drag){
  const current=index()
  let delta=current-last
  if(Math.abs(delta)>files.length/2)delta-=Math.sign(delta)*files.length
  target+=delta
  last=current
  angle=reduced?target:T.MathUtils.damp(angle,target-drag,6.5,dt)
  wheel.rotation.y=-angle*spacing
  const transit=Math.abs(Math.sin(angle*Math.PI))
  camera.position.set(x*1.45,y*.68,14.3+transit*1.8)
  camera.lookAt(0,0,7)
  stars.rotation.z=t*.025
  rings.rotation.z=t*.12
  panels.forEach((screen,i)=>{
   const relative=(i-angle)*spacing
   screen.parent.rotation.y=-Math.sin(relative)*1.38
   screen.parent.visible=Math.cos(relative)>-.15
   const brightness=.44+.56*Math.max(0,Math.cos((angle-i)*spacing))**4
   screen.material.color.setScalar(brightness)
  })
 }}
}

export function mountWorld(el,files,index){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
 const canvas=renderer.domElement
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35))
 const scene=new T.Scene()
 const office=!files
 const studio=office && el.closest('.studioSectionGrid')
 let orbit=0
 renderer.shadowMap.enabled=office
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 let visible=false,disposed=false,ready=false,frame=0,prev=0,time=0,failed=false
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const loader=new T.TextureLoader()
 const textures=[]
 let pending=0
 function fallback(){
  failed=true
  el.classList.remove('rendered')
  cancelAnimationFrame(frame)
 }
 function texture(src,aspect){
  pending++
  const map=loader.load('/'+src,()=>{
   if(disposed)return
   if(aspect){
    const ratio=map.image.width/map.image.height
    map.repeat.set(Math.min(1,aspect/ratio),Math.min(1,ratio/aspect))
    map.offset.set((1-map.repeat.x)/2,(1-map.repeat.y)/2)
   }
   pending--
   if(!pending){ready=true;start()}
  },undefined,fallback)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  textures.push(map)
  return map
 }
 const world=office?buildOffice(scene,texture):buildReel(scene,texture,files,index)
 const surface=el.parentElement
 let x=0,y=0,tx=0,ty=0,drag=0
 function move(e){
  const rect=surface.getBoundingClientRect()
  tx=clamp((e.clientX-rect.left)/rect.width*2-1,-1,1)
  ty=clamp(1-(e.clientY-rect.top)/rect.height*2,-1,1)
  if(!office&&e.buttons)drag=clamp(parseFloat(e.target.closest('.panel')?.style.getPropertyValue('--shift')||'0')/rect.width,-.4,.4)
 }
 function reset(){tx=ty=drag=0}
 function render(now){
  frame=0
  if(disposed||!visible||!ready||failed)return
  const dt=Math.min(.08,(now-prev)/1000)
  prev=now
  const reduced=motion.matches
  time+=reduced?0:dt
  x=reduced?0:T.MathUtils.damp(x,tx,5,dt)
  y=reduced?0:T.MathUtils.damp(y,ty,5,dt)
  // The canvas sticks in place. Track the grid that keeps scrolling behind it.
  let scroll=0
  if(studio && !reduced){
   const stacked=matchMedia('(max-width: 790px)').matches
   const rect=(stacked?el:studio).getBoundingClientRect()
   const start=innerHeight*.8
   const travel=stacked ? start+rect.height*.45 : start+rect.height-el.clientHeight-92
   const progress=clamp((start-rect.top)/Math.max(1,travel),0,1)
   orbit=T.MathUtils.damp(orbit,progress*2-1,7,dt)
   scroll=orbit
  }else if(!office && !reduced){
   scroll=clamp(-el.getBoundingClientRect().top/el.clientHeight,0,1)
  }
  world.draw(time,x,y,scroll,dt,reduced,drag)
  renderer.render(scene,world.camera)
  el.classList.add('rendered')
  if(!reduced)start()
 }
 function start(){
  if(!frame&&visible&&ready&&!failed&&!disposed)frame=requestAnimationFrame(render)
 }
 function resize(){
  const w=el.clientWidth,h=el.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false)
  if(!office){world.camera.aspect=w/h;world.camera.updateProjectionMatrix()}
  start()
 }
 el.append(canvas)
 const ro=new ResizeObserver(resize)
 ro.observe(el)
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()})
 io.observe(el)
 surface.addEventListener('pointermove',move)
 surface.addEventListener('pointerleave',reset)
 surface.addEventListener('pointerup',reset)
 surface.addEventListener('pointercancel',reset)
 motion.addEventListener('change',start)
 canvas.addEventListener('webglcontextlost',fallback)
 resize()
 return {refresh:start,dispose(){
  disposed=true
  cancelAnimationFrame(frame)
  ro.disconnect();io.disconnect()
  surface.removeEventListener('pointermove',move)
  surface.removeEventListener('pointerleave',reset)
  surface.removeEventListener('pointerup',reset)
  surface.removeEventListener('pointercancel',reset)
  motion.removeEventListener('change',start)
  canvas.removeEventListener('webglcontextlost',fallback)
  scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose();obj.shadow?.dispose()})
  textures.forEach(map=>map.dispose())
  renderer.dispose()
  canvas.remove()
 }}
}


