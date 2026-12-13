import { OfferText } from './Glitter.jsx'
import { SlideUpText } from './components/ui/slide-up-text'
import { Draw, InnerTitle } from './components/ui/draw'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import React, { useEffect, useRef, useState } from 'react'

gsap.registerPlugin(ScrollTrigger)

const WA = 'https://wa.me/919203285340'

const services = [
  {
    id: 'landing',
    num: '01',
    slug: 'LANDING',
    title: 'Landing Pages',
    label: 'Landing pages',
    blurb:
      'Campaign pages built to convert — clear story, sharp visuals, one decisive call to action.',
    image: '/work/landing/puravankara-provident-kiadb.webp',
    detailImage: '/work/landing/poulomi-estates.webp',
    offer: '30% grand opening on landing packages',
    ctaHref: '#offers',
    ctaLabel: 'View landing offers'
  },
  {
    id: 'websites',
    num: '02',
    slug: 'WEBSITES',
    title: 'Website Development',
    label: 'Websites',
    blurb: 'Multi-page sites with hosting options, support windows and room to grow with your brand.',
    image: '/work/websites/sanctuary-architects.webp',
    detailImage: '/work/websites/queens-restaurant.webp',
    offer: '30% off — from ₹14,000 after discount',
    ctaHref: '#offers',
    ctaLabel: 'Explore website plans'
  },
  {
    id: 'ecommerce',
    num: '03',
    slug: 'E-COMMERCE',
    title: 'E-commerce',
    label: 'E-commerce',
    blurb:
      'Online stores with admin panels, product catalogues and dedicated support for your launch.',
    image: '/work/ecommerce/tatvah-luxe.webp',
    detailImage: '/work/ecommerce/anvaya-art.webp',
    offer: '30% opening discount on store packages',
    ctaHref: '#offers',
    ctaLabel: 'See store packages'
  },
  {
    id: 'social',
    num: '04',
    slug: 'SOCIAL',
    title: 'Social Media',
    label: 'Social media',
    blurb: 'Content calendars, design and management across Instagram, Facebook and LinkedIn.',
    image: '/work/social/sav-zaman-dubai.webp',
    detailImage: '/work/social/sav-zaman-uk.webp',
    offer: '30% off social management tiers',
    ctaHref: '#offers',
    ctaLabel: 'Pick a social plan'
  },
  {
    id: 'marketing',
    num: '05',
    slug: 'MARKETING',
    title: 'Digital Marketing',
    label: 'Digital marketing',
    blurb: 'Campaign creative, search-ready pages and growth assets that connect your brand to buyers.',
    image: '/work/websites/aura-energy.webp',
    detailImage: '/work/websites/lejeune-medspa.webp',
    offer: 'Bundle with launch pricing — ask on WhatsApp',
    ctaHref: WA,
    ctaLabel: 'Chat about campaigns'
  },
  {
    id: 'branding',
    num: '06',
    slug: 'BRANDING',
    title: 'Branding & Creative',
    label: 'Branding',
    blurb: 'Visual identity, graphics and creative direction woven into every Webnxt delivery.',
    image: '/work/branding/meraki.webp',
    detailImage: '/work/ecommerce/fransco-skincare.webp',
    offer: 'Creative included across opening packages',
    ctaHref: WA,
    ctaLabel: 'Talk creative scope'
  }
]

function useImmersive() {
  const [immersive, setImmersive] = useState(() => {
    if (typeof window === 'undefined') return true
    return (
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !matchMedia('(max-width: 899px), (max-height: 679px)').matches
    )
  })
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const narrow = matchMedia('(max-width: 899px), (max-height: 679px)')
    const sync = () => setImmersive(!motion.matches && !narrow.matches)
    motion.addEventListener('change', sync)
    narrow.addEventListener('change', sync)
    sync()
    return () => {
      motion.removeEventListener('change', sync)
      narrow.removeEventListener('change', sync)
    }
  }, [])
  return immersive
}

function layoutHelix(cards, position, width) {
  cards.forEach((card, i) => {
    const offset = i - position
    const angle = offset * Math.PI / 2
    const depth = Math.cos(angle)
    if (offset === 0) {
      gsap.set(card, { clearProps: "transform", opacity: 1, zIndex: 190 })
      return
    }
    gsap.set(card, {
      x: Math.sin(angle) * width * .415,
      y: offset * 16,
      z: (depth - 1) * 270,
      rotationY: -Math.sin(angle) * 24,
      scale: .82 + depth * .18,
      opacity: Math.min(1, Math.max(0, (1.5 - Math.abs(offset)) * 1.55)),
      zIndex: Math.round(100 + depth * 90)
    })
  })
}

function ServiceArtwork({ service }) {
  return (
    <div className="serviceArtwork" aria-hidden="true">
      <img src={service.image} alt="" loading="lazy" />
      <img src={service.detailImage} alt="" loading="lazy" />
    </div>
  )
}

