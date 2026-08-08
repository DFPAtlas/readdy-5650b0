import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import type { Step1Data } from '../page';

interface Step1YourGarageProps {
  data: Step1Data;
  onChange: (data: Step1Data) => void;
  errors: Record<string, string>;
}

export const UK_NATIONS = [
  { value: 'England', label: 'England' },
  { value: 'Scotland', label: 'Scotland' },
  { value: 'Wales', label: 'Wales' },
  { value: 'Northern Ireland', label: 'Northern Ireland' },
];

export const BUSINESS_TYPES = [
  { value: 'Independent garage', label: 'Independent garage' },
  { value: 'MOT centre', label: 'MOT centre' },
  { value: 'Mobile mechanic', label: 'Mobile mechanic' },
  { value: 'Specialist workshop', label: 'Specialist workshop' },
  { value: 'Tyre and service centre', label: 'Tyre and service centre' },
  { value: 'Multi-site garage group', label: 'Multi-site garage group' },
  { value: 'Other', label: 'Other' },
];

export default function Step1YourGarage({ data, onChange, errors }: Step1YourGarageProps) {
  const update = (field: keyof Step1Data, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <fieldset className="space-y-5">
      <legend className="text-lg font-bold text-foreground-950 font-heading">Your garage</legend>

      <Input
        label="Garage trading name"
        required
        value={data.garage_trading_name}
        onChange={(e) => update('garage_trading_name', e.target.value)}
        error={errors.garage_trading_name}
        placeholder="e.g. Riverside Motors"
        maxLength={200}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Contact first name"
          required
          value={data.contact_first_name}
          onChange={(e) => update('contact_first_name', e.target.value)}
          error={errors.contact_first_name}
          maxLength={100}
          autoComplete="given-name"
        />
        <Input
          label="Contact last name"
          required
          value={data.contact_last_name}
          onChange={(e) => update('contact_last_name', e.target.value)}
          error={errors.contact_last_name}
          maxLength={100}
          autoComplete="family-name"
        />
      </div>

      <Input
        label="Job title or role"
        required
        value={data.job_title}
        onChange={(e) => update('job_title', e.target.value)}
        error={errors.job_title}
        placeholder="e.g. Owner, Workshop Manager"
        maxLength={150}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Business email"
          type="email"
          required
          value={data.business_email}
          onChange={(e) => update('business_email', e.target.value)}
          error={errors.business_email}
          placeholder="you@garage.co.uk"
          maxLength={254}
          autoComplete="email"
        />
        <Input
          label="Telephone number"
          type="tel"
          required
          value={data.telephone_number}
          onChange={(e) => update('telephone_number', e.target.value)}
          error={errors.telephone_number}
          placeholder="01234 567890"
          maxLength={30}
          autoComplete="tel"
        />
      </div>

      <Input
        label="Garage website"
        value={data.garage_website}
        onChange={(e) => update('garage_website', e.target.value)}
        error={errors.garage_website}
        placeholder="https://www.yourgarage.co.uk"
        maxLength={500}
        autoComplete="url"
        helpText="Optional"
      />

      <Input
        label="Address line 1"
        required
        value={data.address_line_1}
        onChange={(e) => update('address_line_1', e.target.value)}
        error={errors.address_line_1}
        maxLength={300}
        autoComplete="address-line1"
      />

      <Input
        label="Address line 2"
        value={data.address_line_2}
        onChange={(e) => update('address_line_2', e.target.value)}
        error={errors.address_line_2}
        maxLength={300}
        autoComplete="address-line2"
        helpText="Optional"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Town or city"
          required
          value={data.town_city}
          onChange={(e) => update('town_city', e.target.value)}
          error={errors.town_city}
          maxLength={150}
          autoComplete="address-level2"
        />
        <Input
          label="County"
          value={data.county}
          onChange={(e) => update('county', e.target.value)}
          error={errors.county}
          maxLength={150}
          autoComplete="address-level1"
          helpText="Optional"
        />
      </div>

      <Input
        label="Postcode"
        required
        value={data.postcode}
        onChange={(e) => update('postcode', e.target.value)}
        error={errors.postcode}
        placeholder="SW1A 1AA"
        maxLength={10}
        autoComplete="postal-code"
      />

      <Select
        label="UK nation"
        required
        options={UK_NATIONS}
        value={data.uk_nation}
        onChange={(e) => update('uk_nation', e.target.value)}
        error={errors.uk_nation}
        placeholder="Select a nation"
      />

      <Select
        label="Business type"
        required
        options={BUSINESS_TYPES}
        value={data.business_type}
        onChange={(e) => update('business_type', e.target.value)}
        error={errors.business_type}
        placeholder="Select your business type"
      />

      {data.business_type === 'Other' && (
        <Input
          label="Please describe your business type"
          required
          value={data.business_type_other}
          onChange={(e) => update('business_type_other', e.target.value)}
          error={errors.business_type_other}
          maxLength={200}
        />
      )}
    </fieldset>
  );
}