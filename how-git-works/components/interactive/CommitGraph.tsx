'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, Plus, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CommandInput } from '@/components/ui/CommandInput';
import { cn } from '@/lib/utils';

interface Commit {
  id: string;
  sha: string;
  message: string;
  x: number;
  y: number;
  branch: string;
  parent?: string;
}

interface Branch {
  name: string;
  color: string;
  commits: string[];
  isHead: boolean;
  yPosition: number; // Unique y-position for each branch
}

// Color palette for branches
const BRANCH_COLORS = [
  '#22c55e', // green - main
  '#3b82f6', // blue
  '#f97316', // orange
  '#a855f7', // purple
  '#ec4899', // pink
  '#14b8a6', // teal
  '#eab308', // yellow
];

interface CommitGraphProps {
  showBranchControls?: boolean;
  showHeadPointer?: boolean;
  interactive?: boolean;
}

export function CommitGraph({
  showBranchControls = true,
  showHeadPointer = true,
  interactive = true,
}: CommitGraphProps) {
  const [commits, setCommits] = useState<Commit[]>([
    { id: 'c1', sha: 'a1b2c3d', message: 'Initial commit', x: 100, y: 150, branch: 'main' },
    { id: 'c2', sha: 'e4f5g6h', message: 'Add feature', x: 200, y: 150, branch: 'main', parent: 'c1' },
    { id: 'c3', sha: 'i7j8k9l', message: 'Fix bug', x: 300, y: 150, branch: 'main', parent: 'c2' },
  ]);

  const [branches, setBranches] = useState<Branch[]>([
    { name: 'main', color: '#22c55e', commits: ['c1', 'c2', 'c3'], isHead: true, yPosition: 150 },
  ]);

  const [selectedCommit, setSelectedCommit] = useState<string | null>(null);
  const [head, setHead] = useState('main');
  const [commandOutput, setCommandOutput] = useState<{ command: string; output: string[] }[]>([]);

  const createBranch = (name?: string): string => {
    const newBranchName = name || `feature-${branches.length}`;

    // Check if branch already exists
    if (branches.find(b => b.name === newBranchName)) {
      return `fatal: A branch named '${newBranchName}' already exists.`;
    }

    const currentBranch = branches.find(b => b.name === head);
    if (!currentBranch) return 'error: not on a branch';

    const headCommit = commits.find(c => c.id === currentBranch.commits[currentBranch.commits.length - 1]);
    if (!headCommit) return 'error: no commits yet';

    // Assign unique color and y-position for each branch
    const colorIndex = branches.length % BRANCH_COLORS.length;
    // Calculate unique y-position: alternate above and below main (150)
    const branchIndex = branches.length;
    const yOffset = 70 * Math.ceil(branchIndex / 2);
    const newY = branchIndex % 2 === 1 ? 150 - yOffset : 150 + yOffset;

    setBranches([
      ...branches.map(b => ({ ...b, isHead: false })),
      {
        name: newBranchName,
        color: BRANCH_COLORS[colorIndex],
        commits: [headCommit.id],
        isHead: true,
        yPosition: newY,
      },
    ]);
    setHead(newBranchName);
    return `Switched to a new branch '${newBranchName}'`;
  };

  const addCommit = (message?: string): string => {
    const currentBranch = branches.find(b => b.name === head);
    if (!currentBranch) return 'error: not on a branch';

    const lastCommitId = currentBranch.commits[currentBranch.commits.length - 1];
    const lastCommit = commits.find(c => c.id === lastCommitId);
    if (!lastCommit) return 'error: no parent commit';

    const newId = `c${commits.length + 1}`;
    const newSha = Math.random().toString(16).slice(2, 9);
    const messages = ['Update styles', 'Add tests', 'Refactor code', 'Update docs', 'Fix typo'];
    const commitMsg = message || messages[Math.floor(Math.random() * messages.length)];

    // Find the rightmost x position for this branch's commits
    const branchCommits = commits.filter(c => currentBranch.commits.includes(c.id));
    const maxX = Math.max(...branchCommits.map(c => c.x));

    const newCommit: Commit = {
      id: newId,
      sha: newSha,
      message: commitMsg,
      x: maxX + 100,
      y: currentBranch.yPosition,
      branch: currentBranch.name,
      parent: lastCommitId,
    };

    setCommits([...commits, newCommit]);
    setBranches(branches.map(b =>
      b.name === head ? { ...b, commits: [...b.commits, newId] } : b
    ));
    return `[${head} ${newSha}] ${commitMsg}`;
  };

  const checkoutBranch = (branchName: string): string => {
    const branch = branches.find(b => b.name === branchName);
    if (!branch) {
      return `error: pathspec '${branchName}' did not match any branch`;
    }
    setBranches(branches.map(b => ({ ...b, isHead: b.name === branchName })));
    setHead(branchName);
    return `Switched to branch '${branchName}'`;
  };

  const resetDemo = () => {
    setCommits([
      { id: 'c1', sha: 'a1b2c3d', message: 'Initial commit', x: 100, y: 150, branch: 'main' },
      { id: 'c2', sha: 'e4f5g6h', message: 'Add feature', x: 200, y: 150, branch: 'main', parent: 'c1' },
      { id: 'c3', sha: 'i7j8k9l', message: 'Fix bug', x: 300, y: 150, branch: 'main', parent: 'c2' },
    ]);
    setBranches([
      { name: 'main', color: '#22c55e', commits: ['c1', 'c2', 'c3'], isHead: true, yPosition: 150 },
    ]);
    setHead('main');
    setSelectedCommit(null);
    setCommandOutput([]);
  };

  const executeCommand = useCallback((input: string) => {
    const trimmed = input.trim();
    let output: string[] = [];

    if (trimmed === 'reset') {
      resetDemo();
      output = ['Demo reset to initial state.'];
    } else if (trimmed.startsWith('git branch ')) {
      const name = trimmed.slice(11).trim();
      if (name) {
        output = [createBranch(name)];
      } else {
        output = branches.map(b => `${b.isHead ? '* ' : '  '}${b.name}`);
      }
    } else if (trimmed === 'git branch') {
      output = branches.map(b => `${b.isHead ? '* ' : '  '}${b.name}`);
    } else if (trimmed.startsWith('git checkout ')) {
      const name = trimmed.slice(13).trim();
      if (name === '-b') {
        output = ['error: switch `b\' requires a value'];
      } else if (trimmed.includes('-b ')) {
        const newBranchName = trimmed.split('-b ')[1]?.trim();
        if (newBranchName) {
          output = [createBranch(newBranchName)];
        }
      } else {
        output = [checkoutBranch(name)];
      }
    } else if (trimmed.startsWith('git switch ')) {
      const name = trimmed.slice(11).trim();
      if (name.startsWith('-c ')) {
        const newBranchName = name.slice(3).trim();
        output = [createBranch(newBranchName)];
      } else {
        output = [checkoutBranch(name)];
      }
    } else if (trimmed.match(/^git commit/)) {
      const messageMatch = trimmed.match(/-m\s+["'](.+?)["']/);
      const message = messageMatch ? messageMatch[1] : undefined;
      output = [addCommit(message)];
    } else {
      output = [`command not found: ${trimmed.split(' ')[0]}`];
    }

    setCommandOutput(prev => [...prev.slice(-4), { command: input, output }]);
  }, [branches, head]);

  const getBranchColor = (branchName: string) => {
    return branches.find(b => b.name === branchName)?.color || '#22c55e';
  };

  return (
    <div className="space-y-4">
      {showBranchControls && interactive && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => createBranch()} size="sm" variant="default">
            <GitBranch className="w-4 h-4 mr-1" />
            New Branch
          </Button>
          <Button onClick={() => addCommit()} size="sm" variant="primary">
            <Plus className="w-4 h-4 mr-1" />
            Add Commit
          </Button>
          <div className="flex items-center gap-2 ml-4 overflow-x-auto max-w-[400px] py-2 px-1 scrollbar-thin">
            {branches.map(branch => (
              <button
                key={branch.name}
                onClick={() => interactive && checkoutBranch(branch.name)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-mono transition-all flex-shrink-0',
                  branch.isHead
                    ? 'ring-2 ring-offset-2 ring-offset-[#0a0a0a]'
                    : 'opacity-60 hover:opacity-100'
                )}
                style={{
                  backgroundColor: branch.color + '20',
                  color: branch.color,
                  borderColor: branch.color,
                  ...(branch.isHead && { ringColor: branch.color }),
                }}
              >
                {branch.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="relative border border-[#262626] rounded-lg bg-[#0a0a0a] overflow-hidden z-0">
        <svg
          width="100%"
          height={Math.max(240, branches.length * 80 + 100)}
          viewBox={`0 0 ${Math.max(500, commits.length * 100 + 100)} ${Math.max(240, branches.length * 80 + 100)}`}
          className="min-w-full"
        >
          {commits.map(commit => {
            if (!commit.parent) return null;
            const parentCommit = commits.find(c => c.id === commit.parent);
            if (!parentCommit) return null;

            const isSameBranch = parentCommit.branch === commit.branch;

            return (
              <motion.path
                key={`line-${commit.id}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5 }}
                d={
                  isSameBranch
                    ? `M ${parentCommit.x} ${parentCommit.y} L ${commit.x} ${commit.y}`
                    : `M ${parentCommit.x} ${parentCommit.y}
                       C ${parentCommit.x + 50} ${parentCommit.y},
                         ${commit.x - 50} ${commit.y},
                         ${commit.x} ${commit.y}`
                }
                stroke={getBranchColor(commit.branch)}
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
            );
          })}

          <AnimatePresence>
            {commits.map(commit => (
              <motion.g
                key={commit.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <circle
                  cx={commit.x}
                  cy={commit.y}
                  r={selectedCommit === commit.id ? 18 : 14}
                  fill={getBranchColor(commit.branch)}
                  className={cn(
                    'cursor-pointer transition-all',
                    interactive && 'hover:opacity-80'
                  )}
                  onClick={() => interactive && setSelectedCommit(
                    selectedCommit === commit.id ? null : commit.id
                  )}
                />
                <text
                  x={commit.x}
                  y={commit.y + 35}
                  textAnchor="middle"
                  className="fill-[#737373] text-xs font-mono"
                >
                  {commit.sha}
                </text>
              </motion.g>
            ))}
          </AnimatePresence>

          {showHeadPointer && (
            <motion.g
              initial={false}
              animate={{
                x: commits.find(c => {
                  const currentBranch = branches.find(b => b.isHead);
                  return currentBranch && c.id === currentBranch.commits[currentBranch.commits.length - 1];
                })?.x || 0,
                y: commits.find(c => {
                  const currentBranch = branches.find(b => b.isHead);
                  return currentBranch && c.id === currentBranch.commits[currentBranch.commits.length - 1];
                })?.y || 0,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <rect
                x={-25}
                y={-55}
                width="50"
                height="22"
                rx="4"
                fill="#eab308"
              />
              <text
                x={0}
                y={-40}
                textAnchor="middle"
                className="fill-[#0a0a0a] text-xs font-bold font-mono"
              >
                HEAD
              </text>
              <line
                x1={0}
                y1={-33}
                x2={0}
                y2={-18}
                stroke="#eab308"
                strokeWidth="2"
              />
            </motion.g>
          )}
        </svg>
      </div>

      <AnimatePresence>
        {selectedCommit && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
              <div className="flex items-center gap-2 mb-2">
                <ChevronRight className="w-4 h-4 text-[#22c55e]" />
                <span className="font-mono text-sm text-[#22c55e]">
                  {commits.find(c => c.id === selectedCommit)?.sha}
                </span>
              </div>
              <p className="text-[#e5e5e5]">
                {commits.find(c => c.id === selectedCommit)?.message}
              </p>
              <p className="text-xs text-[#737373] mt-2">
                Branch: {commits.find(c => c.id === selectedCommit)?.branch}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {interactive && (
        <div className="border border-[#1a1a1a] rounded-lg bg-[#080808] overflow-hidden">
          {commandOutput.length > 0 && (
            <div className="px-4 py-2 bg-[#080808] text-sm font-mono">
              {commandOutput.map((entry, i) => (
                <div key={i} className="mb-2">
                  <div className="flex gap-2">
                    <span className="text-[#22c55e]">$</span>
                    <span className="text-[#e0e0e0]">{entry.command}</span>
                  </div>
                  {entry.output.map((line, j) => (
                    <div key={j} className="text-[#888] pl-4">{line}</div>
                  ))}
                </div>
              ))}
            </div>
          )}
          <CommandInput
            onExecute={executeCommand}
            placeholder="git branch, git checkout, git commit..."
            commands={[
              { command: 'git branch <name>', description: 'Create a new branch at current commit' },
              { command: 'git branch', description: 'List all branches' },
              { command: 'git checkout <branch>', description: 'Switch to an existing branch' },
              { command: 'git checkout -b <name>', description: 'Create and switch to a new branch' },
              { command: 'git switch <branch>', description: 'Switch to an existing branch' },
              { command: 'git switch -c <name>', description: 'Create and switch to a new branch' },
              { command: 'git commit -m "message"', description: 'Create a new commit on current branch' },
              { command: 'reset', description: 'Reset demo to initial state' },
            ]}
          />
        </div>
      )}
    </div>
  );
}
