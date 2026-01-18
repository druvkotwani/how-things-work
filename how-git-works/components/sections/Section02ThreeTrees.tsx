'use client';

import { Section } from '@/components/layout/Section';
import { ThreeTreesDemo } from '@/components/interactive/ThreeTreesDemo';

export function Section02ThreeTrees() {
  return (
    <Section
      number="02"
      title="The Three Trees"
      description="Git manages three 'trees' in its normal workflow: the Working Directory, the Staging Area (Index), and the Repository (HEAD). Understanding these is key to mastering Git."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            {
              name: 'Working Directory',
              color: '#f97316',
              description: 'Your actual files on disk. This is where you edit, create, and delete files.',
            },
            {
              name: 'Staging Area',
              color: '#eab308',
              description: 'A preview of your next commit. Use "git add" to stage changes here.',
            },
            {
              name: 'Repository',
              color: '#22c55e',
              description: 'Your commit history. "git commit" moves staged changes here permanently.',
            },
          ].map(tree => (
            <div
              key={tree.name}
              className="p-4 border rounded-lg bg-[#111111]"
              style={{ borderColor: tree.color + '40' }}
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tree.color }}
                />
                <h4 className="text-sm font-semibold" style={{ color: tree.color }}>
                  {tree.name}
                </h4>
              </div>
              <p className="text-xs text-[#a3a3a3]">{tree.description}</p>
            </div>
          ))}
        </div>

        <ThreeTreesDemo />

        <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
          <h4 className="text-sm font-semibold text-white mb-2">Try It</h4>
          <ul className="text-sm text-[#a3a3a3] space-y-1">
            <li>1. Click &quot;Edit&quot; on a committed file to modify it</li>
            <li>2. Click &quot;Stage&quot; to move it to the staging area</li>
            <li>3. Click &quot;Commit&quot; to save your staged changes</li>
            <li>4. Watch the <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">git status</code> output update in real-time</li>
          </ul>
        </div>
      </div>
    </Section>
  );
}
