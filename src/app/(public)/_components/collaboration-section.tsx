"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function CollaborationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !quoteRef.current) return;

    const ctx = gsap.context(() => {
      // Quote reveal + gradient text animation
      const timeline = gsap.timeline({ defaults: { ease: "none" } });
      timeline
        .from(quoteRef.current!, { opacity: 0, duration: 2 })
        .to(quoteRef.current!.querySelector(".text-strong"), {
          backgroundPositionX: "100%",
          duration: 1,
        });

      // Sliding text animation
      const smallScreen = typeof window !== "undefined" && window.innerWidth < 767;
      const slidingTl = gsap.timeline({ defaults: { ease: "none" } });
      slidingTl
        .to(sectionRef.current!.querySelector(".ui-left"), {
          xPercent: smallScreen ? -500 : -150,
        })
        .from(
          sectionRef.current!.querySelector(".ui-right"),
          { xPercent: smallScreen ? -500 : -150 },
          "<"
        );

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "center bottom",
        end: "center center",
        scrub: 1,
        animation: timeline,
      });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
        animation: slidingTl,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Collaboration"
      className="w-full relative select-none my-20 md:my-32 overflow-hidden"
    >
      <div className="section-container py-24 md:py-36 flex flex-col">
        {/* Top scrolling text */}
        <p className="opacity-30 text-5xl sm:text-6xl md:text-7xl font-semibold whitespace-nowrap ui-left transform-gpu text-navy-300">
          {" Développement Web   Intelligence Artificielle   Cybersécurité   Architecture Logicielle ".repeat(5)}
        </p>

        {/* Center heading */}
        <h2
          ref={quoteRef}
          className="mt-6 md:mt-8 font-medium text-3xl md:text-4xl lg:text-5xl text-center text-navy-800"
        >
          Intéressé par une{" "}
          <span
            className="text-strong font-semibold"
            style={{
              background:
                "linear-gradient(90deg, #1a2f44 0%, #1a2f44 50%, #486581 51%, #334e68 102%)",
              backgroundSize: "200% 100%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Collaboration
          </span>
          ?
        </h2>

        {/* Bottom scrolling text */}
        <p className="mt-6 md:mt-8 opacity-30 text-5xl sm:text-6xl md:text-7xl font-semibold whitespace-nowrap ui-right transform-gpu text-navy-300">
          {" Systèmes d'Information   Machine Learning   DevOps   Bases de Données   Réseaux ".repeat(5)}
        </p>
      </div>
    </section>
  );
}
