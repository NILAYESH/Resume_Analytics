import ResultCard from './ResultCard.jsx'
import ScoreDonut, { getScoreTone } from './ScoreDonut.jsx'

// "Skill Breakdown" box: one ring + label pill per skill, thin dividers between them.
// skills: [{ id, label, score }]
// On compact screens, the ring sits beside the skill label.
export default function SkillBreakdownCard({ skills = [], compact = false, className = '' }) {
  return (
    <ResultCard aria-label="Skill breakdown" className={`flex flex-col bg-[#fdfcff] ${className}`}>
      <header className={`flex flex-wrap items-center justify-between gap-1 border-b border-[#111]/15 bg-[#e3dafc] py-2 ${compact ? 'px-2' : 'px-4'}`}>
        <h2 className={`font-extrabold leading-none tracking-tight ${compact ? 'text-base' : 'text-[clamp(1.125rem,3dvh,1.5rem)]'}`}>Skill Breakdown</h2>
        <p className={`font-medium leading-none ${compact ? 'text-xs' : 'text-sm'}`}>Score out of 100</p>
      </header>

      <ul className={`grid flex-1 ${compact ? 'content-evenly gap-x-3 gap-y-1 p-1.5 max-[350px]:gap-y-0.5 min-[40rem]:grid-cols-2' : 'grid-cols-4 px-2 py-2'}`}>
        {skills.map((skill, index) => {
          const tone = getScoreTone(skill.score)

          return (
            <li
              key={skill.id || skill.label}
              className={`relative min-w-0 items-center ${compact ? 'grid grid-cols-[auto_minmax(0,1fr)] gap-x-1.5 px-0.5' : 'flex flex-col justify-center px-3'} ${
                index > 0 && !compact
                  ? 'before:absolute before:bottom-[2%] before:left-0 before:top-[4%] before:w-[1.5px] before:bg-[#111]'
                  : ''
              }`}
            >
              <h3 className={`font-extrabold leading-[1.1] tracking-tight ${compact ? 'col-start-2 text-[0.75rem]' : 'flex min-h-[2em] items-end justify-center text-center text-[clamp(0.875rem,2.1dvh,1.0625rem)]'}`}>
                {skill.label}
              </h3>

              <ScoreDonut score={skill.score} color={tone.color} stroke={12} className={compact ? 'col-start-1 row-span-2 row-start-1 w-[clamp(1.875rem,5dvh,2.75rem)] max-[350px]:w-6' : 'mt-2 w-[clamp(4.5rem,11dvh,11.5rem)]'}>
                <span className={`font-black leading-none tracking-tight ${compact ? 'text-sm' : 'text-[clamp(1.75rem,4.5dvh,2.375rem)]'}`}>{skill.score}</span>
              </ScoreDonut>

              <span
                className={`w-full rounded-[3px] px-1 leading-tight ${compact ? 'col-start-2 text-[0.7rem]' : 'mt-2 py-1 text-center text-[0.875rem]'}`}
                style={{ backgroundColor: tone.pill }}
              >
                {tone.label}
              </span>
            </li>
          )
        })}
      </ul>
    </ResultCard>
  )
}
