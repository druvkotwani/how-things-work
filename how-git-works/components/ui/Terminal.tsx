'use client';

import { type HTMLAttributes, forwardRef } from 'react';

interface TerminalProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  showHeader?: boolean;
}

const Terminal = forwardRef<HTMLDivElement, TerminalProps>(
  ({ className, title, showHeader = true, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`border border-[#1a1a1a] bg-[#080808] overflow-hidden ${className || ''}`}
        {...props}
      >
        {showHeader && (
          <div className="flex items-center justify-between px-3 py-2 bg-[#0a0a0a] border-b border-[#1a1a1a]">
            <div className="flex items-center gap-2">
              <span className="text-[#333] text-[10px]">●</span>
              <span className="text-[#333] text-[10px]">●</span>
              <span className="text-[#333] text-[10px]">●</span>
            </div>
            {title && (
              <span className="text-[10px] text-[#444] uppercase tracking-wider">{title}</span>
            )}
            <div className="w-12" />
          </div>
        )}
        <div className="p-4 text-sm text-[#888] overflow-x-auto">
          {children}
        </div>
      </div>
    );
  }
);

Terminal.displayName = 'Terminal';

interface TerminalLineProps extends HTMLAttributes<HTMLDivElement> {
  prompt?: string;
  command?: boolean;
}

const TerminalLine = forwardRef<HTMLDivElement, TerminalLineProps>(
  ({ className, prompt = '$', command = false, children, ...props }, ref) => {
    return (
      <div ref={ref} className={`flex gap-2 leading-relaxed ${className || ''}`} {...props}>
        {command && <span className="text-[#22c55e] select-none">{prompt}</span>}
        <span className={command ? 'text-[#e0e0e0]' : 'text-[#555]'}>{children}</span>
      </div>
    );
  }
);

TerminalLine.displayName = 'TerminalLine';

export { Terminal, TerminalLine };
