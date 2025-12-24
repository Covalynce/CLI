/**
 * Git logic - parsing diffs, filtering files
 * Stateless functions that work with git data
 */

import { execSync } from "child_process";
import { isBinaryFile, isMeaningfulCommit } from "./security";

export interface GitCommit {
  sha: string;
  message: string;
  author: string;
  date: string;
  files: string[];
}

/**
 * Get recent commits from git repository
 */
export function getRecentCommits(repoPath: string, count: number = 5): GitCommit[] {
  try {
    const output = execSync(
      `cd "${repoPath}" && git log --pretty=format:"%H|%s|%an|%ad" --date=iso -n ${count}`,
      { encoding: "utf-8" }
    );

    const commits: GitCommit[] = [];
    const lines = output.trim().split("\n");

    for (const line of lines) {
      if (!line) continue;

      const [sha, message, author, date] = line.split("|");
      if (!sha || !message) continue;

      // Filter noise commits
      if (!isMeaningfulCommit(message)) continue;

      // Get changed files for this commit
      const files = getCommitFiles(repoPath, sha);

      commits.push({
        sha,
        message,
        author,
        date,
        files,
      });
    }

    return commits;
  } catch (error) {
    throw new Error(`Failed to get commits: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Get files changed in a commit
 */
export function getCommitFiles(repoPath: string, sha: string): string[] {
  try {
    const output = execSync(
      `cd "${repoPath}" && git diff-tree --no-commit-id --name-only -r ${sha}`,
      { encoding: "utf-8" }
    );

    const files = output
      .trim()
      .split("\n")
      .filter((f) => f && !isBinaryFile(f));

    return files;
  } catch (error) {
    return [];
  }
}

/**
 * Get commit diff
 */
export function getCommitDiff(repoPath: string, sha: string): string {
  try {
    const output = execSync(`cd "${repoPath}" && git show ${sha} --stat`, {
      encoding: "utf-8",
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });
    return output;
  } catch (error) {
    return "";
  }
}

/**
 * Check if path is a git repository
 */
export function isGitRepository(path: string): boolean {
  try {
    execSync(`cd "${path}" && git rev-parse --git-dir`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get repository name from git remote
 */
export function getRepositoryName(repoPath: string): string {
  try {
    const output = execSync(`cd "${repoPath}" && git remote get-url origin`, {
      encoding: "utf-8",
    });
    // Extract repo name from URL (e.g., git@github.com:user/repo.git -> user/repo)
    const match = output.match(/(?:github\.com[/:]|git@github\.com:)([^/]+\/[^/]+?)(?:\.git)?$/);
    return match ? match[1] : "unknown";
  } catch {
    return "unknown";
  }
}