export function SpiralServices() {
  const sectionRef = useRef(null)
  const pinRef = useRef(null)
  const helixRef = useRef(null)
  const [index, setIndex] = useState(0)
  const immersive = useImmersive()

  const trigger = useRef(null)
  const go = delta => jump((index + delta + services.length) % services.length)
  const jump = i => {
    const st = trigger.current
    if (st) {
      window.scrollTo({ top: st.start + (st.end - st.start) * i / (services.length - 1), behavior: 'smooth' })
    } else {
      setIndex(i)
      sectionRef.current.querySelectorAll('.spiralStackCard')[i]?.scrollIntoView({ block: 'center' })
    }
  }

  useEffect(() => {
    if (!immersive) return
    const helix = helixRef.current
    const cards = [...helix.children]
    // Settle on an integer position even when scrolling stops between services.
    const playhead = { position: 0 }
    let selected = -1
    let width = helix.clientWidth
    const draw = () => layoutHelix(cards, playhead.position, width)
    const render = self => {
      const next = Math.round(self.progress * (cards.length - 1))
      if (next === selected) return
      const first = selected === -1
      selected = next
      setIndex(next)
      cards.forEach((card, i) => {
        card.inert = i !== next
        card.dataset.side = i < next ? 'left' : i > next ? 'right' : 'center'
      })
      gsap.to(playhead, {
        position: next, duration: first ? 0 : .48, ease: 'power2.out',
        overwrite: true, onUpdate: draw
      })
    }
    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: () => '+=' + innerHeight * 2.8,
      pin: pinRef.current,
      onUpdate: render,
      onRefresh: self => {
        width = helix.clientWidth
        render(self)
        draw()
      }
    })
    trigger.current = st
    render(st)
    return () => {
      gsap.killTweensOf(playhead)
      trigger.current = null
      st.kill()
    }
  }, [immersive])

  const current = services[index]

  return (
    <section className="spiralServices" ref={sectionRef} aria-labelledby="spiral-services-title">
      <div className="spiralBackdrop" aria-hidden="true">
        <div className="spiralGrain" />
        <ul className="spiralParticles">
          {Array.from({ length: 18 }, (_, i) => (
            <li key={i} className="spiralParticle" style={{ '--i': i }} />
          ))}
        </ul>
      </div>

      <div className="spiralPin" ref={pinRef}>
        <div className="spiralLayout">
          <aside className="spiralFilters">
            <p className="spiralFiltersLead">WHAT ARE YOU LOOKING FOR?</p>
            <ul className="spiralFilterList">
              {services.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className="spiralFilterItem"
                    data-active={index === i || undefined}
                    onClick={() => jump(i)}
                  >
                    <span className="spiralFilterArrow" aria-hidden="true">
                      →
                    </span>
                    <span className="spiralFilterText">{s.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="spiralMain">
            <header className="spiralIntro">
              <small className="spiralEyebrow">Services</small>
              <h2 id="spiral-services-title" className="spiralTitle"><Draw>Built for launch.</Draw></h2>
              <p className="spiralLead">
                Scroll the helix or pick a lane — every card maps to a package in our opening lineup.
              </p>
            </header>

            {immersive ? (
              <div className="spiralStage" aria-live="polite">
                <div className="spiralHelix" ref={helixRef}>
                  {services.map(s => (
                    <article key={s.id} className="spiralCard" data-active={s === current} data-service={s.id}>
                      <ServiceArtwork service={s} />
                      <div className="spiralCardShade" />
                      <div className="spiralCardBody">
                        <span className="spiralCardNum">{s.num}</span>
                        <h3 className="spiralCardTitle">{s === current ? <SlideUpText split="characters" stagger={.022}>{s.title}</SlideUpText> : s.title}</h3>
                        <p className="spiralCardBlurb">{s.blurb}</p>
                        <p className="spiralCardOffer"><OfferText>{s.offer}</OfferText></p>
                        <a
                          className="spiralCardCta"
                          href={
                            s.ctaHref === '#offers'
                              ? '#offers'
                              : `${s.ctaHref}?text=${encodeURIComponent(`Hi Webnxt! I'm interested in ${s.title}.`)}`
                          }
                        >
                          {s.ctaLabel} <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <div className="spiralStack">
                {services.map(s => (
                  <article key={s.id} className="spiralStackCard" data-service={s.id}>
                    <ServiceArtwork service={s} />
                    <div className="spiralCardShade" />
                    <div className="spiralCardBody">
                      <span className="spiralCardNum">{s.num}</span>
                      <h3 className="spiralCardTitle"><InnerTitle>{s.title}</InnerTitle></h3>
                      <p className="spiralCardBlurb">{s.blurb}</p>
                      <p className="spiralCardOffer"><OfferText>{s.offer}</OfferText></p>
                      <a
                        className="spiralCardCta"
                        href={
                          s.ctaHref === '#offers'
                            ? '#offers'
                            : `${s.ctaHref}?text=${encodeURIComponent(`Hi Webnxt! I'm interested in ${s.title}.`)}`
                        }
                      >
                        {s.ctaLabel} <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <nav className="spiralPager" aria-label="Service carousel">
              <button type="button" className="spiralPagerBtn" onClick={() => go(-1)} aria-label="Previous service">
                {'<<'}
              </button>
              <p className="spiralPagerReadout">
                <span className="spiralPagerColon">:</span>{' '}
                <span className="spiralPagerIndex">{current.num}.</span>{' '}
                <span className="spiralPagerSlug">{current.slug}</span>
              </p>
              <button type="button" className="spiralPagerBtn" onClick={() => go(1)} aria-label="Next service">
                {'>>'}
              </button>
            </nav>
          </div>
        </div>
      </div>
    </section>
  )
}