'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown, Folder, FolderOpen, FileText, File } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TreeNode {
  name: string;
  type: 'file' | 'folder';
  content?: string;
  children?: TreeNode[];
  expanded?: boolean;
}

const gitStructure: TreeNode = {
  name: '.git',
  type: 'folder',
  expanded: true,
  children: [
    {
      name: 'HEAD',
      type: 'file',
      content: 'ref: refs/heads/main',
    },
    {
      name: 'config',
      type: 'file',
      content: `[core]
  repositoryformatversion = 0
  filemode = true
  bare = false
[remote "origin"]
  url = git@github.com:user/repo.git
  fetch = +refs/heads/*:refs/remotes/origin/*`,
    },
    {
      name: 'objects',
      type: 'folder',
      children: [
        {
          name: 'a1',
          type: 'folder',
          children: [
            {
              name: 'b2c3d4e5f6...',
              type: 'file',
              content: `blob 23
Hello, World!`,
            },
          ],
        },
        {
          name: 'e4',
          type: 'folder',
          children: [
            {
              name: 'f5g6h7i8j9...',
              type: 'file',
              content: `tree 87
100644 blob a1b2c3d4e5f6... index.html
100644 blob b2c3d4e5f6g7... style.css`,
            },
          ],
        },
        {
          name: 'pack',
          type: 'folder',
          children: [],
        },
        {
          name: 'info',
          type: 'folder',
          children: [],
        },
      ],
    },
    {
      name: 'refs',
      type: 'folder',
      children: [
        {
          name: 'heads',
          type: 'folder',
          children: [
            {
              name: 'main',
              type: 'file',
              content: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0',
            },
            {
              name: 'feature',
              type: 'file',
              content: 'b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1',
            },
          ],
        },
        {
          name: 'remotes',
          type: 'folder',
          children: [
            {
              name: 'origin',
              type: 'folder',
              children: [
                {
                  name: 'main',
                  type: 'file',
                  content: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0',
                },
              ],
            },
          ],
        },
        {
          name: 'tags',
          type: 'folder',
          children: [],
        },
      ],
    },
    {
      name: 'hooks',
      type: 'folder',
      children: [
        { name: 'pre-commit.sample', type: 'file', content: '#!/bin/sh\n# Pre-commit hook' },
        { name: 'post-commit.sample', type: 'file', content: '#!/bin/sh\n# Post-commit hook' },
      ],
    },
    {
      name: 'index',
      type: 'file',
      content: '(binary file - staging area index)',
    },
    {
      name: 'description',
      type: 'file',
      content: 'Unnamed repository; edit this file to name the repository.',
    },
  ],
};

interface FileTreeNodeProps {
  node: TreeNode;
  depth: number;
  onSelect: (node: TreeNode) => void;
  selectedNode: TreeNode | null;
}

function FileTreeNode({ node, depth, onSelect, selectedNode }: FileTreeNodeProps) {
  const [expanded, setExpanded] = useState(node.expanded || false);
  const isSelected = selectedNode?.name === node.name && selectedNode?.content === node.content;

  const handleClick = () => {
    if (node.type === 'folder') {
      setExpanded(!expanded);
    }
    onSelect(node);
  };

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-1 py-1 px-2 rounded cursor-pointer transition-colors',
          isSelected ? 'bg-[#22c55e]/20 text-[#22c55e]' : 'hover:bg-[#262626] text-[#e5e5e5]'
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={handleClick}
      >
        {node.type === 'folder' ? (
          <>
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-[#737373] flex-shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[#737373] flex-shrink-0" />
            )}
            {expanded ? (
              <FolderOpen className="w-4 h-4 text-[#eab308] flex-shrink-0" />
            ) : (
              <Folder className="w-4 h-4 text-[#eab308] flex-shrink-0" />
            )}
          </>
        ) : (
          <>
            <span className="w-4" />
            {node.name.includes('.') ? (
              <FileText className="w-4 h-4 text-[#737373] flex-shrink-0" />
            ) : (
              <File className="w-4 h-4 text-[#737373] flex-shrink-0" />
            )}
          </>
        )}
        <span className="font-mono text-sm truncate">{node.name}</span>
      </div>

      <AnimatePresence>
        {node.type === 'folder' && expanded && node.children && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {node.children.map((child, i) => (
              <FileTreeNode
                key={`${child.name}-${i}`}
                node={child}
                depth={depth + 1}
                onSelect={onSelect}
                selectedNode={selectedNode}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FileTree() {
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="border border-[#262626] rounded-lg bg-[#0a0a0a] overflow-hidden">
        <div className="px-4 py-2 bg-[#111111] border-b border-[#262626]">
          <span className="text-sm font-mono text-[#a3a3a3]">.git folder structure</span>
        </div>
        <div className="p-2 max-h-[400px] overflow-y-auto">
          <FileTreeNode
            node={gitStructure}
            depth={0}
            onSelect={setSelectedNode}
            selectedNode={selectedNode}
          />
        </div>
      </div>

      <div className="border border-[#262626] rounded-lg bg-[#0a0a0a] overflow-hidden">
        <div className="px-4 py-2 bg-[#111111] border-b border-[#262626]">
          <span className="text-sm font-mono text-[#a3a3a3]">
            {selectedNode ? selectedNode.name : 'Select a file to view'}
          </span>
        </div>
        <div className="p-4 min-h-[200px]">
          {selectedNode?.type === 'file' && selectedNode.content ? (
            <pre className="font-mono text-sm text-[#e5e5e5] whitespace-pre-wrap">
              {selectedNode.content}
            </pre>
          ) : selectedNode?.type === 'folder' ? (
            <p className="text-[#737373] text-sm">
              Folder with {selectedNode.children?.length || 0} items
            </p>
          ) : (
            <p className="text-[#525252] text-sm">
              Click on a file in the tree to view its contents
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
