import {
  ArrowRight, CheckCircle2, ChevronDown, ChevronUp, LoaderCircle, Mic, Monitor,
  ShieldAlert, Video, Volume2, Wifi,
} from 'lucide-react'
import BrutalistButton from './BrutalistButton.jsx'

// The five device checks (the page uses this list for its progress count).
export const steps = [
  { id: 'microphone', title: 'Microphone Access', description: 'Allow access to your microphone so we can hear your responses.', action: 'Allow Mic Access', shortAction: 'Allow', Icon: Mic },
  { id: 'camera', title: 'Camera Access', description: 'Allow access to your camera for the interview session.', action: 'Allow Camera Access', shortAction: 'Allow', Icon: Video },
  { id: 'speaker', title: 'Speaker Check', description: 'Ensure your speakers are working so you can hear the interview.', action: 'Check Speaker', shortAction: 'Check', Icon: Volume2 },
  { id: 'network', title: 'Network Speed', description: 'Check your internet connection for a stable interview experience.', action: 'Test Network', shortAction: 'Test', Icon: Wifi },
  { id: 'screenShare', title: 'Screen Share', description: 'Share your screen during the interview (e.g., for coding or tasks).', action: 'Share Screen', shortAction: 'Share', Icon: Monitor },
]

// Props come from InterviewPage (state + handlers live there).
export default function SetupSteps({
  requiredSteps,
  completed,
  checks,
  expanded,
  onToggleExpand,
  running,
  runAction,
  speakerPrompt,
  micTestActive,
  micLevel,
  onToggleMicTest,
  onSpeakerConfirm,
  onSpeakerRetry,
  onContinue,
}) {
  const total = requiredSteps.length
  const setupComplete = completed === total

  return (
    <div className="@container grid gap-[clamp(0.5rem,1.4dvh,0.875rem)] [--setup-extra:0px] max-[350px]:gap-1.5 min-[72rem]:[--setup-extra:clamp(0px,calc(8dvh_-_3.3rem),0.5rem)]">
      <div data-page-reveal="setup-progress" className="grid w-full max-w-80 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-2 border-black bg-white px-2 py-1.5 text-xs font-black shadow-[3px_3px_0_#111]">
        <span>Setup Progress</span>
        <div role="progressbar" aria-label="Setup progress" aria-valuemin="0" aria-valuemax={total} aria-valuenow={completed} className={`grid gap-0.5 ${total === 4 ? 'grid-cols-4' : 'grid-cols-5'}`}>
          {requiredSteps.map((step, index) => <span key={step.id} className={`h-2 border border-black ${index < completed ? 'bg-[#5fdc98]' : 'bg-[#eee9df]'}`} />)}
        </div>
        <span aria-live="polite">{completed}/{total}</span>
      </div>

      <div className="grid items-start gap-[calc(clamp(0.375rem,1dvh,0.625rem)_+_var(--setup-extra)/2)] max-[350px]:gap-1 [@media(min-width:64rem)_and_(max-height:36rem)]:grid-cols-2">
        {requiredSteps.map(({ id, title, description, action, shortAction, Icon }, index) => {
          const item = checks[id]
          const isExpanded = expanded === id
          const success = item.status === 'success'
          const error = item.status === 'error' || item.status === 'warning'
          const panelId = `permission-panel-${id}`
          return (
            <article key={id} data-page-reveal={`setup-${id}`} className={`@container min-w-0 border-2 border-black px-[clamp(0.5rem,1.1vw,0.75rem)] py-[calc(clamp(0.375rem,1dvh,0.625rem)_+_var(--setup-extra))] shadow-[3px_3px_0_#111] transition-colors ${success ? 'bg-[#5fdc98]' : error ? 'bg-[#ffe1e4]' : 'bg-[#fffefb]'}`}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 @lg:grid-cols-[auto_minmax(0,1fr)_auto] @lg:gap-x-3">
                <div className={`hidden size-[clamp(1.75rem,6dvh,2.5rem)] place-items-center border-2 border-black @lg:grid ${success ? 'bg-white/70' : error ? 'bg-[#ffb6bf]' : 'bg-[#b290ff]'}`}><Icon aria-hidden="true" className="size-5" strokeWidth={2.5} /></div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-none"><span className="text-[0.68rem] font-black uppercase tracking-wider">Step {index + 1}</span>{success && <span className="inline-flex items-center gap-1 text-[0.68rem] font-black uppercase"><CheckCircle2 size={14} /> Verified</span>}{item.status === 'checking' && <span className="inline-flex items-center gap-1 text-[0.68rem] font-black"><LoaderCircle className="animate-spin" size={14} /> Checking</span>}</div>
                  <h2 className="mt-0.5 text-[clamp(0.875rem,2.5dvh,1rem)] leading-tight font-black wrap-anywhere @lg:text-[clamp(0.875rem,2.5dvh,1.125rem)]">{title}</h2>
                  <p className="hidden text-[clamp(0.75rem,1.8dvh,0.84rem)] font-medium leading-snug @lg:block">{description}</p>
                </div>
                <div className="flex items-center justify-end gap-1.5 @lg:gap-2">
                  {!success && (
                    <button type="button" aria-label={running === id ? `Checking ${title}` : action} disabled={Boolean(running)} onClick={runAction[id]} className="min-h-9 border-2 border-black bg-[#b290ff] px-2 py-1 text-[0.78rem] leading-tight font-black shadow-[2px_2px_0_#111] transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#111] active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/30 disabled:cursor-wait disabled:opacity-60 @lg:px-3">
                      {running === id ? 'Checking…' : <><span className="@min-[16rem]:hidden">{shortAction}</span><span className="hidden @min-[16rem]:inline">{action}</span></>}
                    </button>
                  )}
                  <button type="button" aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${title}`} aria-expanded={isExpanded} aria-controls={panelId} onClick={() => onToggleExpand(id)} className="grid h-9 w-9 shrink-0 place-items-center border-2 border-black bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/30">{isExpanded ? <ChevronUp size={19} aria-hidden="true" /> : <ChevronDown size={19} aria-hidden="true" />}</button>
                </div>
              </div>
              {isExpanded && <div id={panelId} className="mt-2 border-t-2 border-black/40 pt-2" aria-live="polite">
                <p className="mb-1 text-xs font-medium leading-snug @lg:hidden">{description}</p>
                {item.detail && <p className={`flex items-start gap-2 text-sm font-bold ${error ? 'text-[#8b1423]' : ''}`}>{error ? <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" /> : success ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /> : null}<span>{item.detail}</span></p>}
                {success && id === 'microphone' && <><p className="mt-1 text-sm font-medium">We can now hear your responses during the interview.</p><div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={onToggleMicTest} className="border-2 border-black bg-white px-4 py-2 text-sm font-black shadow-[3px_3px_0_#111] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/30">{micTestActive ? 'Stop Mic Test' : 'Test Mic'}</button>{micTestActive && <div className="flex min-w-36 items-center gap-2" aria-label={`Microphone input level ${micLevel}%`}><span className="text-xs font-bold">Input level</span><span className="h-3 w-24 border border-black bg-white"><span className="block h-full bg-[#5fdc98]" style={{ width: `${micLevel}%` }} /></span></div>}</div></>}
                {success && id === 'camera' && <p className="mt-1 text-sm font-medium">Your camera is available for the interview session. The temporary camera stream has been stopped.</p>}
                {success && id === 'speaker' && <p className="mt-1 text-sm font-medium">You confirmed that the test sound is audible.</p>}
                {success && id === 'network' && <><p className="mt-1 text-sm font-medium">{item.detail}</p><p className="mt-2 text-sm font-bold">{item.info}</p></>}
                {success && id === 'screenShare' && <p className="mt-1 text-sm font-medium">Your browser will ask you again when screen sharing begins in the actual interview.</p>}
                {item.status === 'checking' && id === 'speaker' && speakerPrompt && <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={onSpeakerConfirm} className="border-2 border-black bg-[#5fdc98] px-4 py-2 text-sm font-black shadow-[3px_3px_0_#111]">Yes, I can hear it.</button><button type="button" onClick={onSpeakerRetry} className="border-2 border-black bg-white px-4 py-2 text-sm font-black shadow-[3px_3px_0_#111]">Try Again</button></div>}
                {item.info && !success && <p className="mt-2 text-sm font-medium">{item.info}</p>}
              </div>}
            </article>
          )
        })}
      </div>

      <footer data-page-reveal="setup-continue" className="flex flex-col items-center gap-1.5 border-t-2 border-black/20 pt-1.5 text-center">
        <div className="w-full @lg:w-auto">
          <BrutalistButton disabled={!setupComplete} onClick={onContinue} className={`!min-h-10 !w-full !border-2 !px-5 !text-[0.82rem] !shadow-[3px_3px_0_#111] sm:!w-auto ${!setupComplete ? '!cursor-not-allowed !border-[#777] !bg-[#d7d1df] !text-[#555] !shadow-none hover:!translate-x-0 hover:!translate-y-0 hover:!shadow-none' : ''}`} icon={<ArrowRight className="h-4 w-4" />}>Continue to Interview</BrutalistButton>
        </div>
        <p aria-live="polite" className="text-xs font-bold">{setupComplete ? "All checks completed. You're ready to start your interview." : `Please complete all ${total} steps to continue.`}</p>
      </footer>
    </div>
  )
}
