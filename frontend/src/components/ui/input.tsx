import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, id, className = '', 'aria-invalid': ariaInvalidProp, 'aria-describedby': describedBy, ...props }, ref) => {
    return (
      <div className="text-left">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-400">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={id}
            {...props}
            aria-invalid={error ? true : ariaInvalidProp}
            aria-describedby={error || hint ? [describedBy, id && `${id}-message`].filter(Boolean).join(' ') : describedBy}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm transition-all duration-150 placeholder:text-neutral-400 focus:outline-none focus:ring-2 ${
              leftIcon ? 'pl-9' : ''
            } ${
              error
                ? 'border-2 border-danger-500 hover:border-danger-600 focus:border-danger-600 focus:ring-danger-200 focus-visible:border-danger-600 focus-visible:ring-danger-200'
                : 'border border-neutral-200 hover:border-neutral-300 focus:border-primary-500 focus:ring-primary-100'
            } ${className}`}
          />
        </div>
        {(error || hint) && (
          <p id={id ? `${id}-message` : undefined} className={`mt-0.5 text-[11px] leading-snug ${error ? 'text-danger-600' : 'text-neutral-500'}`}>
            {error || hint}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, id, className = '', 'aria-invalid': ariaInvalidProp, 'aria-describedby': describedBy, ...props }, ref) => {
    return (
      <div>
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          {...props}
          aria-invalid={error ? true : ariaInvalidProp}
          aria-describedby={error || hint ? [describedBy, id && `${id}-message`].filter(Boolean).join(' ') : describedBy}
          className={`w-full rounded-lg border bg-white px-3 py-2 text-sm transition-all duration-150 placeholder:text-neutral-400 focus:outline-none focus:ring-2 ${
            error
              ? 'border-2 border-danger-500 hover:border-danger-600 focus:border-danger-600 focus:ring-danger-200 focus-visible:border-danger-600 focus-visible:ring-danger-200'
              : 'border border-neutral-200 hover:border-neutral-300 focus:border-primary-500 focus:ring-primary-100'
          } ${className}`}
        />
        {(error || hint) && (
          <p id={id ? `${id}-message` : undefined} className={`mt-1.5 text-xs leading-snug ${error ? 'text-danger-600' : 'text-neutral-500'}`}>
            {error || hint}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
