<<<<<<< HEAD
import { useCallback, useEffect, useRef, useState } from 'react'
import { useOutletContext, useParams } from 'react-router-dom'
=======
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useOutletContext } from 'react-router-dom'
>>>>>>> e99ef68de08dadcc6f3c6a6a0ae7a7aca12e6651
import EndConfirmDialog from '../components/EndConfirmDialog.jsx'
import GuideModal from '../components/GuideModal.jsx'
import InterviewDecorations from '../components/InterviewDecorations.jsx'
import InterviewEnded from '../components/InterviewEnded.jsx'
import InterviewResults from '../components/InterviewResults.jsx'
import InterviewTopBar from '../components/InterviewTopBar.jsx'
import QuestionPanel from '../components/QuestionPanel.jsx'
import ReadyPanel from '../components/ReadyPanel.jsx'
<<<<<<< HEAD
import ResultsDecorations from '../components/ResultsDecorations.jsx'
import SavedHistoryResult from '../components/SavedHistoryResult.jsx'
=======
>>>>>>> e99ef68de08dadcc6f3c6a6a0ae7a7aca12e6651
import SetupSteps, { steps } from '../components/SetupSteps.jsx'
import VideoStage from '../components/VideoStage.jsx'
import { useInterviewSocket } from '../socket/socket.js'
import { getSavedInterview } from '../services/dashboardApi.js'
import useUserStore from '../stores/userStore.js'

// ===========================================================================
// InterviewPage.jsx - state and logic of the whole interview flow:
//   setup (5 device checks) -> guidelines -> ready -> live -> ended -> results
// ===========================================================================

const initialChecks = Object.fromEntries(steps.map(({ id }) => [id, { status: 'pending', detail: '', info: '' }]))

const INTERVIEW_TITLE = 'Software Developer Interview'
const mobileViewport = '(width < 426px)'

const guidelinesLayout = `
  .interview-guidelines [role="dialog"] {
    --guide-row-icon: clamp(1.125rem, 4dvh, 2rem);
    width: min(100%, 64rem);
    min-height: 0;
    max-width: none;
    max-height: calc(100dvh - 2rem);
    padding: clamp(0.5rem, 1.6dvh, 1.125rem);
  }

  .interview-guidelines #guide-title {
    font-size: clamp(1rem, 3dvh, 1.25rem);
    line-height: 1.2;
  }

  .interview-guidelines [role="dialog"] > div:has(> h2) > div {
    width: clamp(1.375rem, 4.5dvh, 2.5rem);
    height: clamp(1.375rem, 4.5dvh, 2.5rem);
  }

  .interview-guidelines [role="dialog"] > div:has(> h2) > div > svg {
    width: 65%;
    height: 65%;
  }

  .interview-guidelines [role="dialog"] > ol {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-auto-rows: max-content;
    flex: 0 1 auto;
    min-height: 0;
    margin-block: clamp(0.375rem, 1dvh, 0.75rem);
    overflow-y: auto;
    padding: 0;
    scrollbar-width: thin;
  }

  .interview-guidelines [role="dialog"] > ol > li {
    gap: 0.5rem;
    border: 0;
    border-bottom: 1px solid rgb(17 17 17 / 25%);
    padding: clamp(0.125rem, calc(1.7dvh - 0.42rem), 0.5rem) 0.5rem;
    line-height: 1.3;
  }

  .interview-guidelines [role="dialog"] > ol > li:last-child {
    border-bottom: 0;
  }

  .interview-guidelines [role="dialog"] > ol > li > span:first-child {
    width: var(--guide-row-icon);
    height: var(--guide-row-icon);
  }

  .interview-guidelines [role="dialog"] > ol > li > span:first-child > svg:first-child {
    width: 65%;
    height: 65%;
  }

  .interview-guidelines [role="dialog"] > ol > li > span[aria-hidden="true"] {
    display: none;
  }

  .interview-guidelines [role="dialog"] > ol > li > span:last-child {
    font-size: clamp(0.75rem, 1.6dvh, 0.875rem);
  }

  .interview-guidelines [role="dialog"] > ol strong {
    display: inline;
    font-size: clamp(0.75rem, 2dvh, 0.9rem);
    margin-inline-end: 0.3rem;
    line-height: inherit;
  }

  .interview-guidelines [role="dialog"] > ol strong + span {
    display: inline;
    font-size: inherit;
    line-height: inherit;
  }

  .interview-guidelines [role="dialog"] > :is(div:has(> h2), button:last-child) {
    flex-shrink: 0;
  }

  @media (max-width: 30rem) {
    .interview-guidelines [role="dialog"] > div:has(> h2) > div,
    .interview-guidelines [role="dialog"] > ol > li > span:first-child {
      display: none;
    }

    .interview-guidelines [role="dialog"] > div:has(> h2) {
      padding-inline: 2rem;
    }

    .interview-guidelines [role="dialog"] > ol > li {
      padding-block: 0.25rem;
      line-height: 1.25;
    }

    .interview-guidelines [role="dialog"] > ol strong {
      font-size: 0.78rem;
    }
  }
`

