import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'

// Rounded letter outlines in a shared 512 × 110 design space.
const letters = [
  'M1 17 Q-4 0 12 0 Q21 0 24 11 L40 72 L54 26 Q60 9 74 22 L90 72 L106 10 Q111 -6 126 3 Q132 7 129 18 L105 96 Q101 110 90 110 Q79 110 75 98 L64 64 L52 98 Q49 110 38 110 Q27 110 23 96 Z',
  'M151 78 Q158 98 185 87 Q199 82 200 95 Q200 108 170 110 C115 110 115 28 169 28 Q206 28 206 68 Q206 78 195 78 Z M151 62 L185 62 C183 43 155 43 151 62 Z',
  'M216 12 Q216 0 227 0 Q238 0 238 12 L238 34 C298 1 321 109 256 110 Q216 110 216 68 Z M238 69 C238 96 274 96 274 69 C274 42 238 42 238 69 Z',
  'M306 99 V65 C306 16 376 16 376 65 V99 C376 114 354 114 354 99 V65 C354 44 328 44 328 65 V99 C328 114 306 114 306 99 Z',
  'M387 46 C378 33 396 20 405 33 L420 52 L434 33 C444 20 460 34 451 47 L433 69 L451 92 C461 106 444 117 434 105 L420 86 L405 105 C395 117 378 105 388 92 L406 69 Z',
  'M463 14 C463 -1 485 -1 485 14 V32 H498 C512 32 512 52 498 52 H485 V76 Q485 90 498 88 C516 85 516 110 494 110 Q463 110 463 78 Z'
]

export function mountLogo3D(host) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-290, 290, 120, -120, 1, 1500)
  camera.position.z = 800
  const svg = new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg">' +
    letters.map(d => '<path fill-rule="evenodd" d="' + d + '"/>').join('') + '</svg>')
  const geometry = new T.ExtrudeGeometry(svg.paths.flatMap(path => path.toShapes()), {
    depth: 42, bevelSize: 1.8, bevelThickness: 4, bevelSegments: 6, curveSegments: 12
  })
  geometry.center()
  geometry.rotateX(Math.PI)
  const face = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .34, emissive: 0xaaaaaa })
  const side = new T.MeshStandardMaterial({ color: 0x009b90, roughness: .29 })
  const mesh = new T.Mesh(geometry, [face, side])
  scene.add(mesh, new T.HemisphereLight(0xfaffff, 0x7fb5bb, 1.55))
  const key = new T.DirectionalLight(0xffffff, 2.35)
  key.position.set(-3, 5, 6)
  scene.add(key)
  const rim = new T.DirectionalLight(0x99ffff, 1.3)
  rim.position.set(-4, 3, -2)
  scene.add(rim)
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  let frame, visible = false, last = 0, target = 0, tilt = 0
  function draw(time = 0) {
    const moving = motion.matches && visible
    if (moving) frame = requestAnimationFrame(draw)
    if (moving && time && time - last < 32) return
    last = time
    tilt += (target - tilt) * .12
    const phase = moving ? time / 1150 : 0
    mesh.rotation.set(.29 + .035 * Math.sin(phase), .32 + (moving ? tilt + .045 * Math.sin(phase * .75) : 0), .08, 'ZXY')
    renderer.render(scene, camera)
  }
  function restart() {
    cancelAnimationFrame(frame)
    draw()
  }
  const resize = new ResizeObserver(() => {
    const density = Math.min(devicePixelRatio, 2)
    renderer.setSize(host.clientWidth * density, host.clientHeight * density, false)
    restart()
  })
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    restart()
  })
  function point(e) {
    const box = host.getBoundingClientRect()
    target = ((e.clientX - box.left) / box.width - .5) * .22
  }
  function reset() { target = 0 }
  resize.observe(host)
  observer.observe(host)
  motion.addEventListener('change', restart)
  host.addEventListener('pointermove', point)
  host.addEventListener('pointerleave', reset)
  host.append(renderer.domElement)
  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    observer.disconnect()
    motion.removeEventListener('change', restart)
    host.removeEventListener('pointermove', point)
    host.removeEventListener('pointerleave', reset)
    renderer.domElement.remove()
    for (const resource of [geometry, face, side, renderer]) resource.dispose()
  }
}

