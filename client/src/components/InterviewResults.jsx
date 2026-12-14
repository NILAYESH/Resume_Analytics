import { useSyncExternalStore } from 'react'
import InterviewMetaCard from './InterviewMetaCard.jsx'
import OverallScoreCard from './OverallScoreCard.jsx'
import RecommendationsCard from './RecommendationsCard.jsx'
import ResultsDecorations from './ResultsDecorations.jsx'
import SkillBreakdownCard from './SkillBreakdownCard.jsx'
import StrengthsCard from './StrengthsCard.jsx'
import WeaknessesCard from './WeaknessesCard.jsx'

const compactResultsQuery = '(max-width: 68rem), (max-height: 35rem)'
const shortResultsQuery = '(max-height: 43rem)'

function subscribeToResultsSize(onChange) {
  const queries = [compactResultsQuery, shortResultsQuery].map(query => window.matchMedia(query))
  queries.forEach(query => query.addEventListener('change', onChange))
  return () => queries.forEach(query => query.removeEventListener('change', onChange))
}

function getResultsLayout() {
  if (window.matchMedia(compactResultsQuery).matches) return 'compact'
  return window.matchMedia(shortResultsQuery).matches ? 'short' : 'full'
}

export default function InterviewResults({ results, duration, submissionNotice }) {
  const { interview, questions } = results
  const { overallScore, strengths, weaknesses, recommendations } = interview.finalEvaluation
  const interviewDate = new Date(interview.completedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })
  const skills = [
    { label: 'Technical Knowledge', score: interview.finalEvaluation.technicalScore },
    { label: 'Communication', score: interview.finalEvaluation.communicationScore },
    { label: 'Problem Solving', score: interview.finalEvaluation.problemSolvingScore },
    { label: 'Resume Knowledge', score: interview.finalEvaluation.resumeKnowledgeScore },
  ]
  const layout = useSyncExternalStore(subscribeToResultsSize, getResultsLayout)
  const compact = layout !== 'full'
  const collapseFeedback = layout === 'compact'
  const feedback = (
    <div className="grid gap-[clamp(0.625rem,1.5dvh,1.25rem)] min-[70rem]:grid-cols-3 [@media(min-width:70rem)_and_(min-height:52rem)]:grid-cols-2 [@media(min-width:70rem)_and_(min-height:64rem)]:flex-1">
      <StrengthsCard items={strengths} />
      <WeaknessesCard items={weaknesses} />
      <RecommendationsCard items={recommendations} className="[@media(min-width:70rem)_and_(min-height:52rem)]:col-span-2" />
    </div>
  )

  return (
    <div className="relative isolate flex w-full min-w-0 flex-1 flex-col bg-white text-[#111]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <ResultsDecorations />
      </div>

      <div className={`relative z-10 flex w-full flex-1 flex-col gap-[clamp(0.5rem,1.5dvh,1.25rem)] xl:pr-[76px] ${collapseFeedback ? 'px-1 pt-1 pb-2 max-[350px]:gap-1.5' : 'p-2 sm:p-3'}`}>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {submissionNotice && <p className="mr-auto text-[0.75rem] font-bold leading-tight sm:text-sm">{submissionNotice}</p>}
          <InterviewMetaCard date={interviewDate} duration={duration} compact={compact} />
        </div>

        <div className="grid flex-1 grid-rows-[auto_minmax(min-content,1fr)] gap-[clamp(0.5rem,1.75dvh,1.25rem)] min-[70rem]:grid-cols-[minmax(12rem,23%)_minmax(0,1fr)] min-[70rem]:grid-rows-none">
          <OverallScoreCard score={overallScore} compact={compact} />
          <SkillBreakdownCard skills={skills} compact={compact} />
        </div>

        {collapseFeedback ? (
          <details className="border-2 border-black bg-white p-2">
            <summary className="cursor-pointer text-sm font-bold">Interview feedback</summary>
            <div className="mt-3 pb-1 pr-1">{feedback}</div>
          </details>
        ) : feedback}

        <details className={`border-2 border-black bg-white ${collapseFeedback ? 'p-2' : 'p-2.5 sm:p-3'}`}>
          <summary className="cursor-pointer text-sm leading-tight font-bold max-[350px]:text-xs">Question review · {interview.questionsAsked} asked · {interview.questionsSkipped} skipped</summary>
          <ol className="mt-3 divide-y divide-black/20">
            {questions.map(q => (
              <li key={q._id} className="space-y-1 py-3">
                <h3 className="font-bold">{q.number}. {q.simplifiedQuestion}</h3>
                <p className="text-sm capitalize">{q.section} · {q.difficulty} · {q.status}</p>
                {q.answer && <p>{q.answer}</p>}
                {q.evaluation?.score != null && <>
                  <p>Score {q.evaluation.score}/100 · Relevance {q.evaluation.relevance}/10 · Technical accuracy {q.evaluation.technicalAccuracy}/10 · Clarity {q.evaluation.clarity}/10</p>
                  {q.evaluation.strengths?.length > 0 && <p><strong>Strengths</strong> — {q.evaluation.strengths.join(' · ')}</p>}
                  {q.evaluation.weaknesses?.length > 0 && <p><strong>Weaknesses</strong> — {q.evaluation.weaknesses.join(' · ')}</p>}
                  {q.evaluation.missingPoints?.length > 0 && <p><strong>Missing points</strong> — {q.evaluation.missingPoints.join(' · ')}</p>}
                  {q.evaluation.followUpNeeded && <p>Follow-up recommended.</p>}
                </>}
              </li>
            ))}
          </ol>
        </details>
      </div>
    </div>
  )
}
