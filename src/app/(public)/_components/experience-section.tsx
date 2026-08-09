"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Experience {
  id: string;
  company: string;
  role: string;
  description: string | null;
  achievements: string | null;
  startDate: string;
  endDate: string | null;
}

interface ExperienceSectionProps {
  experiences: Experience[];
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    month: "short",
    year: "numeric",
  });
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

      tl.from(
        sectionRef.current!.querySelectorAll(".staggered-reveal"),
        { opacity: 0, y: 80, duration: 1, stagger: 0.2 }
      );

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 75%",
        toggleActions: "play reverse play reverse",
        animation: tl,
      });
    });

    return () => ctx.revert();
  }, []);

  if (experiences.length === 0) return null;

  return (
    <section ref={sectionRef} className="py-24 bg-cream-dark" id="experience">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <span className="section-label staggered-reveal">Parcours</span>
        <h2 className="staggered-reveal mt-4 text-4xl sm:text-5xl font-bold text-navy-900">
          Expériences
        </h2>

        <div className="mt-12 space-y-8">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="staggered-reveal relative rounded-xl border border-sand-200 bg-white p-8 card-hover"
            >
              {/* Date badge */}
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-navy-800">{exp.role}</h3>
                  <p className="text-navy-500 font-medium">{exp.company}</p>
                </div>
                <span className="inline-flex items-center rounded-full bg-sand-100 px-3 py-1 text-xs font-medium text-navy-600 border border-sand-200">
                  {formatDate(exp.startDate)} — {exp.endDate ? formatDate(exp.endDate) : "Présent"}
                </span>
              </div>

              {exp.description && (
                <p className="text-text-secondary leading-relaxed">
                  {exp.description}
                </p>
              )}

              {exp.achievements && (
                <ul className="mt-4 space-y-2">
                  {exp.achievements
                    .split("\n")
                    .filter((a) => a.trim())
                    .map((achievement, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-text-secondary"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-navy-400 shrink-0" />
                        {achievement.trim()}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
