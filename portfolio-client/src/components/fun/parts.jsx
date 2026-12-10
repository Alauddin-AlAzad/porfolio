import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, Html, useCursor } from '@react-three/drei'
import { BackSide, Color } from 'three'
import { makeTextTexture } from './sceneUtils'

const HEADING = 'Manrope, system-ui, sans-serif'
const BODY = 'Inter, system-ui, sans-serif'

function Mat({ color, ...props }) {
  return <meshStandardMaterial color={color} flatShading roughness={0.85} {...props} />
}

/** Wraps an object that can be clicked: pointer cursor, small lift on hover and a label. */
export function Clickable({ label, onSelect, labelY = 3, children, ...props }) {
  const ref = useRef()
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  useFrame((_, delta) => {
    const target = hovered ? 1.05 : 1
    const s = ref.current.scale.x
    ref.current.scale.setScalar(s + (target - s) * Math.min(1, delta * 12))
  })
  return (
    <group {...props}>
      <group
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
      >
        {children}
      </group>
      {hovered && label && (
        <Html center position={[0, labelY, 0]} style={{ pointerEvents: 'none' }}>
          <span className="whitespace-nowrap rounded-md bg-fun-bg/85 px-2 py-1 font-body text-label text-fun-text">
            {label}
          </span>
        </Html>
      )}
    </group>
  )
}

export function Sky({ colors }) {
  const uniforms = useMemo(
    () => ({
      top: { value: new Color(colors.skyTop) },
      mid: { value: new Color(colors.skyMid) },
      bottom: { value: new Color(colors.skyBottom) },
    }),
    [colors],
  )
  return (
    <mesh>
      <sphereGeometry args={[90, 32, 16]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader="varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
        fragmentShader="uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying float vY; void main(){ float h = clamp(vY,0.0,1.0); vec3 c = h < 0.25 ? mix(bottom, mid, h/0.25) : mix(mid, top, (h-0.25)/0.75); gl_FragColor = vec4(c,1.0); }"
      />
    </mesh>
  )
}

export function Ground({ colors }) {
  return (
    <group>
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <cylinderGeometry args={[26, 24, 1, 48]} />
        <Mat color={colors.grass} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 1]} scale={[1.25, 1, 1]}>
        <circleGeometry args={[11, 40]} />
        <Mat color={colors.ground} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[7.5, 0.02, 6]} scale={[1.4, 0.8, 1]}>
        <circleGeometry args={[3, 24]} />
        <Mat color={colors.grassDark} />
      </mesh>
      <mesh position={[0, 0.06, -4.6]}>
        <boxGeometry args={[22, 0.1, 1.6]} />
        <Mat color={colors.path} />
      </mesh>
    </group>
  )
}

export function Tree({ colors, position, scale = 1, round = false }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.15, 0.22, 1.4, 6]} />
        <Mat color={colors.trunk} />
      </mesh>
      {round ? (
        <mesh position={[0, 2, 0]}>
          <icosahedronGeometry args={[1.1, 0]} />
          <Mat color={colors.leaf} />
        </mesh>
      ) : (
        [0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 1.6 + i * 0.75, 0]}>
            <coneGeometry args={[1.2 - i * 0.3, 1.4, 7]} />
            <Mat color={i % 2 ? colors.leafDark : colors.leaf} />
          </mesh>
        ))
      )}
    </group>
  )
}

export function Lamp({ colors, position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.06, 0.1, 3, 6]} />
        <Mat color={colors.metal} />
      </mesh>
      <mesh position={[0, 3.1, 0]}>
        <octahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color={colors.lamp} emissive={colors.lamp} emissiveIntensity={1.4} />
      </mesh>
    </group>
  )
}

export function Bench({ colors, position, rotation = 0 }) {
  return (
    <group position={position} rotation-y={rotation}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[2, 0.12, 0.6]} />
        <Mat color={colors.wood} />
      </mesh>
      <mesh position={[0, 0.95, -0.27]}>
        <boxGeometry args={[2, 0.5, 0.08]} />
        <Mat color={colors.wood} />
      </mesh>
      {[-0.85, 0.85].map((x) => (
        <mesh key={x} position={[x, 0.25, 0]}>
          <boxGeometry args={[0.1, 0.5, 0.55]} />
          <Mat color={colors.metal} />
        </mesh>
      ))}
    </group>
  )
}

