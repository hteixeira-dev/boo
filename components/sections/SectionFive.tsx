// components/sections/SectionFive.tsx
"use client";
import { useEffect, useRef } from "react";
import { setupSectionFiveScrollFade } from "../animationTitles";

export default function SectionFive() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const { cleanup } = setupSectionFiveScrollFade(el, {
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
        {/* CONTEÚDO À ESQUERDA */}
        <div className="flex-1 max-w-2xl">
          <h2 className="mb-2 text-6xl md:text-7xl font-semibold tracking-tight">
            spyboo
          </h2>

          <p className="mb-4 text-xs md:text-sm text-slate-300">
            (Análise de Competitividade)
          </p>

          <p className="mb-4 text-base md:text-lg leading-relaxed text-slate-100">
            A Spyboo é a solução de análise de competitividade e inteligência de
            mercado da boo. Ele monitora empresas, produtos, preços e
            estratégias da concorrência para oferecer uma visão completa do
            ecossistema competitivo. Com coleta automatizada e dashboards
            comparativos, o Spyboo ajuda marcas a tomarem decisões rápidas e
            embasadas em dados reais.
          </p>

          <p className="mb-8 text-sm md:text-base leading-relaxed text-slate-300">
            Spyboo da boo: ferramenta de análise de competitividade e
            inteligência de mercado que monitora concorrentes, preços e
            tendências em tempo real.
          </p>

          {/* BOTÃO */}
          <div className="relative inline-flex">
            <div className="absolute inset-x-0 bottom-[-8px] h-3 rounded-full bg-[#1b2560]" />
            <button
              className="relative rounded-full bg-[#e4e7ff] px-10 py-3 text-sm md:text-base font-semibold text-[#1b2560]
                         shadow-md transition-transform duration-150 hover:-translate-y-[1px]"
            >
              Espionar
            </button>
          </div>
        </div>

        {/* COLUNA VAZIA PARA ANIMAÇÃO À DIREITA */}
        <div className="hidden flex-1 md:block" />
      </div>
    </section>
  );
}
