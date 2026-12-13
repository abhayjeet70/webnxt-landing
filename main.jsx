import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope'
import './launch.css'
import './style.css'
import Hero,{Navigation} from './LaunchHero'
import {Work,Process} from './showcase'
import {Choreography,Launch,Plans,Services,Contact} from './Sections'

function App(){
 return <><Navigation/><main><Hero/><Launch/><Plans/><Services/><Work/>
 <section className="wrap space why"><div className="context layout"><h2>Built for what’s next.</h2><p>Webnxt is an IT and digital marketing company based in Indore, India. We help businesses worldwide build software, launch websites and reach customers through search and social media. <a href="https://webnxt.co/">Visit Webnxt ↗</a></p></div>
 <Process/><section id="faq"><small>Before you book</small><h2>Common questions.</h2>
 {[
 ['How do I claim the offer?', 'Choose a package and send the prefilled WhatsApp message. We’ll confirm the scope and opening price with you before you pay the ₹999 booking advance.'],
 ['How soon can my page go live?', 'For landing pages, allow 48–72 hours after we receive your copy, images and brand assets. We’ll agree on timelines for larger projects before booking.'],
 ['Is support included?', 'Landing pages include one year of dedicated support. Basic websites include one month. Standard and advanced websites and both store packages include one year.']
 ].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
</section></main><Contact/><Choreography/></>
}
createRoot(document.getElementById('root')).render(<App/>)
