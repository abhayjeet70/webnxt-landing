import React from 'react'

export function Glitter({ children, large = false }) {
  return (
    <span className={large ? 'discountGlitter' : 'discountGlitter compactGlitter'}>
      {children}
      <span className="glitterStars" aria-hidden="true">
        <i /><i />
        {large && <><i /><i /><i /></>}
      </span>
    </span>
  )
}

export function OfferText({ children }) {
  if (!children.includes('30%')) return children
  return children.split(/(30%|₹[\d,]+)/).map((part, index) =>
    index % 2 ? <Glitter key={index}>{part}</Glitter> : part
  )
}
