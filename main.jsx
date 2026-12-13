import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope'
import './style.css'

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
  import('./art.js').then(({mount})=>{if(active)cleanup=mount(ref.current)}).catch(()=>{})
  return ()=>{active=false;cleanup?.()}
 },[])
 return <div className="art" ref={ref} aria-hidden="true"><strong>%</strong></div>
}
function Plans(){
 const [category,select]=useState('Landing pages')
 return <section id="offers" className="wrap">
  <small>Opening offers</small><h2>Pick your package.</h2>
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
function App(){
 return <>
 <div className="intro" id="home">
 <header className="wrap"><a className="brand" href="#home"><img width="39" src="/mark.svg" alt=""/>Webnxt</a>
 <nav><a href="#offers">Packages</a><a href="#faq">FAQs</a><a href="https://webnxt.co/">About Webnxt ↗</a></nav>
 <a className="btn dark" href={hello}>Let’s talk <span>↗</span></a></header>
 <main className="wrap"><div className="copy">
 <small><i/>Grand opening &nbsp; • &nbsp; 14 December</small>
 <h1>Go live for<br/><em>30% less.</em></h1>
 <p>From your first landing page to a full online store, save 30% on every web and social media package.</p>
 <div className="actions"><a className="btn" href="#offers">Explore offers <span>↓</span></a><a className="link" href={hello}>Chat on WhatsApp ↗</a></div>
 </div><Sculpture/></main></div>
 <aside><div className="wrap">{['Landing pages','Web development','E-commerce','Social media'].map(t=><React.Fragment key={t}><b>✳</b>{t}</React.Fragment>)}</div></aside>
 <Plans/>
 <section id="faq" className="wrap"><small>Before you book</small><h2>Common questions.</h2>
 {[
 ['How do I claim the offer?', 'Choose a package and send the prefilled WhatsApp message. We’ll confirm the scope and opening price with you before you pay the ₹999 booking advance.'],
 ['How soon can my page go live?', 'For landing pages, allow 48–72 hours after we receive your copy, images and brand assets. We’ll agree on timelines for larger projects before booking.'],
 ['Is support included?', 'Landing pages include one year of dedicated support. Basic websites include one month. Standard and advanced websites and both store packages include one year.']
 ].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <footer><div className="wrap"><a href="https://webnxt.co/">Webnxt · Indore, India ↗</a><a href="mailto:support@webnxt.co">support@webnxt.co</a><a href="tel:+919203285340">+91 92032 85340</a></div></footer>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)

