import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import Checkbox from '@/components/base/Checkbox';
import Toggle from '@/components/base/Toggle';
import Modal from '@/components/feature/Modal';
import { supabase } from '@/lib/supabase';
import type {
  OnboardingStepKey,
  OnboardingStepStatus,
  GarageOnboardingData,
  GarageOnboardingStep,
  OnboardingEvent,
  DayHours,
  OpeningHours,
  WorkshopBay,
  ServiceConfig,
  NumberingConfig,
  TaxPaymentConfig,
  CommunicationPref,
  StaffInvite,
  IntegrationCard,
  ExistingDataChoice,
} from '@/types/onboarding';
import {
  ONBOARDING_STEPS,
  STEP_LABELS,
  DEFAULT_SERVICES,
  DEFAULT_COMMUNICATION_PREFS,
  DEFAULT_INTEGRATIONS,
  STEP_STATUS_COLORS,
  REQUIRED_STEPS as REQUIRED_STEP_KEYS,
} from '@/types/onboarding';

const SUPABASE_FN = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-onboarding`;

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

// ============================================================
// STEP COMPONENTS
// ============================================================

// STEP 1 — WELCOME
function WelcomeStep({ garageName, isFounding, onConfirm }: { garageName: string; isFounding: boolean; onConfirm: () => void }) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-accent-100 mb-4">
          <i className="ri-rocket-2-line text-accent-600 text-3xl" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-foreground-950">Welcome to GarageFlow, {garageName}</h2>
        {isFounding && (
          <div className="mt-3 inline-flex items-center gap-1.5 bg-accent-100 text-accent-800 text-sm font-medium px-3 py-1 rounded-full">
            <i className="ri-vip-crown-line" /> Founding Garage
          </div>
        )}
      </div>

      <p className="text-foreground-600 text-center max-w-lg mx-auto leading-relaxed">
        Let&apos;s get your workshop set up. We&apos;ll guide you through configuring your garage details, services,
        opening hours, and everything you need to start using GarageFlow.
      </p>

      <div className="bg-background-50 rounded-xl border border-background-200 p-5 space-y-3 max-w-lg mx-auto">
        <h3 className="font-heading text-sm font-semibold text-foreground-900">What we&apos;ll configure:</h3>
        <div className="space-y-2">
          {ONBOARDING_STEPS.filter(s => s.key !== 'welcome').map(step => (
            <div key={step.key} className="flex items-center gap-3 text-sm">
              <span className="text-foreground-400">{step.required ? <i className="ri-checkbox-circle-fill text-accent-500" /> : <i className="ri-checkbox-blank-circle-line" />}</span>
              <span className="text-foreground-700">{step.label}</span>
              <span className="text-foreground-400 ml-auto text-xs">{step.required ? 'Required' : 'Optional'}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-background-50 rounded-xl border border-background-200 p-4 max-w-lg mx-auto space-y-2 text-sm text-foreground-600">
        <p><strong className="text-foreground-800">Estimated time:</strong> About 25–30 minutes</p>
        <p><strong className="text-foreground-800">Save & return:</strong> Your progress is automatically saved. You can leave and come back anytime.</p>
        <p><strong className="text-foreground-800">Need help?</strong> Contact <a href="/support" className="text-accent-600 underline">founding-garage support</a>.</p>
      </div>

      <div className="text-center">
        <label className="flex items-center justify-center gap-2 text-sm text-foreground-600 cursor-pointer">
          <input type="checkbox" className="rounded border-background-300" onChange={(e) => { if (e.target.checked) onConfirm(); }} />
          I am authorised to configure this garage account
        </label>
      </div>
    </div>
  );
}

// STEP 2 — GARAGE DETAILS
function GarageDetailsStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const set = (k: string, v: any) => onChange({ ...data, [k]: v });

  return (
    <div className="space-y-5 max-w-xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Garage Details</h2>
      <p className="text-sm text-foreground-600">Tell us about your business. Fields marked <span className="text-red-500">*</span> are required.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Legal/Business Name *" value={data.legalName || ''} onChange={e => set('legalName', e.target.value)} placeholder="e.g. ABC Motors Ltd" />
        <Input label="Trading Name" value={data.tradingName || ''} onChange={e => set('tradingName', e.target.value)} placeholder="e.g. ABC Garage" />
        <Input label="Contact First Name *" value={data.contactFirstName || ''} onChange={e => set('contactFirstName', e.target.value)} placeholder="e.g. John" />
        <Input label="Contact Last Name *" value={data.contactLastName || ''} onChange={e => set('contactLastName', e.target.value)} placeholder="e.g. Smith" />
        <Input label="Work Email *" type="email" value={data.workEmail || ''} onChange={e => set('workEmail', e.target.value)} placeholder="john@abcgarage.co.uk" />
        <Input label="Telephone *" type="tel" value={data.telephone || ''} onChange={e => set('telephone', e.target.value)} placeholder="e.g. 020 7946 0000" />
        <Input label="Website" value={data.website || ''} onChange={e => set('website', e.target.value)} placeholder="www.abcgarage.co.uk" />
        <Input label="Company Number" value={data.companyNumber || ''} onChange={e => set('companyNumber', e.target.value)} placeholder="e.g. 12345678" />
      </div>

      <div className="border-t border-background-200 pt-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-3">Business Address</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Address Line 1 *" value={data.addressLine1 || ''} onChange={e => set('addressLine1', e.target.value)} placeholder="Street address" />
          <Input label="Address Line 2" value={data.addressLine2 || ''} onChange={e => set('addressLine2', e.target.value)} placeholder="(optional)" />
          <Input label="Town/City *" value={data.townCity || ''} onChange={e => set('townCity', e.target.value)} placeholder="e.g. London" />
          <Input label="County" value={data.county || ''} onChange={e => set('county', e.target.value)} placeholder="e.g. Greater London" />
          <Input label="Postcode *" value={data.postcode || ''} onChange={e => set('postcode', e.target.value)} placeholder="e.g. SW1A 1AA" />
        </div>
      </div>

      <div className="border-t border-background-200 pt-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-3">Settings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">VAT Registered</label>
            <div className="flex items-center gap-3">
              <Toggle checked={data.vatRegistered || false} onChange={v => set('vatRegistered', v)} />
              <span className="text-sm text-foreground-500">{data.vatRegistered ? 'Yes' : 'No'}</span>
            </div>
          </div>
          {data.vatRegistered && (
            <Input label="VAT Number" value={data.vatNumber || ''} onChange={e => set('vatNumber', e.target.value)} placeholder="e.g. GB123456789" />
          )}
          <Input label="Timezone" value={data.timezone || 'Europe/London'} onChange={e => set('timezone', e.target.value)} disabled />
          <Input label="Currency" value={data.currency || 'GBP'} onChange={e => set('currency', e.target.value)} disabled />
        </div>
      </div>

      <div className="border-t border-background-200 pt-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-3">Garage Logo <span className="text-foreground-400 font-normal">(optional)</span></h3>
        <p className="text-xs text-foreground-500 mb-2">Upload your garage logo. Max 2MB, PNG or JPEG.</p>
        <div className="border-2 border-dashed border-background-300 rounded-lg p-8 text-center text-sm text-foreground-400">
          <i className="ri-image-add-line text-2xl block mb-2" />
          Logo upload will be available after setup
        </div>
      </div>
    </div>
  );
}

// STEP 3 — OPENING HOURS
const DAY_NAMES: (keyof OpeningHours)[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS: Record<string, string> = { monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday' };

function OpeningHoursStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const hours = (data as any) || {};
  const setDay = (day: string, updates: Partial<DayHours>) => {
    onChange({ ...hours, [day]: { ...(hours[day] || {}), ...updates } });
  };

  return (
    <div className="space-y-5 max-w-xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Opening Hours</h2>
      <p className="text-sm text-foreground-600">Set your workshop opening hours for each day.</p>

      <div className="space-y-3">
        {DAY_NAMES.map(day => {
          const d = hours[day] || { open: day !== 'sunday', openTime: '08:00', closeTime: '17:30' };
          return (
            <div key={day} className={`rounded-lg border p-4 ${d.open ? 'border-background-200 bg-background-50' : 'border-background-200 bg-background-100/50'}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-foreground-800 text-sm">{DAY_LABELS[day]}</span>
                <Toggle checked={d.open} onChange={v => setDay(day, { open: v })} />
              </div>
              {d.open && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-foreground-500 mb-1">Opens</label>
                    <input type="time" className="w-full px-2 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={d.openTime || '08:00'} onChange={e => setDay(day, { openTime: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs text-foreground-500 mb-1">Closes</label>
                    <input type="time" className="w-full px-2 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={d.closeTime || '17:30'} onChange={e => setDay(day, { closeTime: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs text-foreground-500 mb-1">Lunch From</label>
                    <input type="time" className="w-full px-2 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={d.lunchStart || ''} onChange={e => setDay(day, { lunchStart: e.target.value || undefined })} placeholder="—" />
                  </div>
                  <div>
                    <label className="block text-xs text-foreground-500 mb-1">Lunch To</label>
                    <input type="time" className="w-full px-2 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={d.lunchEnd || ''} onChange={e => setDay(day, { lunchEnd: e.target.value || undefined })} placeholder="—" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-background-200 pt-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-2">Bank Holiday Handling</h3>
        <div className="flex items-center gap-2">
          {['closed', 'by_appointment', 'normal'].map(opt => (
            <button
              key={opt}
              type="button"
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                (hours.bankHolidayHandling || 'closed') === opt
                  ? 'bg-accent-500 text-background-50'
                  : 'bg-background-100 text-foreground-600 hover:bg-background-200'
              }`}
              onClick={() => onChange({ ...hours, bankHolidayHandling: opt })}
            >
              {opt === 'closed' ? 'Closed' : opt === 'by_appointment' ? 'By Appointment' : 'Normal Hours'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// STEP 4 — WORKSHOP SETUP
function WorkshopSetupStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const bays: WorkshopBay[] = data.bays || [{ id: 'bay-1', name: 'Bay 1', isMotBay: false }];
  const set = (k: string, v: any) => onChange({ ...data, [k]: v });

  const addBay = () => {
    const idx = bays.length + 1;
    set('bays', [...bays, { id: `bay-${idx}-${Date.now()}`, name: `Bay ${idx}`, isMotBay: false }]);
  };
  const removeBay = (id: string) => set('bays', bays.filter((b: WorkshopBay) => b.id !== id));
  const updateBay = (id: string, updates: Partial<WorkshopBay>) => {
    set('bays', bays.map((b: WorkshopBay) => b.id === id ? { ...b, ...updates } : b));
  };

  return (
    <div className="space-y-5 max-w-xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Workshop Setup</h2>
      <p className="text-sm text-foreground-600">Configure your workshop bays and capacity.</p>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-heading text-sm font-semibold text-foreground-900">Workshop Bays <span className="text-red-500">*</span></h3>
          <button type="button" onClick={addBay} className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap">
            <i className="ri-add-line mr-1" /> Add Bay
          </button>
        </div>
        <div className="space-y-2">
          {bays.map((bay: WorkshopBay, i: number) => (
            <div key={bay.id} className="flex items-center gap-3 bg-background-50 border border-background-200 rounded-lg p-3">
              <span className="text-xs font-medium text-foreground-400 w-6">{i + 1}.</span>
              <input
                className="flex-1 px-3 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
                value={bay.name}
                onChange={e => updateBay(bay.id, { name: e.target.value })}
                placeholder="Bay name"
              />
              <label className="flex items-center gap-1.5 text-xs text-foreground-600 cursor-pointer whitespace-nowrap">
                <input type="checkbox" checked={bay.isMotBay} onChange={e => updateBay(bay.id, { isMotBay: e.target.checked })} className="rounded border-background-300" />
                MOT Bay
              </label>
              {bays.length > 1 && (
                <button type="button" onClick={() => removeBay(bay.id)} className="w-6 h-6 flex items-center justify-center text-foreground-400 hover:text-red-500 cursor-pointer">
                  <i className="ri-close-line" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-background-200 pt-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-3">Capacity & Planning</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Number of Technicians" type="number" value={String(data.numberOfTechnicians || 1)} onChange={e => set('numberOfTechnicians', parseInt(e.target.value) || 1)} />
          <Input label="Number of Service Advisers" type="number" value={String(data.numberOfServiceAdvisers || 1)} onChange={e => set('numberOfServiceAdvisers', parseInt(e.target.value) || 1)} />
          <Input label="Default Appointment Duration (min)" type="number" value={String(data.defaultAppointmentDuration || 60)} onChange={e => set('defaultAppointmentDuration', parseInt(e.target.value) || 60)} />
          <Input label="Planning Interval (min)" type="number" value={String(data.planningInterval || 30)} onChange={e => set('planningInterval', parseInt(e.target.value) || 30)} />
          <Input label="Max Concurrent Bookings" type="number" value={String(data.maxConcurrentBookings || bays.length)} onChange={e => set('maxConcurrentBookings', parseInt(e.target.value) || bays.length)} />
        </div>
      </div>
    </div>
  );
}

// STEP 5 — SERVICES & LABOUR
function ServicesLabourStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const services: ServiceConfig[] = data.services || DEFAULT_SERVICES;
  const set = (k: string, v: any) => onChange({ ...data, [k]: v });

  const updateService = (id: string, updates: Partial<ServiceConfig>) => {
    set('services', services.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Services & Labour</h2>
      <p className="text-sm text-foreground-600">Configure the services you offer and your labour rates.</p>

      <div>
        <label className="block text-sm font-medium text-foreground-700 mb-1">Default Hourly Labour Rate (£) <span className="text-red-500">*</span></label>
        <input type="number" className="w-40 px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={data.hourlyLabourRate || 60} onChange={e => set('hourlyLabourRate', parseFloat(e.target.value) || 0)} min={0} step={1} />
      </div>

      <div className="border-t border-background-200 pt-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-3">Services <span className="text-red-500">*</span></h3>
        <p className="text-xs text-foreground-500 mb-3">Edit services or toggle them off if you don&apos;t offer them. At least one must be active.</p>

        <div className="space-y-2">
          {services.map((s: ServiceConfig) => (
            <div key={s.id} className={`rounded-lg border p-4 ${s.active ? 'border-background-200 bg-background-50' : 'border-background-200 bg-background-100/50'}`}>
              <div className="flex items-center gap-3">
                <Toggle checked={s.active} onChange={v => updateService(s.id, { active: v })} />
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    className="px-2 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
                    value={s.name}
                    onChange={e => updateService(s.id, { name: e.target.value })}
                    disabled={!s.active}
                  />
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-foreground-500">£</span>
                    <input
                      className="w-full px-2 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
                      type="number"
                      value={s.defaultLabourPrice}
                      onChange={e => updateService(s.id, { defaultLabourPrice: parseFloat(e.target.value) || 0 })}
                      disabled={!s.active}
                      min={0}
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <input
                      className="w-full px-2 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
                      type="number"
                      value={s.defaultDuration}
                      onChange={e => updateService(s.id, { defaultDuration: parseInt(e.target.value) || 0 })}
                      disabled={!s.active}
                      min={0}
                    />
                    <span className="text-xs text-foreground-500 whitespace-nowrap">min</span>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs text-foreground-600 cursor-pointer whitespace-nowrap">
                    <input type="checkbox" checked={s.customerBookable} onChange={e => updateService(s.id, { customerBookable: e.target.checked })} disabled={!s.active} className="rounded border-background-300" />
                    Bookable
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// STEP 6 — JOB & INVOICE NUMBERING
function NumberingStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const set = (k: string, v: any) => onChange({ ...data, [k]: v });

  return (
    <div className="space-y-5 max-w-xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Job & Invoice Numbering</h2>
      <p className="text-sm text-foreground-600">Configure how your jobs and invoices are numbered.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Job Number Prefix" value={data.jobNumberPrefix || ''} onChange={e => set('jobNumberPrefix', e.target.value)} placeholder="e.g. JOB-" />
        <Input label="Starting Job Number *" type="number" value={String(data.jobStartingNumber || 1000)} onChange={e => set('jobStartingNumber', parseInt(e.target.value) || 1000)} />
        <Input label="Invoice Number Prefix" value={data.invoiceNumberPrefix || ''} onChange={e => set('invoiceNumberPrefix', e.target.value)} placeholder="e.g. INV-" />
        <Input label="Starting Invoice Number *" type="number" value={String(data.invoiceStartingNumber || 1000)} onChange={e => set('invoiceStartingNumber', parseInt(e.target.value) || 1000)} />
        <Input label="Quote Number Prefix" value={data.quoteNumberPrefix || ''} onChange={e => set('quoteNumberPrefix', e.target.value)} placeholder="e.g. QTE-" />
        <Input label="Credit Note Prefix" value={data.creditNotePrefix || ''} onChange={e => set('creditNotePrefix', e.target.value)} placeholder="e.g. CRN-" />
        <Input label="Number Padding" type="number" value={String(data.numberPadding || 4)} onChange={e => set('numberPadding', parseInt(e.target.value) || 4)} />
      </div>

      <div className="flex items-center gap-3">
        <Toggle checked={data.resetAnnually || false} onChange={v => set('resetAnnually', v)} />
        <span className="text-sm text-foreground-600">Reset numbering annually</span>
      </div>

      <div className="bg-background-50 rounded-xl border border-background-200 p-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-2">Preview</h3>
        <div className="space-y-1 text-sm">
          <p className="text-foreground-700">Job: <strong className="text-foreground-950">{(data.jobNumberPrefix || 'JOB-')}{String(data.jobStartingNumber || 1000).padStart(data.numberPadding || 4, '0')}</strong></p>
          <p className="text-foreground-700">Invoice: <strong className="text-foreground-950">{(data.invoiceNumberPrefix || 'INV-')}{String(data.invoiceStartingNumber || 1000).padStart(data.numberPadding || 4, '0')}</strong></p>
          {data.quoteNumberPrefix && <p className="text-foreground-700">Quote: <strong className="text-foreground-950">{data.quoteNumberPrefix}{String(data.jobStartingNumber || 1000).padStart(data.numberPadding || 4, '0')}</strong></p>}
        </div>
      </div>
    </div>
  );
}

// STEP 7 — TAX & PAYMENTS
function TaxPaymentStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const set = (k: string, v: any) => onChange({ ...data, [k]: v });
  const methods = data.acceptedPaymentMethods || ['card', 'cash', 'bank_transfer'];

  const togglePaymentMethod = (method: string) => {
    const current = methods as string[];
    const next = current.includes(method) ? current.filter(m => m !== method) : [...current, method];
    set('acceptedPaymentMethods', next);
  };

  return (
    <div className="space-y-5 max-w-xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Tax & Payments</h2>
      <p className="text-sm text-foreground-600">Configure VAT, payment methods, and terms.</p>

      <div className="border border-background-200 rounded-xl p-4 space-y-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900">VAT Settings</h3>
        <div className="flex items-center gap-3">
          <Toggle checked={data.vatRegistered || false} onChange={v => set('vatRegistered', v)} />
          <span className="text-sm text-foreground-600">VAT Registered</span>
        </div>
        {data.vatRegistered && (
          <Input label="VAT Number" value={data.vatNumber || ''} onChange={e => set('vatNumber', e.target.value)} placeholder="e.g. GB123456789" />
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input label="Default VAT Rate (%) *" type="number" value={String(data.defaultVatRate ?? 20)} onChange={e => set('defaultVatRate', parseFloat(e.target.value) || 20)} />
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Labour VAT</label>
            <select className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={data.labourVatTreatment || 'standard'} onChange={e => set('labourVatTreatment', e.target.value)}>
              <option value="standard">Standard Rate</option>
              <option value="exempt">Exempt</option>
              <option value="zero_rated">Zero Rated</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Parts VAT</label>
            <select className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={data.partsVatTreatment || 'standard'} onChange={e => set('partsVatTreatment', e.target.value)}>
              <option value="standard">Standard Rate</option>
              <option value="exempt">Exempt</option>
              <option value="zero_rated">Zero Rated</option>
            </select>
          </div>
        </div>
      </div>

      <div className="border border-background-200 rounded-xl p-4 space-y-4">
        <h3 className="font-heading text-sm font-semibold text-foreground-900">Payment Settings</h3>
        <div>
          <label className="block text-sm font-medium text-foreground-700 mb-2">Accepted Payment Methods</label>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'card', label: 'Card' },
              { key: 'cash', label: 'Cash' },
              { key: 'bank_transfer', label: 'Bank Transfer' },
              { key: 'cheque', label: 'Cheque' },
            ].map(m => (
              <button
                key={m.key}
                type="button"
                className={`px-3 py-1.5 rounded-md text-sm font-medium cursor-pointer whitespace-nowrap transition-colors ${
                  methods.includes(m.key) ? 'bg-accent-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
                }`}
                onClick={() => togglePaymentMethod(m.key)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Payment Terms" value={data.paymentTerms || 'Payment due upon completion'} onChange={e => set('paymentTerms', e.target.value)} placeholder="e.g. Payment due upon completion" />
          <Input label="Invoice Due (days)" type="number" value={String(data.invoiceDueDays || 30)} onChange={e => set('invoiceDueDays', parseInt(e.target.value) || 30)} />
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Deposit Preference</label>
            <select className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={data.depositPreference || 'none'} onChange={e => set('depositPreference', e.target.value)}>
              <option value="none">No deposit</option>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed amount (£)</option>
            </select>
          </div>
          {data.depositPreference && data.depositPreference !== 'none' && (
            <Input label={data.depositPreference === 'percentage' ? 'Deposit %' : 'Deposit £'} type="number" value={String(data.depositValue || 0)} onChange={e => set('depositValue', parseFloat(e.target.value) || 0)} />
          )}
        </div>
        <Textarea label="Bank Transfer Instructions" value={data.bankTransferInstructions || ''} onChange={e => set('bankTransferInstructions', e.target.value)} placeholder="Sort code, account number, reference details..." rows={3} />
        <div className="flex items-center gap-3 pt-2">
          <Toggle checked={data.onlinePaymentsEnabled || false} onChange={v => set('onlinePaymentsEnabled', v)} />
          <span className="text-sm text-foreground-600">Enable online payments</span>
          <span className="text-xs text-foreground-400">(Requires payment provider setup)</span>
        </div>
      </div>
    </div>
  );
}

// STEP 8 — CUSTOMER COMMUNICATIONS
function CustomerCommsStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const prefs: CommunicationPref[] = data.communicationPrefs || DEFAULT_COMMUNICATION_PREFS;
  const set = (k: string, v: any) => onChange({ ...data, [k]: v });

  const updatePref = (type: string, updates: Partial<CommunicationPref>) => {
    set('communicationPrefs', prefs.map(p => p.type === type ? { ...p, ...updates } : p));
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Customer Communications</h2>
      <p className="text-sm text-foreground-600">Choose how you want to communicate with your customers.</p>

      <div className="space-y-2">
        {prefs.map(p => (
          <div key={p.type} className="border border-background-200 rounded-lg p-4 bg-background-50">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-sm text-foreground-900">{p.label}</h4>
                <p className="text-xs text-foreground-500 mt-0.5">Timing: {p.defaultTiming}</p>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1.5 text-xs text-foreground-600 cursor-pointer whitespace-nowrap">
                  <input type="checkbox" checked={p.emailEnabled} onChange={e => updatePref(p.type, { emailEnabled: e.target.checked })} className="rounded border-background-300" />
                  Email
                </label>
                <label className={`flex items-center gap-1.5 text-xs cursor-pointer whitespace-nowrap ${!p.smsEnabled ? 'text-foreground-400' : 'text-foreground-600'}`}>
                  <input type="checkbox" checked={p.smsEnabled} onChange={e => updatePref(p.type, { smsEnabled: e.target.checked })} className="rounded border-background-300" />
                  SMS
                </label>
              </div>
            </div>
            <p className="text-xs text-foreground-400 mt-2 italic border-t border-background-200 pt-2">{p.previewText}</p>
          </div>
        ))}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
        <i className="ri-information-line mr-1" /> SMS messages require a configured SMS provider. If not connected, SMS options are shown but will not be sent until configured.
      </div>
    </div>
  );
}

// STEP 9 — STAFF SETUP
function StaffSetupStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const invites: StaffInvite[] = data.invites || [];
  const set = (k: string, v: any) => onChange({ ...data, [k]: v });
  const ROLES = ['Garage Owner', 'Garage Manager', 'Service Adviser', 'Technician', 'Accounts', 'Read-only'];

  const addInvite = () => {
    set('invites', [...invites, { id: `inv-${Date.now()}`, name: '', email: '', role: 'Technician' }]);
  };
  const removeInvite = (id: string) => set('invites', invites.filter((i: StaffInvite) => i.id !== id));
  const updateInvite = (id: string, updates: Partial<StaffInvite>) => {
    set('invites', invites.map((i: StaffInvite) => i.id === id ? { ...i, ...updates } : i));
  };

  return (
    <div className="space-y-5 max-w-xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Staff Setup</h2>
      <p className="text-sm text-foreground-600">
        You are already set up as the garage owner. Invite additional staff members below, or skip this step and do it later.
      </p>

      <div className="bg-accent-50 border border-accent-200 rounded-lg p-3 text-sm text-accent-800">
        <i className="ri-user-star-line mr-1" /> <strong>You</strong> are the founding garage owner. Additional staff invitations below.
      </div>

      {invites.length === 0 ? (
        <div className="text-center py-8 bg-background-50 rounded-xl border border-dashed border-background-300">
          <i className="ri-user-add-line text-3xl text-foreground-300 mb-2 block" />
          <p className="text-sm text-foreground-500 mb-3">No staff invited yet</p>
          <button type="button" onClick={addInvite} className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap">
            <i className="ri-add-line mr-1" /> Invite Staff Member
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {invites.map((inv: StaffInvite) => (
            <div key={inv.id} className="border border-background-200 rounded-lg p-4 bg-background-50">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label="Name" value={inv.name} onChange={e => updateInvite(inv.id, { name: e.target.value })} placeholder="Full name" />
                <Input label="Work Email" type="email" value={inv.email} onChange={e => updateInvite(inv.id, { email: e.target.value })} placeholder="colleague@garage.co.uk" />
                <div>
                  <label className="block text-sm font-medium text-foreground-700 mb-1">Role</label>
                  <select className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" value={inv.role} onChange={e => updateInvite(inv.id, { role: e.target.value })}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <button type="button" onClick={() => removeInvite(inv.id)} className="text-sm text-red-500 hover:text-red-600 cursor-pointer whitespace-nowrap">
                    <i className="ri-delete-bin-line mr-1" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
          <button type="button" onClick={addInvite} className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap">
            <i className="ri-add-line mr-1" /> Add Another
          </button>
        </div>
      )}
    </div>
  );
}

// STEP 10 — EXISTING DATA
function ExistingDataStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const choice = (data.choice || 'empty') as string;
  const CHOICES = [
    { key: 'empty', label: 'Start with an empty workspace', desc: 'Begin with a clean GarageFlow workspace — no data imported.', icon: 'ri-file-add-line' },
    { key: 'import_later', label: 'Import data later', desc: 'Start empty now and import your existing data when ready.', icon: 'ri-upload-cloud-2-line', link: '/dashboard/settings/data-import' },
    { key: 'assisted_migration', label: 'Request assisted migration', desc: 'Let our team help you migrate data from your current system.', icon: 'ri-team-line' },
    { key: 'sample_data', label: 'Use onboarding sample data', desc: 'Explore GarageFlow with safe, labelled sample data. Remove it anytime.', icon: 'ri-flask-line' },
  ];

  return (
    <div className="space-y-5 max-w-xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Existing Data</h2>
      <p className="text-sm text-foreground-600">How would you like to start with GarageFlow?</p>

      <div className="space-y-3">
        {CHOICES.map(c => (
          <button
            key={c.key}
            type="button"
            className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
              choice === c.key ? 'border-accent-500 bg-accent-50' : 'border-background-200 bg-background-50 hover:border-background-300'
            }`}
            onClick={() => onChange({ ...data, choice: c.key, hasSampleData: c.key === 'sample_data' })}
          >
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${choice === c.key ? 'bg-accent-100 text-accent-600' : 'bg-background-100 text-foreground-400'}`}>
                <i className={`${c.icon} text-lg`} />
              </div>
              <div>
                <p className="font-medium text-sm text-foreground-900">{c.label}</p>
                <p className="text-xs text-foreground-500 mt-0.5">{c.desc}</p>
              </div>
              {choice === c.key && (
                <div className="ml-auto w-6 h-6 rounded-full bg-accent-500 flex items-center justify-center">
                  <i className="ri-check-line text-white text-xs" />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {choice === 'sample_data' && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
          <i className="ri-information-line mr-1" /> Sample data will be clearly labelled and kept separate from your real data. You can remove it at any time from Settings.
        </div>
      )}
    </div>
  );
}

// STEP 11 — INTEGRATIONS
function IntegrationsStep({ data, onChange }: { data: Record<string, any>; onChange: (d: Record<string, any>) => void }) {
  const integrations: IntegrationCard[] = data.integrations || DEFAULT_INTEGRATIONS;

  return (
    <div className="space-y-5 max-w-2xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Integrations</h2>
      <p className="text-sm text-foreground-600">Connect GarageFlow to the services you use. All integrations can be set up later.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {integrations.map((int: IntegrationCard) => (
          <div key={int.key} className="border border-background-200 rounded-xl p-4 bg-background-50">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-background-100 flex items-center justify-center">
                <i className={`${int.iconName} text-lg text-foreground-500`} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm text-foreground-900">{int.name}</h4>
                <p className="text-xs text-foreground-500 mt-0.5">{int.description}</p>
              </div>
            </div>
            <div className="mt-3">
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                int.status === 'connected' ? 'bg-emerald-100 text-emerald-700' :
                int.status === 'not_connected' ? 'bg-gray-100 text-gray-600' :
                int.status === 'requires_setup' ? 'bg-amber-100 text-amber-700' :
                int.status === 'coming_later' ? 'bg-background-100 text-foreground-400' :
                'bg-gray-100 text-gray-600'
              }`}>
                {int.status === 'connected' && <i className="ri-checkbox-circle-fill text-xs" />}
                {int.status === 'not_connected' && <i className="ri-plug-line text-xs" />}
                {int.status === 'requires_setup' && <i className="ri-settings-3-line text-xs" />}
                {int.status === 'coming_later' && <i className="ri-time-line text-xs" />}
                {int.status === 'connected' ? 'Connected' :
                 int.status === 'not_connected' ? 'Not Connected' :
                 int.status === 'requires_setup' ? 'Requires Setup' :
                 int.status === 'coming_later' ? 'Coming Later' :
                 'Available'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// STEP 12 — REVIEW & ACTIVATE
function ReviewActivateStep({ steps, stepData }: { steps: GarageOnboardingStep[]; stepData: Record<string, any> }) {
  const reviewItems = ONBOARDING_STEPS.filter(s => s.key !== 'welcome' && s.key !== 'review_activate');
  const stepMap = new Map(steps.map(s => [s.step_key, s.status]));

  return (
    <div className="space-y-5 max-w-xl">
      <h2 className="font-heading text-xl font-bold text-foreground-950">Review & Activate</h2>
      <p className="text-sm text-foreground-600">Review your setup before completing onboarding. You can go back and change anything.</p>

      <div className="space-y-2">
        {reviewItems.map(item => {
          const status = stepMap.get(item.key) || 'not_started';
          const isComplete = status === 'completed';
          const isSkipped = status === 'skipped';

          return (
            <div key={item.key} className={`flex items-center justify-between p-3 rounded-lg border ${
              isComplete ? 'border-emerald-200 bg-emerald-50' :
              isSkipped ? 'border-background-200 bg-background-50' :
              'border-amber-200 bg-amber-50'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isComplete ? 'bg-emerald-100 text-emerald-600' :
                  isSkipped ? 'bg-background-100 text-foreground-400' :
                  'bg-amber-100 text-amber-600'
                }`}>
                  <i className={`${isComplete ? 'ri-check-line' : isSkipped ? 'ri-skip-forward-line' : 'ri-error-warning-line'} text-sm`} />
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground-900">{item.label}</p>
                  <p className="text-xs text-foreground-500">{item.description}</p>
                </div>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                isComplete ? 'bg-emerald-100 text-emerald-700' :
                isSkipped ? 'bg-background-100 text-foreground-500' :
                item.required ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
              }`}>
                {isComplete ? 'Complete' : isSkipped ? 'Skipped' : item.required ? 'Required' : 'Optional'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// MAIN ONBOARDING WIZARD
// ============================================================

export default function OnboardingWizard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [onboarding, setOnboarding] = useState<GarageOnboardingData | null>(null);
  const [steps, setSteps] = useState<GarageOnboardingStep[]>([]);
  const [events, setEvents] = useState<OnboardingEvent[]>([]);
  const [garageName, setGarageName] = useState('');
  const [isFounding, setIsFounding] = useState(false);
  const [currentStepKey, setCurrentStepKey] = useState<OnboardingStepKey>('welcome');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [stepData, setStepData] = useState<Record<string, any>>({});
  const [showExitModal, setShowExitModal] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState('');
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load onboarding state
  const loadState = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'get_onboarding_state' }),
      });
      const json = await res.json();

      if (json.code !== 'OK') throw new Error(json.message || 'Failed to load');

      const data = json.data;
      setOnboarding(data.onboarding);
      setSteps(data.steps || []);
      setEvents(data.events || []);
      setGarageName(data.garageName);
      setIsFounding(data.isFoundingGarage);

      // Load saved step data from metadata
      const dataMap: Record<string, any> = {};
      for (const step of (data.steps || [])) {
        if (step.metadata && Object.keys(step.metadata).length > 0) {
          dataMap[step.step_key] = step.metadata;
        }
      }
      setStepData(dataMap);

      // Determine current step
      if (data.onboarding && data.onboarding.current_step) {
        setCurrentStepKey(data.onboarding.current_step as OnboardingStepKey);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load onboarding');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadState(); }, [loadState]);

  // Start onboarding if not started
  useEffect(() => {
    if (!loading && !error && !onboarding) {
      const startOnboarding = async () => {
        try {
          const token = (await supabase.auth.getSession()).data.session?.access_token;
          if (!token) return;
          await fetch(SUPABASE_FN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ action: 'start_onboarding' }),
          });
          await loadState();
        } catch { /* ignore */ }
      };
      startOnboarding();
    }
  }, [loading, error, onboarding, loadState]);

  // Autosave
  const saveStep = useCallback(async (stepKey: OnboardingStepKey, data: Record<string, any>) => {
    setSaveStatus('saving');
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) return;

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'save_step_data', stepKey, stepData: data }),
      });

      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);

      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);

      // Update local steps state
      setSteps(prev => prev.map(s => s.step_key === stepKey ? { ...s, status: 'completed' as OnboardingStepStatus, completed_at: new Date().toISOString() } : s));
    } catch {
      setSaveStatus('error');
    }
  }, []);

  const debouncedAutoSave = useCallback((stepKey: OnboardingStepKey, data: Record<string, any>) => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => saveStep(stepKey, data), 1500);
  }, [saveStep]);

  // Navigation
  const currentStepIndex = ONBOARDING_STEPS.findIndex(s => s.key === currentStepKey);
  const currentStepConfig = ONBOARDING_STEPS[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === ONBOARDING_STEPS.length - 1;

  const goToStep = async (stepKey: OnboardingStepKey) => {
    // Save current step data first
    const currentData = stepData[currentStepKey];
    if (currentData && currentStepKey !== 'welcome' && currentStepKey !== 'review_activate') {
      await saveStep(currentStepKey, currentData);
    }

    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) return;
      await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'go_to_step', stepKey }),
      });
    } catch { /* quiet */ }

    setCurrentStepKey(stepKey);
  };

  const handleNext = async () => {
    if (isLastStep) return;

    // Save current step data
    const currentData = stepData[currentStepKey];
    if (currentData && currentStepKey !== 'welcome' && currentStepKey !== 'review_activate') {
      await saveStep(currentStepKey, currentData);
    }

    const nextIndex = currentStepIndex + 1;
    const nextKey = ONBOARDING_STEPS[nextIndex].key;
    await goToStep(nextKey);
  };

  const handleBack = async () => {
    if (isFirstStep) return;
    const prevIndex = currentStepIndex - 1;
    const prevKey = ONBOARDING_STEPS[prevIndex].key;

    // Save current step data before going back
    const currentData = stepData[currentStepKey];
    if (currentData && currentStepKey !== 'welcome' && currentStepKey !== 'review_activate') {
      await saveStep(currentStepKey, currentData);
    }

    await goToStep(prevKey);
  };

  const handleSkip = async () => {
    if (!currentStepConfig || currentStepConfig.required) return;

    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) return;
      await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'skip_step', stepKey: currentStepKey }),
      });
    } catch { /* quiet */ }

    setSteps(prev => prev.map(s => s.step_key === currentStepKey ? { ...s, status: 'skipped' as OnboardingStepStatus } : s));
    await handleNext();
  };

  const handleComplete = async () => {
    setCompleting(true);
    setCompleteError('');

    // First save any changes to review step
    const currentData = stepData[currentStepKey];
    if (currentData && currentStepKey === 'review_activate') {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        if (token) {
          await fetch(SUPABASE_FN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ action: 'save_step_data', stepKey: currentStepKey, stepData: currentData }),
          });
        }
      } catch { /* ok */ }
    }

    // Also handle staff invites if present
    const staffData = stepData['staff_setup'];
    if (staffData?.invites && staffData.invites.length > 0) {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        if (token) {
          await fetch(SUPABASE_FN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ action: 'save_staff_invites', stepKey: 'staff_setup', invites: staffData.invites }),
          });
        }
      } catch { /* ok */ }
    }

    // Handle sample data choice
    const dataChoice = stepData['existing_data'];
    if (dataChoice?.choice === 'sample_data') {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        if (token) {
          await fetch(SUPABASE_FN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ action: 'set_sample_data', stepKey: 'existing_data', hasSampleData: true }),
          });
        }
      } catch { /* ok */ }
    }

    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'complete_onboarding' }),
      });

      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message || 'Completion failed');

      setOnboarding(prev => prev ? { ...prev, status: 'completed', completed_at: new Date().toISOString() } : null);

      // Redirect to dashboard
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setCompleteError(err instanceof Error ? err.message : 'Failed to complete onboarding');
    } finally {
      setCompleting(false);
    }
  };

  const updateStepData = (key: OnboardingStepKey, data: Record<string, any>) => {
    setStepData(prev => ({ ...prev, [key]: data }));
    if (key !== 'welcome' && key !== 'review_activate') {
      debouncedAutoSave(key, data);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50">
        <div className="flex items-center gap-3">
          <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
          <span className="text-sm text-foreground-500">Loading your setup...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-red-50 mb-4">
            <i className="ri-error-warning-line text-red-500 text-3xl" />
          </div>
          <h1 className="font-heading text-xl font-bold text-foreground-950 mb-2">Setup Error</h1>
          <p className="text-sm text-foreground-600 mb-4">{error}</p>
          <Button variant="primary" size="md" onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </div>
    );
  }

  // Completed state — show success briefly then redirect
  if (onboarding?.status === 'completed') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-emerald-100 mb-4">
            <i className="ri-check-double-line text-emerald-600 text-3xl" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground-950 mb-2">Setup Complete!</h1>
          <p className="text-sm text-foreground-600 mb-4">Your workshop is ready. Redirecting to your dashboard...</p>
          <Button variant="primary" size="md" onClick={() => navigate('/dashboard')}>
            Go to Dashboard <i className="ri-arrow-right-line ml-1" />
          </Button>
        </div>
      </div>
    );
  }

  // Calculate progress
  const completedCount = steps.filter(s => s.status === 'completed' || s.status === 'skipped').length;
  const totalSteps = ONBOARDING_STEPS.length;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);

  const stepMap = new Map(steps.map(s => [s.step_key, s.status]));

  return (
    <div className="min-h-screen bg-background-50 flex">
      {/* SIDEBAR — step indicator */}
      <aside className="hidden lg:flex flex-col w-72 bg-background-50 border-r border-background-200 p-6">
        <div className="mb-6">
          <h1 className="font-heading text-lg font-bold text-foreground-950">GarageFlow</h1>
          <p className="text-xs text-foreground-500 mt-0.5">Workshop Setup</p>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-foreground-500 mb-1.5">
            <span>Progress</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-background-200 rounded-full overflow-hidden">
            <div className="h-full bg-accent-500 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="text-xs text-foreground-400 mt-1">~{Math.max(0, 25 - Math.round(completedCount * 2))} min remaining</p>
        </div>

        {/* Step list */}
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {ONBOARDING_STEPS.map((step, i) => {
            const status = stepMap.get(step.key);
            const isCurrent = step.key === currentStepKey;
            const isDone = status === 'completed' || status === 'skipped';

            return (
              <button
                key={step.key}
                type="button"
                onClick={() => goToStep(step.key)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  isCurrent ? 'bg-accent-50 border border-accent-200' :
                  isDone ? 'text-foreground-600 hover:bg-background-100' :
                  'text-foreground-400'
                }`}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isDone ? 'bg-emerald-100 text-emerald-600' :
                  isCurrent ? 'bg-accent-500 text-white' :
                  'bg-background-100 text-foreground-400'
                }`}>
                  {isDone ? <i className="ri-check-line text-xs" /> : <span className="text-xs font-medium">{i + 1}</span>}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate ${isCurrent ? 'text-foreground-900' : isDone ? 'text-foreground-700' : 'text-foreground-400'}`}>{step.label}</p>
                  <p className="text-xs text-foreground-400">{step.required ? 'Required' : 'Optional'} · ~{step.estimatedMinutes}m</p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Save & Exit */}
        <button
          type="button"
          onClick={() => setShowExitModal(true)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-2 text-sm text-foreground-500 hover:text-foreground-700 hover:bg-background-100 rounded-lg transition-colors cursor-pointer"
        >
          <i className="ri-logout-box-line" /> Save & Exit
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-background-200 bg-background-50">
          <div className="flex items-center gap-2">
            <span className="font-heading font-bold text-foreground-950">Setup</span>
            <span className="text-xs text-foreground-500">{progressPercent}%</span>
          </div>
          <button type="button" onClick={() => setShowExitModal(true)} className="text-sm text-foreground-500 cursor-pointer">Exit</button>
        </div>

        {/* Mobile step indicator */}
        <div className="lg:hidden px-4 py-2 bg-background-50 border-b border-background-200 overflow-x-auto">
          <div className="flex gap-1">
            {ONBOARDING_STEPS.map((s, i) => {
              const isDone = stepMap.get(s.key) === 'completed' || stepMap.get(s.key) === 'skipped';
              const isCurrent = s.key === currentStepKey;
              return (
                <div key={s.key} className={`h-1.5 rounded-full flex-1 min-w-[20px] ${
                  isDone ? 'bg-emerald-400' : isCurrent ? 'bg-accent-500' : 'bg-background-200'
                }`} />
              );
            })}
          </div>
        </div>

        {/* Step content area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 lg:px-12">
          <div className="max-w-2xl mx-auto">
            {/* Step title for current step */}
            {currentStepConfig && currentStepKey !== 'welcome' && (
              <div className="mb-6">
                <p className="text-xs text-foreground-400 mb-1">Step {currentStepIndex + 1} of {totalSteps}</p>
              </div>
            )}

            {/* Render step */}
            {currentStepKey === 'welcome' && (
              <WelcomeStep garageName={garageName} isFounding={isFounding} onConfirm={() => handleNext()} />
            )}
            {currentStepKey === 'garage_details' && (
              <GarageDetailsStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'opening_hours' && (
              <OpeningHoursStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'workshop_setup' && (
              <WorkshopSetupStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'services_labour' && (
              <ServicesLabourStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'job_invoice_numbering' && (
              <NumberingStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'tax_payments' && (
              <TaxPaymentStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'customer_comms' && (
              <CustomerCommsStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'staff_setup' && (
              <StaffSetupStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'existing_data' && (
              <ExistingDataStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'integrations' && (
              <IntegrationsStep data={stepData[currentStepKey] || {}} onChange={d => updateStepData(currentStepKey, d)} />
            )}
            {currentStepKey === 'review_activate' && (
              <ReviewActivateStep steps={steps} stepData={stepData} />
            )}

            {/* Complete error */}
            {completeError && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                <p className="text-sm text-red-700">{completeError}</p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom navigation bar */}
        <div className="border-t border-background-200 bg-background-50 px-4 py-3 md:px-8 lg:px-12">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              {!isFirstStep && (
                <Button variant="outline" size="md" onClick={handleBack} disabled={completing}>
                  <i className="ri-arrow-left-line mr-1" /> Back
                </Button>
              )}
              {currentStepConfig && !currentStepConfig.required && currentStepKey !== 'welcome' && currentStepKey !== 'review_activate' && (
                <Button variant="text" size="md" onClick={handleSkip} disabled={completing}>
                  Skip <i className="ri-skip-forward-line ml-1" />
                </Button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Save status */}
              <span className="text-xs text-foreground-400">
                {saveStatus === 'saving' && <><i className="ri-loader-4-line animate-spin mr-1" /> Saving...</>}
                {saveStatus === 'saved' && <><i className="ri-check-line text-emerald-500 mr-1" /> Saved</>}
                {saveStatus === 'error' && <><i className="ri-error-warning-line text-red-500 mr-1" /> Save failed</>}
              </span>

              {isLastStep ? (
                <Button variant="primary" size="lg" onClick={handleComplete} loading={completing} disabled={completing}>
                  <i className="ri-check-line mr-1" /> Activate Workspace
                </Button>
              ) : (
                currentStepKey !== 'welcome' ? (
                  <Button variant="primary" size="md" onClick={handleNext} disabled={completing}>
                    Continue <i className="ri-arrow-right-line ml-1" />
                  </Button>
                ) : null
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Exit confirmation modal */}
      <Modal open={showExitModal} onClose={() => setShowExitModal(false)} title="Save & Exit Setup" size="sm"
        footer={
          <>
            <Button variant="outline" size="md" onClick={() => setShowExitModal(false)}>Continue Setup</Button>
            <Button variant="primary" size="md" onClick={() => navigate('/dashboard')}>
              <i className="ri-save-line mr-1" /> Save & Exit
            </Button>
          </>
        }
      >
        <p className="text-sm text-foreground-600">Your progress is automatically saved. You can return to this setup wizard from your dashboard at any time.</p>
      </Modal>
    </div>
  );
}