function subscribeToMobileViewport(onChange) {
  const query = window.matchMedia(mobileViewport)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function isMobileViewport() {
  return window.matchMedia(mobileViewport).matches
}

function errorMessage(error, kind) {
  if (kind === 'screenShare' && (error?.name === 'AbortError' || error?.name === 'NotAllowedError')) return 'Screen sharing was cancelled. Select a screen or window to complete this check.'
  if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') return 'Permission was denied. Please allow access in your browser settings and try again.'
  if (error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError') return 'No compatible device was detected. Connect a microphone or camera and retry.'
  if (error?.name === 'NotReadableError' || error?.name === 'TrackStartError') return 'This device may be in use by another application. Close other applications using it and try again.'
  if (!window.isSecureContext) return 'Device access requires HTTPS. Localhost is supported for development.'
  if (error?.name === 'NotSupportedError' || !navigator.mediaDevices) return 'Your browser does not support this feature. Try an updated version of Chrome, Edge, or another supported browser.'
  return error?.message || 'The check could not be completed. Check your device and browser settings, then retry.'
}

function formatDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return hours > 0
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function InterviewScore({ results, duration }) {
  return (
    <section className="relative min-h-[calc(100dvh-3.5rem)] bg-[#fffeFB] px-3 pt-3 pb-4 text-[#111] sm:px-4 md:px-5 lg:px-6">
      <ResultsDecorations />
      <div className="relative mx-auto w-full max-w-[1600px]">
        <InterviewResults results={results} duration={duration} />
      </div>
    </section>
  )
}

function savedDuration({ startedAt, completedAt }) {
  const elapsed = Date.parse(completedAt) - Date.parse(startedAt)
  return Number.isFinite(elapsed) && elapsed >= 0 ? formatDuration(Math.floor(elapsed / 1000)) : 'Unavailable'
}

export default function InterviewPage() {
  const { historyId } = useParams()
  const userId = useUserStore(state => state.userAllData?._id)
  if (!historyId) return <LiveInterview />

  return (
    <SavedHistoryResult key={`${userId}-${historyId}`} historyId={historyId} load={getSavedInterview} label="interview results">
      {results => <InterviewScore results={results} duration={savedDuration(results.interview)} />}
    </SavedHistoryResult>
  )
}

function LiveInterview() {
  const { setInterviewStage } = useOutletContext()
  const [stage, setStage] = useState('setup')
  const [showGuide, setShowGuide] = useState(true)
  const [guideMode, setGuideMode] = useState('quick')
  const [mobileNoticeAccepted, setMobileNoticeAccepted] = useState(false)
  const mobileViewportMatches = useSyncExternalStore(subscribeToMobileViewport, isMobileViewport)
  const showMobileNotice = stage === 'setup' && mobileViewportMatches && !mobileNoticeAccepted
  const showSetupDialog = showGuide || showMobileNotice
  const [checks, setChecks] = useState(initialChecks)
  const [expanded, setExpanded] = useState(null)
  const [running, setRunning] = useState(null)
  const [speakerPrompt, setSpeakerPrompt] = useState(false)
  const [micLevel, setMicLevel] = useState(0)
  const [micTestActive, setMicTestActive] = useState(false)
  const [previewStream, setPreviewStream] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [sessionError, setSessionError] = useState('')
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [showEndConfirm, setShowEndConfirm] = useState(false)
  const [autoSubmitted, setAutoSubmitted] = useState(false)
  const [guidelinesAccepted, setGuidelinesAccepted] = useState(false)
  const closeRef = useRef(null)
  const restoreFocus = useRef(null)
  const micAudioRef = useRef(null)
  const levelTimer = useRef(null)
  const videoRef = useRef(null)
  const videoFrameRef = useRef(null)
  const previewStreamRef = useRef(null)
  const sessionStreamRef = useRef(null)
  const startInProgressRef = useRef(false)
  const speakerRequestRef = useRef(false)
  const previewRequestRef = useRef(false)
  const mounted = useRef(false)
  const liveStartedAtRef = useRef(null)
  const requiredSteps = mobileViewportMatches ? steps.filter(({ id }) => id !== 'screenShare') : steps
  const completed = requiredSteps.filter(({ id }) => checks[id].status === 'success').length
  const setupComplete = completed === requiredSteps.length

  useEffect(() => {
    setInterviewStage(stage)
  }, [stage, setInterviewStage])

  useEffect(() => () => setInterviewStage(null), [setInterviewStage])

  const closeGuide = useCallback(() => {
    if (showMobileNotice) {
      setMobileNoticeAccepted(true)
      setGuideMode('quick')
      setShowGuide(true)
      return
    }
    setShowGuide(false)
    if (guideMode === 'guidelines') setStage('setup')
  }, [guideMode, showMobileNotice])

  useEffect(() => {
    if (!showSetupDialog) return undefined
    restoreFocus.current = document.activeElement
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') closeGuide()
      if (event.key === 'Tab') {
        const dialog = closeRef.current?.closest('[role="dialog"]')
        const focusable = dialog?.querySelectorAll('button:not([disabled])')
        if (!focusable?.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      restoreFocus.current?.focus?.()
    }
  }, [showSetupDialog, closeGuide])

  const setResult = useCallback((id, status, detail = '', info = '') => {
    setChecks((current) => ({ ...current, [id]: { status, detail, info } }))
  }, [])

  const finishCheck = useCallback((id, detail, info = '') => setResult(id, 'success', detail, info), [setResult])

  const openInterviewGuidelines = () => {
    if (!setupComplete) return
    stopMicTest()
    setGuidelinesAccepted(false)
    setGuideMode('guidelines')
    setStage('guidelines')
    setShowGuide(true)
  }

  const beginCameraPreview = async () => {
    if (previewRequestRef.current) return
    previewRequestRef.current = true
    setPreviewLoading(true)
    try {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new DOMException('Camera access requires a supported browser on HTTPS or localhost.', 'NotSupportedError')
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      if (!mounted.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      const videoTrack = stream.getVideoTracks().find((track) => track.readyState === 'live')
      if (!videoTrack) {
        stream.getTracks().forEach((track) => track.stop())
        throw new Error('No active camera was found. Check your camera and try again.')
      }
      previewStreamRef.current?.getTracks().forEach((track) => track.stop())
      previewStreamRef.current = stream
      setPreviewStream(stream)
      setCameraError('')
    } catch (error) {
      setCameraError(errorMessage(error, 'camera'))
    } finally {
      previewRequestRef.current = false
      setPreviewLoading(false)
    }
  }

  const acknowledgeGuidelines = async () => {
    if (!setupComplete) {
      closeGuide()
      setSessionError('Complete all required device checks before continuing.')
      return
    }
    setGuidelinesAccepted(true)
    setShowGuide(false)
    setStage('ready')
    await beginCameraPreview()
  }

  const startInterview = async () => {
    if (startInProgressRef.current || stage !== 'ready') return
    if (previewRequestRef.current) return
    if (!setupComplete) {
      setStage('setup')
      return
    }
    stopMicTest()
    startInProgressRef.current = true
    setSessionError('')
    let newlyAcquiredVideo = null
    let microphoneStream = null
    try {
      if (!guidelinesAccepted) throw new Error('Please complete the setup and acknowledge the interview guidelines before starting.')
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new DOMException('Device access requires a supported browser on HTTPS or localhost.', 'NotSupportedError')
      let cameraTrack = previewStreamRef.current?.getVideoTracks().find((track) => track.readyState === 'live')
      if (!cameraTrack) {
        newlyAcquiredVideo = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        if (!mounted.current) {
          newlyAcquiredVideo.getTracks().forEach(track => track.stop())
          return
        }
        cameraTrack = newlyAcquiredVideo.getVideoTracks().find((track) => track.readyState === 'live')
        if (!cameraTrack) throw new Error('The camera is no longer available. Reconnect it and retry.')
        previewStreamRef.current = newlyAcquiredVideo
        setPreviewStream(newlyAcquiredVideo)
        setCameraError('')
      }
      microphoneStream = sessionStreamRef.current?.getAudioTracks().some(track => track.readyState === 'live')
        ? sessionStreamRef.current
        : await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      if (!mounted.current) {
        microphoneStream.getAudioTracks().forEach(track => track.stop())
        return
      }
      const audioTracks = microphoneStream.getAudioTracks().filter((track) => track.readyState === 'live')
      if (!audioTracks.length) throw new Error('No active microphone was returned. Check your microphone and retry.')
      if (cameraTrack.readyState !== 'live') throw new Error('The camera disconnected during setup. Reconnect it and retry.')
      const sessionStream = new MediaStream([cameraTrack, ...audioTracks])
      sessionStreamRef.current = sessionStream
      previewStreamRef.current = sessionStream
      setPreviewStream(sessionStream)
      setElapsedSeconds(0)
      interview.startInterview()
    } catch (error) {
      microphoneStream?.getAudioTracks().forEach((track) => track.stop())
      if (newlyAcquiredVideo && !previewStreamRef.current?.getVideoTracks().includes(newlyAcquiredVideo.getVideoTracks()[0])) {
        newlyAcquiredVideo.getTracks().forEach((track) => track.stop())
      }
      setSessionError(errorMessage(error, 'microphone'))
    } finally {
      startInProgressRef.current = false
    }
  }

  const endInterview = useCallback(() => {
    const sessionStream = sessionStreamRef.current
    sessionStream?.getTracks().forEach((track) => track.stop())
    sessionStreamRef.current = null
    if (previewStreamRef.current && previewStreamRef.current !== sessionStream) {
      previewStreamRef.current.getTracks().forEach((track) => track.stop())
    }
    previewStreamRef.current = null
    liveStartedAtRef.current = null
    setPreviewStream(null)
    setShowEndConfirm(false)
    setStage('ended')
  }, [])

  const interview = useInterviewSocket(setStage, endInterview)
  const { finishInterview } = interview

  useEffect(() => {
    if (stage !== 'live') return undefined

    const handleVisibilityChange = () => {
      if (document.hidden && finishInterview()) setAutoSubmitted(true)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    handleVisibilityChange()
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [stage, finishInterview])

  useEffect(() => {
    const videoElement = videoRef.current
    if (!videoElement) return undefined
    videoElement.srcObject = previewStream
    if (previewStream) videoElement.play().catch(() => {})
    return () => {
      videoElement.srcObject = null
    }
  }, [previewStream, stage])

  useEffect(() => {
    if (stage !== 'live') return undefined
    liveStartedAtRef.current = Date.now()
    const timerId = window.setInterval(() => {
      if (liveStartedAtRef.current) setElapsedSeconds(Math.floor((Date.now() - liveStartedAtRef.current) / 1000))
    }, 1000)
    return () => window.clearInterval(timerId)
  }, [stage])

  useEffect(() => {
    if (!previewStream) return undefined
    const onEnded = (event) => {
      if (event.currentTarget.kind === 'video') setCameraError('Your camera disconnected. Reconnect it and retry the preview.')
      if (stage === 'live') setSessionError(`Your ${event.currentTarget.kind === 'video' ? 'camera' : 'microphone'} disconnected. End the session or reconnect your device.`)
    }
    const tracks = previewStream.getTracks()
    tracks.forEach((track) => track.addEventListener('ended', onEnded))
    return () => tracks.forEach((track) => track.removeEventListener('ended', onEnded))
  }, [previewStream, stage])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (!videoFrameRef.current?.requestFullscreen) {
          setSessionError('Fullscreen is not supported by this browser.')
          return
        }
        await videoFrameRef.current.requestFullscreen()
      }
      else await document.exitFullscreen?.()
    } catch {
      setSessionError('Fullscreen is unavailable in this browser or was blocked.')
    }
  }

  const withRequest = async (id, action) => {
    if (running) return
    setRunning(id)
    setResult(id, 'checking')
    try { await action() }
    catch (error) { setResult(id, 'error', errorMessage(error, id)) }
    finally { setRunning(null) }
  }

  const requestMicrophone = () => withRequest('microphone', async () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new DOMException('Unsupported', 'NotSupportedError')
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const valid = stream.getAudioTracks().some((track) => track.readyState === 'live')
    stream.getTracks().forEach((track) => track.stop())
    if (!valid) throw new Error('No active microphone track was returned. Check your microphone and retry.')
    finishCheck('microphone', 'Microphone permission granted.', 'Microphone is ready! We can now hear your responses during the interview.')
  })

  const requestCamera = () => withRequest('camera', async () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new DOMException('Unsupported', 'NotSupportedError')
    const stream = await navigator.mediaDevices.getUserMedia({ video: true })
    const valid = stream.getVideoTracks().some((track) => track.readyState === 'live')
    stream.getTracks().forEach((track) => track.stop())
    if (!valid) throw new Error('No active camera track was returned. Check your camera and retry.')
    finishCheck('camera', 'Camera permission granted.', 'Camera is ready! Your camera is available for the interview session.')
  })

  const checkSpeaker = () => {
    if (running || speakerRequestRef.current) return
    setExpanded('speaker')
    speakerRequestRef.current = true
    return withRequest('speaker', async () => {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) throw new DOMException('Web Audio API is not supported by this browser.', 'NotSupportedError')
      const context = new AudioContextClass()
      try {
        await context.resume()
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.frequency.value = 660
        gain.gain.value = 0.12
        oscillator.connect(gain)
        gain.connect(context.destination)
        oscillator.start()
        oscillator.stop(context.currentTime + 0.45)
        await new Promise((resolve) => { oscillator.onended = resolve })
        setSpeakerPrompt(true)
        setResult('speaker', 'checking', 'Did you hear the test sound?')
      } finally { await context.close() }
    }).finally(() => { speakerRequestRef.current = false })
  }

  const testNetwork = () => withRequest('network', async () => {
    if (!navigator.onLine) throw new Error('Your browser is offline. Reconnect to the internet and retry.')
    const info = []
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
    if (connection?.effectiveType) info.push(`Connection type: ${connection.effectiveType}.`)
    if (typeof connection?.downlink === 'number') info.push(`Browser-estimated downlink: ${connection.downlink} Mbps.`)
    const started = performance.now()
    const response = await fetch(`${window.location.origin}/favicon.ico?setup-check=${Date.now()}`, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error(`The application connectivity probe returned ${response.status}. Retry when the service is available.`)
    const elapsed = Math.round(performance.now() - started)
    info.push(`Application server responded in ${elapsed} ms.`)
    if (!connection) info.push('This browser could not provide an accurate speed estimate; the probe confirms connectivity only.')
    // Browser downlink estimates can be stale or overly conservative. A successful
    // application probe on a 4g-class connection should not block interview setup.
    if (connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g') {
      setResult('network', 'warning', 'Your connection is available but may be slow. Consider changing networks, then retry.', info.join(' '))
      return
    }
    finishCheck('network', 'Network connection is available! This confirms a connection to the application, not guaranteed bandwidth or stability.', info.join(' '))
  })

  const testScreen = () => withRequest('screenShare', async () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getDisplayMedia) throw new DOMException('Unsupported', 'NotSupportedError')
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { displaySurface: 'monitor' },
      audio: false,
      monitorTypeSurfaces: 'include',
    })
    const videoTrack = stream.getVideoTracks()[0]
    const selectedSurface = videoTrack?.getSettings?.().displaySurface
    if (selectedSurface !== 'monitor') {
      stream.getTracks().forEach((track) => track.stop())
      setResult('screenShare', 'error', 'Entire screen sharing is required. Please select Entire Screen / Entire Monitor instead of an application window or browser tab.')
      return
    }
    const valid = stream.getVideoTracks().some((track) => track.readyState === 'live')
    stream.getTracks().forEach((track) => track.stop())
    if (!valid) throw new Error('No active screen capture track was returned. Select a screen or window and retry.')
    finishCheck('screenShare', 'Screen sharing is available!', 'Your browser allowed a screen-sharing test. You will be asked again when screen sharing begins in the actual interview.')
  })

  const stopMicTest = () => {
    if (levelTimer.current) window.clearInterval(levelTimer.current)
    levelTimer.current = null
    if (micAudioRef.current) {
      micAudioRef.current.stream.getTracks().forEach((track) => track.stop())
      micAudioRef.current.context.close().catch(() => {})
      micAudioRef.current = null
    }
    setMicLevel(0)
    setMicTestActive(false)
  }

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (levelTimer.current) window.clearInterval(levelTimer.current)
      micAudioRef.current?.stream.getTracks().forEach((track) => track.stop())
      micAudioRef.current?.context.close().catch(() => {})
      sessionStreamRef.current?.getTracks().forEach((track) => track.stop())
      previewStreamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const toggleMicTest = async () => {
    if (micAudioRef.current) { stopMicTest(); return }
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('Unsupported', 'NotSupportedError')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) { stream.getTracks().forEach((track) => track.stop()); throw new Error('Microphone access works, but this browser does not support a live input meter.') }
      const context = new AudioContextClass()
      await context.resume()
      const analyser = context.createAnalyser()
      analyser.fftSize = 256
      context.createMediaStreamSource(stream).connect(analyser)
      const data = new Uint8Array(analyser.frequencyBinCount)
      micAudioRef.current = { stream, context }
      setMicTestActive(true)
      levelTimer.current = window.setInterval(() => {
        analyser.getByteTimeDomainData(data)
        const amplitude = Math.max(...data.map((value) => Math.abs(value - 128)))
        setMicLevel(Math.min(100, Math.round((amplitude / 64) * 100)))
      }, 100)
    } catch (error) { setResult('microphone', 'success', `${errorMessage(error, 'microphone')} Microphone access remains verified.`, checks.microphone.info) }
  }

  const confirmSpeaker = () => {
    setSpeakerPrompt(false)
    finishCheck('speaker', 'Speaker is working!', 'You confirmed that the test sound is audible.')
    setExpanded(null)
  }

  const runAction = { microphone: requestMicrophone, camera: requestCamera, speaker: checkSpeaker, network: testNetwork, screenShare: testScreen }

  const cameraActive = Boolean(previewStream?.getVideoTracks().some((track) => track.readyState === 'live'))
  const duration = formatDuration(elapsedSeconds)
  const submissionNotice = autoSubmitted ? 'Auto-submitted after leaving the interview page.' : ''
  const isSetup = stage === 'setup'
  const isReadyOrLive = stage === 'ready' || stage === 'live'
  const isEnded = stage === 'ended'
  const isResults = stage === 'results'
  const inSession = stage === 'guidelines' || stage === 'ready' || stage === 'live'
  const sectionSpacing = isSetup
    ? 'flex-1 shrink-0 py-[clamp(0.5rem,1.5dvh,0.875rem)]'
    : isReadyOrLive
      ? 'flex h-dvh min-h-[30rem] flex-col py-[clamp(0.75rem,2dvh,1.5rem)]'
      : isEnded
        ? 'flex min-h-dvh flex-col py-3'
        : isResults
          ? 'flex flex-1 flex-col py-[clamp(0.5rem,1.5dvh,1rem)] max-[350px]:px-2'
          : 'min-h-[calc(100dvh-3.5rem)] pt-3 pb-4'
  const fillsPage = isReadyOrLive || isEnded || isResults

  if (stage === 'results') return <InterviewScore results={interview.results} duration={duration} />

  return (
<<<<<<< HEAD
    <section className={`relative min-h-[calc(100dvh-3.5rem)] px-3 pt-3 text-[#111] sm:px-4 md:px-5 lg:px-6 ${stage === 'live' ? 'pb-8' : 'pb-4'} ${stage === 'setup' ? 'bg-[#fffeFB]' : 'bg-[#f5f3ed]'} ${inSession ? 'overflow-hidden' : ''}`}>
      {inSession && <InterviewDecorations />}
=======
    <section className={`relative px-3 text-[#111] sm:px-4 md:px-5 lg:px-6 ${sectionSpacing} ${isSetup || stage === 'results' ? 'bg-[#fffeFB]' : 'bg-[#f5f3ed]'}`}>
      {inSession && <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden"><InterviewDecorations /></div>}
>>>>>>> e99ef68de08dadcc6f3c6a6a0ae7a7aca12e6651

      <div className={`relative ${fillsPage ? 'flex min-h-0 flex-1 flex-col' : ''} ${showSetupDialog ? 'pointer-events-none select-none blur-[3px]' : ''}`} aria-hidden={showSetupDialog}>
        {isSetup && (
          <SetupSteps
            requiredSteps={requiredSteps}
            completed={completed}
            checks={checks}
            expanded={expanded}
            onToggleExpand={(id) => setExpanded(expanded === id ? null : id)}
            running={running}
            runAction={runAction}
            speakerPrompt={speakerPrompt}
            micTestActive={micTestActive}
            micLevel={micLevel}
            onToggleMicTest={toggleMicTest}
            onSpeakerConfirm={confirmSpeaker}
            onSpeakerRetry={checkSpeaker}
            onContinue={openInterviewGuidelines}
          />
        )}

<<<<<<< HEAD
        {stage !== 'setup' && (
          <div className={`mx-auto flex w-full max-w-[1600px] flex-col gap-3 ${stage === 'live' ? 'min-h-[calc(100dvh-2.75rem)] md:h-[calc(100dvh-2.75rem)] md:min-h-[34rem]' : 'md:h-[calc(100dvh-5.25rem)] md:min-h-[34rem]'}`}>
            {stage === 'ended' ? (
              <InterviewEnded duration={duration} error={interview.error} onRetry={interview.connected && !interview.pending ? interview.finishInterview : null} />
=======
        {!isSetup && (
          <div className={`mx-auto flex w-full flex-col gap-3 ${isResults ? '' : 'max-w-[1600px]'} ${fillsPage ? 'min-h-0 flex-1' : 'md:h-[calc(100dvh-5.25rem)] md:min-h-[34rem]'}`}>
            {stage === 'ended' ? (
              <InterviewEnded duration={duration} submissionNotice={submissionNotice} error={interview.error} onRetry={interview.connected && !interview.pending ? finishInterview : null} />
            ) : stage === 'results' ? (
              <InterviewResults results={interview.results} duration={duration} submissionNotice={submissionNotice} />
>>>>>>> e99ef68de08dadcc6f3c6a6a0ae7a7aca12e6651
            ) : (
              <>
                <InterviewTopBar status={stage} interviewTitle={INTERVIEW_TITLE} durationLabel={duration} />
                <div className="grid min-h-0 flex-1 grid-rows-[minmax(10rem,1fr)_auto] gap-[clamp(0.75rem,2dvh,1.25rem)]">
                  <div className="flex min-h-0 flex-col [&>div]:flex-1 [&>div>div]:aspect-auto [&>div>div]:h-full">
                    <VideoStage
                      frameRef={videoFrameRef}
                      videoRef={videoRef}
                      stage={stage}
                      stream={previewStream}
                      cameraActive={cameraActive}
                      previewLoading={previewLoading}
                      cameraError={cameraError}
                      onRetry={beginCameraPreview}
                      onToggleFullscreen={toggleFullscreen}
                    />
                  </div>
                  {stage === 'live' ? (
                    <QuestionPanel
                      {...interview.question}
                      hasAnswer={interview.hasAnswer}
                      sending={interview.pending === 'submit'}
                      onEnd={() => setShowEndConfirm(true)}
                      onSubmit={interview.submitAnswer}
                      sessionError={interview.error || sessionError}
                    />
                  ) : (
                    <ReadyPanel stage={stage} previewLoading={previewLoading} connected={interview.connected} starting={interview.pending === 'start'} sessionError={interview.error || sessionError} onStart={startInterview} />
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {showSetupDialog && (
        <div className={guideMode === 'guidelines' ? 'interview-guidelines' : undefined}>
          {guideMode === 'guidelines' && <style>{guidelinesLayout}</style>}
          <GuideModal
            guideMode={showMobileNotice ? 'mobile' : guideMode}
            closeRef={closeRef}
            onClose={closeGuide}
            onAcknowledge={acknowledgeGuidelines}
          />
        </div>
      )}

      {showEndConfirm && <EndConfirmDialog onKeep={() => setShowEndConfirm(false)} onEnd={finishInterview} />}
    </section>
  )
}
