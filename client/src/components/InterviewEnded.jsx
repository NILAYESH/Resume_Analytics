import { CheckCircle2 } from 'lucide-react'

// Shown for a few seconds after the interview ends. Props: duration ('18:42')
export default function InterviewEnded({ duration, submissionNotice, error, onRetry }) {
  return (
    <div className="mx-auto grid w-full flex-1 place-items-center">
      <section className="w-full max-w-3xl border-[3px] border-black bg-white p-[clamp(0.75rem,5vmin,3rem)] text-center shadow-[6px_6px_0_#111]">
        <div className="mx-auto grid size-[clamp(2rem,8vmin,4rem)] place-items-center border-2 border-black bg-[#ffd93b]"><CheckCircle2 aria-hidden="true" className="size-[60%]" /></div>
        <h1 className="mt-[clamp(0.5rem,2dvh,1.25rem)] text-[clamp(1.375rem,5vmin,2.25rem)] font-black leading-tight">Interview Ended</h1>
        <p className="mt-2 text-[clamp(0.875rem,2.5vmin,1.125rem)] font-medium">Your interview session has ended. Duration: {duration}.</p>
        {submissionNotice && <p className="mt-2 text-sm font-bold">{submissionNotice}</p>}
        {error ? (
          <div role="alert" className="mt-3">
            <p>{error}</p>
            {onRetry && <button type="button" className="mt-2 underline" onClick={onRetry}>Retry evaluation</button>}
          </div>
        ) : <p role="status" className="mt-3">Preparing your results…</p>}
      </section>
    </div>
  )
}
