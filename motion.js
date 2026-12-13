import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function mountSectionReveals(root = document) {
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const hero = root.querySelector('.launchScene')
    gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .4 },
      defaults: { ease: 'none' }
    })
      .to('.orbitStage', { yPercent: 5, scale: .91 }, 0)
      .to('.launchCopy', { yPercent: -15 }, 0)

    if (!CSS.supports('animation-timeline: view()')) {
      root.querySelectorAll('section small').forEach(el => {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 98%', toggleActions: 'play none none reset' },
          y: 16, opacity: 0, duration: .55, ease: 'power3.out'
        })
      })
    }

    // Animate content inside pinned sections so their scroll measurements stay stable.
    root.querySelectorAll('.studioVisual, .spiralLayout, .offersBoostHead, .workHead, .whyInner, .processMilestones, .faqBoost, .contactBand, .cinematicFooter').forEach(el => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el, start: 'top 99%', end: 'top 68%', scrub: .35
        },
        y: 36, scale: .97, opacity: .15, ease: 'power1.out',
        transformOrigin: '50% 0%'
      })
    })
  })
  return () => media.revert()
}
/** Darken page chrome while immersive sections are in view */
export function mountScrollTheme() {
  const darkSelectors = ['.spiralServices', '.work', '.cinematicFooter', '.contactBand']
  const triggers = darkSelectors
    .map(sel => document.querySelector(sel))
    .filter(Boolean)
    .map(el =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 45%',
        onToggle: self => {
          document.documentElement.classList.toggle('theme-dark', self.isActive)
        }
      })
    )

  return () => triggers.forEach(t => t.kill())
}



