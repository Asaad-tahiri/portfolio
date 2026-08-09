'use server';

import { db } from '@/database/client';
import {
  profiles,
  profileTranslations,
  portfolios,
} from '@/database/schema';
import { profileSchema } from '@/lib/validations/profile';
import { eq, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export type ProfileActionState = {
  success: boolean;
  errors?: Record<string, string[]>;
  message?: string;
} | null;

async function getOrCreatePortfolio(): Promise<string> {
  const existing = await db
    .select({ id: portfolios.id })
    .from(portfolios)
    .limit(1);

  if (existing[0]) {
    return existing[0].id;
  }

  const created = await db
    .insert(portfolios)
    .values({ defaultLocale: 'fr', isPublished: false })
    .returning({ id: portfolios.id });

  return created[0].id;
}

export async function getAdminProfile() {
  const result = await db
    .select({
      id: profiles.id,
      photoUrl: profiles.photoUrl,
      email: profiles.email,
      phone: profiles.phone,
      location: profiles.location,
      fullName: profileTranslations.fullName,
      title: profileTranslations.title,
      bio: profileTranslations.bio,
      summary: profileTranslations.summary,
    })
    .from(profiles)
    .innerJoin(
      profileTranslations,
      eq(profileTranslations.profileId, profiles.id)
    )
    .where(eq(profileTranslations.locale, 'fr'))
    .limit(1);

  return result[0] ?? null;
}

export async function saveProfile(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const rawData = {
    fullName: formData.get('fullName') as string,
    title: formData.get('title') as string,
    bio: (formData.get('bio') as string) || undefined,
    summary: (formData.get('summary') as string) || undefined,
    email: (formData.get('email') as string) || undefined,
    phone: (formData.get('phone') as string) || undefined,
    location: (formData.get('location') as string) || undefined,
    photoUrl: (formData.get('photoUrl') as string) || undefined,
  };

  const validation = profileSchema.safeParse(rawData);

  if (!validation.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of validation.error.issues) {
      const path = issue.path.join('.');
      if (!fieldErrors[path]) {
        fieldErrors[path] = [];
      }
      fieldErrors[path].push(issue.message);
    }
    return { success: false, errors: fieldErrors };
  }

  const data = validation.data;

  try {
    const portfolioId = await getOrCreatePortfolio();

    // Check if a profile already exists
    const existingProfile = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.portfolioId, portfolioId))
      .limit(1);

    let profileId: string;

    if (existingProfile[0]) {
      // Update existing profile
      profileId = existingProfile[0].id;
      await db
        .update(profiles)
        .set({
          email: data.email ?? null,
          phone: data.phone ?? null,
          location: data.location ?? null,
          photoUrl: data.photoUrl ?? null,
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, profileId));
    } else {
      // Create new profile
      const created = await db
        .insert(profiles)
        .values({
          portfolioId,
          email: data.email ?? null,
          phone: data.phone ?? null,
          location: data.location ?? null,
          photoUrl: data.photoUrl ?? null,
        })
        .returning({ id: profiles.id });

      profileId = created[0].id;
    }

    // Upsert translation FR
    const existingTranslation = await db
      .select({ id: profileTranslations.id })
      .from(profileTranslations)
      .where(
        and(
          eq(profileTranslations.profileId, profileId),
          eq(profileTranslations.locale, 'fr')
        )
      )
      .limit(1);

    if (existingTranslation[0]) {
      await db
        .update(profileTranslations)
        .set({
          fullName: data.fullName,
          title: data.title,
          bio: data.bio ?? null,
          summary: data.summary ?? null,
          updatedAt: new Date(),
        })
        .where(eq(profileTranslations.id, existingTranslation[0].id));
    } else {
      await db.insert(profileTranslations).values({
        profileId,
        locale: 'fr',
        fullName: data.fullName,
        title: data.title,
        bio: data.bio ?? null,
        summary: data.summary ?? null,
      });
    }

    revalidatePath('/admin/profil');
    return { success: true, message: 'Profil mis à jour avec succès.' };
  } catch (error) {
    console.error('Error saving profile:', error);
    return {
      success: false,
      errors: { _form: ['Une erreur est survenue lors de la sauvegarde.'] },
    };
  }
}
