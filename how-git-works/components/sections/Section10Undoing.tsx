'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, AlertTriangle, History } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { Terminal, TerminalLine } from '@/components/ui/Terminal';
import { CommandInput } from '@/components/ui/CommandInput';
import { cn } from '@/lib/utils';

type ResetMode = 'soft' | 'mixed' | 'hard';

interface CommitState {
  id: string;
  sha: string;
  message: string;
}

interface State {
  commits: CommitState[];
  head: number;
  staged: string[];
  working: string[];
}

const initialState: State = {
  commits: [
    { id: 'c1', sha: 'a1b2c3d', message: 'Initial commit' },
    { id: 'c2', sha: 'e4f5g6h', message: 'Add feature' },
    { id: 'c3', sha: 'i7j8k9l', message: 'Fix bug' },
  ],
  head: 2,
  staged: [],
  working: [],
};

const resetDescriptions: Record<ResetMode, { description: string; changes: string; color: string }> = {
  soft: {
    description: 'Moves HEAD but keeps changes staged',
    changes: 'Changes stay in staging area, ready to commit',
    color: '#22c55e',
  },
  mixed: {
    description: 'Moves HEAD and unstages changes (default)',
    changes: 'Changes moved to working directory',
    color: '#eab308',
  },
  hard: {
    description: 'Moves HEAD and discards all changes',
    changes: 'All changes are permanently deleted!',
    color: '#ef4444',
  },
};

