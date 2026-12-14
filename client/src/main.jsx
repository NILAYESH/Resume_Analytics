import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { hasAccountData, requireUser } from './components/ProtectedRoute.js'
import useUserStore, { sessionChanges } from './stores/userStore.js'
import { PendingAccountLayout } from './components/AccountSkeleton.jsx'
import App from './App.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ForgotPassword from './pages/Forgotpassword.jsx'
import ResumeUpload from './pages/ResumeUpload.jsx'
import History from './pages/History.jsx'
import JDAnalysis from './pages/JDAnalysis.jsx'
import ProfilePage from './pages/Profilepage.jsx'
import InterviewPage from './pages/InterviewPage.jsx'
import JobFinder from './pages/JobFinder.jsx'
import JobDescription from './pages/JobDescription.jsx'

const routes = [
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/signup",
    element: <SignUpPage />,
  },
  {
    id: 'account',
    loader: requireUser,
    shouldRevalidate: ({ nextUrl }) => !hasAccountData(nextUrl.pathname),
    children: [
      { path: '/forgotPassword', element: <ForgotPassword /> },
      
      {
        path: '/',
        element: <App />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'jobFinder', element: <JobFinder /> },
          { path: 'history', element: <History /> },
          { path: 'jdAnalysis', element: <JDAnalysis /> },
          { path: 'jobDescription', element: <JobDescription /> },
          { path: 'jobDescription/history/:historyId', element: <JDAnalysis /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'interview', element: <InterviewPage /> },
          { path: 'interview/history/:historyId', element: <InterviewPage /> },
          { path: 'resumeUpload', element: <ResumeUpload /> },
        ],
      },
    ],
  },
]

const router = createBrowserRouter([{
  element: <PendingAccountLayout />,
  // The startup loader in index.html is visible while the React root is empty.
  hydrateFallbackElement: <></>,
  children: routes,
}])

const root = document.getElementById('root')
const startupLoader = document.querySelector('.startup-loader')

if (startupLoader) {
  const track = startupLoader.querySelector('[role="progressbar"]')
  const fill = track.firstElementChild
  const setProgress = (percent) => {
    track.setAttribute('aria-valuenow', String(percent))
    fill.style.setProperty('--startup-progress', percent / 100)
  }

  // Bootstrap code, initial router data, then the first rendered page.
  fill.getBoundingClientRect()
  setProgress(35)
  if (router.state.initialized) {
    setProgress(75)
  } else {
    const unsubscribe = router.subscribe(state => {
      if (!state.initialized) return
      unsubscribe()
      setProgress(75)
    })
  }

  const rendered = new MutationObserver(() => {
    if (!root.firstElementChild) return
    rendered.disconnect()
    setProgress(100)
    // Keep the loader visible until the final linear fill reaches the right edge.
    const animations = fill.getAnimations()
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => startupLoader.remove())
  })
  rendered.observe(root, { childList: true })
}

// Cookies and Firebase sign-ins are shared across tabs. Discard data from the previous identity.
sessionChanges?.addEventListener('message', () => {
  useUserStore.getState().clearSession()
  if (router.state.matches.some(match => match.route.id === 'account')) window.location.reload()
})

createRoot(root).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
)
