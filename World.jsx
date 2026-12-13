import React,{useRef,useEffect} from 'react'

export default function World({projects,index=0,studioProgress}){
 const host=useRef(null)
 const world=useRef(null)
 const selected=useRef(index)
 useEffect(()=>{
  selected.current=index
  world.current?.refresh()
 },[index])
 useEffect(()=>{
  let active=true
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return
   observer.disconnect()
   import('./world.js').then(({mountWorld})=>{
    if(active)world.current=mountWorld(host.current,projects?.map(([src])=>src),()=>selected.current,studioProgress)
   }).catch(error=>console.warn('Using image preview',error))
  },{rootMargin:'160px'})
  observer.observe(host.current)
  return ()=>{active=false;observer.disconnect();world.current?.dispose();world.current=null}
 },[projects,studioProgress])
 return <div ref={host} className="world" aria-hidden="true"/>
}
