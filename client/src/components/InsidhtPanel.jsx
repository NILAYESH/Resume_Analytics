import { useState } from 'react'
import { ChevronRight } from 'lucide-react'

// Shared box used by "Areas to Improve", "What's Working Well" and "Suggestions".
//   tone   : 'improve' | 'strengths' | 'suggestions'  (colours)
//   layout : 'stacked' (title above description) | 'columns' (title | description)
//   items  : [{ title, description, detail? }]  - when `detail` exists the row opens on click

const TONES = {
  improve: {
    band: 'bg-[#ffb7c7]',
    body: 'bg-[#ffe6ec]',
    badge: 'bg-[#ffd2dc]',
    dot: 'bg-[#f4284f]',
    line: 'border-[#f0b6c3]',
  },
  strengths: {
    band: 'bg-[#a9f2d3]',
    body: 'bg-[#e4faf1]',
    badge: 'bg-[#cdf6e5]',
    dot: 'bg-[#12b955]',
    line: 'border-[#bfe5d3]',
  },
  suggestions: {
    band: 'bg-[#ffe58c]',
    body: 'bg-[#fff6d6]',
    badge: 'bg-[#fff0b0]',
    dot: 'bg-[#ffd21f]',
    line: 'border-[#e6dcb2]',
  },
}

function InsightRow({ item, tone, layout }) {
  const [open, setOpen] = useState(false)
  const expandable = Boolean(item.detail)
  const Wrapper = expandable ? 'button' : 'div'
  const wrapperProps = expandable
    ? { type: 'button', onClick: () => setOpen((o) => !o), 'aria-expanded': open }
    : {}

  const title = (
    <span className="block text-sm font-bold leading-tight wrap-anywhere lg:text-[clamp(0.875rem,1.8dvh,1.1rem)]">{item.title}</span>
  )
  const description = (
    <span className="block text-xs leading-snug wrap-anywhere lg:text-[clamp(0.8rem,1.65dvh,1rem)]">{item.description}</span>
  )

  return (
    <li className={`border-b last:border-b-0 ${tone.line}`}>
      <Wrapper
        {...wrapperProps}
        className={`flex w-full items-center gap-2 py-[clamp(0.25rem,0.9dvh,0.5rem)] text-left text-[#111] ${
          expandable ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/30' : ''
        }`}
      >
        <span
          aria-hidden="true"
          className={`h-2.5 w-2.5 shrink-0 self-start rounded-full ${tone.dot} ${
            layout === 'columns' ? 'mt-2.5 sm:mt-[0.6rem]' : 'mt-2'
          }`}
        />
        {layout === 'columns' ? (
          <span className="grid min-w-0 flex-1 gap-x-4 gap-y-0.5 sm:grid-cols-[clamp(10rem,17vw,16.5rem)_1fr] sm:items-center">
            {title}
            {description}
          </span>
        ) : (
          <span className="min-w-0 flex-1">
            {title}
            {description}
          </span>
        )}
        {expandable && <ChevronRight
          aria-hidden="true"
          className={`h-6 w-6 shrink-0 stroke-[2.5] transition-transform duration-150 motion-reduce:transition-none ${
            open ? 'rotate-90' : ''
          }`}
        />}
      </Wrapper>
      {open && (
        <p className="pb-3 pl-[1.65rem] pr-10 text-sm leading-snug lg:text-[clamp(0.8rem,0.98vw,1rem)]">
          {item.detail}
        </p>
      )}
    </li>
  )
}

export default function InsightPanel({ tone: toneName, title, icon, items = [], layout = 'stacked', compact = false, className = '' }) {
  const tone = TONES[toneName]
  const headingId = `panel-${toneName}`
  const Panel = compact ? 'details' : 'section'
  const Header = compact ? 'summary' : 'header'

  return (
    <Panel
      aria-labelledby={headingId}
      data-page-reveal={headingId}
      className={`group min-w-0 border-2 border-[#111] shadow-[5px_5px_0_#111] ${compact ? '' : 'flex flex-col'} ${tone.body} ${className}`}
    >
      <Header className={`flex min-h-9 shrink-0 list-none items-center gap-2 px-2 py-1.5 sm:px-3 [&>span:first-child]:!size-[clamp(1.25rem,4.5dvh,2.75rem)] [&>span:first-child>svg]:size-1/2 [&::-webkit-details-marker]:hidden ${compact ? 'cursor-pointer' : ''} ${tone.band}`}>
        {icon}
        <h2 id={headingId} className="flex-1 text-[clamp(0.875rem,2.5dvh,1.25rem)] font-bold leading-tight">
          {title}
        </h2>
        <span
          aria-label={`${items.length} items`}
          className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold leading-none ${tone.badge}`}
        >
          {items.length}
        </span>
        {compact && <ChevronRight aria-hidden="true" className="size-4 shrink-0 group-open:rotate-90" />}
      </Header>

      <ul className="flex-1 px-2 sm:px-3">
        {items.map((item) => (
          <InsightRow key={item.title} item={item} tone={tone} layout={layout} />
        ))}
      </ul>
    </Panel>
  )
}
