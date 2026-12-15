import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { Back } from './Back'

const roseVertex = /* glsl */ `
uniform float uTime;
uniform float uBloom;
uniform float uPixelRatio;
attribute float aSeed;
attribute float aLayer;
attribute float aKind;
varying float vAlpha;
varying vec3 vColor;

vec3 petalColor(float layer, float seed) {
  vec3 deep = vec3(0.55, 0.05, 0.16);
  vec3 mid = vec3(0.92, 0.22, 0.38);
  vec3 tip = vec3(1.0, 0.72, 0.78);
  float k = clamp(layer * 0.75 + seed * 0.25, 0.0, 1.0);
  return mix(deep, mix(mid, tip, smoothstep(0.45, 1.0, k)), k);
}

void main() {
  float open = smoothstep(aLayer * 0.55, aLayer * 0.55 + 0.35, uBloom);
  float breathe = sin(uTime * 1.4 + aSeed * 6.283) * 0.012 * open;
  vec3 p = position;
  if (aKind < 0.5) {
    p.xy *= mix(0.22, 1.0, open);
    p.z = mix(p.z * 0.15 + 0.02, p.z, open);
    p.y = mix(p.y * 0.55 + 0.35, p.y, open) + breathe;
    vColor = petalColor(aLayer, aSeed);
    vAlpha = 0.55 + open * 0.45;
  } else if (aKind < 1.5) {
    p.x += sin(uTime * 0.8 + p.y * 3.0) * 0.008;
    vColor = mix(vec3(0.05, 0.2, 0.08), vec3(0.12, 0.35, 0.14), aSeed);
    vAlpha = 0.9;
  } else {
    float lo = smoothstep(0.15, 0.55, uBloom);
    p *= mix(0.2, 1.0, lo);
    vColor = mix(vec3(0.08, 0.28, 0.12), vec3(0.18, 0.48, 0.22), aSeed);
    vAlpha = 0.35 + lo * 0.55;
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(mix(1.6, 3.2, aSeed) * uPixelRatio * (280.0 / -mv.z), 1.0, 7.0 * uPixelRatio);
}
`

