import BrandLogo from '../components/BrandLogo.jsx'
import BrutalistCard from '../components/BrutalistCard.jsx'
import HeroPanel from '../components/HeroPanel.jsx'
import LoginForm from '../components/LoginForm.jsx'

const pageClassName =
  'relative min-h-dvh overflow-x-clip px-[clamp(0.625rem,1.25vw,0.75rem)] py-[clamp(0.5rem,1.2dvh,0.75rem)] text-[#111] max-[560px]:[--auth-top:clamp(0.75rem,calc(12dvh-3.75rem),2rem)] max-[560px]:pt-[var(--auth-top)]'

const shellClassName =
  'relative z-10 mx-auto flex w-full max-w-[960px] min-h-[calc(100dvh-1.5rem)] flex-col justify-center max-[1100px]:max-w-[820px] max-[560px]:grid max-[560px]:h-[calc(100dvh-2*var(--auth-top))] max-[560px]:min-h-0 max-[560px]:grid-cols-[minmax(0,1fr)] max-[560px]:grid-rows-[minmax(min-content,1fr)_auto_minmax(0,1fr)] max-[560px]:items-start [@media(max-height:560px)_and_(max-width:560px)]:!h-auto [@media(max-height:560px)_and_(max-width:560px)]:!grid-rows-[auto_auto]'

export default function LoginPage() {
  return (
    <div data-auth-page className={pageClassName}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[3vw] top-[18%] size-[54px] bg-[radial-gradient(circle,#111_3px,transparent_3.5px)] bg-[length:18px_18px] max-[1150px]:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-[95px] w-[95px] bg-gradient-to-b from-[#b290ff] to-[#8f6fff] shadow-[-8px_8px_0_#111] [clip-path:polygon(30%_0,100%_0,100%_100%,0_100%,0_30%,15%_30%,15%_15%,30%_15%)] max-[720px]:h-[82px] max-[720px]:w-[82px] max-[560px]:h-[64px] max-[560px]:w-[64px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[100px] w-[100px] bg-[#111] [clip-path:polygon(0_0,100%_0,100%_38%,76%_38%,76%_62%,52%_62%,52%_86%,28%_86%,28%_100%,0_100%)] max-[720px]:h-[82px] max-[720px]:w-[82px] max-[560px]:h-[64px] max-[560px]:w-[64px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[28px] top-[150px] h-[44px] w-[44px] border-[4px] border-[#111] bg-[#ff7f93] shadow-[6px_6px_0_#111] max-[1100px]:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-[210px] h-[58px] w-[58px] rounded-full border-[4px] border-[#111] bg-gradient-to-b from-[#ffe45c] to-[#ffd93b] shadow-[6px_6px_0_rgba(17,17,17,0.35)] max-[720px]:bottom-2 max-[720px]:left-[40%] max-[720px]:h-[44px] max-[720px]:w-[44px] max-[560px]:left-[42%] max-[560px]:h-[36px] max-[560px]:w-[36px]"
      />

      <main className={shellClassName}>
        <BrandLogo reveal="auth-brand" />

        <section
          className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,min(48%,460px))] gap-[clamp(0.625rem,2dvh,1rem)] max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:mx-auto max-[900px]:w-full max-[900px]:max-w-[460px]"
          aria-label="Login area"
        >
          <HeroPanel />

          <BrutalistCard
            className="[@media(max-height:700px)]:!p-3"
            data-page-reveal="auth-form"
            aria-labelledby="login-title"
          >
            <LoginForm />
          </BrutalistCard>
        </section>
      </main>
    </div>
  )
}
