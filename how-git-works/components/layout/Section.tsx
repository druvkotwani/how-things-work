'use client';

import { type ReactNode, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface SectionProps {
  number: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Section({ number, title, description, children, className }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section
      ref={ref}
      className={`py-20 md:py-28 ${className || ''}`}
      id={`section-${number}`}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Section header */}
        <div className="mb-10">
          {/* Number and title row */}
          <div className="flex items-baseline gap-4 mb-4">
            <span className="text-[#333] text-xs tabular-nums">{number}</span>
            <div className="h-px flex-1 bg-[#1a1a1a] max-w-[60px]" />
          </div>

          <h2 className="text-xl md:text-2xl text-[#e0e0e0] mb-3 tracking-tight">
            {title}
          </h2>

          {description && (
            <p className="text-[#666] max-w-2xl text-sm leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Section content */}
        <div>{children}</div>
      </motion.div>
    </section>
  );
}
