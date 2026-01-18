'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Hash, GitCommit, User, MessageSquare, Clock, GitBranch } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { cn } from '@/lib/utils';

interface CommitPart {
  id: string;
  label: string;
  icon: React.ReactNode;
  content: string;
  description: string;
  color: string;
}

const commitParts: CommitPart[] = [
  {
    id: 'sha',
    label: 'SHA-1 Hash',
    icon: <Hash className="w-4 h-4" />,
    content: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0',
    description: 'A unique 40-character identifier computed from the commit content. This is how Git identifies and references commits.',
    color: '#22c55e',
  },
  {
    id: 'tree',
    label: 'Tree Object',
    icon: <GitBranch className="w-4 h-4" />,
    content: 'tree b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1',
    description: 'Points to a tree object that represents the project snapshot. The tree contains references to all files (blobs) and subdirectories.',
    color: '#3b82f6',
  },
  {
    id: 'parent',
    label: 'Parent Pointer',
    icon: <GitCommit className="w-4 h-4" />,
    content: 'parent c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2',
    description: 'Points to the previous commit(s). Merge commits have multiple parents. The first commit has no parent.',
    color: '#eab308',
  },
  {
    id: 'author',
    label: 'Author',
    icon: <User className="w-4 h-4" />,
    content: 'author Jane Developer <jane@example.com>',
    description: 'The person who originally wrote the code. Includes name, email, and timestamp.',
    color: '#f97316',
  },
  {
    id: 'committer',
    label: 'Committer',
    icon: <User className="w-4 h-4" />,
    content: 'committer Jane Developer <jane@example.com>',
    description: 'The person who created the commit. Usually the same as author, but can differ (e.g., when rebasing or applying patches).',
    color: '#f97316',
  },
  {
    id: 'timestamp',
    label: 'Timestamp',
    icon: <Clock className="w-4 h-4" />,
    content: '1705593600 +0000',
    description: 'Unix timestamp and timezone offset. Records when the commit was created.',
    color: '#a3a3a3',
  },
  {
    id: 'message',
    label: 'Commit Message',
    icon: <MessageSquare className="w-4 h-4" />,
    content: 'Add user authentication feature\n\nImplements login, logout, and session management.\nCloses #123',
    description: 'Human-readable description of the changes. Should explain why the change was made.',
    color: '#e5e5e5',
  },
];

export function Section03Commit() {
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const selected = commitParts.find(p => p.id === selectedPart);

  return (
    <Section
      number="03"
      title="Anatomy of a Commit"
      description="A commit is more than just saved changes. It's a complete snapshot of your project with metadata about who, when, and why."
    >
      <div className="space-y-6">
        <div
          className={cn(
            'border rounded-lg overflow-hidden transition-all cursor-pointer',
            expanded
              ? 'border-[#22c55e] bg-[#0a0a0a]'
              : 'border-[#262626] bg-[#111111] hover:border-[#404040]'
          )}
          onClick={() => setExpanded(!expanded)}
        >
          <div className="px-4 py-3 flex items-center justify-between bg-[#111111] border-b border-[#262626]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#22c55e]/10 flex items-center justify-center">
                <GitCommit className="w-5 h-5 text-[#22c55e]" />
              </div>
              <div>
                <span className="font-mono text-sm text-[#22c55e]">a1b2c3d</span>
                <p className="text-sm text-[#e5e5e5]">Add user authentication feature</p>
              </div>
            </div>
            <motion.div
              animate={{ rotate: expanded ? 90 : 0 }}
              className="text-[#737373]"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.div>
          </div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 space-y-2">
                  {commitParts.map(part => (
                    <motion.div
                      key={part.id}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: commitParts.indexOf(part) * 0.05 }}
                      className={cn(
                        'p-3 rounded-lg border cursor-pointer transition-all',
                        selectedPart === part.id
                          ? 'border-2'
                          : 'border-[#262626] hover:border-[#404040]'
                      )}
                      style={{
                        borderColor: selectedPart === part.id ? part.color : undefined,
                        backgroundColor: selectedPart === part.id ? part.color + '10' : '#111111',
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPart(selectedPart === part.id ? null : part.id);
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span style={{ color: part.color }}>{part.icon}</span>
                        <span className="text-xs font-semibold" style={{ color: part.color }}>
                          {part.label}
                        </span>
                      </div>
                      <pre className="font-mono text-xs text-[#a3a3a3] whitespace-pre-wrap">
                        {part.content}
                      </pre>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!expanded && (
          <p className="text-sm text-[#525252] text-center">Click the commit to expand and explore its parts</p>
        )}

        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="p-4 border rounded-lg"
              style={{
                borderColor: selected.color + '40',
                backgroundColor: selected.color + '08',
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span style={{ color: selected.color }}>{selected.icon}</span>
                <h4 className="font-semibold" style={{ color: selected.color }}>
                  {selected.label}
                </h4>
              </div>
              <p className="text-sm text-[#a3a3a3]">{selected.description}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
          <h4 className="text-sm font-semibold text-white mb-2">How SHA is Calculated</h4>
          <p className="text-sm text-[#a3a3a3] mb-3">
            The SHA-1 hash is computed from all the commit data: tree, parent(s), author, committer, and message.
            This means any change to any part creates a completely different hash.
          </p>
          <pre className="p-3 rounded bg-[#0a0a0a] font-mono text-xs text-[#737373] overflow-x-auto">
{`SHA1(
  "commit " + content.length + "\\0" +
  "tree " + treeSha + "\\n" +
  "parent " + parentSha + "\\n" +
  "author " + authorInfo + "\\n" +
  "committer " + committerInfo + "\\n\\n" +
  message
)`}
          </pre>
        </div>
      </div>
    </Section>
  );
}
