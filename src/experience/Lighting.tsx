import { Environment, Lightformer } from '@react-three/drei'

/**
 * Scene lighting.
 * The flame point light (inside Deepam) is the key light.
 * Soft warm rim and fill shape the brass, and a small local environment
 * gives the metal real reflections without downloading an HDRI file.
 */
export function Lighting({ high }: { high: boolean }) {
  return (
    <>
      <ambientLight intensity={0.4} color="#5a2c18" />

      {/* Warm rim from behind, to separate the lamp from the dark */}
      <spotLight
        position={[-2.6, 3.4, -2.2]}
        angle={0.55}
        penumbra={1}
        intensity={22}
        distance={12}
        decay={2}
        color="#d99a5a"
      />

      {/* Soft fill from the camera side */}
      <directionalLight position={[1.5, 2.5, 3]} intensity={0.55} color="#ffcf9a" />

      {/* Local, offline environment map for the brass reflections */}
      <Environment resolution={high ? 256 : 128} frames={1}>
        <group rotation={[0, 0.4, 0]}>
          {/* Front softbox: warm highlights on the front of the brass */}
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#ffd8a6"
            position={[0, 1.4, 5]}
            scale={[5, 3, 1]}
            target={[0, 0.6, 0]}
          />
          {/* Overhead strip */}
          <Lightformer
            form="rect"
            intensity={4.2}
            color="#ffe0b4"
            position={[0, 4, 1.5]}
            scale={[6, 1.6, 1]}
            target={[0, 0.4, 0]}
          />
          {/* Warm side lamps */}
          <Lightformer
            form="circle"
            intensity={2.4}
            color="#ff9a4a"
            position={[-4, 1.5, 1]}
            scale={[2, 2, 1]}
            target={[0, 0.4, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#8a4226"
            position={[4, 2, -1]}
            scale={[3, 4, 1]}
            target={[0, 0.4, 0]}
          />
          {/* Dim warm floor bounce */}
          <Lightformer
            form="rect"
            intensity={0.5}
            color="#3a160e"
            position={[0, -2, 0]}
            scale={[8, 8, 1]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>
    </>
  )
}
