import type {
  GitState,
  GitFile,
  GitCommit,
  GitBranch,
  FileStatus,
  ResetMode,
  ReflogEntry,
} from '@/types/git';
import { generateSha, generateFullSha } from './utils';

export function createInitialState(): GitState {
  const initialCommit: GitCommit = {
    type: 'commit',
    sha: generateFullSha('initial'),
    tree: generateFullSha('tree-initial'),
    parent: null,
    author: { name: 'You', email: 'you@example.com', timestamp: Date.now() - 86400000 },
    committer: { name: 'You', email: 'you@example.com', timestamp: Date.now() - 86400000 },
    message: 'Initial commit',
    timestamp: Date.now() - 86400000,
  };

  return {
    workingDirectory: {
      files: [
        { id: '1', name: 'index.html', content: '<html>\n  <body>Hello</body>\n</html>', status: 'committed' },
        { id: '2', name: 'style.css', content: 'body { color: black; }', status: 'committed' },
        { id: '3', name: 'app.js', content: 'console.log("Hello");', status: 'committed' },
      ],
    },
    stagingArea: {
      files: [],
    },
    repository: {
      commits: [initialCommit],
      branches: [{ name: 'main', sha: initialCommit.sha, isHead: true }],
      head: 'main',
      objects: new Map(),
    },
  };
}

export function modifyFile(state: GitState, fileId: string, newContent: string): GitState {
  const newWorkingDir = {
    files: state.workingDirectory.files.map(file => {
      if (file.id === fileId) {
        return {
          ...file,
          content: newContent,
          status: 'modified' as FileStatus,
          originalContent: file.originalContent || file.content,
        };
      }
      return file;
    }),
  };

  return {
    ...state,
    workingDirectory: newWorkingDir,
  };
}

export function stageFile(state: GitState, fileId: string): GitState {
  const file = state.workingDirectory.files.find(f => f.id === fileId);
  if (!file || file.status === 'committed') return state;

  const stagedFile: GitFile = {
    ...file,
    status: 'staged',
  };

  const existingIndex = state.stagingArea.files.findIndex(f => f.id === fileId);
  const newStagedFiles = existingIndex >= 0
    ? state.stagingArea.files.map((f, i) => i === existingIndex ? stagedFile : f)
    : [...state.stagingArea.files, stagedFile];

  const newWorkingFiles = state.workingDirectory.files.map(f =>
    f.id === fileId ? { ...f, status: 'staged' as FileStatus } : f
  );

  return {
    ...state,
    workingDirectory: { files: newWorkingFiles },
    stagingArea: { files: newStagedFiles },
  };
}

export function unstageFile(state: GitState, fileId: string): GitState {
  const stagedFile = state.stagingArea.files.find(f => f.id === fileId);
  if (!stagedFile) return state;

  const newStagedFiles = state.stagingArea.files.filter(f => f.id !== fileId);
  const newWorkingFiles = state.workingDirectory.files.map(f =>
    f.id === fileId ? { ...f, status: 'modified' as FileStatus } : f
  );

  return {
    ...state,
    workingDirectory: { files: newWorkingFiles },
    stagingArea: { files: newStagedFiles },
  };
}

export function createCommit(state: GitState, message: string): GitState {
  if (state.stagingArea.files.length === 0) return state;

  const currentBranch = state.repository.branches.find(b => b.name === state.repository.head);
  const parentSha = currentBranch?.sha || null;

  const newCommit: GitCommit = {
    type: 'commit',
    sha: generateFullSha(message + Date.now()),
    tree: generateFullSha('tree-' + message),
    parent: parentSha,
    author: { name: 'You', email: 'you@example.com', timestamp: Date.now() },
    committer: { name: 'You', email: 'you@example.com', timestamp: Date.now() },
    message,
    timestamp: Date.now(),
  };

  const newWorkingFiles = state.workingDirectory.files.map(f =>
    f.status === 'staged' ? { ...f, status: 'committed' as FileStatus, originalContent: undefined } : f
  );

  const newBranches = state.repository.branches.map(b =>
    b.name === state.repository.head ? { ...b, sha: newCommit.sha } : b
  );

  return {
    ...state,
    workingDirectory: { files: newWorkingFiles },
    stagingArea: { files: [] },
    repository: {
      ...state.repository,
      commits: [...state.repository.commits, newCommit],
      branches: newBranches,
    },
  };
}

