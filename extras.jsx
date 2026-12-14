import { Glitter, OfferText } from './Glitter.jsx'
import { Draw, InnerTitle } from './components/ui/draw'
﻿import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import React, { useEffect, useRef, useState } from 'react'
import { offers, money, chat, hello, faqs, services, launchLabel } from './data.js'
import { Logo } from './showcase.jsx'

gsap.registerPlugin(ScrollTrigger)

const PROJECT_PAIRS = {
  'Landing pages': ['landing/puravankara-provident-kiadb', 'landing/poulomi-estates'],
  Websites: ['websites/sanctuary-architects', 'websites/windsor'],
  'E-commerce': ['ecommerce/tatvah-luxe', 'ecommerce/anvaya-art'],
  'Social media': ['social/sav-zaman-uk', 'social/sav-zaman-dubai'],
  'Digital marketing': ['websites/aura-energy', 'websites/lejeune-medspa']
}

function OfferPreview({ category }) {
  const [front, back] = PROJECT_PAIRS[category]
  const price = Math.min(...offers[category].map(plan => plan[1]))
  const sale = price * 7 / 10
  return (
    <div className="offerPreview">
      <div className="offerPrints" key={category}>
        <img className="offerBack" src={'/work/' + back + '.webp'} alt="" loading="lazy" decoding="async" />
        <div className="offerBrowser">
          <div className="offerChrome"><i aria-hidden="true" />{category}</div>
          <img src={'/work/' + front + '.webp'} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
      <Sculpture />
      <div className="offerTicket" aria-live="polite" aria-atomic="true">
        <div>
          <span>{category} from</span>
          <strong><Glitter>{money(sale)}</Glitter></strong> <del>{money(price)}</del>
        </div>
        <span className="offerSaving">Save <b><Glitter>{money(price - sale)}</Glitter></b></span>
      </div>
    </div>
  )
}

const PROCESS_STEPS = [
  [
    'Reserve your spot',
    'Choose a package, confirm the scope on WhatsApp and book with ₹999.'
  ],
  [
    'Share your assets',
    'Send your logo, photos, copy and the action you want visitors to take.'
  ],
  [
    'Go live',
    'Review your landing page for launch within 48–72 hours of sharing your assets.'
  ]
]

const WHY_POINTS = [
  {
    image: "/work/websites/homes-of-sanctuary.webp",
    title: 'Craft you can see',
    body: 'Every delivery is designed in-house — from campaign landings to 3D pages and stores. Browse the portfolio reel before you book; the work speaks first.'
  },
  {
    image: "/work/ecommerce/tatvah-luxe.webp",
    title: 'Packages, not guesswork',
    body: 'Scope, support windows and starting prices are listed up front. No vague “custom quotes only” — you know what you are buying before the ₹999 advance.'
  },
  {
    image: "/work/websites/dream-luxury-holidays.webp",
    title: 'WhatsApp-first booking',
    body: 'Enquire with a prefilled message, confirm details with a human, then pay the booking advance when you are ready. No opaque checkout flows.'
  },
  {
    image: "/work/websites/queens-restaurant.webp",
    title: 'Launch pricing, honestly',
    body: '30% off everything for the 14 December grand launch. We confirm the exact discounted price with you on WhatsApp — no hidden tiers.'
  },
  {
    image: "/work/landing/poulomi-estates.webp",
    title: 'Built to go live',
    body: 'Landing pages target 48–72 hours once assets land. Larger sites agree timelines before booking so you are not left wondering when you ship.'
  }
]

function useMotionOk() {
  const [ok, setOk] = useState(() => {
    if (typeof window === 'undefined') return true
    return !matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setOk(!motion.matches)
    motion.addEventListener('change', sync)
    sync()
    return () => motion.removeEventListener('change', sync)
  }, [])
  return ok
}

function Sculpture() {
  const ref = useRef()
  useEffect(() => {
    if (matchMedia('(max-width: 790px), (prefers-reduced-motion: reduce)').matches) return
    let cleanup
    let active = true
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      import('./art.js')
        .then(({ mount }) => {
          if (active) cleanup = mount(ref.current)
        })
        .catch(() => {})
    })
    if (ref.current) observer.observe(ref.current)
    return () => {
      active = false
      observer.disconnect()
      cleanup?.()
    }
  }, [])
  return (
    <div className="art offersBoostArt" ref={ref} aria-hidden="true">
      <strong>%</strong>
    </div>
  )
}

function marqueeSegments() {
  const date = launchLabel()
  return [date, 'GRAND LAUNCH', '30% OFF', 'WEBNXT', 'YOUR NEXT DIGITAL MOVE']
}

