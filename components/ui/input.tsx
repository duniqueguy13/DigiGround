import * as React from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-9 w-full rounded-md border border-[#2a2a2a] bg-[#111] px-3 py-1 text-sm text-[#f0f0f0] shadow-sm transition-colors placeholder:text-[#555] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c0392b] disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export { Input };
