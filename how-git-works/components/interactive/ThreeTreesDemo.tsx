'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Plus, ArrowRight, ArrowLeft, Check, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Terminal, TerminalLine } from '@/components/ui/Terminal';
import { CommandInput } from '@/components/ui/CommandInput';
import { parseCommand, type ParsedCommand } from '@/lib/command-parser';
import { cn } from '@/lib/utils';

type FileStatus = 'untracked' | 'modified' | 'staged' | 'committed';

type SelectedFile = { id: string; area: 'working' | 'staging' | 'repo' } | null;

interface GitFile {
  id: string;
  name: string;
  status: FileStatus;
  content: string;
  wasUntracked?: boolean; // Track if file was originally untracked (for proper unstage behavior)
}

const statusColors: Record<FileStatus, string> = {
  untracked: '#ef4444',
  modified: '#f97316',
  staged: '#22c55e',
  committed: '#737373',
};

const statusLabels: Record<FileStatus, string> = {
  untracked: 'Untracked',
  modified: 'Modified',
  staged: 'Staged',
  committed: 'Committed',
};

export function ThreeTreesDemo() {
  const [files, setFiles] = useState<GitFile[]>([
    { id: '1', name: 'index.html', status: 'committed', content: '<html>...</html>' },
    { id: '2', name: 'style.css', status: 'committed', content: 'body { }' },
    { id: '3', name: 'app.js', status: 'committed', content: 'console.log()' },
  ]);

  const [selectedFile, setSelectedFile] = useState<SelectedFile>(null);
  const [commandOutput, setCommandOutput] = useState<{ command: string; output: string[] }[]>([]);

  // Working directory shows all files (committed files can be edited)
  const workingFiles = files.filter(f => f.status === 'untracked' || f.status === 'modified' || f.status === 'committed');
  const stagedFiles = files.filter(f => f.status === 'staged');
  const committedFiles = files.filter(f => f.status === 'committed');

  const modifyFile = useCallback((id: string) => {
    setFiles(prev => prev.map(f =>
      f.id === id && f.status === 'committed'
        ? { ...f, status: 'modified' as FileStatus }
        : f
    ));
  }, []);

  const stageFile = useCallback((id: string) => {
    setFiles(prev => prev.map(f =>
      f.id === id && (f.status === 'modified' || f.status === 'untracked')
        ? { ...f, status: 'staged' as FileStatus, wasUntracked: f.status === 'untracked' }
        : f
    ));
  }, []);

  const unstageFile = useCallback((id: string) => {
    setFiles(prev => prev.map(f => {
      if (f.id === id && f.status === 'staged') {
        // Restore to untracked if it was originally untracked, otherwise modified
        return { ...f, status: (f.wasUntracked ? 'untracked' : 'modified') as FileStatus };
      }
      return f;
    }));
  }, []);

  const commitFiles = useCallback(() => {
    setFiles(prev => {
      const staged = prev.filter(f => f.status === 'staged');
      if (staged.length === 0) return prev;
      return prev.map(f =>
        f.status === 'staged' ? { ...f, status: 'committed' as FileStatus } : f
      );
    });
  }, []);

  const addNewFile = useCallback(() => {
    setFiles(prev => {
      const newFile: GitFile = {
        id: `${Date.now()}`,
        name: `new-file-${prev.length + 1}.txt`,
        status: 'untracked',
        content: 'New file content',
      };
      return [...prev, newFile];
    });
  }, []);

  const resetAll = useCallback(() => {
    setFiles([
      { id: '1', name: 'index.html', status: 'committed', content: '<html>...</html>' },
      { id: '2', name: 'style.css', status: 'committed', content: 'body { }' },
      { id: '3', name: 'app.js', status: 'committed', content: 'console.log()' },
    ]);
    setSelectedFile(null);
    setCommandOutput([]);
  }, []);

  const executeCommand = useCallback((input: string) => {
    const parsed = parseCommand(input);
    let output: string[] = [];

    if (!parsed.isValid) {
      output = [parsed.error || 'Unknown error'];
      setCommandOutput(prev => [...prev.slice(-4), { command: input, output }]);
      return;
    }

    switch (parsed.command) {
      case 'reset':
        resetAll();
        output = ['Demo reset to initial state.'];
        break;

      case 'touch': {
        const filename = parsed.args[0];
        // Check if file already exists
        const existingFile = files.find(f => f.name === filename);
        if (existingFile) {
          output = [`touch: ${filename}: File already exists`];
        } else {
          const newFile: GitFile = {
            id: `${Date.now()}`,
            name: filename,
            status: 'untracked',
            content: 'New file content',
          };
          setFiles(prev => [...prev, newFile]);
          output = [`Created new file: ${filename}`];
        }
        break;
      }

      case 'edit': {
        const filename = parsed.args[0];
        const file = files.find(f => f.name === filename);
        if (!file) {
          output = [`edit: ${filename}: No such file`];
        } else if (file.status !== 'committed') {
          output = [`edit: ${filename}: File is already modified or untracked`];
        } else {
          modifyFile(file.id);
          output = [`Modified: ${filename}`];
        }
        break;
      }

      case 'git':
        switch (parsed.subcommand) {
          case 'status':
            output = ['(git status shown above)'];
            break;

          case 'add': {
            const filesToStage = parsed.args[0] === '.'
              ? files.filter(f => f.status === 'modified' || f.status === 'untracked')
              : parsed.args.map(name => files.find(f => f.name === name)).filter(Boolean) as GitFile[];

            if (parsed.args[0] !== '.' && filesToStage.length !== parsed.args.length) {
              const notFound = parsed.args.filter(name => !files.find(f => f.name === name));
              output = [`fatal: pathspec '${notFound[0]}' did not match any files`];
            } else if (filesToStage.length === 0) {
              output = ['Nothing to add.'];
            } else {
              const stageable = filesToStage.filter(f => f.status === 'modified' || f.status === 'untracked');
              if (stageable.length === 0) {
                output = ['Nothing to add - files are already staged or committed.'];
              } else {
                setFiles(prev => prev.map(f => {
                  const shouldStage = stageable.find(s => s.id === f.id);
                  if (shouldStage) {
                    return { ...f, status: 'staged' as FileStatus, wasUntracked: f.status === 'untracked' };
                  }
                  return f;
                }));
                output = stageable.map(f => `add '${f.name}'`);
              }
            }
            break;
          }

          case 'commit': {
            const staged = files.filter(f => f.status === 'staged');
            if (staged.length === 0) {
              output = ['nothing to commit, working tree clean'];
            } else {
              setFiles(prev => prev.map(f =>
                f.status === 'staged' ? { ...f, status: 'committed' as FileStatus } : f
              ));
              output = [
                `[main ${Math.random().toString(16).slice(2, 9)}] ${parsed.message}`,
                ` ${staged.length} file${staged.length > 1 ? 's' : ''} changed`
              ];
            }
            break;
          }

          case 'restore': {
            if (parsed.args.includes('--staged')) {
              const filenames = parsed.args.filter(a => a !== '--staged');
              const filesToUnstage = filenames.map(name => files.find(f => f.name === name && f.status === 'staged')).filter(Boolean) as GitFile[];

              if (filesToUnstage.length === 0) {
                output = [`error: pathspec '${filenames[0]}' did not match any file(s) known to git`];
              } else {
                setFiles(prev => prev.map(f => {
                  const shouldUnstage = filesToUnstage.find(u => u.id === f.id);
                  if (shouldUnstage) {
                    return { ...f, status: (f.wasUntracked ? 'untracked' : 'modified') as FileStatus };
                  }
                  return f;
                }));
                output = filesToUnstage.map(f => `Unstaged '${f.name}'`);
              }
            }
            break;
          }

          default:
            output = [`git: '${parsed.subcommand}' is not supported in this demo`];
        }
        break;

      default:
        output = [`command not found: ${parsed.command}`];
    }

    setCommandOutput(prev => [...prev.slice(-4), { command: input, output }]);
  }, [files, modifyFile, resetAll]);

  const getStatusOutput = (): string[] => {
    const lines: string[] = ['On branch main', ''];

    const staged = files.filter(f => f.status === 'staged');
    const modified = files.filter(f => f.status === 'modified');
    const untracked = files.filter(f => f.status === 'untracked');

    if (staged.length > 0) {
      lines.push('Changes to be committed:');
      lines.push('  (use "git restore --staged <file>..." to unstage)');
      staged.forEach(f => {
        const prefix = f.wasUntracked ? 'new file:' : 'modified:';
        lines.push(`        ${prefix}   ${f.name}`);
      });
      lines.push('');
    }

    if (modified.length > 0) {
      lines.push('Changes not staged for commit:');
      lines.push('  (use "git add <file>..." to update what will be committed)');
      modified.forEach(f => lines.push(`        modified:   ${f.name}`));
      lines.push('');
    }

    if (untracked.length > 0) {
      lines.push('Untracked files:');
      lines.push('  (use "git add <file>..." to include in what will be committed)');
      untracked.forEach(f => lines.push(`        ${f.name}`));
      lines.push('');
    }

    if (staged.length === 0 && modified.length === 0 && untracked.length === 0) {
      lines.push('nothing to commit, working tree clean');
    }

    return lines;
  };

  // Generate a stable test ID from the file name (remove extension, replace dots/spaces)
  const getFileTestId = (fileName: string) => fileName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9]/g, '-');

  const FileCard = ({ file, area }: { file: GitFile; area: 'working' | 'staging' | 'repo' }) => {
    const fileTestId = getFileTestId(file.name);

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className={cn(
          'p-3 rounded-lg border bg-[#0a0a0a] cursor-pointer transition-all',
          selectedFile?.id === file.id && selectedFile.area === area
            ? 'border-[#22c55e] ring-1 ring-[#22c55e]'
            : 'border-[#262626] hover:border-[#404040]'
        )}
        onClick={() =>
          setSelectedFile(
            selectedFile?.id === file.id && selectedFile.area === area ? null : { id: file.id, area }
          )
        }
        data-testid={`file-card-${fileTestId}`}
        data-file-status={file.status}
        data-file-name={file.name}
        data-area={area}
      >
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#737373]" />
          <span className="text-sm font-mono text-[#e5e5e5] truncate flex-1">{file.name}</span>
          <span
            className="text-xs px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: statusColors[file.status] + '20',
              color: statusColors[file.status],
            }}
          >
            {statusLabels[file.status]}
          </span>
        </div>

        {selectedFile?.id === file.id && selectedFile.area === area && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3 pt-3 border-t border-[#262626]"
            data-testid={`file-actions-${fileTestId}`}
            data-area={area}
          >
            <div className="flex flex-wrap gap-2">
              {area === 'working' && file.status === 'committed' && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => { e.stopPropagation(); modifyFile(file.id); }}
                  data-testid={`file-action-edit-${fileTestId}`}
                >
                  <Edit3 className="w-3 h-3 mr-1" />
                  Edit
                </Button>
              )}
              {area === 'working' && (file.status === 'modified' || file.status === 'untracked') && (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={(e) => { e.stopPropagation(); stageFile(file.id); }}
                  data-testid={`file-action-stage-${fileTestId}`}
                >
                  <ArrowRight className="w-3 h-3 mr-1" />
                  Stage
                </Button>
              )}
              {area === 'staging' && file.status === 'staged' && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => { e.stopPropagation(); unstageFile(file.id); }}
                  data-testid={`file-action-unstage-${fileTestId}`}
                >
                  <ArrowLeft className="w-3 h-3 mr-1" />
                  Unstage
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="space-y-6" data-testid="three-trees-demo">
      <div className="flex flex-wrap gap-2 mb-4">
        <Button onClick={addNewFile} size="sm" variant="default" data-testid="action-new-file">
          <Plus className="w-4 h-4 mr-1" />
          New File
        </Button>
        <Button
          onClick={commitFiles}
          size="sm"
          variant="primary"
          disabled={stagedFiles.length === 0}
          data-testid="action-commit"
        >
          <Check className="w-4 h-4 mr-1" />
          Commit
        </Button>
        <Button onClick={resetAll} size="sm" variant="ghost" data-testid="action-reset">
          Reset
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-[#f97316]" />
            <h3 className="text-sm font-semibold text-white">Working Directory</h3>
          </div>
          <div
            className="min-h-[200px] p-3 rounded-lg border border-[#262626] bg-[#111111] space-y-2"
            data-testid="three-trees-column-working"
          >
            <AnimatePresence>
              {workingFiles.length === 0 ? (
                <p className="text-xs text-[#525252] text-center py-8">No files</p>
              ) : (
                workingFiles.map(file => (
                  <FileCard key={file.id} file={file} area="working" />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-[#eab308]" />
            <h3 className="text-sm font-semibold text-white">Staging Area</h3>
          </div>
          <div
            className="min-h-[200px] p-3 rounded-lg border border-[#262626] bg-[#111111] space-y-2"
            data-testid="three-trees-column-staging"
          >
            <AnimatePresence>
              {stagedFiles.length === 0 ? (
                <p className="text-xs text-[#525252] text-center py-8">No staged changes</p>
              ) : (
                stagedFiles.map(file => (
                  <FileCard key={file.id} file={file} area="staging" />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-[#22c55e]" />
            <h3 className="text-sm font-semibold text-white">Repository</h3>
          </div>
          <div
            className="min-h-[200px] p-3 rounded-lg border border-[#262626] bg-[#111111] space-y-2"
            data-testid="three-trees-column-repo"
          >
            <AnimatePresence>
              {committedFiles.length === 0 ? (
                <p className="text-xs text-[#525252] text-center py-8">No commits yet</p>
              ) : (
                committedFiles.map(file => (
                  <FileCard key={file.id} file={file} area="repo" />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="overflow-hidden border border-[#1a1a1a] bg-[#080808]">
        <Terminal title="git status" showHeader={true} className="border-0">
          {getStatusOutput().map((line, i) => (
            <TerminalLine key={i}>{line || '\u00A0'}</TerminalLine>
          ))}
        </Terminal>

        {commandOutput.length > 0 && (
          <div className="px-4 pb-2 border-t border-[#1a1a1a] bg-[#080808]">
            {commandOutput.map((entry, i) => (
              <div key={i} className="mt-2">
                <TerminalLine command prompt="$">{entry.command}</TerminalLine>
                {entry.output.map((line, j) => (
                  <TerminalLine key={j}>{line}</TerminalLine>
                ))}
              </div>
            ))}
          </div>
        )}

        <CommandInput
          onExecute={executeCommand}
          placeholder="Type a git command..."
          commands={[
            { command: 'git add <file>', description: 'Stage a specific file for commit' },
            { command: 'git add .', description: 'Stage all modified and untracked files' },
            { command: 'git restore --staged <file>', description: 'Unstage a file (keep changes in working dir)' },
            { command: 'git commit -m "message"', description: 'Commit staged changes with a message' },
            { command: 'touch <filename>', description: 'Create a new untracked file' },
            { command: 'edit <filename>', description: 'Modify an existing file' },
            { command: 'reset', description: 'Reset demo to initial state' },
          ]}
        />
      </div>
    </div>
  );
}
