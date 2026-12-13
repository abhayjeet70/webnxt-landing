import * as T from 'three'

// Follow the boundary of the transparent wordmark, including letter counters.
function outline(img){
 const c=document.createElement('canvas')
 const w=c.width=451,h=c.height=126
 const ctx=c.getContext('2d')
 ctx.drawImage(img,0,0,w,h)
 const pixels=ctx.getImageData(0,0,w,h).data
 const solid=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&pixels[(y*w+x)*4+3]>127
 const edges=new Map(),path=new T.ShapePath()
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(solid(x,y)){
  const n=y*w+x
  if(!solid(x,y-1))edges.set(n,n+1)
  if(!solid(x+1,y))edges.set(n+1,n+w+1)
  if(!solid(x,y+1))edges.set(n+w+1,n+w)
  if(!solid(x-1,y))edges.set(n+w,n)
 }
 while(edges.size){
  let n=edges.keys().next().value
  let pts=[]
  while(edges.has(n)){
   pts.push(new T.Vector2(n%w-w/2,h/2-Math.floor(n/w)))
   const next=edges.get(n);edges.delete(n);n=next
  }
  if(pts.length<18)continue
  for(let j=0;j<6;j++){
   const len=pts.length
   pts=pts.map((p,i)=>p.clone().multiplyScalar(.5).addScaledVector(pts[(i+len-1)%len],.25).addScaledVector(pts[(i+1)%len],.25))
  }
  const loop=pts.filter((_,i)=>!(i%3))
  path.moveTo(loop[0].x,loop[0].y)
  loop.slice(1).forEach(v=>path.lineTo(v.x,v.y))
  path.currentPath.closePath()
 }
 return path.toShapes(false)
}

export function mount(host,img){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-225.5,225.5,63,-63,.1,1000)
 cam.position.z=440
 const shape=new T.ExtrudeGeometry(outline(img),{depth:7,bevelSize:2.1,bevelThickness:2.7,bevelSegments:7})
 shape.translate(0,0,-3.5)
 const material=new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexShader:`varying vec3 n;varying vec3 pos;
  void main(){n=normalMatrix*normal;pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;varying vec3 pos;uniform float clock;
  float beam(float y,float c,float w){return exp(-abs(y-c)*w);}
  void main(){
   vec3 v=normalize(n);
   float x=pos.x*.018;
   float y=v.y*.67+pos.y*.012+.14*sin(x+clock*.6)+.09*cos(x*2.6-clock*.72)+.08*v.x;
   vec3 c=mix(vec3(.08,.14,.2),vec3(.91,.98,1.),smoothstep(-.06,.22,y));
   c+=beam(y,-.18,9.)*vec3(.5,.78,.82)+beam(y,.005,48.)*.63;
   c-=smoothstep(.22,.55,y)*vec3(.78,.75,.66);
   c+=beam(y,.62,16.)*vec3(.8,.95,1.)+beam(y,-.5,15.)*vec3(.37,.75,.72);
   c+=beam(x+.7*y,4.*sin(clock*.48),6.)*.62;
   c+=pow(1.-abs(v.z),3.)*vec3(.26,.6,.65);
   gl_FragColor=vec4(c,1.);
  }`
 })
 const logo=new T.Mesh(shape,material)
 scene.add(logo)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(1804,504,false)
 host.append(renderer.domElement)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let frame,tx=0,ty=0
 function move(e){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}
 function paint(ms){
  frame=null
  const time=motion.matches?0:ms*.001
  logo.rotation.y=motion.matches?0:tx*.34+.09*Math.sin(time)
  logo.rotation.x=motion.matches?0:ty*.36+.1*Math.sin(time*.66)
  material.uniforms.clock.value=time
  renderer.render(scene,cam)
  if(!motion.matches&&scrollY<innerHeight)frame=requestAnimationFrame(paint)
 }
 function wake(){if(frame==null)frame=requestAnimationFrame(paint)}
 wake()
 addEventListener('pointermove',move);addEventListener('scroll',wake);motion.addEventListener('change',wake)
 return ()=>{cancelAnimationFrame(frame);removeEventListener('pointermove',move);removeEventListener('scroll',wake);motion.removeEventListener('change',wake);shape.dispose();material.dispose();renderer.dispose();renderer.domElement.remove()}
}
