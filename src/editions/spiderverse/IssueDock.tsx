import { ChevronLeft, ChevronRight, Terminal } from 'lucide-react'
import { COMIC_ISSUES, type IssueId } from '../../data/spiderverseIssues'

interface IssueDockProps {
  activeIssue: IssueId
  onSelectIssue: (issue: IssueId) => void
  onOpenTerminal: () => void
}

function IssueDock({ activeIssue, onSelectIssue, onOpenTerminal }: IssueDockProps) {
  const currentIndex = COMIC_ISSUES.findIndex((i) => i.id === activeIssue)
  const prevIssue = currentIndex > 0 ? COMIC_ISSUES[currentIndex - 1] : null
  const nextIssue = currentIndex < COMIC_ISSUES.length - 1 ? COMIC_ISSUES[currentIndex + 1] : null
  const currentMeta = COMIC_ISSUES[currentIndex] || COMIC_ISSUES[0]

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center bg-gradient-to-t from-[#07060d] via-[#07060d]/85 to-transparent pt-6 pb-2.5 sm:pb-4 px-3 pointer-events-none">
      <div className="comic-dock pointer-events-auto flex items-center gap-1.5 sm:gap-3 rounded-xl sm:rounded-2xl px-2.5 py-1.5 sm:px-4 sm:py-2.5 max-w-full shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={() => prevIssue && onSelectIssue(prevIssue.id)}
          disabled={!prevIssue}
          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-slate-200 transition hover:border-[#00f0ff] hover:text-[#00f0ff] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          title={prevIssue ? `Previous: ${prevIssue.title}` : 'At first issue'}
          aria-label="Previous issue"
        >
          <ChevronLeft size={14} />
          <span className="hidden sm:inline">Prev</span>
        </button>

        <div className="flex items-center gap-1 sm:gap-1.5 px-0.5 sm:px-1">
          {COMIC_ISSUES.map((issue) => {
            const active = issue.id === activeIssue
            return (
              <button
                key={issue.id}
                type="button"
                onClick={() => onSelectIssue(issue.id)}
                title={`${issue.number} // ${issue.title}`}
                aria-label={`Go to Issue ${issue.number}: ${issue.shortLabel}`}
                className={`inline-flex items-center justify-center whitespace-nowrap h-7 rounded-md font-mono text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#ffe600] text-[#07060d] px-2.5 shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] -skew-x-6'
                    : 'w-7 bg-white/10 text-slate-300 hover:bg-[#00f0ff]/20 hover:text-[#00f0ff]'
                }`}
              >
                <span>{issue.number}</span>
                {active && (
                  <span className="hidden min-[460px]:inline ml-1">
                    • {issue.shortLabel.toUpperCase()}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => nextIssue && onSelectIssue(nextIssue.id)}
          disabled={!nextIssue}
          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-slate-200 transition hover:border-[#00f0ff] hover:text-[#00f0ff] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          title={nextIssue ? `Next: ${nextIssue.title}` : `End of ${currentMeta.shortLabel}`}
          aria-label="Next issue"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={14} />
        </button>

        <span className="hidden md:inline-block h-5 w-px bg-white/15" aria-hidden="true" />

        <button
          type="button"
          onClick={onOpenTerminal}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#00f0ff]/50 bg-[#00f0ff]/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#00f0ff] hover:bg-[#00f0ff] hover:text-[#07060d] transition cursor-pointer"
          title="Open Holo-Terminal (Press 't')"
        >
          <Terminal size={13} />
          <span>T</span>
        </button>
      </div>
    </div>
  )
}

export default IssueDock