export function Pond({ colors, position }) {
  const pads = [
    [-1.2, 0.3],
    [-0.4, -0.5],
    [0.5, 0.4],
    [1.4, -0.2],
    [-1.8, -0.4],
  ]
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} scale={[1.7, 1, 0.9]}>
        <cylinderGeometry args={[2.6, 2.6, 0.06, 28]} />
        <Mat color={colors.waterEdge} />
      </mesh>
      <mesh position={[0, 0.07, 0]} scale={[1.7, 1, 0.9]}>
        <cylinderGeometry args={[2.35, 2.35, 0.06, 28]} />
        <meshStandardMaterial color={colors.water} roughness={0.15} metalness={0.1} />
      </mesh>
      {pads.map(([x, z], i) => (
        <group key={i} position={[x, 0.12, z]}>
          <mesh>
            <cylinderGeometry args={[0.32, 0.32, 0.03, 10]} />
            <Mat color={colors.lily} />
          </mesh>
          {i % 2 === 0 && (
            <mesh position={[0, 0.1, 0]}>
              <coneGeometry args={[0.13, 0.22, 6]} />
              <Mat color={colors.lotus} />
            </mesh>
          )}
        </group>
      ))}
      {[-0.3, 0, 0.3, 0.55].map((x, i) => (
        <group key={x} position={[3.9 + x, 0, -0.6 + i * 0.15]}>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 1.4, 4]} />
            <Mat color={colors.grassDark} />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <capsuleGeometry args={[0.06, 0.25, 2, 6]} />
            <Mat color={colors.trunk} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function ProjectsBillboard({ colors, position, count, onSelect }) {
  const texture = useMemo(
    () =>
      makeTextTexture({
        width: 640,
        height: 360,
        background: colors.screen,
        lines: [
          { text: 'CLICK ME', font: `800 96px ${HEADING}`, color: colors.neon, glow: colors.neon, y: 150 },
          {
            text: count ? `${count} PROJECTS INSIDE` : 'SEE MY PROJECTS',
            font: `700 32px ${HEADING}`,
            color: colors.neonAlt,
            glow: colors.neonAlt,
            y: 235,
          },
        ],
      }),
    [colors, count],
  )
  return (
    <Clickable position={position} label="Open projects" labelY={6.6} onSelect={onSelect}>
      {[-2.6, 2.6].map((x) => (
        <mesh key={x} position={[x, 1, 0]}>
          <boxGeometry args={[0.25, 2, 0.25]} />
          <Mat color={colors.metal} />
        </mesh>
      ))}
      <mesh position={[0, 3.6, -0.1]}>
        <boxGeometry args={[7.2, 4.2, 0.3]} />
        <Mat color={colors.metal} />
      </mesh>
      <mesh position={[0, 3.6, 0.06]}>
        <planeGeometry args={[6.8, 3.83]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {[-2.4, -0.8, 0.8, 2.4].map((x) => (
        <mesh key={x} position={[x, 5.95, 0.2]} rotation-x={0.5}>
          <boxGeometry args={[0.5, 0.2, 0.3]} />
          <Mat color={colors.metal} />
        </mesh>
      ))}
    </Clickable>
  )
}

export function BlogKiosk({ colors, position, rotation = 0, onSelect }) {
  const texture = useMemo(
    () =>
      makeTextTexture({
        width: 360,
        height: 260,
        background: colors.paper,
        lines: [
          { text: 'BLOGS', font: `800 72px ${HEADING}`, color: colors.ink, y: 105 },
          { text: 'read the latest', font: `400 30px ${BODY}`, color: colors.ink, y: 175 },
        ],
      }),
    [colors],
  )
  return (
    <Clickable position={position} rotation-y={rotation} label="Read the blogs" labelY={3.8} onSelect={onSelect}>
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[3, 2.2, 1.6]} />
        <Mat color={colors.metal} />
      </mesh>
      <mesh position={[0, 2.35, 0.15]}>
        <boxGeometry args={[3.5, 0.2, 2.2]} />
        <Mat color={colors.paper} />
      </mesh>
      <mesh position={[0, 1.25, 0.81]}>
        <planeGeometry args={[2.4, 1.73]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </Clickable>
  )
}

export function NameBoard({ colors, position, rotation, name, headline }) {
  const texture = useMemo(
    () =>
      makeTextTexture({
        width: 1024,
        height: 300,
        align: 'left',
        padding: 24,
        lines: [
          { text: (name || '').toUpperCase(), font: `800 112px ${HEADING}`, color: colors.name, shadow: colors.nameShadow, y: 110 },
          { text: (headline || []).join(' • '), font: `italic 400 40px ${BODY}`, color: colors.name, y: 205 },
        ],
      }),
    [colors, name, headline],
  )
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[10, 2.93]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  )
}

export function Signpost({ colors, position, rotation = 0, text, label, onSelect }) {
  const texture = useMemo(
    () =>
      makeTextTexture({
        width: 400,
        height: 160,
        background: colors.sign,
        lines: [{ text, font: `600 52px ${BODY}`, color: colors.signText, y: 82 }],
      }),
    [colors, text],
  )
  return (
    <Clickable position={position} rotation-y={rotation} label={label} labelY={2.8} onSelect={onSelect}>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.6, 0]}>
          <boxGeometry args={[0.12, 1.2, 0.12]} />
          <Mat color={colors.trunk} />
        </mesh>
      ))}
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[2.6, 1.05, 0.12]} />
        <Mat color={colors.trunk} />
      </mesh>
      <mesh position={[0, 1.4, 0.065]}>
        <planeGeometry args={[2.4, 0.96]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </Clickable>
  )
}

