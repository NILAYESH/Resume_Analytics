import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import InsightPanel from './InsidhtPanel.jsx'

// Reusable ATS Score card (independent of the Dashboard).
//
// Props
//   score      – number 0-100
//   status     – optional label override (defaults to getAtsStatus(score))
//   title      – card heading
//   className  – extra classes for the outer card

const RING_RADIUS = 90
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const ATS_TIPS = [
  {
    title: 'Contact information',
    description: 'Keep your name, email, and phone number easy to find near the top of your résumé.',
  },
  {
    title: 'Clear headings and formatting',
    description: 'Use a simple layout and familiar section names like Experience, Education, and Skills.',
  },
  {
    title: 'Relevant skills and evidence',
    description: 'List skills you can demonstrate and use specific outcomes or numbers to describe your achievements.',
  },
]

function getAtsStatus(score) {
  if (score >= 80) return 'Excellent'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Fair'
  return 'Needs Work'
}

export default function ATSScoreCard({
  score,
  status,
  title = 'ATS Score',
  className = '',
}) {
  const hasScore = Number.isFinite(score)
  const clamped = hasScore ? Math.min(100, Math.max(0, Math.round(score))) : 0
  const statusLabel = status ?? (hasScore ? getAtsStatus(clamped) : 'No score yet')

  // animate the ring from its previous value to the new one
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(clamped))
    return () => cancelAnimationFrame(frame)
  }, [clamped])

  const tipsDialog = useRef(null)

  return (
    <section
      aria-label={title}
      data-page-reveal="dashboard-ats"
      className={`relative flex min-w-0 flex-col justify-center gap-3 border-2 border-[#111] bg-[#5fdc98] p-4 shadow-[6px_6px_0_#111] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-7 sm:py-[clamp(0.5rem,2dvh,1.25rem)] max-[1100px]:flex-row max-[1100px]:gap-2 max-[1100px]:p-2 ${className}`}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="Open ATS improvement tips"
        onClick={() => tipsDialog.current.showModal()}
        className="absolute right-2 top-1 z-10 grid size-10 cursor-pointer place-items-center rounded-full hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] sm:right-3"
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="7" r="1.4" />
          <path d="M9.5 10h4v6h1.4v2H9.5v-2h1.3v-4H9.5z" />
        </svg>
      </button>

      <dialog
        ref={tipsDialog}
        aria-label="ATS improvement tips"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        className="group fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(calc(100%-2rem),clamp(28rem,58vw,42rem))] max-w-none overflow-y-auto bg-transparent pb-[5px] pr-[5px] text-[#111] backdrop:bg-black/45 backdrop:backdrop-blur-sm"
      >
        <div className="relative motion-safe:group-open:animate-[ats-popup-enter_820ms_cubic-bezier(0.2,0.8,0.2,1)]">
          <InsightPanel
            tone="improve"
            title="ATS Areas to Improve"
            items={ATS_TIPS}
            className="[&>header]:pr-12 [&>ul]:pb-[clamp(0.5rem,1.5dvh,0.875rem)] sm:[&>ul>li>div]:py-[clamp(0.5rem,1.45dvh,0.875rem)]"
            icon={<span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full bg-[#f4284f] font-black text-white">!</span>}
          />
          <button
            type="button"
            aria-label="Close ATS improvement tips"
            onClick={() => tipsDialog.current.close()}
            className="absolute right-2 top-2 grid size-7 cursor-pointer place-items-center rounded-sm hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-[#111]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </dialog>

      {/* left: title, big number, status pill */}
      <div className="min-w-0">
        <h2 className="text-[clamp(1.2rem,3.8vh,2.125rem)] font-black uppercase leading-none tracking-tight [@media(max-height:520px)]:text-base">
          {title}
        </h2>
        <p className="mt-4 flex items-end font-black leading-none tracking-tight [@media(max-height:520px)]:mt-1">
          <span className="text-[clamp(2.75rem,10vh,5.5rem)] leading-[0.85] [@media(max-height:520px)]:text-3xl">{hasScore ? clamped : '--'}</span>
          {hasScore && <span className="mb-1 text-[clamp(1.5rem,5vh,2.75rem)] [@media(max-height:520px)]:text-base">%</span>}
        </p>
        <p className="mt-2 inline-block w-fit rounded-full bg-[#b290ff] px-5 py-1.5 text-[clamp(0.9rem,3.2vh,1.875rem)] font-black uppercase leading-none [@media(max-height:520px)]:mt-1 [@media(max-height:520px)]:px-3 [@media(max-height:520px)]:py-1">
          {statusLabel}
        </p>
      </div>

      {/* right: circular progress */}
      <div className="relative mx-auto size-[clamp(5rem,24dvh,13.75rem)] max-w-[36%] shrink-0 sm:mx-0 sm:mr-2 max-[1100px]:mr-0 max-[1100px]:size-[clamp(4rem,12dvh,7rem)] [@media(max-width:1024px)]:hidden [@media(max-height:520px)]:hidden">
        <svg
          viewBox="0 0 220 220"
          className="h-full w-full"
          role="img"
          aria-label={hasScore ? `${title}: ${clamped} percent, ${statusLabel}` : `${title}: not available`}
        >
          <circle cx="110" cy="110" r={RING_RADIUS} fill="none" stroke="#f6f6f6" strokeWidth="20" />
          {/* starts at 12 o'clock and fills counter-clockwise, like the reference */}
          <g transform="translate(110 110) scale(-1 1) rotate(-90)">
            <circle
              r={RING_RADIUS}
              fill="none"
              stroke="#7c5cff"
              strokeWidth="20"
              strokeDasharray={`${(RING_CIRCUMFERENCE * shown) / 100} ${RING_CIRCUMFERENCE}`}
              className="transition-[stroke-dasharray] duration-[900ms] ease-out motion-reduce:transition-none"
            />
          </g>
        </svg>
        <p
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center font-black leading-none tracking-tight"
        >
          <span className="text-[clamp(1.5rem,6vh,3.5rem)]">{hasScore ? clamped : '--'}</span>
          {hasScore && <span className="mt-1 text-[clamp(0.8rem,3vh,1.75rem)]">%</span>}
        </p>
      </div>
    </section>
  )
}
