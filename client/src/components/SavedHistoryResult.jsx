import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function SavedHistoryResult({ historyId, load, label, children }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    load(historyId, controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result)
    }).catch(problem => {
      if (!controller.signal.aborted) {
        setError(problem.response?.data?.message || problem.message || `Could not load this ${label}.`)
      }
    })
    return () => controller.abort()
  }, [historyId, attempt, load, label])

  if (data) return children(data)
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
      <span className="sr-only">Loading saved {label}.</span>
      <div aria-hidden="true" className="grid gap-6 motion-safe:animate-pulse lg:grid-cols-2">
        <div className="h-40 border-2 border-black bg-[#e6deff] shadow-[6px_6px_0_#111] lg:col-span-2" />
        <div className="h-52 border-2 border-black bg-[#ffe6ec] shadow-[6px_6px_0_#111]" />
        <div className="h-52 border-2 border-black bg-[#e4faf1] shadow-[6px_6px_0_#111]" />
        <div className="h-36 border-2 border-black bg-[#fff6d6] shadow-[6px_6px_0_#111] lg:col-span-2" />
      </div>
    </div>
  )
}
