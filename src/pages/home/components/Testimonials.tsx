const testimonials = [
  {
    quote:
      "GarageFlow paid for itself in the first fortnight. The AI receptionist books jobs overnight, so we walk in to a full diary instead of a voicemail inbox.",
    name: 'Mark Thompson',
    role: 'Owner, Thompson Auto Repairs',
    initials: 'MT',
    color: 'bg-primary-500',
  },
  {
    quote:
      "We cut front-desk admin from two hours a day to twenty minutes. The workshop board and stock control alone made the switch worthwhile.",
    name: 'Sarah Bennett',
    role: 'Director, Bennett Motor Services',
    initials: 'SB',
    color: 'bg-accent-500',
  },
  {
    quote:
      "Running three branches, the fleet portals and Xero sync are a game-changer. One dashboard, real-time numbers, no chasing paper.",
    name: 'James Okafor',
    role: 'MD, Okafor Automotive Group',
    initials: 'JO',
    color: 'bg-secondary-500',
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 md:py-28 bg-background-100/40 border-y border-background-200">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-400">Testimonials</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
            Garages that stopped chasing admin
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-lg border border-background-200 bg-background-100 p-6"
            >
              <div className="flex items-center gap-1 text-accent-400" aria-label="5 star rating">
                {Array.from({ length: 5 }).map((_, i) => (
                  <i key={i} className="ri-star-fill" aria-hidden="true"></i>
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm text-foreground-300 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${t.color} text-sm font-bold text-white`}>
                  {t.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground-200">{t.name}</p>
                  <p className="text-xs text-foreground-500">{t.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}