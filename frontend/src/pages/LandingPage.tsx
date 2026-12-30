import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  ClipboardList,
  FileText,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { DashboardPreview } from '../components/DashboardPreview';
import { SiteFooter } from '../components/SiteFooter';
import { REPOSITORY_URL, SiteHeader } from '../components/SiteHeader';

interface SecondaryFeature {
  title: string;
  description: string;
  icon: LucideIcon;
  accentBg: string;
  accentText: string;
}

const SECONDARY_FEATURES: readonly SecondaryFeature[] = [
  {
    title: 'Skills management',
    description: 'Maintain a private record of the skills you are building.',
    icon: Layers,
    accentBg: 'bg-primary-soft',
    accentText: 'text-primary',
  },
  {
    title: 'Career goals',
    description: 'Set target dates and record progress as you develop.',
    icon: Target,
    accentBg: 'bg-success-bg',
    accentText: 'text-success-text',
  },
  {
    title: 'Private CVs',
    description: 'Keep application documents in your private workspace.',
    icon: FileText,
    accentBg: 'bg-warning-bg',
    accentText: 'text-warning-text',
  },
  {
    title: 'In-app reminders',
    description: 'See deadlines and follow-ups that need your attention.',
    icon: Bell,
    accentBg: 'bg-primary-soft',
    accentText: 'text-primary',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Record an opportunity',
    description: 'Save the role, company, and application date.',
    tag: 'Takes 15 seconds',
  },
  {
    number: '02',
    title: 'Track the progress',
    description: 'Update the stage and keep a history of changes.',
    tag: '7 recruiting stages',
  },
  {
    number: '03',
    title: 'Plan the next step',
    description: 'Schedule an interview or add a follow-up reminder.',
    tag: 'Never miss a deadline',
  },
] as const;

const PRODUCT_BENEFITS = [
  {
    title: 'Keep opportunity details together',
    detail:
      'Replace messy spreadsheets, sticky notes, and scattered folders with one calm workspace.',
  },
  {
    title: 'See what needs attention',
    detail: 'Spot overdue follow-ups, upcoming interviews, and stage progress immediately.',
  },
  {
    title: 'Organize career materials privately',
    detail:
      'Keep your skills, career goals, and PDF CVs strictly protected under your own account.',
  },
] as const;

const HERO_PILLS = [
  '7 recruiting stages',
  'Timezone-aware calendar',
  'Private PDF CVs (up to 5 MB)',
] as const;

const SECURITY_PILLS = [
  'Server-side HttpOnly sessions',
  'CSRF-protected mutations',
  'Owner-only private CV downloads',
  'WCAG 2.2 AA accessible UI',
] as const;

