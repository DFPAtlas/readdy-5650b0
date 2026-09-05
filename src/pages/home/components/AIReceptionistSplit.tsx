import { Link } from 'react-router-dom';

const transcript = [
  { from: 'customer', text: "Hi, my car's due a service and the brakes feel a bit soft." },
  { from: 'ai', text: "Of course — I can help with that. Could I grab your registration number?" },
  { from: 'customer', text: 'Yeah, it\u2019s BD23 NXP.' },
  { from: 'ai', text: 'Thanks. I\u2019ve found your Ford Focus on record. I\u2019ve booked you in for Tuesday 9:30am and sent a text confirmation.' },
  { from: 'system', text: 'Booking created \u00b7 Customer notified by SMS' },
];

export default function AIReceptionistSplit() {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: interactive transcript preview */}
          <div className="order-2 lg:order-1">
            <div className="rounded-2xl border border-background-200 bg-background-100/70 p-5 md:p-6">
              <div className="flex items-center justify-between border-b border-background-200 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500/15 text-primary-400">
                    <i className="ri-robot-2-line" aria-hidden="true"></i>
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground-200">AI Receptionist</p>
                    <p className="text-[11px] text-foreground-600">24/7 automated booking</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-accent-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-500"></span> Live call
                </span>
              </div>

              <div className="space-y-3">
                {transcript.map((msg, i) => (
                  <div key={i} className={`flex ${msg.from === 'customer' ? 'justify-end' : 'justify-start'}`}>
                    {msg.from === 'system' ? (
                      <div className="flex items-center gap-2 rounded-lg border border-accent-500/25 bg-accent-500/10 px-3 py-2 text-xs text-accent-400">
                        <i className="ri-checkbox-circle-line" aria-hidden="true"></i>
                        {msg.text}
                      </div>
                    ) : (
                      <div
                        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          msg.from === 'customer'
                            ? 'bg-background-200/50 text-foreground-300'
                            : 'bg-primary-500/10 text-foreground-200 border border-primary-500/20'
                        }`}
                      >
                        {msg.text}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-lg bg-background-50/60 border border-background-200 px-3 py-2.5">
                <i className="ri-mic-line text-foreground-500" aria-hidden="true"></i>
                <span className="text-xs text-foreground-600">Call transcript &middot; VRN auto-lookup enabled</span>
              </div>
            </div>
          </div>

          {/* Right: copy */}
          <div className="order-1 lg:order-2">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-400">AI Receptionist</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
              Zero missed calls. Every enquiry answered.
            </h2>
            <p className="mt-4 text-base text-foreground-500 leading-relaxed">
              Your AI receptionist answers out-of-hours and busy-line calls, captures customer and
              vehicle details, and books jobs straight into your diary — so you never lose a
              customer to voicemail again.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                { icon: 'ri-phone-fill', title: '24/7 call handling', desc: 'Out-of-hours and overflow calls answered automatically.' },
                { icon: 'ri-keyboard-box-line', title: 'Automated VRN lookups', desc: 'Instantly recognise returning customers and vehicles.' },
                { icon: 'ri-message-2-line', title: 'Instant SMS confirmations', desc: 'Customers get a booking confirmation the moment it\u2019s made.' },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary-500/10 text-primary-400">
                    <i className={item.icon} aria-hidden="true"></i>
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground-200">{item.title}</p>
                    <p className="text-sm text-foreground-500">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              to="/ai-receptionist"
              className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-400 hover:text-primary-300 transition-colors"
            >
              Explore the AI Receptionist
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}