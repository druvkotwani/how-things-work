'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', children, disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed';

    const variants = {
      default: 'border border-[#222] text-[#888] hover:text-[#e0e0e0] hover:border-[#333] hover:bg-[#111]',
      primary: 'border border-[#22c55e]/30 text-[#22c55e] hover:bg-[#22c55e]/10 hover:border-[#22c55e]/50',
      ghost: 'text-[#555] hover:text-[#888] hover:bg-[#111]',
      danger: 'border border-[#ef4444]/30 text-[#ef4444] hover:bg-[#ef4444]/10 hover:border-[#ef4444]/50',
    };

    const sizes = {
      sm: 'px-2 py-1 text-xs',
      md: 'px-3 py-1.5 text-xs',
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className || ''}`}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
