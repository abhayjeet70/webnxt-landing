import React,{useEffect,useRef} from 'react'
import {Logo} from './showcase'

function threads(canvas){
 const c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 let frame,w,h
 const dots=Array.from({length:320},()=>[Math.random(),Math.random(),Math.random()])
 function draw(ms){
  const t=motion.matches?0:ms/2400
  c.clearRect(0,0,w,h)
  for(const [x,y,r] of dots){
   c.fillStyle='rgba(173,255,243,'+(.14+.52*r)+')'
   c.beginPath();c.arc(x*w,y*h+8*Math.sin(x*12+t),r*1.35,0,7);c.fill()
  }
  c.globalCompositeOperation='lighter'
  for(let i=0;i<65;i++){
   const k=i/65
   c.strokeStyle=i%6?'rgba(60,200,190,.115)':'rgba(167,227,255,.42)'
   c.lineWidth=i%6?.65:1.1
   c.beginPath()
   for(let j=0;j<=200;j++){
    const x=j/200
    const y=.82+.23*Math.sin(5*x-1.2+k*1.5+t*.25)+.078*Math.sin(12*x+2*k-t*.76)+.19*(k-.5)*Math.cos(9*x+t*.4)
    c.lineTo(x*w,h*y)
   }
   c.stroke()
  }
  c.globalCompositeOperation='source-over'
  if(!motion.matches&&scrollY<h)frame=requestAnimationFrame(draw)
  else frame=null
 }
 function resize(){
  const d=Math.min(1.5,devicePixelRatio)
  w=canvas.clientWidth;h=canvas.clientHeight
  canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
  cancelAnimationFrame(frame);draw(performance.now())
 }
 function wake(){if(frame==null&&scrollY<h)draw(performance.now())}
 const observer=new ResizeObserver(resize);observer.observe(canvas)
 addEventListener('scroll',wake);motion.addEventListener('change',resize)
 return ()=>{observer.disconnect();cancelAnimationFrame(frame);removeEventListener('scroll',wake);motion.removeEventListener('change',resize)}
}

export default function Hero({hello}){
 const host=useRef(),target=useRef(),slot=useRef(),bg=useRef()
 useEffect(()=>{
  const el=host.current,mark=target.current
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const stop=threads(bg.current)
  let dispose,alive=true
  const img=el.querySelector('img')
  Promise.all([img.decode(),import('./metal')]).then(([,module])=>{
   if(alive)dispose=module.mount(el,img)
  }).catch(()=>{})
  function align(){
   const a=slot.current.getBoundingClientRect(),b=mark.getBoundingClientRect()
   let f=Math.min(1,Math.max(0,scrollY/(innerHeight*.55)))
   f=f*f*(3-2*f)
   const x=a.left+(b.left-a.left)*f,y=(a.top+scrollY)*(1-f)+b.top*f
   el.style.width=a.width+'px'
   el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(1+f*(b.width/a.width-1))+')'
   const fade=motion.matches?1:Math.max(0,(f-.82)/.18)
   el.style.opacity=1-fade
   mark.style.opacity=fade
   mark.closest('header').classList.toggle('filled',scrollY>innerHeight*.42)
  }
  const ro=new ResizeObserver(align);ro.observe(slot.current);ro.observe(mark)
  align();addEventListener('scroll',align);addEventListener('resize',align);motion.addEventListener('change',align)
  return ()=>{alive=false;dispose?.();stop();ro.disconnect();removeEventListener('scroll',align);removeEventListener('resize',align);motion.removeEventListener('change',align)}
 },[])
 return <>
 <header><div className="wrap">
  <a href="#home" ref={target} className="brand"><Logo/></a>
  <nav><a href="#offers">Offers</a><a href="#work">Our work</a><a href="#faq">FAQ</a></nav>
  <a className="talk" href={hello}>Let’s talk ↗</a>
 </div></header>
 <div ref={host} className="metal" aria-hidden="true"><Logo/></div>
 <main id="home">
  <canvas className="threads" ref={bg} aria-hidden="true"/>
  <div className="heroBody">
   <small>Grand opening &nbsp; / &nbsp; 14 December</small>
   <div ref={slot} className="slot"/>
   <h1>Go live for <em>30% less.</em></h1>
   <p>Websites, online stores and social media packages from <b>₹5,600.</b></p>
   <div className="actions"><a className="btn" href="#offers">Explore offers ↓</a><a href="#work">See our work ↗</a></div>
  </div>
 </main>
 </>
}
