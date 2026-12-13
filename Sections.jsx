import React,{useState,useLayoutEffect} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {money,price,chat,hello,discount,offers} from './config.mjs'
import {useLaunch,Logo} from './LaunchHero'
gsap.registerPlugin(ScrollTrigger)

export function Choreography(){
 useLayoutEffect(()=>{
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion:no-preference)',()=>{
   gsap.from('.date span',{yPercent:105,stagger:.08,ease:'power4.out',duration:.85,scrollTrigger:{trigger:'.date',start:'top 88%'}})
   gsap.from('.bigDeal',{xPercent:-10,clipPath:'inset(0 70% 0 0)',scrollTrigger:{trigger:'.discount',start:'top 95%',end:'center 75%',scrub:.4}})
   gsap.from('.closing h2',{letterSpacing:'.01em',scrollTrigger:{trigger:'.closing',start:'top bottom',end:'center center',scrub:true}})
   document.querySelectorAll('.serviceImage').forEach(node=>gsap.fromTo(node,{scale:1.08},{scale:1,scrollTrigger:{trigger:node,start:'top bottom',end:'center center',scrub:true}}))
  })
  media.add('(pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
   const clean=Array.from(document.querySelectorAll('.actions .btn'),btn=>{
    const x=gsap.quickTo(btn,'x',{duration:.24}),y=gsap.quickTo(btn,'y',{duration:.24})
    function move(e){const r=btn.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*.08);y((e.clientY-r.top-r.height/2)*.14)}
    function reset(){x(0);y(0)}
    btn.addEventListener('pointermove',move);btn.addEventListener('pointerleave',reset)
    return ()=>{btn.removeEventListener('pointermove',move);btn.removeEventListener('pointerleave',reset)}
   })
   return ()=>clean.forEach(fn=>fn())
  })
  return ()=>media.revert()
 },[])
 return null
}
export function Launch(){
 const status=useLaunch()
 return <section id="launch" className="wrap space">
  <small>02 / The possibilities</small>
  <time className="date" dateTime="2026-12-14"><span>14.</span><span>12.</span><span>26</span></time>
  <div className="layout context">
   <h2>{status==='before'?'Launching on 14 December.':status==='today'?'Grand launch — today.':'Officially launched.'}</h2>
   <p>From Indore to businesses worldwide, Webnxt brings web development, software and digital marketing together. Our grand launch means {discount}% off everything from your first landing page to a full online store.</p>
  </div>
 </section>
}
const descriptions=[
 ['One page. One clear action.','Turn campaign traffic into a booking, an order or an enquiry. Landing pages include one year of dedicated support.'],
 ['A home for your business.','Choose a five-page introduction or a larger site with room for products, services and updates.'],
 ['Open your store online.','Compare product limits, admin access and support for your catalogue.'],
 ['A rhythm for your brand.','Choose how often you publish and how much creative support you need.']
]
function Campaign(){
 return <img loading="lazy" src="/motion-960.webp" srcSet="/motion-480.webp 480w, /motion-960.webp 960w" sizes="(max-width:760px) 75vw, 38vw" alt="Concept campaign featuring a silver running shoe in motion"/>
}
function Preview({i}){
 if(i===3)return <figure className="posters"><div><Campaign/></div><div><Campaign/><b>In motion.</b></div><figcaption>Concept / Social campaign</figcaption></figure>
 const image=['sharda','windsor','motion-960'][i]
 return <figure className="screens">
  <div className="browser">{i===2?<><Campaign/><b>In motion.</b></>:<img loading="lazy" src={'/'+image+'.webp'} alt={i?'Windsor Gate':'Shree Sharda Events'}/>}</div>
  <div className="phone" aria-hidden="true"><img loading="lazy" src={'/'+image+'.webp'} alt=""/></div>
  <figcaption>{i===2?'Concept / Storefront':'Webnxt / '+(i?'Windsor Gate':'Shree Sharda Events')}</figcaption>
 </figure>
}
export function Plans(){
 const [i,set]=useState(0)
 const keys=Object.keys(offers)
 return <>
 <section className="discount" id="offers"><div className="wrap layout">
  <h2 className="bigDeal">{discount}% <em>off</em></h2>
  <div><small>03 / Exclusive grand launch offer</small><p>Choose from ten packages for websites, online stores and social media. Launch prices start at {money(price(offers["Landing pages"][0][1]))}.</p><a href="#packages">Explore launch packages <span>↓</span></a></div>
 </div></section>
 <section className="wrap space catalogue" id="packages">
 <small>Webnxt — Launch edition — 14.12.26</small>
 <div className="tabs">{keys.map((name,k)=><button key={name} aria-pressed={i===k} onClick={()=>{set(k);requestAnimationFrame(()=>ScrollTrigger.refresh())}}>{name}</button>)}</div>
 <div aria-live="polite">
  <div className="layout category" key={i}><div><h2>{descriptions[i][0]}</h2><p>{descriptions[i][1]}</p></div><Preview i={i}/></div>
  {offers[keys[i]].map(([name,n,detail])=>{
   const sale=money(price(n))
   return <article key={name} className="layout listing">
    <div><h3>{name}</h3><p>{detail}</p></div>
    <div className="cost"><strong>{sale}</strong><del>{money(n)}</del><small>{discount}% off · Save {money(n-price(n))}</small></div>
    <a className="btn" href={chat('Hi Webnxt! I’m interested in '+name+' at '+sale+' with the '+discount+'% opening discount. How do I book?')}>Enquire on WhatsApp <span>↗</span></a>
   </article>
  })}
 </div>
 <p className="terms">Confirm the scope and price on WhatsApp before paying the ₹999 booking advance. <a href="#faq">Booking details ↓</a></p>
 </section></>
}
const services=[
 ['Web & software development','Connect your website or storefront to the tools your team uses to manage orders and enquiries.','manasvi','Manasvi Creation'],
 ['SEO & digital marketing','Help customers find your business through search and focused campaigns. Give every ad a destination built around its message.','adani','Adani Shantigram'],
 ['Social media management','Plan content for Instagram, Facebook and LinkedIn. Add video editing, design or a dedicated shoot with the right package.','motion-960','Campaign concept'],
 ['Brand strategy & design','Define your positioning, visual identity and the message customers see first.','meraki','Meraki']
]
export function Services(){
 return <section id="services" className="space"><div className="wrap">
 <small>04 / Capabilities</small>
 {services.map(([name,copy,image,caption],i)=><div key={name} className="service layout">
  <div><small>0{i+1} / 04</small><h2>{name}</h2><p>{copy}</p><a href={chat('Hi Webnxt! Can we discuss '+name+'?')}>Discuss your project <span>↗</span></a></div>
  <figure><div className="serviceImage">{i===2?<Campaign/>:<img loading="lazy" src={'/'+image+'.webp'} alt={caption}/>}</div><figcaption>{caption}</figcaption></figure>
 </div>)}
 </div></section>
}
export function Contact(){
 return <><section id="contact" className="closing space"><div className="wrap">
 <small>06 / Your next move</small>
 <h2>Ready for<br/>what’s next?</h2>
 <p>Save {discount}% on your launch package. Tell us what you’re building and we’ll help you choose.</p>
 <div className="actions"><a href="#packages" className="btn">Claim launch offer <span>↗</span></a><a href={hello}>Talk to our team <span>↗</span></a></div>
 </div></section>
 <footer><div className="wrap">
 <div className="foot"><a href="https://webnxt.co/"><Logo/></a><a href="mailto:support@webnxt.co">support@webnxt.co</a><a href="tel:+919203285340">+91 92032 85340</a><a href="#home">Back to top ↑</a></div>
 <div className="foot"><small>© 2026 Webnxt · Indore, India</small><a href="#services">Services</a><a href="#offers">Offers</a><a href="#work">Work</a><a href="#faq">FAQ</a><small>The next era — 14.12.26</small></div>
 </div></footer></>
}
