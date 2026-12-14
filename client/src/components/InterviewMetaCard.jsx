import { CalendarDays, Clock3 } from 'lucide-react'
import ResultCard from './ResultCard.jsx'

// Small box at the top right: interview date + duration (fixed px sizes).
export default function InterviewMetaCard({ date, duration, compact = false, className = '' }) {
  const iconSize = compact ? 'size-4' : 'size-7'
  const labelSize = compact ? 'text-[0.7rem]' : 'text-sm'
  const valueSize = compact ? 'text-xs' : 'text-base'
  return (
    <ResultCard
      aria-label="Interview details"
      className={`flex max-w-full flex-wrap items-center gap-y-1 bg-[#ebe6fc] ${compact ? 'gap-x-2 px-2 py-1.5' : 'gap-x-4 px-4 py-2'} ${className}`}
    >
      <div className="flex items-center gap-2">
        <CalendarDays aria-hidden="true" className={`${iconSize} shrink-0 stroke-[1.8]`} />
        <div className="leading-tight">
          <p className={`${labelSize} font-medium`}>Interview Date</p>
          <p className={`${valueSize} font-extrabold tracking-tight`}>{date}</p>
        </div>
      </div>

      <span aria-hidden="true" className={`${compact ? 'h-6' : 'h-9'} w-0.5 shrink-0 bg-[#111]`} />

      <div className="flex items-center gap-2">
        <Clock3 aria-hidden="true" className={`${iconSize} shrink-0 stroke-[1.8]`} />
        <div className="leading-tight">
          <p className={`${labelSize} font-medium`}>Duration</p>
          <p className={`${valueSize} font-extrabold tracking-tight`}>{duration}</p>
        </div>
      </div>
    </ResultCard>
  )
}
