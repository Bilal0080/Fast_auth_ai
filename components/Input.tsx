import React, { forwardRef } from 'react';
import { LucideIcon } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: LucideIcon;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon: Icon, className, ...props }, ref) => {
    return (
      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          {label}
        </label>
        <div className="relative group">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500 z-10 transition-colors duration-300 group-focus-within:text-fastapi dark:group-focus-within:text-fastapi-light">
              <Icon size={18} />
            </div>
          )}
          <input
            ref={ref}
            className={`
              w-full rounded-lg border bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100
              transition-all duration-300 ease-out origin-center
              placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none 
              ${Icon ? 'pl-10' : ''}
              ${
                error
                  ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 dark:focus:ring-red-500/20'
                  : 'border-slate-300 dark:border-slate-700 focus:border-fastapi dark:focus:border-fastapi-light focus:ring-4 focus:ring-fastapi/10 dark:focus:ring-fastapi/20 hover:border-slate-400 dark:hover:border-slate-600 focus:shadow-lg focus:shadow-fastapi/5'
              }
              focus:scale-[1.02] 
              ${className}
            `}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1 text-xs text-red-500 font-medium animate-pulse">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;