import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import Checkbox from '@/components/base/Checkbox';
import type { Step1Data, Step2Data, Step3Data, Step4Data } from '../page';
import { SERVICES_OPTIONS } from './Step2YourWorkshop';
import { CURRENT_TOOLS } from './Step3CurrentWorkflow';
import { IMPORTANT_AREAS } from './Step4GarageFlowNeeds';

interface Step5ReviewSubmitProps {
  step1: Step1Data;
  step2: Step2Data;
  step3: Step3Data;
  step4: Step4Data;
  confirmations: Record<string, boolean>;
  marketingConsent: boolean;
  onConfirmToggle: (key: string) => void;
  onMarketingToggle: () => void;
  onEditStep: (step: number) => void;
  errors: Record<string, string>;
  submitting: boolean;
}

function SectionHeader({ title, step, onEdit }: { title: string; step: number; onEdit: () => void }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-sm font-semibold text-foreground-900">{title}</h3>
      <button
        type="button"
        onClick={onEdit}
        className="text-xs font-medium text-primary-600 hover:text-primary-700 whitespace-nowrap cursor-pointer"
      >
        <i className="ri-pencil-line mr-1" aria-hidden="true"></i>
        Edit
      </button>
    </div>
  );
}

function FieldRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-background-100 last:border-0">
      <span className="text-xs text-foreground-500">{label}</span>
      <span className="text-xs text-foreground-800 font-medium text-right max-w-[60%]">{value || '—'}</span>
    </div>
  );
}

function TagList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <span key={item} className="text-[11px] bg-background-100 text-foreground-700 px-2 py-0.5 rounded-full">
          {item}
        </span>
      ))}
    </div>
  );
}