export function ResumeStand({ colors, position, rotation = 0, onSelect }) {
  const texture = useMemo(
    () =>
      makeTextTexture({
        width: 300,
        height: 400,
        background: colors.paper,
        lines: [
          { text: 'RESUME', font: `800 56px ${HEADING}`, color: colors.ink, y: 80 },
          ...[150, 190, 230, 270, 310].map((y) => ({ text: '———————', font: `400 30px ${BODY}`, color: colors.path, y })),
        ],
      }),
    [colors],
  )
  return (
    <Clickable position={position} rotation-y={rotation} label="Open resume" labelY={2.8} onSelect={onSelect}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.15, 1.2, 0.15]} />
        <Mat color={colors.metal} />
      </mesh>
      <group position={[0, 1.4, 0]} rotation-x={-0.5}>
        <mesh>
          <boxGeometry args={[1.2, 1.5, 0.08]} />
          <Mat color={colors.wood} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1, 1.33]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </Clickable>
  )
}

export function Balloon({ colors, color, position, label, phase, onSelect }) {
  const ref = useRef()
  const texture = useMemo(
    () =>
      makeTextTexture({
        width: 256,
        height: 256,
        lines: [{ text: label, font: `700 ${label.length > 8 ? 40 : 52}px ${BODY}`, color: colors.name, y: 128 }],
      }),
    [colors, label],
  )
  useFrame(({ clock }) => {
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.8 + phase) * 0.35
  })
  const body = (
    <group>
      <mesh scale={[1, 1.15, 1]}>
        <sphereGeometry args={[1.3, 12, 10]} />
        <Mat color={color} />
      </mesh>
      <mesh position={[0, -1.45, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[0.75, 0.8, 12]} />
        <Mat color={color} />
      </mesh>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, -2.15, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.8, 3]} />
          <Mat color={colors.metal} />
        </mesh>
      ))}
      <mesh position={[0, -2.65, 0]}>
        <boxGeometry args={[0.7, 0.45, 0.7]} />
        <Mat color={colors.basket} />
      </mesh>
      <Billboard position={[0, 0.1, 1.35]}>
        <mesh>
          <planeGeometry args={[1.6, 1.6]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
        </mesh>
      </Billboard>
    </group>
  )
  return (
    <group ref={ref} position={position}>
      {onSelect ? (
        <Clickable label={`Open ${label}`} labelY={2.2} onSelect={onSelect}>
          {body}
        </Clickable>
      ) : (
        body
      )}
    </group>
  )
}
