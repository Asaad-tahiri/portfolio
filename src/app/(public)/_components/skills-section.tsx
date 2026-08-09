"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SkillCategory {
  id: string;
  name: string;
  skills: { id: string; name: string }[];
}

interface SkillsSectionProps {
  skillCategories: SkillCategory[];
}

export function SkillsSection({ skillCategories }: SkillsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Animate section header
      gsap.from(sectionRef.current!.querySelectorAll(".section-header > *"), {
        opacity: 0,
        y: 80,
        duration: 1,
        stagger: 0.1,
        clearProps: "all",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          toggleActions: "play reverse play reverse",
        },
      });

      // Animate each category group
      const groups = sectionRef.current!.querySelectorAll(".skill-group");
      groups.forEach((group) => {
        gsap.from(group.querySelector("h3"), {
          opacity: 0,
          y: 80,
          duration: 1,
          clearProps: "all",
          scrollTrigger: {
            trigger: group,
            start: "top 90%",
            toggleActions: "play reverse play reverse",
          },
        });

        gsap.from(group.querySelectorAll(".skill-chip"), {
          opacity: 0,
          scale: 0.8,
          y: 80,
          duration: 1,
          stagger: 0.05,
          ease: "back.out(1.7)",
          clearProps: "all",
          scrollTrigger: {
            trigger: group,
            start: "top 90%",
            toggleActions: "play reverse play reverse",
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-cream" id="skills">
      <div className="section-container">
        <div className="section-header">
          <p className="uppercase tracking-widest text-sm text-navy-400">
            Compétences
          </p>
          <h2 className="mt-2 text-4xl sm:text-5xl font-bold text-gradient w-fit">
            Mes Compétences
          </h2>
          <p className="text-lg text-text-secondary mt-2 max-w-lg">
            Technologies et domaines que je maîtrise à travers mes projets et ma
            formation.
          </p>
        </div>

        {skillCategories.map((category) => (
          <div key={category.id} className="mt-8 skill-group">
            <h3 className="uppercase tracking-widest text-navy-400 font-medium text-xs mb-4">
              {category.name}
            </h3>
            <div className="flex items-center flex-wrap gap-3">
              {category.skills.map((skill) => (
                <span
                  key={skill.id}
                  className="skill-chip inline-flex items-center rounded-lg border border-sand-200 bg-white px-4 py-2 text-sm font-medium text-navy-700 shadow-sm transition-all hover:shadow-md hover:border-navy-200 hover:-translate-y-0.5"
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
