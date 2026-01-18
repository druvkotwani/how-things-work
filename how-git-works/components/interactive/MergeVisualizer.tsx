'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';

type MergeStrategy = 'fast-forward' | 'merge-commit' | 'rebase';

interface Commit {
  id: string;
  x: number;
  y: number;
  label: string;
  branch: 'main' | 'feature';
}

const initialCommits: Record<MergeStrategy, Commit[]> = {
  'fast-forward': [
    { id: 'c1', x: 80, y: 120, label: 'C1', branch: 'main' },
    { id: 'c2', x: 160, y: 120, label: 'C2', branch: 'main' },
    { id: 'c3', x: 240, y: 120, label: 'C3', branch: 'feature' },
    { id: 'c4', x: 320, y: 120, label: 'C4', branch: 'feature' },
  ],
  'merge-commit': [
    { id: 'c1', x: 80, y: 120, label: 'C1', branch: 'main' },
    { id: 'c2', x: 160, y: 120, label: 'C2', branch: 'main' },
    { id: 'c3', x: 240, y: 60, label: 'C3', branch: 'feature' },
    { id: 'c4', x: 320, y: 60, label: 'C4', branch: 'feature' },
    { id: 'c5', x: 240, y: 180, label: 'C5', branch: 'main' },
  ],
  'rebase': [
    { id: 'c1', x: 80, y: 120, label: 'C1', branch: 'main' },
    { id: 'c2', x: 160, y: 120, label: 'C2', branch: 'main' },
    { id: 'c3', x: 240, y: 60, label: 'C3', branch: 'feature' },
    { id: 'c4', x: 320, y: 60, label: 'C4', branch: 'feature' },
    { id: 'c5', x: 240, y: 180, label: 'C5', branch: 'main' },
  ],
};

const mergedCommits: Record<MergeStrategy, Commit[]> = {
  'fast-forward': [
    { id: 'c1', x: 80, y: 120, label: 'C1', branch: 'main' },
    { id: 'c2', x: 160, y: 120, label: 'C2', branch: 'main' },
    { id: 'c3', x: 240, y: 120, label: 'C3', branch: 'main' },
    { id: 'c4', x: 320, y: 120, label: 'C4', branch: 'main' },
  ],
  'merge-commit': [
    { id: 'c1', x: 80, y: 120, label: 'C1', branch: 'main' },
    { id: 'c2', x: 160, y: 120, label: 'C2', branch: 'main' },
    { id: 'c3', x: 240, y: 60, label: 'C3', branch: 'feature' },
    { id: 'c4', x: 320, y: 60, label: 'C4', branch: 'feature' },
    { id: 'c5', x: 240, y: 180, label: 'C5', branch: 'main' },
    { id: 'm1', x: 400, y: 120, label: 'M', branch: 'main' },
  ],
  'rebase': [
    { id: 'c1', x: 80, y: 120, label: 'C1', branch: 'main' },
    { id: 'c2', x: 160, y: 120, label: 'C2', branch: 'main' },
    { id: 'c5', x: 240, y: 120, label: 'C5', branch: 'main' },
    { id: 'c3r', x: 320, y: 120, label: "C3'", branch: 'main' },
    { id: 'c4r', x: 400, y: 120, label: "C4'", branch: 'main' },
  ],
};

const descriptions: Record<MergeStrategy, { title: string; description: string }> = {
  'fast-forward': {
    title: 'Fast-Forward Merge',
    description: 'When main has no new commits, Git simply moves the pointer forward. No merge commit needed.',
  },
  'merge-commit': {
    title: 'Merge Commit',
    description: 'Creates a new commit that has two parents, preserving the history of both branches.',
  },
  'rebase': {
    title: 'Rebase',
    description: 'Rewrites feature commits on top of main, creating a linear history. Original commits are replaced.',
  },
};

