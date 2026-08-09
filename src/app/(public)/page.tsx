import { getPublishedProfile } from "@/modules/profile";
import { getPublishedSkills } from "@/modules/skills";
import {
  getPublishedExperiences,
  getPublishedEducation,
  getPublishedCertifications,
} from "@/modules/experiences";
import { getPublishedProjects } from "@/modules/projects";
import { HeroSection } from "./_components/hero-section";
import { AboutSection1, AboutSection2 } from "./_components/about-section";
import { SkillsSection } from "./_components/skills-section";
import { ProjectsSection } from "./_components/projects-section";
import { TimelineSection } from "./_components/timeline-section";
import { CollaborationSection } from "./_components/collaboration-section";
import { CtaSection } from "./_components/cta-section";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, skillCategories, experiences, education, certifications, allProjects] =
    await Promise.all([
      getPublishedProfile("fr"),
      getPublishedSkills(),
      getPublishedExperiences("fr"),
      getPublishedEducation(),
      getPublishedCertifications(),
      getPublishedProjects("fr"),
    ]);

  return (
    <>
      <HeroSection profile={profile} />
      <AboutSection1 />
      <SkillsSection skillCategories={skillCategories} />
      <AboutSection2 />
      <ProjectsSection projects={allProjects} />
      <TimelineSection
        experiences={experiences}
        education={education}
        certifications={certifications}
      />
      <CollaborationSection />
      <CtaSection />
    </>
  );
}
