'use server';

import { db } from '@/database/client';
import { portfolios } from '@/database/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod/v4';

const saveSettingsSchema = z.object({
  defaultLocale: z.enum(['fr', 'en']).default('fr'),
  isPublished: z.boolean().default(false),
});

export type PortfolioSettings = {
  id: string;
  defaultLocale: string;
  isPublished: boolean;
};

export async function getPortfolioSettings(): Promise<PortfolioSettings> {
  const [portfolio] = await db
    .select({
      id: portfolios.id,
      defaultLocale: portfolios.defaultLocale,
      isPublished: portfolios.isPublished,
    })
    .from(portfolios)
    .limit(1);

  if (!portfolio) {
    throw new Error('Aucun portfolio trouvé');
  }

  return portfolio;
}

export async function saveSettings(
  formData: FormData
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const raw = formData.get('data');
    if (!raw || typeof raw !== 'string') {
      return { success: false, error: 'Données manquantes' };
    }

    const parsed = JSON.parse(raw);
    const result = saveSettingsSchema.safeParse(parsed);

    if (!result.success) {
      return {
        success: false,
        error: result.error.issues.map((i) => i.message).join(', '),
      };
    }

    const settings = result.data;

    // Récupérer l'ID du portfolio
    const [portfolio] = await db
      .select({ id: portfolios.id })
      .from(portfolios)
      .limit(1);

    if (!portfolio) {
      return { success: false, error: 'Portfolio introuvable' };
    }

    // Mettre à jour les paramètres
    await db
      .update(portfolios)
      .set({
        defaultLocale: settings.defaultLocale,
        isPublished: settings.isPublished,
        updatedAt: new Date(),
      })
      .where(eq(portfolios.id, portfolio.id));

    return { success: true };
  } catch (error) {
    console.error('Erreur lors de la sauvegarde des paramètres:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    };
  }
}