import { NextResponse } from 'next/server';
import { db } from '@/database/client';
import { cvVersions } from '@/database/schema';
import { desc, eq } from 'drizzle-orm';
import { generateCvPdf } from '@/modules/cv/generate-pdf';

/**
 * Route API publique pour télécharger le CV en PDF.
 * Génère le PDF à la volée depuis les données en DB — aucune lecture filesystem.
 * Compatible Vercel (filesystem read-only).
 *
 * Usage : GET /api/cv/download?locale=fr
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get('locale') || 'fr';

  // Vérifier qu'une version existe en DB (preuve que le CV a été validé)
  const result = await db
    .select({ id: cvVersions.id })
    .from(cvVersions)
    .where(eq(cvVersions.locale, locale))
    .orderBy(desc(cvVersions.generatedAt))
    .limit(1);

  if (!result[0]) {
    return NextResponse.json(
      { error: "Aucun CV disponible. Veuillez d'abord générer le CV depuis l'administration." },
      { status: 404 },
    );
  }

  // Générer le PDF à la volée
  const { buffer } = await generateCvPdf(locale);
  const fileName = `cv-${locale}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Content-Length': buffer.length.toString(),
      // Cache 1h côté client — les données changent peu en production
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
