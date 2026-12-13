import { Draw, InnerTitle } from './components/ui/draw'
import React, { useEffect, useRef, useCallback, useState } from 'react'
import actors from './studio.json'
import World from './World.jsx'
import { hello, services } from './data.js'

const HOTSPOTS = [
  { id: 'landing', label: 'Landing pages', serviceNum: '01', left: '12%', top: '22%' },
  { id: 'websites', label: 'Websites', serviceNum: '02', left: '68%', top: '14%' },
  { id: 'ecommerce', label: 'E-commerce', serviceNum: '03', left: '78%', top: '48%' },
  { id: 'social', label: 'Social media', serviceNum: '04', left: '28%', top: '68%' }
]

const STUDIO_SERVICES = services.filter(s => ['01', '02', '03', '04'].includes(s.num))

export function StudioSection() {
  const sectionRef = useRef(null)
  const visualRef = useRef(null)
  const innerRef = useRef(null)
  const [activeHotspot, setActiveHotspot] = useState(HOTSPOTS[0].id)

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
        <div className="studioVisual" ref={visualRef}>
          <div className="studioVisualInner" ref={innerRef}>
            <img
              className="studioBase"
              src="/studio/0.webp"
              alt=""
              fetchPriority="low"
              loading="lazy"
            />
            <World />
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
                    onClick={() => setActiveHotspot(h.id)}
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
              <strong>30% off</strong> selected packages so you can move faster for less.
            </p>
            <p>
              Digital marketing creative, brand-forward design, and development sit under one roof —
              no patchwork vendors, one team accountable for the outcome.
            </p>
          </div>

          <ol className="studioServiceList">
            {STUDIO_SERVICES.map(s => (
              <li key={s.id} className="studioServiceItem" data-service={s.id}>
                <span className="studioServiceNum">{s.num}</span>
                <div className="studioServiceText">
                  <h3 className="studioServiceTitle underlineAccent"><InnerTitle>{s.title}</InnerTitle></h3>
                  <p className="studioServiceLine">{s.blurb}</p>
                  <p className="studioServiceOffer">{s.offer}</p>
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
