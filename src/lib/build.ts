import { execSync } from 'node:child_process';

function resolveSha(): string | undefined {
  try {
    const out = execSync('git rev-parse --short HEAD', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) return out.slice(0, 7);
  } catch {
    // Not in a git checkout or git unavailable; fall back to CI env.
  }

  const envSha = process.env.GITHUB_SHA?.trim();
  return envSha ? envSha.slice(0, 7) : undefined;
}

export const date: string = new Date().toISOString().slice(0, 10);
export const sha: string | undefined = resolveSha();

export const build: { date: string; sha?: string } = {
  date,
  ...(sha ? { sha } : {}),
};
