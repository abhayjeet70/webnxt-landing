import React, { useEffect, useRef } from 'react'

// Clip each object in the original illustration's 1536 × 1024 coordinate space.
const lift = { web: 48, linkedin: 38, youtube: 32, social: 78, marketing: -18 }
const pieces = [
  ['web', 'M290 205 Q288 177 318 171 L598 113 Q637 105 641 140 L655 358 Q656 385 632 393 L546 413 Q550 446 520 451 L279 486 Q242 490 237 455 L233 421 Q230 388 263 381 L300 376 Z'],
  ['linkedin', 'M776 104 Q772 80 796 74 L845 56 Q871 49 878 74 L895 139 Q899 162 877 170 L823 182 Q799 186 792 161 Z'],
  ['youtube', 'M731 278 Q727 250 755 245 L829 230 Q861 224 866 252 L880 324 Q884 354 854 361 L778 379 Q747 383 742 353 Z'],
  ['social', 'M1036 77 Q1042 46 1075 52 L1209 70 Q1248 76 1240 114 L1224 198 L1388 200 Q1423 201 1419 235 L1417 280 Q1412 313 1380 312 L1204 307 L1191 365 Q1184 399 1155 393 L1014 375 Q974 369 983 330 Z'],
  ['facebook', 'M1292 441 Q1298 417 1325 423 L1378 433 Q1403 439 1396 464 L1382 521 Q1376 542 1353 537 L1293 527 Q1268 521 1275 497 Z'],
  ['marketing', 'M60 737 Q60 703 96 701 L294 701 Q317 702 330 725 L392 731 Q428 735 420 770 L382 925 Q376 960 340 955 L143 929 Q105 924 113 889 L127 813 L95 810 Q57 806 59 772 Z'],
  ['bag', 'M638 803 L678 802 L692 756 H759 L780 820 L780 953 L741 978 L606 940 Q592 937 597 919 Z'],
  ['store', 'M1035 649 Q1040 620 1071 625 L1279 650 Q1317 655 1307 693 L1289 784 L1442 777 Q1479 775 1482 812 L1484 849 Q1485 879 1453 882 L1264 890 L1256 937 Q1249 972 1214 967 L1005 939 Q971 934 980 901 Z']
]

export default function Orbit() {
  const logo = useRef(null)
  const orbit = useRef(null)
  useEffect(() => {
    let dispose
    const host = logo.current
    const scene = orbit.current
    const visibility = new IntersectionObserver(([entry]) => {
      scene.toggleAttribute('data-paused', !entry.isIntersecting)
    })
    visibility.observe(scene)
    import('./logo3d.js').then(({ mountLogo3D }) => {
      if (host.isConnected) dispose = mountLogo3D(host)
    }).catch(error => console.warn('Using illustrated logo', error))
    return () => {
      visibility.disconnect()
      dispose?.()
    }
  }, [])
  return (
    <div ref={orbit} className="launchOrbit" role="img" aria-label="Webnxt website development, social media, digital marketing and e-commerce">
      <div className="orbitStage">
        <div className="orbitRing" />
        <div className="orbitBase" />
        <div className="orbitShadow" />
        <svg viewBox="0 0 1536 1024" aria-hidden="true">
          <defs>
            <image id="orbitArt" href={matchMedia('(max-width: 790px)').matches ? '/orbit-small.webp' : '/orbit.webp'} preserveAspectRatio="none" width="1536" height="1024" />
          </defs>
          {pieces.map(([id, path], i) => (
            <g key={id} transform={`translate(0 ${-(lift[id] || 0)})`}>
              <g className="orbitPiece" style={{ '--delay': -i * .71 + 's', '--period': 4 + i % 4 * .53 + 's' }}>
                <clipPath id={'cut-' + id}><path d={path} /></clipPath>
                <g clipPath={'url(#cut-' + id + ')'}>
                  <use href="#orbitArt" />
                </g>
              </g>
            </g>
          ))}
        </svg>
        <div className="orbitWord" ref={logo}>
          <img src="/webnxtlogo.png" alt="" />
        </div>
      </div>
    </div>
  )
}


