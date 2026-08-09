import { db } from "@/database/client";
import {
  projects,
  projectTranslations,
  githubRepositories,
  portfolios,
} from "@/database/schema";
import { eq, and, asc } from "drizzle-orm";

export async function getPublishedProjects(locale = "fr") {
  const result = await db
    .select({
      id: projects.id,
      slug: projects.slug,
      thumbnailUrl: projects.thumbnailUrl,
      demoUrl: projects.demoUrl,
      technologies: projects.technologies,
      isFeatured: projects.isFeatured,
      sortOrder: projects.sortOrder,
      title: projectTranslations.title,
      description: projectTranslations.description,
      highlights: projectTranslations.highlights,
      githubUrl: githubRepositories.htmlUrl,
    })
    .from(projects)
    .innerJoin(portfolios, eq(projects.portfolioId, portfolios.id))
    .innerJoin(
      projectTranslations,
      eq(projectTranslations.projectId, projects.id),
    )
    .leftJoin(
      githubRepositories,
      eq(githubRepositories.projectId, projects.id),
    )
    .where(
      and(
        eq(portfolios.isPublished, true),
        eq(projects.isPublished, true),
        eq(projectTranslations.locale, locale),
      ),
    )
    .orderBy(asc(projects.sortOrder));

  return result;
}

export async function getFeaturedProjects(locale = "fr") {
  const result = await db
    .select({
      id: projects.id,
      slug: projects.slug,
      thumbnailUrl: projects.thumbnailUrl,
      demoUrl: projects.demoUrl,
      technologies: projects.technologies,
      title: projectTranslations.title,
      description: projectTranslations.description,
    })
    .from(projects)
    .innerJoin(portfolios, eq(projects.portfolioId, portfolios.id))
    .innerJoin(
      projectTranslations,
      eq(projectTranslations.projectId, projects.id),
    )
    .where(
      and(
        eq(portfolios.isPublished, true),
        eq(projects.isPublished, true),
        eq(projects.isFeatured, true),
        eq(projectTranslations.locale, locale),
      ),
    )
    .orderBy(asc(projects.sortOrder));

  return result;
}

export async function getProjectGitHub(projectId: string) {
  const result = await db
    .select()
    .from(githubRepositories)
    .where(eq(githubRepositories.projectId, projectId))
    .limit(1);

  return result[0] ?? null;
}
