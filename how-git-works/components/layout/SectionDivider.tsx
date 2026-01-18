'use client';

interface SectionDividerProps {
  className?: string;
}

export function SectionDivider({ className }: SectionDividerProps) {
  return (
    <div className={`py-4 ${className || ''}`}>
      <div className="flex items-center gap-4 text-[#1a1a1a]">
        <div className="h-px flex-1 bg-[#1a1a1a]" />
        <span className="text-xs">{'///'}</span>
        <div className="h-px flex-1 bg-[#1a1a1a]" />
      </div>
    </div>
  );
}
