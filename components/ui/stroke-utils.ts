import { useCallback, useEffect, useRef, type RefObject } from 'react'
export { cubicBezier } from 'framer-motion'

export type BjorkTone = 'light' | 'dark'
export const BJORK_PALETTE = {
  light: { text: '#0f172a', accentInk: '#00bfa9' },
  dark: { text: '#ffffff', accentInk: '#68f6ea' }
}

export function hashString(value: string) {
  return Array.from(value).reduce((hash, ch) => Math.imul(hash ^ ch.charCodeAt(0), 16777619), 2166136261)
}
export function mulberry32(seed: number) {
  return () => {
    let t = seed += 0x6d2b79f5
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Stop requesting frames when a word settles or leaves the screen.
export function useVisibleLoop(root: RefObject<HTMLElement | null>, frame: (dt: number) => boolean, { enabled }: { enabled: boolean }) {
  const resume = useRef<() => void>(() => {})
  const wake = useCallback(() => resume.current(), [])
  useEffect(() => {
    const el = root.current
    if (!el || !enabled) return
    let visible = false, raf = 0, previous = 0
    function tick(now: number) {
      raf = 0
      if (!visible) return
      const dt = Math.max(0, (now - previous) / 1000)
      previous = now
      if (frame(dt)) raf = requestAnimationFrame(tick)
    }
    resume.current = () => {
      if (!visible || raf) return
      previous = performance.now()
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      resume.current = () => {}
    }
  }, [root, frame, enabled, wake])
  return { wake }
}
