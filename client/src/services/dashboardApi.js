import api from '../api/api.js'

const activityTitles = {
  interview: 'Interview completed',
  resume: 'Resume analyzed',
  jobFinder: 'Job search',
  jobDescriptionAnalysis: 'Job description analyzed',
}

export async function getActivityHistory(signal) {
  const { data } = await api.get('/api/v1/history/getUserHistory', { signal, timeout: 15000 })
  if (!Array.isArray(data.data)) throw new Error('Activity history is unavailable.')
  return data.data
}

async function getHistoryDataById(historyId, typeOfHistory, signal) {
  const { data } = await api.get('/api/v1/history/getHistoryDataById/' + encodeURIComponent(historyId), {
    params: { typeOfHistory }, signal, timeout: 15000,
  })
  const record = data.data
  if (record?._id !== historyId || record.typeOfHistory !== typeOfHistory) {
    throw new Error('The returned history entry does not match your selection.')
  }
  return record[typeOfHistory]
}

export async function getSavedJobAnalysis(historyId, signal) {
  const analysis = await getHistoryDataById(historyId, 'jobDescriptionAnalysis', signal)
  if (!Number.isFinite(analysis?.matchScore)) {
    throw new Error('This history entry has no saved job description analysis.')
  }
  return analysis
}

export async function getSavedInterview(historyId, signal) {
  const interview = await getHistoryDataById(historyId, 'interview', signal)
  if (!Number.isFinite(interview?.finalEvaluation?.overallScore)) {
    throw new Error('This interview has no saved score yet.')
  }
  return { interview, questions: Array.isArray(interview.questions) ? interview.questions : [] }
}

async function getMetric(endpoint, field, signal) {
  const { data } = await api.get('/api/v1/dashboard/' + endpoint, { signal, timeout: 15000 })
  const value = data.data?.[field]
  if (!Number.isFinite(value) && !(field === 'atsScore' && value === null)) {
    throw new Error('Dashboard information is unavailable.')
  }
  return data.data
}

export async function getDashboardMetrics(signal) {
  const [{ atsScore, areaToImprove }, { totalInterviews: interviews }, { averageScore }] = await Promise.all([
    getMetric('ats-score', 'atsScore', signal),
    getMetric('interview-count', 'totalInterviews', signal),
    getMetric('average-interview-score', 'averageScore', signal),
  ])
  return { atsScore, areaToImprove, interviews, averageScore }
}

export function recentActivity(history) {
  return history.slice(0, 5).map(record => ({
    id: record._id,
    type: record.typeOfHistory,
    title: activityTitles[record.typeOfHistory] || 'Activity recorded',
    timestamp: record.createdAt,
  }))
}
