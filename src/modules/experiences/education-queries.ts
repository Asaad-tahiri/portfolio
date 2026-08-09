import { db } from "@/database/client";
import { educations, certifications, portfolios } from "@/database/schema";
import { eq, and, asc, desc } from "drizzle-orm";

export async function getPublishedEducation() {
  return db
    .select({
      id: educations.id,
      institution: educations.institution,
      degree: educations.degree,
      field: educations.field,
      startDate: educations.startDate,
      endDate: educations.endDate,
    })
    .from(educations)
    .innerJoin(portfolios, eq(educations.portfolioId, portfolios.id))
    .where(
      and(eq(portfolios.isPublished, true), eq(educations.isPublished, true)),
    )
    .orderBy(desc(educations.startDate));
}

export async function getPublishedCertifications() {
  return db
    .select({
      id: certifications.id,
      name: certifications.name,
      issuer: certifications.issuer,
      issueDate: certifications.issueDate,
      credentialUrl: certifications.credentialUrl,
    })
    .from(certifications)
    .innerJoin(portfolios, eq(certifications.portfolioId, portfolios.id))
    .where(
      and(
        eq(portfolios.isPublished, true),
        eq(certifications.isPublished, true),
      ),
    )
    .orderBy(asc(certifications.sortOrder));
}
