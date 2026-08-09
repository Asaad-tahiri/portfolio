'use client';

import { useActionState } from 'react';
import { generateCv } from '@/modules/cv';
import { downloadCvPdf } from '@/modules/cv/generate-pdf-client';
import type { CvData } from '@/modules/cv/generate-pdf-client';

type CvActionResult = {
  success: true;
  data: CvData;
  contentHash: string;
  isNew: boolean;
  existingUrl: string | null;
} | {
  success: false;
  error: string;
} | null;

export default function CvActionsPanel() {
  const [result, formAction, isPending] = useActionState<
    CvActionResult,
    FormData
  >(async (_prev, formData) => {
    const res = await generateCv(formData);

    // Si les données sont prêtes et que le contenu a changé, déclencher le téléchargement
    if (res.success && res.isNew) {
      const timestamp = new Date().toISOString().slice(0, 10);
      downloadCvPdf(res.data, `cv-fr-${timestamp}`);
    }

    return res;
  }, null);

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-semibold">Actions</h2>
      <p className="mb-4 text-sm text-gray-500">
        Le CV est généré directement dans votre navigateur — aucune dépendance serveur.
      </p>

      <div className="flex flex-wrap gap-3">
        {/* Générer et télécharger */}
        <form action={formAction}>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? 'Chargement des données…' : '⬇️ Générer et télécharger le CV'}
          </button>
        </form>

        {/* Re-télécharger si données déjà chargées */}
        {result?.success && result.data && (
          <button
            type="button"
            onClick={() => {
              const timestamp = new Date().toISOString().slice(0, 10);
              downloadCvPdf(result.data, `cv-fr-${timestamp}`);
            }}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            🔄 Re-télécharger (sans recharger les données)
          </button>
        )}
      </div>

      {result && (
        <div className="mt-4">
          {result.success ? (
            <div className="rounded-md border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-medium text-green-800">
                {result.isNew
                  ? '✅ Nouveau CV généré et téléchargé !'
                  : 'ℹ️ Le contenu est identique à la dernière version. Utilisez "Re-télécharger" si besoin.'}
              </p>
              <p className="mt-1 text-xs text-green-700">
                Hash : <code className="rounded bg-green-100 px-1">{result.contentHash.slice(0, 16)}…</code>
              </p>
            </div>
          ) : (
            <div className="rounded-md border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-medium text-red-800">
                ❌ Erreur : {result.error}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
