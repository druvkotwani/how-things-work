'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { CommandInput } from '@/components/ui/CommandInput';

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
  const [activeTab, setActiveTab] = useState<MergeStrategy>('fast-forward');
  const [commandOutput, setCommandOutput] = useState<{ command: string; output: string[] }[]>([]);

  const handleMerge = (strategy: MergeStrategy): string => {
    if (mergedStates[strategy]) {
      return 'Already merged. Use reset to try again.';
    }
    setMergedStates({ ...mergedStates, [strategy]: true });
    if (strategy === 'fast-forward') {
      return 'Updating c2..c4\nFast-forward';
    } else if (strategy === 'merge-commit') {
      return 'Merge made by the \'ort\' strategy.';
    } else {
      return 'Successfully rebased and updated refs/heads/feature.';
    }
  };

  const handleReset = (strategy: MergeStrategy): string => {
    setMergedStates({ ...mergedStates, [strategy]: false });
    return 'Demo reset.';
  };

  const executeCommand = useCallback((input: string) => {
    const trimmed = input.trim();
    let output: string[] = [];

    if (trimmed === 'reset') {
      output = [handleReset(activeTab)];
    } else if (trimmed === 'git merge feature' || trimmed === 'git merge --ff feature') {
      if (activeTab === 'fast-forward') {
        output = handleMerge('fast-forward').split('\n');
      } else {
        output = handleMerge('merge-commit').split('\n');
      }
    } else if (trimmed === 'git merge --no-ff feature') {
      setActiveTab('merge-commit');
      output = handleMerge('merge-commit').split('\n');
    } else if (trimmed === 'git rebase main') {
      setActiveTab('rebase');
      output = handleMerge('rebase').split('\n');
    } else {
      output = [`command not found: ${trimmed.split(' ')[0]}`];
    }

    setCommandOutput(prev => [...prev.slice(-4), { command: input, output }]);
  }, [activeTab, mergedStates]);

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as MergeStrategy)}>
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
                  onClick={() => {
                    const result = handleMerge(strategy);
                    setCommandOutput(prev => [...prev.slice(-4), {
                      command: strategy === 'rebase' ? 'git rebase main' : 'git merge feature',
                      output: result.split('\n')
                    }]);
                  }}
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
                  onClick={() => {
                    handleReset(strategy);
                    setCommandOutput([]);
                  }}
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
          placeholder="git merge feature, git rebase main..."
          commands={[
            { command: 'git merge feature', description: 'Merge feature branch into main (fast-forward if possible)' },
            { command: 'git merge --no-ff feature', description: 'Merge with a merge commit (no fast-forward)' },
            { command: 'git rebase main', description: 'Rebase feature commits onto main (linear history)' },
            { command: 'reset', description: 'Reset demo to initial state' },
          ]}
        />
      </div>
    </div>
  );
}
