import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Checkbox from '@/components/base/Checkbox';
import Textarea from '@/components/base/Textarea';
import type { Step3Data } from '../page';

interface Step3CurrentWorkflowProps {
  data: Step3Data;
  onChange: (data: Step3Data) => void;
  errors: Record<string, string>;
}

export const CURRENT_TOOLS = [
  'Paper diary',
  'Paper job cards',
  'Spreadsheets',
  'Accounting software only',
  'Existing garage-management software',
  'Separate online-booking system',
  'Separate stock system',
  'Separate payment system',
  'Telephone and messaging apps',
  'Other',
];

export const CONSIDERING_OPTIONS = [
  { value: 'Yes', label: 'Yes' },
  { value: 'Possibly', label: 'Possibly' },
  { value: 'No, GarageFlow would be tested separately', label: 'No, GarageFlow would be tested separately' },
];

export const SOFTWARE_COMFORT_OPTIONS = [
  { value: 'Very comfortable', label: 'Very comfortable' },
  { value: 'Mostly comfortable', label: 'Mostly comfortable' },
  { value: 'Mixed confidence', label: 'Mixed confidence' },
  { value: 'We will need additional guidance', label: 'We will need additional guidance' },
];

export const IMPORT_OPTIONS = [
  { value: 'Yes, CSV or spreadsheet', label: 'Yes, CSV or spreadsheet' },
  { value: 'Yes, but we need help exporting it', label: 'Yes, but we need help exporting it' },
  { value: 'Possibly', label: 'Possibly' },
  { value: 'No digital records', label: 'No digital records' },
];

export default function Step3CurrentWorkflow({ data, onChange, errors }: Step3CurrentWorkflowProps) {
  const update = (field: keyof Step3Data, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const toggleTool = (tool: string) => {
    const current = data.current_tools;
    const next = current.includes(tool)
      ? current.filter((t) => t !== tool)
      : [...current, tool];
    const result: Step3Data = { ...data, current_tools: next };
    // Clear conditional fields if existing software is no longer selected
    if (!next.includes('Existing garage-management software')) {
      result.current_system_name = '';
      result.current_system_duration = '';
      result.considering_replacing = '';
    }
    onChange(result);
  };

  return (
    <fieldset className="space-y-5">
      <legend className="text-lg font-bold text-foreground-950 font-heading">Current workflow</legend>

      <div>
        <p className="text-sm font-medium text-foreground-800 mb-3">
          How do you currently run your garage? <span className="text-accent-500" aria-hidden="true">*</span>
          <span className="sr-only">(required)</span>
        </p>
        <p className="text-xs text-foreground-500 mb-3">Select all that apply</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {CURRENT_TOOLS.map((tool) => (
            <Checkbox
              key={tool}
              label={tool}
              checked={data.current_tools.includes(tool)}
              onChange={() => toggleTool(tool)}
            />
          ))}
        </div>
        {errors.current_tools && (
          <p className="text-xs text-accent-600 flex items-center gap-1 mt-1.5" role="alert">
            <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
            {errors.current_tools}
          </p>
        )}
      </div>

      {data.current_tools.includes('Existing garage-management software') && (
        <div className="bg-background-100 border border-background-200 rounded-lg p-4 space-y-4">
          <Input
            label="Current system name"
            required
            value={data.current_system_name}
            onChange={(e) => update('current_system_name', e.target.value)}
            error={errors.current_system_name}
            maxLength={200}
          />
          <Input
            label="How long have you used it?"
            value={data.current_system_duration}
            onChange={(e) => update('current_system_duration', e.target.value)}
            error={errors.current_system_duration}
            maxLength={100}
            helpText="Optional"
          />
          <Select
            label="Are you considering replacing it?"
            required
            options={CONSIDERING_OPTIONS}
            value={data.considering_replacing}
            onChange={(e) => update('considering_replacing', e.target.value)}
            error={errors.considering_replacing}
            placeholder="Select an option"
          />
        </div>
      )}

      <Textarea
        label="What are the three biggest problems in your current workflow?"
        required
        value={data.workflow_problems}
        onChange={(e) => update('workflow_problems', e.target.value)}
        error={errors.workflow_problems}
        maxLength={2000}
        placeholder="Describe the main issues you face..."
      />

      <Textarea
        label="What currently works well and must not be lost?"
        required
        value={data.workflow_what_works}
        onChange={(e) => update('workflow_what_works', e.target.value)}
        error={errors.workflow_what_works}
        maxLength={2000}
        placeholder="Tell us what you value in your current setup..."
      />

      <Select
        label="How comfortable is your team with new software?"
        required
        options={SOFTWARE_COMFORT_OPTIONS}
        value={data.team_software_comfort}
        onChange={(e) => update('team_software_comfort', e.target.value)}
        error={errors.team_software_comfort}
        placeholder="Select an option"
      />

      <Select
        label="Can you import customer or vehicle data?"
        required
        options={IMPORT_OPTIONS}
        value={data.can_import_data}
        onChange={(e) => update('can_import_data', e.target.value)}
        error={errors.can_import_data}
        placeholder="Select an option"
      />
    </fieldset>
  );
}