import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'

/* Tipos */
type Vec3 = [number, number, number]
export type Step = { pos: Vec3; rot?: Vec3; duration?: number }

gsap.registerPlugin(ScrollTrigger)

/* Tipos auxiliares */
type ControlsLike = { update?: () => void } | null | undefined
type TweenWithScrollTrigger = gsap.core.Tween & { scrollTrigger?: ScrollTrigger }

/* Config padrão */
const DEFAULT_SCRUB = 0.4           // atraso do scrub (suavidade)
const DEFAULT_EASE = 'power3.inOut' // easing padrão (suave)

/* ============================
   buildScrollCameraTimeline
   timeline por pontos simples
   ============================ */
export function buildScrollCameraTimeline(
  camera: THREE.Camera,
  controls: ControlsLike,
  points: Step[],
  opts?: { trigger?: Element | string; start?: string; end?: string; scrub?: boolean | number; pin?: boolean },
) {
  const tl = gsap.timeline({ paused: true, smoothChildTiming: true })

  points.forEach((p) => {
    const d = p.duration ?? 1

    // Tween posição (com easing)
    tl.to(camera.position, {
      x: p.pos[0],
      y: p.pos[1],
      z: p.pos[2],
      duration: d,
      ease: DEFAULT_EASE,
      immediateRender: false,
      overwrite: 'auto',
    })

    // Rotação: usamos slerp em quaternion para suavizar e evitar gimbal
    if (p.rot) {
      const fromQ = camera.quaternion.clone() // quaternion atual
      const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rot[0], p.rot[1], p.rot[2], 'XYZ')) // alvo
      const tmp = { t: 0 } // objeto intermediário para animar o t de 0→1

      // Tween que atualiza o quaternion via slerp
      tl.to(tmp, {
        t: 1,
        duration: d,
        ease: DEFAULT_EASE,
        immediateRender: false,
        overwrite: 'auto',
        onUpdate() {
          camera.quaternion.copy(fromQ).slerp(toQ, tmp.t)
        },
      }, '<') // '<' = começar ao mesmo tempo que o tween de posição
    }
  })

  // ScrollTrigger que dirige a timeline
  ScrollTrigger.create({
    animation: tl,
    trigger: opts?.trigger ?? document.body,
    start: opts?.start ?? 'top top',
    end: opts?.end ?? 'bottom bottom',
    scrub: opts?.scrub ?? DEFAULT_SCRUB, // usar número suaviza a resposta ao scroll
    pin: opts?.pin ?? false,
    onUpdate: () => {
      if (controls && typeof controls.update === 'function') controls.update() // atualizar controls (ex: OrbitControls)
    },
  })

  return tl
}

/* ============================
   Defaults de câmera/modelo
   ============================ */
export const defaultCameraScrollPoints: Step[] = [
  { pos: [5, 0, 10], rot: [0, 0, 0], duration: 1 },
  { pos: [19, -14, 10], rot: [0, 0, 0], duration: 1 },
  { pos: [2.9, -10, 14.5], rot: [0, 0, 0], duration: 1 },
  { pos: [5, 0, 6], rot: [0, 0, 0], duration: 1 },
  { pos: [5, 0, 10], rot: [0, 0, 0], duration: 1 },
  { pos: [5, -27, 21.6], rot: [0, 0, 0], duration: 1 },
  { pos: [5, -0.5, 7.7], rot: [0, 0, 0], duration: 1 },
]

export const defaultModelScrollPoints: Step[] = [
  { pos: [11.1, -26, 0.8], rot: [0, (-74 * Math.PI) / 180, 0], duration: 1 },
  { pos: [10.5, -25, 2.0], rot: [0, THREE.MathUtils.degToRad(-10), 0], duration: 1 },
  { pos: [10.9, -25, 5.0], rot: [0, THREE.MathUtils.degToRad(-58), 0], duration: 1 },
  { pos: [-4.2, -2.5, -5.9], rot: [0, THREE.MathUtils.degToRad(1), 0], duration: 1 },
  { pos: [20, -5.7, -2.4], rot: [0, THREE.MathUtils.degToRad(-67), 0], duration: 1 },
  { pos: [-3.4, -17, 6.0], rot: [THREE.MathUtils.degToRad(11), THREE.MathUtils.degToRad(-3), 0], duration: 1 },
  { pos: [4.9, 16.3, -12], rot: [THREE.MathUtils.degToRad(7), THREE.MathUtils.degToRad(-11), 0], duration: 1 },
]

