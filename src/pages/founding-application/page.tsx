import { useState, useCallback, FormEvent, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Button from '@/components/base/Button';
import Step1YourGarage from './components/Step1YourGarage';
import Step2YourWorkshop from './components/Step2YourWorkshop';
import Step3CurrentWorkflow from './components/Step3CurrentWorkflow';
import Step4GarageFlowNeeds from './components/Step4GarageFlowNeeds';
import Step5ReviewSubmit from './components/Step5ReviewSubmit';

const SUPABASE_FUNCTION_URL = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/submit-public-enquiry`;

function generateIdempotencyKey(): string {
  return `${Date.now()}-${crypto.randomUUID()}`;
}

export interface Step1Data {
  garage_trading_name: string;
  contact_first_name: string;
  contact_last_name: string;
  job_title: string;
  business_email: string;
  telephone_number: string;
  garage_website: string;
  address_line_1: string;
  address_line_2: string;
  town_city: string;
  county: string;
  postcode: string;
  uk_nation: string;
  business_type: string;
  business_type_other: string;
}

export interface Step2Data {
  num_locations: number;
  num_bays: number;
  num_mot_bays: number;
  num_owners_managers: number;
  num_technicians: number;
  num_service_advisors: number;
  jobs_per_week: string;
  calls_per_weekday: string;
  services_offered: string[];
}

export interface Step3Data {
  current_tools: string[];
  current_system_name: string;
  current_system_duration: string;
  considering_replacing: string;
  workflow_problems: string;
  workflow_what_works: string;
  team_software_comfort: string;
  can_import_data: string;
}

export interface Step4Data {
  important_areas: string[];
  selected_plan: string;
  ai_interest: string;
  ai_coverage: string;
  ai_call_minutes: string;
  ai_telephone_setup: string;
  pilot_success_definition: string;
  readiness: string;
  willing_to_provide_feedback: string;
}

const INITIAL_STEP1: Step1Data = {
  garage_trading_name: '',
  contact_first_name: '',
  contact_last_name: '',
  job_title: '',
  business_email: '',
  telephone_number: '',
  garage_website: '',
  address_line_1: '',
  address_line_2: '',
  town_city: '',
  county: '',
  postcode: '',
  uk_nation: '',
  business_type: '',
  business_type_other: '',
};

const INITIAL_STEP2: Step2Data = {
  num_locations: 0,
  num_bays: 0,
  num_mot_bays: 0,
  num_owners_managers: 0,
  num_technicians: 0,
  num_service_advisors: 0,
  jobs_per_week: '',
  calls_per_weekday: '',
  services_offered: [],
};

const INITIAL_STEP3: Step3Data = {
  current_tools: [],
  current_system_name: '',
  current_system_duration: '',
  considering_replacing: '',
  workflow_problems: '',
  workflow_what_works: '',
  team_software_comfort: '',
  can_import_data: '',
};

const INITIAL_STEP4: Step4Data = {
  important_areas: [],
  selected_plan: '',
  ai_interest: '',
  ai_coverage: '',
  ai_call_minutes: '',
  ai_telephone_setup: '',
  pilot_success_definition: '',
  readiness: '',
  willing_to_provide_feedback: '',
};

const TOTAL_STEPS = 5;

const STEP_LABELS = [
  'Your garage',
  'Your workshop',
  'Current workflow',
  'GarageFlow needs',
  'Review and submit',
];

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const UK_PHONE_REGEX = /^(\+44\s?|0)7\d{3}\s?\d{3}\s?\d{3}$|^(\+44\s?|0)1\d{1,4}\s?\d{3}\s?\d{4}$|^(\+44\s?|0)2\d\s?\d{3,4}\s?\d{4}$/;
const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i;
const URL_REGEX = /^https?:\/\/.+/i;

function validateStep1(data: Step1Data): Record<string, string> {
  const e: Record<string, string> = {};
  if (!data.garage_trading_name.trim()) e.garage_trading_name = 'Required';
  if (!data.contact_first_name.trim()) e.contact_first_name = 'Required';
  if (!data.contact_last_name.trim()) e.contact_last_name = 'Required';
  if (!data.job_title.trim()) e.job_title = 'Required';
  if (!data.business_email.trim()) e.business_email = 'Required';
  else if (!EMAIL_REGEX.test(data.business_email.trim())) e.business_email = 'Enter a valid email address';
  if (!data.telephone_number.trim()) e.telephone_number = 'Required';
  else if (!UK_PHONE_REGEX.test(data.telephone_number.replace(/\s+/g, ''))) e.telephone_number = 'Enter a valid UK phone number';
  if (data.garage_website.trim() && !URL_REGEX.test(data.garage_website.trim())) e.garage_website = 'Enter a valid URL starting with https://';
  if (!data.address_line_1.trim()) e.address_line_1 = 'Required';
  if (!data.town_city.trim()) e.town_city = 'Required';
  if (!data.postcode.trim()) e.postcode = 'Required';
  else if (!UK_POSTCODE_REGEX.test(data.postcode.trim())) e.postcode = 'Enter a valid UK postcode';
  if (!data.uk_nation) e.uk_nation = 'Required';
  if (!data.business_type) e.business_type = 'Required';
  if (data.business_type === 'Other' && !data.business_type_other.trim()) e.business_type_other = 'Required';
  return e;
}

function validateStep2(data: Step2Data): Record<string, string> {
  const e: Record<string, string> = {};
  if (data.num_locations < 0) e.num_locations = 'Must be 0 or more';
  if (data.num_bays < 0) e.num_bays = 'Must be 0 or more';
  if (data.num_mot_bays < 0) e.num_mot_bays = 'Must be 0 or more';
  if (data.num_owners_managers < 0) e.num_owners_managers = 'Must be 0 or more';
  if (data.num_technicians < 0) e.num_technicians = 'Must be 0 or more';
  if (data.num_service_advisors < 0) e.num_service_advisors = 'Must be 0 or more';
  if (!data.jobs_per_week) e.jobs_per_week = 'Required';
  if (!data.calls_per_weekday) e.calls_per_weekday = 'Required';
  if (data.services_offered.length === 0) e.services_offered = 'Select at least one service';
  return e;
}

function validateStep3(data: Step3Data): Record<string, string> {
  const e: Record<string, string> = {};
  if (data.current_tools.length === 0) e.current_tools = 'Select at least one option';
  if (data.current_tools.includes('Existing garage-management software')) {
    if (!data.current_system_name.trim()) e.current_system_name = 'Required';
    if (!data.considering_replacing) e.considering_replacing = 'Required';
  }
  if (!data.workflow_problems.trim()) e.workflow_problems = 'Required';
  if (!data.workflow_what_works.trim()) e.workflow_what_works = 'Required';
  if (!data.team_software_comfort) e.team_software_comfort = 'Required';
  if (!data.can_import_data) e.can_import_data = 'Required';
  return e;
}

function validateStep4(data: Step4Data): Record<string, string> {
  const e: Record<string, string> = {};
  if (data.important_areas.length < 3) e.important_areas = 'Select at least 3 areas';
  if (!data.selected_plan) e.selected_plan = 'Required';
  if (!data.ai_interest) e.ai_interest = 'Required';
  if (data.ai_interest !== 'Not currently interested' && data.ai_interest !== '') {
    if (!data.ai_coverage) e.ai_coverage = 'Required';
    if (!data.ai_call_minutes) e.ai_call_minutes = 'Required';
  }
  if (!data.pilot_success_definition.trim()) e.pilot_success_definition = 'Required';
  if (!data.readiness) e.readiness = 'Required';
  if (!data.willing_to_provide_feedback) e.willing_to_provide_feedback = 'Required';
  return e;
}

export default function FoundingApplication() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [step1, setStep1] = useState<Step1Data>(INITIAL_STEP1);
  const [step2, setStep2] = useState<Step2Data>(INITIAL_STEP2);
  const [step3, setStep3] = useState<Step3Data>(INITIAL_STEP3);
  const [step4, setStep4] = useState<Step4Data>(INITIAL_STEP4);

  const [confirmations, setConfirmations] = useState<Record<string, boolean>>({
    authorised: false,
    no_guarantee: false,
    no_auto_subscription: false,
    separate_charges: false,
    contact_permission: false,
    privacy_policy: false,
  });
  const [marketingConsent, setMarketingConsent] = useState(false);

  // Idempotency key generated once on mount
  const idempotencyKey = useMemo(() => generateIdempotencyKey(), []);
  const formLoadedAt = useMemo(() => Date.now(), []);

  const goToStep = useCallback((step: number) => {
    setErrors({});
    setSubmitError(null);
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNext = useCallback(() => {
    setErrors({});
    let stepErrors: Record<string, string> = {};

    switch (currentStep) {
      case 1:
        stepErrors = validateStep1(step1);
        break;
      case 2:
        stepErrors = validateStep2(step2);
        break;
      case 3:
        stepErrors = validateStep3(step3);
        break;
      case 4:
        stepErrors = validateStep4(step4);
        break;
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep, step1, step2, step3, step4]);

  const handlePrev = useCallback(() => {
    setErrors({});
    setSubmitError(null);
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep]);

  const handleConfirmToggle = useCallback((key: string) => {
    setConfirmations((prev) => ({ ...prev, [key]: !prev[key] }));
    setSubmitError(null);
  }, []);

  const validateConfirmations = (): boolean => {
    const missing = Object.entries(confirmations).filter(([, v]) => !v);
    if (missing.length > 0) {
      setErrors({ confirmations: 'All confirmations must be accepted before submitting.' });
      return false;
    }
    return true;
  };

  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateConfirmations()) return;

    setSubmitting(true);

    try {
      const payload = {
        enquiry_type: 'founding_application',
        idempotency_key: idempotencyKey,
        form_loaded_at: formLoadedAt,
        source: window.location.pathname,
        privacy_version: '1.0',
        consent_privacy: confirmations.privacy_policy,
        consent_marketing: marketingConsent,
        ...step1,
        business_email: step1.business_email.trim().toLowerCase(),
        garage_trading_name: step1.garage_trading_name.trim(),
        contact_first_name: step1.contact_first_name.trim(),
        contact_last_name: step1.contact_last_name.trim(),
        job_title: step1.job_title.trim(),
        telephone_number: step1.telephone_number.trim(),
        address_line_1: step1.address_line_1.trim(),
        address_line_2: step1.address_line_2.trim(),
        town_city: step1.town_city.trim(),
        county: step1.county.trim(),
        postcode: step1.postcode.trim().toUpperCase(),
        ...step2,
        ...step3,
        workflow_problems: step3.workflow_problems.trim(),
        workflow_what_works: step3.workflow_what_works.trim(),
        ...step4,
        pilot_success_definition: step4.pilot_success_definition.trim(),
        website_alt: '',
      };

      const res = await fetch(SUPABASE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Something went wrong. Please try again.');
      }

      navigate('/founding-application/success', {
        state: {
          referenceNumber: result.reference,
          submittedAt: result.submittedAt,
        },
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'We could not submit your application just now. Your information has not been confirmed as received. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [step1, step2, step3, step4, confirmations, marketingConsent, navigate, idempotencyKey, formLoadedAt]);

  const progressPercent = Math.round((currentStep / TOTAL_STEPS) * 100);

  return (
    <PageLayout>
      {/* Hero */}
      <section className="pt-24 pb-8 md:pt-32 md:pb-12 bg-background-50">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm font-semibold text-accent-600 tracking-wide uppercase mb-3">
              Founding Garage Programme
            </p>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
              Apply to become a GarageFlow founding garage
            </h1>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-2xl mx-auto">
              We are inviting up to 20 independent UK garages to test GarageFlow in a real workshop,
              work directly with our team and help shape the system before its wider release.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
              {[
                '60-day free pilot',
                'No payment card required',
                'Guided remote onboarding',
                'Basic data import included',
                'Workshop plan for £69/month for the first 12 paid months if accepted',
              ].map((b) => (
                <div key={b} className="flex items-center gap-2 bg-background-100 border border-background-200 rounded-lg px-3 py-2">
                  <div className="w-5 h-5 flex items-center justify-center rounded-full bg-accent-100 flex-shrink-0">
                    <i className="ri-check-line text-accent-600 text-xs"></i>
                  </div>
                  <span className="text-xs text-foreground-700 text-left">{b}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 inline-block bg-accent-50 border border-accent-200 rounded-lg px-4 py-2">
              <p className="text-xs text-accent-700">
                <i className="ri-information-line mr-1" aria-hidden="true"></i>
                Submitting this form is an application, not automatic acceptance. GarageFlow will review your workshop and pilot requirements before offering access.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Progress indicator */}
      <section className="pb-8 md:pb-12">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            {/* Desktop step indicator */}
            <div className="hidden sm:flex items-center gap-0 mb-10">
              {STEP_LABELS.map((label, i) => {
                const stepNum = i + 1;
                const isActive = stepNum === currentStep;
                const isComplete = stepNum < currentStep;
                return (
                  <div key={label} className="flex-1 flex items-center">
                    {i > 0 && (
                      <div className={`flex-1 h-0.5 mx-2 ${isComplete ? 'bg-primary-400' : 'bg-background-200'}`} />
                    )}
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-bold transition-colors ${
                          isActive
                            ? 'bg-primary-500 text-background-50'
                            : isComplete
                              ? 'bg-primary-100 text-primary-700'
                              : 'bg-background-200 text-foreground-500'
                        }`}
                        aria-current={isActive ? 'step' : undefined}
                      >
                        {isComplete ? (
                          <i className="ri-check-line text-sm" aria-hidden="true"></i>
                        ) : (
                          stepNum
                        )}
                      </div>
                      <span className={`text-[11px] font-medium mt-1.5 whitespace-nowrap ${
                        isActive ? 'text-foreground-900' : isComplete ? 'text-primary-600' : 'text-foreground-400'
                      }`}>
                        {label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile progress bar */}
            <div className="sm:hidden mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-foreground-600">
                  Step {currentStep} of {TOTAL_STEPS}
                </span>
                <span className="text-xs font-medium text-primary-600">
                  {STEP_LABELS[currentStep - 1]}
                </span>
              </div>
              <div className="h-1.5 bg-background-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                  role="progressbar"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                ></div>
              </div>
            </div>

            {/* Submit error */}
            {submitError && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-start gap-2" role="alert">
                <i className="ri-error-warning-line text-red-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                <p className="text-sm text-red-700">{submitError}</p>
              </div>
            )}

            {/* Step content */}
            <div className="bg-background-50 border border-background-200 rounded-xl p-5 md:p-8">
              <form onSubmit={handleSubmit} noValidate>
                {currentStep === 1 && (
                  <Step1YourGarage data={step1} onChange={setStep1} errors={errors} />
                )}
                {currentStep === 2 && (
                  <Step2YourWorkshop data={step2} onChange={setStep2} errors={errors} />
                )}
                {currentStep === 3 && (
                  <Step3CurrentWorkflow data={step3} onChange={setStep3} errors={errors} />
                )}
                {currentStep === 4 && (
                  <Step4GarageFlowNeeds data={step4} onChange={setStep4} errors={errors} />
                )}
                {currentStep === 5 && (
                  <Step5ReviewSubmit
                    step1={step1}
                    step2={step2}
                    step3={step3}
                    step4={step4}
                    confirmations={confirmations}
                    marketingConsent={marketingConsent}
                    onConfirmToggle={handleConfirmToggle}
                    onMarketingToggle={() => setMarketingConsent((p) => !p)}
                    onEditStep={goToStep}
                    errors={errors}
                    submitting={submitting}
                  />
                )}

                {/* Navigation */}
                {currentStep < TOTAL_STEPS && (
                  <div className="mt-8 flex items-center justify-between pt-6 border-t border-background-200">
                    <div>
                      {currentStep > 1 && (
                        <Button type="button" variant="outline" size="md" onClick={handlePrev}>
                          Back
                        </Button>
                      )}
                    </div>
                    <Button type="button" variant="primary" size="md" onClick={handleNext}>
                      {currentStep === TOTAL_STEPS - 1 ? 'Review application' : 'Continue'}
                      <i className="ri-arrow-right-line ml-1" aria-hidden="true"></i>
                    </Button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Honeypot */}
      <div className="honeypot-field" aria-hidden="true">
        <input type="text" name="website_alt" tabIndex={-1} autoComplete="off" readOnly />
      </div>
    </PageLayout>
  );
}