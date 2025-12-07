import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function setupFadeInSection(
  target: Element | string,
  opts?: { fromOpacity?: number; toOpacity?: number; duration?: number; ease?: string; delay?: number }
) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return () => {}
  const tween = gsap.fromTo(
    el,
    { opacity: opts?.fromOpacity ?? 0 },
    { opacity: opts?.toOpacity ?? 1, duration: opts?.duration ?? 0.6, ease: opts?.ease ?? 'power2.out', delay: opts?.delay ?? 0 }
  )
  return () => { tween.kill() }
}

export function setupFadeInOutSection(
  target: Element | string,
  opts?: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    fromOpacity?: number;
    toOpacity?: number;
    entranceDuration?: number;
    entranceEase?: string;
    entranceDelay?: number;
    exitDuration?: number;
    exitEase?: string;
  }
) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return () => {}

  // Fade-in de entrada (não controlado pelo scroll)
  gsap.fromTo(
    el,
    { opacity: opts?.fromOpacity ?? 0 },
    {
      opacity: opts?.toOpacity ?? 1,
      duration: opts?.entranceDuration ?? 0.6,
      ease: opts?.entranceEase ?? 'power2.out',
      delay: opts?.entranceDelay ?? 1,
    }
  )

  // Fade-out controlado pelo scroll
  const tl = gsap.timeline({ paused: true, smoothChildTiming: true })
  tl.to(el, { opacity: 0, duration: opts?.exitDuration ?? 0.6, ease: opts?.exitEase ?? 'none' })

  const st = ScrollTrigger.create({
    animation: tl,
    trigger: el as Element,
    start: opts?.start ?? 'top center',
    end: opts?.end ?? 'bottom center',
    scrub: opts?.scrub ?? 0.2,
    markers: opts?.markers ?? false,
    invalidateOnRefresh: true,
  })

  return () => { st.kill(); tl.kill() }
}

export function buildFadeOutTimeline(
  target: Element | string,
  opts?: { start?: string; end?: string; scrub?: boolean | number; markers?: boolean; toOpacity?: number; duration?: number; ease?: string; onUpdate?: () => void }
) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return { tl: gsap.timeline(), cleanup: () => {} };

  const start = opts?.start ?? "top center";
  const end = opts?.end ?? "bottom center";
  const scrub = opts?.scrub ?? 0.4;
  const markers = opts?.markers ?? false;
  const toOpacity = opts && typeof opts.toOpacity !== "undefined" ? opts.toOpacity : 0;
  const duration = opts && typeof opts.duration !== "undefined" ? opts.duration : 0.6;
  const ease = opts?.ease ?? "none";
  const onUpdate = opts && typeof opts.onUpdate === "function" ? opts.onUpdate : undefined;

  const tl = gsap.timeline({ paused: true, smoothChildTiming: true });
  tl.fromTo(el, { opacity: 1 }, { opacity: toOpacity, duration, ease, immediateRender: false });

  // criar ScrollTrigger e adicionar callbacks para garantir estados ao voltar
  const st = ScrollTrigger.create({
    animation: tl,
    trigger: el,
    start,
    end,
    scrub,
    markers,
    invalidateOnRefresh: true,
    onUpdate,
  });

  const cleanup = () => { try { st.kill(); } catch {} try { tl.kill(); } catch {} };

  return { tl, cleanup };
}

export function buildFadeInOutScrollTimeline(
  target: Element | string,
  opts?: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    pin?: boolean;
    pinSpacing?: boolean;
    fromOpacity?: number;
    midOpacity?: number;
    toOpacity?: number;
    inDuration?: number;
    inEase?: string;
    outDuration?: number;
    outEase?: string;
    onUpdate?: () => void;
  }
) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return { tl: gsap.timeline(), cleanup: () => {} }

  const start = opts?.start ?? 'top center'
  const end = opts?.end ?? 'bottom center'
  const scrub = opts?.scrub ?? 0.4
  const markers = opts?.markers ?? false
  const fromOpacity = typeof opts?.fromOpacity !== 'undefined' ? opts!.fromOpacity! : 0
  const midOpacity = typeof opts?.midOpacity !== 'undefined' ? opts!.midOpacity! : 1
  const toOpacity = typeof opts?.toOpacity !== 'undefined' ? opts!.toOpacity! : 0
  const inDuration = typeof opts?.inDuration !== 'undefined' ? opts!.inDuration! : 0.6
  const outDuration = typeof opts?.outDuration !== 'undefined' ? opts!.outDuration! : 0.6
  const inEase = opts?.inEase ?? 'power2.out'
  const outEase = opts?.outEase ?? 'none'
  const onUpdate = opts && typeof opts.onUpdate === 'function' ? opts.onUpdate : undefined

  const tl = gsap.timeline({ paused: true, smoothChildTiming: true })
  tl.fromTo(el, { opacity: fromOpacity }, { opacity: midOpacity, duration: inDuration, ease: inEase, immediateRender: false })
  tl.to(el, { opacity: toOpacity, duration: outDuration, ease: outEase })

  const st = ScrollTrigger.create({
    animation: tl,
    trigger: el as Element,
    start,
    end,
    scrub,
    markers,
    pin: opts?.pin ?? false,
    pinSpacing: typeof opts?.pinSpacing !== 'undefined' ? opts!.pinSpacing! : true,
    invalidateOnRefresh: true,
    onUpdate,
  })

  const cleanup = () => { try { st.kill() } catch {} try { tl.kill() } catch {} }
  return { tl, cleanup }
}

