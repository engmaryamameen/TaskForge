'use client';

import { forwardRef, useId, useState } from 'react';

type PasswordInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> & {
  label?: string;
  error?: string;
  hint?: string;
  /** Shown on the toggle control for assistive tech */
  toggleSrLabel?: string;
  /** Sign-in vs sign-up vs reset — drives sensible defaults */
  autoCompleteMode?: 'current-password' | 'new-password';
};

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      label,
      error,
      hint,
      id,
      className = '',
      'aria-invalid': ariaInvalidProp,
      'aria-describedby': describedBy,
      toggleSrLabel = 'Show password',
      autoCompleteMode,
      autoComplete,
      disabled,
      ...props
    },
    ref,
  ) => {
    const genId = useId();
    const inputId = id ?? genId;
    const [visible, setVisible] = useState(false);
    const resolvedAuto =
      autoComplete ?? (autoCompleteMode === 'current-password' ? 'current-password' : 'new-password');

    return (
      <div className="text-left">
        {label && (
          <label htmlFor={inputId} className="mb-1.5 block text-left text-sm font-medium text-neutral-700">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={visible ? 'text' : 'password'}
            disabled={disabled}
            autoComplete={resolvedAuto}
            {...props}
            aria-invalid={error ? true : ariaInvalidProp}
            aria-describedby={[describedBy, error || hint ? `${inputId}-message` : null].filter(Boolean).join(' ') || undefined}
            className={`min-h-[48px] w-full rounded-xl border bg-white px-4 py-3 pr-12 text-base leading-normal transition-all duration-150 placeholder:text-neutral-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-50 sm:text-[15px] ${
              error
                ? 'border-2 border-danger-500 hover:border-danger-600 focus:border-danger-600 focus:ring-danger-200 focus-visible:border-danger-600 focus-visible:ring-danger-200'
                : 'border border-neutral-200 hover:border-neutral-300 focus:border-primary-500 focus:ring-primary-100'
            } ${className}`}
          />
          <button
            type="button"
            disabled={disabled}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-[#657A83] transition-colors hover:text-[#187E74] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#54BCAD] disabled:opacity-50"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : toggleSrLabel}
            aria-pressed={visible}
          >
            <span className={`auth-password-eye ${visible ? 'auth-password-eye--hidden' : ''}`} aria-hidden="true" />
          </button>
        </div>
        {(error || hint) && (
          <p id={`${inputId}-message`} className={`mt-1.5 text-xs leading-snug ${error ? 'text-danger-600' : 'text-neutral-500'}`}>
            {error || hint}
          </p>
        )}
      </div>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';
