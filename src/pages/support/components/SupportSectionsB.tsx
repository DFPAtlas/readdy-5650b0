import { useState, useRef, useMemo, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

const SUPABASE_FUNCTION_URL = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/submit-public-enquiry`;

const enquiryTypes = [
  'Product question',
  'Founding programme',
  'Demo',
  'Account access',
  'Technical problem',
  'Billing or subscription',
  'Payment or invoice question',
  'Privacy or data request',
  'Security concern',
  'Other',
];

function generateIdempotencyKey(): string {
  return `${Date.now()}-${crypto.randomUUID()}`;
}

export default function SupportSectionsB() {
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const [serverReference, setServerReference] = useState('');
  const [isExistingCustomer, setIsExistingCustomer] = useState<string>('');
  const formRef = useRef<HTMLFormElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const idempotencyKey = useMemo(() => generateIdempotencyKey(), []);
  const formLoadedAt = useMemo(() => Date.now(), []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const honeypot = (formData.get('phone_alt') as string)?.trim() || '';
    if (honeypot !== '') {
      setFormState('success');
      setServerMessage('Your request has been received. Thank you for contacting GarageFlow.');
      setServerReference('GF-SUP-00000000');
      return;
    }

    const name = (formData.get('name') as string)?.trim();
    const email = (formData.get('email') as string)?.trim();
    const enquiryType = (formData.get('enquiry_type') as string)?.trim();
    const subject = (formData.get('subject') as string)?.trim();
    const message = (formData.get('message') as string)?.trim();
    const garageName = (formData.get('garage_name') as string)?.trim();
    const phone = (formData.get('phone') as string)?.trim();
    const accountEmail = (formData.get('account_email') as string)?.trim();
    const consent = formData.get('consent');

    const validationErrors: string[] = [];
    if (!name || name.length < 2) validationErrors.push('Full name is required (minimum 2 characters).');
    if (name && name.length > 120) validationErrors.push('Name must be under 120 characters.');
    if (!email) validationErrors.push('Work email is required.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) validationErrors.push('Please enter a valid email address.');
    if (email && email.length > 254) validationErrors.push('Email must be under 254 characters.');
    if (!enquiryType) validationErrors.push('Please select an enquiry type.');
    if (!subject) validationErrors.push('Subject is required.');
    if (subject && subject.length > 200) validationErrors.push('Subject must be under 200 characters.');
    if (!message) validationErrors.push('Message is required.');
    if (message && message.length > 5000) validationErrors.push('Message must be under 5,000 characters.');
    if (!consent) validationErrors.push('You must agree to the privacy terms before submitting.');

    if (validationErrors.length > 0) {
      setServerMessage(validationErrors.join(' '));
      setFormState('error');
      setTimeout(() => {
        errorSummaryRef.current?.focus();
      }, 50);
      return;
    }

    setFormState('submitting');

    try {
      const payload: Record<string, unknown> = {
        enquiry_type: 'support_request',
        idempotency_key: idempotencyKey,
        form_loaded_at: formLoadedAt,
        source: window.location.pathname,
        privacy_version: '1.0',
        consent_privacy: true,
        consent_marketing: false,
        name,
        email: email.toLowerCase(),
        phone: phone || null,
        company_name: garageName || null,
        category: enquiryType,
        subject,
        message,
        existing_customer: isExistingCustomer || null,
        account_email: accountEmail || null,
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
        setFormState('error');
        setServerMessage(
          result.error || "We could not submit your request just now. Your information has not been confirmed as received. Please try again."
        );
        return;
      }

      setFormState('success');
      setServerReference(result.reference || '');
      setServerMessage('Your request has been received.');
      form.reset();
      setIsExistingCustomer('');
    } catch {
      setFormState('error');
      setServerMessage("We could not submit your request just now. Your information has not been confirmed as received. Please try again.");
    }
  };

  return (
    <>
      <section className="py-16 md:py-20" id="contact-form">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Contact support
            </h2>
            <p className="mt-3 text-base text-foreground-600 leading-relaxed">
              Fill in the form below and the GarageFlow team will get back to you. Fields marked
              with an asterisk (*) are required.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
            >
              {formState === 'error' && (
                <div
                  ref={errorSummaryRef}
                  tabIndex={-1}
                  className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 focus:outline-none focus:ring-2 focus:ring-red-400"
                  role="alert"
                >
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="ri-error-warning-fill text-red-500 text-base" aria-hidden="true"></i>
                  </div>
                  <p className="text-sm text-red-800 font-medium leading-relaxed">
                    {serverMessage}
                  </p>
                </div>
              )}

              {formState === 'success' && (
                <div
                  className="mb-6 p-5 bg-accent-50 border border-accent-200 rounded-lg"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <i className="ri-checkbox-circle-fill text-accent-600 text-lg" aria-hidden="true"></i>
                    </div>
                    <div>
                      <p className="text-sm text-accent-800 font-semibold leading-relaxed">
                        Support request received
                      </p>
                      <p className="text-xs text-accent-600 mt-1">
                        Your request has been received. Keep the reference number below if you need to contact us again.
                      </p>
                      {serverReference && (
                        <p className="text-sm font-mono font-bold text-foreground-900 mt-2 bg-background-50 px-3 py-1.5 rounded border border-accent-200 inline-block">
                          {serverReference}
                        </p>
                      )}
                      <p className="text-xs text-accent-600 mt-2">
                        We aim to respond as promptly as possible during UK business hours.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground-800 mb-1.5">
                    Full name <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    maxLength={120}
                    disabled={formState === 'submitting'}
                    className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="John Smith"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-foreground-800 mb-1.5">
                    Work email <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    disabled={formState === 'submitting'}
                    className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="garage_name" className="block text-sm font-medium text-foreground-800 mb-1.5">
                    Garage or business name
                  </label>
                  <input
                    id="garage_name"
                    name="garage_name"
                    type="text"
                    autoComplete="organization"
                    maxLength={120}
                    disabled={formState === 'submitting'}
                    className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Smith &amp; Sons Auto Services"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-foreground-800 mb-1.5">
                    Phone number <span className="text-xs text-foreground-400">(optional)</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={30}
                    disabled={formState === 'submitting'}
                    className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="01234 567890"
                  />
                </div>

                <div>
                  <label htmlFor="enquiry_type" className="block text-sm font-medium text-foreground-800 mb-1.5">
                    Enquiry type <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <select
                    id="enquiry_type"
                    name="enquiry_type"
                    required
                    disabled={formState === 'submitting'}
                    className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%239ca3af%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:20px_20px] bg-[right_12px_center] bg-no-repeat pr-10"
                    defaultValue=""
                  >
                    <option value="" disabled>Select an enquiry type</option>
                    {enquiryTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-foreground-800 mb-1.5">
                    Subject <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    maxLength={200}
                    disabled={formState === 'submitting'}
                    className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Brief summary of your enquiry"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-foreground-800 mb-1.5">
                    Message <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    maxLength={5000}
                    disabled={formState === 'submitting'}
                    className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Please include: what you were trying to do, what you expected, what happened instead, and the approximate date and time."
                  />
                  <p className="text-xs text-foreground-400 mt-1 text-right">
                    Max 5,000 characters
                  </p>
                </div>

                <div>
                  <fieldset>
                    <legend className="block text-sm font-medium text-foreground-800 mb-2">
                      Are you an existing GarageFlow customer?
                    </legend>
                    <div className="flex flex-wrap gap-3">
                      {[
                        { value: 'no', label: 'No' },
                        { value: 'yes', label: 'Yes' },
                        { value: 'applicant', label: 'Founding applicant' },
                      ].map((opt) => (
                        <label
                          key={opt.value}
                          className={`inline-flex items-center px-4 py-2.5 text-sm font-medium rounded-lg border cursor-pointer transition-colors ${
                            isExistingCustomer === opt.value
                              ? 'bg-primary-50 border-primary-300 text-primary-700'
                              : 'bg-background-50 border-background-200 text-foreground-700 hover:border-background-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="existing_customer"
                            value={opt.value}
                            checked={isExistingCustomer === opt.value}
                            onChange={(e) => setIsExistingCustomer(e.target.value)}
                            className="sr-only"
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                {isExistingCustomer === 'yes' && (
                  <div>
                    <label htmlFor="account_email" className="block text-sm font-medium text-foreground-800 mb-1.5">
                      Account email <span className="text-xs text-foreground-400">(optional — helps us find your account faster)</span>
                    </label>
                    <input
                      id="account_email"
                      name="account_email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      disabled={formState === 'submitting'}
                      className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                      placeholder="Your GarageFlow account email address"
                    />
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <input
                    id="consent"
                    name="consent"
                    type="checkbox"
                    required
                    disabled={formState === 'submitting'}
                    className="mt-1 h-4 w-4 rounded border-background-300 text-primary-500 focus:ring-primary-400 cursor-pointer"
                  />
                  <label htmlFor="consent" className="text-sm text-foreground-600 leading-relaxed">
                    I have read the GarageFlow{' '}
                    <Link to="/privacy" className="text-primary-500 underline hover:text-primary-600 transition-colors">
                      Privacy Notice
                    </Link>{' '}
                    and understand how my information will be used to respond to this request.
                  </label>
                </div>

                <input
                  type="text"
                  name="phone_alt"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  readOnly
                  className="honeypot-field"
                />

                <button
                  type="submit"
                  disabled={formState === 'submitting'}
                  className="w-full sm:w-auto px-8 py-3 text-sm font-semibold bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  {formState === 'submitting' ? (
                    <span className="flex items-center justify-center gap-2">
                      <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true"></i>
                      Sending...
                    </span>
                  ) : (
                    'Send message'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-background-100/70">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading tracking-tight mb-6">
              Help us investigate quickly
            </h2>
            <div className="bg-background-50 border border-background-200 rounded-xl p-6 md:p-8">
              <p className="text-sm text-foreground-700 mb-5 leading-relaxed">
                When contacting support about a technical issue, please include as much of the
                following as you can:
              </p>
              <ul className="space-y-2.5">
                {[
                  'What you were trying to do',
                  'What you expected to happen',
                  'What happened instead',
                  'Page or feature involved',
                  'Approximate date and time',
                  'Browser and device',
                  'Any on-screen reference code',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <i className="ri-check-line text-accent-500 text-base mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                    <span className="text-sm text-foreground-700">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="ri-information-line text-amber-600 text-base" aria-hidden="true"></i>
                  </div>
                  <p className="text-sm text-amber-800 leading-relaxed">
                    Please remove customer personal information from screenshots unless it is
                    essential to the investigation. Never send passwords, one-time codes, full
                    payment-card details or secret keys.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}