/* =================================================
   attachScrollCameraToSections
   anima por seção (camera) com ScrollTrigger
   ================================================= */
export function attachScrollCameraToSections(
  camera: THREE.Camera,
  controls: ControlsLike,
  points: Step[],
  sectionSelector: string = '.cam-section',
  opts?: { start?: string; end?: string; scrub?: boolean | number; markers?: boolean },
) {
  const sections = Array.from(document.querySelectorAll(sectionSelector))
  const usedPoints = points.slice(0, sections.length) // um ponto por seção
  const triggers: ScrollTrigger[] = []

  if (sections.length === 0) {
    console.warn('[attachScrollCameraToSections] no sections found for selector:', sectionSelector)
  }

  usedPoints.forEach((p, i) => {
    const el = sections[i]
    if (!el) return

    // Tween posição por seção (postura suave)
    const tPos = gsap.to(camera.position, {
      x: p.pos[0],
      y: p.pos[1],
      z: p.pos[2],
      ease: DEFAULT_EASE,
      overwrite: 'auto',
      immediateRender: false,
      scrollTrigger: {
        trigger: el,
        start: opts?.start ?? 'top center',
        end: opts?.end ?? 'bottom center',
        scrub: opts?.scrub ?? DEFAULT_SCRUB,
        preventOverlaps: true,
        markers: opts?.markers ?? false,
        onUpdate: () => { if (controls && typeof controls.update === 'function') controls.update() },
      },
    })
    const tPosST = (tPos as TweenWithScrollTrigger).scrollTrigger
    if (tPosST) triggers.push(tPosST)

    // Rotação: slerp com tmp tween
    if (p.rot) {
      const fromQ = camera.quaternion.clone() // começo
      const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rot[0], p.rot[1], p.rot[2], 'XYZ')) // alvo
      const tmp = { t: 0 }
      const tRot = gsap.to(tmp, {
        t: 1,
        ease: DEFAULT_EASE,
        overwrite: 'auto',
        immediateRender: false,
        scrollTrigger: {
          trigger: el,
          start: opts?.start ?? 'top center',
          end: opts?.end ?? 'bottom center',
          scrub: opts?.scrub ?? DEFAULT_SCRUB,
          preventOverlaps: true,
          markers: opts?.markers ?? false,
          onUpdate: () => { if (controls && typeof controls.update === 'function') controls.update() },
        },
        onUpdate() {
          camera.quaternion.copy(fromQ).slerp(toQ, tmp.t)
        }
      })
      const tRotST = (tRot as TweenWithScrollTrigger).scrollTrigger
      if (tRotST) triggers.push(tRotST)
    }
  })
  // retorna função de limpeza
  return () => {
    triggers.forEach((tr) => tr?.kill())
  }
}

/* =================================================
   attachScrollObjectToSections
   anima por seção (Object3D) com ScrollTrigger
   ================================================= */
export function attachScrollObjectToSections(
  object: THREE.Object3D,
  controls: ControlsLike,
  points: Step[],
  sectionSelector: string = '.cam-section',
  opts?: { start?: string; end?: string; scrub?: boolean | number; markers?: boolean },
) {
  const sections = Array.from(document.querySelectorAll(sectionSelector))
  const usedPoints = points.slice(0, sections.length)
  const triggers: ScrollTrigger[] = []

  if (sections.length === 0) {
    console.warn('[attachScrollObjectToSections] no sections found for selector:', sectionSelector)
  }

  usedPoints.forEach((p, i) => {
    const el = sections[i]
    if (!el) return

    // posição (Object3D.position)
    const tPos = gsap.to(object.position, {
      x: p.pos[0],
      y: p.pos[1],
      z: p.pos[2],
      ease: DEFAULT_EASE,
      overwrite: 'auto',
      immediateRender: false,
      scrollTrigger: {
        trigger: el,
        start: opts?.start ?? 'top center',
        end: opts?.end ?? 'bottom center',
        scrub: opts?.scrub ?? DEFAULT_SCRUB,
        preventOverlaps: true,
        markers: opts?.markers ?? false,
        onUpdate: () => { if (controls && typeof controls.update === 'function') controls.update() },
      },
    })
    const tPosST = (tPos as TweenWithScrollTrigger).scrollTrigger
    if (tPosST) triggers.push(tPosST)

    // rotação (slerp)
    if (p.rot) {
      const fromQ = object.quaternion.clone()
      const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rot[0], p.rot[1], p.rot[2], 'XYZ'))
      const tmp = { t: 0 }
      const tRot = gsap.to(tmp, {
        t: 1,
        ease: DEFAULT_EASE,
        overwrite: 'auto',
        immediateRender: false,
        scrollTrigger: {
          trigger: el,
          start: opts?.start ?? 'top center',
          end: opts?.end ?? 'bottom center',
          scrub: opts?.scrub ?? DEFAULT_SCRUB,
          preventOverlaps: true,
          markers: opts?.markers ?? false,
          onUpdate: () => { if (controls && typeof controls.update === 'function') controls.update() },
        },
        onUpdate() {
          object.quaternion.copy(fromQ).slerp(toQ, tmp.t)
        },
      })
      const tRotST = (tRot as TweenWithScrollTrigger).scrollTrigger
      if (tRotST) triggers.push(tRotST)
    }
  })
  return () => {
    triggers.forEach((tr) => tr?.kill())
  }
}