function MergeGraph({ strategy, merged }: { strategy: MergeStrategy; merged: boolean }) {
  const commits = merged ? mergedCommits[strategy] : initialCommits[strategy];
  const branchColors = { main: '#22c55e', feature: '#3b82f6' };

  const getLines = () => {
    const lines: { from: Commit; to: Commit; isMerge?: boolean }[] = [];

    if (strategy === 'fast-forward') {
      for (let i = 0; i < commits.length - 1; i++) {
        lines.push({ from: commits[i], to: commits[i + 1] });
      }
    } else if (strategy === 'merge-commit') {
      if (merged) {
        lines.push({ from: commits[0], to: commits[1] });
        lines.push({ from: commits[1], to: commits[2] });
        lines.push({ from: commits[2], to: commits[3] });
        lines.push({ from: commits[1], to: commits[4] });
        lines.push({ from: commits[3], to: commits[5], isMerge: true });
        lines.push({ from: commits[4], to: commits[5], isMerge: true });
      } else {
        lines.push({ from: commits[0], to: commits[1] });
        lines.push({ from: commits[1], to: commits[2] });
        lines.push({ from: commits[2], to: commits[3] });
        lines.push({ from: commits[1], to: commits[4] });
      }
    } else if (strategy === 'rebase') {
      if (merged) {
        for (let i = 0; i < commits.length - 1; i++) {
          lines.push({ from: commits[i], to: commits[i + 1] });
        }
      } else {
        lines.push({ from: commits[0], to: commits[1] });
        lines.push({ from: commits[1], to: commits[2] });
        lines.push({ from: commits[2], to: commits[3] });
        lines.push({ from: commits[1], to: commits[4] });
      }
    }

    return lines;
  };

  return (
    <svg width="100%" height="240" viewBox="0 0 500 240" className="min-w-full">
      {getLines().map((line, i) => (
        <motion.line
          key={`line-${i}`}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
          x1={line.from.x}
          y1={line.from.y}
          x2={line.to.x}
          y2={line.to.y}
          stroke={line.isMerge ? '#eab308' : branchColors[line.to.branch]}
          strokeWidth="2"
          strokeDasharray={line.isMerge ? '4 4' : undefined}
        />
      ))}

      <AnimatePresence>
        {commits.map((commit, i) => (
          <motion.g
            key={commit.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', delay: i * 0.1 }}
          >
            <circle
              cx={commit.x}
              cy={commit.y}
              r={16}
              fill={branchColors[commit.branch]}
            />
            <text
              x={commit.x}
              y={commit.y + 4}
              textAnchor="middle"
              className="fill-[#0a0a0a] text-xs font-bold font-mono"
            >
              {commit.label}
            </text>
          </motion.g>
        ))}
      </AnimatePresence>

      {!merged && strategy !== 'fast-forward' && (
        <>
          <text x="320" y="30" className="fill-[#3b82f6] text-xs font-mono">feature</text>
          <text x="240" y="220" className="fill-[#22c55e] text-xs font-mono">main</text>
        </>
      )}
      {merged && (
        <text x="400" y="150" className="fill-[#22c55e] text-xs font-mono">main</text>
      )}
      {!merged && strategy === 'fast-forward' && (
        <>
          <text x="160" y="90" className="fill-[#22c55e] text-xs font-mono">main</text>
          <text x="320" y="90" className="fill-[#3b82f6] text-xs font-mono">feature</text>
        </>
      )}
    </svg>
  );
}

export function MergeVisualizer() {
  const [mergedStates, setMergedStates] = useState<Record<MergeStrategy, boolean>>({
    'fast-forward': false,
    'merge-commit': false,
    'rebase': false,
  });

  const handleMerge = (strategy: MergeStrategy) => {
    setMergedStates({ ...mergedStates, [strategy]: true });
  };

  const handleReset = (strategy: MergeStrategy) => {
    setMergedStates({ ...mergedStates, [strategy]: false });
  };

  return (
    <Tabs defaultValue="fast-forward">
      <TabsList aria-label="Merge strategy options">
        <TabsTrigger value="fast-forward" aria-label="Fast-Forward merge strategy tab">Fast-Forward</TabsTrigger>
        <TabsTrigger value="merge-commit" aria-label="Merge Commit strategy tab">Merge Commit</TabsTrigger>
        <TabsTrigger value="rebase" aria-label="Rebase strategy tab">Rebase</TabsTrigger>
      </TabsList>

      {(['fast-forward', 'merge-commit', 'rebase'] as MergeStrategy[]).map(strategy => (
        <TabsContent key={strategy} value={strategy}>
          <div className="space-y-4">
            <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
              <h4 className="text-white font-semibold mb-1">{descriptions[strategy].title}</h4>
              <p className="text-[#a3a3a3] text-sm">{descriptions[strategy].description}</p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => handleMerge(strategy)}
                size="sm"
                variant="primary"
                disabled={mergedStates[strategy]}
                aria-label={`Apply ${descriptions[strategy].title}`}
              >
                <Play className="w-4 h-4 mr-1" />
                {strategy === 'fast-forward' && 'Apply Fast-Forward'}
                {strategy === 'merge-commit' && 'Apply Merge'}
                {strategy === 'rebase' && 'Apply Rebase'}
              </Button>
              <Button
                onClick={() => handleReset(strategy)}
                size="sm"
                variant="ghost"
                disabled={!mergedStates[strategy]}
                aria-label={`Reset ${descriptions[strategy].title} demo`}
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Reset
              </Button>
            </div>

            <div className="border border-[#262626] rounded-lg bg-[#0a0a0a] overflow-hidden">
              <MergeGraph strategy={strategy} merged={mergedStates[strategy]} />
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
