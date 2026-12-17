import Link from 'next/link';
import { Wordmark } from '@/components/brand/wordmark';
import { AuthVisualPanel } from './auth-visual-panel';

type AuthShellProps = {
  children: React.ReactNode;
  /** Left panel marketing — defaults are productivity-focused */
  panelTitle?: React.ReactNode;
  panelDescription?: string;
  /** Replace entire left column (rare) */
  visual?: React.ReactNode;
  /** Use a shorter left panel on compact auth flows */
  compactVisual?: boolean;
};

const defaultTitle = (
  <>
    Ship work
    <br />
    with clarity.
  </>
);
const defaultDescription =
  'Multi-tenant project management for teams that plan, track, and deliver without the noise.';

export function AuthShell({
  children,
  panelTitle = defaultTitle,
  panelDescription = defaultDescription,
  visual,
  compactVisual = false,
}: AuthShellProps) {
  const desktopMinH = compactVisual ? 'lg:min-h-[520px]' : 'lg:min-h-[600px]';
  const visualW = compactVisual ? 'lg:w-[42%]' : 'lg:w-[46%]';

  return (
    <div className="auth-shell min-h-dvh w-full bg-white text-[#19383A] lg:min-h-screen lg:bg-[#F7FAF9]">
      <div className="flex min-h-dvh w-full flex-col lg:box-border lg:min-h-screen lg:justify-center lg:px-6 lg:py-10">
        <div
          className={`mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col overflow-hidden bg-white lg:min-h-0 ${desktopMinH} lg:h-auto lg:w-full lg:max-w-[1180px] lg:flex-row lg:rounded-3xl lg:border lg:border-neutral-200/80 lg:shadow-[0_25px_50px_-12px_rgba(15,23,42,0.12),0_0_0_1px_rgba(15,23,42,0.04)]`}
        >
          {/* Desktop brand panel */}
          <div className={`relative hidden min-h-0 shrink-0 overflow-hidden lg:block ${visualW}`}>
            {visual ?? <AuthVisualPanel title={panelTitle} description={panelDescription} />}
          </div>

          {/* Mobile brand strip */}
          <div className="flex h-[68px] shrink-0 items-center border-b border-[#76D7C4]/15 bg-[#112226] px-6 lg:hidden">
            <Link href="/" aria-label="TaskForge home" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#258E84]">
              <Wordmark className="text-[22px]" />
            </Link>
          </div>

          {/* Form column */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-start bg-white lg:min-w-0 lg:flex-1 lg:justify-center">
            <div className="mx-auto flex w-full flex-1 flex-col min-h-0 px-6 pt-7 lg:max-w-[500px] lg:flex-none lg:justify-center lg:px-8 lg:py-11 xl:px-8">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
