/**
 * Signature 3D element: a procedurally-built telephoto lens (no third-party
 * model or brand assets). Scroll opens the aperture and pushes the camera
 * into the glass; the cursor gently tilts the lens.
 *
 * Loaded lazily, only on desktop-class devices with WebGL and no
 * reduced-motion preference. Everyone else gets a static SVG version.
 */
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { MotionValue } from 'motion/react'

const css = (name: string, fallback: string) =>
  (typeof window !== 'undefined' && getComputedStyle(document.documentElement).getPropertyValue(name).trim()) || fallback

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function Environment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    return () => {
      env.dispose()
      pmrem.dispose()
      scene.environment = null
    }
  }, [gl, scene])
  return null
}

/** Cylinder with fine ridges, like a rubber zoom/focus grip. */
function ribbedCylinder(radius: number, height: number, ribs = 90, depth = 0.016) {
  const g = new THREE.CylinderGeometry(radius, radius, height, ribs * 4, 1, true)
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const a = Math.atan2(z, x)
    const k = Math.cos(a * ribs) > 0 ? 1 : 1 - depth / radius
    pos.setX(i, x * k)
    pos.setZ(i, z * k)
  }
  g.computeVertexNormals()
  return g
}

function engravingTexture(accent: string) {
  const s = 1024
  const c = document.createElement('canvas')
  c.width = c.height = s
  const ctx = c.getContext('2d')!
  ctx.translate(s / 2, s / 2)
  const text = 'GG VISUALZ  ·  BEYOND THE GAME  ·  SPORTS  ·  1:4.5  ·  Ø 77  ·  '
  ctx.font = '600 34px "Barlow Condensed", "Arial Narrow", sans-serif'
  ctx.textBaseline = 'middle'
  const radius = s * 0.455
  const chars = text.split('')
  const total = chars.reduce((w, ch) => w + ctx.measureText(ch).width + 4, 0)
  let angle = -Math.PI / 2 - (total / radius) / 2
  for (const ch of chars) {
    const w = ctx.measureText(ch).width + 4
    angle += w / 2 / radius
    ctx.save()
    ctx.rotate(angle)
    ctx.translate(0, -radius)
    ctx.fillStyle = ch === '·' ? accent : 'rgba(245,245,245,0.82)'
    ctx.fillText(ch, -w / 2, 0)
    ctx.restore()
    angle += w / 2 / radius
  }
  const tex = new THREE.CanvasTexture(c)
  tex.anisotropy = 8
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

const irisVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`
const irisFragment = /* glsl */ `
varying vec2 vUv;
uniform float uOpen;
#define PI 3.14159265
void main(){
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  const float N = 9.0;
  float seg = 2.0 * PI / N;
  float R = mix(0.1, 0.97, uOpen);
  float rot = uOpen * 0.85;
  float a = atan(p.y, p.x) + rot;
  float am = mod(a, seg) - seg * 0.5;
  float rp = R * cos(PI / N) / cos(am);
  if (r < rp) discard;
  float d = R * cos(PI / N);
  float h = R * sin(PI / N);
  float seam = 0.0;
  float blade = 0.0;
  for (int i = 0; i < 9; i++) {
    float phi = float(i) * seg + seg * 0.5 - rot;
    vec2 n = vec2(cos(phi), sin(phi));
    vec2 t = vec2(-n.y, n.x);
    float dist = dot(p, n) - d;
    float along = dot(p, t);
    if (along > h) {
      seam = max(seam, 1.0 - smoothstep(0.0, 0.010, abs(dist)));
      if (dist > 0.0) blade += 1.0;
    }
  }
  float light = 0.5 + 0.5 * dot(normalize(p + 1e-4), normalize(vec2(-0.55, 0.85)));
  float base = 0.035 + 0.035 * mod(blade, 2.0) + 0.05 * light * r;
  float rim = smoothstep(0.9, 1.0, r) * 0.04;
  vec3 col = vec3(base) + vec3(0.18) * seam * (0.4 + 0.6 * light) - rim;
  col *= mix(0.6, 1.0, smoothstep(rp, rp + 0.25, r));
  gl_FragColor = vec4(col, 1.0);
}
`

function Lens({ progress, pointer }: { progress: MotionValue<number>; pointer: React.RefObject<{ x: number; y: number }> }) {
  const group = useRef<THREE.Group>(null)
  const focusRing = useRef<THREE.Mesh>(null)
  const { camera } = useThree()
  const accent = css('--gg-accent', '#D8FA36')

  const mats = useMemo(() => {
    const body = new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: 0.42, metalness: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.5 })
    const rubber = new THREE.MeshStandardMaterial({ color: '#0b0b0b', roughness: 0.92, metalness: 0 })
    const metal = new THREE.MeshStandardMaterial({ color: '#9a9a9a', roughness: 0.28, metalness: 1 })
    const ring = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.35, roughness: 0.4 })
    const inner = new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.9, side: THREE.DoubleSide })
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#e8f0ff',
      metalness: 0,
      roughness: 0.03,
      transmission: 1,
      thickness: 0.35,
      ior: 1.6,
      iridescence: 1,
      iridescenceIOR: 1.35,
      iridescenceThicknessMinimum: 220,
      iridescenceThicknessMaximum: 520,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.6,
      specularIntensity: 1,
    })
    const engraving = new THREE.MeshStandardMaterial({ map: engravingTexture(accent), transparent: true, roughness: 0.6 })
    const iris = new THREE.ShaderMaterial({ vertexShader: irisVertex, fragmentShader: irisFragment, uniforms: { uOpen: { value: 0 } } })
    const glow = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0 })
    return { body, rubber, metal, ring, inner, glass, engraving, iris, glow }
  }, [accent])

  const geo = useMemo(() => {
    // Main barrel profile (radius, height). Front of the lens is +Y.
    const prof = [
      [0.0, -3.35],
      [0.62, -3.35],
      [0.66, -3.3],
      [0.78, -3.18],
      [0.8, -2.25],
      [0.86, -2.2],
      [0.86, -1.1],
      [0.9, -1.05],
      [0.9, -0.72],
      [0.93, -0.7],
      [0.93, -0.22],
      [0.97, -0.18],
      [1.03, 0.02],
      [1.03, 0.06],
      [0.88, 0.06],
      [0.86, 0.0],
      [0.84, -0.12],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    const barrel = new THREE.LatheGeometry(prof, 160)
    const mount = new THREE.CylinderGeometry(0.66, 0.68, 0.14, 96, 1, true)
    const zoomGrip = ribbedCylinder(0.875, 1.0, 110, 0.02)
    const focusGrip = ribbedCylinder(0.945, 0.4, 140, 0.016)
    const accentRing = new THREE.CylinderGeometry(0.905, 0.905, 0.035, 128, 1, true)
    const r = 2.0
    const rim = 0.845
    const theta = Math.asin(rim / r)
    const front = new THREE.SphereGeometry(r, 128, 32, 0, Math.PI * 2, 0, theta)
    front.translate(0, -r * Math.cos(theta) - 0.06, 0)
    const r2 = 1.4
    const t2 = Math.asin(0.7 / r2)
    const rear = new THREE.SphereGeometry(r2, 96, 24, 0, Math.PI * 2, 0, t2)
    rear.translate(0, -r2 * Math.cos(t2) - 0.75, 0)
    const tube = new THREE.CylinderGeometry(0.84, 0.84, 1.4, 96, 1, true)
    const disc = new THREE.CircleGeometry(0.835, 128)
    const engraving = new THREE.RingGeometry(0.885, 1.02, 160)
    const glowDisc = new THREE.CircleGeometry(0.7, 64)
    return { barrel, mount, zoomGrip, focusGrip, accentRing, front, rear, tube, disc, engraving, glowDisc }
  }, [])

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose())
      Object.values(mats).forEach((m) => m.dispose())
    },
    [geo, mats],
  )

  const smoothed = useRef({ p: 0, px: 0, py: 0 })

  useFrame((state, delta) => {
    const s = smoothed.current
    const target = progress.get()
    const k = 1 - Math.pow(0.0015, delta)
    s.p += (target - s.p) * k
    s.px += ((pointer.current?.x ?? 0) - s.px) * (1 - Math.pow(0.02, delta))
    s.py += ((pointer.current?.y ?? 0) - s.py) * (1 - Math.pow(0.02, delta))
    const p = s.p

    const face = smooth(0.0, 0.42, p)
    const open = smooth(0.1, 0.62, p)
    const push = smooth(0.38, 0.95, p)

    mats.iris.uniforms.uOpen.value = open
    mats.glow.opacity = open * 0.16

    const g = group.current
    if (g) {
      const t = state.clock.elapsedTime
      g.rotation.x = Math.PI / 2 + THREE.MathUtils.lerp(-0.32, 0, face) + s.py * 0.14 * (1 - push)
      g.rotation.z = THREE.MathUtils.lerp(0.55, 0, face) - s.px * 0.18 * (1 - push)
      g.position.x = THREE.MathUtils.lerp(1.55, 0, face)
      g.position.y = THREE.MathUtils.lerp(-0.1, 0, face) + Math.sin(t * 0.8) * 0.03 * (1 - push)
    }
    if (focusRing.current) focusRing.current.rotation.y = p * 2.4
    camera.position.z = THREE.MathUtils.lerp(7.2, 0.9, push * push)
    camera.lookAt(0, 0, 0)
  })

  return (
    <group ref={group} rotation={[Math.PI / 2, 0, 0]}>
      <mesh geometry={geo.barrel} material={mats.body} />
      <mesh geometry={geo.mount} material={mats.metal} position={[0, -3.42, 0]} />
      <mesh geometry={geo.zoomGrip} material={mats.rubber} position={[0, -1.65, 0]} />
      <mesh ref={focusRing} geometry={geo.focusGrip} material={mats.rubber} position={[0, -0.46, 0]} />
      <mesh geometry={geo.accentRing} material={mats.ring} position={[0, -0.88, 0]} />
      <mesh geometry={geo.engraving} material={mats.engraving} position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={geo.tube} material={mats.inner} position={[0, -0.8, 0]} />
      <mesh geometry={geo.disc} material={mats.iris} position={[0, -0.42, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={geo.glowDisc} material={mats.glow} position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={geo.rear} material={mats.glass} />
      <mesh geometry={geo.front} material={mats.glass} />
    </group>
  )
}

export default function LensCanvas({ progress, active }: { progress: MotionValue<number>; active: boolean }) {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)
  }, [])
  const accent = css('--gg-accent', '#D8FA36')

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 7.2], fov: 32, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <Environment />
      <ambientLight intensity={0.15} />
      <directionalLight position={[-4, 5, 6]} intensity={2.2} />
      <directionalLight position={[5, -2, -3]} intensity={0.8} />
      <pointLight position={[3.5, 1.5, 1.5]} intensity={6} distance={9} color={accent} />
      <Lens progress={progress} pointer={pointer} />
    </Canvas>
  )
}
