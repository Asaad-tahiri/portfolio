'use server';

import { db } from '@/database/client';
import { cvVersions, portfolios } from '@/database/schema';
import { eq, desc } from 'drizzle-orm';
import { createHash } from 'crypto';
import { getPublishedProfile } from '@/modules/profile/queries';
import { getPublishedSkills } from '@/modules/skills/queries';
import { getPublishedExperiences } from '@/modules/experiences/queries';
import {
  getPublishedEducation,
  getPublishedCertifications,
} from '@/modules/experiences/education-queries';
import type { CvData } from './generate-pdf-client';

// --- Types ---

export type CvVersion = {
  id: string;
  fileUrl: string;
  contentHash: string;
  locale: string;
  status: string;
  generatedAt: Date;
};

type GenerateCvResult =
  | { success: true; data: CvData; contentHash: string; isNew: boolean; existingUrl: string | null }
  | { success: false; error: string };

// --- Helpers ---

async function getDefaultPortfolioId(): Promise<string | null> {
  const result = await db
    .select({ id: portfolios.id })
    .from(portfolios)
    .limit(1);
  return result[0]?.id ?? null;
}

async function getLatestCvVersion(locale: string): Promise<CvVersion | null> {
  const result = await db
    .select({
      id: cvVersions.id,
      fileUrl: cvVersions.fileUrl,
      contentHash: cvVersions.contentHash,
      locale: cvVersions.locale,
      status: cvVersions.status,
      generatedAt: cvVersions.generatedAt,
    })
    .from(cvVersions)
    .where(eq(cvVersions.locale, locale))
    .orderBy(desc(cvVersions.generatedAt))
    .limit(1);

  return result[0] ?? null;
}

async function cleanupOldVersions(locale: string, keep = 3): Promise<void> {
  const versions = await db
    .select({ id: cvVersions.id })
    .from(cvVersions)
    .where(eq(cvVersions.locale, locale))
    .orderBy(desc(cvVersions.generatedAt));

  if (versions.length <= keep) return;

  const toDelete = versions.slice(keep);
  for (const version of toDelete) {
    await db.delete(cvVersions).where(eq(cvVersions.id, version.id));
  }
}

// --- Server Actions ---

/**
 * Charge les données du CV depuis la DB et retourne un hash de contenu.
 * La génération PDF réelle se fait côté client (navigateur admin).
 * Compatible avec le filesystem read-only de Vercel.
 */
export async function generateCv(
  _formData: FormData,
): Promise<GenerateCvResult> {
  try {
    const locale = 'fr';

    const portfolioId = await getDefaultPortfolioId();
    if (!portfolioId) {
      return { success: false, error: 'Aucun portfolio trouvé.' };
    }

    // Charger toutes les données
    const [profile, skills, experiences, education, certifications] =
      await Promise.all([
        getPublishedProfile(locale),
        getPublishedSkills(),
        getPublishedExperiences(locale),
        getPublishedEducation(),
        getPublishedCertifications(),
      ]);

    const data: CvData = { profile, skills, experiences, education, certifications };

    // Calculer le hash pour détecter les changements
    const hash = createHash('sha256')
      .update(JSON.stringify(data))
      .digest('hex');

    // Vérifier si le contenu a changé
    const latest = await getLatestCvVersion(locale);
    if (latest && latest.contentHash === hash) {
      return {
        success: true,
        data,
        contentHash: hash,
        isNew: false,
        existingUrl: latest.fileUrl,
      };
    }

    // Enregistrer la nouvelle version en DB
    // fileUrl pointe vers l'API de téléchargement (aucun fichier sur disque)
    const fileUrl = `/api/cv/download?locale=${locale}`;

    await db.insert(cvVersions).values({
      portfolioId,
      fileUrl,
      contentHash: hash,
      locale,
      status: 'generated',
    });

    await cleanupOldVersions(locale, 3);

    return {
      success: true,
      data,
      contentHash: hash,
      isNew: true,
      existingUrl: null,
    };
  } catch (error) {
    console.error('Error generating CV:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Une erreur est survenue lors de la génération du CV.',
    };
  }
}

export async function getLatestCv(locale = 'fr'): Promise<CvVersion | null> {
  return getLatestCvVersion(locale);
}

export async function getCvHistory(): Promise<CvVersion[]> {
  const result = await db
    .select({
      id: cvVersions.id,
      fileUrl: cvVersions.fileUrl,
      contentHash: cvVersions.contentHash,
      locale: cvVersions.locale,
      status: cvVersions.status,
      generatedAt: cvVersions.generatedAt,
    })
    .from(cvVersions)
    .orderBy(desc(cvVersions.generatedAt))
    .limit(5);

  return result;
}