function MarqueeTrack({ ariaHidden }) {
  const items = marqueeSegments()
  return (
    <MotionDiv className="marqueeTrack" aria-hidden={ariaHidden || undefined}>
      {items.map((text, i) => (
        <span key={`${text}-${i}`} className="marqueeItem">
          <OfferText>{text}</OfferText>
          <span className="marqueeSep" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </MotionDiv>
  )
}

const MotionDiv = React.forwardRef(function MotionDiv({ className, children, ...rest }, ref) {
  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  )
})

export function LaunchMarquee() {
  const railRef = useRef(null)
  const motionOk = useMotionOk()

  useEffect(() => {
    const rail = railRef.current
    if (!rail || !motionOk) return undefined
    const half = () => rail.scrollWidth / 2
    const tween = gsap.to(rail, {
      x: () => -half(),
      duration: () => Math.max(22, half() / 52),
      ease: 'none',
      repeat: -1, paused: true
    })
    const visibility = new IntersectionObserver(([entry]) => tween.paused(!entry.isIntersecting))
    visibility.observe(rail.parentElement)
    const onResize = () => {
      gsap.set(rail, { x: 0 })
      tween.invalidate().progress(0)
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      visibility.disconnect()
      tween.kill()
    }
  }, [motionOk])

  return (
    <div className="marquee" role="marquee" aria-label="Grand launch announcement">
      <div className="marqueeViewport">
        <div className="marqueeRail" ref={railRef}>
          <MarqueeTrack />
          <MarqueeTrack ariaHidden />
        </div>
      </div>
    </div>
  )
}

export function OffersSection() {
  const [category, select] = useState('Landing pages')
  const sectionRef = useRef(null)
  const burstRef = useRef(null)
  const motionOk = useMotionOk()
  const subline =
    launchLabel() === 'GRAND LAUNCH TODAY'
      ? 'GRAND LAUNCH TODAY — 30% OFF'
      : '14 DECEMBER ONWARDS — GRAND LAUNCH OFFER'

  useEffect(() => {
    const section = sectionRef.current
    if (!section || !motionOk) return undefined
    const ctx = gsap.context(() => {
      gsap.from(burstRef.current, {
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          toggleActions: 'play none none reverse'
        },
        scale: 0.72,
        opacity: 0,
        duration: 0.85,
        ease: 'back.out(1.4)'
      })
    }, section)
    return () => ctx.revert()
  }, [motionOk])

  return (
    <section id="offers" className="offersBoost" ref={sectionRef}>
      <div className="wrap offersBoostInner">
        <div className="offerIntro">
          <header className="offersBoostHead">
            <small>Opening offers</small>
            <div className="offersBoostBurst" ref={burstRef}>
              <p className="offersBoostPercent" aria-label="30 percent off">
                <Glitter large><Draw>30% OFF</Draw></Glitter>
              </p>
              <p className="offersBoostSub"><OfferText>{subline}</OfferText></p>
            </div>
            <h2 className="offersBoostTitle"><Draw>Pick your package.</Draw></h2>
          </header>
          <OfferPreview category={category} />
        </div>

        <div className="tabs offersBoostTabs" role="tablist" aria-label="Offer categories">
          {Object.keys(offers).map(k => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={category === k}
              aria-pressed={category === k}
              onClick={() => select(k)}
            >
              {k}
            </button>
          ))}
        </div>

        <div className="cards offersBoostCards" key={category} aria-live="polite">
          {offers[category].map(([name, price, detail, addon]) => {
            const sale = money((price * 7) / 10)
            const wa = chat(
              `Hi Webnxt! I'm interested in ${name} at ${sale} with the 30% opening discount. How do I book?`
            )
            return (
              <article key={name} className="offersBoostCard">
                <h3><InnerTitle>{name}</InnerTitle></h3>
                <p>{detail}</p>
                {addon && <div className="offerAddon"><b>Add-on included</b> {addon}</div>}
                <div className="price offersBoostPrice">
                  <Glitter>{sale}</Glitter> <del>{money(price)}</del>
                </div>
                <a className="btn" href={wa}>
                  Enquire on WhatsApp <span aria-hidden="true">↗</span>
                </a>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function WhySection() {
  const sectionRef = useRef(null)
  const stackRef = useRef(null)
  const [active, setActive] = useState(0)
  const motionOk = useMotionOk()

  useEffect(() => {
    const section = sectionRef.current
    const stack = stackRef.current
    if (!section || !stack) return undefined

    if (!motionOk || matchMedia('(max-width: 899px)').matches) {
      gsap.set(stack.querySelectorAll('.whyCard'), { clearProps: 'transform,opacity,zIndex' })
      return undefined
    }

    const cards = [...stack.querySelectorAll('.whyCard')]
    let selected = -1
    const layout = progress => {
      const n = cards.length
      const idx = Math.min(n - 1, Math.max(0, Math.round(progress * (n - 1))))
      if (selected !== idx) {
        selected = idx
        setActive(idx)
      }
      cards.forEach((card, i) => {
        const delta = i - progress * (n - 1)
        const abs = Math.abs(delta)
        const style = card.style
        if (abs > 1.6) {
          style.opacity = '0'
          return
        }
        style.transform = `perspective(900px) translate3d(${delta * 10}px, ${delta * 28}px, 0) rotateY(${delta * -6}deg) scale(${1 - abs * .06})`
        style.opacity = String(1 - abs * .28)
        style.zIndex = String(Math.round(40 - abs * 10))
      })
    }

    layout(0)
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.min(innerHeight * 1.6, 1400)}`,
      pin: true,
      scrub: 0.65,
      anticipatePin: 0.4,
      onUpdate: self => layout(self.progress)
    })

    return () => st.kill()
  }, [motionOk])

  return (
    <section className="whySection" ref={sectionRef} aria-labelledby="why-heading">
      <div className="whyBg" aria-hidden="true">
        <img src="/work/websites/sharda.webp" alt="" loading="lazy" />
        <img src="/work/websites/aura-energy.webp" alt="" loading="lazy" />
        <div className="whyBgGrain" />
      </div>
      <div className="wrap whyInner">
        <header className="whyHead">
          <small>Why Webnxt</small>
          <h2 id="why-heading"><Draw>Built for brands that want to ship.</Draw></h2>
          <p className="whyLead">
            No vanity metrics — just how we work, what you get, and how to book the grand launch
            pricing.
          </p>
          <ol className="whyTicks" aria-hidden="true">
            {WHY_POINTS.map((_, i) => (
              <li key={i} data-active={i === active || undefined} />
            ))}
          </ol>
          <a className="btn whyCta" href="#offers">
            See launch packages <span aria-hidden="true">↓</span>
          </a>
        </header>

        <div className="whyStack" ref={stackRef} aria-live="polite">
          {WHY_POINTS.map((item, i) => (
            <article key={item.title} className="whyCard" style={{ backgroundImage: `linear-gradient(100deg, #fff 5%, #f1fffded 55%, #d9fffa88), url(${item.image})` }} data-active={i === active || undefined}>
              <span className="whyCardIndex">0{i + 1}</span>
              <h3><InnerTitle key={i === active ? "active" : "idle"}>{item.title}</InnerTitle></h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ProcessSection() {
  const sectionRef = useRef(null)
  const lineRef = useRef(null)
  const [filled, setFilled] = useState(0)
  const motionOk = useMotionOk()
  const stepCount = PROCESS_STEPS.length

  useEffect(() => {
    const section = sectionRef.current
    if (!section || !motionOk) return undefined
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('processBoostShown')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12 }
    )
    section.querySelectorAll('.processBoostStep').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [motionOk])

  useEffect(() => {
    const section = sectionRef.current
    const line = lineRef.current
    if (!section || !line || !motionOk) return undefined
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top 75%',
      end: 'bottom 45%',
      scrub: 0.55,
      onUpdate: self => {
        const p = self.progress
        line.style.transform = 'scaleX(' + p + ')'
        setFilled(Math.min(stepCount, Math.floor(p * stepCount + 0.001) + (p > 0.02 ? 1 : 0)))
      }
    })
    return () => st.kill()
  }, [motionOk, stepCount])

  return (
    <section className="processBoost wrap" ref={sectionRef} aria-labelledby="process-heading">
      <small>Landing page timeline</small>
      <h2 id="process-heading"><Draw>From brief to launch.</Draw></h2>

      <div className="processMilestones" aria-hidden="true">
        <div className="processBoostConnector">
          <span className="processBoostConnectorFill" ref={lineRef} />
        </div>
        {PROCESS_STEPS.map((_, i) => (
          <a
            key={i}
            className="processDot"
            href={`#process-step-${i + 1}`}
            data-active={i < filled || undefined}
            data-current={i === filled - 1 || undefined}
            aria-label={`Step ${i + 1}`}
          >
            <span>{i + 1}</span>
          </a>
        ))}
      </div>

      <div className="processBoostTimeline">
        {PROCESS_STEPS.map(([title, body], i) => (
          <div
            className="processBoostStep"
            id={`process-step-${i + 1}`}
            key={title}
            data-done={i < filled || undefined}
          >
            <small>0{i + 1}</small>
            <h3><InnerTitle>{title}</InnerTitle></h3>
            <p><OfferText>{body}</OfferText></p>
            <a className="processStepLink" href={i === 0 ? '#offers' : hello}>
              {i === 0 ? 'Pick a package →' : i === 1 ? 'WhatsApp assets →' : 'Talk launch →'}
            </a>
          </div>
        ))}
      </div>
    </section>
  )
}

export function FaqSection() {
  const sectionRef = useRef(null)
  const motionOk = useMotionOk()

  useEffect(() => {
    const section = sectionRef.current
    if (!section || !motionOk) return undefined
    const ctx = gsap.context(() => {
      gsap.from('.faqBoost details', {
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          toggleActions: 'play none none reverse'
        },
        y: 16,
        opacity: 0,
        stagger: 0.05,
        duration: 0.4,
        ease: 'power2.out'
      })
    }, section)
    return () => ctx.revert()
  }, [motionOk])

  return (
    <section id="faq" className="faqBoost wrap" ref={sectionRef} aria-labelledby="faq-heading">
      <small>Before you book</small>
      <h2 id="faq-heading"><Draw>Common questions.</Draw></h2>
      {faqs.map(([q, a]) => (
        <details key={q}>
          <summary><span><OfferText>{q}</OfferText></span></summary>
          <p><OfferText>{a}</OfferText></p>
        </details>
      ))}
    </section>
  )
}

export function ContactBand() {
  const label = launchLabel()
  const dateLine =
    label === 'GRAND LAUNCH TODAY' ? 'Today is the grand launch' : 'Grand launch · 14 December'
  const wa = chat(
    "Hi Webnxt! I'd like to claim the 30% grand opening offer — please confirm my package and price."
  )

  return (
    <section className="contactBand" aria-labelledby="contact-band-heading">
      <div className="wrap contactBandInner">
        <div className="contactBandCopy">
          <p className="contactBandEyebrow">{dateLine}</p>
          <h2 id="contact-band-heading">
            <Draw>Lock in</Draw> <em><Glitter large><Draw delay={.16}>30% off</Draw></Glitter></em> <Draw delay={.32}>before you build.</Draw>
          </h2>
          <p className="contactBandLead">
            Send a WhatsApp message or email — we confirm scope and opening price before your ₹999
            booking advance.
          </p>
        </div>
        <MotionDiv className="contactBandCtas">
          <a className="btn dark contactBandBtn" href={wa}>
            WhatsApp us <span aria-hidden="true">✦</span>
          </a>
          <a className="btn contactBandBtn" href="mailto:support@webnxt.co">
            support@webnxt.co
          </a>
          <a className="contactBandGhost" href={hello}>
            Or use the quick hello message ↗
          </a>
        </MotionDiv>
      </div>
    </section>
  )
}

export function CinematicFooter() {
  const launchMsg =
    launchLabel() === 'GRAND LAUNCH TODAY'
      ? 'Grand launch is live — 30% off everything.'
      : '14 December grand launch — 30% off everything. Enquire to confirm your price.'

  const nav = [
    { href: '#offers', label: 'Packages' },
    { href: '#work', label: 'Work' },
    { href: '#faq', label: 'FAQs' },
    { href: 'https://webnxt.co/', label: 'About Webnxt ↗' }
  ]

  const serviceAnchors = services.slice(0, 5).map(s => ({
    href: '#offers',
    label: s.label
  }))

  const wa = chat('Hi Webnxt! I have a question about your services.')

  return (
    <footer className="cinematicFooter">
      <p className="cinematicFooterWordmark" aria-hidden="true">
        WEBNXT
      </p>
      <div className="wrap cinematicFooterInner">
        <div className="cinematicFooterBrand">
          <a href="#home" className="cinematicFooterLogoLink">
            <Logo />
          </a>
          <p className="cinematicFooterTagline"><Draw>LET&apos;S CREATE WHAT&apos;S NEXT.</Draw></p>
          <p className="cinematicFooterLaunch"><OfferText>{launchMsg}</OfferText></p>
        </div>

        <nav className="cinematicFooterNav" aria-label="Footer">
          {nav.map(link => (
            <a key={link.href + link.label} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <nav className="cinematicFooterServices" aria-label="Services">
          {serviceAnchors.map(link => (
            <a key={link.label} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="cinematicFooterContact">
          <a href="mailto:support@webnxt.co">support@webnxt.co</a>
          <a href="tel:+919203285340">+91 92032 85340</a>
          <a className="btn dark cinematicFooterWa" href={wa}>
            WhatsApp <span aria-hidden="true">↗</span>
          </a>
        </div>

        <p className="cinematicFooterLegal">
          © {new Date().getFullYear()} Webnxt. Opening offers subject to confirmation on WhatsApp.
          Prices on this page are starting points before discount unless stated otherwise.
        </p>
      </div>
    </footer>
  )
}