export function Section10Undoing() {
  const [state, setState] = useState<State>(initialState);
  const [reflog, setReflog] = useState<{ sha: string; action: string }[]>([]);
  const [lastReset, setLastReset] = useState<ResetMode | null>(null);

  const reset = (mode: ResetMode, targetIndex: number) => {
    const currentSha = state.commits[state.head].sha;
    const targetSha = state.commits[targetIndex].sha;

    const newReflog = [
      { sha: currentSha, action: `reset: moving to ${targetSha}` },
      ...reflog,
    ].slice(0, 5);
    setReflog(newReflog);

    let newState: State;

    switch (mode) {
      case 'soft':
        newState = {
          ...state,
          head: targetIndex,
          staged: [...state.staged, ...state.commits.slice(targetIndex + 1, state.head + 1).map(c => c.message)],
        };
        break;
      case 'mixed':
        newState = {
          ...state,
          head: targetIndex,
          staged: [],
          working: [...state.working, ...state.commits.slice(targetIndex + 1, state.head + 1).map(c => c.message)],
        };
        break;
      case 'hard':
        newState = {
          ...state,
          head: targetIndex,
          staged: [],
          working: [],
        };
        break;
    }

    setState(newState);
    setLastReset(mode);
  };

  const [commandOutput, setCommandOutput] = useState<{ command: string; output: string[] }[]>([]);

  const restore = () => {
    setState(initialState);
    setReflog([]);
    setLastReset(null);
    setCommandOutput([]);
  };

  const executeCommand = useCallback((input: string) => {
    const trimmed = input.trim();
    let output: string[] = [];

    if (trimmed === 'reset' || trimmed === 'restore') {
      restore();
      output = ['Demo restored to initial state.'];
    } else if (trimmed.match(/^git reset --soft/)) {
      if (state.head === 0) {
        output = ['Already at initial commit.'];
      } else {
        reset('soft', 0);
        output = ['HEAD is now at a1b2c3d Initial commit', 'Changes staged for commit.'];
      }
    } else if (trimmed.match(/^git reset --mixed/) || trimmed === 'git reset HEAD~1' || trimmed === 'git reset HEAD~2') {
      if (state.head === 0) {
        output = ['Already at initial commit.'];
      } else {
        reset('mixed', 0);
        output = ['Unstaged changes after reset:', 'M\tAdd feature', 'M\tFix bug'];
      }
    } else if (trimmed.match(/^git reset --hard/)) {
      if (state.head === 0) {
        output = ['Already at initial commit.'];
      } else {
        reset('hard', 0);
        output = ['HEAD is now at a1b2c3d Initial commit'];
      }
    } else if (trimmed === 'git reflog') {
      if (reflog.length > 0) {
        output = reflog.map((entry, i) => `${entry.sha} HEAD@{${i}}: ${entry.action}`);
      } else {
        output = ['No reflog entries yet.'];
      }
    } else {
      output = [`command not found: ${trimmed.split(' ')[0]}`];
    }

    setCommandOutput(prev => [...prev.slice(-4), { command: input, output }]);
  }, [state, reflog]);

  return (
    <Section
      number="10"
      title="Undoing Things"
      description="Git provides multiple ways to undo changes: reset moves HEAD, revert creates new commits, and reflog helps recover 'lost' commits."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {(['soft', 'mixed', 'hard'] as ResetMode[]).map(mode => (
            <div
              key={mode}
              className="p-4 border rounded-lg bg-[#111111]"
              style={{ borderColor: resetDescriptions[mode].color + '40' }}
            >
              <div className="flex items-center gap-2 mb-2">
                <code
                  className="font-mono text-sm"
                  style={{ color: resetDescriptions[mode].color }}
                >
                  --{mode}
                </code>
                {mode === 'hard' && (
                  <AlertTriangle className="w-4 h-4 text-[#ef4444]" />
                )}
              </div>
              <p className="text-xs text-[#a3a3a3] mb-2">
                {resetDescriptions[mode].description}
              </p>
              <p className="text-xs text-[#737373]">
                {resetDescriptions[mode].changes}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
            <h4 className="text-sm font-semibold text-white mb-3">Commit History</h4>
            <div className="space-y-2 mb-4">
              {state.commits.map((commit, i) => (
                <div
                  key={commit.id}
                  className={cn(
                    'p-3 rounded-lg border flex items-center justify-between',
                    i === state.head
                      ? 'border-[#22c55e] bg-[#22c55e]/10'
                      : i > state.head
                      ? 'border-[#262626]/50 bg-[#0a0a0a] opacity-50'
                      : 'border-[#262626] bg-[#0a0a0a]'
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        'w-3 h-3 rounded-full',
                        i === state.head ? 'bg-[#22c55e]' : 'bg-[#404040]'
                      )}
                    />
                    <span className="font-mono text-xs text-[#737373]">{commit.sha}</span>
                    <span className="text-sm text-[#e5e5e5]">{commit.message}</span>
                  </div>
                  {i === state.head && (
                    <span className="text-xs px-2 py-0.5 rounded bg-[#eab308] text-[#0a0a0a] font-bold">
                      HEAD
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-[#737373]">Reset to c1:</span>
              {(['soft', 'mixed', 'hard'] as ResetMode[]).map(mode => (
                <Button
                  key={mode}
                  onClick={() => reset(mode, 0)}
                  size="sm"
                  variant={mode === 'hard' ? 'danger' : 'ghost'}
                  disabled={state.head === 0}
                >
                  --{mode}
                </Button>
              ))}
              <Button onClick={restore} size="sm" variant="ghost">
                <RotateCcw className="w-3 h-3 mr-1" />
                Restore
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
              <h4 className="text-sm font-semibold text-white mb-3">Working Directory</h4>
              <div className="min-h-[60px]">
                {state.working.length > 0 ? (
                  <div className="space-y-1">
                    {state.working.map((change, i) => (
                      <div key={i} className="text-sm text-[#f97316] font-mono">
                        M {change}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#525252]">Clean</p>
                )}
              </div>
            </div>

            <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
              <h4 className="text-sm font-semibold text-white mb-3">Staging Area</h4>
              <div className="min-h-[60px]">
                {state.staged.length > 0 ? (
                  <div className="space-y-1">
                    {state.staged.map((change, i) => (
                      <div key={i} className="text-sm text-[#22c55e] font-mono">
                        M {change}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#525252]">Empty</p>
                )}
              </div>
            </div>

            <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
              <div className="flex items-center gap-2 mb-3">
                <History className="w-4 h-4 text-[#22c55e]" />
                <h4 className="text-sm font-semibold text-white">Reflog</h4>
              </div>
              <div className="min-h-[60px]">
                {reflog.length > 0 ? (
                  <div className="space-y-1 font-mono text-xs">
                    {reflog.map((entry, i) => (
                      <div key={i} className="text-[#a3a3a3]">
                        <span className="text-[#22c55e]">{entry.sha}</span>
                        <span className="text-[#737373]"> {entry.action}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#525252]">No history yet</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {lastReset === 'hard' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 border border-[#22c55e]/50 rounded-lg bg-[#22c55e]/10"
            >
              <h4 className="text-sm font-semibold text-[#22c55e] mb-2">Nothing is Truly Lost</h4>
              <p className="text-sm text-[#a3a3a3]">
                Even after <code className="px-1 py-0.5 bg-[#262626] rounded text-[#ef4444] font-mono text-xs">git reset --hard</code>,
                you can recover commits using <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">git reflog</code>.
                Git keeps orphaned commits for about 30 days before garbage collection.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="border border-[#1a1a1a] rounded-lg bg-[#080808] overflow-hidden">
          <Terminal title="Recovery commands" showHeader={true} className="border-0">
            <TerminalLine command>git reflog</TerminalLine>
            <TerminalLine>a1b2c3d HEAD@{`{0}`}: reset: moving to a1b2c3d</TerminalLine>
            <TerminalLine>i7j8k9l HEAD@{`{1}`}: commit: Fix bug</TerminalLine>
            <TerminalLine />
            <TerminalLine command>git reset --hard HEAD@{`{1}`}</TerminalLine>
            <TerminalLine># Recovers the &quot;lost&quot; commits!</TerminalLine>
          </Terminal>

          {commandOutput.length > 0 && (
            <div className="px-4 py-2 border-t border-[#1a1a1a] bg-[#080808] text-sm font-mono">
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
            placeholder="git reset --soft, git reset --hard, git reflog..."
            commands={[
              { command: 'git reset --soft HEAD~1', description: 'Move HEAD back, keep changes staged' },
              { command: 'git reset --mixed HEAD~1', description: 'Move HEAD back, unstage changes (default)' },
              { command: 'git reset --hard HEAD~1', description: 'Move HEAD back, discard all changes (dangerous!)' },
              { command: 'git reflog', description: 'Show history of HEAD movements (recovery tool)' },
              { command: 'reset', description: 'Reset demo to initial state' },
            ]}
          />
        </div>
      </div>
    </Section>
  );
}
