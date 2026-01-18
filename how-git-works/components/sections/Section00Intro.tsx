'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const ASCII_GIT = `
    ██████╗ ██╗████████╗
   ██╔════╝ ██║╚══██╔══╝
   ██║  ███╗██║   ██║
   ██║   ██║██║   ██║
   ╚██████╔╝██║   ██║
    ╚═════╝ ╚═╝   ╚═╝
`;

const COMMIT_GRAPH = `
     ○ ← HEAD
     │
     ○ feat: add merge visualizer
     │
     ○ fix: resolve conflict markers
    /│
   ○ │ branch: feature/demo
   │ │
   ○─┘ merge: main ← feature
   │
   ○ init: project setup
`;

const topics = [
  { num: '01', name: 'snapshots', desc: 'not diffs' },
  { num: '02', name: 'three trees', desc: 'working → staging → repo' },
  { num: '03', name: 'commits', desc: 'SHA, tree, parent' },
  { num: '04', name: '.git/', desc: 'objects, refs, HEAD' },
  { num: '05', name: 'branches', desc: '41-byte pointers' },
  { num: '06', name: 'HEAD', desc: 'where you are' },
  { num: '07', name: 'merging', desc: 'ff, commit, rebase' },
  { num: '08', name: 'conflicts', desc: '<<<<<<< ======= >>>>>>>' },
  { num: '09', name: 'remotes', desc: 'fetch, pull, push' },
  { num: '10', name: 'undoing', desc: 'reset, revert, reflog' },
];

function TypewriterText({ text, delay = 0 }: { text: string; delay?: number }) {
  const [displayed, setDisplayed] = useState('');
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        if (i <= text.length) {
          setDisplayed(text.slice(0, i));
          i++;
        } else {
          clearInterval(interval);
          setTimeout(() => setShowCursor(false), 2000);
        }
      }, 50);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(timeout);
  }, [text, delay]);

  return (
    <span>
      {displayed}
      {showCursor && <span className="cursor-blink text-[#22c55e]">█</span>}
    </span>
  );
}

export function Section00Intro() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="min-h-screen relative overflow-hidden grid-bg noise">
      <div className="max-w-4xl mx-auto px-6 py-20 flex flex-col justify-center min-h-screen">
        {/* Terminal header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-[#737373] text-xs mb-8"
        >
          <span className="text-[#22c55e]">~/how-git-works</span>
          <span className="text-[#737373]"> on </span>
          <span className="text-[#22c55e]">main</span>
          <span className="text-[#737373]"> via </span>
          <span className="text-[#f97316]">⬢ node</span>
        </motion.div>

        {/* ASCII Logo */}
        <motion.pre
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="ascii text-[#22c55e] glow-subtle mb-6 hidden sm:block"
          aria-hidden="true"
        >
          {ASCII_GIT}
        </motion.pre>

        {/* Mobile title */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="sm:hidden text-3xl text-[#22c55e] glow-subtle mb-6"
        >
          GIT
        </motion.h1>

        {/* Main prompt */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <div className="flex items-baseline gap-2 text-lg sm:text-xl mb-4">
            <span className="text-[#22c55e]">$</span>
            {mounted && (
              <TypewriterText text="./understand --interactive --visual" delay={800} />
            )}
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.5 }}
            className="text-[#a3a3a3] max-w-xl leading-relaxed"
          >
            <span className="text-[#737373]">{'//'}</span> Learn how Git actually stores your code.
            <br />
            <span className="text-[#737373]">{'//'}</span> Not the commands. The internals.
            <br />
            <span className="text-[#737373]">{'//'}</span> Through hands-on demos you can break.
          </motion.p>
        </motion.div>

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Topics list */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3 }}
          >
            <div className="text-xs text-[#737373] mb-4 uppercase tracking-wider">
              {'// contents'}
            </div>
            <div className="space-y-1">
              {topics.map((topic, i) => (
                <motion.a
                  key={topic.num}
                  href={`#section-${topic.num}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 3.2 + i * 0.05 }}
                  className="group flex items-baseline gap-3 py-1 hover:bg-[#111] -mx-2 px-2 transition-colors"
                >
                  <span className="text-[#737373] text-xs tabular-nums">{topic.num}</span>
                  <span className="text-[#d4d4d4] group-hover:text-[#22c55e] transition-colors">
                    {topic.name}
                  </span>
                  <span className="text-[#737373] text-xs hidden sm:inline">
                    {topic.desc}
                  </span>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Commit graph visualization */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3.5 }}
            className="hidden lg:block"
          >
            <div className="text-xs text-[#737373] mb-4 uppercase tracking-wider">
              {'// git log --graph --oneline'}
            </div>
            <pre className="text-xs text-[#a3a3a3] leading-relaxed">
              {COMMIT_GRAPH.split('\n').map((line, i) => (
                <div key={i} className="hover:text-[#e5e5e5] transition-colors">
                  {line.includes('○') ? (
                    <>
                      {line.split('○').map((part, j, arr) => (
                        <span key={j}>
                          {j > 0 && <span className="text-[#22c55e]">○</span>}
                          {part}
                        </span>
                      ))}
                    </>
                  ) : line.includes('HEAD') ? (
                    <span>
                      {line.replace('HEAD', '')}
                      <span className="text-[#eab308]">HEAD</span>
                    </span>
                  ) : (
                    line
                  )}
                </div>
              ))}
            </pre>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
