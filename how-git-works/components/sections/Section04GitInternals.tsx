'use client';

import { Section } from '@/components/layout/Section';
import { FileTree } from '@/components/interactive/FileTree';

export function Section04GitInternals() {
  return (
    <Section
      number="04"
      title="Inside .git"
      description="The .git folder is where Git stores everything: objects, refs, config, and more. Understanding its structure reveals how Git works under the hood."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {[
            {
              name: 'objects/',
              description: 'Content-addressable storage for all data: blobs (file contents), trees (directories), and commits.',
            },
            {
              name: 'refs/',
              description: 'Human-readable names pointing to commits: branches (heads/), remote tracking (remotes/), and tags.',
            },
            {
              name: 'HEAD',
              description: 'Points to the current branch (or commit in detached HEAD state). This is how Git knows "where you are".',
            },
            {
              name: 'index',
              description: 'The staging area in binary format. Contains the list of files prepared for the next commit.',
            },
          ].map(item => (
            <div
              key={item.name}
              className="p-4 border border-[#262626] rounded-lg bg-[#111111]"
            >
              <code className="text-[#22c55e] font-mono text-sm">{item.name}</code>
              <p className="text-xs text-[#a3a3a3] mt-1">{item.description}</p>
            </div>
          ))}
        </div>

        <FileTree />

        <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
          <h4 className="text-sm font-semibold text-white mb-3">The Object Model</h4>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-16 h-8 rounded bg-[#3b82f6]/20 flex items-center justify-center text-xs font-mono text-[#3b82f6]">
                blob
              </div>
              <p className="text-sm text-[#a3a3a3] flex-1">
                File contents. Git doesn&apos;t store filenames here, just the content with a header.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-16 h-8 rounded bg-[#22c55e]/20 flex items-center justify-center text-xs font-mono text-[#22c55e]">
                tree
              </div>
              <p className="text-sm text-[#a3a3a3] flex-1">
                Directory listing. Maps filenames to blob/tree SHAs with file modes.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-16 h-8 rounded bg-[#eab308]/20 flex items-center justify-center text-xs font-mono text-[#eab308]">
                commit
              </div>
              <p className="text-sm text-[#a3a3a3] flex-1">
                Points to a tree (snapshot) with metadata: parent, author, message.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
