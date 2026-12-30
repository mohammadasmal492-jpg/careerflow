import {
  Bell,
  Calendar,
  Check,
  ClipboardList,
  FileText,
  Layers,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { DashboardPreview } from '../components/DashboardPreview';
import { SiteFooter } from '../components/SiteFooter';
import { REPOSITORY_URL, SiteHeader } from '../components/SiteHeader';

interface FeatureItem {
  title: string;
  description: string;
  icon: LucideIcon;
}

interface StepItem {
  number: number;
  title: string;
  description: string;
}

const PLANNED_FEATURES: readonly FeatureItem[] = [
  {
    title: 'Application tracker',
    description: 'Keep roles, companies, and recruiting stages together.',
    icon: ClipboardList,
  },
  {
    title: 'Interview calendar',
    description: 'See scheduled conversations and prepare for each one.',
    icon: Calendar,
  },
  {
    title: 'Skills management',
    description: 'Maintain a private record of the skills you are building.',
    icon: Layers,
  },
  {
    title: 'Career goals',
    description: 'Set target dates and record progress as you develop.',
    icon: Target,
  },
  {
    title: 'Private CVs',
    description: 'Keep application documents in your private workspace.',
    icon: FileText,
  },
  {
    title: 'In-app reminders',
    description: 'See deadlines and follow-ups that need your attention.',
    icon: Bell,
  },
];

const WORKFLOW_STEPS: readonly StepItem[] = [
  {
    number: 1,
    title: 'Record an opportunity',
    description: 'Save the role, company, and application date.',
  },
  {
    number: 2,
    title: 'Track the progress',
    description: 'Update the stage and keep a history of changes.',
  },
  {
    number: 3,
    title: 'Plan the next step',
    description: 'Schedule an interview or add a follow-up reminder.',
  },
];

const PRODUCT_BENEFITS: readonly string[] = [
  'Keep opportunity details together',
  'See what needs attention',
  'Organize career materials privately',
];

export function LandingPage() {
  return (
    <div id="top" className="min-h-screen bg-background text-heading">
      <SiteHeader />

      <main id="main-content">
        <section
          aria-labelledby="hero-heading"
          className="mx-auto max-w-[1200px] px-4 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-16 lg:px-10 lg:pt-16 lg:pb-20"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
            <div>
              <p className="text-sm font-semibold text-primary">
                In development · workspace features are planned.
              </p>

              <h1
                id="hero-heading"
                className="mt-4 text-[37px] leading-[43px] font-bold tracking-tight text-heading md:text-[46px] md:leading-[51px] lg:text-[56px] lg:leading-[61px]"
              >
                Take control of your career.{' '}
                <span className="block text-primary">One opportunity at a time.</span>
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-7 text-secondary">
                Track internship applications, organize interviews, build your skills and achieve
                your career goals — all in one workspace.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#features"
                  data-surface="primary"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-primary px-5 text-[15px] font-semibold text-surface hover:bg-primary-hover"
                >
                  Explore features
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-border bg-surface px-5 text-[15px] font-semibold text-heading hover:border-secondary hover:text-primary"
                >
                  See how it works
                </a>
              </div>
            </div>

            <DashboardPreview />
          </div>
        </section>

        <section
          id="features"
          aria-labelledby="features-heading"
          className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8 lg:px-10 lg:py-16"
        >
          <h2
            id="features-heading"
            tabIndex={-1}
            className="text-[26px] leading-[34px] font-bold tracking-tight text-heading outline-none md:text-[32px] md:leading-[40px]"
          >
            Planned features
          </h2>
          <p className="mt-2 text-base text-secondary">
            Tools for every stage of an internship search.
          </p>

          <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PLANNED_FEATURES.map(({ title, description, icon: Icon }) => (
              <li
                key={title}
                className="rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
              >
                <div
                  aria-hidden="true"
                  className="flex h-[38px] w-[38px] items-center justify-center rounded-lg bg-primary-soft text-primary"
                >
                  <Icon size={20} strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 text-lg leading-[26px] font-semibold text-heading">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-6 text-secondary">{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8 lg:px-10 lg:py-16"
        >
          <h2
            id="how-it-works-heading"
            tabIndex={-1}
            className="text-[26px] leading-[34px] font-bold tracking-tight text-heading outline-none md:text-[32px] md:leading-[40px]"
          >
            How it works
          </h2>
          <p className="mt-2 text-base text-secondary">The planned student workflow.</p>

          <ol className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((step) => (
              <li
                key={step.number}
                className="flex items-start gap-3.5 rounded-xl border border-border bg-surface p-5"
              >
                <span
                  aria-hidden="true"
                  className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg bg-primary-soft text-[15px] font-bold text-primary"
                >
                  {step.number}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[17px] leading-6 font-bold text-heading">{step.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-6 text-secondary">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="benefits"
          aria-labelledby="benefits-heading"
          className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8 lg:px-10 lg:py-16"
        >
          <h2
            id="benefits-heading"
            tabIndex={-1}
            className="text-[26px] leading-[34px] font-bold tracking-tight text-heading outline-none md:text-[32px] md:leading-[40px]"
          >
            Product benefits
          </h2>

          <ul className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {PRODUCT_BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 text-[17px] font-semibold">
                <Check
                  size={20}
                  strokeWidth={2.25}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-primary"
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="cta-heading"
          className="mx-auto max-w-[1200px] px-4 pt-6 pb-16 sm:px-8 lg:px-10 lg:pb-20"
        >
          <div
            data-surface="dark"
            className="flex flex-col items-start justify-between gap-6 rounded-xl bg-heading p-6 text-surface sm:p-8 lg:flex-row lg:items-center lg:px-10 lg:py-9"
          >
            <div>
              <h2
                id="cta-heading"
                className="text-2xl font-bold tracking-tight text-surface sm:text-[27px]"
              >
                Follow CareerFlow’s progress
              </h2>
              <p className="mt-2 text-base text-border">See the roadmap and source on GitHub.</p>
            </div>

            <a
              href={REPOSITORY_URL}
              aria-label="CareerFlow GitHub repository"
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-lg bg-surface px-5 text-[15px] font-semibold text-heading hover:bg-background"
            >
              View on GitHub
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
