import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import AnalysisSummaryCard from '../components/AnalysisSummaryCard.jsx'
import AreasToImprove from '../components/AreasToImprove.jsx'
import Suggestions from '../components/Suggestions.jsx'
import WhatsWorkingWell from '../components/WorkingWell.jsx'

import useUserStore from '../stores/userStore.js'
import { getSavedJobAnalysis } from '../services/dashboardApi.js'

const FIRST_PAGE_ROUTE = '/jobDescription'
const compactAnalysisMedia = '(max-width: 72rem), (max-height: 43rem)'

function subscribeToAnalysisSize(onChange) {
  const query = window.matchMedia(compactAnalysisMedia)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function isCompactAnalysis() {
  return window.matchMedia(compactAnalysisMedia).matches
}

// dot grid + lavender block from the reference (wide screens only)
function Decorations() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-10 top-4 hidden h-[57px] w-[133px] bg-[radial-gradient(circle,#111_1.6px,transparent_2px)] [background-size:19px_19px] xl:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-24 hidden h-[129px] w-[52px] bg-[#b290ff] xl:block"
      />
    </>
  )
}

function AnalysisResults({ data }) {
  const compact = useSyncExternalStore(subscribeToAnalysisSize, isCompactAnalysis)
  return (
    <div className="relative z-10 flex flex-1 flex-col gap-[clamp(0.5rem,2dvh,1.25rem)]">
      <div className="shrink-0">
        <AnalysisSummaryCard
          matchScore={data.matchScore}
          company={data.company || 'Company unspecified'}
          role={data.title || data.role || 'Role unspecified'}
          summary={data.summary || 'No summary provided.'}
        />
      </div>

      <div
        className={`grid gap-[clamp(0.5rem,2dvh,1.25rem)] min-[72rem]:grid-cols-2 ${compact ? 'items-start' : 'flex-1'}`}
      >
        <AreasToImprove compact={compact} items={data.missingKeywords ?? data.improvements} />
        <WhatsWorkingWell compact={compact} items={data.matchedKeywords ?? data.strengths} />
      </div>

      <div>
        <Suggestions compact={compact} items={data.suggestions} />
      </div>
    </div>
  )
}

function SavedAnalysis({ historyId }) {
  const [analysis, setAnalysis] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getSavedJobAnalysis(historyId, controller.signal).then(result => {
      if (!controller.signal.aborted) setAnalysis(result)
    }).catch(problem => {
      if (!controller.signal.aborted) {
        setError(problem.response?.data?.message || problem.message || 'Could not load this analysis.')
      }
    })
    return () => controller.abort()
  }, [historyId, attempt])

  if (analysis) return <AnalysisResults data={analysis} />
  if (error) {
    return (
      <div className="relative border-2 border-black bg-white p-5 shadow-[6px_6px_0_#111]">
        <p role="alert" className="font-bold">{error}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button type="button" className="border-2 border-black bg-[#ffe74a] px-3 py-2 font-bold"
            onClick={() => { setError(''); setAttempt(value => value + 1) }}>
            Try again
          </button>
          <Link to="/history" className="font-bold underline">Back to history</Link>
        </div>
      </div>
    )
  }
  return (
    <div role="status" className="relative">
      <span className="sr-only">Loading saved job description analysis.</span>
      <div aria-hidden="true" className="grid gap-6 motion-safe:animate-pulse lg:grid-cols-2">
        <div className="h-40 border-2 border-black bg-[#e6deff] shadow-[6px_6px_0_#111] lg:col-span-2" />
        <div className="h-52 border-2 border-black bg-[#ffe6ec] shadow-[6px_6px_0_#111]" />
        <div className="h-52 border-2 border-black bg-[#e4faf1] shadow-[6px_6px_0_#111]" />
        <div className="h-36 border-2 border-black bg-[#fff6d6] shadow-[6px_6px_0_#111] lg:col-span-2" />
      </div>
    </div>
  )
}

export default function JobDescriptionAnalysis({ analysis, firstPageRoute = FIRST_PAGE_ROUTE }) {
  const { historyId } = useParams()
  const location = useLocation()
  const userId = useUserStore(state => state.userAllData?._id)
  const data = analysis || location.state?.analysis
  if (!historyId && (!data || (!analysis && data.userId !== userId) || !Number.isFinite(data.matchScore))) {
    return <Navigate to={firstPageRoute} replace />
  }

  return (
    <div className="relative isolate flex w-full min-w-0 flex-1 flex-col overflow-x-clip bg-[#f7f7f7] px-2.5 pb-3 text-[#111] sm:px-6 lg:pr-8">
      <Decorations />
      {historyId
        ? <SavedAnalysis key={`${userId}-${historyId}`} historyId={historyId} />
        : <AnalysisResults data={data} />}
    </div>
  )
}
