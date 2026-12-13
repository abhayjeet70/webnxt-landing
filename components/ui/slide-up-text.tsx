import { motion, useInView, useReducedMotion, type Transition } from 'motion/react'
import { forwardRef, Fragment, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'

export interface SlideUpTextProps {
  children: string
  split?: 'words' | 'characters' | 'lines'
  delay?: number
  stagger?: number
  from?: 'first' | 'last' | 'center'
  transition?: Transition
  className?: string
  wordClass?: string
  charClass?: string
  autoStart?: boolean
  onStart?: () => void
  onComplete?: () => void
  inView?: boolean
  once?: boolean
}

export interface SlideUpTextRef {
  startAnimation: () => void
  reset: () => void
}

const timing: Transition = { type: 'tween', ease: [.625, .05, 0, 1], duration: .5 }
const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null

export const SlideUpText = forwardRef<SlideUpTextRef, SlideUpTextProps>(function SlideUpText({
  children, split = 'words', delay = 0, stagger = .1, from = 'first', transition = timing,
  className = '', wordClass = '', charClass = '', autoStart = true, onStart, onComplete,
  inView = false, once = true
}, ref) {
  const root = useRef<HTMLSpanElement>(null)
  const visible = useInView(root, { once, amount: .12 })
  const reduced = useReducedMotion()
  const [running, setRunning] = useState(false)
  const startAnimation = useCallback(() => {
    setRunning(true)
    onStart?.()
  }, [onStart])
  useImperativeHandle(ref, () => ({ startAnimation, reset: () => setRunning(false) }))
  useEffect(() => {
    if (!autoStart) return
    if (!inView || visible) startAnimation()
    else if (!once) setRunning(false)
  }, [autoStart, inView, visible, once, startAnimation])

  const { groups, total } = useMemo(() => {
    let total = 0
    const groups = children.split(split === 'lines' ? /\r?\n/ : /\s+/).map(word => {
      const parts = split !== 'characters' ? [word] : segmenter
        ? Array.from(segmenter.segment(word), s => s.segment) : Array.from(word)
      return parts.map(text => ({ text, index: total++ }))
    })
    return { groups, total }
  }, [children, split])

  function order(i: number) {
    if (from === 'last') return total - 1 - i
    if (from === 'center') return Math.abs(Math.floor(total / 2) - i)
    return i
  }
  const last = from === 'first' ? total - 1 : 0
  if (reduced) return <span className={className} style={{whiteSpace:'pre-line'}}>{children}</span>
  return (
    <span ref={root} className={'slideText ' + className}>
      <span className="slideAccessible">{children}</span>
      {groups.map((parts, w) => (
        <Fragment key={w}>
          {w > 0 && (split === 'lines' ? <br/> : ' ')}
          <span aria-hidden="true" className={'slideWord ' + wordClass}>
            {parts.map(({ text, index }) => (
              <motion.span key={index} className={'slidePart ' + charClass}
                initial={{ y: '115%' }} animate={{ y: running ? '0%' : '115%' }}
                transition={running ? { ...transition, delay: delay + (transition.delay ?? 0) + order(index) * stagger } : { duration: 0 }}
                onAnimationComplete={running && index === last ? onComplete : undefined}
              >
                {text}
              </motion.span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  )
})

export default SlideUpText
