"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Typed from "typed.js";
import gsap from "gsap";
import { ParticlesBackground } from "@/components/ui/particles-background";

const TYPED_STRINGS = [
  "Systèmes d'Information & Production",
  "Développement Web Full-Stack",
  "Machine Learning & Cybersécurité",
];

interface HeroSectionProps {
  profile: {
    fullName: string;
    title: string;
    bio: string | null;
  } | null;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const typedRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from(sectionRef.current!, { opacity: 0, duration: 1.5 })
        .from(
          sectionRef.current!.querySelectorAll(".staggered-reveal"),
          { opacity: 0, y: 80, duration: 1, stagger: 0.2 },
          "<0.3"
        );
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!typedRef.current) return;

    const typed = new Typed(typedRef.current, {
      strings: TYPED_STRINGS,
      typeSpeed: 50,
      startDelay: 1500,
      backSpeed: 25,
      backDelay: 500,
      loop: true,
    });

    return () => typed.destroy();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center mb-24 overflow-hidden"
    >
      {/* Particles.js animated background */}
      <ParticlesBackground />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-3xl">
          <p className="staggered-reveal font-mono text-sm font-medium text-navy-500 mb-4">
            Bonjour, je suis
          </p>

          <h1 className="staggered-reveal text-5xl sm:text-6xl lg:text-7xl font-bold text-navy-900 leading-tight">
            {profile?.fullName || "Asaad Tahiri"}
          </h1>

          <div className="staggered-reveal mt-4 h-12 flex items-center">
            <span
              ref={typedRef}
              className="text-xl sm:text-2xl font-mono text-text-muted"
            />
          </div>

          <p className="staggered-reveal mt-6 text-lg text-text-secondary max-w-2xl leading-relaxed">
            {profile?.bio ||
              "Élève ingénieur passionné par les systèmes d'information, la cybersécurité et le développement logiciel."}
          </p>

          {/* Social + CTA */}
          <div className="staggered-reveal mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-navy-600 px-6 py-3 text-sm font-medium text-white transition-all hover:bg-navy-700 hover:shadow-lg"
            >
              Me contacter
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>

            <a
              href="/api/cv/download"
              download
              className="inline-flex items-center gap-2 rounded-full border border-sand-300 bg-white px-6 py-3 text-sm font-medium text-navy-700 transition-all hover:border-navy-300 hover:shadow-md"
            >
              Télécharger le CV
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
            </a>
          </div>

          {/* Social icons */}
          <div className="staggered-reveal mt-8 flex items-center gap-4">
            <a
              href="https://github.com/Asaad-tahiri"
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy-400 transition-colors hover:text-navy-700"
              aria-label="GitHub"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/in/asaad-tahiri-72222428a/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy-400 transition-colors hover:text-navy-700"
              aria-label="LinkedIn"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href="mailto:asaad.tahiri@enim.ac.ma"
              className="text-navy-400 transition-colors hover:text-navy-700"
              aria-label="Email"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
