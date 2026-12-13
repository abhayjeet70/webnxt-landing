import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'

// Vector contours traced from public/webnxtlogo.png, including the split strokes.
import outline from './webnxt-outline.svg?raw'

export function mountLogo3D(host) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-290, 290, 120, -120, 1, 1500)
  camera.position.z = 800
  const svg = new SVGLoader().parse(outline)
  const geometry = new T.ExtrudeGeometry(svg.paths.flatMap(path => path.toShapes()), {
    depth: 24, bevelSize: .45, bevelThickness: 1.4, bevelSegments: 4, curveSegments: 5
  })
  geometry.scale(1.36, 1.36, 1.36)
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

