// components/sections/Hero.tsx
"use client";
import { useEffect, useRef } from "react";
import { setupFadeInSection, buildFadeOutTimeline } from "../animationTitles"; // ajuste o caminho se precisar
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    // fade in ao carregar (tween independente)
    const cleanupIn = setupFadeInSection(el, {
      duration: 0.6,
      ease: "power2.out",
    });

    // build fade out controlado por scroll
    const { cleanup: cleanupOut } = buildFadeOutTimeline(el, {
      start: "center center",
      end: "bottom center",
      scrub: 0.4,        // número para suavizar o scrub
      markers: false,     // DEBUG: mostra onde começa/termina. trocar para false depois
      duration: 0.6,
      ease: "none",      // normalmente 'none' ok pois scrub mapeia progress, mas pode usar 'power2.out'
    });

    // refresh pra garantir cálculos corretos após o fadeIn/layout
    ScrollTrigger.refresh();

    return () => {
      if (typeof cleanupOut === "function") cleanupOut();
      if (typeof cleanupIn === "function") cleanupIn();
      // opcional: limpar todos os triggers (cautela em apps maiores)
      // ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{ opacity: 0 }} // deixa em 0 até o fadeIn rodar
      className="cam-section relative min-h-screen text-white overflow-hidden z-10"
    >
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-6 md:px-10 lg:px-16">
        {/* COLUNA DE TEXTO */}
        <div className="flex-1 max-w-2xl">
          <h1 className="mb-6 text-6xl md:text-7xl font-semibold tracking-tight">booska</h1>

          <p className="mb-4 text-base md:text-lg leading-relaxed text-slate-100">
            A booska é uma ferramenta de análise competitiva que compara
            produtos, preços, campanhas e posicionamento de mercado. Com
            relatórios e visualizações detalhadas, ele ajuda empresas a
            identificar lacunas, reagir rápido e se diferenciar da concorrência.
          </p>

          <p className="mb-8 text-sm md:text-base leading-relaxed text-slate-300">
            booska da boo: ferramenta de análise de concorrência e benchmarking
            automatizado. Compare preços, campanhas e estratégias em tempo real.
          </p>

          {/* BOTÃO COM “BASE” EMBAIXO */}
          <div className="relative inline-flex">
            <div className="absolute inset-x-0 bottom-[-8px] h-3 rounded-full bg-[#1b2560]" />
            <button
              className="relative rounded-full bg-[#e4e7ff] px-10 py-3 text-sm md:text-base font-semibold text-[#1b2560] 
                         shadow-md transition-transform duration-150 hover:-translate-y-[1px]"
            >
              comparar
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
