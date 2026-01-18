'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Check, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

type Resolution = 'ours' | 'theirs' | 'both' | 'manual' | null;

interface ConflictSection {
  id: string;
  oursLabel: string;
  theirsLabel: string;
  oursContent: string;
  theirsContent: string;
  resolution: Resolution;
}

const initialConflict: ConflictSection = {
  id: 'conflict-1',
  oursLabel: 'HEAD (main)',
  theirsLabel: 'feature',
  oursContent: `function greet(name) {
  return "Hello, " + name + "!";
}`,
  theirsContent: `function greet(name) {
  return \`Welcome, \${name}!\`;
}`,
  resolution: null,
};

export function ConflictEditor() {
  const [conflict, setConflict] = useState<ConflictSection>(initialConflict);
  const [resolved, setResolved] = useState(false);
  const [manualContent, setManualContent] = useState('');

  const handleResolve = (resolution: Resolution) => {
    setConflict({ ...conflict, resolution });
    if (resolution !== 'manual') {
      setResolved(false);
    }
  };

  const canResolve = () => {
    if (!conflict.resolution) return false;
    if (conflict.resolution === 'manual' && !manualContent.trim()) return false;
    return true;
  };

  const confirmResolution = () => {
    if (canResolve()) {
      setResolved(true);
    }
  };

  const reset = () => {
    setConflict(initialConflict);
    setResolved(false);
    setManualContent('');
  };

  const getResolvedContent = () => {
    switch (conflict.resolution) {
      case 'ours':
        return conflict.oursContent;
      case 'theirs':
        return conflict.theirsContent;
      case 'both':
        return `${conflict.oursContent}\n\n${conflict.theirsContent}`;
      case 'manual':
        return manualContent || '// Edit this section manually';
      default:
        return '';
    }
  };

  const conflictMarkers = `<<<<<<< ${conflict.oursLabel}
${conflict.oursContent}
=======
${conflict.theirsContent}
>>>>>>> ${conflict.theirsLabel}`;

  return (
    <div className="space-y-6" aria-live="polite" data-testid="conflict-editor">
      <AnimatePresence mode="wait">
        {!resolved ? (
          <motion.div
            key="conflict"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
            data-testid="conflict-state-unresolved"
          >
            <div className="flex items-center gap-2 text-[#f97316]" role="status" aria-label="Merge conflict detected">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              <span className="font-semibold">Merge Conflict Detected</span>
            </div>

            <div className="border border-[#262626] rounded-lg bg-[#0a0a0a] overflow-hidden">
              <div className="px-4 py-2 bg-[#111111] border-b border-[#262626]">
                <span className="text-sm font-mono text-[#a3a3a3]">greet.js</span>
              </div>
              <pre className="p-4 font-mono text-sm overflow-x-auto">
                <code>
                  <span className="text-[#ef4444]">{`<<<<<<< ${conflict.oursLabel}`}</span>
                  {'\n'}
                  <span className="text-[#e5e5e5] bg-[#22c55e]/10 block px-2 -mx-2">
                    {conflict.oursContent}
                  </span>
                  {'\n'}
                  <span className="text-[#eab308]">=======</span>
                  {'\n'}
                  <span className="text-[#e5e5e5] bg-[#3b82f6]/10 block px-2 -mx-2">
                    {conflict.theirsContent}
                  </span>
                  {'\n'}
                  <span className="text-[#ef4444]">{`>>>>>>> ${conflict.theirsLabel}`}</span>
                </code>
              </pre>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-[#a3a3a3]">Choose how to resolve:</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {[
                  { value: 'ours' as Resolution, label: 'Keep Ours', color: '#22c55e' },
                  { value: 'theirs' as Resolution, label: 'Keep Theirs', color: '#3b82f6' },
                  { value: 'both' as Resolution, label: 'Keep Both', color: '#eab308' },
                  { value: 'manual' as Resolution, label: 'Edit Manually', color: '#a3a3a3' },
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => handleResolve(option.value)}
                    aria-label={`Resolution option: ${option.label}`}
                    aria-pressed={conflict.resolution === option.value}
                    data-testid={`resolution-${option.value}`}
                    className={cn(
                      'p-3 rounded-lg border text-sm font-medium transition-all',
                      conflict.resolution === option.value
                        ? 'border-2'
                        : 'border-[#262626] hover:border-[#404040]'
                    )}
                    style={{
                      borderColor: conflict.resolution === option.value ? option.color : undefined,
                      backgroundColor: conflict.resolution === option.value ? option.color + '10' : '#111111',
                      color: conflict.resolution === option.value ? option.color : '#e5e5e5',
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {conflict.resolution === 'manual' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2"
              >
                <label className="text-sm text-[#a3a3a3]">Edit the resolved content:</label>
                <textarea
                  value={manualContent}
                  onChange={(e) => setManualContent(e.target.value)}
                  placeholder={`function greet(name) {\n  // Your resolution here\n}`}
                  className="w-full h-32 p-4 font-mono text-sm bg-[#0a0a0a] border border-[#262626] rounded-lg text-[#e5e5e5] placeholder-[#525252] focus:outline-none focus:border-[#22c55e]"
                />
              </motion.div>
            )}

            {conflict.resolution && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3"
              >
                <p className="text-sm text-[#a3a3a3]">Preview:</p>
                <div className="border border-[#22c55e]/50 rounded-lg bg-[#22c55e]/5 overflow-hidden">
                  <div className="px-4 py-2 bg-[#22c55e]/10 border-b border-[#22c55e]/20">
                    <span className="text-sm font-mono text-[#22c55e]">Resolved: greet.js</span>
                  </div>
                  <pre className="p-4 font-mono text-sm text-[#e5e5e5]">
                    {getResolvedContent()}
                  </pre>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={confirmResolution}
                    variant="primary"
                    size="sm"
                    disabled={!canResolve()}
                    data-testid="mark-resolved-button"
                    aria-label="Mark conflict as resolved"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Mark as Resolved
                  </Button>
                  <Button onClick={reset} variant="ghost" size="sm">
                    <RotateCcw className="w-4 h-4 mr-1" />
                    Reset
                  </Button>
                </div>
                {conflict.resolution === 'manual' && !manualContent.trim() && (
                  <p className="text-xs text-[#f97316]">
                    Please enter your manual resolution before marking as resolved.
                  </p>
                )}
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="resolved"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
            data-testid="conflict-state-resolved"
          >
            <div className="flex items-center gap-2 text-[#22c55e]" role="status" aria-label="Conflict resolved successfully">
              <Check className="w-5 h-5" aria-hidden="true" />
              <span className="font-semibold">Conflict Resolved</span>
            </div>

            <div className="border border-[#22c55e] rounded-lg bg-[#0a0a0a] overflow-hidden">
              <div className="px-4 py-2 bg-[#22c55e]/10 border-b border-[#22c55e]/30">
                <span className="text-sm font-mono text-[#22c55e]">greet.js</span>
              </div>
              <pre className="p-4 font-mono text-sm text-[#e5e5e5]">
                {getResolvedContent()}
              </pre>
            </div>

            <p className="text-sm text-[#a3a3a3]">
              The conflict has been resolved. You can now stage the file and commit your changes.
            </p>

            <Button onClick={reset} variant="ghost" size="sm">
              <RotateCcw className="w-4 h-4 mr-1" />
              Try Again
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
