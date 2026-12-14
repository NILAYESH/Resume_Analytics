import { useEffect, useState } from 'react'

// Top white box of the analysis page:
//   match score ring | company + role | message
// Props: matchScore (0-100), company, role, summary

// circular score, starts at 12 o'clock and fills counter-clockwise like the reference
function ScoreRing({ score }) {
  const value = Math.min(100, Math.max(0, Math.round(Number(score) || 0)))
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(frame)
  }, [value])

  const radius = 64
  const circumference = 2 * Math.PI * radius

  return (
    <div className="relative size-[clamp(2.6rem,10dvh,4.5rem)] min-[72rem]:size-[clamp(4.5rem,14dvh,9rem)]">
      <svg viewBox="0 0 150 150" className="h-full w-full" role="img" aria-label={`Match score ${value} percent`}>
        <circle cx="75" cy="75" r={radius} fill="none" stroke="#d3cbea" strokeWidth="22" />
        <g transform="translate(75 75) scale(-1 1) rotate(-90)">
          <circle
            r={radius}
            fill="none"
            stroke="#6d3df2"
            strokeWidth="22"
            strokeDasharray={`${(circumference * shown) / 100} ${circumference}`}
            className="transition-[stroke-dasharray] duration-[900ms] ease-out motion-reduce:transition-none"
          />
        </g>
      </svg>
      <p
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center text-[clamp(0.875rem,3dvh,1.5rem)] font-extrabold leading-none tracking-tight min-[72rem]:text-[clamp(1.25rem,4dvh,2.25rem)]"
      >
        {value}%
      </p>
    </div>
  )
}

export default function AnalysisSummaryCard({ matchScore, company, role, summary }) {
  return (
    <section data-page-reveal="jd-summary" aria-label="Analysis summary" className="relative">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] border-2 border-[#111] bg-white shadow-[5px_5px_0_#111] min-[72rem]:grid-cols-[auto_minmax(8rem,1fr)_minmax(0,2fr)]">
        <div className="grid place-items-center bg-[#e6deff] p-2 sm:px-4">
          <ScoreRing score={matchScore} />
        </div>

        <div className="flex min-w-0 flex-col justify-center border-l border-[#111] p-2 sm:px-4">
          <p className="w-fit max-w-full border-2 border-[#111] bg-[#b290ff] px-1.5 py-0.5 text-[clamp(0.875rem,3dvh,1.75rem)] font-extrabold leading-tight wrap-anywhere shadow-[3px_3px_0_#111]">
            {company}
          </p>
          <p className="mt-1.5 text-[clamp(0.75rem,2dvh,1.125rem)] font-bold leading-snug wrap-anywhere">
            {role}
          </p>
        </div>

        <p className="col-span-2 min-w-0 self-stretch border-t border-[#111] p-2 text-[clamp(0.75rem,1.95dvh,1.0625rem)] leading-snug wrap-anywhere sm:px-4 min-[72rem]:col-span-1 min-[72rem]:content-center min-[72rem]:border-t-0 min-[72rem]:border-l">
          {summary}
        </p>
      </div>

    </section>
  )
}
