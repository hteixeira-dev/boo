// components/sections/SectionThree.tsx
"use client";
import { useEffect, useRef } from "react";
import { setupSectionThreeScrollFade } from "../animationTitles";

export default function SectionThree() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const { cleanup } = setupSectionThreeScrollFade(el, {
      start: "top center",
      end: "bottom center",
      scrub: 0.2,
      markers: false,
      pin: false,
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
        {/* COLUNA DE TEXTO À ESQUERDA */}
        <div className="flex-1 max-w-2xl">
          <h2 className="mb-2 text-6xl md:text-7xl font-semibold tracking-tight">
            boobot
          </h2>

          <p className="mb-4 text-xs md:text-sm text-slate-300">
            (Crawlers Personalizados)
          </p>

          <p className="mb-4 text-base md:text-lg leading-relaxed text-slate-100">
            A boobot é o sistema de crawlers personalizados e escaláveis da boo.
            Ele automatiza a extração de dados públicos com segurança,
            velocidade e precisão, permitindo a criação de pipelines de coleta
            sob demanda com APIs integráveis e monitoramento contínuo. Menos
            esforço manual, mais inteligência automatizada.
          </p>

          <p className="mb-8 text-sm md:text-base leading-relaxed text-slate-300">
            boobot da boo: crawlers personalizados para coleta de dados
            automatizada e segura. Extraia informações da web com escala e
            precisão.
          </p>

          {/* BOTÃO */}
          <div className="relative inline-flex">
            <div className="absolute inset-x-0 bottom-[-8px] h-3 rounded-full bg-[#1b2560]" />

            <button
              className="relative rounded-full bg-[#e4e7ff] px-10 py-3 text-sm md:text-base font-semibold text-[#1b2560]
                         shadow-md transition-transform duration-150 hover:-translate-y-[1px]"
            >
              criar boot
            </button>
          </div>
        </div>

        {/* COLUNA VAZIA (futura animação à direita) */}
        <div className="hidden flex-1 md:block" />
      </div>
    </section>
  );
}