export function setupSectionTwoScrollFade(
  target: Element | string,
  opts?: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    pin?: boolean;
    fromOpacity?: number;
    midOpacity?: number;
    toOpacity?: number;
    inDuration?: number;
    outDuration?: number;
    inEase?: string;
    outEase?: string;
    onUpdate?: () => void;
  }
) {
  return buildFadeInOutScrollTimeline(target, {
    start: opts?.start ?? 'top center',
    end: opts?.end ?? 'bottom center',
    scrub: opts?.scrub ?? 0.2,
    markers: opts?.markers ?? false,
    pin: opts?.pin ?? false,
    fromOpacity: typeof opts?.fromOpacity !== 'undefined' ? opts!.fromOpacity! : 0,
    midOpacity: typeof opts?.midOpacity !== 'undefined' ? opts!.midOpacity! : 1,
    toOpacity: typeof opts?.toOpacity !== 'undefined' ? opts!.toOpacity! : 0,
    inDuration: typeof opts?.inDuration !== 'undefined' ? opts!.inDuration! : 0.6,
    outDuration: typeof opts?.outDuration !== 'undefined' ? opts!.outDuration! : 0.6,
    inEase: opts?.inEase ?? 'power2.out',
    outEase: opts?.outEase ?? 'none',
    onUpdate: opts?.onUpdate,
  })
}

export function setupSectionThreeScrollFade(
  target: Element | string,
  opts?: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    pin?: boolean;
    fromOpacity?: number;
    midOpacity?: number;
    toOpacity?: number;
    inDuration?: number;
    outDuration?: number;
    inEase?: string;
    outEase?: string;
    onUpdate?: () => void;
  }
) {
  return buildFadeInOutScrollTimeline(target, {
    start: opts?.start ?? 'top center',
    end: opts?.end ?? 'bottom center',
    scrub: opts?.scrub ?? 0.2,
    markers: opts?.markers ?? false,
    pin: opts?.pin ?? false,
    fromOpacity: typeof opts?.fromOpacity !== 'undefined' ? opts!.fromOpacity! : 0,
    midOpacity: typeof opts?.midOpacity !== 'undefined' ? opts!.midOpacity! : 1,
    toOpacity: typeof opts?.toOpacity !== 'undefined' ? opts!.toOpacity! : 0,
    inDuration: typeof opts?.inDuration !== 'undefined' ? opts!.inDuration! : 0.6,
    outDuration: typeof opts?.outDuration !== 'undefined' ? opts!.outDuration! : 0.6,
    inEase: opts?.inEase ?? 'power2.out',
    outEase: opts?.outEase ?? 'none',
    onUpdate: opts?.onUpdate,
  })
}

export function setupSectionFourScrollFade(
  target: Element | string,
  opts?: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    pin?: boolean;
    fromOpacity?: number;
    midOpacity?: number;
    toOpacity?: number;
    inDuration?: number;
    outDuration?: number;
    inEase?: string;
    outEase?: string;
    onUpdate?: () => void;
  }
) {
  return buildFadeInOutScrollTimeline(target, {
    start: opts?.start ?? 'top center',
    end: opts?.end ?? 'bottom center',
    scrub: opts?.scrub ?? 0.2,
    markers: opts?.markers ?? false,
    pin: opts?.pin ?? false,
    fromOpacity: typeof opts?.fromOpacity !== 'undefined' ? opts!.fromOpacity! : 0,
    midOpacity: typeof opts?.midOpacity !== 'undefined' ? opts!.midOpacity! : 1,
    toOpacity: typeof opts?.toOpacity !== 'undefined' ? opts!.toOpacity! : 0,
    inDuration: typeof opts?.inDuration !== 'undefined' ? opts!.inDuration! : 0.6,
    outDuration: typeof opts?.outDuration !== 'undefined' ? opts!.outDuration! : 0.6,
    inEase: opts?.inEase ?? 'power2.out',
    outEase: opts?.outEase ?? 'none',
    onUpdate: opts?.onUpdate,
  })
}

