import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const STEPS = ['Location Details', 'Address & Contact', 'Opening Hours', 'Workshop Capacity', 'VAT & Invoice', 'Services', 'Review'];

export default function NewLocationWizard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', address: '', postcode: '', phone: '',
    bayCount: 4, vatRegistered: false, vatNumber: '',
    services: [] as string[],
  });

  function next() { if (step < STEPS.length - 1) setStep(step + 1); }
  function prev() { if (step > 0) setStep(step - 1); }

  function handleSubmit() {
    // This would create a location in a real flow. For now, go back to locations.
    navigate('/network/locations');
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/network/locations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Locations</Link>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-2">New Location</h1>
      <p className="text-sm text-foreground-500 mb-6">Set up a new garage location for your network.</p>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2 whitespace-nowrap">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i < step ? 'bg-green-100 text-green-700' : i === step ? 'bg-primary-500 text-background-50' : 'bg-background-200 text-foreground-500'}`}>
              {i < step ? <i className="ri-check-line"></i> : i + 1}
            </div>
            <span className={`text-xs ${i === step ? 'text-foreground-900 font-medium' : 'text-foreground-500'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className="w-6 h-px bg-background-300"></div>}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-6">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Location Details</h2>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Location Name</label><input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" placeholder="e.g. City Centre Branch" /></div>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Phone Number</label><input type="text" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" placeholder="020 1234 5678" /></div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Address & Contact</h2>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Address</label><textarea value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" rows={3} placeholder="Street address" /></div>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Postcode</label><input type="text" value={form.postcode} onChange={(e) => setForm({...form, postcode: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" placeholder="SW1A 1AA" /></div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Opening Hours</h2>
            <p className="text-sm text-foreground-500">Configure opening hours in the location settings after creation.</p>
            <div className="bg-background-100 rounded-md p-3 text-sm text-foreground-600">Default: Mon-Fri 08:00-18:00, Sat 08:00-13:00</div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Workshop Capacity</h2>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Number of Bays</label><input type="number" value={form.bayCount} onChange={(e) => setForm({...form, bayCount: Number(e.target.value)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" min={1} max={50} /></div>
            <div className="bg-background-100 rounded-md p-3 text-sm text-foreground-600">Technicians and working hours can be configured after creation.</div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">VAT & Invoice Settings</h2>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={form.vatRegistered} onChange={(e) => setForm({...form, vatRegistered: e.target.checked})} className="w-4 h-4 rounded border-background-300" />
              <span className="text-sm text-foreground-700">VAT Registered</span>
            </label>
            {form.vatRegistered && (
              <div><label className="block text-sm font-medium text-foreground-700 mb-1">VAT Number</label><input type="text" value={form.vatNumber} onChange={(e) => setForm({...form, vatNumber: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" placeholder="GB123456789" /></div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Services</h2>
            <p className="text-sm text-foreground-500">Configure services in location settings after creation.</p>
            <div className="grid grid-cols-2 gap-2">
              {['MOT', 'Interim Service', 'Full Service', 'Major Service', 'Diagnostic', 'Repair', 'Tyres', 'Air Con', 'Electrical'].map((s) => (
                <label key={s} className="flex items-center gap-2 p-2 bg-background-100 rounded-md">
                  <input type="checkbox" checked={form.services.includes(s)} onChange={() => {}} className="w-4 h-4 rounded border-background-300" />
                  <span className="text-sm text-foreground-700">{s}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Review</h2>
            <div className="bg-background-100 rounded-md p-4 space-y-2 text-sm">
              <p><span className="text-foreground-500">Name:</span> <span className="text-foreground-900 font-medium">{form.name || '(not set)'}</span></p>
              <p><span className="text-foreground-500">Address:</span> <span className="text-foreground-900">{form.address || '(not set)'}</span></p>
              <p><span className="text-foreground-500">Phone:</span> <span className="text-foreground-900">{form.phone || '(not set)'}</span></p>
              <p><span className="text-foreground-500">Bays:</span> <span className="text-foreground-900">{form.bayCount}</span></p>
              <p><span className="text-foreground-500">VAT:</span> <span className="text-foreground-900">{form.vatRegistered ? `Registered (${form.vatNumber})` : 'Not registered'}</span></p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button onClick={prev} disabled={step === 0} className="px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-800 disabled:opacity-30 whitespace-nowrap">
          <i className="ri-arrow-left-line mr-1"></i> Previous
        </button>
        {step < STEPS.length - 1 ? (
          <button onClick={next} className="px-5 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">Next</button>
        ) : (
          <button onClick={handleSubmit} className="px-5 py-2 bg-green-600 text-background-50 rounded-md text-sm font-medium hover:bg-green-700 transition-colors whitespace-nowrap">Create Location</button>
        )}
      </div>
    </div>
  );
}