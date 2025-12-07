"use client"
import { useGLTF, useAnimations } from "@react-three/drei"
import { useControls } from "leva"
import { useEffect, useRef } from "react"
import * as THREE from "three"

export default function Scene3D({ envIntensity = 0.65 }) {
  const glb = useGLTF("/models/BOO_0024.glb")
  const modelRef = useRef()

  const { animations } = glb
  const { actions, names, mixer } = useAnimations(animations || [], modelRef)

  useEffect(() => {
    if (!glb?.scene) return
    glb.scene.traverse((obj) => {
      const mat = obj.material
      if (obj.isMesh && mat) {
        if (Array.isArray(mat)) {
          mat.forEach((m) => {
            if ("envMapIntensity" in m) m.envMapIntensity = envIntensity
          })
        } else {
          if ("envMapIntensity" in mat) mat.envMapIntensity = envIntensity
        }
      }
    })
  }, [glb, envIntensity])

  const { x, y, z, rxDeg, ryDeg, rzDeg, s } = useControls("Modelo", {
    x: { value: 11.1, min: -50, max: 50, step: 0.1 },
    y: { value: -26, min: -50, max: 50, step: 0.1 },
    z: { value: 0.8, min: -50, max: 50, step: 0.1 },
    rxDeg: { value: 0, min: -180, max: 180, step: 1 },
    ryDeg: { value: -74, min: -180, max: 180, step: 1 },
    rzDeg: { value: 0, min: -180, max: 180, step: 1 },
    s: { value: 2.34, min: 0.01, max: 10, step: 0.01 },
  })
  const rx = THREE.MathUtils.degToRad(rxDeg)
  const ry = THREE.MathUtils.degToRad(ryDeg)
  const rz = THREE.MathUtils.degToRad(rzDeg)

  useEffect(() => {
    if (!modelRef.current) return
    modelRef.current.position.set(x, y, z)
    modelRef.current.rotation.set(rx, ry, rz)
    modelRef.current.scale.set(s, s, s)
  }, [x, y, z, rx, ry, rz, s])

  useEffect(() => {
    if (!names || names.length === 0) {
      return
    }
    const clipName = names[0]
    const action = actions[clipName]
    if (!action) return
    action.reset()
    action.setLoop(THREE.LoopRepeat, Infinity)
    action.clampWhenFinished = false
    action.enabled = true
    action.play()
    action.timeScale = 1
    return () => {
      action.stop()
      if (mixer) mixer.stopAllAction()
    }
  }, [actions, names, mixer])

  return (
    <>
      <group name="MainModel" ref={modelRef}>
        <primitive object={glb.scene} />
      </group>
    </>
  )
}
