"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function CtaSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const timer = setTimeout(() => {
      const ctx = gsap.context(() => {
        gsap.from(sectionRef.current!.querySelectorAll(".staggered-reveal"), {
          opacity: 0,
          y: 80,
          duration: 1,
          stagger: 0.2,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            toggleActions: "play reverse play reverse",
          },
        });
      }, sectionRef);

      (sectionRef.current as any).__gsapCtx = ctx;
    }, 100);

    return () => {
      clearTimeout(timer);
      if ((sectionRef.current as any)?.__gsapCtx) {
        (sectionRef.current as any).__gsapCtx.revert();
      }
    };
  }, []);

  return (
    <section ref={sectionRef} className="pt-24 pb-16" id="cta" style={{ background: "linear-gradient(135deg, var(--color-navy-700), var(--color-navy-900))" }}>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="staggered-reveal text-3xl sm:text-4xl font-bold text-white">
          Intéressé par mon profil ?
        </h2>
        <p className="staggered-reveal mt-4 text-lg text-navy-200 max-w-xl mx-auto">
          Téléchargez mon CV ou contactez-moi directement pour discuter de vos projets.
        </p>
        <div className="staggered-reveal mt-10 flex flex-wrap justify-center gap-4">
          <a
            href="/api/cv/download"
            download
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-navy-800 transition-all hover:bg-cream hover:shadow-lg"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Télécharger le CV
          </a>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-6 py-3 text-sm font-medium text-white transition-all hover:border-white hover:bg-white/10"
          >
            Me contacter
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
