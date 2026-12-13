import React,{useState,useEffect,useLayoutEffect,useRef,lazy,Suspense,Component} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {discount,launchStatus} from './config.mjs'
gsap.registerPlugin(ScrollTrigger)
const Sculpture=lazy(()=>import('./Sculpture'))
class SafeScene extends Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?null:this.props.children}
}
export function Logo(){
 return <img className="wordmark" src="/webnxtlogo.png" alt="Webnxt" width="451" height="126"/>
}
export function Navigation(){
 const menu=useRef()
 const [filled,set]=useState(false)
 useEffect(()=>{
  const sync=()=>set(scrollY>40)
  sync();window.addEventListener('scroll',sync)
  return ()=>window.removeEventListener('scroll',sync)
 },[])
 const links=[['home','Home'],['services','Services'],['work','Our work'],['contact','Contact']]
 const items=links.map(([id,label])=><a key={id} href={'#'+id} onClick={()=>menu.current.close()}>{label}</a>)
 return <header className={filled?'filled':''}><div className="wrap">
  <a href="#home"><Logo/></a><nav>{items}</nav>
  <a className="navcta" href="#offers">Launch offers <span>↗</span></a>
  <button className="hamburger" aria-label="Open menu" onClick={()=>menu.current.showModal()}>☰</button>
  <dialog className="mobileMenu" ref={menu}><button aria-label="Close menu" onClick={()=>menu.current.close()}>×</button>
  <nav>{items}<a href="#offers" onClick={()=>menu.current.close()}>Launch offers</a></nav></dialog>
 </div></header>
}
export function useLaunch(){
 const [status,set]=useState(()=>launchStatus())
 useEffect(()=>{const timer=setInterval(()=>set(launchStatus()),1000);return ()=>clearInterval(timer)},[])
 return status
}
export default function Hero(){
 const ref=useRef(),progress=useRef(0)
 const [active,setActive]=useState(true),[enabled,enable]=useState(false),[ready,setReady]=useState(false)
 const status=useLaunch()
 useLayoutEffect(()=>{
  const el=ref.current,media=gsap.matchMedia()
  const observer=new IntersectionObserver(([entry])=>setActive(entry.isIntersecting))
  observer.observe(el)
  media.add('(prefers-reduced-motion:no-preference)',()=>{
   const gl=document.createElement('canvas').getContext('webgl2')
   if(gl&&!navigator.connection?.saveData)enable(true)
   gl?.getExtension('WEBGL_lose_context')?.loseContext()
   gsap.timeline({defaults:{ease:'power3.out'}})
    .from('.light',{opacity:0,duration:.3},0)
    .from('.object',{scale:.7,opacity:0,duration:.7},.3)
    .from('.line b',{yPercent:108,duration:.55,stagger:.08},.46)
    .from('.lede,.promo',{opacity:0,y:10,duration:.44},.85)
    .from('.actions',{opacity:0,duration:.4},1.02)
   gsap.to('.sweep',{yPercent:14,scale:1.09,scrollTrigger:{trigger:el,start:'top top',end:'bottom top',scrub:true,onUpdate:t=>progress.current=t.progress}})
   return ()=>{enable(false);setReady(false)}
  },el)
  return ()=>{observer.disconnect();media.revert()}
 },[])
 return <section className="hero" id="home" ref={ref}>
  <div className="light"/>
  <div className="wrap layout">
   <div className="headline">
    <small><i/>{status==='before'?'Webnxt / Grand launch':status==='today'?'Grand launch — today':'Webnxt / Now live'} &nbsp; / &nbsp; 14.12.26</small>
    <h1>{['The next era','of digital','starts here.'].map(line=><span key={line} className="line"><b>{line}</b></span>)}</h1>
   </div>
   <div className="sculpt" aria-hidden="true"><div className="sweep"><div className="object">
    {!ready&&<svg viewBox="0 0 500 420"><defs><linearGradient id="chrome" x2=".4" y2="1"><stop stopColor="#74f1d8"/><stop offset=".37" stopColor="#183942"/><stop offset=".45" stopColor="white"/><stop offset=".8" stopColor="#487675"/><stop offset="1" stopColor="#74f1d8"/></linearGradient></defs>
    {Array.from({length:12},(_,i)=><path key={i} transform={'translate('+i*4+','+(-i*4)+') rotate(-12 250 210)'} d="M12 95H96L159 275L193 124H262L312 275L355 95H437L356 360H277L228 232L187 360H109Z" fill="url(#chrome)" stroke="#071416" strokeWidth="2"/>)}</svg>}
    {enabled&&<SafeScene><Suspense fallback={null}><Sculpture progress={progress} active={active} ready={()=>setReady(true)}/></Suspense></SafeScene>}
   </div></div></div>
   <div className="intro"><p className="lede">Websites, digital marketing and social media management for your next move.</p>
   <div className="actions"><a className="btn" href="#offers">Explore launch offers <span>↘</span></a><a href="#launch">Discover Webnxt <span>↓</span></a></div></div>
   <div className="promo"><strong>{discount}%</strong><div>Off all launch<br/>packages</div></div>
  </div>
 </section>
}
