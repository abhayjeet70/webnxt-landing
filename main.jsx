import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/nunito-sans'
import './style.css'
import './launch.css'
import { Logo, Opening, Work } from './showcase.jsx'
import Hero from './hero.jsx'
import { StudioSection } from './studio.jsx'
import { SpiralServices } from './spiral.jsx'
import {
  LaunchMarquee,
  OffersSection,
  WhySection,
  ProcessSection,
  FaqSection,
  ContactBand,
  CinematicFooter
} from './extras.jsx'
import { hello } from './data.js'

function Header() {
  const [open, toggle] = useState(false)
  const menu = useRef(null)
  useEffect(() => {
    function dismiss(event) {
      if (!menu.current?.contains(event.target)) toggle(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [])
  return (
    <header className="siteHeader">
      <div className="wrap">
        <a className="brand" href="#home">
          <Logo />
        </a>
        <a className="btn dark" href={hello}>
          Claim offer <span>✦</span>
        </a>
        <div
          className="menu"
          ref={menu}
          onKeyDown={e => {
            if (e.key === 'Escape') {
              toggle(false)
              menu.current.querySelector('button').focus()
            }
          }}
          onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
          }}
        >
          <button aria-expanded={open} aria-controls="links" onClick={() => toggle(!open)}>
            {open ? 'Close ×' : 'Menu ••'}
          </button>
          <nav id="links" hidden={!open} onClick={() => toggle(false)}>
            <a href="#offers">Packages</a>
            <a href="#services">Services</a>
            <a href="#work">Work</a>
            <a href="#faq">FAQs</a>
            <a href="https://webnxt.co/">About Webnxt ↗</a>
          </nav>
        </div>
      </div>
    </header>
  )
}

function App() {
  useEffect(() => {
    let cleanReveals
    let cleanTheme
    import('./motion.js').then(({ mountSectionReveals, mountScrollTheme }) => {
      cleanReveals = mountSectionReveals()
      cleanTheme = mountScrollTheme()
    })
    return () => {
      cleanReveals?.()
      cleanTheme?.()
    }
  }, [])

  return (
    <>
      <Opening />
      <Header />
      <Hero />
      <LaunchMarquee />
      <StudioSection />
      <aside className="serviceRibbon" aria-label="Services">
        <div className="serviceRibbonRail">
          {[0, 1].map(copy => (
            <div className="serviceRibbonTrack" key={copy} aria-hidden={copy === 1 || undefined}>
              {['Landing pages', 'Web development', 'E-commerce', 'Social media', 'Digital marketing', 'Branding'].map(
                t => (
                  <React.Fragment key={`${copy}-${t}`}>
                    <span className="serviceRibbonMark" aria-hidden="true">
                      ✦
                    </span>
                    <span className="serviceRibbonItem">{t}</span>
                  </React.Fragment>
                )
              )}
            </div>
          ))}
        </div>
      </aside>
      <div id="services">
        <SpiralServices />
      </div>
      <OffersSection />
      <Work />
      <WhySection />
      <ProcessSection />
      <FaqSection />
      <ContactBand />
      <CinematicFooter />
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
