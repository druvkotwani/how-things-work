'use client';

import { Section } from '@/components/layout/Section';
import { CommitGraph } from '@/components/interactive/CommitGraph';
import { Terminal, TerminalLine } from '@/components/ui/Terminal';

export function Section05Branches() {
  return (
    <Section
      number="05"
      title="Branches Are Just Pointers"
      description="A branch in Git is simply a reference pointing to a commit SHA. Often stored as a small file in .git/refs, or packed for efficiency. This makes branches incredibly lightweight."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
            <h4 className="text-sm font-semibold text-white mb-2">What a branch really is</h4>
            <p className="text-sm text-[#a3a3a3] mb-3">
              Open <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">.git/refs/heads/main</code> and you&apos;ll see just a SHA:
            </p>
            <pre className="p-3 rounded bg-[#0a0a0a] font-mono text-xs text-[#22c55e]">
              a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0
            </pre>
          </div>

          <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
            <h4 className="text-sm font-semibold text-white mb-2">Creating a branch</h4>
            <p className="text-sm text-[#a3a3a3] mb-3">
              When you run <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">git branch feature</code>, Git just creates a new file:
            </p>
            <Terminal showHeader={false}>
              <TerminalLine command>git branch feature</TerminalLine>
              <TerminalLine># Creates .git/refs/heads/feature</TerminalLine>
              <TerminalLine># Contains the same SHA as current HEAD</TerminalLine>
            </Terminal>
          </div>
        </div>

        <CommitGraph showBranchControls={true} showHeadPointer={true} interactive={true} />

        <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
          <h4 className="text-sm font-semibold text-white mb-2">Try It</h4>
          <ul className="text-sm text-[#a3a3a3] space-y-1">
            <li>1. Click &quot;New Branch&quot; to create a branch at the current commit</li>
            <li>2. Click &quot;Add Commit&quot; to see the current branch pointer move forward</li>
            <li>3. Click on branch names to switch between them</li>
            <li>4. Watch how HEAD follows the checked-out branch</li>
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-[#22c55e]/30 rounded-lg bg-[#22c55e]/5">
            <h4 className="text-sm font-semibold text-[#22c55e] mb-2">Why branches are fast</h4>
            <p className="text-sm text-[#a3a3a3]">
              Creating a branch doesn&apos;t copy any files. It just stores a reference to a commit.
              Switching branches updates HEAD and your working directory, but the branch itself is just a pointer.
            </p>
          </div>

          <div className="p-4 border border-[#3b82f6]/30 rounded-lg bg-[#3b82f6]/5">
            <h4 className="text-sm font-semibold text-[#3b82f6] mb-2">Branch vs Tag</h4>
            <p className="text-sm text-[#a3a3a3]">
              Tags are also just pointers to commits, but they don&apos;t move.
              Branches move forward when you commit; tags stay fixed at a specific commit.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
