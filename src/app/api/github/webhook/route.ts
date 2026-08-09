import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { db } from '@/database/client';
import {
  projects,
  githubRepositories,
  projectTranslations,
  syncRuns,
  portfolios,
} from '@/database/schema';
import { eq } from 'drizzle-orm';
import {
  fetchUserRepos,
  type GitHubRepo,
} from '@/integrations/github';

// --- Signature verification ---

function verifySignature(payload: string, signature: string | null): boolean {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;

  if (!secret) {
    // No secret configured — reject all webhook calls for security
    return false;
  }

  if (!signature) return false;

  const expected = `sha256=${createHmac('sha256', secret).update(payload).digest('hex')}`;

  if (expected.length !== signature.length) return false;

  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

// --- Webhook handler ---

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get('x-hub-signature-256');
  const event = request.headers.get('x-github-event');

  // Verify webhook signature
  if (!verifySignature(body, signature)) {
    return NextResponse.json(
      { error: 'Signature invalide.' },
      { status: 401 }
    );
  }

  // Only process push and repository events (code updates)
  const supportedEvents = ['push', 'repository', 'create', 'release'];
  if (!event || !supportedEvents.includes(event)) {
    return NextResponse.json(
      { message: `Événement "${event}" ignoré.` },
      { status: 200 }
    );
  }

  try {
    const payload = JSON.parse(body);

    // Extract repo info from webhook payload
    const repo = payload.repository;
    if (!repo || !repo.id) {
      return NextResponse.json(
        { message: 'Pas de repository dans le payload.' },
        { status: 200 }
      );
    }

    const githubId: number = repo.id;

    // Check if this repo is one we're tracking
    const existing = await db
      .select({
        id: githubRepositories.id,
        projectId: githubRepositories.projectId,
      })
      .from(githubRepositories)
      .where(eq(githubRepositories.githubId, githubId))
      .limit(1);

    if (existing.length === 0) {
      // Not a tracked repo — ignore silently
      return NextResponse.json(
        { message: 'Repo non suivi, ignoré.' },
        { status: 200 }
      );
    }

    // Get portfolio for sync run logging
    const portfolio = await db
      .select({ id: portfolios.id })
      .from(portfolios)
      .limit(1);

    const portfolioId = portfolio[0]?.id;
    if (!portfolioId) {
      return NextResponse.json(
        { error: 'Aucun portfolio trouvé.' },
        { status: 500 }
      );
    }

    // Create sync run entry
    const [syncRun] = await db
      .insert(syncRuns)
      .values({
        portfolioId,
        source: 'github-webhook',
        status: 'running',
        startedAt: new Date(),
      })
      .returning({ id: syncRuns.id });

    // Update the tracked repo with latest data from the webhook payload
    try {
      await db
        .update(githubRepositories)
        .set({
          fullName: repo.full_name,
          htmlUrl: repo.html_url,
          description: repo.description ?? null,
          language: repo.language ?? null,
          stargazersCount: repo.stargazers_count ?? 0,
          forksCount: repo.forks_count ?? 0,
          topics: repo.topics ?? [],
          lastSyncedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(githubRepositories.githubId, githubId));

      // Mark sync run as completed
      await db
        .update(syncRuns)
        .set({
          status: 'completed',
          itemsSynced: 1,
          completedAt: new Date(),
        })
        .where(eq(syncRuns.id, syncRun.id));

      return NextResponse.json(
        { message: 'Synchronisation effectuée.', repo: repo.full_name },
        { status: 200 }
      );
    } catch (syncError) {
      const errorMsg =
        syncError instanceof Error ? syncError.message : 'Erreur inconnue';

      await db
        .update(syncRuns)
        .set({
          status: 'failed',
          error: errorMsg,
          completedAt: new Date(),
        })
        .where(eq(syncRuns.id, syncRun.id));

      return NextResponse.json(
        { error: 'Erreur lors de la synchronisation.' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('GitHub webhook error:', error);
    return NextResponse.json(
      { error: 'Erreur interne du webhook.' },
      { status: 500 }
    );
  }
}
