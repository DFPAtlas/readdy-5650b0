import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

export default function AIReceptionistSection() {
  const features = [
    'Answers when staff are busy',
    'Collects registration details',
    'Recognises returning customers',
    'Creates booking requests',
    'Produces a call summary',
    'Transfers the caller or creates a callback',
    'Sends details to the garage dashboard',
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-accent-500" />
                  <span className="text-xs font-medium text-background-50">Incoming call</span>
                </div>
                <span className="text-xs text-background-400">00:42</span>
              </div>

              <div className="p-4 space-y-3">
                <div className="bg-background-100 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-bold">
                      ST
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground-900">Sarah Taylor</p>
                      <p className="text-xs text-foreground-500">Returning customer</p>
                    </div>
                  </div>
                  <div className="bg-background-50 rounded-md px-3 py-2 mt-2">
                    <p className="text-xs text-foreground-500 mb-1">Vehicle</p>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-foreground-800 bg-background-200 px-2 py-0.5 rounded">AB18 XYZ</span>
                      <span className="text-sm text-foreground-700">Ford Focus</span>
                    </div>
                  </div>
                </div>

                <div className="bg-accent-50/60 border border-accent-200 rounded-lg p-3">
                  <p className="text-xs font-medium text-accent-700 mb-1">Customer report</p>
                  <p className="text-sm text-foreground-800 italic">&ldquo;Grinding noise when braking — started a few days ago, getting worse.&rdquo;</p>
                </div>

                <div className="bg-primary-50/60 border border-primary-200 rounded-lg p-3">
                  <p className="text-xs font-medium text-primary-700 mb-1">AI summary</p>
                  <p className="text-sm text-foreground-800">Possible front brake issue. Inspection required. Customer available to drop off Monday morning.</p>
                </div>

                <div className="space-y-2 pt-1">
                  <button type="button" className="w-full flex items-center gap-2.5 px-4 py-2.5 bg-primary-500 hover:bg-primary-600 text-background-50 rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
                    <i className="ri-phone-line"></i>
                    Connect to garage
                  </button>
                  <button type="button" className="w-full flex items-center gap-2.5 px-4 py-2.5 bg-background-100 hover:bg-background-200 text-foreground-700 rounded-lg text-sm font-medium transition-colors border border-background-200 whitespace-nowrap">
                    <i className="ri-chat-3-line"></i>
                    Create callback
                  </button>
                  <button type="button" className="w-full flex items-center gap-2.5 px-4 py-2.5 bg-background-100 hover:bg-background-200 text-foreground-700 rounded-lg text-sm font-medium transition-colors border border-background-200 whitespace-nowrap">
                    <i className="ri-send-plane-line"></i>
                    Send booking link
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Never lose a customer call again
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              The AI receptionist answers calls, explains that it is an AI assistant, collects the customer&apos;s details, identifies the vehicle and asks useful questions before passing the information to the garage.
            </p>
            <ul className="mt-5 space-y-2.5">
              {features.map((f, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-foreground-700">
                  <i className="ri-check-line text-accent-500 mt-0.5 flex-shrink-0"></i>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 p-3 bg-secondary-50/60 border border-secondary-200 rounded-lg">
              <p className="text-xs text-foreground-600">
                <span className="font-semibold">Safety note:</span> The AI provides an initial summary only. Mechanical faults still require physical inspection by the garage.
              </p>
            </div>
            <div className="mt-6">
              <Link to="/ai-receptionist">
                <Button variant="primary">Explore the AI Receptionist</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}