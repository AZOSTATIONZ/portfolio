import { githubSnapshot, GITHUB_SNAPSHOT_DATE, hiddenRepos, type GithubRepo } from "@/data/github-snapshot";
import { profile } from "@/data/profile";

export interface GithubData {
  repos: GithubRepo[];
  /** "live" = fetched from the GitHub API at build/revalidate time. */
  source: "live" | "snapshot";
  /** ISO date the data is from. */
  asOf: string;
}

interface ApiRepo {
  name?: unknown;
  description?: unknown;
  language?: unknown;
  topics?: unknown;
  pushed_at?: unknown;
  html_url?: unknown;
  homepage?: unknown;
  fork?: unknown;
  private?: unknown;
  archived?: unknown;
}

function asString(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

function toRepo(r: ApiRepo): GithubRepo | null {
  const name = asString(r.name);
  const url = asString(r.html_url);
  const pushedAt = asString(r.pushed_at);
  if (!name || !url || !pushedAt) return null;
  // Public, original work only: never show private repositories or forks.
  if (r.private === true || r.fork === true) return null;
  if (hiddenRepos.some((h) => h.toLowerCase() === name.toLowerCase())) return null;
  return {
    name,
    description: asString(r.description),
    language: asString(r.language),
    topics: Array.isArray(r.topics) ? r.topics.filter((t): t is string => typeof t === "string") : [],
    pushedAt,
    url,
    homepage: asString(r.homepage),
  };
}

function snapshot(): GithubData {
  return {
    repos: githubSnapshot.filter((r) => !hiddenRepos.some((h) => h.toLowerCase() === r.name.toLowerCase())),
    source: "snapshot",
    asOf: GITHUB_SNAPSHOT_DATE,
  };
}

/**
 * Public repositories for the GitHub section. Runs on the server only, so the
 * optional GITHUB_TOKEN (to avoid rate limits) is never sent to the browser.
 * Any failure — offline, rate-limited, bad response — falls back to the saved
 * snapshot, so the section always renders.
 */
export async function getGithubData(): Promise<GithubData> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "portfolio-site",
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(profile.githubUser)}/repos?per_page=100&sort=pushed&type=owner`,
      { headers, next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) },
    );
    if (!res.ok) return snapshot();
    const json: unknown = await res.json();
    if (!Array.isArray(json)) return snapshot();
    const repos = json
      .map((r) => toRepo(r as ApiRepo))
      .filter((r): r is GithubRepo => r !== null)
      .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));
    if (repos.length === 0) return snapshot();
    return { repos, source: "live", asOf: new Date().toISOString().slice(0, 10) };
  } catch {
    return snapshot();
  }
}
