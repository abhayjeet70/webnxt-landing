import React,{useMemo,useRef} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import * as T from 'three'

// Round the cut corners of a folded W before machining each layer.
function makePlate(){
 const points=[[-2.34,1.45],[-1.36,1.45],[-.86,-.36],[-.36,1.06],[.36,1.06],[.86,-.36],[1.36,1.45],[2.34,1.45],[1.33,-1.48],[.46,-1.48],[0,-.16],[-.46,-1.48],[-1.33,-1.48]].map(([x,y])=>new T.Vector2(x,y))
 const path=new T.Shape()
 points.forEach((p,i)=>{
  const a=p.clone().lerp(points[(i+points.length-1)%points.length],.12)
  const b=p.clone().lerp(points[(i+1)%points.length],.12)
  if(!i)path.moveTo(a.x,a.y)
  else path.lineTo(a.x,a.y)
  path.quadraticCurveTo(p.x,p.y,b.x,b.y)
 })
 path.closePath()
 return new T.ExtrudeGeometry(path,{depth:.046,bevelThickness:.032,bevelSize:.035,bevelSegments:5,curveSegments:8})
}
const vertexShader=`varying vec3 n,p;void main(){
 p=position;
 n=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader=`varying vec3 n,p;
uniform float clock;
uniform float layer;
float stripe(float x,float center,float width){return exp(-abs(x-center)*width);}
void main(){
 vec3 norm=normalize(n);
 float t=clock*.53;
 float x=p.x*.73;
 float y=p.y*.42+.32*sin(x+t)+norm.y*.94+norm.x*.37+.14*cos(x*3.-t)+layer*.012;
 vec3 base=vec3(.029,.073,.097);
 vec3 silver=vec3(.83,.97,.99);
 vec3 green=vec3(.23,1.,.81);
 vec3 c=mix(base,silver,smoothstep(-.32,.22,y));
 c=mix(c,base,smoothstep(.23,.49,y));
 c+=stripe(y,.56,39.)*.8+stripe(y,.76,8.)*green+stripe(y,-.44,7.)*silver*.74+stripe(y,-.74,25.)*green;
 c+=stripe(x+y*.4,1.7*sin(t),7.)*.28;
 c*=.74+.26*cos(layer*.59);
 c+=pow(1.-abs(norm.z),3.)*green*.52;
 if(layer==4.||layer==10.)c=mix(c,green,.67);
 gl_FragColor=vec4(c,1.);
}`
function Fold({progress}){
 const group=useRef()
 const geometry=useMemo(makePlate,[])
 const mats=useMemo(()=>Array.from({length:15},(_,i)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{layer:{value:i},clock:{value:0}}})),[])
 useFrame(({clock,pointer},dt)=>{
  const t=clock.elapsedTime,s=progress.current
  group.current.rotation.y=T.MathUtils.damp(group.current.rotation.y,-.49+.15*Math.sin(t*.56)+pointer.x*.24+s*1.9,5,dt)
  group.current.rotation.x=T.MathUtils.damp(group.current.rotation.x,.25+.12*pointer.y+.12*Math.cos(t*.54),6,dt)
  group.current.rotation.z=.17+.045*Math.sin(t*.8)-s*.56
  group.current.position.y=.08*Math.sin(t)
  group.current.children.forEach((m,i)=>{
   m.position.z=(7-i)*(.123+.014*Math.sin(t*.78)+s*.08)
   mats[i].uniforms.clock.value=t
  })
 })
 return <group ref={group} rotation={[.28,-.55,.18]}>{mats.map((material,i)=><mesh key={i} geometry={geometry} material={material}/>)}</group>
}
export default function Sculpture({progress,active,ready}){
 return <Canvas frameloop={active?'always':'never'} camera={{position:[0,0,8],fov:42}} gl={{alpha:true,antialias:true}} dpr={[1,1.65]} onCreated={ready}><Fold progress={progress}/></Canvas>
}
