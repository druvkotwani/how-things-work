export interface GitBlob {
  type: 'blob';
  sha: string;
  content: string;
  size: number;
}

export interface GitTree {
  type: 'tree';
  sha: string;
  entries: GitTreeEntry[];
}

export interface GitTreeEntry {
  mode: string;
  type: 'blob' | 'tree';
  sha: string;
  name: string;
}

export interface GitCommit {
  type: 'commit';
  sha: string;
  tree: string;
  parent: string | null;
  author: GitAuthor;
  committer: GitAuthor;
  message: string;
  timestamp: number;
}

export interface GitAuthor {
  name: string;
  email: string;
  timestamp: number;
}

export interface GitBranch {
  name: string;
  sha: string;
  isHead: boolean;
}

export interface GitRef {
  name: string;
  sha: string;
}

export type FileStatus = 'untracked' | 'modified' | 'staged' | 'committed' | 'deleted';

export interface GitFile {
  id: string;
  name: string;
  content: string;
  status: FileStatus;
  originalContent?: string;
}

export interface WorkingDirectory {
  files: GitFile[];
}

export interface StagingArea {
  files: GitFile[];
}

export interface Repository {
  commits: GitCommit[];
  branches: GitBranch[];
  head: string;
  objects: Map<string, GitBlob | GitTree | GitCommit>;
}

export interface GitState {
  workingDirectory: WorkingDirectory;
  stagingArea: StagingArea;
  repository: Repository;
}

export type MergeStrategy = 'fast-forward' | 'merge-commit' | 'rebase';

export interface MergeResult {
  strategy: MergeStrategy;
  commits: GitCommit[];
  hasConflict: boolean;
  conflictFiles?: string[];
}

export interface ConflictRegion {
  startLine: number;
  endLine: number;
  ourContent: string;
  theirContent: string;
  baseContent?: string;
}

export interface ConflictFile {
  filename: string;
  content: string;
  regions: ConflictRegion[];
  resolved: boolean;
}

export interface RemoteRepository {
  name: string;
  url: string;
  branches: GitBranch[];
  commits: GitCommit[];
}

export type ResetMode = 'soft' | 'mixed' | 'hard';

export interface ReflogEntry {
  sha: string;
  previousSha: string;
  action: string;
  message: string;
  timestamp: number;
}
