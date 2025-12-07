'use client'
import Scene3D from './scene'

import { Canvas, useThree } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import { Suspense, useEffect, useState } from 'react'
import { Leva } from 'leva'
import { useControls } from 'leva'
import * as THREE from 'three'
import { buildContinuousCameraTimelineAlignedToSections, defaultCameraScrollPoints, buildContinuousObjectTimelineAlignedToSections, defaultModelScrollPoints } from './animation'


function EnvRotationController({ yaw = 0, pitch = 0, roll = 0 }) {
    const { scene } = useThree()
    useEffect(() => {
        if ('environmentRotation' in scene && scene.environmentRotation) {
            scene.environmentRotation.set(pitch, yaw, roll)
        }
    }, [scene, yaw, pitch, roll])
    return null
}

function CameraLevaController() {
    const { camera } = useThree()
    const controls = useThree((state) => state.controls)
    const { x, y, z, yawDeg, pitchDeg, rollDeg } = useControls('Camera', {
        x: { value: camera.position.x, min: -50, max: 50, step: 0.1 },
        y: { value: camera.position.y, min: -50, max: 50, step: 0.1 },
        z: { value: camera.position.z, min: -50, max: 50, step: 0.1 },
        yawDeg: { value: 0, min: -180, max: 180, step: 1 },
        pitchDeg: { value: 0, min: -89, max: 89, step: 1 },
        rollDeg: { value: 0, min: -180, max: 180, step: 1 },
    })
    const yaw = THREE.MathUtils.degToRad(yawDeg)
    const pitch = THREE.MathUtils.degToRad(pitchDeg)
    const roll = THREE.MathUtils.degToRad(rollDeg)
    useEffect(() => {
        camera.position.set(x, y, z)
        camera.rotation.set(pitch, yaw, roll)
        if (controls) controls.update()
    }, [x, y, z, yaw, pitch, roll, camera, controls])
    return null
}

export default function Canvas3D() {
    const [panelVisible, setPanelVisible] = useState(false)
    const { envIntensity, hdrYawDeg } = useControls('HDR', {
        envIntensity: { value: 0.65, min: 0, max: 3, step: 0.05 },
        hdrYawDeg: { value: 0, min: 0, max: 360, step: 1 },
    })
    const hdrYaw = THREE.MathUtils.degToRad(hdrYawDeg)
    useEffect(() => {
        const onKey = (e) => { if ((e.key || '').toLowerCase() === 'a') setPanelVisible((v) => !v) }
        window.addEventListener('keydown', onKey)
        return () => { window.removeEventListener('keydown', onKey) }
    }, [])
    return (
        <>
            <Leva hidden={!panelVisible} collapsed />
            <Canvas
          camera={{ position: [5, 0, 10] }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            zIndex: 1,
            background: '#020617',
          }}
        >
            <Suspense fallback={null}>
                <color attach="background" args={["#020617"]} />
                <Environment files="/hdri/studio_small_02_2k.hdr" environmentIntensity={envIntensity} />
                <Scene3D envIntensity={envIntensity} />
                <CameraLevaController />

                <EnvRotationController yaw={hdrYaw} />
                <SectionScrollCameraController />
                <SectionScrollModelController />
                
            </Suspense>
        </Canvas>
        </>
    )
}

function SectionScrollCameraController() {
    const { camera } = useThree()
    const controls = useThree((s) => s.controls)
    useEffect(() => {
        const cleanup = buildContinuousCameraTimelineAlignedToSections(
            camera,
            controls,
            defaultCameraScrollPoints,
            '.cam-section',
            { start: 'top+=150 top', end: 'bottom-=150 bottom', scrub: 0.2, markers: false, segmentMarkers: false }
        )
        return () => { if (cleanup) cleanup() }
    }, [camera, controls])
    return null
}

function SectionScrollModelController() {
    const scene = useThree((s) => s.scene)
    const controls = useThree((s) => s.controls)
    useEffect(() => {
        const obj = scene.getObjectByName('MainModel')
        if (!obj) return
        const cleanup = buildContinuousObjectTimelineAlignedToSections(
            obj,
            controls,
            defaultModelScrollPoints,
            '.cam-section',
            { start: 'top+=150 top', end: 'bottom-=150 bottom', scrub: 0.2, markers: false, segmentMarkers: false }
        )
        return () => { if (cleanup) cleanup() }
    }, [scene, controls])
    return null
}
