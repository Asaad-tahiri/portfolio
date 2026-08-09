import { db } from "@/database/client";
import {
  experiences,
  experienceTranslations,
  portfolios,
} from "@/database/schema";
import { eq, and, desc } from "drizzle-orm";

export async function getPublishedExperiences(locale = "fr") {
  const result = await db
    .select({
      id: experiences.id,
      company: experiences.company,
      companyUrl: experiences.companyUrl,
      startDate: experiences.startDate,
      endDate: experiences.endDate,
      role: experienceTranslations.role,
      description: experienceTranslations.description,
      achievements: experienceTranslations.achievements,
    })
    .from(experiences)
    .innerJoin(portfolios, eq(experiences.portfolioId, portfolios.id))
    .innerJoin(
      experienceTranslations,
      eq(experienceTranslations.experienceId, experiences.id),
    )
    .where(
      and(
        eq(portfolios.isPublished, true),
        eq(experiences.isPublished, true),
        eq(experienceTranslations.locale, locale),
      ),
    )
    .orderBy(desc(experiences.startDate));

  return result;
}
