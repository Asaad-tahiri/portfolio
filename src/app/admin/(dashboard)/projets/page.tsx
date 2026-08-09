import type { Metadata } from 'next';
import ProjectsManager from './projects-form';
import GitHubSyncPanel from './github-sync-panel';
import { getAdminProjects } from '@/modules/projects/actions';
import { getLastSync, getGitHubReposStatus } from '@/modules/projects/github-sync';

export const metadata: Metadata = {
  title: 'Projets — Administration',
};

export default async function ProjetsPage() {
  const [dbProjects, lastSync, syncedRepos] = await Promise.all([
    getAdminProjects(),
    getLastSync(),
    getGitHubReposStatus(),
  ]);

  const initialProjects = dbProjects.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title ?? '',
    description: p.description ?? '',
    highlights: p.highlights ?? '',
    thumbnailUrl: p.thumbnailUrl ?? '',
    demoUrl: p.demoUrl ?? '',
    technologies: (p.technologies as string[]) ?? [],
    isPublished: p.isPublished,
    isFeatured: p.isFeatured,
    sortOrder: p.sortOrder,
  }));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Projets</h1>
      <GitHubSyncPanel lastSync={lastSync} syncedRepos={syncedRepos} />
      <ProjectsManager initialProjects={initialProjects} />
    </div>
  );
}
