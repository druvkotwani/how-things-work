'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface FileVersion {
  name: string;
  content: string;
  changed: boolean;
}

interface CommitSnapshot {
  id: string;
  message: string;
  files: FileVersion[];
}

const commits: CommitSnapshot[] = [
  {
    id: 'c1',
    message: 'Initial commit',
    files: [
      { name: 'index.html', content: '<html>\n  <body>Hello</body>\n</html>', changed: false },
      { name: 'style.css', content: 'body {\n  color: black;\n}', changed: false },
    ],
  },
  {
    id: 'c2',
    message: 'Update greeting',
    files: [
      { name: 'index.html', content: '<html>\n  <body>Hello World!</body>\n</html>', changed: true },
      { name: 'style.css', content: 'body {\n  color: black;\n}', changed: false },
    ],
  },
  {
    id: 'c3',
    message: 'Add color',
    files: [
      { name: 'index.html', content: '<html>\n  <body>Hello World!</body>\n</html>', changed: false },
      { name: 'style.css', content: 'body {\n  color: blue;\n}', changed: true },
    ],
  },
];

export function Section01Snapshots() {
  const [currentCommit, setCurrentCommit] = useState(0);
  const [viewMode, setViewMode] = useState<'snapshot' | 'diff'>('snapshot');

  const commit = commits[currentCommit];
  const prevCommit = currentCommit > 0 ? commits[currentCommit - 1] : null;

  const getDiff = (file: FileVersion) => {
    if (!prevCommit) return null;
    const prevFile = prevCommit.files.find(f => f.name === file.name);
    if (!prevFile || prevFile.content === file.content) return null;
    return { old: prevFile.content, new: file.content };
  };

  return (
    <Section
      number="01"
      title="Snapshots, Not Diffs"
      description="Git stores complete snapshots of your project at each commit, not just the differences. This makes operations like checkout and branch switching incredibly fast."
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="inline-flex rounded-lg border border-[#262626] bg-[#111111] p-1">
            <button
              onClick={() => setViewMode('snapshot')}
              className={cn(
                'px-3 py-1.5 text-sm rounded-md transition-colors',
                viewMode === 'snapshot'
                  ? 'bg-[#262626] text-white'
                  : 'text-[#737373] hover:text-white'
              )}
            >
              Snapshot View
            </button>
            <button
              onClick={() => setViewMode('diff')}
              className={cn(
                'px-3 py-1.5 text-sm rounded-md transition-colors',
                viewMode === 'diff'
                  ? 'bg-[#262626] text-white'
                  : 'text-[#737373] hover:text-white'
              )}
            >
              Diff View
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setCurrentCommit(Math.max(0, currentCommit - 1))}
              disabled={currentCommit === 0}
              size="sm"
              variant="ghost"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-[#a3a3a3] font-mono min-w-[100px] text-center">
              Commit {currentCommit + 1} of {commits.length}
            </span>
            <Button
              onClick={() => setCurrentCommit(Math.min(commits.length - 1, currentCommit + 1))}
              disabled={currentCommit === commits.length - 1}
              size="sm"
              variant="ghost"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4">
          {commits.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setCurrentCommit(i)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg border transition-all',
                i === currentCommit
                  ? 'border-[#22c55e] bg-[#22c55e]/10'
                  : 'border-[#262626] bg-[#111111] hover:border-[#404040]'
              )}
            >
              <div
                className={cn(
                  'w-3 h-3 rounded-full',
                  i === currentCommit ? 'bg-[#22c55e]' : 'bg-[#404040]'
                )}
              />
              <span className={cn(
                'text-sm font-mono',
                i === currentCommit ? 'text-[#22c55e]' : 'text-[#737373]'
              )}>
                {c.id}
              </span>
            </button>
          ))}
        </div>

        <div className="p-4 border border-[#262626] rounded-lg bg-[#111111] mb-4">
          <span className="text-sm text-[#737373]">Commit message:</span>
          <p className="text-white font-medium">{commit.message}</p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentCommit}-${viewMode}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {commit.files.map(file => {
              const diff = getDiff(file);

              return (
                <div
                  key={file.name}
                  className={cn(
                    'border rounded-lg overflow-hidden',
                    file.changed
                      ? 'border-[#22c55e]/50 bg-[#22c55e]/5'
                      : 'border-[#262626] bg-[#0a0a0a]'
                  )}
                >
                  <div className={cn(
                    'px-4 py-2 border-b flex items-center justify-between',
                    file.changed
                      ? 'bg-[#22c55e]/10 border-[#22c55e]/20'
                      : 'bg-[#111111] border-[#262626]'
                  )}>
                    <span className="font-mono text-sm text-[#e5e5e5]">{file.name}</span>
                    {file.changed && (
                      <span className="text-xs px-2 py-0.5 rounded bg-[#22c55e]/20 text-[#22c55e]">
                        changed
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    {viewMode === 'snapshot' ? (
                      <pre className="font-mono text-sm text-[#e5e5e5] whitespace-pre-wrap">
                        {file.content}
                      </pre>
                    ) : diff ? (
                      <div className="space-y-2">
                        <div className="bg-[#ef4444]/10 p-2 rounded border border-[#ef4444]/20">
                          <span className="text-[#ef4444] text-xs font-mono">- old</span>
                          <pre className="font-mono text-sm text-[#ef4444]/80 whitespace-pre-wrap">
                            {diff.old}
                          </pre>
                        </div>
                        <div className="bg-[#22c55e]/10 p-2 rounded border border-[#22c55e]/20">
                          <span className="text-[#22c55e] text-xs font-mono">+ new</span>
                          <pre className="font-mono text-sm text-[#22c55e]/80 whitespace-pre-wrap">
                            {diff.new}
                          </pre>
                        </div>
                      </div>
                    ) : (
                      <pre className="font-mono text-sm text-[#737373] whitespace-pre-wrap">
                        {file.content}
                        <span className="block mt-2 text-xs text-[#525252]">(unchanged)</span>
                      </pre>
                    )}
                  </div>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
          <h4 className="text-sm font-semibold text-white mb-2">Key Insight</h4>
          <p className="text-sm text-[#a3a3a3]">
            {viewMode === 'snapshot'
              ? "Notice how Git stores the complete content of every file at each commit. Even unchanged files are referenced (though Git is smart enough to deduplicate identical content internally)."
              : "While Git stores snapshots, it can compute diffs on-the-fly when you need them. This is how 'git diff' and 'git show' work."}
          </p>
        </div>
      </div>
    </Section>
  );
}
