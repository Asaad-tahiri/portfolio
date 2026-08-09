'use server';

import { db } from '@/database/client';
import {
  projects,
  projectTranslations,
  githubRepositories,
  syncRuns,
  portfolios,
} from '@/database/schema';
import { eq, desc } from 'drizzle-orm';
import {
  fetchUserRepos,
  fetchReposByTopic,
  type GitHubRepo,
} from '@/integrations/github';

function slugify(fullName: string): string {
  return fullName
    .toLowerCase()
    .replace(/\//g, '-')
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Synchronize selected GitHub repos into the database.
 */
export async function syncGitHubRepos(
  formData: FormData
): Promise<{ success: true; synced: number; errors: string[] } | { success: false; error: string }> {
  try {
    const username = formData.get('username') as string;
    const filterMode = (formData.get('filterMode') as string) || 'all';
    const topic = formData.get('topic') as string;
    const selectedIdsRaw = formData.get('selectedIds') as string;

    if (!username) {
      return { success: false, error: "Nom d'utilisateur GitHub requis." };
    }

    // Get portfolio
    const portfolio = await db
      .select({ id: portfolios.id })
      .from(portfolios)
      .limit(1);
    const portfolioId = portfolio[0]?.id;

    if (!portfolioId) {
      return { success: false, error: 'Aucun portfolio trouvé.' };
    }

    // Create sync run entry
    const [syncRun] = await db
      .insert(syncRuns)
      .values({
        portfolioId,
        source: 'github',
        status: 'running',
        startedAt: new Date(),
      })
      .returning({ id: syncRuns.id });

    let repos: GitHubRepo[];

    // Fetch repos based on filter mode
    try {
      if (filterMode === 'topic' && topic) {
        repos = await fetchReposByTopic(username, topic);
      } else {
        repos = await fetchUserRepos(username);
      }
    } catch (fetchError) {
      const errorMsg =
        fetchError instanceof Error ? fetchError.message : 'Erreur lors du fetch GitHub';

      await db
        .update(syncRuns)
        .set({
          status: 'failed',
          error: errorMsg,
          completedAt: new Date(),
        })
        .where(eq(syncRuns.id, syncRun.id));

      return { success: false, error: errorMsg };
    }

    // Filter by selected IDs if mode is 'selected'
    if (filterMode === 'selected' && selectedIdsRaw) {
      const selectedIds = JSON.parse(selectedIdsRaw) as number[];
      repos = repos.filter((r) => selectedIds.includes(r.id));
    }

    let synced = 0;
    const errors: string[] = [];

    for (const repo of repos) {
      try {
        // Check if already linked to a project via github_repositories
        const existing = await db
          .select({ id: githubRepositories.id, projectId: githubRepositories.projectId })
          .from(githubRepositories)
          .where(eq(githubRepositories.githubId, repo.id))
          .limit(1);

        let projectId: string;

        if (existing.length > 0) {
          // Already exists — update the github_repositories record
          projectId = existing[0].projectId;

          await db
            .update(githubRepositories)
            .set({
              fullName: repo.full_name,
              htmlUrl: repo.html_url,
              description: repo.description,
              language: repo.language,
              stargazersCount: repo.stargazers_count,
              forksCount: repo.forks_count,
              topics: repo.topics,
              lastSyncedAt: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(githubRepositories.githubId, repo.id));
        } else {
          // Create a new project for this repo
          const slug = slugify(repo.full_name);

          // Build technologies list
          const technologies: string[] = [];
          if (repo.language) technologies.push(repo.language);
          // Add topics that look like tech names (filter out generic ones)
          const genericTopics = ['portfolio', 'project', 'showcase', 'demo', 'website'];
          const techTopics = repo.topics.filter(
            (t) => !genericTopics.includes(t.toLowerCase())
          );
          technologies.push(...techTopics);

          const [newProject] = await db
            .insert(projects)
            .values({
              portfolioId,
              slug,
              technologies,
              isPublished: false,
              isFeatured: false,
              sortOrder: 0,
            })
            .returning({ id: projects.id });

          projectId = newProject.id;

          // Create FR translation
          await db.insert(projectTranslations).values({
            projectId,
            locale: 'fr',
            title: repo.name || repo.full_name.split('/').pop() || slug,
            description: repo.description,
          });

          // Insert github_repositories record
          await db.insert(githubRepositories).values({
            projectId,
            githubId: repo.id,
            fullName: repo.full_name,
            htmlUrl: repo.html_url,
            description: repo.description,
            language: repo.language,
            stargazersCount: repo.stargazers_count,
            forksCount: repo.forks_count,
            topics: repo.topics,
            lastSyncedAt: new Date(),
          });
        }

        synced++;
      } catch (repoError) {
        const msg =
          repoError instanceof Error
            ? `${repo.full_name}: ${repoError.message}`
            : `${repo.full_name}: Erreur inconnue`;
        errors.push(msg);
      }
    }

    // Update sync run
    const finalStatus = errors.length === 0 ? 'completed' : synced > 0 ? 'partial' : 'failed';
    await db
      .update(syncRuns)
      .set({
        status: finalStatus,
        itemsSynced: synced,
        itemsFailed: errors.length,
        error: errors.length > 0 ? errors.join('; ') : null,
        completedAt: new Date(),
      })
      .where(eq(syncRuns.id, syncRun.id));

    return { success: true, synced, errors };
  } catch (error) {
    console.error('syncGitHubRepos error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur interne de synchronisation.',
    };
  }
}

/**
 * Get the last sync run for GitHub source.
 */
export async function getLastSync() {
  const result = await db
    .select()
    .from(syncRuns)
    .where(eq(syncRuns.source, 'github'))
    .orderBy(desc(syncRuns.createdAt))
    .limit(1);

  return result[0] ?? null;
}

/**
 * Get all GitHub repos currently synchronized with their project info.
 */
export async function getGitHubReposStatus() {
  const result = await db
    .select({
      id: githubRepositories.id,
      githubId: githubRepositories.githubId,
      fullName: githubRepositories.fullName,
      htmlUrl: githubRepositories.htmlUrl,
      description: githubRepositories.description,
      language: githubRepositories.language,
      stargazersCount: githubRepositories.stargazersCount,
      forksCount: githubRepositories.forksCount,
      topics: githubRepositories.topics,
      lastSyncedAt: githubRepositories.lastSyncedAt,
      projectId: githubRepositories.projectId,
      projectSlug: projects.slug,
      isPublished: projects.isPublished,
    })
    .from(githubRepositories)
    .innerJoin(projects, eq(githubRepositories.projectId, projects.id))
    .orderBy(desc(githubRepositories.lastSyncedAt));

  return result;
}
