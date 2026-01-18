'use client';

import { Section } from '@/components/layout/Section';
import { ConflictEditor } from '@/components/interactive/ConflictEditor';

export function Section08Conflicts() {
  return (
    <Section
      number="08"
      title="Handling Conflicts"
      description="When Git can't automatically merge changes, it marks the conflicts in your files. Understanding conflict markers helps you resolve them confidently."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            {
              marker: '<<<<<<<',
              color: '#ef4444',
              description: 'Start of conflict. Shows your current branch (HEAD).',
            },
            {
              marker: '=======',
              color: '#eab308',
              description: 'Separator between your changes and incoming changes.',
            },
            {
              marker: '>>>>>>>',
              color: '#ef4444',
              description: 'End of conflict. Shows the incoming branch name.',
            },
          ].map(item => (
            <div
              key={item.marker}
              className="p-4 border border-[#262626] rounded-lg bg-[#111111]"
            >
              <code
                className="font-mono text-lg block mb-2"
                style={{ color: item.color }}
              >
                {item.marker}
              </code>
              <p className="text-xs text-[#a3a3a3]">{item.description}</p>
            </div>
          ))}
        </div>

        <ConflictEditor />

        <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
          <h4 className="text-sm font-semibold text-white mb-3">Resolution Workflow</h4>
          <ol className="space-y-2 text-sm text-[#a3a3a3]">
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#262626] text-[#e5e5e5] text-xs flex items-center justify-center flex-shrink-0">1</span>
              <span>Git marks conflicts with <code className="px-1 py-0.5 bg-[#262626] rounded text-[#ef4444] font-mono text-xs">&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> markers</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#262626] text-[#e5e5e5] text-xs flex items-center justify-center flex-shrink-0">2</span>
              <span>Edit the file to resolve: keep one version, both, or write something new</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#262626] text-[#e5e5e5] text-xs flex items-center justify-center flex-shrink-0">3</span>
              <span>Remove all conflict markers</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#262626] text-[#e5e5e5] text-xs flex items-center justify-center flex-shrink-0">4</span>
              <span>Stage the resolved file with <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">git add</code></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#262626] text-[#e5e5e5] text-xs flex items-center justify-center flex-shrink-0">5</span>
              <span>Complete the merge with <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">git commit</code></span>
            </li>
          </ol>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-[#22c55e]/30 rounded-lg bg-[#22c55e]/5">
            <h4 className="text-sm font-semibold text-[#22c55e] mb-2">Pro Tip</h4>
            <p className="text-sm text-[#a3a3a3]">
              Use <code className="px-1 py-0.5 bg-[#262626] rounded text-[#22c55e] font-mono text-xs">git diff --check</code> before
              committing to ensure no conflict markers remain in your files.
            </p>
          </div>

          <div className="p-4 border border-[#3b82f6]/30 rounded-lg bg-[#3b82f6]/5">
            <h4 className="text-sm font-semibold text-[#3b82f6] mb-2">Abort if Needed</h4>
            <p className="text-sm text-[#a3a3a3]">
              Changed your mind? Run <code className="px-1 py-0.5 bg-[#262626] rounded text-[#3b82f6] font-mono text-xs">git merge --abort</code> to
              cancel the merge and return to the state before you started.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
