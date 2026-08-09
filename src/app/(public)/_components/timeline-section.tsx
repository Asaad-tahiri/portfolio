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

interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string | null;
  startDate: string;
  endDate: string | null;
}

interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string | null;
  credentialUrl: string | null;
}

interface TimelineSectionProps {
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    month: "short",
    year: "numeric",
  });
}

export function TimelineSection({
  experiences,
  education,
  certifications,
}: TimelineSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Animate the main heading
      gsap.from(sectionRef.current!.querySelectorAll(".section-heading"), {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.1,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          toggleActions: "play reverse play reverse",
        },
      });

      // Animate each sub-section independently
      const subSections = sectionRef.current!.querySelectorAll(".timeline-group");
      subSections.forEach((group) => {
        gsap.from(group.querySelectorAll(".timeline-item"), {
          opacity: 0,
          y: 40,
          duration: 0.8,
          stagger: 0.12,
          scrollTrigger: {
            trigger: group,
            start: "top 85%",
            toggleActions: "play reverse play reverse",
          },
        });
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-cream-dark" id="parcours">
      <div className="section-container">
        <p className="section-heading uppercase tracking-widest text-sm text-navy-400">
          Parcours
        </p>
        <h2 className="section-heading mt-2 text-4xl sm:text-5xl font-bold text-gradient w-fit">
          Expériences & Formation
        </h2>

        {/* Experience */}
        {experiences.length > 0 && (
          <div className="mt-10 timeline-group">
            <h3 className="timeline-item uppercase tracking-widest text-navy-400 font-medium text-xs mb-4">
              Expérience professionnelle
            </h3>
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="timeline-item relative rounded-xl border border-sand-200 bg-white p-6 card-hover"
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-3">
                    <div>
                      <h4 className="text-lg font-bold text-navy-800">
                        {exp.role}
                      </h4>
                      <p className="text-navy-500 font-medium text-sm">
                        {exp.company}
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-sand-100 px-3 py-1 text-xs font-medium text-navy-600 border border-sand-200 shrink-0">
                      {formatDate(exp.startDate)} —{" "}
                      {exp.endDate ? formatDate(exp.endDate) : "Présent"}
                    </span>
                  </div>
                  {exp.description && (
                    <p className="text-text-secondary text-sm leading-relaxed">
                      {exp.description}
                    </p>
                  )}
                  {exp.achievements && (
                    <ul className="mt-3 space-y-1.5">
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
        )}

        {/* Education */}
        <div className="mt-10 timeline-group">
          <h3 className="timeline-item uppercase tracking-widest text-navy-400 font-medium text-xs mb-4">
            Formation
          </h3>
          <div className="space-y-4">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="timeline-item relative rounded-xl border border-sand-200 bg-white p-6 card-hover"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-navy-800">
                      {edu.degree}
                    </h4>
                    <p className="text-navy-500 font-medium text-sm">
                      {edu.institution}
                    </p>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-sand-100 px-3 py-1 text-xs font-medium text-navy-600 border border-sand-200 shrink-0">
                    {formatDate(edu.startDate)} —{" "}
                    {edu.endDate ? formatDate(edu.endDate) : "Présent"}
                  </span>
                </div>
                {edu.field && (
                  <p className="text-text-secondary text-sm">
                    {edu.field}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Certifications */}
        {certifications.length > 0 && (
          <div className="mt-10 timeline-group">
            <h3 className="timeline-item uppercase tracking-widest text-navy-400 font-medium text-xs mb-4">
              Certifications
            </h3>
            <div className="flex flex-wrap gap-3">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="timeline-item inline-flex items-center gap-2 rounded-lg border border-sand-200 bg-white px-4 py-3 card-hover"
                >
                  <svg
                    className="h-5 w-5 text-navy-500 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-navy-800">
                      {cert.name}
                    </p>
                    <p className="text-xs text-text-muted">
                      {cert.issuer}{cert.issueDate ? ` — ${formatDate(cert.issueDate)}` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
