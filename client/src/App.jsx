// Updated with transition
import { Outlet, useLocation } from 'react-router-dom'
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Navbar from './components/Navbar.jsx'
import useUserStore from './stores/userStore.js'

function App() {
  const { pathname } = useLocation()
  const onDashboard = pathname === '/'
  const onJobFinder = pathname.replace(/\/$/, '').toLowerCase() === '/jobfinder'
  const onProfileOrJobAnalysis = /^\/(?:profile\/?$|jdAnalysis\/?$|jobDescription(?:\/|$))/i.test(pathname)
  const [interviewStage, setInterviewStage] = useState(null)
  const onInterview = pathname.replace(/\/$/, '') === '/interview'
  const onInterviewSetup = onInterview && (interviewStage === null || interviewStage === 'setup')
  const onInterviewEnded = onInterview && interviewStage === 'ended'
  const onInterviewResults = onInterview && interviewStage === 'results'
  const mainRef = useRef(null)

  useEffect(() => {
    let retryAfter = 0
    function recordVisit() {
      const { isAuthenticated, streakValidUntil, refreshStreak } = useUserStore.getState()
      if (document.hidden || !isAuthenticated || Date.now() < Math.max(streakValidUntil || 0, retryAfter)) return
      retryAfter = Date.now() + 60_000
      refreshStreak().catch(() => { /* Retry on subsequent activity. */ })
    }
    recordVisit()
    window.addEventListener('focus', recordVisit)
    document.addEventListener('visibilitychange', recordVisit)
    document.addEventListener('pointerdown', recordVisit, true)
    document.addEventListener('keydown', recordVisit, true)
    document.addEventListener('scroll', recordVisit, true)
    return () => {
      window.removeEventListener('focus', recordVisit)
      document.removeEventListener('visibilitychange', recordVisit)
      document.removeEventListener('pointerdown', recordVisit, true)
      document.removeEventListener('keydown', recordVisit, true)
      document.removeEventListener('scroll', recordVisit, true)
    }
  }, [])

  useLayoutEffect(() => {
    mainRef.current.scrollTop = 0
  }, [pathname, onInterviewEnded, onInterviewResults])

  return (
    <div data-account-shell className="flex h-dvh w-full min-w-0 items-stretch overflow-hidden">
      {!(onInterview && ['live', 'ended'].includes(interviewStage)) && <Sidebar className="sticky top-0 self-start overscroll-y-none" />}
      <main ref={mainRef} className={`h-dvh min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-none scroll-pt-14 ${onDashboard || onJobFinder || onProfileOrJobAnalysis || onInterviewSetup || onInterviewResults ? 'flex flex-col' : ''}`}>
        {!(onInterview && ['ready', 'live', 'ended'].includes(interviewStage)) && (
          <Navbar
            compact={onJobFinder || onProfileOrJobAnalysis || onInterviewSetup || onInterviewResults}
            subtitle={onInterviewResults ? '' : undefined}
            className={onDashboard ? 'shrink-0 max-[900px]:min-h-24' : onJobFinder ? '[@media(max-height:36rem)]:[&_.heading>div>p:first-child]:hidden [@media(min-width:721px)_and_(max-width:900px)]:[&_.heading>div>p:first-child]:hidden' : undefined}
          />
        )}
        <Suspense fallback={<div>Loading...</div>}>
          <Outlet context={{ setInterviewStage }} />
        </Suspense>
      </main>
    </div>
  )
}

export default App
