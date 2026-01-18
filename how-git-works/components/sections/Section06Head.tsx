'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, AlertTriangle } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { Terminal, TerminalLine } from '@/components/ui/Terminal';
import { CommandInput } from '@/components/ui/CommandInput';
import { cn } from '@/lib/utils';

interface Branch {
  name: string;
  sha: string;
}

export function Section06Head() {
  const [branches] = useState<Branch[]>([
    { name: 'main', sha: 'a1b2c3d' },
    { name: 'feature', sha: 'e4f5g6h' },
    { name: 'bugfix', sha: 'i7j8k9l' },
  ]);

  const [head, setHead] = useState<{ type: 'branch' | 'detached'; value: string }>({
    type: 'branch',
    value: 'main',
  });
  const [commandOutput, setCommandOutput] = useState<{ command: string; output: string[] }[]>([]);

  const checkoutBranch = (branchName: string): string => {
    const branch = branches.find(b => b.name === branchName);
    if (!branch) {
      return `error: pathspec '${branchName}' did not match any branch`;
    }
    setHead({ type: 'branch', value: branchName });
    return `Switched to branch '${branchName}'`;
  };

  const detachHead = (sha: string): string => {
    const branch = branches.find(b => b.sha === sha);
    if (!branch) {
      return `error: reference '${sha}' not found`;
    }
    setHead({ type: 'detached', value: sha });
    return `Note: switching to '${sha}'.\n\nYou are in 'detached HEAD' state.`;
  };

  const executeCommand = useCallback((input: string) => {
    const trimmed = input.trim();
    let output: string[] = [];

    if (trimmed === 'reset') {
      setHead({ type: 'branch', value: 'main' });
      setCommandOutput([]);
      output = ['HEAD reset to main'];
    } else if (trimmed.startsWith('git checkout ')) {
      const target = trimmed.slice(13).trim();
      // Check if it's a branch name
      const branch = branches.find(b => b.name === target);
      if (branch) {
        output = [checkoutBranch(target)];
      } else {
        // Check if it's a SHA
        const bysha = branches.find(b => b.sha === target);
        if (bysha) {
          output = detachHead(target).split('\n');
        } else {
          output = [`error: pathspec '${target}' did not match any file(s) known to git`];
        }
      }
    } else if (trimmed.startsWith('git switch ')) {
      const target = trimmed.slice(11).trim();
      output = [checkoutBranch(target)];
    } else if (trimmed === 'cat .git/HEAD') {
      output = [getHeadContent()];
    } else {
      output = [`command not found: ${trimmed.split(' ')[0]}`];
    }

    setCommandOutput(prev => [...prev.slice(-4), { command: input, output }]);
  }, [branches]);

  const getHeadContent = () => {
    if (head.type === 'branch') {
      return `ref: refs/heads/${head.value}`;
    }
    return branches.find(b => b.sha === head.value)?.sha || head.value;
  };

  const currentBranch = branches.find(b => b.name === head.value);
  const currentSha = head.type === 'branch' ? currentBranch?.sha : head.value;

  return (
    <Section
      number="06"
      title="HEAD: Where You Are"
      description="HEAD is a special pointer that tells Git which commit you're currently working from. It usually points to a branch, but can also point directly to a commit (detached HEAD)."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
            <h4 className="text-sm font-semibold text-white mb-3">Current HEAD</h4>
            <div className="flex items-center gap-3 mb-4">
              <div
                className={cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  head.type === 'branch'
                    ? 'bg-[#eab308]/20 text-[#eab308]'
                    : 'bg-[#ef4444]/20 text-[#ef4444]'
                )}
              >
                {head.type === 'branch' ? (
                  <GitBranch className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className="text-sm text-white font-medium">
                  {head.type === 'branch' ? head.value : 'Detached HEAD'}
                </p>
                <p className="text-xs text-[#737373] font-mono">{currentSha}</p>
              </div>
            </div>

            <div className="p-3 rounded bg-[#0a0a0a] border border-[#262626]">
              <p className="text-xs text-[#737373] mb-1">.git/HEAD contains:</p>
              <pre className="font-mono text-sm text-[#22c55e]">{getHeadContent()}</pre>
            </div>
          </div>

          <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
            <h4 className="text-sm font-semibold text-white mb-3">Checkout</h4>
            <div className="space-y-2">
              {branches.map(branch => (
                <button
                  key={branch.name}
                  onClick={() => checkoutBranch(branch.name)}
                  className={cn(
                    'w-full p-3 rounded-lg border text-left transition-all flex items-center justify-between',
                    head.type === 'branch' && head.value === branch.name
                      ? 'border-[#22c55e] bg-[#22c55e]/10'
                      : 'border-[#262626] bg-[#0a0a0a] hover:border-[#404040]'
                  )}
                >
                  <div className="flex items-center gap-2">
                    <GitBranch
                      className={cn(
                        'w-4 h-4',
                        head.type === 'branch' && head.value === branch.name
                          ? 'text-[#22c55e]'
                          : 'text-[#737373]'
                      )}
                    />
                    <span className="text-sm text-[#e5e5e5]">{branch.name}</span>
                  </div>
                  <span className="font-mono text-xs text-[#737373]">{branch.sha}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {head.type === 'detached' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 border border-[#ef4444]/50 rounded-lg bg-[#ef4444]/10"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#ef4444] flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-[#ef4444] mb-1">Detached HEAD State</h4>
                  <p className="text-sm text-[#a3a3a3]">
                    HEAD points directly to a commit instead of a branch. Any commits you make won&apos;t belong to any branch
                    and could be lost when you checkout something else. Create a branch to save your work!
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
          <h4 className="text-sm font-semibold text-white mb-3">Simulate Detached HEAD</h4>
          <p className="text-sm text-[#a3a3a3] mb-3">
            Click a commit SHA to checkout directly (detach HEAD):
          </p>
          <div className="flex flex-wrap gap-2">
            {branches.map(branch => (
              <Button
                key={branch.sha}
                onClick={() => detachHead(branch.sha)}
                size="sm"
                variant={head.type === 'detached' && head.value === branch.sha ? 'danger' : 'ghost'}
              >
                <span className="font-mono">{branch.sha}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="border border-[#1a1a1a] rounded-lg bg-[#080808] overflow-hidden">
          <Terminal title="Understanding HEAD" showHeader={true} className="border-0">
            <TerminalLine command>cat .git/HEAD</TerminalLine>
            <TerminalLine>{getHeadContent()}</TerminalLine>
            <TerminalLine />
            {head.type === 'branch' && (
              <>
                <TerminalLine command>cat .git/refs/heads/{head.value}</TerminalLine>
                <TerminalLine>{currentSha}...</TerminalLine>
              </>
            )}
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
            placeholder="git checkout <branch>, git checkout <sha>..."
            commands={[
              { command: 'git checkout main', description: 'Switch HEAD to main branch' },
              { command: 'git checkout feature', description: 'Switch HEAD to feature branch' },
              { command: 'git checkout bugfix', description: 'Switch HEAD to bugfix branch' },
              { command: 'git checkout <sha>', description: 'Detach HEAD at a specific commit (e.g., a1b2c3d)' },
              { command: 'cat .git/HEAD', description: 'Show what HEAD currently points to' },
              { command: 'reset', description: 'Reset demo to initial state' },
            ]}
          />
        </div>
      </div>
    </Section>
  );
}
