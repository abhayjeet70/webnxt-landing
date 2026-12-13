import World from './World.jsx'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/nunito-sans'
import actors from './studio.json'
import './style.css'
import Journey from './Journey.jsx'
import {Logo,Opening,Work,Process} from './showcase.jsx'

const offers = {
 'Landing pages':[
  ['Landing page',8000,'One focused page for your next campaign, with a clear path from first click to enquiry.'],
  ['3D landing page',12000,'Show your product in motion with a cinematic, interactive 3D page.']],
 'Websites':[
  ['Basic website',20000,'Five pages and one month of support. Hosting is separate.'],
  ['Standard website',27000,'Unlimited pages, hosting and a year of support.'],
  ['Advanced website',30000,'3D visuals, an admin panel and database, plus hosting and a year of support.']],
 'E-commerce':[
  ['E-commerce Pro',25000,'Launch with up to 10 products, an admin panel and a year of support.'],
  ['E-commerce Max',40000,'Manage up to 100 products with an admin panel and a year of dedicated support.']],
 'Social media':[
  ['Social Basic',15000,'Four posts a week across Instagram, Facebook and LinkedIn.'],
  ['Social Standard',25000,'Five posts a week with social management, video editing and graphic design.'],
  ['Social Advanced',40000,'Add creative direction and a dedicated shoot to your social content plan.']]
}
const money = n => '₹'+n.toLocaleString('en-IN')
const chat = message => 'https://wa.me/919203285340?text='+encodeURIComponent(message)
const hello = chat("Hi Webnxt! I'd like to discuss your 30% grand opening offer.")
function Sculpture(){
 const ref=useRef()
 useEffect(()=>{
  let cleanup, active=true
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return
   observer.disconnect()
   import('./art.js').then(({mount})=>{if(active)cleanup=mount(ref.current)}).catch(()=>{})
  })
  observer.observe(ref.current)
  return ()=>{active=false;observer.disconnect();cleanup?.()}
 },[])
 return <div className="art" ref={ref} aria-hidden="true"><strong>%</strong></div>
}
function Plans(){
 const [category,select]=useState('Landing pages')
 return <section id="offers" className="wrap">
  <Sculpture/><small>Opening offers</small><h2>Pick your package.</h2>
  <div className="tabs">{Object.keys(offers).map(k=><button key={k} aria-pressed={category===k} onClick={()=>select(k)}>{k}</button>)}</div>
  <div className="cards" key={category} aria-live="polite">{offers[category].map(([name,price,detail])=>{
   const sale=money(price*7/10)
   return <article key={name}><h3>{name}</h3><p>{detail}</p>
    <div className="price">{sale} <del>{money(price)}</del></div>
    <a className="btn" href={chat('Hi Webnxt! I’m interested in '+name+' at '+sale+' with the 30% opening discount. How do I book?')}>Enquire on WhatsApp <span>↗</span></a>
   </article>
  })}</div>
 </section>
}
function Header(){
 const [open,toggle]=useState(false)
 const menu=useRef(null)
 useEffect(()=>{
  function dismiss(event){
   if(!menu.current?.contains(event.target)) toggle(false)
  }
  document.addEventListener('pointerdown',dismiss)
  return ()=>document.removeEventListener('pointerdown',dismiss)
 },[])
 return <header><div className="wrap">
  <a className="brand" href="./"><Logo/></a>
  <a className="btn dark" href={hello}>Let’s talk <span>✦</span></a>
  <div className="menu" ref={menu} onKeyDown={e=>{if(e.key==='Escape'){toggle(false);menu.current.querySelector('button').focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}>
   <button aria-expanded={open} aria-controls="links" onClick={()=>toggle(!open)}>{open?'Close ×':'Menu ••'}</button>
   <nav id="links" hidden={!open} onClick={()=>toggle(false)}>
    <a href="#offers">Packages</a><a href="#work">Work</a><a href="#faq">FAQs</a><a href="https://webnxt.co/">About Webnxt ↗</a>
   </nav>
  </div>
 </div></header>
}
function Hero(){
 return <main id="home"><div className="headline"><h1>Go live for<br/><em>30% less.</em></h1><span className="tag">14 December</span></div>
  <div className="pitch"><span className="tag">Grand opening</span>
   <p>Save 30% on websites, online stores and social media packages. Starting at ₹5,600.</p>
   <a className="btn" href="#offers">Explore offers ↓</a>
  </div>
  <div className="studio" aria-hidden="true">
   <img src="/studio/0.webp" alt="" fetchPriority="high"/>
   <World/>
   {actors.map((pos,i)=><img key={i} style={{...pos,animationDelay:-i*.63+'s'}} src={'/studio/'+(i+1)+'.webp'} alt=""/>)}
  </div>
  <svg className="curl" viewBox="0 0 220 200" aria-hidden="true"><path d="M225 8C75 44 97 200 160 157S22 46 14 211"/></svg>
  <svg className="wave" viewBox="0 0 210 100" aria-hidden="true"><path d="M-5 20Q20 3 45 52T110 83C157 59 138 -10 202 23"/></svg>
 </main>
}
function App(){
 return <><Header/><Hero/>
<aside><div className="wrap">{['Landing pages','Web development','E-commerce','Social media'].map(t=><React.Fragment key={t}><b>✳</b><span>{t}</span></React.Fragment>)}</div></aside>
 <Plans/>
 <Work/>
 <Process/>
 <section id="faq" className="wrap"><small>Before you book</small><h2>Common questions.</h2>
 {[
 ['How do I claim the offer?', 'Choose a package and send the prefilled WhatsApp message. We’ll confirm the scope and opening price with you before you pay the ₹999 booking advance.'],
 ['How soon can my page go live?', 'For landing pages, allow 48–72 hours after we receive your copy, images and brand assets. We’ll agree on timelines for larger projects before booking.'],
 ['Is support included?', 'Landing pages include one year of dedicated support. Basic websites include one month. Standard and advanced websites and both store packages include one year.']
 ].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <footer><div className="wrap"><a href="https://webnxt.co/"><Logo/></a><a href="mailto:support@webnxt.co">support@webnxt.co</a><a href="tel:+919203285340">+91 92032 85340</a></div></footer>
 </>
}
function Site(){
 const [hash,setHash]=useState(location.hash)
 useEffect(()=>{
  const change=()=>setHash(location.hash)
  addEventListener('hashchange',change)
  return ()=>removeEventListener('hashchange',change)
 },[])
 useEffect(()=>{
  if(hash)document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'instant'})
 },[hash])
 return hash?<App/>:<Journey/>
}
createRoot(document.getElementById('root')).render(<Site/>)
