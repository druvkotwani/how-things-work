'use client';

import { useState, useRef, useEffect, useLayoutEffect, useMemo, type KeyboardEvent, type ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import { Info, X } from 'lucide-react';
import { COMMAND_HINTS } from '@/lib/command-parser';
import { cn } from '@/lib/utils';

interface CommandHelp {
  command: string;
  description: string;
}

interface CommandInputProps {
  onExecute: (command: string) => void;
  placeholder?: string;
  disabled?: boolean;
  commands?: CommandHelp[];
}

export function CommandInput({ onExecute, placeholder = 'Type a command...', disabled = false, commands = [] }: CommandInputProps) {
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showHelp, setShowHelp] = useState(false);
  const [helpPosition, setHelpPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const portalRoot = typeof document !== 'undefined' ? document.body : null;

  // Derive hint from current input value
  const hint = useMemo(() => {
    if (!value.trim()) return null;
    const lowerValue = value.toLowerCase();
    const matchingHint = Object.entries(COMMAND_HINTS).find(([cmd]) =>
      cmd.toLowerCase().startsWith(lowerValue)
    );
    return matchingHint ? matchingHint[1] : null;
  }, [value]);

  useLayoutEffect(() => {
    if (!showHelp) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    setHelpPosition({
      top: rect.bottom + 4,
      left: rect.left + 8,
      width: rect.width - 16,
    });
  }, [showHelp, value]);

  useEffect(() => {
    if (!showHelp) return;

    const updatePosition = () => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      setHelpPosition({
        top: rect.bottom + 4,
        left: rect.left + 8,
        width: rect.width - 16,
      });
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (helpRef.current?.contains(target)) return;
      if (wrapperRef.current?.contains(target)) return;
      setShowHelp(false);
    };

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowHelp(false);
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showHelp]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim()) {
      e.preventDefault();
      const cmd = value.trim();
      onExecute(cmd);
      setHistory(prev => [...prev, cmd]);
      setHistoryIndex(-1);
      setValue('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const newIndex = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(newIndex);
      setValue(history[newIndex]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex >= history.length - 1) {
        setHistoryIndex(-1);
        setValue('');
      } else {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setValue(history[newIndex]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple tab completion
      const lowerValue = value.toLowerCase();
      const match = Object.keys(COMMAND_HINTS).find(cmd =>
        cmd.toLowerCase().startsWith(lowerValue) && cmd.toLowerCase() !== lowerValue
      );
      if (match) {
        setValue(match);
      }
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setHistoryIndex(-1);
  };

  return (
    <div ref={wrapperRef} className="border-t border-[#1a1a1a] relative z-[100]">
      <div className="flex items-center px-4 py-3 bg-[#080808]">
        <span className="text-[#22c55e] mr-2 select-none font-mono text-sm">$</span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 bg-transparent text-[#e0e0e0] text-sm font-mono outline-none placeholder:text-[#444] disabled:opacity-50"
          spellCheck={false}
          autoComplete="off"
          data-testid="command-input"
        />
        <span className="text-[#333] text-xs ml-2 select-none">[Enter]</span>
        {commands.length > 0 && (
          <button
            onClick={() => setShowHelp(!showHelp)}
            className={cn(
              'ml-2 p-1 rounded transition-colors',
              showHelp ? 'text-[#22c55e] bg-[#22c55e]/10' : 'text-[#555] hover:text-[#888] hover:bg-[#1a1a1a]'
            )}
            aria-label="Show available commands"
          >
            <Info className="w-4 h-4" />
          </button>
        )}
      </div>

      {showHelp && commands.length > 0 && helpPosition && portalRoot && createPortal(
        <div
          ref={helpRef}
          className="fixed p-3 bg-[#111] border border-[#333] rounded-lg shadow-xl z-[9999] max-h-[300px] overflow-y-auto"
          style={{ top: helpPosition.top, left: helpPosition.left, width: helpPosition.width }}
        >
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-white">Available Commands</h4>
            <button
              onClick={() => setShowHelp(false)}
              className="p-1 text-[#555] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            {commands.map((cmd, i) => (
              <div
                key={i}
                className="group cursor-pointer hover:bg-[#1a1a1a] rounded px-2 py-1.5 -mx-2 transition-colors"
                onClick={() => {
                  setValue(cmd.command);
                  setShowHelp(false);
                  inputRef.current?.focus();
                }}
              >
                <code className="text-[#22c55e] text-xs font-mono group-hover:text-[#4ade80]">
                  {cmd.command}
                </code>
                <p className="text-[#777] text-xs mt-0.5">{cmd.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-2 border-t border-[#222]">
            <p className="text-[#555] text-xs">
              Click a command to insert it, or type <code className="text-[#666]">reset</code> to restart
            </p>
          </div>
        </div>,
        portalRoot
      )}

      {hint && (
        <div className="px-4 py-2 bg-[#0a0a0a] border-t border-[#1a1a1a]">
          <span className="text-[#555] text-xs font-mono">Hint: {hint}</span>
        </div>
      )}
    </div>
  );
}