export function LandingPage() {
  return (
    <div id="top" className="min-h-screen bg-background text-heading">
      <SiteHeader />

      <main id="main-content">
        {/* Hero */}
        <section
          aria-labelledby="hero-heading"
          className="hero-ambient relative overflow-hidden border-b border-border/70"
        >
          <div className="mx-auto max-w-[1200px] px-4 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-24 lg:px-10 lg:pt-20 lg:pb-28">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.18fr)] lg:gap-14">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-surface/90 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-xs backdrop-blur-xs">
                  <Sparkles size={14} aria-hidden="true" />
                  <span>In development · workspace features are planned.</span>
                </p>

                <h1
                  id="hero-heading"
                  className="mt-6 text-[38px] leading-[44px] font-extrabold tracking-tight text-heading md:text-[48px] md:leading-[54px] lg:text-[58px] lg:leading-[64px]"
                >
                  Take control of your career.{' '}
                  <span className="block bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#0EA5E9] bg-clip-text text-transparent">
                    One opportunity at a time.
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-lg leading-8 text-secondary">
                  Track internship applications, organize interviews, build your skills and achieve
                  your career goals — all in one workspace.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    to="/register"
                    data-surface="primary"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#6366F1] px-6 text-[15px] font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/35"
                  >
                    <span>Start tracking free</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <a
                    href="#features"
                    className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-border bg-surface px-5 text-[15px] font-semibold text-heading shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
                  >
                    Explore features
                  </a>
                  <a
                    href="#how-it-works"
                    className="inline-flex min-h-[50px] items-center justify-center rounded-xl px-3 text-[15px] font-semibold text-secondary transition-colors hover:text-primary"
                  >
                    See how it works
                  </a>
                </div>

                <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/80 pt-6 text-xs font-semibold text-secondary">
                  {HERO_PILLS.map((pill) => (
                    <li key={pill} className="inline-flex items-center gap-1.5">
                      <Check size={14} aria-hidden="true" className="text-primary" />
                      <span>{pill}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-primary/15 via-transparent to-[#7C3AED]/15 blur-xl"
                />
                <div className="relative">
                  <DashboardPreview />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Feature Showcase */}
        <section
          id="features"
          aria-labelledby="features-heading"
          className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 lg:px-10 lg:py-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold tracking-wider text-primary uppercase">
              Everything you need
            </p>
            <h2
              id="features-heading"
              tabIndex={-1}
              className="mt-3 text-[28px] leading-[36px] font-extrabold tracking-tight text-heading outline-none md:text-[38px] md:leading-[44px]"
            >
              Planned features
            </h2>
            <p className="mt-3 text-base text-secondary sm:text-lg">
              Tools for every stage of an internship search — designed to keep you focused and
              confident.
            </p>
          </div>

          {/* Top 2 Bento Spotlight Cards with Custom Project Visuals */}
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-7 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-card-hover)]">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-surface shadow-sm shadow-primary/25"
                  >
                    <ClipboardList size={20} />
                  </span>
                  <h3 className="text-xl font-bold text-heading">Application tracker</h3>
                </div>
                <p className="mt-3 text-[15px] leading-6 text-secondary">
                  Keep roles, companies, and recruiting stages together. Track every move from Saved
                  all the way to Offer Received with automatic timestamped history.
                </p>
              </div>

              <div className="mt-5 overflow-hidden rounded-xl border border-border/80 bg-[#F5F7FF]">
                <img
                  src="/images/hero-career-journey.jpg"
                  alt="Student tracking internship applications and receiving offers in CareerFlow"
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div
                aria-hidden="true"
                className="mt-4 flex flex-wrap gap-2 rounded-xl border border-border bg-background/80 p-3.5"
              >
                <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-heading">
                  Saved
                </span>
                <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
                  Applied
                </span>
                <span className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning-text">
                  Shortlisted
                </span>
                <span className="rounded-full bg-success-bg px-2.5 py-1 text-xs font-semibold text-success-text">
                  Interview Scheduled
                </span>
                <span className="rounded-full bg-success-bg px-2.5 py-1 text-xs font-semibold text-success-text">
                  Offer Received
                </span>
              </div>
            </div>

            <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-7 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-card-hover)]">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7C3AED] text-white shadow-sm shadow-violet-500/25"
                  >
                    <Calendar size={20} />
                  </span>
                  <h3 className="text-xl font-bold text-heading">Interview calendar</h3>
                </div>
                <p className="mt-3 text-[15px] leading-6 text-secondary">
                  See scheduled conversations and prepare for each one. View your monthly agenda in
                  your local time zone, reschedule cleanly, or cancel with one click.
                </p>
              </div>

              <div className="mt-5 overflow-hidden rounded-xl border border-border/80 bg-[#F5F7FF]">
                <img
                  src="/images/feature-interviews.jpg"
                  alt="Isometric illustration of CareerFlow interview calendar, video calls, and reminders"
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div
                aria-hidden="true"
                className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border bg-background/80 px-4 py-3"
              >
                <div>
                  <p className="text-xs font-bold text-primary">Thu · 10:00 AM (Asia/Colombo)</p>
                  <p className="mt-0.5 text-sm font-bold text-heading">
                    Technical Round — Sample Labs
                  </p>
                </div>
                <span className="rounded-full bg-success-bg px-2.5 py-1 text-[11px] font-semibold text-success-text">
                  Confirmed
                </span>
              </div>
            </div>
          </div>

          {/* Bottom 4 Bento Feature Cards */}
          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SECONDARY_FEATURES.map(({ title, description, icon: Icon, accentBg, accentText }) => (
              <li
                key={title}
                className="group rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div
                  aria-hidden="true"
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentBg} ${accentText}`}
                >
                  <Icon size={19} strokeWidth={1.9} />
                </div>
                <h3 className="mt-4 text-base font-bold text-heading">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-secondary">{description}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="border-y border-border/70 bg-surface/65"
        >
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 lg:px-10 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-bold tracking-wider text-primary uppercase">
                Simple workflow
              </p>
              <h2
                id="how-it-works-heading"
                tabIndex={-1}
                className="mt-3 text-[28px] leading-[36px] font-extrabold tracking-tight text-heading outline-none md:text-[38px] md:leading-[44px]"
              >
                How it works
              </h2>
              <p className="mt-3 text-base text-secondary">The planned student workflow.</p>
            </div>

            <ol className="relative mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {WORKFLOW_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="relative flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-[var(--shadow-card)]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-sm font-extrabold text-white shadow-sm shadow-indigo-500/25"
                      >
                        {step.number}
                      </span>
                      <span className="rounded-full bg-background px-2.5 py-1 text-[11px] font-semibold text-secondary">
                        {step.tag}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-heading">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-secondary">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Benefits + Privacy strip */}
        <section
          id="benefits"
          aria-labelledby="benefits-heading"
          className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 lg:px-10 lg:py-24"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-primary uppercase">
              Why CareerFlow
            </p>
            <h2
              id="benefits-heading"
              tabIndex={-1}
              className="mt-2 text-[28px] leading-[36px] font-extrabold tracking-tight text-heading outline-none md:text-[36px] md:leading-[44px]"
            >
              Product benefits
            </h2>
          </div>

          <ul className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {PRODUCT_BENEFITS.map((benefit) => (
              <li
                key={benefit.title}
                className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
                  >
                    <Check size={15} strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-base font-bold text-heading">{benefit.title}</p>
                    <p className="mt-1.5 text-sm leading-6 text-secondary">{benefit.detail}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Security & Privacy Showcase with Custom CV & Skills Visual */}
          <div className="mt-10 grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:p-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-success-bg px-3 py-1 text-xs font-bold text-success-text">
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Private CV Vault &amp; Skills Roadmap</span>
              </div>
              <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
                Built with student privacy first
              </h3>
              <p className="mt-3 text-base leading-7 text-secondary">
                Upload tailored PDF CVs, log technical skills, and map out career goals in an
                isolated workspace where only you can access your records.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {SECURITY_PILLS.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-secondary"
                  >
                    <Lock size={12} aria-hidden="true" className="text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="group overflow-hidden rounded-2xl border border-border/80 bg-[#F5F7FF] shadow-md">
              <img
                src="/images/feature-cv-skills.jpg"
                alt="Protected private PDF CV vault and rising student skills roadmap illustration"
                loading="lazy"
                className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </section>

        {/* Showstopper Final CTA */}
        <section
          aria-labelledby="cta-heading"
          className="mx-auto max-w-[1200px] px-4 pt-2 pb-20 sm:px-8 lg:px-10 lg:pb-24"
        >
          <div
            data-surface="dark"
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] p-8 text-white shadow-2xl sm:p-12 lg:flex lg:items-center lg:justify-between lg:px-14 lg:py-14"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl"
            />

            <div className="relative z-10 max-w-xl">
              <p className="text-xs font-bold tracking-wider text-indigo-300 uppercase">
                Ready to get organized?
              </p>
              <h2
                id="cta-heading"
                className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl"
              >
                Follow CareerFlow’s progress
              </h2>
              <p className="mt-3 text-base text-slate-300">
                Create your private workspace account in seconds, or explore the open roadmap and
                source code on GitHub.
              </p>
            </div>

            <div className="relative z-10 mt-7 flex flex-wrap items-center gap-3 lg:mt-0">
              <Link
                to="/register"
                className="inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-bold text-[#0F172A] shadow-md transition-transform hover:-translate-y-0.5 hover:bg-slate-100"
              >
                <span>Create free account</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a
                href={REPOSITORY_URL}
                aria-label="CareerFlow GitHub repository"
                className="inline-flex min-h-[50px] shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 text-[15px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                View on GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
