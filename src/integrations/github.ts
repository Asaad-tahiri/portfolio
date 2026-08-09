/**
 * GitHub API integration
 * Fetches repositories from the GitHub API with optional token authentication.
 * Without GITHUB_TOKEN, rate limit is 60 requests/hour for public repos.
 */

export interface GitHubRepo {
  id: number;
  full_name: string;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  pushed_at: string;
}

interface GitHubSearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubRepo[];
}

export class GitHubRateLimitError extends Error {
  constructor(resetAt: Date) {
    super(
      `Limite de requêtes GitHub atteinte. Réessayez après ${resetAt.toLocaleTimeString('fr-FR')}.`
    );
    this.name = 'GitHubRateLimitError';
  }
}

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'GitHubApiError';
  }
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'portfolio-sync',
  };

  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function handleResponse<T>(response: Response): Promise<T> {
  // Check rate limit
  const remaining = response.headers.get('X-RateLimit-Remaining');
  const resetTimestamp = response.headers.get('X-RateLimit-Reset');

  if (response.status === 403 && remaining === '0' && resetTimestamp) {
    const resetAt = new Date(parseInt(resetTimestamp, 10) * 1000);
    throw new GitHubRateLimitError(resetAt);
  }

  if (response.status === 404) {
    throw new GitHubApiError('Utilisateur ou ressource introuvable.', 404);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new GitHubApiError(
      `Erreur GitHub (${response.status}): ${body || response.statusText}`,
      response.status
    );
  }

  return response.json() as Promise<T>;
}

/**
 * Fetch all public repos for a given GitHub username, sorted by most recently pushed.
 */
export async function fetchUserRepos(username: string): Promise<GitHubRepo[]> {
  const url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`;

  const response = await fetch(url, {
    headers: getHeaders(),
    next: { revalidate: 0 },
  });

  return handleResponse<GitHubRepo[]>(response);
}

/**
 * Fetch repos by topic for a given username using the GitHub Search API.
 */
export async function fetchReposByTopic(
  username: string,
  topic: string
): Promise<GitHubRepo[]> {
  const query = `user:${encodeURIComponent(username)} topic:${encodeURIComponent(topic)}`;
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=100&sort=updated`;

  const response = await fetch(url, {
    headers: getHeaders(),
    next: { revalidate: 0 },
  });

  const data = await handleResponse<GitHubSearchResponse>(response);
  return data.items;
}
