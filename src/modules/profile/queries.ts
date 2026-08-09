import { db } from "@/database/client";
import { profiles, profileTranslations, portfolios } from "@/database/schema";
import { eq, and } from "drizzle-orm";

export async function getPublishedProfile(locale = "fr") {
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
    .innerJoin(portfolios, eq(profiles.portfolioId, portfolios.id))
    .innerJoin(
      profileTranslations,
      eq(profileTranslations.profileId, profiles.id),
    )
    .where(
      and(
        eq(portfolios.isPublished, true),
        eq(profileTranslations.locale, locale),
      ),
    )
    .limit(1);

  return result[0] ?? null;
}
