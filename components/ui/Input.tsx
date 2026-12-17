import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={`w-full p-2 bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary transition placeholder:text-slate-400 text-sm md:text-base ${className}`}
      {...props}
    />
  );
});

Input.displayName = 'Input';