/* ============================
   util: lerp (simples)
   ============================ */
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

/* =================================================
   buildContinuousCameraTimelineAlignedToSections
   timeline contínua alinhada às seções
   ================================================= */
export function buildContinuousCameraTimelineAlignedToSections(
  camera: THREE.Camera,
  controls: ControlsLike,
  points: Step[],
  sectionSelector: string = '.cam-section',
  opts?: { trigger?: Element | string; start?: string; end?: string; scrub?: boolean | number; markers?: boolean; fractions?: number[]; segmentMarkers?: boolean },
) {
  const sections = Array.from(document.querySelectorAll(sectionSelector))
  if (sections.length < 2) return () => {}
  const tmpTriggers: ScrollTrigger[] = []
  const centersPx = sections.map((el) => {
    const tr = ScrollTrigger.create({
      trigger: el,
      start: opts?.start ?? 'top center',
      end: opts?.end ?? 'bottom center',
      scrub: false,
      markers: false,
    })
    tmpTriggers.push(tr)
    const s = tr.start || 0
    const e = tr.end || s
    return (s + e) / 2
  })
  const totalScrollable = ScrollTrigger.maxScroll(window)
  const fractions = opts?.fractions ?? centersPx.map((c) => (totalScrollable > 0 ? c / totalScrollable : 0))
  const f = fractions.map((v) => Math.min(Math.max(v, 0), 1)).sort((a, b) => a - b)

  // timeline contínua
  const tl = gsap.timeline({ paused: true, smoothChildTiming: true })
  const usedPoints = points.slice(0, f.length)
  const segmentMarkers: ScrollTrigger[] = []

  for (let i = 0; i < usedPoints.length - 1; i++) {
    const pA = usedPoints[i]
    const pB = usedPoints[i + 1]
    const seg = Math.max(f[i + 1] - f[i], 0.0001) // duração proporcional

    // posição com easing
    tl.to(camera.position, {
      x: pB.pos[0],
      y: pB.pos[1],
      z: pB.pos[2],
      duration: seg,
      ease: DEFAULT_EASE,
      immediateRender: false,
      overwrite: 'auto',
    })

    // rotação: slerp entre pA e pB
    if (pA.rot && pB.rot) {
      const fromQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(pA.rot[0], pA.rot[1], pA.rot[2], 'XYZ'))
      const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(pB.rot[0], pB.rot[1], pB.rot[2], 'XYZ'))
      const tmp = { t: 0 }
      tl.to(tmp, {
        t: 1,
        duration: seg,
        ease: DEFAULT_EASE,
        immediateRender: false,
        overwrite: 'auto',
        onUpdate() {
          camera.quaternion.copy(fromQ).slerp(toQ, tmp.t)
        }
      }, '<')
    }

    // opcional: markers por segmento
    if (opts?.segmentMarkers ?? false) {
      const mk = ScrollTrigger.create({
        trigger: document.body,
        start: () => ScrollTrigger.maxScroll(window) * f[i],
        end: () => ScrollTrigger.maxScroll(window) * f[i + 1],
        scrub: false,
        markers: true,
        id: `Cam ${i + 1}→${i + 2}`,
      })
      segmentMarkers.push(mk)
    }
  }

  // criar ScrollTrigger principal
  const st = ScrollTrigger.create({
    animation: tl,
    trigger: opts?.trigger ?? document.body,
    start: opts?.start ?? 'top top',
    end: opts?.end ?? 'bottom bottom',
    scrub: opts?.scrub ?? DEFAULT_SCRUB,
    markers: opts?.markers ?? false,
    onUpdate: () => {
      if (controls && typeof controls.update === 'function') controls.update()
    },
  })

  return () => {
    st?.kill()
    tmpTriggers.forEach((t) => t?.kill())
    segmentMarkers.forEach((m) => m?.kill())
  }
}

