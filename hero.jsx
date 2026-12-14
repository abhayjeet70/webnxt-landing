import { Glitter } from './Glitter.jsx'
import { Draw } from './components/ui/draw'
import React from 'react'
import Orbit from './Orbit.jsx'
import { hello, chat } from './data.js'

export default function Hero() {
  const booking = chat("Hi Webnxt! I'd like to claim the grand launch offer — starting from ₹5,600 with 30% off.")
  return (
    <main id="home" className="launchScene">
      <div className="launchFrame">
        <div className="launchCopy">
          <p>✦ Grand launch offer</p>
          <div className="launchDate"><Draw hero delay={1.05} tracking={.005}>14 December</Draw> <span className="launchOnwards">Onwards</span></div>
          <h1>
            <span><Draw hero delay={1.32}>Go live for</Draw></span>{' '}
            <span>
              <Glitter large><Draw hero delay={1.48}>30%</Draw></Glitter>{' '}
              <Draw hero delay={1.624}>less.</Draw>
            </span>
          </h1>
        </div>
        <Orbit />
        <div className="launchDeal">
          <p>Save <strong><Glitter>30%</Glitter></strong> on websites, stores, social &amp; ads packages.</p>
          <div>Starting at <span>₹5,600</span></div>
          <nav>
            <a className="btn" href="#offers">Explore offers ↓</a>
            <a className="btn dark" href={hello}>Let’s talk <span>✦</span></a>
          </nav>
          <a href={booking}>Book on WhatsApp ↗</a>
        </div>
      </div>
    </main>
  )
}

