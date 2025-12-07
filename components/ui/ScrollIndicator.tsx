// components/ui/ScrollIndicator.tsx
"use client";

import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ScrollIndicator() {
  const [progress, setProgress] = useState(0); // 0 a 1

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 0.1,
      easing: (t: number) => t, // linear, mantemos controle pelo scrub numérico
      smoothWheel: true,
      wheelMultiplier: 0.5,
    });

    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      ScrollTrigger.update();
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    lenis.on("scroll", () => {
      // mantém ScrollTrigger sincronizado em mudanças discretas
      ScrollTrigger.update();
    });

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop;
      const scrollHeight = doc.scrollHeight;
      const clientHeight = doc.clientHeight;

      const total = scrollHeight - clientHeight;
      const value = total > 0 ? scrollTop / total : 0;

      setProgress(Math.min(Math.max(value, 0), 1));
    };

    handleScroll(); // posição inicial

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      lenis.destroy();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // medidas
  const trackHeight = 260; // altura da barrona (já estava boa)
  const thumbHeight = 56;  // barrinha menor
  const trackWidth = 18;   // barrona mais gordinha
  const thumbWidth = 12;   // barrinha um pouco mais estreita

  const maxOffset = trackHeight - thumbHeight;
  const offset = maxOffset * progress;

  return (
    <div className="pointer-events-none fixed right-6 top-1/2 z-50 hidden -translate-y-1/2 md:block">
      {/* trilho (barrona) */}
      <div
        style={{
          height: `${trackHeight}px`,
          width: `${trackWidth}px`,
          backgroundColor: "rgba(43, 62, 125, 0.23)", // 2B3E7D com 23% opacidade
        }}
        className="relative rounded-full"
      >
        {/* barrinha interna que atualiza */}
        <div
          style={{
            height: `${thumbHeight}px`,
            width: `${thumbWidth}px`,
            transform: `translateY(${offset}px)`,
            backgroundColor: "#2B3E7D", // 100% opacidade
          }}
          className="absolute left-1/2 -translate-x-1/2 rounded-full"
        />
      </div>
    </div>
  );
}
