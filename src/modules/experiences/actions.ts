'use server';

import { db } from "@/database/client";
import {
  experiences,
  experienceTranslations,
  portfolios,
} from "@/database/schema";
import { eq, and } from "drizzle-orm";
import { experienceSchema } from "@/lib/validations/experiences";
import { revalidatePath } from "next/cache";

export async function getAdminExperiences() {
  const result = await db
    .select({
      id: experiences.id,
      company: experiences.company,
      companyUrl: experiences.companyUrl,
      companyLogo: experiences.companyLogo,
      startDate: experiences.startDate,
      endDate: experiences.endDate,
      isPublished: experiences.isPublished,
      sortOrder: experiences.sortOrder,
      role: experienceTranslations.role,
      description: experienceTranslations.description,
      achievements: experienceTranslations.achievements,
    })
    .from(experiences)
    .leftJoin(
      experienceTranslations,
      and(
        eq(experienceTranslations.experienceId, experiences.id),
        eq(experienceTranslations.locale, "fr"),
      ),
    )
    .orderBy(experiences.sortOrder);

  return result;
}

export async function saveExperiences(
  formData: FormData,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const raw = formData.get("experiences");
    if (!raw || typeof raw !== "string") {
      return { success: false, error: "Données manquantes" };
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { success: false, error: "Format invalide" };
    }

    // Validate each experience
    const validatedExperiences: Array<{
      id?: string;
      company: string;
      companyUrl?: string;
      role: string;
      description?: string;
      achievements?: string;
      startDate: string;
      endDate?: string;
      isPublished: boolean;
      sortOrder: number;
    }> = [];

    for (let i = 0; i < parsed.length; i++) {
      const result = experienceSchema.safeParse(parsed[i]);
      if (!result.success) {
        const firstError = result.error.issues[0];
        return {
          success: false,
          error: `Expérience ${i + 1} : ${firstError?.message ?? "Erreur de validation"}`,
        };
      }
      validatedExperiences.push({
        ...result.data,
        id: parsed[i].id,
      });
    }

    // Get the default portfolio
    const portfolio = await db
      .select({ id: portfolios.id })
      .from(portfolios)
      .limit(1);

    if (!portfolio[0]) {
      return { success: false, error: "Aucun portfolio trouvé" };
    }

    const portfolioId = portfolio[0].id;

    // Get existing experience IDs for this portfolio
    const existingExperiences = await db
      .select({ id: experiences.id })
      .from(experiences)
      .where(eq(experiences.portfolioId, portfolioId));

    const existingIds = existingExperiences.map((e) => e.id);
    const submittedIds = validatedExperiences
      .filter((e) => e.id && existingIds.includes(e.id))
      .map((e) => e.id as string);

    // Delete experiences that are no longer in the list
    const idsToDelete = existingIds.filter((id) => !submittedIds.includes(id));
    for (const idToDelete of idsToDelete) {
      await db.delete(experiences).where(eq(experiences.id, idToDelete));
    }

    // Upsert each experience
    for (const exp of validatedExperiences) {
      const isExisting = exp.id && existingIds.includes(exp.id);

      if (isExisting) {
        // Update existing experience
        await db
          .update(experiences)
          .set({
            company: exp.company,
            companyUrl: exp.companyUrl ?? null,
            startDate: exp.startDate,
            endDate: exp.endDate ?? null,
            isPublished: exp.isPublished,
            sortOrder: exp.sortOrder,
            updatedAt: new Date(),
          })
          .where(eq(experiences.id, exp.id!));

        // Update or insert translation
        const existingTranslation = await db
          .select({ id: experienceTranslations.id })
          .from(experienceTranslations)
          .where(
            and(
              eq(experienceTranslations.experienceId, exp.id!),
              eq(experienceTranslations.locale, "fr"),
            ),
          )
          .limit(1);

        if (existingTranslation[0]) {
          await db
            .update(experienceTranslations)
            .set({
              role: exp.role,
              description: exp.description ?? null,
              achievements: exp.achievements ?? null,
              updatedAt: new Date(),
            })
            .where(eq(experienceTranslations.id, existingTranslation[0].id));
        } else {
          await db.insert(experienceTranslations).values({
            experienceId: exp.id!,
            locale: "fr",
            role: exp.role,
            description: exp.description ?? null,
            achievements: exp.achievements ?? null,
          });
        }
      } else {
        // Create new experience
        const [newExp] = await db
          .insert(experiences)
          .values({
            portfolioId,
            company: exp.company,
            companyUrl: exp.companyUrl ?? null,
            startDate: exp.startDate,
            endDate: exp.endDate ?? null,
            isPublished: exp.isPublished,
            sortOrder: exp.sortOrder,
          })
          .returning({ id: experiences.id });

        // Create translation
        await db.insert(experienceTranslations).values({
          experienceId: newExp.id,
          locale: "fr",
          role: exp.role,
          description: exp.description ?? null,
          achievements: exp.achievements ?? null,
        });
      }
    }

    revalidatePath("/admin/experiences");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("saveExperiences error:", error);
    return {
      success: false,
      error: "Une erreur est survenue lors de la sauvegarde",
    };
  }
}
