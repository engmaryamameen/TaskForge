'use client';

import { Suspense, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useResendVerification, useVerifyEmail } from '@/features/auth/hooks/useAuth';
import { AuthShell, FormErrorAlert } from '@/features/auth/components';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/types';
import {
  AUTH_ACTION_STACK,
  AUTH_ACTION_STACK_DESKTOP,
  AUTH_ALERT_MARGIN,
  AUTH_HEADER_SECTION,
  AUTH_MOBILE_DOCK_INNER,
  AUTH_MOBILE_PRIMARY_DOCK,
  AUTH_MOBILE_SCROLL_COLUMN,
  AUTH_PAGE_SUBTITLE,
  AUTH_PAGE_TITLE,
} from '@/features/auth/lib/auth-spacing';

function CheckEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email')?.trim() ?? '';
  const resend = useResendVerification();
  const verify = useVerifyEmail();
  const [digits, setDigits] = useState<string[]>(Array(10).fill(''));
  const digitInputs = useRef<Array<HTMLInputElement | null>>([]);
  const code = digits.join('');
  const apiErr = resend.error instanceof ApiError ? resend.error : undefined;
  const verifyErr = verify.error instanceof ApiError ? verify.error : undefined;
  const submitCode = () => {
    if (/^\d{10}$/.test(code)) verify.mutate(code);
  };
  const enterDigits = (index: number, value: string) => {
    const incoming = value.replace(/\D/g, '').slice(0, 10 - index);
    if (!incoming) return;
    setDigits((current) => {
      const next = [...current];
      for (let offset = 0; offset < incoming.length; offset++) next[index + offset] = incoming[offset];
      return next;
    });
    digitInputs.current[Math.min(index + incoming.length, 9)]?.focus();
  };

  return (
    <AuthShell
      compactVisual
      panelTitle={<>Check<br />your inbox.</>}
      panelDescription="A short code keeps your workspace in the right hands."
    >
      <div className="flex min-h-0 flex-1 flex-col lg:block lg:flex-none">
        <div className={AUTH_MOBILE_SCROLL_COLUMN}>
          <header className={AUTH_HEADER_SECTION}>
            <h1 className={AUTH_PAGE_TITLE}>Verify your email</h1>
            <p className={AUTH_PAGE_SUBTITLE}>
              {email ? (
                <>
                  Enter the code sent to <span className="font-medium text-neutral-700">{email}</span>.
                </>
              ) : (
                <>Enter the code from your verification email to activate your account.</>
              )}
            </p>
          </header>

          <form onSubmit={(event) => { event.preventDefault(); submitCode(); }} className="mt-8">
            <label htmlFor="verification-code" className="mb-3 block text-sm font-medium text-[#173a3b]">Verification code</label>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 10 }, (_, index) => (
                <input
                  key={index}
                  ref={(element) => { digitInputs.current[index] = element; }}
                  aria-label={`Verification code digit ${index + 1} of 10`}
                  aria-describedby={index === 0 ? 'verification-code-help' : undefined}
                  id={index === 0 ? 'verification-code' : undefined}
                  className="aspect-square min-w-0 rounded-full border border-[#d9e6e2] bg-white p-0 text-center text-sm font-semibold tabular-nums text-[#173a3b] outline-none transition-colors focus:border-[#258f84] focus:bg-[#eaf8f4] focus:ring-2 focus:ring-[#83ded2]/50 sm:text-base"
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  maxLength={1}
                  value={digits[index]}
                  onFocus={(event) => event.target.select()}
                  onChange={(event) => {
                    if (!event.target.value) {
                      setDigits((current) => current.map((digit, at) => at === index ? '' : digit));
                    } else enterDigits(index, event.target.value);
                  }}
                  onPaste={(event) => {
                    event.preventDefault();
                    enterDigits(index, event.clipboardData.getData('text'));
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Backspace' && !digits[index] && index > 0) {
                      digitInputs.current[index - 1]?.focus();
                    } else if (event.key === 'ArrowLeft' && index > 0) {
                      event.preventDefault(); digitInputs.current[index - 1]?.focus();
                    } else if (event.key === 'ArrowRight' && index < 9) {
                      event.preventDefault(); digitInputs.current[index + 1]?.focus();
                    }
                  }}
                />
              ))}
            </div>
            <p id="verification-code-help" className="mt-3 text-xs text-neutral-500">10 digits · expires in 24 hours. Copy the code from your email and paste it here.</p>
            <Button type="submit" className="mt-6 hidden min-h-[48px] w-full text-[15px] lg:flex" size="lg" loading={verify.isPending} disabled={code.length !== 10}>Verify email</Button>
          </form>

          {verifyErr && <FormErrorAlert className={AUTH_ALERT_MARGIN}><p>{verifyErr.message}</p></FormErrorAlert>}

          {apiErr && (
            <FormErrorAlert className={AUTH_ALERT_MARGIN}>
              <p>{apiErr.message}</p>
            </FormErrorAlert>
          )}

          {resend.isSuccess && <p role="status" className="mt-4 text-sm text-[#087f76]">A new code is on its way. Use the latest email.</p>}

          <div className={`${AUTH_ACTION_STACK_DESKTOP} mt-2`}>
            <Button
              type="button"
              className="min-h-[48px] w-full text-[15px]"
              size="lg"
              variant="secondary"
              loading={resend.isPending}
              disabled={!email}
              onClick={() => email && resend.mutate(email)}
            >
              Resend verification email
            </Button>
            <Button type="button" className="min-h-[48px] w-full text-[15px]" size="lg" variant="ghost" onClick={() => router.push('/login')}>
              Back to sign in
            </Button>
          </div>

          {!email && (
            <p className="mt-4 text-center text-xs leading-relaxed text-neutral-500">
              Missing email in the URL — resend is available after registration or from the sign-in page.
            </p>
          )}
        </div>

        <div className={AUTH_MOBILE_PRIMARY_DOCK}>
          <div className={AUTH_MOBILE_DOCK_INNER}>
            <div className={AUTH_ACTION_STACK}>
              <Button type="button" className="min-h-[48px] w-full text-[15px]" size="lg" loading={verify.isPending} disabled={code.length !== 10} onClick={submitCode}>Verify email</Button>
              <Button
                type="button"
                className="min-h-[48px] w-full text-[15px]"
                size="lg"
                variant="secondary"
                loading={resend.isPending}
                disabled={!email}
                onClick={() => email && resend.mutate(email)}
              >
                Resend verification email
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}

export default function CheckEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-neutral-500">
          Loading…
        </div>
      }
    >
      <CheckEmailContent />
    </Suspense>
  );
}
