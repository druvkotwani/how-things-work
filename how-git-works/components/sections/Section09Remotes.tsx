'use client';

import { Section } from '@/components/layout/Section';
import { RemoteSync } from '@/components/interactive/RemoteSync';
import { Terminal, TerminalLine } from '@/components/ui/Terminal';

export function Section09Remotes() {
  return (
    <Section
      number="09"
      title="Remotes & Collaboration"
      description="Remotes are just URLs to other Git repositories. Understanding fetch, pull, and push is key to collaborating with others."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            {
              command: 'git fetch',
              color: '#3b82f6',
              description: 'Downloads commits from remote but doesn\'t merge. Updates origin/main but not your main.',
            },
            {
              command: 'git pull',
              color: '#22c55e',
              description: 'Fetch + merge in one step. Gets remote changes and integrates them into your current branch.',
            },
            {
              command: 'git push',
              color: '#f97316',
              description: 'Uploads your commits to the remote. Updates the remote branch to match your local branch.',
            },
          ].map(item => (
            <div
              key={item.command}
              className="p-4 border rounded-lg bg-[#111111]"
              style={{ borderColor: item.color + '40' }}
            >
              <code
                className="font-mono text-sm block mb-2"
                style={{ color: item.color }}
              >
                {item.command}
              </code>
              <p className="text-xs text-[#a3a3a3]">{item.description}</p>
            </div>
          ))}
        </div>

        <RemoteSync />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
            <h4 className="text-sm font-semibold text-white mb-3">Tracking Branches</h4>
            <p className="text-sm text-[#a3a3a3] mb-3">
              <code className="px-1 py-0.5 bg-[#262626] rounded text-[#3b82f6] font-mono text-xs">origin/main</code> is
              a tracking branch - it shows where <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">main</code> was
              on the remote last time you fetched.
            </p>
            <Terminal showHeader={false}>
              <TerminalLine command>git branch -vv</TerminalLine>
              <TerminalLine>* main a1b2c3d [origin/main] Latest commit</TerminalLine>
            </Terminal>
          </div>

          <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
            <h4 className="text-sm font-semibold text-white mb-3">Multiple Remotes</h4>
            <p className="text-sm text-[#a3a3a3] mb-3">
              You can have multiple remotes. Common pattern: <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">origin</code> for
              your fork, <code className="px-1 py-0.5 bg-[#262626] rounded text-[#3b82f6] font-mono text-xs">upstream</code> for the original repo.
            </p>
            <Terminal showHeader={false}>
              <TerminalLine command>git remote -v</TerminalLine>
              <TerminalLine>origin   git@github.com:you/repo.git (fetch)</TerminalLine>
              <TerminalLine>upstream git@github.com:org/repo.git (fetch)</TerminalLine>
            </Terminal>
          </div>
        </div>

        <div className="p-4 border border-[#eab308]/30 rounded-lg bg-[#eab308]/5">
          <h4 className="text-sm font-semibold text-[#eab308] mb-2">Fetch vs Pull</h4>
          <p className="text-sm text-[#a3a3a3]">
            <code className="px-1 py-0.5 bg-[#262626] rounded text-[#eab308] font-mono text-xs">git fetch</code> is always safe -
            it only downloads. Use it when you want to see what&apos;s changed before integrating.
            <code className="px-1 py-0.5 bg-[#262626] rounded text-[#eab308] font-mono text-xs ml-1">git pull</code> immediately
            merges, which could cause conflicts.
          </p>
        </div>
      </div>
    </Section>
  );
}
