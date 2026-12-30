import { Briefcase, Calendar, LayoutGrid, Target, TrendingUp } from 'lucide-react';

interface MetricItem {
  label: string;
  value: number;
  hint: string;
}

interface RecentApplication {
  role: string;
  company: string;
  status: 'Applied' | 'Interview Scheduled' | 'Shortlisted';
  badgeClasses: string;
}

const METRICS: readonly MetricItem[] = [
  { label: 'Applications', value: 24, hint: '+4 this week' },
  { label: 'Shortlisted', value: 6, hint: '25% rate' },
  { label: 'Interviews', value: 3, hint: '2 upcoming' },
];

const RECENT_APPLICATIONS: readonly RecentApplication[] = [
  {
    role: 'Frontend intern',
    company: 'Example Studio',
    status: 'Applied',
    badgeClasses: 'bg-primary-soft text-primary',
  },
  {
    role: 'Software intern',
    company: 'Sample Labs',
    status: 'Interview Scheduled',
    badgeClasses: 'bg-success-bg text-success-text',
  },
  {
    role: 'Data intern',
    company: 'Demo Analytics',
    status: 'Shortlisted',
    badgeClasses: 'bg-warning-bg text-warning-text',
  },
];

const SIDEBAR_ITEMS = [
  { label: 'Overview', icon: LayoutGrid, active: true },
  { label: 'Applications', icon: Briefcase, active: false },
  { label: 'Interviews', icon: Calendar, active: false },
  { label: 'Career goals', icon: Target, active: false },
] as const;

export function DashboardPreview() {
  return (
    <figure
      aria-labelledby="preview-title preview-description"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-preview)]"
    >
      <figcaption id="preview-description" className="sr-only">
        Illustrative dashboard preview using synthetic data. Summary metrics show 24 applications, 6
        shortlisted, and 3 interviews. Weekly application activity counts are 3 in Week 1, 6 in Week
        2, 5 in Week 3, and 10 in Week 4. Recent applications are Frontend intern at Example Studio
        with status Applied, Software intern at Sample Labs with status Interview Scheduled, and
        Data intern at Demo Analytics with status Shortlisted.
      </figcaption>

      <div
        aria-hidden="true"
        className="flex items-center justify-between border-b border-border bg-background/80 px-4 py-2.5"
      >
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
        </div>
        <span className="rounded-md border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-secondary">
          careerflow · workspace
        </span>
        <span className="w-10" />
      </div>

      <div className="grid grid-cols-[48px_minmax(0,1fr)] sm:grid-cols-[142px_minmax(0,1fr)]">
        <div
          aria-hidden="true"
          className="border-r border-border bg-background/60 px-2 py-4 sm:px-3"
        >
          <p className="hidden px-2 text-[10px] font-bold tracking-wider text-secondary uppercase sm:block">
            Workspace
          </p>
          <ul className="mt-1 flex flex-col gap-1 sm:mt-3">
            {SIDEBAR_ITEMS.map(({ label, icon: Icon, active }) => (
              <li
                key={label}
                className={`flex items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs sm:justify-start ${
                  active ? 'bg-primary-soft font-bold text-primary' : 'font-medium text-secondary'
                }`}
              >
                <Icon size={15} aria-hidden="true" className="shrink-0" />
                <span className="hidden truncate sm:inline">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 p-3.5 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p
                id="preview-title"
                className="text-lg font-bold tracking-tight text-heading sm:text-xl"
              >
                Dashboard preview
              </p>
              <p className="text-xs font-medium text-secondary">
                Illustrative preview · synthetic data
              </p>
            </div>
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary"
            >
              <TrendingUp size={12} />
              Active search
            </span>
          </div>

          <dl className="mt-3.5 grid grid-cols-3 gap-2.5">
            {METRICS.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-border bg-background/50 px-3 py-2.5"
              >
                <dt className="truncate text-[11px] font-semibold text-secondary">
                  {metric.label}
                </dt>
                <dd className="mt-1 text-xl font-bold text-heading sm:text-2xl">{metric.value}</dd>
                <p
                  aria-hidden="true"
                  className="mt-0.5 hidden text-[10px] font-medium text-primary sm:block"
                >
                  {metric.hint}
                </p>
              </div>
            ))}
          </dl>

          <div className="mt-3.5 rounded-xl border border-border bg-surface p-3">
            <p className="text-sm font-bold text-heading">Application activity</p>
            <p className="text-[11px] text-secondary">New records by week</p>
            <svg
              aria-hidden="true"
              viewBox="0 0 460 104"
              className="mt-2 h-auto w-full"
              role="presentation"
            >
              <defs>
                <linearGradient id="cf-activity-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <line
                x1="26"
                y1="12"
                x2="448"
                y2="12"
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeWidth="1"
              />
              <text x="4" y="15" fontSize="10" fill="#64748B">
                10
              </text>
              <line
                x1="26"
                y1="44"
                x2="448"
                y2="44"
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeWidth="1"
              />
              <text x="10" y="47" fontSize="10" fill="#64748B">
                5
              </text>
              <line
                x1="26"
                y1="76"
                x2="448"
                y2="76"
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeWidth="1"
              />
              <text x="10" y="79" fontSize="10" fill="#64748B">
                0
              </text>
              <polygon
                points="44,76 44,57 174,38 304,44 434,12 434,76"
                fill="url(#cf-activity-fill)"
              />
              <polyline
                points="44,57 174,38 304,44 434,12"
                fill="none"
                stroke="#4F46E5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="44" cy="57" r="4" fill="#4F46E5" />
              <circle cx="174" cy="38" r="4" fill="#4F46E5" />
              <circle cx="304" cy="44" r="4" fill="#4F46E5" />
              <circle cx="434" cy="12" r="4" fill="#4F46E5" />
              <text x="44" y="96" fontSize="10" fill="#64748B" textAnchor="middle">
                Week 1
              </text>
              <text x="174" y="96" fontSize="10" fill="#64748B" textAnchor="middle">
                Week 2
              </text>
              <text x="304" y="96" fontSize="10" fill="#64748B" textAnchor="middle">
                Week 3
              </text>
              <text x="434" y="96" fontSize="10" fill="#64748B" textAnchor="middle">
                Week 4
              </text>
            </svg>
          </div>

          <div className="mt-3.5 rounded-xl border border-border bg-surface p-3">
            <p className="text-sm font-bold text-heading">Recent applications</p>
            <div className="mt-2">
              <div className="hidden grid-cols-[minmax(0,1fr)_auto] rounded-lg bg-background px-2.5 py-1.5 text-[10px] font-bold tracking-wide text-secondary uppercase sm:grid">
                <span>Role / company</span>
                <span>Status</span>
              </div>
              <ul className="divide-y divide-border">
                {RECENT_APPLICATIONS.map((app) => (
                  <li
                    key={`${app.role}-${app.company}`}
                    className="flex flex-col gap-1.5 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-heading">{app.role}</p>
                      <p className="truncate text-[11px] text-secondary">{app.company}</p>
                    </div>
                    <span
                      className={`inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${app.badgeClasses}`}
                    >
                      {app.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
