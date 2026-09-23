import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

export default function AIHeroSection() {
  const [transcriptIndex, setTranscriptIndex] = useState(0);

  const transcriptLines = [
    { speaker: 'AI', text: 'Does the noise happen every time you brake?' },
    { speaker: 'Customer', text: 'Mostly at lower speeds. It is quite loud now.' },
    { speaker: 'AI', text: 'Are any warning lights showing on the dashboard?' },
    { speaker: 'Customer', text: 'No warning lights.' },
  ];

  const advanceTranscript = () => {
    setTranscriptIndex((prev) => (prev + 1) % transcriptLines.length);
  };

  return (
    <>
      <section className="pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 w-full max-w-xl lg:max-w-none">
              <p className="text-sm font-semibold text-primary-600 tracking-wide uppercase mb-3">
                AI call handling for independent garages
              </p>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
                An AI receptionist built for busy garages
              </h1>
              <p className="mt-5 text-base md:text-lg text-foreground-600 leading-relaxed max-w-lg">
                When staff cannot get to the phone, the AI assistant can answer, explain that it is an AI, collect the customer&apos;s details and prepare the call for your team.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <Link to="/demo">
                  <Button variant="primary" size="lg">
                    Book a Demo
                  </Button>
                </Link>
                <Link to="/founding-application">
                  <Button variant="outline" size="lg">
                    Join Founding Programme
                  </Button>
                </Link>
              </div>
              <p className="mt-5 text-sm text-foreground-500 flex items-center gap-1.5">
                <i className="ri-information-line text-accent-500"></i>
                Built to support garage staff, not replace qualified advice.
              </p>
            </div>

            <div className="flex-1 w-full max-w-lg">
              <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent-500 animate-pulse" />
                    <span className="text-xs font-medium text-foreground-950">Incoming call</span>
                  </div>
                  <span className="text-xs text-foreground-500">00:38</span>
                </div>

                <div className="p-4 space-y-3">
                  <div className="bg-background-100 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-bold flex-shrink-0">
                        ST
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground-900">Sarah Taylor</p>
                        <p className="text-xs text-foreground-500">07700 900123</p>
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
                    <p className="text-sm text-foreground-800 italic">
                      &ldquo;Grinding noise when braking&rdquo;
                    </p>
                  </div>

                  <div className="bg-primary-50/60 border border-primary-200 rounded-lg p-2.5">
                    <p className="text-xs font-medium text-primary-700 mb-1">AI status</p>
                    <p className="text-xs text-foreground-700 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-pulse"></span>
                      Collecting more information
                    </p>
                  </div>

                  <div className="bg-background-100 rounded-lg p-3 border border-background-200 cursor-pointer" onClick={advanceTranscript} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') advanceTranscript(); }} aria-label="Advance transcript">
                    <p className="text-[10px] font-semibold text-foreground-400 uppercase tracking-wider mb-2">Live transcript preview</p>
                    {transcriptLines.map((line, i) => {
                      const isVisible = i <= transcriptIndex;
                      if (!isVisible) return null;
                      const isAi = line.speaker === 'AI';
                      return (
                        <div key={i} className={`flex gap-2 mb-1.5 ${isAi ? '' : 'flex-row-reverse'}`}>
                          <span className={`text-[10px] font-semibold mt-0.5 flex-shrink-0 ${isAi ? 'text-primary-500' : 'text-foreground-600'}`}>
                            {line.speaker}
                          </span>
                          <p className={`text-xs px-2.5 py-1.5 rounded-lg max-w-[75%] ${
                            isAi ? 'bg-primary-100 text-foreground-800' : 'bg-background-200 text-foreground-800'
                          }`}>
                            {line.text}
                          </p>
                        </div>
                      );
                    })}
                    <p className="text-[10px] text-foreground-400 mt-1.5 text-center">Tap to advance transcript</p>
                  </div>

                  <div className="text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                      <i className="ri-information-line"></i>
                      Demo call preview
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-18 bg-background-100/60">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Missed calls can mean missed work
            </h2>
            <p className="mt-3 text-base text-foreground-600 leading-relaxed">
              Small garages are often too busy to answer every call. Staff may be working under a vehicle, dealing with parts or speaking to another customer.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {[
              { icon: 'ri-phone-find-line', title: 'Calls go unanswered', desc: 'Customers ring but no one can pick up. Enquiries are lost and work goes elsewhere.' },
              { icon: 'ri-repeat-line', title: 'Customers repeat details', desc: 'Staff ask the same questions again because no information was captured first time.' },
              { icon: 'ri-sticky-note-line', title: 'Bookings on scraps of paper', desc: 'Vehicle details and booking requests end up on scattered notes or message threads.' },
              { icon: 'ri-chat-off-line', title: 'Context-free callbacks', desc: 'Staff return calls without knowing the vehicle, the problem or what was discussed.' },
            ].map((item, i) => (
              <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5 flex flex-col items-center text-center">
                <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-secondary-100 mb-3">
                  <i className={`${item.icon} text-secondary-600 text-lg`}></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-foreground-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-sm font-medium text-foreground-700 bg-background-50 border border-background-200 rounded-lg px-5 py-3 max-w-xl mx-auto">
            <i className="ri-lightbulb-line text-secondary-500 mr-1.5"></i>
            The AI receptionist collects the basic information first, so staff can respond with more context.
          </p>
        </div>
      </section>
    </>
  );
}