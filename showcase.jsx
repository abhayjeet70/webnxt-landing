import React,{useEffect,useRef,useState} from 'react'

export function Logo(){
 return <img className="wordmark" src="/webnxtlogo.png" width="451" height="126" alt="Webnxt"/>
}

const projects=[
 ['sharda','Shree Sharda Events'],['kota','Kota London'],['windsor','Windsor Gate'],
 ['hazar','Hazar Creative Events'],['manasvi','Manasvi Creation'],['poulomi','Poulomi Estates'],
 ['sunita','Sunita Real Estate'],['meraki','Meraki'],['adani','Adani Shantigram'],
 ['homeambit','HomeAmbit'],['lit','LIT School'],['propraise','PropRaise Realtors']
]
const count=projects.length
const wrap=i=>(i%count+count)%count
export function Work(){
 const [index,setIndex]=useState(0),[grid,setGrid]=useState(false)
 const dialog=useRef(),section=useRef(),track=useRef(),progress=useRef(0),offset=useRef(0)
 const gesture=useRef(null)
 const [file,title]=projects[index]
 function position(value){
  progress.current=value
  setIndex(wrap(Math.round(value)))
  const cards=track.current?.children
  if(!cards)return
  Array.from(cards).forEach((card,i)=>{
   const distance=wrap(i-value+count/2)-count/2
   const angle=distance*1.08
   const x=Math.sin(angle)*102,depth=Math.cos(angle)
   const front=Math.abs(distance)<.5
   card.style.transform='translate3d('+x+'%,'+(distance*41)+'%,'+((depth-1)*Math.min(340,innerWidth*.27))+'px) rotateY('+(-Math.sin(angle)*39)+'deg) rotateZ('+(-Math.sin(angle)*5)+'deg)'
   card.style.opacity=Math.max(0,1-Math.abs(distance)*.36)
   card.style.zIndex=10-Math.round(Math.abs(distance)*2)
   card.tabIndex=front?0:-1
   card.style.pointerEvents=Math.abs(distance)<1.6?'auto':'none'
  })
 }
 useEffect(()=>{
  if(grid)return
  const el=section.current
  let previous=null
  function scroll(){
   if(dialog.current?.open)return
   const rect=el.getBoundingClientRect()
   const length=rect.height-innerHeight
   const value=length>0?Math.min(1,Math.max(0,-rect.top/length))*(count-1):0
   if(previous===null)offset.current=index-value
   if(previous!==value)position(value+offset.current)
   previous=value
  }
  scroll();addEventListener('scroll',scroll);addEventListener('resize',scroll)
  return ()=>{removeEventListener('scroll',scroll);removeEventListener('resize',scroll)}
 },[grid])
 function shift(delta){
  const next=Math.round(progress.current)+delta
  offset.current+=next-progress.current;position(next)
 }
 function open(i){setIndex(i);dialog.current.showModal()}
 const step=delta=>setIndex(i=>wrap(i+delta))
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting)entry.target.classList.add('shown')
  })
  document.querySelectorAll('.step').forEach(el=>observer.observe(el))
  return ()=>observer.disconnect()
 },[])
 return <div className={'work '+(grid?'flat':'')} id="work" ref={section}>
 <section className="wrap">
 <div className="workHead"><h2>Our work.</h2><button className="switch" onClick={()=>{
  setGrid(!grid);requestAnimationFrame(()=>section.current.scrollIntoView({behavior:'instant',block:'start'}))
 }}>{grid?'Spiral view':'Grid view'}</button></div>
 {grid?<div className="gallery">{projects.map(([src,name],i)=>
 <button className="project" key={src} onClick={()=>open(i)}><img src={'/'+src+'.webp'} alt=""/><span>{name} ↗</span></button>)}</div>:
 <div className="reel" onKeyDown={e=>{if(e.key==='ArrowRight')shift(1);if(e.key==='ArrowLeft')shift(-1)}}>
  <div className="stage" ref={track} onPointerDown={e=>gesture.current=e.clientX}
    onPointerUp={e=>{
     if(gesture.current===null)return
     const dx=e.clientX-gesture.current
     gesture.current=null
     if(Math.abs(dx)>35){shift(dx<0?1:-1);gesture.current='moved'}
    }}>
  {projects.map(([src,name],i)=><button key={src} className="panel" data-current={index===i}
   aria-label={name} onClick={e=>{
    if(e.detail&&gesture.current==='moved')return
    open(i)
   }}>
    <img src={'/'+src+'.webp'} draggable="false" alt=""/>
    <span>↗</span>
  </button>)}
  </div>
  <div className="controls"><button aria-label="Previous project" onClick={()=>shift(-1)}>←</button>
   <div aria-live="polite"><small>{String(index+1).padStart(2,'0')} / {count}</small><h3>{title}</h3></div>
   <button aria-label="Next project" onClick={()=>shift(1)}>→</button></div>
 </div>}
 <a className="portfolioLink" href="https://webnxt.co/portfolio">Full portfolio ↗</a>
 <dialog ref={dialog} aria-label="Project viewer" onClose={()=>{if(!grid)shift(wrap(index-Math.round(progress.current)+6)-6)}} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
   onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
   <div className="viewer">
    <button aria-label="Close" onClick={()=>dialog.current.close()}>×</button>
    <img key={file} src={'/'+file+'.webp'} alt={title}/>
    <div><button aria-label="Previous image" onClick={()=>step(-1)}>←</button>
     <span aria-live="polite">{title}</span>
     <button aria-label="Next image" onClick={()=>step(1)}>→</button></div>
   </div>
  </dialog>
 </section></div>
}
export function Process(){
 return <section className="wrap process"><small>Landing page timeline</small><h2>From brief to launch.</h2>
  <div>{[
   ['Reserve your spot','Choose a package, confirm the scope on WhatsApp and book with ₹999.'],
   ['Share your assets','Send your logo, photos, copy and the action you want visitors to take.'],
   ['Go live','Review your landing page for launch within 48–72 hours of sharing your assets.']
  ].map(([title,body],i)=><div className="step" key={title}><small>0{i+1}</small><h3>{title}</h3><p>{body}</p></div>)}</div>
 </section>
}
