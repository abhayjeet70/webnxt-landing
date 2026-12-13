import * as T from 'three'
const tau=Math.PI*2, V=T.Vector3, mix=T.MathUtils.lerp, step=T.MathUtils.smoothstep
function add(parent,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material)
 m.position.set(x,y,z); parent.add(m); return m
}
function painted(draw,size=256){
 const c=document.createElement('canvas')
 c.width=c.height=size
 draw(c.getContext('2d'),size)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
// Painted matcap keeps the highlights consistent through the three lighting environments.
function finish(skin){
 const matcap=painted((ctx,n)=>{
  const pixels=ctx.createImageData(n,n)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i*2/n-1,y=1-2*j/n,z=Math.sqrt(Math.max(0,1-x*x-y*y))
   const key=Math.max(0,.5*x+.74*y+.49*z)
   const edge=Math.pow(1-z,2)
   const glow=Math.pow(Math.max(0,.35*x+.42*y+.836*z),skin?15:68)
   const strip=Math.exp(-(((x+.77)**2)*380+(y-.1)**2*5))
   const color=skin?
    [158+92*key+40*edge,75+118*key+78*edge,59+99*key+92*edge]:
    [5+92*key+76*edge,84+161*key+128*edge,88+46*key+143*edge]
   color.forEach((v,k)=>{pixels.data[4*(i+n*j)+k]=v+(skin?24:130)*(glow+.42*strip)+Math.random()*3})
   pixels.data[4*(i+n*j)+3]=255
  }
  ctx.putImageData(pixels,0,0)
 })
 return new T.MeshMatcapMaterial({matcap,vertexColors:true})
}
// A continuous loft along the bone path. Compression creases are shaded in the vertex colours.
function loft(parent,material,radii,sides=20){
 const geo=new T.BufferGeometry(), indices=[], colors=[]
 const positions=new T.BufferAttribute(new Float32Array(radii.length*sides*3),3)
 radii.forEach(([a,b,v=1],j)=>{
  for(let k=0;k<sides;k++){
   colors.push(v,v,v)
   const i=j*sides+k,next=j*sides+(k+1)%sides
   if(j)indices.push(i-sides,i,next,next,next-sides,i-sides)
  }
 })
 geo.setAttribute('position',positions);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 add(parent,geo,material).frustumCulled=false
 const dir=new V(),across=new V(),up=new V(),axis=new V(1,0,0)
 return pts=>{
  pts.forEach((p,j)=>{
   dir.subVectors(pts[Math.min(j+1,pts.length-1)],pts[Math.max(j-1,0)]).normalize()
   up.crossVectors(axis,dir).normalize()
   across.crossVectors(dir,up)
   for(let k=0;k<sides;k++){
    const u=Math.cos(tau*k/sides)*radii[j][0],v=Math.sin(tau*k/sides)*radii[j][1]
    positions.setXYZ(j*sides+k,p.x+across.x*u+up.x*v,p.y+across.y*u+up.y*v,p.z+across.z*u+up.z*v)
   }
  })
  positions.needsUpdate=true;geo.computeVertexNormals()
 }
}
export function createHand(skin=false){
 const hand=new T.Group(),mat=finish(skin)
 const palm=[
  [-7,1.04,.91],[-4,.92,.72],[-2.4,.69,.5],[-1.6,.615,.425],[-1.1,.61,.4],[-.92,.64,.41],[-.63,.76,.43],[-.35,.87,.445],[0,.95,.43],[.45,.974,.37],[.72,.96,.344],[.95,.93,.305],[1.09,.87,.25],[1.17,.66,.16],[1.2,.32,.08],[1.215,.01,.01]
 ]
 loft(hand,mat,palm.map(([,w,d])=>[w,d]),44)(palm.map(([y])=>new V(0,y,0)))
 const nailMat=new T.MeshMatcapMaterial({matcap:mat.matcap,color:skin?0xffd9d7:0xc8ffef})
 const digits=[
  [-.705,.81,2.19,.223,.113],[-.223,.91,2.28,.23,.025],[.253,.87,2.1,.216,-.088],[.694,.72,1.78,.188,-.22],[-.58,-.32,2.18,.275,.89]
 ].map(([x,y,len,r,angle],i)=>{
  const thumb=i===4,n=40
  const pts=Array.from({length:n+1},()=>new V())
  const update=loft(hand,mat,pts.map((_,k)=>{
   const q=k/n
   const groove=(Math.exp(-((q-.45)**2)*2000)+Math.exp(-((q-.723)**2)*2300))
   const shape=r*(1.08-.26*q+(1-step(q,0,.37))*(thumb?.48:.18)-groove*.056)*Math.sqrt(Math.max(0,1-Math.max(0,(q-.895)/.105)**2))
   return [shape,shape*(1.16-.25*q),(.78+.22*step(q,0,.27))*(1-.18*groove)]
  }))
  const nail=add(hand,new T.SphereGeometry(1,16,10),nailMat)
  nail.scale.set(r*.56,r*.78,.033)
  const bend=new V(),side=new V(),normal=new V(),matrix=new T.Matrix4()
  return (t,point)=>{
   const f=mix(.07+.08*Math.sin(t*1.25+i),i===0?.005:thumb?.69:1.04,point)
   pts[0].set(x,y,thumb?.075:0)
   const az=angle*(1-point*.6)+(thumb?point*.54:0)
   for(let k=1;k<=n;k++){
    const q=(k-.5)/n
    const tilt=f*((thumb?.63:.84)*step(q,.05,.28)+1.47*step(q,.38,.51)+.88*step(q,.66,.78))+(thumb?.26:.02)
    const bearing=az*(1-.52*step(q,.38,.66))-(thumb?(.22+point*.27)*step(q,.58,.9):0)
    bend.set(-Math.sin(bearing)*Math.cos(tilt),Math.cos(bearing)*Math.cos(tilt),Math.sin(tilt))
    pts[k].copy(pts[k-1]).addScaledVector(bend,len/n)
   }
   update(pts)
   side.set(1,0,0);normal.crossVectors(side,bend).normalize();side.crossVectors(bend,normal)
   nail.position.copy(pts[35]).addScaledVector(normal,-r*.765)
   nail.quaternion.setFromRotationMatrix(matrix.makeBasis(side,bend,normal))
  }
 })
 hand.userData.pose=(t,point=0)=>digits.forEach(fn=>fn(t,point))
 hand.userData.pose(0)
 return hand
}
function haze(tint){
 const tex=painted(c=>{
  const grad=c.createRadialGradient(128,128,0,128,128,128)
  grad.addColorStop(0,'#ffffff');grad.addColorStop(.44,'#ffffff73');grad.addColorStop(1,'#ffffff00')
  c.fillStyle=grad;c.fillRect(0,0,256,256)
 })
 return new T.Sprite(new T.SpriteMaterial({map:tex,color:tint,transparent:true,depthWrite:false}))
}
function meadow(group){
 const stone=new T.MeshStandardMaterial({color:0xfffaef,roughness:.85})
 const shaft=new T.CylinderGeometry(.47,.58,1,128,1)
 const pos=shaft.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),factor=.98+.038*Math.cos(Math.atan2(x,z)*24)
  pos.setXYZ(i,x*factor,pos.getY(i),z*factor)
 }
 shaft.computeVertexNormals()
 const col=new T.Group()
 const plate=new T.BoxGeometry(1.6,.23,1.6)
 ;[[-6,-6,9],[-3.95,-8,7.3],[-2,-11,3.5],[2.1,-12,6.4],[4.5,-8,8.4],[6.6,-5,5.3],[-8.6,-2,7.6],[9,-3,10]].forEach(([x,z,h])=>{
  const pillar=col.clone();group.add(pillar);pillar.position.set(x,-3.3,z)
  add(pillar,shaft,stone,0,h/2,0).scale.y=h
  add(pillar,plate,stone,0,.14,0)
  for(const [y,r] of [[.31,.72],[.47,.64],[.58,.6],[h-.28,.53],[h-.16,.56],[h,.67]]){
   add(pillar,new T.CylinderGeometry(r,r,.125,40),stone,0,y,0)
  }
  add(pillar,plate,stone,0,h+.16,0)
 })
 const bank=new T.SphereGeometry(1,32,18)
 const grass=new T.MeshStandardMaterial({color:0x689b6f})
 const heads=new T.InstancedMesh(new T.IcosahedronGeometry(.072,0),new T.MeshStandardMaterial(),3800)
 const dummy=new T.Object3D(),colors=[0xffacdc,0x936cf8,0xe492ec,0xffef88,0xe7e1ff,0xaab885,0x82b38b].map(c=>new T.Color(c))
 group.add(heads)
 for(const side of [-1,1]){
  add(group,bank,grass,side*7,-3.71,-5).scale.set(5,.94,11)
 }
 for(let i=0;i<heads.count;i++){
  const u=Math.random()*2-1,v=(Math.random()*2-1)*Math.sqrt(1-u*u)
  dummy.position.set((7+u*5)*(i%2?1:-1),-3.68+Math.sqrt(1-u*u-v*v)*.94,-5+11*v)
  dummy.scale.set(.55,.55+Math.random()*3.5,.6)
  dummy.rotation.z=Math.random()-.5;dummy.updateMatrix()
  heads.setMatrixAt(i,dummy.matrix);heads.setColorAt(i,colors[i%7])
 }
 const pond=add(group,new T.PlaneGeometry(44,44),new T.ShaderMaterial({
  uniforms:{time:{value:0}},
  vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 q;uniform float time;
   void main(){
    float r=sin(43.*q.y+3.*sin(2.*q.x+time)+time)*sin(85.*q.y+time+q.x);
    float sun=exp(-pow(abs(q.x-1.+.65*r),2.)*.84);
    vec3 col=mix(vec3(.035,.42,.44),vec3(.72,1.,.97),smoothstep(-4.,12.,q.y));
    gl_FragColor=vec4(col+sun*(.25+.34*r)+.048*r,1.);
    #include <colorspace_fragment>
   }`
 }),0,-3.25,0)
 pond.rotation.x=-Math.PI/2
 const cloud=haze(0xffffff)
 for(let i=0;i<23;i++){
  const m=cloud.clone()
  m.position.set(Math.random()*36-18,2+Math.sin(i)*4,-15+Math.random()*4)
  m.scale.set(8+Math.random()*7,2+Math.random()*3,1)
  group.add(m)
 }
 const rays=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.145,
 map:painted(c=>{
  const g=c.createLinearGradient(0,0,256,0)
  g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#fff0')
  c.fillStyle=g;c.fillRect(0,0,256,256)
 })})
 for(let i=0;i<13;i++){
  const ray=add(group,new T.PlaneGeometry(.15+Math.random()*1.65,22),rays,Math.random()*10-5,2,-3)
  ray.rotation.z=-.51+Math.random()*.12
 }
 return pond
}
export function garden(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,65)
 const left=createHand(),right=createHand(true)
 const garden=new T.Group()
 const sun=new T.DirectionalLight(0xfff0d5,2.25)
 sun.position.set(5,8,4)
 scene.add(left,right,garden,sun,new T.HemisphereLight(0xffffef,0x85c9be,1.77))
 scene.background=new T.Color(0xdffaf6)
 scene.fog=new T.FogExp2(0xe3ffff,.052)
 const pond=meadow(garden)
 const spark=haze(0xffffea)
 spark.material.blending=T.AdditiveBlending
 scene.add(spark)
 const light=haze(0xfffce8)
 light.position.set(5,5,-5);light.scale.set(13,13,1);garden.add(light)
 const edge=new T.MeshStandardMaterial({color:0xfffdf3,metalness:.18})
 const disc=new T.CylinderGeometry(.45,.45,.135,48)
 const logos=[['W','#12816e'],['G','#367bea'],['in','#0468a4'],['S','#634bea'],['N','#cf3e63'],['a','#182639'],['M','#e5902b'],['X','#13111b']]
 const coins=logos.map(([label,c])=>{
  const print=painted(ctx=>{
   ctx.fillStyle='white';ctx.fillRect(0,0,256,256)
   ctx.strokeStyle='#ceeceb';ctx.lineWidth=4
   ctx.beginPath();ctx.arc(128,128,118,0,tau);ctx.stroke()
   ctx.font='900 152px Arial';ctx.textBaseline='middle';ctx.textAlign='center'
   ctx.fillStyle=c;ctx.fillText(label,128,136)
  })
  const face=new T.MeshStandardMaterial({map:print})
  return add(scene,disc,[edge,face,face])
 })
 const petals=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshStandardMaterial({color:0xff9db5}),120)
 const dummy=new T.Object3D()
 garden.add(petals)
 const tip=new V(-.8,3,.1)
 let phase=0,prev=0
 return {scene,camera,update({t,p,x=0,y=0,aspect,hold=0,velocity=0}){
  const drift=step(p,.25,.56),reach=step(p,.36,.83),entry=.72+.28*step(p,0,.21)
  const width=Math.min(1,aspect)
  phase+=Math.min(.08,Math.max(0,t-prev))*(.49+Math.min(Math.abs(velocity),3)*1.8)
  prev=t
  camera.aspect=aspect;camera.position.set(x*.53,y*.39,11-hold*2.4)
  camera.lookAt(0,0,0);camera.updateProjectionMatrix()
  garden.visible=drift>0
  scene.background.setRGB(.74-.27*drift,.96-.13*drift,.94)
  scene.fog.density=.047;scene.fog.near=9
  garden.position.y=-8*(1-drift)
  pond.material.uniforms.time.value=t
  for(let i=0;i<petals.count;i++){
   const z=(i*8.12)%16-9
   dummy.position.set(Math.sin(i*657+t*.09)*10,6-((i*6.3+t*(.29+i%5*.052))%12),z)
   dummy.rotation.set(i+t*.44,i*21+t,i+t*.34)
   dummy.scale.set(.105,.026,.068).multiplyScalar(i%3*.45+.45)
   dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix)
  }
  petals.instanceMatrix.needsUpdate=true
  const size=mix(1.23,.96,reach)*Math.max(.55,width)
  const tilt=mix(-.62,-1.17+.12*Math.sin(t*.4),entry)
  left.rotation.set(-.12+.16*Math.sin(t*.37),mix(.53,-.15,reach),mix(tilt,-1.52,reach),'ZXY')
  left.scale.setScalar(size)
  const gap=Math.min(1.24,1.35*aspect)
  const end=tip.clone().multiplyScalar(-size).applyQuaternion(left.quaternion)
  left.position.set(mix((-5+entry*4.35)*width,end.x-gap,reach),mix(-7+entry*6.72,end.y,reach),mix(.27,end.z,reach))
  left.userData.pose(t,reach)
  right.visible=drift>.12
  right.scale.setScalar(size)
  right.rotation.set(.07,-.42,1.32,'ZXY')
  right.position.copy(tip).multiplyScalar(-size).applyQuaternion(right.quaternion)
  right.position.x+=gap+(1-reach)*6;right.position.y-=(1-reach)*5
  right.userData.pose(t+1,1)
  const burst=step(p,.25,.46)
  spark.position.set(.05,.25,.59).multiplyScalar(size).applyQuaternion(left.quaternion).add(left.position)
  spark.material.opacity=entry*(1-burst);spark.scale.setScalar(2.5+.22*Math.sin(t*4))
  coins.forEach((coin,i)=>{
   const a=i*tau/coins.length+phase+p*6
   coin.visible=burst<1
   coin.position.set(Math.cos(a)*(2+burst*9),-.92+Math.sin(a)*(.6+burst*10),Math.sin(a)*(2+burst*3)).multiplyScalar(size).applyQuaternion(left.quaternion).add(left.position)
   coin.scale.setScalar(size*(1-burst*.66))
   coin.rotation.set(1.25+.57*Math.sin(a),-a*1.2,phase+i)
  })
 }}
}


