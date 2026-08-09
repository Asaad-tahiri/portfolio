"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function AboutSection1() {
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !quoteRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap
        .timeline({ defaults: { ease: "none", duration: 0.1 } })
        .fromTo(
          quoteRef.current!.querySelector(".about-1"),
          { opacity: 0.2 },
          { opacity: 1 }
        )
        .to(quoteRef.current!.querySelector(".about-1"), {
          opacity: 0.2,
          delay: 0.5,
        })
        .fromTo(
          quoteRef.current!.querySelector(".about-2"),
          { opacity: 0.2 },
          { opacity: 1 },
          "<"
        )
        .to(quoteRef.current!.querySelector(".about-2"), {
          opacity: 0.2,
          delay: 1,
        });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "center 80%",
        end: "center top",
        scrub: 0,
        animation: tl,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="À propos"
      className="w-full relative select-none"
    >
      <div className="section-container py-16 md:py-24">
        <h2
          ref={quoteRef}
          className="font-medium text-2xl md:text-4xl lg:text-[2.75rem] text-center leading-tight text-navy-800"
        >
          <span className="about-1 leading-tight">
            Passionné par l&apos;ingénierie des systèmes d&apos;information, je
            conçois des solutions scalables et performantes.{" "}
          </span>
          <span className="about-2 leading-tight">
            Je m&apos;investis dans chaque projet pour créer des expériences
            utilisateur modernes et élégantes.{" "}
          </span>
        </h2>
      </div>
    </section>
  );
}

export function AboutSection2() {
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !quoteRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap
        .timeline({ defaults: { ease: "none", duration: 0.1 } })
        .from(quoteRef.current!, { opacity: 0, duration: 2 })
        .to(quoteRef.current!.querySelector(".about-strong"), {
          backgroundPositionX: "100%",
          duration: 1,
        });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "center bottom",
        end: "center center",
        scrub: 0,
        animation: tl,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Philosophie"
      className="w-full relative select-none"
    >
      <div className="section-container py-16 md:py-24">
        <h2
          ref={quoteRef}
          className="font-medium text-2xl md:text-4xl lg:text-[2.75rem] text-center leading-tight text-navy-800"
        >
          J&apos;ai une{" "}
          <span
            className="about-strong font-bold"
            style={{
              background:
                "linear-gradient(90deg, #1a2f44 0%, #1a2f44 50%, #486581 51%, #334e68 102%)",
              backgroundSize: "200% 100%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            forte
          </span>{" "}
          obsession pour l&apos;attention aux détails.
        </h2>
      </div>
    </section>
  );
}