export function setupSectionFiveScrollFade(
  target: Element | string,
  opts?: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    pin?: boolean;
    fromOpacity?: number;
    midOpacity?: number;
    toOpacity?: number;
    inDuration?: number;
    outDuration?: number;
    inEase?: string;
    outEase?: string;
    onUpdate?: () => void;
  }
) {
  return buildFadeInOutScrollTimeline(target, {
    start: opts?.start ?? 'top center',
    end: opts?.end ?? 'bottom center',
    scrub: opts?.scrub ?? 0.2,
    markers: opts?.markers ?? false,
    pin: opts?.pin ?? false,
    fromOpacity: typeof opts?.fromOpacity !== 'undefined' ? opts!.fromOpacity! : 0,
    midOpacity: typeof opts?.midOpacity !== 'undefined' ? opts!.midOpacity! : 1,
    toOpacity: typeof opts?.toOpacity !== 'undefined' ? opts!.toOpacity! : 0,
    inDuration: typeof opts?.inDuration !== 'undefined' ? opts!.inDuration! : 0.6,
    outDuration: typeof opts?.outDuration !== 'undefined' ? opts!.outDuration! : 0.6,
    inEase: opts?.inEase ?? 'power2.out',
    outEase: opts?.outEase ?? 'none',
    onUpdate: opts?.onUpdate,
  })
}

export function setupSectionSixScrollFade(
  target: Element | string,
  opts?: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    pin?: boolean;
    fromOpacity?: number;
    midOpacity?: number;
    toOpacity?: number;
    inDuration?: number;
    outDuration?: number;
    inEase?: string;
    outEase?: string;
    onUpdate?: () => void;
  }
) {
  return buildFadeInOutScrollTimeline(target, {
    start: opts?.start ?? 'top center',
    end: opts?.end ?? 'bottom center',
    scrub: opts?.scrub ?? 0.2,
    markers: opts?.markers ?? false,
    pin: opts?.pin ?? false,
    fromOpacity: typeof opts?.fromOpacity !== 'undefined' ? opts!.fromOpacity! : 0,
    midOpacity: typeof opts?.midOpacity !== 'undefined' ? opts!.midOpacity! : 1,
    toOpacity: typeof opts?.toOpacity !== 'undefined' ? opts!.toOpacity! : 0,
    inDuration: typeof opts?.inDuration !== 'undefined' ? opts!.inDuration! : 0.6,
    outDuration: typeof opts?.outDuration !== 'undefined' ? opts!.outDuration! : 0.6,
    inEase: opts?.inEase ?? 'power2.out',
    outEase: opts?.outEase ?? 'none',
    onUpdate: opts?.onUpdate,
  })
}

export function setupSectionSevenScrollFade(
  target: Element | string,
  opts?: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    pin?: boolean;
    fromOpacity?: number;
    midOpacity?: number;
    toOpacity?: number;
    inDuration?: number;
    outDuration?: number;
    inEase?: string;
    outEase?: string;
    onUpdate?: () => void;
  }
) {
  return buildFadeInOutScrollTimeline(target, {
    start: opts?.start ?? 'top center',
    end: opts?.end ?? 'bottom center',
    scrub: opts?.scrub ?? 0.2,
    markers: opts?.markers ?? false,
    pin: opts?.pin ?? false,
    fromOpacity: typeof opts?.fromOpacity !== 'undefined' ? opts!.fromOpacity! : 0,
    midOpacity: typeof opts?.midOpacity !== 'undefined' ? opts!.midOpacity! : 1,
    toOpacity: typeof opts?.toOpacity !== 'undefined' ? opts!.toOpacity! : 0,
    inDuration: typeof opts?.inDuration !== 'undefined' ? opts!.inDuration! : 0.6,
    outDuration: typeof opts?.outDuration !== 'undefined' ? opts!.outDuration! : 0.6,
    inEase: opts?.inEase ?? 'power2.out',
    outEase: opts?.outEase ?? 'none',
    onUpdate: opts?.onUpdate,
  })
}
