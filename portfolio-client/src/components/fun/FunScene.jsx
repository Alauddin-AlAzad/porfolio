import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { readSceneColors, seeded } from './sceneUtils'
import {
  Balloon,
  Bench,
  BlogKiosk,
  Ground,
  Lamp,
  NameBoard,
  Pond,
  ProjectsBillboard,
  ResumeStand,
  Signpost,
  Sky,
  Tree,
} from './parts'

const BALLOON_COLORS = ['balloon1', 'balloon2', 'balloon3', 'balloon4', 'balloon5']

function useTrees() {
  return useMemo(() => {
    const rand = seeded(7)
    const trees = []
    for (let i = 0; i < 34; i++) {
      const angle = Math.PI * 0.92 + (i / 34) * Math.PI * 1.16 + (rand() - 0.5) * 0.12
      const radius = 16 + rand() * 7
      trees.push({
        position: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius],
        scale: 0.9 + rand() * 0.9,
        round: rand() > 0.65,
      })
    }
    return trees
  }, [])
}

/** The fun side: a small low-poly park where objects link to the rest of the portfolio. */
export default function FunScene({ profile, socials, projectCount, onNavigate, onOpen }) {
  const colors = useMemo(() => readSceneColors(), [])
  const trees = useTrees()
  const narrow = typeof window !== 'undefined' && window.innerWidth < 640
  const resumeUrl = profile?.resumeUrl
  const balloons = socials.slice(0, 5)

  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.75]}
      camera={{ position: narrow ? [0, 14, 38] : [0, 8, 21], fov: narrow ? 52 : 45 }}
    >
      <fog attach="fog" args={[colors.skyBottom, 40, 90]} />
      <hemisphereLight args={[colors.skyBottom, colors.grassDark, 1.3]} />
      <directionalLight position={[10, 16, 8]} intensity={1.7} color={colors.lamp} />
      <ambientLight intensity={0.35} />

      <Sky colors={colors} />
      <Ground colors={colors} />

      {trees.map((tree, i) => (
        <Tree key={i} colors={colors} {...tree} />
      ))}
      <Tree colors={colors} position={[-11, 0, -1]} scale={1.3} />
      <Tree colors={colors} position={[11.5, 0, -2]} scale={1.2} round />

      <ProjectsBillboard
        colors={colors}
        position={[0, 0, -7]}
        count={projectCount}
        onSelect={() => onNavigate('/projects')}
      />
      <BlogKiosk colors={colors} position={[-8, 0, -2.5]} rotation={0.5} onSelect={() => onNavigate('/blogs')} />
      <ResumeStand
        colors={colors}
        position={[8.5, 0, -2]}
        rotation={-0.5}
        onSelect={resumeUrl ? () => onOpen(resumeUrl) : undefined}
      />
      <Signpost
        colors={colors}
        position={[8, 0, 4]}
        rotation={-0.35}
        text="Minimal (2D)"
        label="Back to the minimal site"
        onSelect={() => onNavigate('/')}
      />

      <NameBoard
        colors={colors}
        position={[-3.2, 0.6, 4.5]}
        rotation={[-1.05, 0, 0.12]}
        name={profile?.name}
        headline={profile?.headline}
      />
      <Pond colors={colors} position={[3, 0, 8]} />

      {[-7, -2.5, 2.5, 7].map((x) => (
        <Lamp key={x} colors={colors} position={[x, 0, -5.6]} />
      ))}
      <Bench colors={colors} position={[-4.8, 0, -5.4]} />
      <Bench colors={colors} position={[4.8, 0, -5.4]} />
      <Bench colors={colors} position={[-10, 0, 4]} rotation={1.1} />

      {balloons.map((social, i) => (
        <Balloon
          key={social.id}
          colors={colors}
          color={colors[BALLOON_COLORS[i % BALLOON_COLORS.length]]}
          position={[-12 + i * 3.4, 9 + (i % 2) * 1.6, -10 - (i % 3)]}
          phase={i * 1.3}
          label={social.label}
          onSelect={social.url ? () => onOpen(social.url) : undefined}
        />
      ))}

      <OrbitControls
        target={[0, 2, 0]}
        enablePan={false}
        enableDamping
        minDistance={10}
        maxDistance={48}
        minPolarAngle={0.5}
        maxPolarAngle={1.38}
      />
    </Canvas>
  )
}
