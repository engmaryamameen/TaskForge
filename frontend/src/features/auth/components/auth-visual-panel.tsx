type AuthVisualPanelProps = {
  title: React.ReactNode;
  description: string;
};

const columns = [
  {
    name: 'To do',
    count: '1',
    marker: 'bg-[#DDA46D]',
    cards: [
      { title: 'Shape the brief', tag: 'Planning', owner: 'MA' },
    ],
  },
  {
    name: 'In progress',
    count: '1',
    marker: 'bg-[#4F76D2]',
    cards: [{ title: 'Review mobile flow', tag: 'Design', owner: 'SK' }],
  },
  {
    name: 'Done',
    count: '1',
    marker: 'bg-[#6EA98B]',
    cards: [{ title: 'Share team notes', tag: 'Research', owner: 'AR' }],
  },
];

export function AuthVisualPanel({ title, description }: AuthVisualPanelProps) {
  return (
    <div className="flex h-full min-h-[680px] flex-col overflow-hidden border-l border-[#0C1C2A] bg-[#132737] px-8 pb-8 pt-10 text-white xl:px-12 xl:pt-12">
      <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-white/15 pb-5 text-[11px] font-semibold uppercase tracking-[0.17em] text-[#B1C3CE]">
          <span>TaskForge / Workspace view</span>
          <span className="rounded-full border border-white/20 px-3 py-1 text-[10px] tracking-[0.13em]">Sample data</span>
        </div>

        <div className="pt-12 xl:pt-16">
          <h2 className="text-[2.25rem] font-semibold tracking-[-0.055em] text-[#F6F8F6] xl:text-[2.75rem]">{title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#B7C7D1]">{description}</p>
        </div>

        <div className="mt-9 overflow-hidden rounded-[14px] border border-white/15 bg-[#F7F8F6] shadow-[0_24px_60px_rgba(0,0,0,0.24)] xl:mt-11">
          <div className="flex items-center justify-between gap-3 border-b border-[#E1E5E4] bg-white px-5 py-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#7A8992]">Project</p>
              <p className="mt-0.5 truncate text-[16px] font-semibold tracking-[-0.025em] text-[#17283A]">Website refresh</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 rounded-md bg-[#EEF3FA] px-2.5 py-1.5 text-[11px] font-semibold text-[#25549B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3775D3]" /> Board
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 p-3 sm:gap-3 sm:p-4">
            {columns.map((column) => (
              <div key={column.name} className="min-w-0 rounded-lg bg-[#EDF0EF] p-2.5 sm:p-3">
                <div className="mb-3 flex items-center justify-between gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#51636F]">
                  <span className="flex min-w-0 items-center gap-1.5 truncate"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${column.marker}`} />{column.name}</span>
                  <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[#6C7A83]">{column.count}</span>
                </div>
                <div className="space-y-2">
                  {column.cards.map((card) => (
                    <div key={card.title} className="min-h-[105px] rounded-md border border-[#DFE4E2] bg-white p-2.5 shadow-[0_1px_2px_rgba(25,43,58,0.05)] sm:p-3">
                      <p className="text-[12px] font-semibold leading-[1.35] text-[#1E3040] sm:text-[13px]">{card.title}</p>
                      <div className="mt-4 flex items-center justify-between gap-1">
                        <span className="truncate rounded bg-[#F3F5F4] px-1.5 py-1 text-[10px] font-medium text-[#6E7D85]">{card.tag}</span>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DDE8F5] text-[9px] font-bold text-[#315C97]">{card.owner}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
