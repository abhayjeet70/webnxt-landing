import { Draw, InnerTitle } from './components/ui/draw'
﻿import { work } from './data.js'
import World from './World.jsx'
import React,{useEffect,useRef,useState} from 'react'

export function Logo(){
 return <img className="wordmark" src="/webnxtlogo.png" width="451" height="126" alt="Webnxt"/>
}

export function Opening(){
 const [done,finish]=useState(false)
 useEffect(()=>{
  const timer=setTimeout(()=>finish(true),1650)
  return ()=>clearTimeout(timer)
 },[])
 if(done) return null
 return (
  <div className="opening" aria-hidden="true">
   <div className="openingLogo"><Logo/></div>
   <div className="openingTitle">
    <span>GRAND LAUNCH</span>
    <span>14TH DEC</span>
   </div>
  </div>
 )
}

const categories=Object.keys(work)
const reels=Object.fromEntries(categories.map(name=>[name,work[name].slice(0,6)]))
export function Work(){
 const dialog=useRef(null)
 const workRef=useRef(null)
 const [index,setIndex]=useState(0)
 const [category,setCategory]=useState('Websites')
 const [grid,setGrid]=useState(false)
 const projects=(grid?work:reels)[category]
 const [file,title]=projects[index]
 const half=projects.length>>1
 const [paused,setPaused]=useState(false)
 function step(delta){
  setIndex(i=>(i+delta+projects.length)%projects.length)
 }
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('shown')
    observer.unobserve(entry.target)
   }
  },{threshold:.08})
  document.querySelectorAll('.step').forEach(el=>observer.observe(el))
  return ()=>observer.disconnect()
 },[])
 useEffect(()=>{
  if(paused||matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
  const root=workRef.current
  if(!root) return undefined
  let visible=false
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting},{threshold:.35})
  io.observe(root)
  const id=setInterval(()=>{if(visible) setIndex(i=>(i+1)%projects.length)},3800)
  return ()=>{clearInterval(id);io.disconnect()}
 },[paused,projects])
 const drag=useRef(null)
 const moved=useRef(false)
 function keys(e){
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   step(e.key==='ArrowRight'?1:-1)
  }
 }
 function begin(e){
  moved.current=false
  drag.current=e.clientX
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function slide(e){
  const el=e.currentTarget
  if(drag.current!==null){
   if(Math.abs(e.clientX-drag.current)>10)moved.current=true
   el.style.setProperty('--shift',Math.max(-90,Math.min(90,e.clientX-drag.current))+'px')
  }else if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&e.pointerType==='mouse'){
   const rect=el.getBoundingClientRect()
   el.style.setProperty('--yaw',((e.clientX-rect.left)/rect.width-.5)*12+'deg')
   el.style.setProperty('--pitch',(.5-(e.clientY-rect.top)/rect.height)*10+'deg')
  }
 }
 function end(e){
  if(drag.current!==null&&e.type==='pointerup'){
   const delta=e.clientX-drag.current
   if(Math.abs(delta)>38)step(delta<0?1:-1)
  }
  drag.current=null
  e.currentTarget.removeAttribute('style')
 }
 function open(i){
  setIndex(i)
  dialog.current.showModal()
 }
 return <div className="work" id="work" ref={workRef}><section className="wrap">
  <small>Webnxt portfolio</small>
  <div className="workHead"><h2><Draw>Selected work.</Draw></h2>
   <button className="switch" onClick={()=>{setGrid(!grid);setIndex(0)}}>{grid?'◉  Reel view':'▦  View all '+work[category].length}</button>
  </div>
  <div className="workTabs" role="group" aria-label="Project categories">
   {categories.map(name=><button key={name} aria-pressed={name===category} onClick={()=>{setCategory(name);setIndex(0)}}>{name}</button>)}
  </div>
  {grid?<div className="gallery">{projects.map(([src,name],i)=>
   <button className="project shown" key={src} onClick={()=>open(i)}>
    <div><img src={'/'+src+'.webp'} alt="" loading="lazy" decoding="async"/></div>
    <span>{name}<span aria-hidden="true">↗</span></span>
   </button>)}</div>:
   <div className="reel" role="region" aria-label="Featured projects" aria-roledescription="carousel" onKeyDown={keys}
    onPointerEnter={()=>setPaused(true)} onPointerLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}}>
    <div className="stage"><World key={category} projects={projects} index={index}/>
     {projects.map(([src,name],i)=>{
      const offset=(i-index+projects.length+half)%projects.length-half
      const center=offset===0
      return <button key={src} className="panel" data-offset={offset}
       aria-label={(center?'Open ':'Show ')+name} tabIndex={center?0:-1} aria-hidden={Math.abs(offset)>1}
       onPointerDown={begin} onPointerMove={slide} onPointerUp={end} onPointerCancel={end}
       onPointerLeave={e=>{if(drag.current===null)e.currentTarget.removeAttribute('style')}}
       onClick={e=>{
        if(e.detail&&moved.current)return
        if(center)open(i)
        else setIndex(i)
       }}>
       <img draggable="false" src={'/'+src+'.webp'} alt=""/>
       {center&&<span aria-hidden="true">↗</span>}
      </button>
     })}
    </div>
    <div className="controls">
     <button onClick={()=>step(-1)} aria-label="Previous slide">←</button>
     <div aria-live="polite"><small>0{index+1} / 0{projects.length}</small><h3 key={file}><InnerTitle>{title}</InnerTitle></h3></div>
     <button onClick={()=>step(1)} aria-label="Next slide">→</button>
    </div>
    <div className="ticks">{projects.map(([src,name],i)=><button key={src} aria-label={'Select '+name} aria-current={i===index} onClick={()=>setIndex(i)}/>)}</div>
   </div>}
  <a className="portfolioLink" href="https://webnxt.co/portfolio">Full portfolio ↗</a>
  <dialog ref={dialog} aria-label="Project viewer" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
   onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
   <div className="viewer">
    <button aria-label="Close" onClick={()=>dialog.current.close()}>×</button>
    <img key={file} src={'/'+file+'.webp'} alt={title}/>
    <div><button aria-label="Previous project" onClick={()=>step(-1)}>←</button>
     <span aria-live="polite">{title}</span>
     <button aria-label="Next project" onClick={()=>step(1)}>→</button></div>
   </div>
  </dialog>
 </section></div>
}
export function Process(){
 return <section className="wrap process"><small>Landing page timeline</small><h2><Draw>From brief to launch.</Draw></h2>
  <div>{[
   ['Reserve your spot','Choose a package, confirm the scope on WhatsApp and book with ₹999.'],
   ['Share your assets','Send your logo, photos, copy and the action you want visitors to take.'],
   ['Go live','Review your landing page for launch within 48–72 hours of sharing your assets.']
  ].map(([title,body],i)=><div className="step" key={title}><small>0{i+1}</small><h3><InnerTitle>{title}</InnerTitle></h3><p>{body}</p></div>)}</div>
 </section>
}


