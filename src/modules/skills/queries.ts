import { db } from "@/database/client";
import { skillCategories, skills, portfolios } from "@/database/schema";
import { eq, asc } from "drizzle-orm";

export async function getPublishedSkills() {
  const categories = await db
    .select({
      id: skillCategories.id,
      name: skillCategories.name,
      sortOrder: skillCategories.sortOrder,
    })
    .from(skillCategories)
    .innerJoin(portfolios, eq(skillCategories.portfolioId, portfolios.id))
    .where(eq(portfolios.isPublished, true))
    .orderBy(asc(skillCategories.sortOrder));

  const allSkills = await db
    .select({
      id: skills.id,
      categoryId: skills.categoryId,
      name: skills.name,
      sortOrder: skills.sortOrder,
    })
    .from(skills)
    .where(eq(skills.isPublished, true))
    .orderBy(asc(skills.sortOrder));

  return categories.map((category) => ({
    ...category,
    skills: allSkills.filter((s) => s.categoryId === category.id),
  }));
}
