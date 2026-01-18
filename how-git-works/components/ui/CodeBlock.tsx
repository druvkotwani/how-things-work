'use client';

import { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface CodeBlockProps extends HTMLAttributes<HTMLPreElement> {
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
}

const CodeBlock = forwardRef<HTMLPreElement, CodeBlockProps>(
  ({ className, language, filename, showLineNumbers = false, children, ...props }, ref) => {
    const lines = typeof children === 'string' ? children.split('\n') : [];

    return (
      <div className="rounded-lg border border-[#262626] bg-[#0a0a0a] overflow-hidden">
        {(filename || language) && (
          <div className="flex items-center justify-between px-4 py-2 bg-[#111111] border-b border-[#262626]">
            {filename && (
              <span className="text-xs text-[#a3a3a3] font-mono">{filename}</span>
            )}
            {language && (
              <span className="text-xs text-[#737373] font-mono">{language}</span>
            )}
          </div>
        )}
        <pre
          ref={ref}
          className={cn(
            'p-4 font-mono text-sm text-[#e5e5e5] overflow-x-auto',
            className
          )}
          {...props}
        >
          {showLineNumbers && typeof children === 'string' ? (
            <code>
              {lines.map((line, i) => (
                <div key={i} className="flex">
                  <span className="select-none text-[#525252] w-8 text-right pr-4">
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </div>
              ))}
            </code>
          ) : (
            <code>{children}</code>
          )}
        </pre>
      </div>
    );
  }
);

CodeBlock.displayName = 'CodeBlock';

interface InlineCodeProps extends HTMLAttributes<HTMLElement> {}

const InlineCode = forwardRef<HTMLElement, InlineCodeProps>(
  ({ className, ...props }, ref) => (
    <code
      ref={ref}
      className={cn(
        'px-1.5 py-0.5 rounded bg-[#262626] text-[#22c55e] font-mono text-sm',
        className
      )}
      {...props}
    />
  )
);

InlineCode.displayName = 'InlineCode';

export { CodeBlock, InlineCode };
