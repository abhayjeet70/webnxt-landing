import { Fragment } from 'react'
import { SlideUpText } from './slide-up-text'
import { StrokeDrawType } from './stroke-draw-type'
import '../../ui.css'

export function InnerTitle({ children }: { children: string }) {
  const text = children.trim()
  return (
    <SlideUpText key={text} inView split="characters" stagger={Math.min(.03, .55 / text.length)}>
      {text}
    </SlideUpText>
  )
}

export function Draw({ children, delay = 0, tracking = 0, hero = false }: {
  children: string
  delay?: number
  tracking?: number
  hero?: boolean
}) {
  const words = children.trim().toUpperCase().split(/\s+/)
  const stagger = Math.min(.048, .72 / children.length)
  let offset = delay
  return words.map((word, i) => {
    const start = offset
    offset += word.length * stagger
    return (
      <Fragment key={word + i}>
        {i > 0 && ' '}
        <StrokeDrawType text={word} trigger={hero ? 'mount' : 'in-view'} duration={.68} delay={start}
          color="currentColor" accentColor="#00d7c1" fontSize={100} strokeWidth={1.25}
          fontFamily="Anton, Impact, sans-serif" fontWeight={400} letterSpacing={tracking} stagger={stagger} />
      </Fragment>
    )
  })
}
