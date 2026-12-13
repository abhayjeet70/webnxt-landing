import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export function mount(el){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-3,3,3,-3,.1,40)
 camera.position.z=12
 const group=new T.Group()
 scene.add(group)
 // Studio reflection map with long softboxes and dark flags
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const ctx=canvas.getContext('2d')
 const gradient=ctx.createLinearGradient(0,0,0,512)
 ;['#fcffff','#819fa6','#ffffff','#1b343a','#07161a','#bee6e7','#fff'].forEach((c,i)=>gradient.addColorStop(i/6,c))
 ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512)
 for(let i=0;i<4;i++){
  ctx.fillStyle='#111b22';ctx.fillRect(i*256,100,65,280)
  ctx.fillStyle='white';ctx.fillRect(i*256+80,70,85,180)
 }
 const env=new T.CanvasTexture(canvas)
 env.mapping=T.EquirectangularReflectionMapping
 env.colorSpace=T.SRGBColorSpace
 scene.environment=env
 const jade=new T.MeshPhysicalMaterial({color:0x00c3a2,metalness:.68,roughness:.22,clearcoat:1,clearcoatRoughness:.15})
 const silver=new T.MeshStandardMaterial({metalness:1,roughness:.16})
 function mesh(geometry,x,y,z,material=jade){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z);group.add(m);return m
 }
 const ring=new T.Shape()
 ring.absarc(0,0,.81,0,Math.PI*2,false)
 const hole=new T.Path()
 hole.absarc(0,0,.46,0,Math.PI*2,true)
 ring.holes.push(hole)
 const shape=new T.ExtrudeGeometry(ring,{depth:.48,bevelThickness:.135,bevelSize:.13,bevelSegments:14,curveSegments:64}).center()
 mesh(shape,-1.09,1.11,0)
 mesh(shape,1.09,-1.11,0)
 mesh(new RoundedBoxGeometry(.68,5.12,.72,12,.17),0,0,0).rotation.z=-.56
 const balls=[[-2.41,-.53,.7,.28],[2.19,1.56,-.4,.37],[2.52,.56,.4,.12],[-1.92,-1.86,-.4,.16],[-.23,2.38,.3,.1]]
 const satellites=balls.map(([x,y,z,r],i)=>mesh(new T.SphereGeometry(r,48,32),x,y,z,i===1||i===3?jade:silver))
 const light=new T.DirectionalLight(0xffffff,2)
 light.position.set(-4,6,4);scene.add(light)
 let x=0,y=0,visible=true
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 function point(e){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}
 let lastFrame=0
 function draw(ms=0){
  if(ms && ms-lastFrame<32)return
  lastFrame=ms
  const t=motion.matches?0:ms*.001
  group.rotation.set(.2+Math.sin(t)*.075+(t?y*.28:0),-.32+Math.sin(t*.75)*.14+(t?x*.42:0),-.12)
  group.position.y=Math.sin(t*1.3)*.09
  satellites.forEach((m,i)=>m.position.y=balls[i][1]+Math.sin(t*1.6+i)*.15)
  renderer.render(scene,camera)
 }
 function resize(){
  const w=el.clientWidth,h=el.clientHeight
  camera.zoom=Math.min(1,w/h)
  camera.left=-3*w/h;camera.right=-camera.left;camera.updateProjectionMatrix()
  renderer.setSize(w,h);draw()
 }
 function play(){renderer.setAnimationLoop(visible&&!motion.matches?draw:null);draw()}
 resize();el.append(renderer.domElement)
 const ro=new ResizeObserver(resize);ro.observe(el)
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()});io.observe(el)
 window.addEventListener('pointermove',point);motion.addEventListener('change',play)
 return ()=>{
  ro.disconnect();io.disconnect();renderer.setAnimationLoop(null)
  window.removeEventListener('pointermove',point);motion.removeEventListener('change',play)
  group.children.forEach(m=>m.geometry.dispose())
  jade.dispose();silver.dispose();env.dispose();renderer.dispose();renderer.domElement.remove()
 }
}
