import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Calendar,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  MapPin,
  UserRound,
  X,
} from 'lucide-react'

import useJobFinderStore from '../stores/jobFinderStore.js'
import useUserStore from '../stores/userStore.js'

function CodeSlashIcon({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
      <line x1="14" y1="4" x2="10" y2="20" />
    </svg>
  )
}

const CHIP_TONES = ['bg-[#b290ff]', 'bg-[#ffe74a]'] // lavender, yellow, alternating like the reference
const bannerClass = 'flex items-center gap-[clamp(0.5rem,2dvh,1.25rem)] border-2 border-[#111] bg-[#5fdc98] p-[clamp(0.5rem,2.3dvh,1.5rem)] shadow-[5px_5px_0_#111] @lg:shadow-[8px_8px_0_#111] [@media(max-height:32rem)_and_(max-width:22rem)]:p-1.5'
const avatarClass = 'grid size-[clamp(2rem,7dvh,3.5rem)] place-items-center overflow-hidden rounded-full border-2 border-[#111] bg-[#b290ff] @lg:size-[clamp(3rem,14dvh,8.25rem)]'
const cardClass = 'flex w-full min-w-0 flex-col border-2 border-[#111] bg-white p-[clamp(0.5rem,1.7dvh,1.25rem)] shadow-[5px_5px_0_#111] @lg:shadow-[7px_7px_0_#111] [@media(max-height:32rem)_and_(max-width:22rem)]:p-1.5'
const jobsGridClass = 'grid grid-cols-1 gap-[clamp(0.625rem,2.25dvh,1.25rem)] @lg:grid-cols-2 [@media(max-height:32rem)]:@sm:grid-cols-2 [@media(max-height:32rem)_and_(max-width:22rem)]:gap-2'

function JobFinderSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Finding jobs that match your resume.</span>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className={bannerClass}>
          <div className="flex shrink-0 items-center justify-center sm:pr-6">
            <div className={avatarClass}>
              <UserRound className="size-1/2 text-black/20 motion-safe:animate-pulse" />
            </div>
          </div>
          <div className="hidden w-0.5 shrink-0 bg-[#111] sm:block" />
          <div className="min-w-0 flex-1 sm:pl-6">
            <div className="flex flex-wrap gap-3 motion-safe:animate-pulse">
              <div className="h-9 w-24 rounded-full bg-[#b290ff] sm:h-10" />
              <div className="h-9 w-36 rounded-full bg-[#ffe74a] sm:h-10" />
              <div className="h-9 w-32 rounded-full bg-[#b290ff] sm:h-10" />
            </div>
            <div className="mt-4 space-y-2 motion-safe:animate-pulse">
              <div className="h-4 w-11/12 rounded bg-black/15" />
              <div className="h-4 w-2/3 rounded bg-black/15" />
            </div>
          </div>
        </div>
        <div className={`${jobsGridClass} pb-2 pr-2 pt-1`}>
          {[0, 1].map(index => (
            <div key={index} className={cardClass}>
              <div className="motion-safe:animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="size-16 shrink-0 rounded-lg bg-[#ded1ff] sm:size-[72px]" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-5 w-4/5 rounded bg-black/15" />
                    <div className="h-3 w-3/5 rounded bg-black/10" />
                  </div>
                </div>
                <div className="mt-5 space-y-2">
                  <div className="h-4 rounded bg-black/10" />
                  <div className="h-4 w-4/5 rounded bg-black/10" />
                  <div className="h-4 w-11/12 rounded bg-black/10" />
                </div>
                <div className="mt-4 h-4 w-20 rounded bg-[#ded1ff]" />
                <div className="mt-5 h-12 border-2 border-black/20 bg-[#e5dbff] shadow-[6px_6px_0_#dedade]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProfileSummaryBanner({ profile, avatarUrl }) {
  const years = profile.yearsOfExperience
  const chips = [
    { label: profile.experienceLevel, icon: GraduationCap },
    { label: Number.isFinite(years) ? `${years} ${years === 1 ? 'year' : 'years'} of experience` : null, icon: Calendar },
    ...(profile.developerTypes || []).map((role) => ({ label: role, icon: CodeSlashIcon })),
  ].filter((chip) => chip.label)

  return (
    <section
      aria-label="Your profile summary"
      data-page-reveal="job-summary"
      className={`${bannerClass} [@media(max-height:36rem)_and_(max-width:36rem)]:block`}
    >
      <div className="flex shrink-0 items-center justify-center [@media(width<426px)]:hidden [@media(max-height:36rem)_and_(max-width:36rem)]:float-left [@media(max-height:36rem)_and_(max-width:36rem)]:mr-2">
        <div className={avatarClass}>
          {avatarUrl ? (
            <img src={avatarUrl} alt="Your profile" className="h-full w-full object-cover" />
          ) : (
            <UserRound aria-hidden="true" className="h-1/2 w-1/2 text-[#111]" />
          )}
        </div>
      </div>

      <span aria-hidden="true" className="hidden w-0.5 shrink-0 self-stretch bg-[#111] @lg:block" />

      <div id="job-profile-summary" className="min-w-0 flex-1">
        <ul className="flex flex-wrap gap-1 @lg:gap-2 [@media(max-height:36rem)_and_(max-width:36rem)]:hidden">
          {chips.slice(0, 5).map(({ label, icon: Icon }, index) => (
            <li
              key={`${label}-${index}`}
              className={`flex min-w-0 max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-extrabold leading-tight tracking-tight @lg:px-2.5 @lg:text-[clamp(0.75rem,1.9dvh,1.05rem)] ${CHIP_TONES[index % CHIP_TONES.length]} ${index >= 2 ? '@max-lg:hidden [@media(max-height:36rem)]:hidden' : ''}`}
            >
              <Icon aria-hidden="true" className="size-3 shrink-0 stroke-[2.5] @lg:size-5" />
              <span className="min-w-0 truncate">{label}</span>
            </li>
          ))}
        </ul>

        <p className="mt-1.5 text-xs leading-snug wrap-anywhere @lg:text-[clamp(0.875rem,2.15dvh,1.25rem)] [@media(max-height:36rem)_and_(max-width:36rem)]:mt-0 [@media(max-height:36rem)_and_(max-width:36rem)]:text-[0.7rem] [@media(max-height:36rem)_and_(max-width:36rem)]:leading-tight">
          <span className={LABEL}>Resume Summary:</span> {profile.profileSummary}
        </p>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 3. JobCard  (one job recommendation)
// ---------------------------------------------------------------------------
// Coloured square with the company letter (also used in the details dialog)
function JobLogo({ company, className = 'h-[72px] w-[72px] text-[40px]' }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-lg bg-[#7b2ff0] font-extrabold leading-none text-white ${className}`}
    >
      {company?.trim()[0]?.toUpperCase() || '?'}
    </span>
  )
}

const LABEL = 'font-extrabold text-[#6b2bf0]'
const BODY = 'text-xs leading-snug tracking-tight @lg:text-[clamp(0.875rem,1.95dvh,1.125rem)]'

function JobCard({ job, onReadMore }) {
  return (
    <article className={cardClass}>
      <div className="flex items-center gap-2 @lg:gap-3">
        <JobLogo company={job.company} className="size-[clamp(1.75rem,5.5dvh,2.5rem)] text-lg @lg:size-[clamp(2.5rem,8dvh,4.5rem)] @lg:text-[clamp(1.25rem,4.6dvh,2.5rem)]" />
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-[0.875rem] font-extrabold leading-tight tracking-tight wrap-anywhere @lg:text-[clamp(1rem,2.55dvh,1.375rem)] [@media(max-height:32rem)_and_(max-width:22rem)]:text-xs">
            {job.title}
          </h3>
          <p className={`mt-0.5 line-clamp-1 wrap-anywhere @lg:line-clamp-2 ${BODY} [@media(max-height:32rem)_and_(max-width:22rem)]:leading-none`}>
            <span>{job.company || 'Company unspecified'}</span>
            <span aria-hidden="true"> | </span>
            <span>
              <MapPin aria-hidden="true" className="mr-1 inline-block size-3 align-[-0.125em] stroke-[2.5] @lg:size-4" />
              {job.location || 'Location unspecified'}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-2 hidden space-y-1.5 @lg:block [@media(max-height:34rem)]:hidden">
        <p className={`line-clamp-2 wrap-anywhere [@media(min-height:46rem)]:line-clamp-3 ${BODY}`}>
          <span className={LABEL}>Match Reason:</span> {job.matchReason || 'No match explanation provided.'}
        </p>
        <div className="hidden @xl:block">
          <p className={`hidden wrap-anywhere [@media(min-height:38rem)]:line-clamp-2 ${BODY}`}>
            <span className={LABEL}>Job Description:</span> {job.description || 'See the listing for details.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 @lg:flex-col @lg:items-stretch @lg:gap-2.5 @lg:pt-3 [@media(max-height:34rem)]:flex-row [@media(max-height:34rem)]:items-center [@media(max-height:34rem)]:pt-2 [@media(max-height:32rem)_and_(max-width:22rem)]:pt-1">
        <button
          type="button"
          onClick={() => onReadMore(job)}
          aria-haspopup="dialog"
          aria-label={`Read more about ${job.title} ${job.company ? 'at ' + job.company : ''}`}
          className="inline-flex min-h-8 w-fit shrink-0 items-center gap-1 font-extrabold text-xs text-[#6b2bf0] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b2bf0] @lg:text-sm"
        >
          Read More
          <ChevronDown aria-hidden="true" className="size-3 stroke-[3] @lg:size-4" />
        </button>

        {job.applyUrl && (
          <a
            href={job.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Apply for ${job.title} ${job.company ? 'at ' + job.company : ''} (opens in a new tab)`}
            className="flex min-h-8 min-w-0 flex-1 items-center justify-center gap-1.5 border-2 border-[#111] bg-[#6b2bf0] px-2 py-1 text-sm font-extrabold tracking-tight text-white shadow-[3px_3px_0_#111] transition-[transform,box-shadow] duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none @lg:min-h-[clamp(2.25rem,6dvh,3.25rem)] @lg:flex-none @lg:gap-2 @lg:text-[clamp(1.125rem,3.25dvh,1.875rem)] @lg:shadow-[5px_5px_0_#111] [@media(max-height:34rem)]:flex-1"
          >
            Apply
            <ExternalLink aria-hidden="true" className="size-3.5 stroke-[2.5] @lg:size-5" />
          </a>
        )}
      </div>
    </article>
  )
}

// ---------------------------------------------------------------------------
// 4. JobDetailsModal  (expanded job, light blurred background)
// ---------------------------------------------------------------------------
// Expanded view of one job. It opens over the page with a light blurred
// background (rendered in a portal so it also covers the sidebar and navbar).
// Closes with the X button, the Escape key, or a click on the blurred area.

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 text-lg font-black uppercase leading-none tracking-tight text-[#6b2bf0]">{title}</h3>
      {children}
    </section>
  )
}

function JobDetailsModal({ job, onClose }) {
  const dialogRef = useRef(null)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    const frame = requestAnimationFrame(() => setEntered(true))
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [])

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab') return

    // keep keyboard focus inside the dialog
    const items = dialogRef.current?.querySelectorAll(FOCUSABLE)
    if (!items?.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return createPortal(
    <div
      onKeyDown={handleKeyDown}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-white/30 p-4 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-details-title"
        tabIndex={-1}
        className={`flex max-h-[90vh] w-full max-w-3xl flex-col border-2 border-[#111] bg-white text-[#111] shadow-[10px_10px_0_#111] outline-none transition-[transform,opacity] duration-200 motion-reduce:transition-none ${
          entered ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* header */}
        <header className="flex items-start gap-4 border-b-2 border-[#111] bg-[#5fdc98] p-5">
          <JobLogo company={job.company} className="h-16 w-16 text-4xl sm:h-[72px] sm:w-[72px] sm:text-[40px]" />
          <div className="min-w-0 flex-1">
            <h2 id="job-details-title" className="text-xl font-black leading-tight tracking-tight sm:text-2xl">
              {job.title}
            </h2>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-base font-semibold">
              <span>{job.company || 'Company unspecified'}</span>
              <span aria-hidden="true">|</span>
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                {job.location || 'Location unspecified'}
              </span>
            </p>
            {job.postedAgo && <p className="mt-1 text-sm">{job.postedAgo}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close job details"
            className="grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-white transition-colors hover:bg-[#ffe74a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/40"
          >
            <X aria-hidden="true" className="h-6 w-6 stroke-[3]" />
          </button>
        </header>

        {/* scrollable details */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 [scrollbar-color:#111_#efefef] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar-thumb]:bg-[#111] [&::-webkit-scrollbar-track]:bg-[#efefef] sm:p-6">
          {Number.isFinite(job.matchPercentage) && (
            <span className="rounded-full bg-[#b290ff] px-4 py-1.5 font-bold">{job.matchPercentage}% match</span>
          )}

          <Section title="Match Reason">
            <p className="text-base leading-snug">{job.matchReason || 'No match explanation provided.'}</p>
          </Section>

          <Section title="Job Description">
            <p className="text-base leading-snug">{job.description || 'See the listing for details.'}</p>
          </Section>

        </div>

        {/* footer */}
        {job.applyUrl && (
          <footer className="border-t-2 border-[#111] p-5">
            <a
              href={job.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Apply for ${job.title} ${job.company ? 'at ' + job.company : ''} (opens in a new tab)`}
              className="flex w-full items-center justify-center gap-3 border-2 border-[#111] bg-[#6b2bf0] py-3 text-2xl font-extrabold tracking-tight text-white shadow-[6px_6px_0_#111] transition-[transform,box-shadow] duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#111] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/40 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Apply
              <ExternalLink aria-hidden="true" className="h-6 w-6 stroke-[2.5]" />
            </a>
          </footer>
        )}
      </div>
    </div>,
    document.body
  )
}

// ---------------------------------------------------------------------------
// 5. Page
// ---------------------------------------------------------------------------
// dot grid + staircase from the reference (desktop only, purely decorative)
// They sit at the top of the page and scroll away with it.
function Decorations() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[24%] top-3 hidden h-[110px] w-[170px] bg-[radial-gradient(circle,#111_1.8px,transparent_2.2px)] [background-size:20px_20px] 2xl:block"
      />
      {/* the lavender block continues behind the banner and shows past its right edge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 170 113"
        className="pointer-events-none absolute right-0 top-6 hidden h-[113px] w-[170px] xl:block"
      >
        <rect x="73" y="0" width="97" height="113" fill="#b290ff" />
        <rect x="67" y="0" width="6" height="67" fill="#111" />
        <rect x="33" y="20" width="34" height="47" fill="#111" />
        <rect x="0" y="45" width="33" height="22" fill="#111" />
      </svg>
    </>
  )
}

function JobList({ jobs, onReadMore }) {
  return (
    <ul className={jobsGridClass}>
      {jobs.map(job => (
        <li key={job._id || job.url} data-page-reveal={`job-${job._id || job.url}`} className="flex min-w-0">
          <JobCard job={job} onReadMore={onReadMore} />
        </li>
      ))}
    </ul>
  )
}

export default function JobFinder() {
  const { jobResults, loading, error, findJobs } = useJobFinderStore()
  const avatarUrl = useUserStore(state => state.userAllData?.imageUrl)
  const [selectedJob, setSelectedJob] = useState(null)
  const jobs = jobResults?.jobs ?? []

  useEffect(() => {
    findJobs()
  }, [findJobs])

  return (
    <div className="@container relative isolate flex w-full min-w-0 flex-1 flex-col overflow-x-clip bg-[#f7f7f7] px-2.5 pb-2.5 text-[#111] sm:px-6 sm:pb-4 [@media(max-height:34rem)]:pb-2">
      <Decorations />

      <div className="relative z-10 flex flex-col gap-[clamp(0.625rem,2.6dvh,1.75rem)] pb-2 [@media(max-height:34rem)]:gap-2">
        {!jobResults && !error && <JobFinderSkeleton />}
        {jobResults && loading && <span role="status" className="sr-only">Refreshing job recommendations.</span>}
        {error && (
          <div role="alert" className="border-2 border-black bg-white p-5 shadow-[5px_5px_0_#111]">
            <p>{error}</p>
            <button type="button" onClick={findJobs} className="mt-3 border-2 border-black bg-[#ffe74a] px-4 py-2 font-bold">
              Try again
            </button>
          </div>
        )}
        {jobResults && (
          <>
            <ProfileSummaryBanner profile={jobResults} avatarUrl={avatarUrl} />
            <section aria-label="Job recommendations" className="pb-1.5 pr-1.5 @lg:pr-2">
              {jobs.length === 0 ? (
                <p data-page-reveal="job-empty" className="border-2 border-[#111] bg-white p-6 text-center font-bold shadow-[8px_8px_0_#111]">
                  No matching jobs found.
                </p>
              ) : (
                <JobList jobs={jobs} onReadMore={setSelectedJob} />
              )}
            </section>
          </>
        )}
      </div>

      {selectedJob && <JobDetailsModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </div>
  )
}
