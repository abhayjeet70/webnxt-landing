import { OfferText } from './Glitter.jsx'
import { Draw, InnerTitle } from './components/ui/draw'
import React, { useEffect, useRef, useCallback, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import actors from './studio.json'
import World from './World.jsx'
import { hello, services } from './data.js'

gsap.registerPlugin(ScrollTrigger)

const HOTSPOTS = [
  { id: 'landing', label: 'Landing pages', serviceNum: '01', left: '12%', top: '22%' },
  { id: 'websites', label: 'Websites', serviceNum: '02', left: '68%', top: '14%' },
  { id: 'ecommerce', label: 'E-commerce', serviceNum: '03', left: '78%', top: '48%' },
  { id: 'social', label: 'Social media', serviceNum: '04', left: '28%', top: '68%' }
]

const STUDIO_SERVICES = services.filter(s => ['01', '02', '03', '04'].includes(s.num))

export function StudioSection() {
  const sectionRef = useRef(null)
  const innerRef = useRef(null)
  const [activeHotspot, setActiveHotspot] = useState(HOTSPOTS[0].id)

  const progress = useRef(0)

  useEffect(() => {
    const section = sectionRef.current
    const grid = section.querySelector('.studioSectionGrid')
    const frame = section.querySelector('.studioVisual')
    const rows = [...section.querySelectorAll('.studioServiceItem')]
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const mobile = () => innerWidth <= 790
      const focusLine = () => innerHeight * (mobile() ? .70 : .59)
      const closeFrame = gsap.fromTo(frame, {
        clipPath: 'inset(-3% -3% -3% -3% round 24px)'
      }, {
        clipPath: 'inset(50% 8% 50% 8% round 24px)', paused: true, ease: 'power2.inOut'
      })
      const world = frame.querySelector('.world')
      let offsets, start, end, height, selected
      const syncStudio = self => {
        if (!offsets) return
        // ScrollTrigger already tracks the grid's position relative to the viewport.
        const top = innerHeight - self.progress * (self.end - self.start)
        const line = focusLine() - top
        let active = 0
        while (active + 1 < offsets.length && offsets[active + 1] <= line) active++
        if (selected !== active) {
          selected = active
          setActiveHotspot(STUDIO_SERVICES[active].id)
        }
        progress.current = gsap.utils.clamp(0, 1, (start - top) / (start - end))
        const bottom = (top + height) / innerHeight
        const closing = gsap.utils.clamp(0, 1, ((mobile() ? .71 : .8) - bottom) / .4)
        closeFrame.progress(closing)
        if (frame.inert !== (closing > .8)) frame.inert = closing > .8
        if (world?.classList.contains('rendered')) return
        frame.style.setProperty('--room-scale', .83 + .29 * progress.current)
      }
      ScrollTrigger.create({
        trigger: grid, start: 'top bottom', end: 'bottom top',
        onUpdate: syncStudio,
        onRefresh: self => {
          offsets = rows.map(row => row.offsetTop - grid.offsetTop)
          height = grid.offsetHeight
          start = innerHeight * .65
          end = focusLine() - offsets.at(-1) - rows.at(-1).offsetHeight / 2
          syncStudio(self)
        }
      })
      rows.forEach(row => {
        gsap.fromTo(row, { opacity: 0, y: 38, scale: .9 }, {
          opacity: 1, y: 0, scale: 1, duration: .64,
          transformOrigin: 'left center', ease: 'back.out(1.55)',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: row, start: 'top 94%', toggleActions: 'play none none reset'
          }
        })
      })

      const observer = new ResizeObserver(() => ScrollTrigger.refresh())
      observer.observe(grid)
      return () => {
        observer.disconnect()
        progress.current = 0
        frame.inert = false
        frame.style.removeProperty('--room-scale')
      }
    })
    return () => media.revert()
  }, [])

  const showService = id => {
    setActiveHotspot(id)
    const row = sectionRef.current.querySelector('[data-service="' + id + '"]')
    if (!row) return
    const target = innerHeight * (innerWidth <= 790 ? .66 : .49)
    window.scrollTo({ top: scrollY + row.getBoundingClientRect().top - target,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  const onTilt = useCallback(e => {
    const box = innerRef.current
    if (!box) return
    const rect = box.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) / (rect.width / 2)
    const dy = (e.clientY - cy) / (rect.height / 2)
    const clamp = n => Math.max(-1, Math.min(1, n))
    box.style.setProperty('--studio-tilt-x', `${clamp(-dy) * 3}deg`)
    box.style.setProperty('--studio-tilt-y', `${clamp(dx) * 4}deg`)
  }, [])

  const resetTilt = useCallback(() => {
    const box = innerRef.current
    if (!box) return
    box.style.setProperty('--studio-tilt-x', '0deg')
    box.style.setProperty('--studio-tilt-y', '0deg')
  }, [])

  useEffect(() => {
    const el = innerRef.current
    if (!el) return undefined
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return undefined
    el.addEventListener('pointermove', onTilt, { passive: true })
    el.addEventListener('pointerleave', resetTilt)
    return () => {
      el.removeEventListener('pointermove', onTilt)
      el.removeEventListener('pointerleave', resetTilt)
    }
  }, [onTilt, resetTilt])

  return (
    <section className="studioSection" ref={sectionRef} aria-labelledby="studio-heading">
      <div className="wrap studioSectionGrid">
        <div className="studioVisual">
          <div className="studioVisualInner" ref={innerRef}>
            <picture>
              <source media="(max-width: 790px)" srcSet="/studio/room-small.webp" />
              <img
                className="studioBase"
                src="/studio/room.webp"
                srcSet="/studio/room-small.webp 800w, /studio/room.webp 1440w"
                sizes="(max-width: 1500px) 48vw, 720px"
                width="1440" height="1118"
                decoding="async" alt="" fetchPriority="low" loading="lazy"
              />
            </picture>
            <World studioProgress={progress} />
            {actors.map((pos, i) => (
              <img
                key={i}
                className="studioActor"
                style={{ ...pos, animationDelay: `${-i * 0.63}s` }}
                src={`/studio/${i + 1}.webp`}
                alt=""
                loading="lazy"
              />
            ))}

            <ul className="studioHotspots">
              {HOTSPOTS.map(h => (
                <li key={h.id}>
                  <button
                    type="button"
                    className="studioHotspot"
                    data-active={h.id === activeHotspot || undefined}
                    style={{ left: h.left, top: h.top }}
                    onClick={() => showService(h.id)}
                    aria-pressed={h.id === activeHotspot}
                  >
                    <span className="studioHotspotNum">{h.serviceNum}</span>
                    <span className="studioHotspotLabel">{h.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="studioCopy">
          <small className="studioEyebrow">Webnxt studio</small>
          <h2 id="studio-heading" className="studioHeading underlineAccent"><Draw>Where creativity meets technology.</Draw></h2>
          <p className="studioSupport">Everything your business needs to go digital.</p>
          <div className="studioBody">
            <p>
              From campaign landing pages and multi-page websites to e-commerce launches and always-on
              social — we build the full stack your brand needs to go live. Our{' '}
              <strong>grand launch</strong> opens <strong>14 December</strong> with{' '}
              <strong><OfferText>30% off</OfferText></strong> everything so you can move faster for less.
            </p>
            <p>
              Digital marketing creative, brand-forward design, and development sit under one roof —
              no patchwork vendors, one team accountable for the outcome.
            </p>
          </div>

          <ol className="studioServiceList">
            {STUDIO_SERVICES.map(s => (
              <li key={s.id} className="studioServiceItem" data-active={s.id === activeHotspot || undefined} data-service={s.id}>
                <span className="studioServiceNum">{s.num}</span>
                <div className="studioServiceText">
                  <h3 className="studioServiceTitle underlineAccent"><InnerTitle>{s.title}</InnerTitle></h3>
                  <p className="studioServiceLine">{s.blurb}</p>
                  <p className="studioServiceOffer"><OfferText>{s.offer}</OfferText></p>
                </div>
              </li>
            ))}
          </ol>

          <div className="studioCopyCtas">
            <a className="btn studioCta" href="#offers">
              View opening packages <span aria-hidden="true">↓</span>
            </a>
            <a className="btn dark studioCta" href={hello}>
              Chat on WhatsApp <span aria-hidden="true">✦</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default StudioSection