/* =================================================
   buildContinuousObjectTimelineAlignedToSections
   timeline contínua para Object3D
   ================================================= */
export function buildContinuousObjectTimelineAlignedToSections(
  object: THREE.Object3D,
  controls: ControlsLike,
  points: Step[],
  sectionSelector: string = '.cam-section',
  opts?: { trigger?: Element | string; start?: string; end?: string; scrub?: boolean | number; markers?: boolean; fractions?: number[]; segmentMarkers?: boolean },
) {
  const sections = Array.from(document.querySelectorAll(sectionSelector))
  if (sections.length < 2) return () => {}
  const tmpTriggers: ScrollTrigger[] = []
  const centersPx = sections.map((el) => {
    const tr = ScrollTrigger.create({
      trigger: el,
      start: opts?.start ?? 'top center',
      end: opts?.end ?? 'bottom center',
      scrub: false,
      markers: false,
    })
    tmpTriggers.push(tr)
    const s = tr.start || 0
    const e = tr.end || s
    return (s + e) / 2
  })
  const totalScrollable = ScrollTrigger.maxScroll(window)
  const fractions = opts?.fractions ?? centersPx.map((c) => (totalScrollable > 0 ? c / totalScrollable : 0))
  const f = fractions.map((v) => Math.min(Math.max(v, 0), 1)).sort((a, b) => a - b)

  const tl = gsap.timeline({ paused: true, smoothChildTiming: true })
  const usedPoints = points.slice(0, f.length)
  const segmentMarkers: ScrollTrigger[] = []

  for (let i = 0; i < usedPoints.length - 1; i++) {
    const pA = usedPoints[i]
    const pB = usedPoints[i + 1]
    const seg = Math.max(f[i + 1] - f[i], 0.0001)

    // posição do objeto
    tl.to(object.position, {
      x: pB.pos[0],
      y: pB.pos[1],
      z: pB.pos[2],
      duration: seg,
      ease: DEFAULT_EASE,
      immediateRender: false,
      overwrite: 'auto',
    })

    // rotação com slerp
    if (pA.rot && pB.rot) {
      const fromQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(pA.rot[0], pA.rot[1], pA.rot[2], 'XYZ'))
      const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(pB.rot[0], pB.rot[1], pB.rot[2], 'XYZ'))
      const tmp = { t: 0 }
      tl.to(tmp, {
        t: 1,
        duration: seg,
        ease: DEFAULT_EASE,
        immediateRender: false,
        overwrite: 'auto',
        onUpdate() {
          object.quaternion.copy(fromQ).slerp(toQ, tmp.t)
        }
      }, '<')
    }

    if (opts?.segmentMarkers ?? false) {
      const mk = ScrollTrigger.create({
        trigger: document.body,
        start: () => ScrollTrigger.maxScroll(window) * f[i],
        end: () => ScrollTrigger.maxScroll(window) * f[i + 1],
        scrub: false,
        markers: true,
        id: `Obj ${i + 1}→${i + 2}`,
      })
      segmentMarkers.push(mk)
    }
  }

  const st = ScrollTrigger.create({
    animation: tl,
    trigger: opts?.trigger ?? document.body,
    start: opts?.start ?? 'top top',
    end: opts?.end ?? 'bottom bottom',
    scrub: opts?.scrub ?? DEFAULT_SCRUB,
    markers: opts?.markers ?? false,
    onUpdate: () => {
      if (controls && typeof controls.update === 'function') controls.update()
    },
  })

  return () => {
    st?.kill()
    tmpTriggers.forEach((t) => t?.kill())
    segmentMarkers.forEach((m) => m?.kill())
  }
}
