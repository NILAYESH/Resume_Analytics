import { Calendar, FileClock } from 'lucide-react'
import ATSScoreCard from '../components/Atsscorecard.jsx'
import BarsIcon from '../components/BarsIcon.jsx'
import QuickActions from '../components/Quickactions.jsx'
import RecentActivity from '../components/RecentActivity.jsx'
import StatCard from '../components/Statcard.jsx'
import useUserStore from '../stores/userStore.js'
import { recentActivity } from '../services/dashboardApi.js'

const padCount = (value) => String(value).padStart(2, '0')

// dot grid + staircase from the reference (desktop only, purely decorative)
function Decorations() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 right-[260px] hidden h-[85px] w-[125px] bg-[radial-gradient(circle,#111_1.6px,transparent_2px)] [background-size:20px_20px] xl:block"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 233 123"
        className="pointer-events-none absolute -top-[123px] right-0 hidden h-[123px] w-[233px] xl:block"
      >
        <rect x="113" y="0" width="120" height="123" fill="#7c5cff" />
        <rect x="90" y="0" width="23" height="123" fill="#111" />
        <rect x="60" y="31" width="30" height="92" fill="#111" />
        <rect x="30" y="63" width="30" height="60" fill="#111" />
        <rect x="0" y="95" width="30" height="28" fill="#111" />
      </svg>
    </>
  )
}

export default function Dashboard() {
  const data = useUserStore(state => state.dashboardMetrics)
  const history = useUserStore(state => state.activityHistory)
  const daysActive = useUserStore(state => state.strikeDay)
  if (!data || !history) return null

  return (
    <div className="relative isolate flex w-full min-w-0 flex-1 shrink-0 flex-col bg-[#f7f7f7] pb-4 text-[#111] max-[720px]:pb-3">
      <Decorations />
      <div className="grid flex-1 grid-rows-[auto_auto_minmax(min-content,1fr)] gap-[clamp(0.625rem,2dvh,1rem)] px-6 sm:px-7 lg:pr-10 max-[1100px]:px-4 max-[720px]:px-2">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-[clamp(0.625rem,2dvh,1rem)] max-[560px]:grid-cols-1">
          <ATSScoreCard score={data.atsScore} areaToImprove={data.areaToImprove} />
          <QuickActions />
        </div>

        <div className="grid min-w-0 grid-cols-3 gap-4 max-[1100px]:gap-2">
          <StatCard
            label="Interviews Taken"
            icon={FileClock}
            iconBg="bg-[#8f72f7]"
            color="#7c5cff"
            value={data.interviews}
            formatValue={padCount}
            formatTooltip={(v) => `${v} ${v === 1 ? 'interview' : 'interviews'}`}
          />
          <StatCard
            label="Average Score"
            icon={BarsIcon}
            iconBg="bg-[#ffe74a]"
            color="#f5c800"
            value={data.averageScore}
            formatValue={(v) => `${v}%`}
          />
          <StatCard
            label="Days Active"
            icon={Calendar}
            iconBg="bg-[#8f72f7]"
            color="#7c5cff"
            value={daysActive}
            formatValue={(v) => String(v)}
            formatTooltip={(v) => `${v} ${v === 1 ? 'day' : 'days'}`}
          />
        </div>

          <RecentActivity items={recentActivity(history).slice(0, 2)} className="self-start" />
      </div>
    </div>
  )
}
