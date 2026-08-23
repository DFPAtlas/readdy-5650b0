import { useState, useCallback, useEffect } from 'react';
import { portfolio, properties, contractors, complianceCategories, rentItems, guidedStages, portfolioActivity as initialActivity } from '@/mocks/lethubDemo';

type NavSection = 'overview' | 'properties' | 'tenancies' | 'maintenance' | 'compliance' | 'rent' | 'documents' | 'messages';
type Perspective = 'landlord' | 'tenant';

interface ActivityItem { time: string; text: string; icon: string; colour: string; }

interface Insight {
  id: string; category: string; severity: 'action' | 'warning' | 'info';
  title: string; detail: string; recommendation: string; property: string; resolved: boolean;
}

function createInitialActivity(): ActivityItem[] {
  return [...initialActivity];
}

function createInitialInsights(): Insight[] {
  return [
    { id: 'i1', category: 'Maintenance', severity: 'action' as const, title: 'Boiler issue requires action', detail: 'Boiler pressure is dropping at 14 Oakfield Road.', recommendation: 'Assign a heating engineer.', property: '14 Oakfield Road', resolved: false },
    { id: 'i2', category: 'Compliance', severity: 'warning' as const, title: 'Gas safety expires soon', detail: 'Gas safety certificate for 8 Milton Avenue expires 22 August.', recommendation: 'Arrange renewal before expiry.', property: '8 Milton Avenue', resolved: false },
    { id: 'i3', category: 'Rent', severity: 'action' as const, title: 'Rent payment overdue', detail: '£1,250 rent for 22 Willow Close was due yesterday.', recommendation: 'Review and send reminder.', property: '22 Willow Close', resolved: false },
    { id: 'i4', category: 'Property', severity: 'info' as const, title: 'Property vacant — ready to let', detail: '4 Hawthorn Court is vacant, cleaned and inspected.', recommendation: 'List the property or begin referencing.', property: '4 Hawthorn Court', resolved: false },
  ];
}

