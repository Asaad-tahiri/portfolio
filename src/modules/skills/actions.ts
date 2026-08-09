'use server';

import { db } from '@/database/client';
import { skillCategories, skills, portfolios } from '@/database/schema';
import { eq, asc } from 'drizzle-orm';
import { z } from 'zod/v4';

const saveSkillsSchema = z.array(
  z.object({
    id: z.string().uuid().optional(),
    name: z.string().min(1, 'Le nom de la catégorie est requis').max(100),
    sortOrder: z.number().int().min(0),
    skills: z.array(
      z.object({
        id: z.string().uuid().optional(),
        name: z.string().min(1, 'Le nom de la compétence est requis').max(100),
        isPublished: z.boolean().default(true),
        sortOrder: z.number().int().min(0),
      })
    ),
  })
);

export type AdminSkillCategory = {
  id: string;
  name: string;
  sortOrder: number;
  skills: {
    id: string;
    name: string;
    isPublished: boolean;
    sortOrder: number;
  }[];
};

async function getPortfolioId(): Promise<string> {
  const [portfolio] = await db
    .select({ id: portfolios.id })
    .from(portfolios)
    .limit(1);

  if (!portfolio) {
    throw new Error('Aucun portfolio trouvé');
  }

  return portfolio.id;
}

export async function getAdminSkills(): Promise<AdminSkillCategory[]> {
  const portfolioId = await getPortfolioId();

  const categories = await db
    .select({
      id: skillCategories.id,
      name: skillCategories.name,
      sortOrder: skillCategories.sortOrder,
    })
    .from(skillCategories)
    .where(eq(skillCategories.portfolioId, portfolioId))
    .orderBy(asc(skillCategories.sortOrder));

  const allSkills = await db
    .select({
      id: skills.id,
      categoryId: skills.categoryId,
      name: skills.name,
      isPublished: skills.isPublished,
      sortOrder: skills.sortOrder,
    })
    .from(skills)
    .orderBy(asc(skills.sortOrder));

  return categories.map((category) => ({
    ...category,
    skills: allSkills.filter((s) => s.categoryId === category.id),
  }));
}

export async function saveSkills(
  formData: FormData
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const raw = formData.get('data');
    if (!raw || typeof raw !== 'string') {
      return { success: false, error: 'Données manquantes' };
    }

    const parsed = JSON.parse(raw);
    const result = saveSkillsSchema.safeParse(parsed);

    if (!result.success) {
      return {
        success: false,
        error: result.error.issues.map((i) => i.message).join(', '),
      };
    }

    const categoriesData = result.data;
    const portfolioId = await getPortfolioId();

    await db.transaction(async (tx) => {
      // Supprimer toutes les anciennes catégories (cascade supprime les skills)
      await tx
        .delete(skillCategories)
        .where(eq(skillCategories.portfolioId, portfolioId));

      // Réinsérer les catégories et leurs compétences
      for (const category of categoriesData) {
        const [inserted] = await tx
          .insert(skillCategories)
          .values({
            portfolioId,
            name: category.name,
            sortOrder: category.sortOrder,
          })
          .returning({ id: skillCategories.id });

        if (category.skills.length > 0) {
          await tx.insert(skills).values(
            category.skills.map((skill) => ({
              categoryId: inserted.id,
              name: skill.name,
              isPublished: skill.isPublished,
              sortOrder: skill.sortOrder,
            }))
          );
        }
      }
    });

    return { success: true };
  } catch (error) {
    console.error('Erreur lors de la sauvegarde des compétences:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    };
  }
}
