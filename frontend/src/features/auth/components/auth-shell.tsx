import { IconBolt } from '@/components/icons';
import { AuthVisualPanel } from './auth-visual-panel';

type AuthShellProps = {
  children: React.ReactNode;
  panelTitle?: React.ReactNode;
  panelDescription?: string;
  visual?: React.ReactNode;
  compactVisual?: boolean;
};

export function AuthShell({
  children,
  panelTitle = 'Project board',
  panelDescription = 'Tasks grouped by status, with their owners in view.',
  visual,
}: AuthShellProps) {
  return (
    <div className="flex min-h-dvh w-full bg-white text-[#17283A]">
      <aside className="relative z-10 hidden min-h-dvh w-[38%] shrink-0 shadow-[8px_0_28px_rgba(16,35,55,0.08)] xl:block 2xl:w-[32%]" aria-hidden="true">
        {visual ?? <AuthVisualPanel title={panelTitle} description={panelDescription} />}
      </aside>

      <div className="flex min-h-dvh w-full flex-col xl:w-auto xl:flex-1">
        <header className="flex h-[72px] shrink-0 items-center border-b border-[#E7E8E3] px-6 sm:px-10 xl:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#1C5BB8] text-white">
              <IconBolt className="h-[19px] w-[19px]" />
            </div>
            <span className="text-[17px] font-semibold tracking-[-0.045em] text-[#17283A]">TaskForge</span>
          </div>
        </header>

        <main className="flex w-full flex-1 flex-col items-center px-6 pb-8 pt-7 sm:px-10 xl:items-start xl:justify-center xl:px-16 xl:pb-16 xl:pt-0 2xl:px-20">
          <div className="flex w-full max-w-[420px] flex-1 flex-col xl:max-w-[600px] xl:flex-none">
            {children}
          </div>
        </main>

        <footer className="hidden shrink-0 px-16 pb-9 text-[12px] text-[#87929C] xl:block 2xl:px-20">
          © {new Date().getFullYear()} TaskForge
        </footer>
      </div>

    </div>
  );
}
