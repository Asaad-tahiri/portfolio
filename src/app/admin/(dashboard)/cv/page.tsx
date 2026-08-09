import { Metadata } from 'next';
import { getLatestCv, getCvHistory } from '@/modules/cv';
import CvActionsPanel from './cv-actions-panel';

export const metadata: Metadata = {
  title: 'CV — Administration',
};

export default async function CvPage() {
  const latestCv = await getLatestCv();
  const history = await getCvHistory();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Génération du CV</h1>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">État actuel</h2>
        {latestCv ? (
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Dernière génération :</span>{' '}
              {latestCv.generatedAt.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            <p>
              <span className="font-medium">Hash :</span>{' '}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">
                {latestCv.contentHash.slice(0, 16)}…
              </code>
            </p>
            <p>
              <span className="font-medium">Fichier :</span>{' '}
              <a
                href={latestCv.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                {latestCv.fileUrl}
              </a>
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            Aucun CV n&apos;a encore été généré.
          </p>
        )}
      </div>

      <CvActionsPanel />

      {history.length > 0 && (
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">
            Historique des versions
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="pb-2 pr-4 font-medium">Date</th>
                  <th className="pb-2 pr-4 font-medium">Locale</th>
                  <th className="pb-2 pr-4 font-medium">Hash</th>
                  <th className="pb-2 font-medium">Fichier</th>
                </tr>
              </thead>
              <tbody>
                {history.map((version) => (
                  <tr key={version.id} className="border-b last:border-0">
                    <td className="py-2 pr-4">
                      {version.generatedAt.toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2 pr-4">{version.locale}</td>
                    <td className="py-2 pr-4">
                      <code className="rounded bg-gray-100 px-1 text-xs">
                        {version.contentHash.slice(0, 12)}…
                      </code>
                    </td>
                    <td className="py-2">
                      <a
                        href={version.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Télécharger
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
