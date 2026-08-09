'use server';

import { db } from '@/database/client';
import {
  educations,
  certifications,
  portfolios,
} from '@/database/schema';
import { eq, asc, desc } from 'drizzle-orm';
import { educationSchema, certificationSchema } from '@/lib/validations/education';
import { z } from 'zod/v4';

export async function getAdminEducation() {
  const result = await db
    .select({
      id: educations.id,
      institution: educations.institution,
      degree: educations.degree,
      field: educations.field,
      startDate: educations.startDate,
      endDate: educations.endDate,
      isPublished: educations.isPublished,
      sortOrder: educations.sortOrder,
    })
    .from(educations)
    .orderBy(desc(educations.startDate));

  return result;
}

export async function getAdminCertifications() {
  const result = await db
    .select({
      id: certifications.id,
      name: certifications.name,
      issuer: certifications.issuer,
      issueDate: certifications.issueDate,
      expiryDate: certifications.expiryDate,
      credentialUrl: certifications.credentialUrl,
      isPublished: certifications.isPublished,
      sortOrder: certifications.sortOrder,
    })
    .from(certifications)
    .orderBy(asc(certifications.sortOrder));

  return result;
}

export async function saveFormations(
  formData: FormData
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const raw = formData.get('formations');
    if (!raw || typeof raw !== 'string') {
      return { success: false, error: 'Données invalides' };
    }

    const parsed = JSON.parse(raw);
    const formationsSchema = z.object({
      educations: z.array(educationSchema),
      certifications: z.array(certificationSchema),
    });
    const validated = formationsSchema.parse(parsed);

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
      // Delete existing educations and certifications for this portfolio
      await tx.delete(educations).where(eq(educations.portfolioId, portfolioId));
      await tx.delete(certifications).where(eq(certifications.portfolioId, portfolioId));

      // Re-insert educations
      for (let i = 0; i < validated.educations.length; i++) {
        const edu = validated.educations[i];
        await tx.insert(educations).values({
          portfolioId,
          institution: edu.institution,
          degree: edu.degree,
          field: edu.field || null,
          startDate: edu.startDate,
          endDate: edu.endDate || null,
          isPublished: edu.isPublished,
          sortOrder: edu.sortOrder ?? i,
        });
      }

      // Re-insert certifications
      for (let i = 0; i < validated.certifications.length; i++) {
        const cert = validated.certifications[i];
        await tx.insert(certifications).values({
          portfolioId,
          name: cert.name,
          issuer: cert.issuer,
          issueDate: cert.issueDate || null,
          expiryDate: cert.expiryDate || null,
          credentialUrl: cert.credentialUrl || null,
          isPublished: cert.isPublished,
          sortOrder: cert.sortOrder ?? i,
        });
      }
    });

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: `Validation: ${error.issues[0]?.message}` };
    }
    console.error('saveFormations error:', error);
    return { success: false, error: 'Erreur lors de la sauvegarde des formations' };
  }
}