const roseFragment = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.08, d);
  gl_FragColor = vec4(vColor * (0.85 + soft * 0.35), soft * vAlpha);
}
`

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildRose(density = 0.85) {
  const rnd = mulberry32(42)
  const positions: number[] = []
  const seeds: number[] = []
  const layers: number[] = []
  const kinds: number[] = []
  const push = (x: number, y: number, z: number, seed: number, layer: number, kind: number) => {
    positions.push(x, y, z)
    seeds.push(seed)
    layers.push(layer)
    kinds.push(kind)
  }
  const petalLayers = 20
  const samples = Math.floor(420 * density)
  for (let i = 0; i < petalLayers; i++) {
    const layer = i / (petalLayers - 1)
    const ang = i * 2.399963229728653
    const ca = Math.cos(ang)
    const sa = Math.sin(ang)
    const width = 0.12 + layer * 0.55
    const len = 0.18 + layer * 0.85
    for (let s = 0; s < samples; s++) {
      const u = (rnd() * 2 - 1) * (0.35 + rnd() * 0.65)
      const v = rnd()
      const flare = Math.sin(v * Math.PI)
      let x = u * width * flare
      let y = 0.55 + v * len - layer * 0.05
      let z = u * u * 0.12 + v * v * (0.28 + layer * 0.35)
      y += Math.sin(u * Math.PI) * 0.04 * (1 - layer)
      push(x * ca - z * sa, y, x * sa + z * ca, rnd(), layer, 0)
    }
  }
  for (let i = 0; i < Math.floor(700 * density); i++) {
    const a = rnd() * Math.PI * 2
    const r = rnd() * 0.11
    push(Math.cos(a) * r, 0.72 + rnd() * 0.18, Math.sin(a) * r, rnd(), 0.05, 0)
  }
  for (let i = 0; i < Math.floor(2200 * density); i++) {
    const t = i / (2200 * density)
    const y = -1.35 + t * 1.95
    const a = rnd() * Math.PI * 2
    const r = 0.028 + (1 - t) * 0.012
    push(Math.cos(a) * r, y, Math.sin(a) * r, rnd(), t, 1)
  }
  for (const leaf of [
    { y: -0.25, ang: 0.55, flip: 1 },
    { y: -0.7, ang: -0.85, flip: -1 },
  ]) {
    for (let i = 0; i < Math.floor(1100 * density); i++) {
      const vv = rnd()
      const uu = (rnd() * 2 - 1) * Math.sin(vv * Math.PI)
      let x = leaf.flip * (0.05 + vv * 0.55)
      let y = leaf.y + uu * 0.32 * 0.45
      let z = uu * 0.32 * 0.12
      const ca = Math.cos(leaf.ang)
      const sa = Math.sin(leaf.ang)
      push(x * ca - z * sa, y, x * sa + z * ca, rnd(), vv, 2)
    }
  }
  return {
    position: new Float32Array(positions),
    aSeed: new Float32Array(seeds),
    aLayer: new Float32Array(layers),
    aKind: new Float32Array(kinds),
  }
}

function RoseMesh({ bloom }: { bloom: number }) {
  const ref = useRef<THREE.Points>(null)
  const { gl } = useThree()
  const data = useMemo(() => buildRose(0.9), [])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBloom: { value: 0 },
      uPixelRatio: { value: gl.getPixelRatio() },
    }),
    [gl],
  )
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(data.position, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(data.aSeed, 1))
    g.setAttribute('aLayer', new THREE.BufferAttribute(data.aLayer, 1))
    g.setAttribute('aKind', new THREE.BufferAttribute(data.aKind, 1))
    return g
  }, [data])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: roseVertex,
        fragmentShader: roseFragment,
        transparent: true,
        depthWrite: false,
      }),
    [uniforms],
  )
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime()
    uniforms.uBloom.value = bloom
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.15) * 0.08
  })
  return (
    <group position={[0, -0.1, 0]}>
      <points ref={ref} geometry={geo} material={mat} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.4, 0]}>
        <circleGeometry args={[2.2, 48]} />
        <meshStandardMaterial color="#080a0e" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  )
}

export function Rosa() {
  const [playId, setPlayId] = useState(0)
  const [bloom, setBloom] = useState(0)

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 7800)
      setBloom(1 - Math.pow(1 - t, 3))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playId])

  return (
    <div className="piece piece-ink" style={{ background: '#05070a' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <Canvas
          dpr={[1, 1.6]}
          camera={{ position: [0.35, 0.55, 3.1], fov: 38 }}
          gl={{ antialias: true }}
          onCreated={({ gl }) => gl.setClearColor('#05070a')}
        >
          <color attach="background" args={['#05070a']} />
          <fog attach="fog" args={['#05070a', 4.5, 11]} />
          <ambientLight intensity={0.35} />
          <directionalLight position={[3, 5, 2]} intensity={1.05} color="#ffe8ee" />
          <Suspense fallback={null}>
            <RoseMesh key={playId} bloom={bloom} />
          </Suspense>
          <OrbitControls
            enablePan={false}
            minDistance={1.8}
            maxDistance={5}
            autoRotate
            autoRotateSpeed={0.35}
            target={[0, 0.25, 0]}
          />
        </Canvas>
      </div>
      <div className="piece-ui">
        <Back />
        <div>
          <p className="eyebrow">Rosa · partículas WebGL</p>
          <h1 className="exp-title">In bloom</h1>
          <p className="exp-hint">
            Arrastra para orbitar. Clic en el título reinicia la floración.
          </p>
          <button
            type="button"
            className="btn ghost"
            style={{ marginTop: '0.75rem' }}
            onClick={() => {
              setBloom(0)
              setPlayId((n) => n + 1)
            }}
          >
            Florecer otra vez
          </button>
        </div>
      </div>
    </div>
  )
}
