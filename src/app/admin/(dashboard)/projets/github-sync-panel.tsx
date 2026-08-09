'use client';

import { useState, useTransition } from 'react';
import { syncGitHubRepos } from '@/modules/projects/github-sync';
import type { GitHubRepo } from '@/integrations/github';

interface LastSyncInfo {
  id: string;
  status: string;
  itemsSynced: number;
  itemsFailed: number;
  error: string | null;
  startedAt: Date | null;
  completedAt: Date | null;
}

interface SyncedRepo {
  id: string;
  githubId: number;
  fullName: string;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  lastSyncedAt: Date | null;
  isPublished: boolean;
}

interface GitHubSyncPanelProps {
  lastSync: LastSyncInfo | null;
  syncedRepos: SyncedRepo[];
}

export default function GitHubSyncPanel({ lastSync, syncedRepos }: GitHubSyncPanelProps) {
  const [username, setUsername] = useState('');
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<{
    success: boolean;
    synced?: number;
    errors?: string[];
    error?: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const alreadySyncedIds = new Set(syncedRepos.map((r) => r.githubId));

  async function handleScan() {
    if (!username.trim()) return;
    setScanning(true);
    setScanError(null);
    setRepos([]);
    setSelectedIds(new Set());
    setSyncResult(null);

    try {
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username.trim())}/repos?per_page=100&sort=pushed`,
        {
          headers: { Accept: 'application/vnd.github.v3+json' },
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          setScanError('Utilisateur introuvable.');
        } else if (response.status === 403) {
          setScanError('Limite de requêtes GitHub atteinte. Réessayez plus tard.');
        } else {
          setScanError(`Erreur GitHub (${response.status})`);
        }
        return;
      }

      const data: GitHubRepo[] = await response.json();
      setRepos(data);

      // Pre-select repos not already synced
      const newIds = new Set(
        data.filter((r) => !alreadySyncedIds.has(r.id)).map((r) => r.id)
      );
      setSelectedIds(newIds);
    } catch {
      setScanError('Erreur réseau. Vérifiez votre connexion.');
    } finally {
      setScanning(false);
    }
  }

  function toggleRepo(id: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleAll() {
    if (selectedIds.size === repos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(repos.map((r) => r.id)));
    }
  }

  function handleSync() {
    if (selectedIds.size === 0) return;

    const formData = new FormData();
    formData.set('username', username.trim());
    formData.set('filterMode', 'selected');
    formData.set('selectedIds', JSON.stringify(Array.from(selectedIds)));

    startTransition(async () => {
      const result = await syncGitHubRepos(formData);
      setSyncResult(result);
    });
  }

  return (
    <div className="border rounded-lg p-6 mb-8 bg-white dark:bg-gray-900">
      <h2 className="text-xl font-semibold mb-4">🔗 Synchronisation GitHub</h2>

      {/* Last sync info */}
      {lastSync && (
        <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm">
          <p>
            <strong>Dernière sync :</strong>{' '}
            {lastSync.completedAt
              ? new Date(lastSync.completedAt).toLocaleString('fr-FR')
              : 'En cours…'}
          </p>
          <p>
            <strong>Statut :</strong>{' '}
            <span
              className={
                lastSync.status === 'completed'
                  ? 'text-green-600'
                  : lastSync.status === 'failed'
                    ? 'text-red-600'
                    : 'text-yellow-600'
              }
            >
              {lastSync.status}
            </span>
            {' — '}
            {lastSync.itemsSynced} synchronisé(s)
            {lastSync.itemsFailed > 0 && `, ${lastSync.itemsFailed} erreur(s)`}
          </p>
          {lastSync.error && (
            <p className="text-red-500 text-xs mt-1">{lastSync.error}</p>
          )}
        </div>
      )}

      {/* Username input + scan */}
      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Nom d'utilisateur GitHub"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleScan()}
          className="flex-1 px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700"
          aria-label="Nom d'utilisateur GitHub"
        />
        <button
          onClick={handleScan}
          disabled={scanning || !username.trim()}
          className="px-4 py-2 bg-gray-900 text-white text-sm rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200"
        >
          {scanning ? 'Scan…' : 'Scanner les repos'}
        </button>
      </div>

      {scanError && <p className="text-red-500 text-sm mb-4">{scanError}</p>}

      {/* Repos list */}
      {repos.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {repos.length} repos trouvés — {selectedIds.size} sélectionné(s)
            </p>
            <button
              onClick={toggleAll}
              className="text-xs text-blue-600 hover:underline"
              type="button"
            >
              {selectedIds.size === repos.length ? 'Tout désélectionner' : 'Tout sélectionner'}
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto border rounded-md divide-y dark:border-gray-700 dark:divide-gray-700">
            {repos.map((repo) => {
              const isSynced = alreadySyncedIds.has(repo.id);
              return (
                <label
                  key={repo.id}
                  className="flex items-start gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(repo.id)}
                    onChange={() => toggleRepo(repo.id)}
                    className="mt-1 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">
                        {repo.full_name}
                      </span>
                      {isSynced && (
                        <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded dark:bg-green-900 dark:text-green-300">
                          Déjà synchronisé
                        </span>
                      )}
                    </div>
                    {repo.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {repo.description}
                      </p>
                    )}
                    <div className="flex gap-3 mt-1 text-xs text-gray-400">
                      {repo.language && <span>{repo.language}</span>}
                      <span>⭐ {repo.stargazers_count}</span>
                      <span>🍴 {repo.forks_count}</span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Sync button */}
          <button
            onClick={handleSync}
            disabled={isPending || selectedIds.size === 0}
            className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending
              ? 'Synchronisation…'
              : `Synchroniser la sélection (${selectedIds.size})`}
          </button>
        </div>
      )}

      {/* Sync result */}
      {syncResult && (
        <div
          className={`p-3 rounded text-sm ${
            syncResult.success
              ? 'bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-300'
              : 'bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-300'
          }`}
        >
          {syncResult.success ? (
            <>
              <p>✅ {syncResult.synced} repo(s) synchronisé(s) avec succès.</p>
              {syncResult.errors && syncResult.errors.length > 0 && (
                <ul className="mt-1 list-disc list-inside text-xs">
                  {syncResult.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p>❌ {syncResult.error}</p>
          )}
        </div>
      )}

      {/* Already synced repos */}
      {syncedRepos.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Repos déjà synchronisés ({syncedRepos.length})
          </h3>
          <div className="space-y-1">
            {syncedRepos.map((repo) => (
              <div
                key={repo.id}
                className="flex items-center justify-between text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded"
              >
                <a
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline truncate"
                >
                  {repo.fullName}
                </a>
                <div className="flex items-center gap-2">
                  {repo.language && (
                    <span className="text-gray-500">{repo.language}</span>
                  )}
                  <span
                    className={
                      repo.isPublished ? 'text-green-600' : 'text-gray-400'
                    }
                  >
                    {repo.isPublished ? 'Publié' : 'Brouillon'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
