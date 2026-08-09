'use server';

import { db } from '@/database/client';
import {
  projects,
  projectTranslations,
  portfolios,
} from '@/database/schema';
import { eq, asc } from 'drizzle-orm';
import { projectSchema } from '@/lib/validations/projects';
import { z } from 'zod/v4';

export async function getAdminProjects() {
  const result = await db
    .select({
      id: projects.id,
      slug: projects.slug,
      thumbnailUrl: projects.thumbnailUrl,
      demoUrl: projects.demoUrl,
      technologies: projects.technologies,
      isPublished: projects.isPublished,
      isFeatured: projects.isFeatured,
      sortOrder: projects.sortOrder,
      title: projectTranslations.title,
      description: projectTranslations.description,
      highlights: projectTranslations.highlights,
    })
    .from(projects)
    .leftJoin(
      projectTranslations,
      eq(projectTranslations.projectId, projects.id),
    )
    .where(eq(projectTranslations.locale, 'fr'))
    .orderBy(asc(projects.sortOrder));

  return result;
}

export async function saveProjects(
  formData: FormData
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const raw = formData.get('projects');
    if (!raw || typeof raw !== 'string') {
      return { success: false, error: 'Données invalides' };
    }

    const parsed = JSON.parse(raw);
    const arraySchema = z.array(projectSchema);
    const validated = arraySchema.parse(parsed);

    // Get portfolio
    const portfolio = await db
      .select({ id: portfolios.id })
      .from(portfolios)
      .limit(1);
    const portfolioId = portfolio[0]?.id;

    if (!portfolioId) {
      return { success: false, error: 'Aucun portfolio trouvé' };
    }

    // Strategy: replace-all (delete + re-insert)
    await db.transaction(async (tx) => {
      // Delete existing projects for this portfolio
      await tx.delete(projects).where(eq(projects.portfolioId, portfolioId));

      // Re-insert all projects
      for (let i = 0; i < validated.length; i++) {
        const project = validated[i];

        const [inserted] = await tx
          .insert(projects)
          .values({
            portfolioId,
            slug: project.slug,
            thumbnailUrl: project.thumbnailUrl || null,
            demoUrl: project.demoUrl || null,
            technologies: project.technologies,
            isPublished: project.isPublished,
            isFeatured: project.isFeatured,
            sortOrder: project.sortOrder ?? i,
          })
          .returning({ id: projects.id });

        // Insert translation (FR)
        await tx.insert(projectTranslations).values({
          projectId: inserted.id,
          locale: 'fr',
          title: project.title,
          description: project.description || null,
          highlights: project.highlights || null,
        });
      }
    });

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: `Validation: ${error.issues[0]?.message}` };
    }
    console.error('saveProjects error:', error);
    return { success: false, error: 'Erreur lors de la sauvegarde des projets' };
  }
}
