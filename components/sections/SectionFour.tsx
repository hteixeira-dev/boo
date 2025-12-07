// components/sections/SectionFour.tsx
"use client";
import { useEffect, useRef } from "react";
import { setupSectionFourScrollFade } from "../animationTitles";

export default function SectionFour() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const { cleanup } = setupSectionFourScrollFade(el, {
      start: "top center",
      end: "bottom center",
      scrub: 0.2,
      markers: false,
      fromOpacity: 0,
      midOpacity: 1,
      toOpacity: 0,
      inDuration: 0.6,
      outDuration: 0.6,
    });
    return () => { if (cleanup) cleanup(); };
  }, []);
  return (
    <section ref={sectionRef} style={{ opacity: 0 }} className="cam-section relative min-h-screen text-white overflow-hidden z-10">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-6 md:px-10 lg:px-16">
        {/* animação futura à esquerda */}
        <div className="hidden flex-1 md:block" />

        {/* conteúdo à direita */}
        <div className="flex-1 max-w-2xl">
          <h2 className="mb-6 text-6xl md:text-7xl font-semibold tracking-tight">
            boodiná
          </h2>

          <p className="mb-4 text-base md:text-lg leading-relaxed text-slate-100">
            A boodiná usa análise preditiva, machine learning e dados públicos
            para identificar tendências emergentes de mercado e comportamento do
            consumidor. Ideal para empresas que desejam antecipar movimentos do
            setor, ajustar estratégias e lançar produtos na hora certa.
          </p>

          <p className="mb-8 text-sm md:text-base leading-relaxed text-slate-300">
            boodiná da boo: ferramenta de análise preditiva e tendências de
            mercado baseada em IA e dados comportamentais para antecipar
            mudanças e oportunidades.
          </p>

          <div className="relative inline-flex">
            <div className="absolute inset-x-0 bottom-[-8px] h-3 rounded-full bg-[#1b2560]" />
            <button
              className="relative rounded-full bg-[#e4e7ff] px-10 py-3 text-sm md:text-base font-semibold text-[#1b2560]
                         shadow-md transition-transform duration-150 hover:-translate-y-[1px]"
            >
              Analisar
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
