import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

interface BoardCard {
  reg: string;
  make: string;
  tech: string;
  bay: string;
  priority?: string;
  late?: boolean;
}

const columns: { title: string; count: number; cards: BoardCard[] }[] = [
  {
    title: 'Arrived',
    count: 2,
    cards: [
      { reg: 'GH14 JKL', make: 'Toyota Auris', tech: 'Dave', bay: 'Bay 1' },
      { reg: 'MN23 PQR', make: 'Audi A3', tech: 'Pete', bay: 'Bay 4' },
    ],
  },
  {
    title: 'Diagnosing',
    count: 2,
    cards: [
      { reg: 'CD73 ABC', make: 'BMW 3 Series', tech: 'Pete', bay: 'Bay 2', priority: 'Urgent' },
      { reg: 'ST45 UVW', make: 'Mercedes A-Class', tech: 'Ali', bay: 'Bay 3' },
    ],
  },
  {
    title: 'Waiting for approval',
    count: 3,
    cards: [
      { reg: 'AB18 XYZ', make: 'Ford Focus', tech: 'Dave', bay: 'Bay 1', priority: 'Urgent' },
      { reg: 'VW90 XYZ', make: 'Vauxhall Corsa', tech: 'Ali', bay: 'Ramp 2' },
      { reg: 'OP56 QRS', make: 'Honda Civic', tech: 'Pete', bay: 'Bay 4' },
    ],
  },
  {
    title: 'Waiting for parts',
    count: 2,
    cards: [
      { reg: 'EF92 DEF', make: 'Vauxhall Corsa', tech: 'Ali', bay: 'Bay 3', late: true },
      { reg: 'IJ78 KLM', make: 'Nissan Qashqai', tech: 'Dave', bay: 'Ramp 1' },
    ],
  },
  {
    title: 'Repairing',
    count: 4,
    cards: [
      { reg: 'YK21 MOT', make: 'VW Golf', tech: 'Pete', bay: 'Bay 2' },
      { reg: 'UV34 WXY', make: 'Ford Kuga', tech: 'Ali', bay: 'Ramp 2' },
      { reg: 'WX67 YZA', make: 'Skoda Octavia', tech: 'Dave', bay: 'Bay 3' },
      { reg: 'ZA89 BCD', make: 'Peugeot 308', tech: 'Pete', bay: 'Bay 4' },
    ],
  },
  {
    title: 'Ready',
    count: 2,
    cards: [
      { reg: 'LM67 VAN', make: 'Ford Transit', tech: 'Dave', bay: 'Bay 1' },
      { reg: 'DE45 FGH', make: 'Mini Cooper', tech: 'Ali', bay: 'Bay 2' },
    ],
  },
];

export default function WorkshopBoardSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            See every job at a glance
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Move vehicles through a simple workshop board so the whole team knows what is happening.
          </p>
        </div>

        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3 min-w-max md:min-w-0 md:grid md:grid-cols-6">
            {columns.map((col) => (
              <div key={col.title} className="bg-background-50 border border-background-200 rounded-lg p-3 w-[200px] flex-shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold text-foreground-700 uppercase tracking-wider">{col.title}</h4>
                  <span className="text-xs font-medium text-foreground-400 bg-background-100 px-2 py-0.5 rounded-full">{col.count}</span>
                </div>
                <div className="space-y-2">
                  {col.cards.map((card, j) => (
                    <div key={j} className="bg-background-50 border border-background-200 rounded-md p-2.5 hover:border-background-300 transition-colors cursor-pointer">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-[11px] font-bold text-foreground-900">{card.reg}</span>
                        {card.priority && (
                          <StatusBadge label={card.priority} variant="urgent" size="sm" />
                        )}
                        {card.late && (
                          <StatusBadge label="Late" variant="urgent" size="sm" />
                        )}
                      </div>
                      <p className="text-[11px] text-foreground-600 mb-2">{card.make}</p>
                      <div className="flex items-center justify-between text-[10px] text-foreground-500">
                        <span className="flex items-center gap-1">
                          <i className="ri-user-line"></i>
                          {card.tech}
                        </span>
                        <span>{card.bay}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
          {[
            { icon: 'ri-user-add-line', text: 'Assign work quickly' },
            { icon: 'ri-timer-line', text: 'See jobs running late' },
            { icon: 'ri-store-2-line', text: 'Track parts and approvals' },
            { icon: 'ri-focus-3-line', text: 'Keep technicians focused' },
            { icon: 'ri-notification-3-line', text: 'Update customers automatically' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2.5 p-3 bg-background-50 border border-background-200 rounded-lg">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-accent-50 text-accent-600 flex-shrink-0">
                <i className={`${item.icon} text-base`} aria-hidden="true"></i>
              </div>
              <span className="text-sm text-foreground-700">{item.text}</span>
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link to="/garage-management">
            <Button variant="outline">View Garage Management</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}