export default function LetHubDemo() {
  // --- STATE ---
  const [showOverlay, setShowOverlay] = useState(true);
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);
  const [perspective, setPerspective] = useState<Perspective>('landlord');
  const [contractorAssigned, setContractorAssigned] = useState<string | null>(null);
  const [maintenanceDone, setMaintenanceDone] = useState(false);
  const [gasSafetyDone, setGasSafetyDone] = useState(false);
  const [rentPaid, setRentPaid] = useState(false);
  const [tenantMsg, setTenantMsg] = useState(false);
  const [repairComplete, setRepairComplete] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [showTour, setShowTour] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [showBuildEnquiry, setShowBuildEnquiry] = useState(false);
  const [activity, setActivity] = useState<ActivityItem[]>(createInitialActivity);
  const [insights, setInsights] = useState<Insight[]>(createInitialInsights);
  const [contractorModal, setContractorModal] = useState(false);
  const [tenantMsgModal, setTenantMsgModal] = useState(false);
  const [repairReport, setRepairReport] = useState(false);
  const [gasRenewalModal, setGasRenewalModal] = useState(false);
  const [rentModal, setRentModal] = useState(false);
  const [activeRentItems, setActiveRentItems] = useState(rentItems);

  const selectedProp = properties.find(p => p.id === selectedPropId) || null;

  const addActivity = useCallback((text: string, icon: string, colour: string) => {
    const t = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
    setActivity(prev => [{ time: t, text, icon, colour }, ...prev]);
  }, []);

  const resolveInsight = useCallback((id: string) => {
    setInsights(prev => prev.map(i => i.id === id ? { ...i, resolved: true } : i));
  }, []);

  const reset = useCallback(() => {
    setShowOverlay(true); setActiveNav('overview'); setSelectedPropId(null);
    setPerspective('landlord'); setContractorAssigned(null); setMaintenanceDone(false);
    setGasSafetyDone(false); setRentPaid(false); setTenantMsg(false); setRepairComplete(false);
    setTourStep(0); setShowTour(false); setShowCompletion(false); setShowBuildEnquiry(false);
    setActivity(createInitialActivity()); setInsights(createInitialInsights());
    setContractorModal(false); setTenantMsgModal(false); setRepairReport(false);
    setGasRenewalModal(false); setRentModal(false);
    setActiveRentItems(rentItems);
  }, []);

  const startGuided = useCallback(() => {
    setShowOverlay(false); setTourStep(1); setShowTour(true);
  }, []);

  const explorePortfolio = useCallback(() => {
    setShowOverlay(false);
  }, []);

  const goToNav = useCallback((nav: NavSection) => { setActiveNav(nav); }, []);

  // Tour navigation
  const nextTourStep = useCallback(() => {
    setTourStep(prev => {
      if (prev >= 7) { setShowTour(false); setShowCompletion(true); return 0; }
      const next = prev + 1;
      if (next === 2) { setActiveNav('maintenance'); setSelectedPropId('prop-1'); }
      if (next === 3) { setPerspective('tenant'); }
      if (next === 4) { setPerspective('landlord'); setActiveNav('maintenance'); setMaintenanceDone(true); setRepairComplete(true); }
      if (next === 5) { setActiveNav('compliance'); setSelectedPropId('prop-2'); }
      if (next === 6) { setActiveNav('rent'); setSelectedPropId('prop-3'); }
      if (next === 7) { setActiveNav('overview'); setSelectedPropId(null); }
      return next;
    });
  }, []);

  const prevTourStep = useCallback(() => {
    setTourStep(prev => Math.max(1, prev - 1));
  }, []);

  // --- DERIVED DATA ---
  const openRepairs = maintenanceDone ? (repairComplete ? 1 : 2) : 3;
  const complianceScore = gasSafetyDone ? 100 : 92;
  const rentOutstanding = rentPaid ? 0 : 1250;
  const rentReceived = rentPaid ? 12700 : 11450;
  const overallHealth = gasSafetyDone && rentPaid && repairComplete ? 98 : repairComplete ? 92 : 89;

  useEffect(() => {
    if (showOverlay) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [showOverlay]);

  const navItems: { key: NavSection; label: string; icon: string }[] = [
    { key: 'overview', label: 'Overview', icon: 'ri-dashboard-line' },
    { key: 'properties', label: 'Properties', icon: 'ri-building-line' },
    { key: 'tenancies', label: 'Tenancies', icon: 'ri-user-line' },
    { key: 'maintenance', label: 'Maintenance', icon: 'ri-tools-line' },
    { key: 'compliance', label: 'Compliance', icon: 'ri-shield-check-line' },
    { key: 'rent', label: 'Rent', icon: 'ri-bank-card-line' },
    { key: 'documents', label: 'Documents', icon: 'ri-file-text-line' },
    { key: 'messages', label: 'Messages', icon: 'ri-message-2-line' },
  ];

  return (
    <div className="h-screen flex flex-col bg-stone-50 text-stone-900 font-sans" style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}>
      {/* ===== CONTROL BAR ===== */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-stone-200 bg-white shrink-0">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="text-stone-400 cursor-pointer hover:text-stone-600 transition-colors whitespace-nowrap">← Experiences</span>
            <span className="text-stone-300">/</span>
            <span className="font-medium text-stone-700 whitespace-nowrap">Digital Footprint</span>
            <span className="text-stone-300">/</span>
            <span className="font-semibold text-stone-900 whitespace-nowrap">LetHub</span>
          </div>
          <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-amber-100 text-amber-700 rounded-full whitespace-nowrap">Interactive Demo</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-stone-800 whitespace-nowrap">Harrison Property Group</span>
          <span className="text-xs text-stone-400 px-2 whitespace-nowrap">Portfolio Workspace</span>
        </div>
        <div className="flex items-center gap-2">
          {!showTour && (
            <button onClick={() => { setTourStep(1); setShowTour(true); reset(); }} className="px-3 py-1.5 text-xs font-medium text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap">Guided Experience</button>
          )}
          <button onClick={reset} className="px-3 py-1.5 text-xs font-medium text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap">Reset</button>
          <button onClick={() => setShowBuildEnquiry(true)} className="px-3 py-1.5 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap" style={{ backgroundColor: '#E85D2C' }}>Build This For My Portfolio</button>
        </div>
      </div>

      {/* ===== MAIN LAYOUT ===== */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT NAV */}
        <nav className="w-[200px] shrink-0 border-r border-stone-200 bg-white flex flex-col py-4">
          <div className="px-3 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: '#1B2A4A' }}>LH</div>
              <span className="text-sm font-bold text-stone-800 tracking-tight">LetHub</span>
            </div>
          </div>
          <div className="flex flex-col gap-0.5 px-2">
            {navItems.map(item => (
              <button
                key={item.key}
                onClick={() => { setActiveNav(item.key); if (item.key !== 'properties') setSelectedPropId(null); }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap text-left ${
                  activeNav === item.key ? 'bg-stone-100 text-stone-900 font-semibold' : 'text-stone-600 hover:bg-stone-50 hover:text-stone-800'
                }`}
              >
                <i className={`${item.icon} text-base w-4 h-4 flex items-center justify-center`}></i>
                {item.label}
                {item.key === 'maintenance' && openRepairs > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-100 text-red-700 leading-none">{openRepairs}</span>
                )}
              </button>
            ))}
          </div>
          <div className="mt-auto px-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-stone-50 border border-stone-200">
              <div className="w-7 h-7 rounded-full bg-stone-300 flex items-center justify-center text-xs font-bold text-stone-600">JH</div>
              <div>
                <p className="text-xs font-semibold text-stone-700">James Harrison</p>
                <p className="text-[10px] text-stone-400">Portfolio Owner</p>
              </div>
            </div>
            <div className="mt-3 px-3 py-2 rounded-lg border border-stone-200 bg-white">
              <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-1.5">View as</p>
              <div className="flex bg-stone-100 rounded-md p-0.5">
                <button onClick={() => setPerspective('landlord')} className={`flex-1 text-[11px] font-medium py-1 px-2 rounded transition-colors cursor-pointer whitespace-nowrap ${perspective === 'landlord' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500'}`}>Manager</button>
                <button onClick={() => setPerspective('tenant')} className={`flex-1 text-[11px] font-medium py-1 px-2 rounded transition-colors cursor-pointer whitespace-nowrap ${perspective === 'tenant' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500'}`}>Tenant</button>
              </div>
            </div>
          </div>
        </nav>

        {/* MAIN WORKSPACE */}
        <main className="flex-1 overflow-y-auto bg-stone-50">
          {perspective === 'tenant' ? (
            <TenantView
              selectedProp={selectedProp}
              maintenanceDone={maintenanceDone}
              contractorAssigned={contractorAssigned}
              tenantMsg={tenantMsg}
              repairComplete={repairComplete}
            />
          ) : (
            <>
              {activeNav === 'overview' && (
                <OverviewSection
                  overallHealth={overallHealth}
                  openRepairs={openRepairs}
                  complianceScore={complianceScore}
                  rentOutstanding={rentOutstanding}
                  rentReceived={rentReceived}
                  goToNav={goToNav}
                  setSelectedPropId={setSelectedPropId}
                  setActiveNav={setActiveNav}
                  insights={insights}
                />
              )}
              {activeNav === 'properties' && (
                <PropertiesSection
                  selectedProp={selectedProp}
                  setSelectedPropId={setSelectedPropId}
                  gasSafetyDone={gasSafetyDone}
                  maintenanceDone={maintenanceDone}
                  contractorAssigned={contractorAssigned}
                  repairComplete={repairComplete}
                  rentPaid={rentPaid}
                />
              )}
              {activeNav === 'tenancies' && selectedProp && (
                <TenancySection property={selectedProp} />
              )}
              {activeNav === 'tenancies' && !selectedProp && (
                <div className="p-8 text-center text-stone-400">Select a property to view tenancy details.</div>
              )}
              {activeNav === 'maintenance' && (
                <MaintenanceSection
                  selectedProp={selectedProp}
                  setSelectedPropId={setSelectedPropId}
                  contractorAssigned={contractorAssigned}
                  setContractorAssigned={setContractorAssigned}
                  maintenanceDone={maintenanceDone}
                  setMaintenanceDone={setMaintenanceDone}
                  tenantMsg={tenantMsg}
                  setTenantMsg={setTenantMsg}
                  repairComplete={repairComplete}
                  setRepairComplete={setRepairComplete}
                  addActivity={addActivity}
                  resolveInsight={resolveInsight}
                  contractorModal={contractorModal}
                  setContractorModal={setContractorModal}
                  tenantMsgModal={tenantMsgModal}
                  setTenantMsgModal={setTenantMsgModal}
                  repairReport={repairReport}
                  setRepairReport={setRepairReport}
                />
              )}
              {activeNav === 'compliance' && (
                <ComplianceSection
                  gasSafetyDone={gasSafetyDone}
                  setGasSafetyDone={setGasSafetyDone}
                  addActivity={addActivity}
                  resolveInsight={resolveInsight}
                  gasRenewalModal={gasRenewalModal}
                  setGasRenewalModal={setGasRenewalModal}
                />
              )}
              {activeNav === 'rent' && (
                <RentSection
                  rentOutstanding={rentOutstanding}
                  rentReceived={rentReceived}
                  rentPaid={rentPaid}
                  setRentPaid={setRentPaid}
                  activeRentItems={activeRentItems}
                  setActiveRentItems={setActiveRentItems}
                  addActivity={addActivity}
                  resolveInsight={resolveInsight}
                  rentModal={rentModal}
                  setRentModal={setRentModal}
                />
              )}
              {activeNav === 'documents' && <DocumentsSection />}
              {activeNav === 'messages' && <MessagesSection />}
            </>
          )}
        </main>

        {/* RIGHT RAIL */}
        <aside className="w-[260px] shrink-0 border-l border-stone-200 bg-white flex flex-col overflow-y-auto">
          <div className="p-4 border-b border-stone-100">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">Portfolio Activity</h3>
            <div className="space-y-2.5">
              {activity.slice(0, 12).map((a, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                    a.colour === 'green' ? 'bg-emerald-500' : a.colour === 'amber' ? 'bg-amber-500' : a.colour === 'red' ? 'bg-red-500' : a.colour === 'teal' ? 'bg-teal-500' : 'bg-stone-300'
                  }`}></div>
                  <div>
                    <p className="text-[11px] text-stone-700 leading-tight">{a.text}</p>
                    <p className="text-[10px] text-stone-400 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">Portfolio Insights</h3>
              <span className="px-1.5 py-0.5 text-[9px] font-medium bg-stone-100 text-stone-500 rounded whitespace-nowrap">Simulated Insight</span>
            </div>
            <div className="space-y-2">
              {insights.map(insight => (
                <div key={insight.id} className={`p-3 rounded-lg border text-[11px] ${insight.resolved ? 'bg-stone-50 border-stone-200 opacity-50' : insight.severity === 'action' ? 'bg-red-50 border-red-200' : insight.severity === 'warning' ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`text-[9px] font-semibold uppercase ${insight.severity === 'action' ? 'text-red-600' : insight.severity === 'warning' ? 'text-amber-600' : 'text-blue-600'}`}>{insight.category}</span>
                    {insight.resolved && <span className="text-[9px] text-emerald-600 font-medium ml-auto">Resolved</span>}
                  </div>
                  <p className="font-semibold text-stone-800 mb-0.5">{insight.title}</p>
                  <p className="text-stone-500 leading-snug">{insight.detail}</p>
                  {!insight.resolved && (
                    <p className="text-stone-600 mt-1 leading-snug"><span className="font-medium">Recommendation:</span> {insight.recommendation}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* ===== ENTRY OVERLAY ===== */}
      {showOverlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(27, 42, 74, 0.85)' }}>
          <div className="bg-white rounded-2xl max-w-[520px] w-full mx-4 shadow-2xl p-8 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 mb-4">Digital Footprint · Interactive Property Experience</p>
            <h1 className="text-2xl font-bold text-stone-900 mb-3 leading-tight">Run a property portfolio<br />for the next three minutes.</h1>
            <p className="text-sm text-stone-500 mb-8 leading-relaxed max-w-sm mx-auto">
              Manage a fictional tenancy, resolve maintenance, check compliance and see the rent position from one connected workspace.
            </p>
            <div className="flex flex-col items-center gap-2.5">
              <button onClick={startGuided} className="w-full py-3 text-sm font-semibold text-white rounded-lg cursor-pointer transition-colors hover:opacity-90 whitespace-nowrap" style={{ backgroundColor: '#1B2A4A' }}>
                Start Guided Experience
              </button>
              <button onClick={explorePortfolio} className="w-full py-3 text-sm font-medium text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer transition-colors whitespace-nowrap">
                Explore Portfolio
              </button>
            </div>
            <div className="mt-6 flex items-center justify-center gap-4 text-[10px] text-stone-400">
              <span>Fictional properties &amp; tenants</span>
              <span className="text-stone-300">·</span>
              <span>No real payments</span>
              <span className="text-stone-300">·</span>
              <span>No legal documents</span>
            </div>
          </div>
        </div>
      )}

      {/* ===== GUIDED TOUR OVERLAY ===== */}
      {showTour && tourStep > 0 && tourStep <= 7 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-white rounded-xl shadow-xl border border-stone-200 px-6 py-4 flex items-center gap-6 max-w-[560px]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0" style={{ backgroundColor: '#1B2A4A' }}>{tourStep}/7</div>
            <div>
              <p className="text-sm font-semibold text-stone-900">{guidedStages[tourStep - 1].title}</p>
              <p className="text-xs text-stone-500">{guidedStages[tourStep - 1].description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={prevTourStep} disabled={tourStep === 1} className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-700 disabled:opacity-30 cursor-pointer whitespace-nowrap">Back</button>
            <button onClick={nextTourStep} className="px-4 py-1.5 text-xs font-semibold text-white rounded-lg cursor-pointer whitespace-nowrap hover:opacity-90" style={{ backgroundColor: '#1B2A4A' }}>
              {tourStep === 7 ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      )}

      {/* ===== COMPLETION OVERLAY ===== */}
      {showCompletion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(27, 42, 74, 0.9)' }}>
          <div className="bg-white rounded-2xl max-w-[480px] w-full mx-4 shadow-2xl p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
              <i className="ri-check-line text-2xl text-emerald-600"></i>
            </div>
            <h2 className="text-xl font-bold text-stone-900 mb-2">You've run the portfolio.</h2>
            <div className="text-left mt-4 mb-6 space-y-1.5">
              {[
                'Reviewed portfolio health',
                'Assigned a maintenance repair',
                'Updated the tenant',
                'Completed the repair',
                'Resolved a compliance deadline',
                'Reviewed rent',
                'Recorded a simulated payment',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-stone-600">
                  <i className="ri-check-line text-emerald-500 text-sm"></i>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-stone-500 mb-2 italic">Properties don't create chaos. Disconnected systems do.</p>
            <div className="flex flex-col gap-2.5 mt-6">
              <button onClick={() => { setShowCompletion(false); setShowBuildEnquiry(true); }} className="w-full py-3 text-sm font-semibold text-white rounded-lg cursor-pointer transition-colors whitespace-nowrap" style={{ backgroundColor: '#E85D2C' }}>
                Build My Property Platform
              </button>
              <button onClick={() => { setShowCompletion(false); reset(); }} className="w-full py-3 text-sm font-medium text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap">
                Explore Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== BUILD ENQUIRY MODAL ===== */}
      {showBuildEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={(e) => { if (e.target === e.currentTarget) setShowBuildEnquiry(false); }}>
          <div className="bg-white rounded-2xl max-w-[440px] w-full mx-4 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-900">Build This For My Portfolio</h3>
              <button onClick={() => setShowBuildEnquiry(false)} className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-stone-100 cursor-pointer text-stone-400">
                <i className="ri-close-line"></i>
              </button>
            </div>
            <p className="text-xs text-stone-500 mb-4">What do you manage?</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {['Private rentals', 'HMO portfolio', 'Letting agency', 'Block management', 'Serviced accommodation', 'Commercial property', 'Mixed portfolio'].map(opt => (
                <button key={opt} className="px-3 py-1.5 text-xs border border-stone-300 rounded-full hover:bg-stone-100 cursor-pointer whitespace-nowrap text-stone-600 hover:text-stone-900 transition-colors">{opt}</button>
              ))}
            </div>
            <p className="text-xs text-stone-500 mb-4">What do you need?</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {['Tenancies', 'Maintenance', 'Compliance', 'Rent', 'Documents', 'Tenant portal', 'Contractors', 'Inspections', 'Reporting', 'Full platform'].map(opt => (
                <button key={opt} className="px-3 py-1.5 text-xs border border-stone-300 rounded-full hover:bg-stone-100 cursor-pointer whitespace-nowrap text-stone-600 hover:text-stone-900 transition-colors">{opt}</button>
              ))}
            </div>
            <button onClick={() => setShowBuildEnquiry(false)} className="w-full py-2.5 text-sm font-semibold text-white rounded-lg cursor-pointer whitespace-nowrap hover:opacity-90" style={{ backgroundColor: '#E85D2C' }}>
              Discuss My Property System
            </button>
            <p className="text-[10px] text-stone-400 text-center mt-3">We'll be in touch to understand your portfolio and show you LetHub in action.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ====================================================================
// SECTION COMPONENTS
// ====================================================================

function OverviewSection({ overallHealth, openRepairs, complianceScore, rentOutstanding, rentReceived, goToNav, setSelectedPropId, setActiveNav, insights }: {
  overallHealth: number; openRepairs: number; complianceScore: number; rentOutstanding: number; rentReceived: number;
  goToNav: (n: NavSection) => void; setSelectedPropId: (id: string) => void; setActiveNav: (n: NavSection) => void;
  insights: Insight[];
}) {
  return (
    <div className="p-5">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-stone-900">Good afternoon.</h2>
        <p className="text-sm text-stone-500">Your portfolio is healthy, but 3 things need attention.</p>
      </div>

      {/* Top metrics */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Properties', val: '12', icon: 'ri-building-line', click: () => goToNav('properties') },
          { label: 'Occupied', val: '10', icon: 'ri-user-line', click: () => goToNav('tenancies') },
          { label: 'Rent Due', val: `£${(rentOutstanding + rentReceived).toLocaleString()}`, icon: 'ri-bank-card-line', click: () => goToNav('rent') },
          { label: 'Open Repairs', val: String(openRepairs), icon: 'ri-tools-line', click: () => goToNav('maintenance') },
          { label: 'Compliance', val: `${complianceScore}%`, icon: 'ri-shield-check-line', click: () => goToNav('compliance') },
        ].map(m => (
          <button key={m.label} onClick={m.click} className="bg-white border border-stone-200 rounded-xl p-3.5 text-left hover:border-stone-300 transition-colors cursor-pointer">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-stone-100 flex items-center justify-center text-stone-500">
                <i className={`${m.icon} text-sm`}></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-stone-900">{m.val}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">{m.label}</p>
          </button>
        ))}
      </div>

      {/* Portfolio Health + Needs Attention */}
      <div className="grid grid-cols-2 gap-4">
        {/* Health */}
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-4">Portfolio Health</h3>
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-full border-4 border-emerald-200 flex items-center justify-center">
              <span className="text-xl font-bold text-emerald-600">{overallHealth}</span>
            </div>
            <div>
              <p className="text-base font-bold text-emerald-600">{overallHealth >= 95 ? 'Excellent' : overallHealth >= 85 ? 'Healthy' : 'Needs Attention'}</p>
              <p className="text-xs text-stone-500">Overall score</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {[
              { label: 'Rent', val: rentOutstanding === 0 ? 100 : 94, col: 'emerald' },
              { label: 'Maintenance', val: openRepairs === 0 ? 100 : openRepairs === 1 ? 90 : openRepairs === 2 ? 85 : 78, col: openRepairs <= 1 ? 'emerald' : 'amber' },
              { label: 'Compliance', val: complianceScore, col: complianceScore >= 95 ? 'emerald' : 'amber' },
              { label: 'Tenancies', val: 96, col: 'emerald' },
            ].map(h => (
              <div key={h.label} className="flex items-center gap-3">
                <span className="text-xs text-stone-500 w-[80px]">{h.label}</span>
                <div className="flex-1 h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${h.col === 'emerald' ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${h.val}%` }}></div>
                </div>
                <span className={`text-xs font-semibold w-8 text-right ${h.col === 'emerald' ? 'text-emerald-600' : 'text-amber-600'}`}>{h.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Needs Attention */}
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-4">Needs Your Attention</h3>
          <div className="space-y-3">
            {!insights.find(i => i.id === 'i1')?.resolved && (
              <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg cursor-pointer hover:bg-red-100 transition-colors" onClick={() => { setSelectedPropId('prop-1'); setActiveNav('maintenance'); }}>
                <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0"><i className="ri-tools-line text-sm"></i></div>
                <div>
                  <p className="text-xs font-semibold text-red-800">14 Oakfield Road</p>
                  <p className="text-[11px] text-red-600">Boiler pressure issue reported.</p>
                  <span className="inline-block mt-1 px-1.5 py-0.5 text-[9px] font-bold bg-red-200 text-red-700 rounded">High</span>
                </div>
              </div>
            )}
            {!insights.find(i => i.id === 'i2')?.resolved && (
              <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg cursor-pointer hover:bg-amber-100 transition-colors" onClick={() => { setSelectedPropId('prop-2'); setActiveNav('compliance'); }}>
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 shrink-0"><i className="ri-shield-check-line text-sm"></i></div>
                <div>
                  <p className="text-xs font-semibold text-amber-800">8 Milton Avenue</p>
                  <p className="text-[11px] text-amber-600">Gas safety expires in 12 days.</p>
                </div>
              </div>
            )}
            {!insights.find(i => i.id === 'i3')?.resolved && (
              <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg cursor-pointer hover:bg-red-100 transition-colors" onClick={() => { setSelectedPropId('prop-3'); setActiveNav('rent'); }}>
                <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0"><i className="ri-bank-card-line text-sm"></i></div>
                <div>
                  <p className="text-xs font-semibold text-red-800">22 Willow Close</p>
                  <p className="text-[11px] text-red-600">Payment expected yesterday.</p>
                </div>
              </div>
            )}
            {insights.filter(i => !i.resolved).length === 0 && (
              <div className="text-center py-6 text-stone-400 text-sm">
                <i className="ri-check-double-line text-2xl text-emerald-400 mb-2 block"></i>
                All clear — nothing needs attention.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PropertiesSection({ selectedProp, setSelectedPropId, gasSafetyDone, maintenanceDone, contractorAssigned, repairComplete, rentPaid }: {
  selectedProp: any; setSelectedPropId: (id: string) => void;
  gasSafetyDone: boolean; maintenanceDone: boolean; contractorAssigned: string | null; repairComplete: boolean; rentPaid: boolean;
}) {
  const allProperties = properties;
  const [detailTab, setDetailTab] = useState('overview');

  return (
    <div className="flex h-full">
      {/* List */}
      <div className="w-[320px] shrink-0 border-r border-stone-200 bg-white overflow-y-auto">
        <div className="p-4 border-b border-stone-100">
          <h3 className="text-sm font-bold text-stone-900">Properties</h3>
          <p className="text-[11px] text-stone-500 mt-0.5">12 properties · 10 occupied · 2 vacant</p>
        </div>
        <div className="divide-y divide-stone-50">
          {allProperties.map(prop => {
            let healthBadge = '';
            if (prop.id === 'prop-1' && !repairComplete) healthBadge = 'Needs attention';
            if (prop.id === 'prop-2' && !gasSafetyDone) healthBadge = 'Compliance due';
            if (prop.id === 'prop-3' && !rentPaid) healthBadge = 'Rent attention';
            return (
              <button
                key={prop.id}
                onClick={() => setSelectedPropId(prop.id)}
                className={`w-full text-left p-4 hover:bg-stone-50 transition-colors cursor-pointer ${selectedProp?.id === prop.id ? 'bg-stone-50 border-l-2 border-l-stone-800' : 'border-l-2 border-l-transparent'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-semibold text-stone-900">{prop.address}</p>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                    prop.status === 'occupied' ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                  }`}>{prop.status === 'occupied' ? 'Occupied' : 'Vacant'}</span>
                </div>
                <p className="text-xs text-stone-400 mb-1.5">{prop.city} · {prop.bedrooms} bed · {prop.type}</p>
                {healthBadge && (
                  <span className={`text-[10px] font-medium ${healthBadge.includes('Compliance') || healthBadge.includes('Rent') ? 'text-amber-600' : 'text-red-600'}`}>{healthBadge}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail */}
      <div className="flex-1 overflow-y-auto p-5">
        {selectedProp ? (
          <>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-stone-900">{selectedProp.address}</h2>
              <p className="text-sm text-stone-500">{selectedProp.city} · {selectedProp.type} · {selectedProp.bedrooms} bedrooms</p>
            </div>

            {selectedProp.tenant && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                <div className="bg-white border border-stone-200 rounded-lg p-3">
                  <p className="text-[10px] text-stone-400 uppercase">Tenant</p>
                  <p className="text-sm font-semibold text-stone-900">{selectedProp.tenant.name}</p>
                </div>
                <div className="bg-white border border-stone-200 rounded-lg p-3">
                  <p className="text-[10px] text-stone-400 uppercase">Rent</p>
                  <p className="text-sm font-semibold text-stone-900">£{selectedProp.tenant.rent.toLocaleString()} pcm</p>
                </div>
                <div className="bg-white border border-stone-200 rounded-lg p-3">
                  <p className="text-[10px] text-stone-400 uppercase">Tenancy</p>
                  <p className="text-sm font-semibold text-emerald-600">Active</p>
                </div>
                <div className="bg-white border border-stone-200 rounded-lg p-3">
                  <p className="text-[10px] text-stone-400 uppercase">Maintenance</p>
                  <p className="text-sm font-semibold text-stone-900">{selectedProp.maintenance.length} open</p>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="flex gap-1 bg-stone-100 rounded-lg p-0.5 mb-4 w-fit">
              {['overview', 'tenancy', 'maintenance', 'compliance', 'documents', 'activity'].map(tab => (
                <button key={tab} onClick={() => setDetailTab(tab)} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap capitalize ${detailTab === tab ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}>{tab}</button>
              ))}
            </div>

            {detailTab === 'overview' && (
              <div className="space-y-3">
                <PropertyCard label="Tenancy Status" value="Active" badge="emerald" detail={`Started ${selectedProp.tenant?.tenancyStart || '—'} · Next review ${selectedProp.tenant?.tenancyEnd || '—'}`} />
                <PropertyCard label="Rent" value={`£${selectedProp.tenant?.rent.toLocaleString() || '—'} pcm`} badge="stone" detail={`Deposit: £${selectedProp.tenant?.deposit.toLocaleString() || '—'} — ${selectedProp.tenant?.depositScheme || '—'}`} />
                <PropertyCard label="Gas Safety" value={selectedProp.compliance.gasSafety.status === 'expiring' && !gasSafetyDone ? 'Expiring Soon' : 'Current'} badge={selectedProp.compliance.gasSafety.status === 'expiring' && !gasSafetyDone ? 'amber' : 'emerald'} detail={`Expires: ${selectedProp.compliance.gasSafety.expires}`} />
                <PropertyCard label="Electrical Safety" value="Current" badge="emerald" detail={`Expires: ${selectedProp.compliance.electricalSafety.expires}`} />
                <PropertyCard label="Maintenance" value={`${selectedProp.maintenance.length} open issue${selectedProp.maintenance.length !== 1 ? 's' : ''}`} badge={selectedProp.maintenance.length > 0 ? 'amber' : 'emerald'} detail={selectedProp.maintenance.length > 0 ? 'Review required' : 'No issues'} />
              </div>
            )}

            {detailTab === 'activity' && (
              <div className="space-y-2">
                {selectedProp.activity.map((a: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 bg-white border border-stone-100 rounded-lg p-3">
                    <div className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 shrink-0"><i className={`${a.icon} text-xs`}></i></div>
                    <div>
                      <p className="text-sm text-stone-700">{a.text}</p>
                      <p className="text-[11px] text-stone-400">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {detailTab === 'documents' && (
              <div className="space-y-1.5">
                {selectedProp.documents.map((d: any, i: number) => (
                  <div key={i} className="flex items-center justify-between bg-white border border-stone-100 rounded-lg px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-stone-50 flex items-center justify-center text-stone-400"><i className="ri-file-pdf-line"></i></div>
                      <div>
                        <p className="text-sm font-medium text-stone-800">{d.name}</p>
                        <p className="text-[10px] text-stone-400">{d.date} · {d.type}</p>
                      </div>
                    </div>
                    <button className="text-xs text-stone-400 hover:text-stone-600 cursor-pointer whitespace-nowrap px-2 py-1 rounded hover:bg-stone-50">Preview Demo Document</button>
                  </div>
                ))}
              </div>
            )}

            {!['overview', 'activity', 'documents'].includes(detailTab) && (
              <p className="text-sm text-stone-400 py-8 text-center">Select the {detailTab} section from the main navigation for full details.</p>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-stone-400">
            <div className="text-center">
              <i className="ri-building-line text-3xl mb-2 block"></i>
              <p className="text-sm">Select a property to view details.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PropertyCard({ label, value, badge, detail }: { label: string; value: string; badge: string; detail: string }) {
  const badgeCol = badge === 'emerald' ? 'bg-emerald-50 text-emerald-700' : badge === 'amber' ? 'bg-amber-50 text-amber-700' : 'bg-stone-100 text-stone-600';
  return (
    <div className="bg-white border border-stone-100 rounded-lg p-4 flex items-center justify-between">
      <div>
        <p className="text-xs text-stone-400">{label}</p>
        <p className="text-xs text-stone-500 mt-0.5">{detail}</p>
      </div>
      <span className={`text-xs font-semibold px-2 py-1 rounded-md whitespace-nowrap ${badgeCol}`}>{value}</span>
    </div>
  );
}

function TenantView({ selectedProp, maintenanceDone, contractorAssigned, tenantMsg, repairComplete }: {
  selectedProp: any; maintenanceDone: boolean; contractorAssigned: string | null; tenantMsg: boolean; repairComplete: boolean;
}) {
  return (
    <div className="p-5 max-w-2xl mx-auto">
      <div className="mb-5">
        <p className="text-xs text-stone-400 uppercase tracking-wider">Tenant View</p>
        <h2 className="text-lg font-bold text-stone-900">Welcome, Emma.</h2>
        <p className="text-sm text-stone-500">14 Oakfield Road, Manchester</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <button className="bg-white border border-stone-200 rounded-xl p-4 text-left hover:border-stone-300 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-500 mb-2"><i className="ri-bank-card-line"></i></div>
          <p className="text-lg font-bold text-stone-900">£1,250</p>
          <p className="text-[11px] text-stone-400">Rent · Due 1st</p>
        </button>
        <button className="bg-white border border-stone-200 rounded-xl p-4 text-left hover:border-stone-300 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-500 mb-2"><i className="ri-tools-line"></i></div>
          <p className="text-base font-bold text-stone-900">{repairComplete ? 'No open repairs' : '1 open repair'}</p>
          <p className="text-[11px] text-stone-400">Maintenance</p>
        </button>
        <button className="bg-white border border-stone-200 rounded-xl p-4 text-left hover:border-stone-300 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-500 mb-2"><i className="ri-file-text-line"></i></div>
          <p className="text-base font-bold text-stone-900">4 documents</p>
          <p className="text-[11px] text-stone-400">Documents</p>
        </button>
        <button className="bg-white border border-stone-200 rounded-xl p-4 text-left hover:border-stone-300 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-500 mb-2"><i className="ri-message-2-line"></i></div>
          <p className="text-base font-bold text-stone-900">{tenantMsg ? '1 new' : '0 new'}</p>
          <p className="text-[11px] text-stone-400">Messages</p>
        </button>
      </div>

      {/* Maintenance status for tenant */}
      <div className="bg-white border border-stone-200 rounded-xl p-4 mb-5">
        <h3 className="text-sm font-semibold text-stone-900 mb-3">Current Maintenance</h3>
        {!maintenanceDone && !repairComplete ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0"><i className="ri-tools-line"></i></div>
              <div>
                <p className="text-sm font-semibold text-red-800">Boiler Pressure Issue</p>
                <p className="text-xs text-red-600 mt-0.5">Status: Reported — Awaiting review</p>
                <p className="text-[11px] text-red-500 mt-1">Reported today at 09:14</p>
              </div>
            </div>
          </div>
        ) : maintenanceDone && contractorAssigned && !repairComplete ? (
          <div className="p-4 bg-teal-50 border border-teal-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center text-teal-600 shrink-0"><i className="ri-user-star-line"></i></div>
              <div>
                <p className="text-sm font-semibold text-teal-800">Engineer Assigned</p>
                <p className="text-xs text-teal-600 mt-0.5">RapidHeat Services — Today at 15:30</p>
                {tenantMsg && <p className="text-xs text-teal-600 mt-1">Message from manager: Engineer attending today at 15:30.</p>}
              </div>
            </div>
          </div>
        ) : repairComplete ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0"><i className="ri-check-double-line"></i></div>
              <div>
                <p className="text-sm font-semibold text-emerald-800">Repair Complete</p>
                <p className="text-xs text-emerald-600 mt-0.5">Boiler repressurised and expansion vessel checked.</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <p className="text-[10px] text-stone-400 text-center">Demo tenant view — not a real tenancy.</p>
    </div>
  );
}

function TenancySection({ property }: { property: any }) {
  if (!property?.tenant) return <div className="p-8 text-center text-stone-400">No active tenancy for this property.</div>;
  const t = property.tenant;
  return (
    <div className="p-5 max-w-2xl">
      <h2 className="text-lg font-bold text-stone-900 mb-1">{t.name}</h2>
      <p className="text-sm text-stone-500 mb-5">{property.address}</p>
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-white border border-stone-200 rounded-lg p-3">
          <p className="text-[10px] text-stone-400 uppercase">Status</p>
          <p className="text-sm font-semibold text-emerald-600">Active</p>
        </div>
        <div className="bg-white border border-stone-200 rounded-lg p-3">
          <p className="text-[10px] text-stone-400 uppercase">Started</p>
          <p className="text-sm font-semibold text-stone-900">{t.tenancyStart}</p>
        </div>
        <div className="bg-white border border-stone-200 rounded-lg p-3">
          <p className="text-[10px] text-stone-400 uppercase">Rent</p>
          <p className="text-sm font-semibold text-stone-900">£{t.rent.toLocaleString()} pcm</p>
        </div>
        <div className="bg-white border border-stone-200 rounded-lg p-3">
          <p className="text-[10px] text-stone-400 uppercase">Deposit</p>
          <p className="text-sm font-semibold text-stone-900">£{t.deposit.toLocaleString()}</p>
          <p className="text-[10px] text-stone-400">Demo Protection Scheme</p>
        </div>
        <div className="bg-white border border-stone-200 rounded-lg p-3">
          <p className="text-[10px] text-stone-400 uppercase">Next Review</p>
          <p className="text-sm font-semibold text-stone-900">{t.tenancyEnd}</p>
        </div>
      </div>
      <p className="text-[10px] text-stone-400">Demo tenancy record — not a real legal agreement.</p>
    </div>
  );
}

function MaintenanceSection(props: any) {
  const { selectedProp, setSelectedPropId, contractorAssigned, setContractorAssigned, maintenanceDone, setMaintenanceDone, tenantMsg, setTenantMsg, repairComplete, setRepairComplete, addActivity, resolveInsight, contractorModal, setContractorModal, tenantMsgModal, setTenantMsgModal, repairReport, setRepairReport } = props;

  const isProp1Selected = selectedProp?.id === 'prop-1';

  return (
    <div className="flex h-full">
      <div className="w-[300px] shrink-0 border-r border-stone-200 bg-white overflow-y-auto p-4">
        <h3 className="text-sm font-bold text-stone-900 mb-3">Maintenance</h3>
        <div className="space-y-2">
          {selectedProp?.maintenance.map((m: any) => {
            let s = m.status;
            if (m.id === 'maint-1' && contractorAssigned && !repairComplete) s = 'assigned';
            if (m.id === 'maint-1' && repairComplete) s = 'complete';
            const sc = s === 'complete' ? 'bg-emerald-50 text-emerald-700' : s === 'assigned' ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-700';
            return (
              <button
                key={m.id}
                onClick={() => setSelectedPropId('prop-1')}
                className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${isProp1Selected ? 'border-stone-300 bg-stone-50' : 'border-stone-100 bg-white'}`}
              >
                <p className="text-xs font-semibold text-stone-900">{m.title}</p>
                <p className="text-[10px] text-stone-400 mt-0.5">{m.category} · {m.reportedAt}</p>
                <span className={`inline-block mt-1 px-1.5 py-0.5 text-[9px] font-medium rounded ${sc}`}>{s}</span>
              </button>
            );
          })}
          {(!selectedProp || selectedProp.maintenance.length === 0) && (
            <p className="text-xs text-stone-400 py-4">No maintenance issues for this property.</p>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {isProp1Selected ? (
          <div>
            <div className="mb-5">
              <h2 className="text-base font-bold text-stone-900">Boiler Pressure Dropping</h2>
              <p className="text-xs text-stone-500 mt-0.5">14 Oakfield Road · Reported by Emma Clarke · Today at 09:14</p>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <span className={`px-2 py-1 text-xs font-semibold rounded-md ${repairComplete ? 'bg-emerald-50 text-emerald-700' : contractorAssigned ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-700'}`}>
                {repairComplete ? 'Complete' : contractorAssigned ? 'Assigned' : 'New'}
              </span>
              <span className="px-2 py-1 text-xs font-semibold bg-red-50 text-red-700 rounded-md">High Priority</span>
            </div>

            <div className="bg-white border border-stone-200 rounded-lg p-4 mb-4">
              <p className="text-xs font-semibold text-stone-400 uppercase mb-1">Description</p>
              <p className="text-sm text-stone-700 leading-relaxed">Heating pressure keeps falling and needs repressurising every few days. Pressure gauge drops from 1.5 bar to below 0.5 bar within 24 hours.</p>
            </div>

            {contractorAssigned && (
              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <i className="ri-user-star-line text-teal-600"></i>
                  <p className="text-sm font-semibold text-teal-800">Contractor Assigned</p>
                </div>
                <p className="text-xs text-teal-600">{contractorAssigned} · Appointment: Today 15:30</p>
                {tenantMsg && <p className="text-xs text-teal-600 mt-1">Demo message sent to tenant.</p>}
              </div>
            )}

            {repairComplete && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-4">
                <p className="text-sm font-semibold text-emerald-800 mb-1">Contractor Report</p>
                <p className="text-xs text-emerald-600">Boiler repressurised and expansion vessel checked.</p>
                <p className="text-xs text-emerald-600 mt-1">Recommendation: Monitor pressure for 7 days.</p>
              </div>
            )}

            <div className="flex items-center gap-2 flex-wrap">
              {!contractorAssigned && (
                <button onClick={() => setContractorModal(true)} className="px-4 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer whitespace-nowrap hover:opacity-90" style={{ backgroundColor: '#1B2A4A' }}>
                  Assign Contractor
                </button>
              )}
              {contractorAssigned && !tenantMsg && (
                <button onClick={() => { setTenantMsg(true); setTenantMsgModal(false); addActivity('Demo message sent to tenant — 14 Oakfield Road', 'ri-message-2-line', 'teal'); }} className="px-4 py-2 text-sm font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap">
                  Send Demo Update to Tenant
                </button>
              )}
              {contractorAssigned && !repairComplete && (
                <button onClick={() => setRepairReport(true)} className="px-4 py-2 text-sm font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap">
                  Simulate Contractor Visit
                </button>
              )}
              {repairReport && !repairComplete && (
                <button onClick={() => {
                  setRepairComplete(true); setMaintenanceDone(true);
                  addActivity('Repair completed — boiler repressurised at 14 Oakfield Road', 'ri-check-double-line', 'green');
                  resolveInsight('i1');
                }} className="px-4 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer whitespace-nowrap bg-emerald-600 hover:bg-emerald-700">
                  Mark Repair Complete
                </button>
              )}
              {repairComplete && (
                <span className="text-xs text-emerald-600 font-medium flex items-center gap-1"><i className="ri-check-double-line"></i> Repair completed</span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-stone-400 text-sm">Select a maintenance issue to view details.</div>
        )}
      </div>

      {/* Contractor Modal */}
      {contractorModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={(e) => { if (e.target === e.currentTarget) setContractorModal(false); }}>
          <div className="bg-white rounded-xl max-w-[380px] w-full mx-4 shadow-xl p-5">
            <h3 className="text-sm font-bold text-stone-900 mb-3">Assign Contractor</h3>
            <div className="space-y-2 mb-3">
              {contractors.map(c => (
                <button key={c.id} onClick={() => { setContractorAssigned(c.name); setContractorModal(false); setMaintenanceDone(true); addActivity(`${c.name} assigned — 14 Oakfield Road`, 'ri-user-star-line', 'teal'); }} className="w-full text-left p-3 rounded-lg border border-stone-200 hover:border-stone-300 hover:bg-stone-50 transition-colors cursor-pointer">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-stone-900">{c.name}</p>
                    <span className="text-[10px] text-amber-600">★ {c.rating}</span>
                  </div>
                  <p className="text-[11px] text-stone-400">{c.trade} · {c.availability}</p>
                  <p className="text-[9px] text-stone-300 mt-0.5">Demo supplier — not a real business</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ComplianceSection(props: any) {
  const { gasSafetyDone, setGasSafetyDone, addActivity, resolveInsight, gasRenewalModal, setGasRenewalModal } = props;
  return (
    <div className="p-5">
      <h2 className="text-lg font-bold text-stone-900 mb-1">Property Compliance</h2>
      <p className="text-sm text-stone-500 mb-5">Track certificates, safety checks and legal obligations across your portfolio.</p>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Current', val: gasSafetyDone ? '10' : '9', col: 'emerald' },
          { label: 'Expiring Soon', val: gasSafetyDone ? '1' : '2', col: 'amber' },
          { label: 'Action Required', val: gasSafetyDone ? '0' : '1', col: 'red' },
        ].map(s => (
          <div key={s.label} className={`bg-white border rounded-lg p-3.5 text-center ${s.col === 'emerald' ? 'border-emerald-200' : s.col === 'amber' ? 'border-amber-200' : 'border-red-200'}`}>
            <p className={`text-2xl font-bold ${s.col === 'emerald' ? 'text-emerald-600' : s.col === 'amber' ? 'text-amber-600' : 'text-red-600'}`}>{s.val}</p>
            <p className="text-xs text-stone-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2 mb-5">
        {complianceCategories.map(cat => (
          <div key={cat.key} className="bg-white border border-stone-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-stone-50 flex items-center justify-center text-stone-500"><i className={`${cat.icon} text-sm`}></i></div>
              <div>
                <p className="text-sm font-semibold text-stone-900">{cat.label}</p>
                <p className="text-xs text-stone-400">{cat.current} current{cat.expiringSoon > 0 ? ` · ${cat.expiringSoon} expiring` : ''}{cat.actionRequired > 0 ? ` · ${cat.actionRequired} action` : ''}</p>
              </div>
            </div>
            <span className={`text-xs font-medium px-2 py-1 rounded-md ${cat.actionRequired > 0 ? 'bg-red-50 text-red-700' : cat.expiringSoon > 0 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {cat.actionRequired > 0 ? 'Action Required' : cat.expiringSoon > 0 ? 'Expiring Soon' : 'Current'}
            </span>
          </div>
        ))}
      </div>

      {/* Gas Safety expiring card */}
      {!gasSafetyDone && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-sm font-bold text-amber-800">8 Milton Avenue — Gas Safety</p>
              <p className="text-xs text-amber-600">Expires: 22 August · 12 days remaining</p>
            </div>
            <span className="text-xs font-semibold px-2 py-1 bg-amber-200 text-amber-800 rounded-md whitespace-nowrap">Expiring Soon</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setGasRenewalModal(true)} className="px-4 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer whitespace-nowrap hover:opacity-90" style={{ backgroundColor: '#1B2A4A' }}>
              Mark Demo Renewal
            </button>
            <button className="px-3 py-1.5 text-xs font-medium text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap">View Record</button>
            <button className="px-3 py-1.5 text-xs font-medium text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap">Schedule Reminder</button>
          </div>
        </div>
      )}

      {gasRenewalModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={(e) => { if (e.target === e.currentTarget) setGasRenewalModal(false); }}>
          <div className="bg-white rounded-xl max-w-[360px] w-full mx-4 shadow-xl p-5 text-center">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3"><i className="ri-check-line text-emerald-600"></i></div>
            <p className="text-sm font-bold text-stone-900 mb-1">Demo Renewal Recorded</p>
            <p className="text-xs text-stone-500 mb-4">Gas safety certificate renewed until August 2027. Status: Current</p>
            <button onClick={() => { setGasSafetyDone(true); setGasRenewalModal(false); addActivity('Gas safety renewed — 8 Milton Avenue', 'ri-shield-check-line', 'green'); resolveInsight('i2'); }} className="px-6 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer whitespace-nowrap hover:opacity-90" style={{ backgroundColor: '#1B2A4A' }}>
              Done
            </button>
          </div>
        </div>
      )}

      <p className="text-[10px] text-stone-400 mt-5">Demo compliance tracking only. Property obligations depend on property type, location and circumstances. This demonstration is not legal advice.</p>
    </div>
  );
}

function RentSection(props: any) {
  const { rentOutstanding, rentReceived, rentPaid, setRentPaid, activeRentItems, setActiveRentItems, addActivity, resolveInsight, rentModal, setRentModal } = props;
  return (
    <div className="p-5">
      <h2 className="text-lg font-bold text-stone-900 mb-1">Rent Position</h2>
      <p className="text-sm text-stone-500 mb-5">Track rent collection across your portfolio.</p>

      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Expected This Month', val: '£12,700', col: 'stone' },
          { label: 'Received', val: `£${rentReceived.toLocaleString()}`, col: 'emerald' },
          { label: 'Outstanding', val: rentOutstanding === 0 ? '£0' : '£1,250', col: rentOutstanding === 0 ? 'emerald' : 'red' },
          { label: 'On Time', val: `${rentPaid ? 100 : 91}%`, col: 'emerald' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-stone-200 rounded-lg p-3.5">
            <p className={`text-xl font-bold ${s.col === 'emerald' ? 'text-emerald-600' : s.col === 'red' ? 'text-red-600' : 'text-stone-900'}`}>{s.val}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-3 text-[10px] font-semibold text-stone-400 uppercase tracking-wider px-3 mb-1">
          <span>Property</span><span>Amount</span><span>Due</span><span>Status</span>
        </div>
        {activeRentItems.map((item, i) => (
          <div key={i} className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-3 bg-white border border-stone-100 rounded-lg px-3 py-3 items-center text-sm">
            <div>
              <p className="font-medium text-stone-900">{item.property}</p>
              <p className="text-[10px] text-stone-400">{item.tenant}</p>
            </div>
            <span className="text-stone-700">£{item.amount.toLocaleString()}</span>
            <span className="text-stone-500 text-xs">{item.due}</span>
            <span className={`text-xs font-semibold px-2 py-1 rounded-md whitespace-nowrap ${item.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
              {item.status === 'paid' ? 'Paid' : 'Outstanding'}
              {item.status === 'outstanding' && !rentPaid && (
                <button onClick={() => setRentModal(true)} className="ml-2 underline cursor-pointer hover:text-red-800">Action</button>
              )}
            </span>
          </div>
        ))}
      </div>

      {rentModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={(e) => { if (e.target === e.currentTarget) setRentModal(false); }}>
          <div className="bg-white rounded-xl max-w-[360px] w-full mx-4 shadow-xl p-5">
            <h3 className="text-sm font-bold text-stone-900 mb-3">22 Willow Close — Rent</h3>
            <div className="bg-stone-50 border border-stone-200 rounded-lg p-3 mb-3 space-y-1.5">
              <p className="text-xs text-stone-500">Tenant: <span className="text-stone-700">Michael &amp; Sarah Okonkwo</span></p>
              <p className="text-xs text-stone-500">Expected: <span className="text-stone-700">£1,250</span></p>
              <p className="text-xs text-stone-500">Due: <span className="text-stone-700">Yesterday</span></p>
              <p className="text-xs text-stone-500">Status: <span className="text-red-600 font-semibold">Outstanding</span></p>
            </div>
            <p className="text-[10px] text-stone-400 mb-4">Reminder scheduled</p>
            <div className="flex gap-2">
              <button className="flex-1 py-2 text-xs font-medium text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap">Send Demo Reminder</button>
              <button onClick={() => {
                setRentPaid(true); setRentModal(false);
                setActiveRentItems(prev => prev.map(r => r.property === '22 Willow Close' ? { ...r, status: 'paid' as const } : r));
                addActivity('Demo payment recorded — 22 Willow Close', 'ri-bank-card-line', 'green');
                resolveInsight('i3');
              }} className="flex-1 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer whitespace-nowrap hover:opacity-90" style={{ backgroundColor: '#1B2A4A' }}>
                Record Demo Payment
              </button>
            </div>
            <p className="text-[9px] text-stone-400 mt-3 text-center">Demo transaction only — no payment processed.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function DocumentsSection() {
  const docs = [
    { group: 'Tenancy', items: ['Tenancy Agreement — 14 Oakfield Road.pdf', 'Tenancy Agreement — 8 Milton Avenue.pdf', 'Tenancy Agreement — 22 Willow Close.pdf', 'Inventory — 14 Oakfield Road.pdf', 'Inventory — 22 Willow Close.pdf'] },
    { group: 'Compliance', items: ['Gas Safety Certificate — Portfolio 2026.pdf', 'Electrical Report — 14 Oakfield Road.pdf', 'EPC Certificate — 8 Milton Avenue.pdf', 'EPC Certificate — 4 Hawthorn Court.pdf'] },
    { group: 'Finance', items: ['Rent Statement — August 2026.pdf', 'Rent Statement — July 2026.pdf'] },
  ];
  return (
    <div className="p-5">
      <h2 className="text-lg font-bold text-stone-900 mb-5">Property Documents</h2>
      <div className="space-y-4">
        {docs.map(group => (
          <div key={group.group}>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">{group.group}</h3>
            <div className="space-y-1.5">
              {group.items.map(doc => (
                <div key={doc} className="flex items-center justify-between bg-white border border-stone-100 rounded-lg px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-stone-50 flex items-center justify-center text-stone-400"><i className="ri-file-pdf-line"></i></div>
                    <p className="text-sm text-stone-700">{doc}</p>
                  </div>
                  <button className="text-xs text-stone-400 hover:text-stone-600 cursor-pointer whitespace-nowrap px-2 py-1 rounded hover:bg-stone-50">Preview Demo Document</button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessagesSection() {
  const msgs = [
    { from: 'Emma Clarke', property: '14 Oakfield Road', preview: 'Thanks for arranging the engineer so quickly. I will be home for the appointment.', time: '14:21', unread: true },
    { from: 'Daniel Harper', property: '8 Milton Avenue', preview: 'Just confirming the gas safety inspection date — is the 20th still okay?', time: 'Yesterday', unread: false },
    { from: 'Michael Okonkwo', property: '22 Willow Close', preview: 'The damp patch in the bathroom seems to be getting slightly larger.', time: 'Yesterday', unread: true },
  ];
  return (
    <div className="p-5">
      <h2 className="text-lg font-bold text-stone-900 mb-5">Messages</h2>
      <div className="space-y-1">
        {msgs.map((msg, i) => (
          <div key={i} className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer bg-white border transition-colors ${msg.unread ? 'border-stone-300' : 'border-stone-100'}`}>
            <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-stone-500 text-xs font-bold shrink-0">{msg.from.split(' ').map(n => n[0]).join('')}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-0.5">
                <p className={`text-sm ${msg.unread ? 'font-semibold text-stone-900' : 'text-stone-700'}`}>{msg.from}</p>
                <span className="text-[10px] text-stone-400 whitespace-nowrap">{msg.time}</span>
              </div>
              <p className="text-xs text-stone-500 truncate">{msg.preview}</p>
              <p className="text-[10px] text-stone-400 mt-0.5">{msg.property}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-stone-400 mt-4 text-center">Demo messages only — nothing sent externally.</p>
    </div>
  );
}