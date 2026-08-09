"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Project {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  technologies: unknown;
  demoUrl: string | null;
  githubUrl?: string | null;
  isFeatured?: boolean;
}

interface ProjectsSectionProps {
  projects: Project[];
}

const PROJECT_GRADIENTS = [
  ["#334e68", "#486581"],
  ["#1a2f44", "#334e68"],
  ["#243b53", "#486581"],
  ["#102a43", "#243b53"],
  ["#486581", "#627d98"],
];

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    if (projects.length === 0) return;

    const timer = setTimeout(() => {
      const ctx = gsap.context(() => {
        // Header animation
        gsap.from(sectionRef.current!.querySelectorAll(".section-header > *"), {
          opacity: 0,
          y: 80,
          duration: 1,
          stagger: 0.1,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            toggleActions: "play reverse play reverse",
          },
        });

        // Cards staggered reveal with rotation and scale
        gsap.from(sectionRef.current!.querySelectorAll(".project-card"), {
          opacity: 0,
          y: 80,
          scale: 0.9,
          rotateX: 10,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current!.querySelector(".projects-grid"),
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
  }, [projects.length]);

  // Vanilla tilt for project cards
  useEffect(() => {
    if (typeof window === "undefined") return;

    import("vanilla-tilt").then((VanillaTilt) => {
      const cards = sectionRef.current?.querySelectorAll(".project-card");
      cards?.forEach((card) => {
        VanillaTilt.default.init(card as HTMLElement, {
          max: 4,
          speed: 400,
          glare: true,
          "max-glare": 0.08,
        });
      });
    });
  }, []);

  if (projects.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-20 bg-cream"
      id="projects"
    >
      <div className="section-container section-header">
        <p className="uppercase tracking-widest text-sm text-navy-400">
          Réalisations
        </p>
        <h2 className="mt-2 text-4xl sm:text-5xl font-bold text-gradient w-fit">
          Mes Projets
        </h2>
        <p className="mt-2 text-lg text-text-secondary max-w-lg">
          Projets réalisés durant ma formation et mes stages.
        </p>
      </div>

      {/* Project grid */}
      <div className="section-container mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 projects-grid">
        {projects.map((project, i) => {
          const gradient = PROJECT_GRADIENTS[i % PROJECT_GRADIENTS.length];
          const techs = (project.technologies as string[]) || [];

          return (
            <div
              key={project.id}
              className="project-card rounded-2xl p-6 text-white relative overflow-hidden card-hover"
              style={{
                background: `linear-gradient(135deg, ${gradient[0]}, ${gradient[1]})`,
                minHeight: "240px",
                transformStyle: "preserve-3d",
              }}
            >
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold leading-tight">
                    {project.title}
                  </h3>
                  {project.isFeatured && (
                    <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                      Featured
                    </span>
                  )}
                </div>

                {project.description && (
                  <p className="mt-2 text-sm text-white/80 leading-relaxed line-clamp-3">
                    {project.description}
                  </p>
                )}

                {/* Technologies */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {techs.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Links */}
                <div className="mt-auto pt-4 flex items-center gap-3">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white transition-colors"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                      </svg>
                      Code
                    </a>
                  )}
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white transition-colors"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                        />
                      </svg>
                      Demo
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
