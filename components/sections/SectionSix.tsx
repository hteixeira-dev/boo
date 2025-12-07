// components/sections/SectionSix.tsx
"use client";
import { useEffect, useRef } from "react";
import { setupSectionSixScrollFade } from "../animationTitles";

export default function SectionSix() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const { cleanup } = setupSectionSixScrollFade(el, {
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
        {/* COLUNA VAZIA / ANIMAÇÃO À ESQUERDA */}
        <div className="hidden flex-1 md:block" />

        {/* CONTEÚDO À DIREITA */}
        <div className="flex-1 max-w-2xl">
          <h2 className="mb-2 text-6xl md:text-7xl font-semibold tracking-tight">
            boomago
          </h2>

          <p className="mb-4 text-xs md:text-sm text-slate-300">
            (Análise de Dados)
          </p>

          <p className="mb-4 text-base md:text-lg leading-relaxed text-slate-100">
            A boomago é a ferramenta de análise de dados e inteligência aplicada
            da boo. Ele utiliza técnicas de modelagem estatística, IA preditiva
            e visualização interativa para transformar grandes volumes de dados
            em insights estratégicos, relatórios claros e recomendações
            acionáveis.
          </p>

          <p className="mb-8 text-sm md:text-base leading-relaxed text-slate-300">
            boomago da boo: ferramenta de análise de dados e inteligência
            preditiva. Transforme dados complexos em insights estratégicos.
          </p>

          {/* BOTÃO */}
          <div className="relative inline-flex">
            <div className="absolute inset-x-0 bottom-[-8px] h-3 rounded-full bg-[#1b2560]" />
            <button
              className="relative rounded-full bg-[#e4e7ff] px-10 py-3 text-sm md:text-base font-semibold text-[#1b2560]
                         shadow-md transition-transform duration-150 hover:-translate-y-[1px]"
            >
              ver insights
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
