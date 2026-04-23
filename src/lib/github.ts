const GH = 'https://api.github.com';

export interface GhRepo {
  full_name: string;
  name: string;
  description: string | null;
  stargazers_count: number;
  updated_at: string;
  html_url: string;
  private: boolean;
  language: string | null;
}

export interface GhUser {
  login: string;
  name: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
}

export interface GhEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload: Record<string, unknown>;
}

async function gh<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${GH}${path}`, {
    headers: {
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

export function getMe(token: string): Promise<GhUser> {
  return gh<GhUser>('/user', token);
}

export function getRepos(token: string): Promise<GhRepo[]> {
  return gh<GhRepo[]>('/user/repos?sort=updated&per_page=15', token);
}

export function getEvents(token: string, login: string): Promise<GhEvent[]> {
  return gh<GhEvent[]>(`/users/${encodeURIComponent(login)}/events?per_page=10`, token);
}
