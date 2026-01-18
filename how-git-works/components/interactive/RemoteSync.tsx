'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cloud, Laptop, ArrowDown, ArrowUp, RefreshCw, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface Commit {
  id: string;
  sha: string;
  message: string;
  local: boolean;
  remote: boolean;
}

export function RemoteSync() {
  const [commits, setCommits] = useState<Commit[]>([
    { id: 'c1', sha: 'a1b2c3d', message: 'Initial commit', local: true, remote: true },
    { id: 'c2', sha: 'e4f5g6h', message: 'Add feature', local: true, remote: true },
    { id: 'c3', sha: 'i7j8k9l', message: 'Fix bug', local: true, remote: true },
  ]);

  const [animating, setAnimating] = useState<'fetch' | 'pull' | 'push' | null>(null);
  const [localHead, setLocalHead] = useState('c3');
  const [remoteHead, setRemoteHead] = useState('c3');

  const localCommits = commits.filter(c => c.local);
  const remoteCommits = commits.filter(c => c.remote);

  const addLocalCommit = () => {
    const newId = `c${commits.length + 1}`;
    const newSha = Math.random().toString(16).slice(2, 9);
    const messages = ['Update README', 'Add tests', 'Refactor', 'Fix typo', 'Add docs'];
    const newCommit: Commit = {
      id: newId,
      sha: newSha,
      message: messages[Math.floor(Math.random() * messages.length)],
      local: true,
      remote: false,
    };
    setCommits([...commits, newCommit]);
    setLocalHead(newId);
  };

  const addRemoteCommit = () => {
    const newId = `r${commits.length + 1}`;
    const newSha = Math.random().toString(16).slice(2, 9);
    const messages = ['Teammate update', 'CI fix', 'Deploy config', 'Hotfix'];
    const newCommit: Commit = {
      id: newId,
      sha: newSha,
      message: messages[Math.floor(Math.random() * messages.length)],
      local: false,
      remote: true,
    };
    setCommits([...commits, newCommit]);
    setRemoteHead(newId);
  };

  const handleFetch = async () => {
    setAnimating('fetch');
    await new Promise(r => setTimeout(r, 1000));
    setAnimating(null);
  };

  const handlePull = async () => {
    setAnimating('pull');
    await new Promise(r => setTimeout(r, 1000));
    setCommits(commits.map(c => ({ ...c, local: c.local || c.remote })));
    const remoteOnlyCommits = commits.filter(c => c.remote && !c.local);
    if (remoteOnlyCommits.length > 0) {
      setLocalHead(remoteOnlyCommits[remoteOnlyCommits.length - 1].id);
    }
    setAnimating(null);
  };

  const handlePush = async () => {
    setAnimating('push');
    await new Promise(r => setTimeout(r, 1000));
    setCommits(commits.map(c => ({ ...c, remote: c.remote || c.local })));
    const localOnlyCommits = commits.filter(c => c.local && !c.remote);
    if (localOnlyCommits.length > 0) {
      setRemoteHead(localOnlyCommits[localOnlyCommits.length - 1].id);
    }
    setAnimating(null);
  };

  const reset = () => {
    setCommits([
      { id: 'c1', sha: 'a1b2c3d', message: 'Initial commit', local: true, remote: true },
      { id: 'c2', sha: 'e4f5g6h', message: 'Add feature', local: true, remote: true },
      { id: 'c3', sha: 'i7j8k9l', message: 'Fix bug', local: true, remote: true },
    ]);
    setLocalHead('c3');
    setRemoteHead('c3');
    setAnimating(null);
  };

  const CommitNode = ({ commit, isHead, side }: { commit: Commit; isHead: boolean; side: 'local' | 'remote' }) => {
    const isLocalOnly = commit.local && !commit.remote;
    const isRemoteOnly = !commit.local && commit.remote;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          'flex items-center gap-2 p-2 rounded-lg border',
          isLocalOnly && 'border-[#22c55e] bg-[#22c55e]/10',
          isRemoteOnly && 'border-[#3b82f6] bg-[#3b82f6]/10',
          !isLocalOnly && !isRemoteOnly && 'border-[#262626] bg-[#111111]'
        )}
      >
        <div
          className={cn(
            'w-3 h-3 rounded-full',
            isLocalOnly && 'bg-[#22c55e]',
            isRemoteOnly && 'bg-[#3b82f6]',
            !isLocalOnly && !isRemoteOnly && 'bg-[#737373]'
          )}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#737373]">{commit.sha}</span>
            {isHead && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#eab308] text-[#0a0a0a] font-bold">
                {side === 'local' ? 'main' : 'origin/main'}
              </span>
            )}
          </div>
          <p className="text-sm text-[#e5e5e5] truncate">{commit.message}</p>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button onClick={addLocalCommit} size="sm" variant="default">
          <Plus className="w-4 h-4 mr-1" />
          Local Commit
        </Button>
        <Button onClick={addRemoteCommit} size="sm" variant="default">
          <Plus className="w-4 h-4 mr-1" />
          Remote Commit
        </Button>
        <div className="w-px h-8 bg-[#262626] mx-2" />
        <Button onClick={handleFetch} size="sm" variant="ghost" disabled={!!animating}>
          <RefreshCw className={cn('w-4 h-4 mr-1', animating === 'fetch' && 'animate-spin')} />
          Fetch
        </Button>
        <Button onClick={handlePull} size="sm" variant="ghost" disabled={!!animating}>
          <ArrowDown className={cn('w-4 h-4 mr-1', animating === 'pull' && 'animate-bounce')} />
          Pull
        </Button>
        <Button onClick={handlePush} size="sm" variant="primary" disabled={!!animating}>
          <ArrowUp className={cn('w-4 h-4 mr-1', animating === 'push' && 'animate-bounce')} />
          Push
        </Button>
        <Button onClick={reset} size="sm" variant="ghost">
          Reset
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Laptop className="w-5 h-5 text-[#22c55e]" />
            <h3 className="text-sm font-semibold text-white">Local Repository</h3>
          </div>
          <div className="min-h-[200px] p-3 rounded-lg border border-[#262626] bg-[#0a0a0a] space-y-2">
            <AnimatePresence>
              {localCommits.map(commit => (
                <CommitNode
                  key={commit.id}
                  commit={commit}
                  isHead={commit.id === localHead}
                  side="local"
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-[#3b82f6]" />
            <h3 className="text-sm font-semibold text-white">Remote Repository (origin)</h3>
          </div>
          <div className="min-h-[200px] p-3 rounded-lg border border-[#262626] bg-[#0a0a0a] space-y-2">
            <AnimatePresence>
              {remoteCommits.map(commit => (
                <CommitNode
                  key={commit.id}
                  commit={commit}
                  isHead={commit.id === remoteHead}
                  side="remote"
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {animating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none flex items-center justify-center z-50"
          >
            <motion.div
              animate={{
                x: animating === 'push' ? [0, 100] : animating === 'pull' ? [100, 0] : 0,
                y: animating === 'fetch' ? [0, 10, 0] : 0,
              }}
              transition={{ duration: 0.5, repeat: 1 }}
              className="w-4 h-4 rounded-full bg-[#22c55e]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
        <h4 className="text-sm font-semibold text-white mb-2">Legend</h4>
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#737373]" />
            <span className="text-[#a3a3a3]">Synced commits</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#22c55e]" />
            <span className="text-[#a3a3a3]">Local only (needs push)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#3b82f6]" />
            <span className="text-[#a3a3a3]">Remote only (needs pull)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
