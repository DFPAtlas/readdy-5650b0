import Select from '@/components/base/Select';
import Checkbox from '@/components/base/Checkbox';
import Textarea from '@/components/base/Textarea';
import Input from '@/components/base/Input';
import type { Step4Data } from '../page';

interface Step4GarageFlowNeedsProps {
  data: Step4Data;
  onChange: (data: Step4Data) => void;
  errors: Record<string, string>;
}

export const IMPORTANT_AREAS = [
  'Workshop diary',
  'Digital job cards',
  'Customer and vehicle history',
  'Quotes and online approvals',
  'Invoicing and payment links',
  'Technician mobile workspace',
  'Photos, videos and voice notes',
  'Parts and stock',
  'Purchase orders',
  'MOT and service reminders',
  'Customer portal',
  'Online booking',
  'Staff time tracking',
  'Performance and profit reporting',
  'Accounting integration',
  'AI telephone receptionist',
  'Multi-location reporting',
];

export const PLAN_OPTIONS = [
  { value: 'Starter — £49/month', label: 'Starter — £49/month' },
  { value: 'Workshop — £99/month', label: 'Workshop — £99/month' },
  { value: 'Pro — £149/month', label: 'Pro — £149/month' },
  { value: 'Network — from £199/month', label: 'Network — from £199/month' },
  { value: 'Not sure yet', label: 'Not sure yet' },
];

export const AI_INTEREST_OPTIONS = [
  { value: 'Not currently interested', label: 'Not currently interested' },
  { value: 'AI Receptionist', label: 'AI Receptionist' },
  { value: 'AI Receptionist Plus', label: 'AI Receptionist Plus' },
  { value: 'I would like advice', label: 'I would like advice' },
];

export const AI_COVERAGE_OPTIONS = [
  { value: 'Out-of-hours', label: 'Out-of-hours' },
  { value: 'Missed and overflow calls', label: 'Missed and overflow calls' },
  { value: 'All opening hours', label: 'All opening hours' },
  { value: 'Not sure', label: 'Not sure' },
];

export const AI_MINUTES_OPTIONS = [
  { value: 'Under 100', label: 'Under 100' },
  { value: '100–249', label: '100–249' },
  { value: '250–599', label: '250–599' },
  { value: '600–999', label: '600–999' },
  { value: '1,000 or more', label: '1,000 or more' },
  { value: 'Not sure', label: 'Not sure' },
];

export const READINESS_OPTIONS = [
  { value: 'As soon as possible', label: 'As soon as possible' },
  { value: 'Within one month', label: 'Within one month' },
  { value: 'Within two to three months', label: 'Within two to three months' },
  { value: 'More than three months', label: 'More than three months' },
  { value: 'Just researching', label: 'Just researching' },
];

export const FEEDBACK_OPTIONS = [
  { value: 'Yes', label: 'Yes' },
  { value: 'Possibly', label: 'Possibly' },
  { value: 'No', label: 'No' },
];

export default function Step4GarageFlowNeeds({ data, onChange, errors }: Step4GarageFlowNeedsProps) {
  const update = (field: keyof Step4Data, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const toggleArea = (area: string) => {
    const current = data.important_areas;
    const next = current.includes(area)
      ? current.filter((a) => a !== area)
      : [...current, area];
    onChange({ ...data, important_areas: next });
  };

  const aiInterested = data.ai_interest !== 'Not currently interested' && data.ai_interest !== '';

  return (
    <fieldset className="space-y-5">
      <legend className="text-lg font-bold text-foreground-950 font-heading">GarageFlow needs</legend>

      <div>
        <p className="text-sm font-medium text-foreground-800 mb-3">
          Which GarageFlow areas are most important to you? <span className="text-red-500" aria-hidden="true">*</span>
          <span className="sr-only">(required)</span>
        </p>
        <p className="text-xs text-foreground-500 mb-3">Select at least 3</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {IMPORTANT_AREAS.map((area) => (
            <Checkbox
              key={area}
              label={area}
              checked={data.important_areas.includes(area)}
              onChange={() => toggleArea(area)}
            />
          ))}
        </div>
        {errors.important_areas && (
          <p className="text-xs text-red-600 flex items-center gap-1 mt-1.5" role="alert">
            <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
            {errors.important_areas}
          </p>
        )}
      </div>

      <Select
        label="Which plan appears closest to your needs?"
        required
        options={PLAN_OPTIONS}
        value={data.selected_plan}
        onChange={(e) => update('selected_plan', e.target.value)}
        error={errors.selected_plan}
        placeholder="Select a plan"
        helpText="Accepted founding garages receive Workshop for £69/month for their first 12 paid months after the free pilot. Optional services and usage remain separate."
      />

      <Select
        label="AI telephone receptionist interest"
        required
        options={AI_INTEREST_OPTIONS}
        value={data.ai_interest}
        onChange={(e) => update('ai_interest', e.target.value)}
        error={errors.ai_interest}
        placeholder="Select an option"
      />

      {aiInterested && (
        <div className="bg-background-100 border border-background-200 rounded-lg p-4 space-y-4">
          <Select
            label="Coverage"
            required
            options={AI_COVERAGE_OPTIONS}
            value={data.ai_coverage}
            onChange={(e) => update('ai_coverage', e.target.value)}
            error={errors.ai_coverage}
            placeholder="Select coverage type"
          />
          <Select
            label="Estimated monthly call minutes"
            required
            options={AI_MINUTES_OPTIONS}
            value={data.ai_call_minutes}
            onChange={(e) => update('ai_call_minutes', e.target.value)}
            error={errors.ai_call_minutes}
            placeholder="Select a range"
          />
          <Input
            label="Existing telephone setup"
            value={data.ai_telephone_setup}
            onChange={(e) => update('ai_telephone_setup', e.target.value)}
            error={errors.ai_telephone_setup}
            maxLength={500}
            helpText="Optional — briefly describe your current phone system"
          />
        </div>
      )}

      <Textarea
        label="What would make the pilot successful for your garage?"
        required
        value={data.pilot_success_definition}
        onChange={(e) => update('pilot_success_definition', e.target.value)}
        error={errors.pilot_success_definition}
        maxLength={2000}
        placeholder="Describe what a successful pilot looks like for you..."
      />

      <Select
        label="When would you be ready to begin?"
        required
        options={READINESS_OPTIONS}
        value={data.readiness}
        onChange={(e) => update('readiness', e.target.value)}
        error={errors.readiness}
        placeholder="Select an option"
      />

      <Select
        label="Would your team provide structured feedback?"
        required
        options={FEEDBACK_OPTIONS}
        value={data.willing_to_provide_feedback}
        onChange={(e) => update('willing_to_provide_feedback', e.target.value)}
        error={errors.willing_to_provide_feedback}
        placeholder="Select an option"
      />

      {data.willing_to_provide_feedback === 'No' && (
        <div className="bg-accent-50 border border-accent-200 rounded-lg p-3">
          <p className="text-sm text-accent-800">
            <i className="ri-information-line mr-1.5" aria-hidden="true"></i>
            Feedback is an important part of the selection process. Your application can still be submitted.
          </p>
        </div>
      )}
    </fieldset>
  );
}