import ResultCard from './ResultCard.jsx'
import ScoreDonut, { getOverallLabel, getScoreTone } from './ScoreDonut.jsx'

// little ascending bars shown in the verdict pill
function BarsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0">
      <rect x="3" y="13" width="4.5" height="8" rx="1" fill="#6b2bf0" />
      <rect x="9.75" y="8" width="4.5" height="13" rx="1" fill="#936efc" />
      <rect x="16.5" y="3" width="4.5" height="18" rx="1" fill="#b290ff" />
    </svg>
  )
}

// "Overall Score" box: big ring + verdict pill.
export default function OverallScoreCard({ score, compact = false, className = '' }) {
  const tone = getScoreTone(score)

  return (
    <ResultCard
      aria-label="Overall score"
      className={`bg-[#e6defd] ${compact ? 'grid grid-cols-[auto_minmax(0,1fr)] content-center items-center gap-x-2.5 gap-y-1 p-2' : 'flex flex-col items-center px-4 py-[clamp(0.625rem,2dvh,1rem)]'} ${className}`}
    >
      <h2 className={`font-extrabold leading-none tracking-tight ${compact ? 'col-start-2 text-base' : 'text-[clamp(1.125rem,3dvh,1.5rem)]'}`}>Overall Score</h2>

      <div className={compact ? 'col-start-1 row-span-2 row-start-1' : 'my-auto py-2'}>
        <ScoreDonut score={score} color={tone.color} stroke={14} direction="ccw" className={compact ? 'w-[clamp(3rem,8dvh,4.25rem)]' : 'w-[clamp(6rem,17dvh,16rem)]'}>
          <span className={`font-black leading-none tracking-tight ${compact ? 'text-lg' : 'text-[clamp(2rem,6dvh,4.25rem)]'}`}>{score}</span>
          <span className={`font-medium leading-none ${compact ? 'text-[0.6rem]' : 'mt-1 text-base'}`}>/ 100</span>
        </ScoreDonut>
      </div>

      <p className={`flex w-full items-center gap-2 rounded-[3px] bg-[#d3c5fb] leading-tight ${compact ? 'col-start-2 px-2 py-1 text-xs' : 'justify-center px-3 py-1.5 text-[15px]'}`}>
        <BarsIcon />
        {getOverallLabel(score)}
      </p>
    </ResultCard>
  )
}
