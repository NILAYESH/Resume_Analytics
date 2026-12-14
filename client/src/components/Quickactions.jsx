import { ArrowRight, Calendar, FileUp, MessageSquareMore } from 'lucide-react'
import { Link } from 'react-router-dom'

const defaultActions = [
  {
    title: 'Start AI Interview',
    description: 'Start a new interview',
    to: '/interview',
    icon: MessageSquareMore,
  },
  {
    title: 'Upload Resume',
    description: 'Analyze your resume',
    to: '/ResumeUpload',
    icon: FileUp,
  },
  {
    title: 'Job Finding',
    description: 'Find jobs matching your profile',
    to: '/jobFinder',
    icon: Calendar,
  },
]

export default function QuickActions({ actions = defaultActions, className = '' }) {
  return (
    <section
      aria-label="Quick actions"
      data-page-reveal="dashboard-actions"
      className={`flex min-w-0 flex-col border-2 border-[#111] bg-gradient-to-b from-[#c4b1ff] to-[#a98fff] p-4 pt-3 shadow-[6px_6px_0_#111] lg:px-5 lg:pb-4 lg:pt-3 max-[1100px]:p-2 [@media(max-height:700px)]:p-2 ${className}`}
    >
      <h2
        id="quick-actions-title"
        className="mb-2 text-[clamp(1rem,3.5vh,1.625rem)] font-black uppercase leading-none tracking-tight [@media(max-height:700px)]:mb-1"
      >
        Quick Actions
      </h2>

      <ul className="flex min-w-0 flex-1 flex-col gap-[clamp(0.25rem,1dvh,0.5rem)]">
        {actions.map(({ title, description, to, icon: Icon }) => (
          <li key={to} className="flex min-w-0 flex-auto">
            <Link
              to={to}
              className="group flex min-h-[clamp(2.5rem,6dvh,3rem)] w-full min-w-0 items-stretch border-2 border-[#111] bg-white transition-[transform,box-shadow] duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#111] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/40 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <span className="grid w-[clamp(2rem,8dvh,4.25rem)] shrink-0 place-items-center bg-[#111] text-white sm:w-[clamp(2rem,9dvh,5.25rem)] max-[1100px]:w-9 [@media(max-height:700px)]:w-9">
                <Icon aria-hidden="true" className="h-8 w-8 stroke-[2] max-[1100px]:h-5 max-[1100px]:w-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-center px-3 py-[clamp(0.125rem,0.45dvh,0.25rem)] max-[1100px]:px-1.5">
                <span className="text-base font-black uppercase leading-tight [overflow-wrap:anywhere] sm:text-lg max-[1100px]:text-[clamp(0.75rem,1.6vw,0.875rem)] [@media(max-height:700px)]:text-xs">{title}</span>
                <span className="text-sm leading-snug sm:text-base max-[1100px]:hidden [@media(max-height:700px)]:hidden">{description}</span>
              </span>
              <span className="grid w-[56px] shrink-0 place-items-center border-l-2 border-[#111] sm:w-[82px] max-[1100px]:w-8 [@media(max-height:700px)]:w-8">
                <ArrowRight
                  aria-hidden="true"
                  className="h-7 w-7 stroke-[2.5] transition-transform group-hover:translate-x-1 max-[1100px]:h-4 max-[1100px]:w-4"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