export function createBranch(state: GitState, branchName: string): GitState {
  const currentBranch = state.repository.branches.find(b => b.name === state.repository.head);
  if (!currentBranch) return state;

  const newBranch: GitBranch = {
    name: branchName,
    sha: currentBranch.sha,
    isHead: false,
  };

  return {
    ...state,
    repository: {
      ...state.repository,
      branches: [...state.repository.branches, newBranch],
    },
  };
}

export function checkoutBranch(state: GitState, branchName: string): GitState {
  const branch = state.repository.branches.find(b => b.name === branchName);
  if (!branch) return state;

  const newBranches = state.repository.branches.map(b => ({
    ...b,
    isHead: b.name === branchName,
  }));

  return {
    ...state,
    repository: {
      ...state.repository,
      branches: newBranches,
      head: branchName,
    },
  };
}

export function resetHead(state: GitState, mode: ResetMode, targetSha: string): GitState {
  const targetCommit = state.repository.commits.find(c => c.sha === targetSha || c.sha.startsWith(targetSha));
  if (!targetCommit) return state;

  const newBranches = state.repository.branches.map(b =>
    b.name === state.repository.head ? { ...b, sha: targetCommit.sha } : b
  );

  let newWorkingDir = state.workingDirectory;
  let newStagingArea = state.stagingArea;

  switch (mode) {
    case 'soft':
      break;
    case 'mixed':
      newStagingArea = { files: [] };
      newWorkingDir = {
        files: state.workingDirectory.files.map(f =>
          f.status === 'staged' ? { ...f, status: 'modified' as FileStatus } : f
        ),
      };
      break;
    case 'hard':
      newStagingArea = { files: [] };
      newWorkingDir = {
        files: state.workingDirectory.files.map(f => ({
          ...f,
          status: 'committed' as FileStatus,
          content: f.originalContent || f.content,
          originalContent: undefined,
        })),
      };
      break;
  }

  return {
    ...state,
    workingDirectory: newWorkingDir,
    stagingArea: newStagingArea,
    repository: {
      ...state.repository,
      branches: newBranches,
    },
  };
}

export function getGitStatus(state: GitState): string[] {
  const lines: string[] = [];
  const currentBranch = state.repository.head;

  lines.push(`On branch ${currentBranch}`);
  lines.push('');

  const stagedFiles = state.stagingArea.files;
  const modifiedFiles = state.workingDirectory.files.filter(f => f.status === 'modified');
  const untrackedFiles = state.workingDirectory.files.filter(f => f.status === 'untracked');

  if (stagedFiles.length > 0) {
    lines.push('Changes to be committed:');
    lines.push('  (use "git restore --staged <file>..." to unstage)');
    stagedFiles.forEach(f => {
      lines.push(`        modified:   ${f.name}`);
    });
    lines.push('');
  }

  if (modifiedFiles.length > 0) {
    lines.push('Changes not staged for commit:');
    lines.push('  (use "git add <file>..." to update what will be committed)');
    modifiedFiles.forEach(f => {
      lines.push(`        modified:   ${f.name}`);
    });
    lines.push('');
  }

  if (untrackedFiles.length > 0) {
    lines.push('Untracked files:');
    lines.push('  (use "git add <file>..." to include in what will be committed)');
    untrackedFiles.forEach(f => {
      lines.push(`        ${f.name}`);
    });
    lines.push('');
  }

  if (stagedFiles.length === 0 && modifiedFiles.length === 0 && untrackedFiles.length === 0) {
    lines.push('nothing to commit, working tree clean');
  }

  return lines;
}

export function createReflogEntry(
  sha: string,
  previousSha: string,
  action: string,
  message: string
): ReflogEntry {
  return {
    sha,
    previousSha,
    action,
    message,
    timestamp: Date.now(),
  };
}
