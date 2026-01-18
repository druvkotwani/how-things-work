'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, AlertTriangle } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { Terminal, TerminalLine } from '@/components/ui/Terminal';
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

  const checkoutBranch = (branchName: string) => {
    setHead({ type: 'branch', value: branchName });
  };

  const detachHead = (sha: string) => {
    setHead({ type: 'detached', value: sha });
  };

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

        <Terminal title="Understanding HEAD">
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
      </div>
    </Section>
  );
}
