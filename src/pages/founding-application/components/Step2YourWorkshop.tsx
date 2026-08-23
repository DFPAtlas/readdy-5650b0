import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Checkbox from '@/components/base/Checkbox';
import type { Step2Data } from '../page';

interface Step2YourWorkshopProps {
  data: Step2Data;
  onChange: (data: Step2Data) => void;
  errors: Record<string, string>;
}

export const JOBS_PER_WEEK = [
  { value: 'Fewer than 10', label: 'Fewer than 10' },
  { value: '10–24', label: '10–24' },
  { value: '25–49', label: '25–49' },
  { value: '50–99', label: '50–99' },
  { value: '100–199', label: '100–199' },
  { value: '200 or more', label: '200 or more' },
];

export const CALLS_PER_WEEKDAY = [
  { value: 'Fewer than 10', label: 'Fewer than 10' },
  { value: '10–24', label: '10–24' },
  { value: '25–49', label: '25–49' },
  { value: '50–99', label: '50–99' },
  { value: '100 or more', label: '100 or more' },
];

export const SERVICES_OPTIONS = [
  'Servicing',
  'MOT testing',
  'Mechanical repairs',
  'Diagnostics',
  'Tyres',
  'Air conditioning',
  'Vehicle electrics',
  'Bodywork',
  'Fleet maintenance',
  'Specialist or performance work',
  'Mobile repairs',
  'Other',
];

export default function Step2YourWorkshop({ data, onChange, errors }: Step2YourWorkshopProps) {
  const update = (field: keyof Step2Data, value: string | number) => {
    onChange({ ...data, [field]: value });
  };

  const toggleService = (service: string) => {
    const current = data.services_offered;
    const next = current.includes(service)
      ? current.filter((s) => s !== service)
      : [...current, service];
    onChange({ ...data, services_offered: next });
  };

  return (
    <fieldset className="space-y-5">
      <legend className="text-lg font-bold text-foreground-950 font-heading">Your workshop</legend>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Number of garage locations"
          type="number"
          required
          min={0}
          max={500}
          value={String(data.num_locations)}
          onChange={(e) => update('num_locations', parseInt(e.target.value, 10) || 0)}
          error={errors.num_locations}
        />
        <Input
          label="Workshop bays or ramps"
          type="number"
          required
          min={0}
          max={500}
          value={String(data.num_bays)}
          onChange={(e) => update('num_bays', parseInt(e.target.value, 10) || 0)}
          error={errors.num_bays}
        />
        <Input
          label="MOT bays"
          type="number"
          required
          min={0}
          max={500}
          value={String(data.num_mot_bays)}
          onChange={(e) => update('num_mot_bays', parseInt(e.target.value, 10) || 0)}
          error={errors.num_mot_bays}
          helpText="Enter 0 if none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Owners and managers"
          type="number"
          required
          min={0}
          max={500}
          value={String(data.num_owners_managers)}
          onChange={(e) => update('num_owners_managers', parseInt(e.target.value, 10) || 0)}
          error={errors.num_owners_managers}
        />
        <Input
          label="Technicians"
          type="number"
          required
          min={0}
          max={500}
          value={String(data.num_technicians)}
          onChange={(e) => update('num_technicians', parseInt(e.target.value, 10) || 0)}
          error={errors.num_technicians}
        />
        <Input
          label="Service advisor / office staff"
          type="number"
          required
          min={0}
          max={500}
          value={String(data.num_service_advisors)}
          onChange={(e) => update('num_service_advisors', parseInt(e.target.value, 10) || 0)}
          error={errors.num_service_advisors}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Approximate jobs completed per week"
          required
          options={JOBS_PER_WEEK}
          value={data.jobs_per_week}
          onChange={(e) => update('jobs_per_week', e.target.value)}
          error={errors.jobs_per_week}
          placeholder="Select a range"
        />
        <Select
          label="Approximate inbound customer calls per weekday"
          required
          options={CALLS_PER_WEEKDAY}
          value={data.calls_per_weekday}
          onChange={(e) => update('calls_per_weekday', e.target.value)}
          error={errors.calls_per_weekday}
          placeholder="Select a range"
        />
      </div>

      <div>
        <p className="text-sm font-medium text-foreground-800 mb-3">
          Main services offered <span className="text-accent-500" aria-hidden="true">*</span>
          <span className="sr-only">(required)</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SERVICES_OPTIONS.map((service) => (
            <Checkbox
              key={service}
              label={service}
              checked={data.services_offered.includes(service)}
              onChange={() => toggleService(service)}
            />
          ))}
        </div>
        {errors.services_offered && (
          <p className="text-xs text-accent-600 flex items-center gap-1 mt-1.5" role="alert">
            <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
            {errors.services_offered}
          </p>
        )}
      </div>
    </fieldset>
  );
}