export default function Step5ReviewSubmit({
  step1, step2, step3, step4,
  confirmations, marketingConsent,
  onConfirmToggle, onMarketingToggle,
  onEditStep, errors, submitting,
}: Step5ReviewSubmitProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-foreground-950 font-heading">Review and submit</h2>
      <p className="text-sm text-foreground-600 -mt-3">
        Please check your answers before submitting. You can edit any section.
      </p>

      {/* Step 1 Summary */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-4">
        <SectionHeader title="Your garage" step={1} onEdit={() => onEditStep(1)} />
        <div className="space-y-0">
          <FieldRow label="Trading name" value={step1.garage_trading_name} />
          <FieldRow label="Contact" value={`${step1.contact_first_name} ${step1.contact_last_name}`} />
          <FieldRow label="Job title" value={step1.job_title} />
          <FieldRow label="Email" value={step1.business_email} />
          <FieldRow label="Telephone" value={step1.telephone_number} />
          <FieldRow label="Website" value={step1.garage_website || 'Not provided'} />
          <FieldRow label="Address" value={`${step1.address_line_1}${step1.address_line_2 ? `, ${step1.address_line_2}` : ''}, ${step1.town_city}${step1.county ? `, ${step1.county}` : ''}, ${step1.postcode}`} />
          <FieldRow label="UK nation" value={step1.uk_nation} />
          <FieldRow label="Business type" value={step1.business_type === 'Other' ? `Other — ${step1.business_type_other}` : step1.business_type} />
        </div>
      </div>

      {/* Step 2 Summary */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-4">
        <SectionHeader title="Your workshop" step={2} onEdit={() => onEditStep(2)} />
        <div className="space-y-0">
          <FieldRow label="Locations" value={String(step2.num_locations)} />
          <FieldRow label="Bays / ramps" value={String(step2.num_bays)} />
          <FieldRow label="MOT bays" value={String(step2.num_mot_bays)} />
          <FieldRow label="Owners / managers" value={String(step2.num_owners_managers)} />
          <FieldRow label="Technicians" value={String(step2.num_technicians)} />
          <FieldRow label="Service advisors" value={String(step2.num_service_advisors)} />
          <FieldRow label="Jobs per week" value={step2.jobs_per_week} />
          <FieldRow label="Calls per weekday" value={step2.calls_per_weekday} />
        </div>
        <div className="mt-2">
          <span className="text-xs text-foreground-500">Services:</span>
          <div className="mt-1"><TagList items={step2.services_offered} /></div>
        </div>
      </div>

      {/* Step 3 Summary */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-4">
        <SectionHeader title="Current workflow" step={3} onEdit={() => onEditStep(3)} />
        <div className="mt-1"><TagList items={step3.current_tools} /></div>
        {step3.current_tools.includes('Existing garage-management software') && (
          <div className="mt-2 space-y-0">
            <FieldRow label="System name" value={step3.current_system_name} />
            <FieldRow label="Duration" value={step3.current_system_duration || 'Not provided'} />
            <FieldRow label="Considering replacing" value={step3.considering_replacing} />
          </div>
        )}
        <div className="mt-2 space-y-0">
          <FieldRow label="Biggest problems" value={step3.workflow_problems} />
          <FieldRow label="What works well" value={step3.workflow_what_works} />
          <FieldRow label="Software comfort" value={step3.team_software_comfort} />
          <FieldRow label="Can import data" value={step3.can_import_data} />
        </div>
      </div>

      {/* Step 4 Summary */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-4">
        <SectionHeader title="GarageFlow needs" step={4} onEdit={() => onEditStep(4)} />
        <div className="mt-1"><TagList items={step4.important_areas} /></div>
        <div className="mt-2 space-y-0">
          <FieldRow label="Closest plan" value={step4.selected_plan} />
          <FieldRow label="AI interest" value={step4.ai_interest} />
          {step4.ai_interest !== 'Not currently interested' && step4.ai_interest !== '' && (
            <>
              <FieldRow label="AI coverage" value={step4.ai_coverage} />
              <FieldRow label="AI minutes" value={step4.ai_call_minutes} />
              <FieldRow label="Phone setup" value={step4.ai_telephone_setup || 'Not provided'} />
            </>
          )}
          <FieldRow label="Pilot success" value={step4.pilot_success_definition} />
          <FieldRow label="Readiness" value={step4.readiness} />
          <FieldRow label="Structured feedback" value={step4.willing_to_provide_feedback} />
        </div>
      </div>

      {/* Confirmations */}
      <div className="space-y-3">
        <p className="text-sm font-semibold text-foreground-900">Please confirm the following</p>
        <Checkbox
          label="I am authorised to apply on behalf of this garage."
          checked={!!confirmations.authorised}
          onChange={() => onConfirmToggle('authorised')}
          error={errors.confirmations}
        />
        <Checkbox
          label="I understand that applying does not guarantee acceptance."
          checked={!!confirmations.no_guarantee}
          onChange={() => onConfirmToggle('no_guarantee')}
        />
        <Checkbox
          label="I understand that the 60-day pilot does not automatically create a paid subscription."
          checked={!!confirmations.no_auto_subscription}
          onChange={() => onConfirmToggle('no_auto_subscription')}
        />
        <Checkbox
          label="I understand that AI calls, SMS, payment processing and third-party services may be charged separately if later agreed."
          checked={!!confirmations.separate_charges}
          onChange={() => onConfirmToggle('separate_charges')}
        />
        <Checkbox
          label="GarageFlow may contact me about this application and onboarding."
          checked={!!confirmations.contact_permission}
          onChange={() => onConfirmToggle('contact_permission')}
        />
        <Checkbox
          label={
            <>
              I have read the{' '}
              <Link to="/privacy" target="_blank" className="text-primary-600 hover:text-primary-700 underline">
                Privacy Policy
              </Link>
              .
            </>
          }
          checked={!!confirmations.privacy_policy}
          onChange={() => onConfirmToggle('privacy_policy')}
        />
        <div className="pt-2 border-t border-background-100">
          <Checkbox
            label="I would like to receive GarageFlow product news and future offers."
            checked={marketingConsent}
            onChange={onMarketingToggle}
          />
        </div>
      </div>

      {/* Submit */}
      <div>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          className="w-full sm:w-auto"
        >
          Submit Founding Garage Application
        </Button>
      </div>
    </div>
  );
}