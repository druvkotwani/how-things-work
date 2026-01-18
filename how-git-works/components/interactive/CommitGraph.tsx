'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, Plus, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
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
}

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
    { name: 'main', color: '#22c55e', commits: ['c1', 'c2', 'c3'], isHead: true },
  ]);

  const [selectedCommit, setSelectedCommit] = useState<string | null>(null);
  const [head, setHead] = useState('main');

  const createBranch = () => {
    const newBranchName = `feature-${branches.length}`;
    const currentBranch = branches.find(b => b.name === head);
    if (!currentBranch) return;

    const headCommit = commits.find(c => c.id === currentBranch.commits[currentBranch.commits.length - 1]);
    if (!headCommit) return;

    setBranches([
      ...branches.map(b => ({ ...b, isHead: false })),
      {
        name: newBranchName,
        color: '#3b82f6',
        commits: [headCommit.id],
        isHead: true,
      },
    ]);
    setHead(newBranchName);
  };

  const addCommit = () => {
    const currentBranch = branches.find(b => b.name === head);
    if (!currentBranch) return;

    const lastCommitId = currentBranch.commits[currentBranch.commits.length - 1];
    const lastCommit = commits.find(c => c.id === lastCommitId);
    if (!lastCommit) return;

    const newId = `c${commits.length + 1}`;
    const newSha = Math.random().toString(16).slice(2, 9);
    const messages = ['Update styles', 'Add tests', 'Refactor code', 'Update docs', 'Fix typo'];
    const newY = currentBranch.name === 'main' ? 150 : 80;

    const newCommit: Commit = {
      id: newId,
      sha: newSha,
      message: messages[Math.floor(Math.random() * messages.length)],
      x: lastCommit.x + 100,
      y: newY,
      branch: currentBranch.name,
      parent: lastCommitId,
    };

    setCommits([...commits, newCommit]);
    setBranches(branches.map(b =>
      b.name === head ? { ...b, commits: [...b.commits, newId] } : b
    ));
  };

  const checkoutBranch = (branchName: string) => {
    setBranches(branches.map(b => ({ ...b, isHead: b.name === branchName })));
    setHead(branchName);
  };

  const getBranchColor = (branchName: string) => {
    return branches.find(b => b.name === branchName)?.color || '#22c55e';
  };

  return (
    <div className="space-y-4">
      {showBranchControls && interactive && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={createBranch} size="sm" variant="default">
            <GitBranch className="w-4 h-4 mr-1" />
            New Branch
          </Button>
          <Button onClick={addCommit} size="sm" variant="primary">
            <Plus className="w-4 h-4 mr-1" />
            Add Commit
          </Button>
          <div className="flex items-center gap-2 ml-4">
            {branches.map(branch => (
              <button
                key={branch.name}
                onClick={() => interactive && checkoutBranch(branch.name)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-mono transition-all',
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

      <div className="relative border border-[#262626] rounded-lg bg-[#0a0a0a] overflow-hidden">
        <svg
          width="100%"
          height="240"
          viewBox={`0 0 ${Math.max(500, commits.length * 100 + 100)} 240`}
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
    </div>
  );
}
