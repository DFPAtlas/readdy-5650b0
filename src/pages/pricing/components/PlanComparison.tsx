import { useState } from 'react';
import { COMPARISON_ROWS } from '@/data/pricing';

const COLUMNS = [
  { key: 'starter', label: 'Starter' },
  { key: 'workshop', label: 'Workshop', highlight: true },
  { key: 'pro', label: 'Pro' },
  { key: 'network', label: 'Network' },
] as const;

const CHECK = (
  <div className="w-6 h-6 flex items-center justify-center rounded-full bg-accent-50 flex-shrink-0">
    <i
      className="ri-check-line text-accent-500 text-sm"
      aria-label="Included"
    ></i>
  </div>
);
const DASH = (
  <span className="text-foreground-300 font-medium" aria-label="Not included">
    —
  </span>
);

function renderValue(value: string) {
  if (value === 'Yes') return CHECK;
  if (value === '—') return DASH;
  return <span className="text-sm text-foreground-700 font-medium">{value}</span>;
}

export default function PlanComparison() {
  const [activePlan, setActivePlan] = useState<string | null>(null);

  return (
    <section className="py-14 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary-700 bg-secondary-50 px-3 py-1 rounded-full mb-5">
            Full feature comparison
          </span>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
            Compare GarageFlow plans
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            See exactly what each plan includes so you can choose with
            confidence.
          </p>
        </div>

        {/* Mobile: plan selector + grouped lists */}
        <div className="lg:hidden">
          <div className="flex gap-2 overflow-x-auto pb-3 mb-6 justify-center">
            {COLUMNS.map((col) => (
              <button
                key={col.key}
                type="button"
                onClick={() =>
                  setActivePlan(activePlan === col.key ? null : col.key)
                }
                className={`px-4 py-2 text-sm font-semibold rounded-full border transition-colors whitespace-nowrap ${
                  activePlan === col.key
                    ? 'bg-primary-500 text-background-50 border-primary-500'
                    : 'bg-background-50 text-foreground-700 border-background-200 hover:border-background-300'
                }`}
              >
                {col.label}
              </button>
            ))}
          </div>

          {activePlan ? (
            <div className="space-y-8 max-w-lg mx-auto">
              {COMPARISON_ROWS.map((group) => (
                <div key={group.category}>
                  <h3 className="text-sm font-bold text-foreground-900 uppercase tracking-wider mb-3 px-1">
                    {group.category}
                  </h3>
                  <div className="bg-background-50 border border-background-200 rounded-xl divide-y divide-background-200 overflow-hidden">
                    {group.rows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between px-4 py-3.5"
                      >
                        <span className="text-sm text-foreground-700 pr-4">
                          {row.label}
                        </span>
                        <span className="text-sm font-medium flex-shrink-0">
                          {renderValue(
                            row[activePlan as keyof typeof row] as string
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-foreground-500">
              Select a plan above to see its features
            </p>
          )}
        </div>

        {/* Desktop: full comparison table */}
        <div className="hidden lg:block max-w-5xl mx-auto">
          <div className="overflow-hidden bg-background-50 border border-background-200 rounded-xl">
            {/* Table header */}
            <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] bg-background-100 border-b border-background-200">
              <div className="px-6 py-4"></div>
              {COLUMNS.map((col) => (
                <div
                  key={col.key}
                  className={`px-4 py-4 text-center ${
                    ('highlight' in col && col.highlight) ? 'bg-primary-50/50' : ''
                  }`}
                >
                  <span
                    className={`text-sm font-bold ${
                      ('highlight' in col && col.highlight)
                        ? 'text-primary-700'
                        : 'text-foreground-900'
                    }`}
                  >
                    {col.label}
                  </span>
                  {('highlight' in col && col.highlight) && (
                    <span className="block text-[10px] font-semibold text-primary-600 uppercase tracking-wider mt-0.5">
                      Most Popular
                    </span>
                  )}
                </div>
              ))}
            </div>

            {COMPARISON_ROWS.map((group) => (
              <div key={group.category}>
                <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] bg-background-100/60 border-b border-background-200">
                  <div className="px-6 py-3">
                    <span className="text-xs font-bold text-foreground-800 uppercase tracking-wider">
                      {group.category}
                    </span>
                  </div>
                  <div className="col-span-4"></div>
                </div>
                {group.rows.map((row, ri) => (
                  <div
                    key={row.label}
                    className={`grid grid-cols-[2fr_1fr_1fr_1fr_1fr] border-b border-background-200 last:border-0 ${
                      ri % 2 === 0 ? 'bg-background-50' : 'bg-background-100/30'
                    }`}
                  >
                    <div className="px-6 py-3.5 flex items-center">
                      <span className="text-sm text-foreground-700">
                        {row.label}
                      </span>
                    </div>
                    {COLUMNS.map((col) => (
                      <div
                        key={col.key}
                        className={`px-4 py-3.5 flex items-center justify-center ${
                          ('highlight' in col && col.highlight) ? 'bg-primary-50/20' : ''
                        }`}
                      >
                        {renderValue(row[col.key])}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}