import { useState, useEffect, useCallback, useMemo, useRef } from 'react';

/* ---------- types ---------- */

interface TimeSlot {
  start_time: string;
  end_time: string;
}

interface BookingTexts {
  stepDate: string;
  stepTime: string;
  stepReview: string;
  selectDate: string;
  selectTime: string;
  reviewAndSubmit: string;
  availableDates: string;
  noSlotsAvailable: string;
  loadingSlots: string;
  previousMonth: string;
  nextMonth: string;
  modifyTime: string;
  selectedDateTime: string;
  dateLabel: string;
  startTimeLabel: string;
  endTimeLabel: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  notesPlaceholder: string;
  submit: string;
  submitting: string;
  successMessage: string;
  errorMessage: string;
  validationNameRequired: string;
  validationPhoneRequired: string;
  validationPhoneInvalid: string;
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
}

interface BookingCalendarProps {
  timeslotsApi: string;
  appointmentsApi: string;
  texts: BookingTexts;
  containerStyle?: React.CSSProperties;
}

/* ---------- helpers ---------- */

function extractDate(isoString: string): string {
  return isoString.split(' ')[0];
}

function extractTime(isoString: string): string {
  return isoString.split(' ')[1].slice(0, 5);
}

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function todayString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/* ---------- calendar sub-component ---------- */

interface CalendarGridProps {
  year: number;
  month: number;
  availableDates: Set<string>;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  texts: BookingTexts;
}

function CalendarGrid({
  year,
  month,
  availableDates,
  selectedDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  texts,
}: CalendarGridProps) {
  const today = todayString();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const monthLabel = new Date(year, month, 1).toLocaleString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

  const dayHeaders = DAY_KEYS.map((k) => texts[k]);

  const cells: (string | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push(`${year}-${mm}-${dd}`);
  }

  return (
    <div>
      {/* month nav */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={onPrevMonth}
          className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-500 hover:bg-background-100 transition-colors cursor-pointer"
          aria-label={texts.previousMonth}
        >
          <i className="ri-arrow-left-s-line text-lg" aria-hidden="true"></i>
        </button>
        <span className="text-sm font-semibold text-foreground-900">{monthLabel}</span>
        <button
          type="button"
          onClick={onNextMonth}
          className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-500 hover:bg-background-100 transition-colors cursor-pointer"
          aria-label={texts.nextMonth}
        >
          <i className="ri-arrow-right-s-line text-lg" aria-hidden="true"></i>
        </button>
      </div>

      {/* day headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {dayHeaders.map((dh) => (
          <div
            key={dh}
            className="text-center text-xs font-medium text-foreground-400 py-1"
          >
            {dh}
          </div>
        ))}
      </div>

      {/* day grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((dateStr, idx) => {
          if (dateStr === null) {
            return <div key={`empty-${idx}`} className="aspect-square" />;
          }

          const isAvailable = availableDates.has(dateStr);
          const isSelected = selectedDate === dateStr;
          const isPast = dateStr < today;

          let cellClass =
            'aspect-square flex flex-col items-center justify-center rounded-md text-xs transition-colors';

          if (isSelected) {
            cellClass += ' bg-primary-500 text-background-50 font-semibold';
          } else if (isAvailable) {
            cellClass +=
              ' bg-accent-100 text-accent-800 font-medium cursor-pointer hover:bg-accent-200';
          } else {
            cellClass += ' text-foreground-300 cursor-default';
          }

          const dayNum = parseInt(dateStr.split('-')[2], 10);
          const dowKey = DAY_KEYS[new Date(year, month, dayNum).getDay()];
          const dowAbbr = texts[dowKey];

          if (!isAvailable && isPast) {
            return (
              <div key={dateStr} className={cellClass}>
                <span className="text-[10px] leading-none opacity-50">{dowAbbr}</span>
                <span className="text-xs leading-none mt-0.5">{dayNum}</span>
              </div>
            );
          }

          if (!isAvailable) {
            return (
              <div key={dateStr} className={cellClass}>
                <span className="text-[10px] leading-none">{dowAbbr}</span>
                <span className="text-xs leading-none mt-0.5">{dayNum}</span>
              </div>
            );
          }

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(dateStr)}
              className={cellClass}
              aria-label={dateStr}
              aria-pressed={isSelected}
            >
              <span className="text-[10px] leading-none">{dowAbbr}</span>
              <span className="text-xs leading-none mt-0.5">{dayNum}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- main component ---------- */

export default function BookingCalendar({
  timeslotsApi,
  appointmentsApi,
  texts,
  containerStyle,
}: BookingCalendarProps) {
  /* SSR-safe: all browser-only state initialised in useEffect */
  const [mounted, setMounted] = useState(false);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  /* calendar view month (year, month 0-indexed) */
  const [viewYear, setViewYear] = useState<number>(0);
  const [viewMonth, setViewMonth] = useState<number>(0);

  /* form state */
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const fetchedRef = useRef(false);

  /* --- fetch timeslots --- */
  const fetchSlots = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(timeslotsApi);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: TimeSlot[] = await res.json();
      setSlots(data);
    } catch (err) {
      setError(texts.errorMessage);
    } finally {
      setLoading(false);
    }
  }, [timeslotsApi, texts.errorMessage]);

  /* --- initialise on mount --- */
  useEffect(() => {
    setMounted(true);
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      fetchSlots();
    }
  }, [fetchSlots]);

  /* --- derived --- */
  const availableDates = useMemo(() => {
    const set = new Set<string>();
    slots.forEach((s) => set.add(extractDate(s.start_time)));
    return set;
  }, [slots]);

  const sortedDates = useMemo(() => {
    return Array.from(availableDates).sort();
  }, [availableDates]);

  /* auto-set calendar view to month containing closest available date */
  useEffect(() => {
    if (!mounted || sortedDates.length === 0) return;
    const today = todayString();
    let targetDate = sortedDates[0];
    for (const d of sortedDates) {
      if (d >= today) {
        targetDate = d;
        break;
      }
    }
    const [y, m] = targetDate.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
  }, [mounted, sortedDates]);

  /* auto-select closest available date */
  useEffect(() => {
    if (!mounted || sortedDates.length === 0) return;
    const today = todayString();
    let closest = sortedDates[sortedDates.length - 1];
    for (const d of sortedDates) {
      if (d >= today) {
        closest = d;
        break;
      }
    }
    setSelectedDate(closest);
  }, [mounted, sortedDates]);

  /* --- slots for selected date --- */
  const daySlots = useMemo(() => {
    if (!selectedDate) return [];
    return slots
      .filter((s) => extractDate(s.start_time) === selectedDate)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  }, [slots, selectedDate]);

  /* --- calendar navigation --- */
  const handlePrevMonth = useCallback(() => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }, [viewMonth]);

  const handleNextMonth = useCallback(() => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }, [viewMonth]);

  /* after slots refresh, re-check month */
  useEffect(() => {
    if (!mounted || sortedDates.length === 0) return;
    const currentMonthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    const hasInMonth = sortedDates.some((d) => d.startsWith(currentMonthPrefix));
    if (!hasInMonth) {
      const today = todayString();
      let target = sortedDates[0];
      for (const d of sortedDates) {
        if (d >= today) {
          target = d;
          break;
        }
      }
      const [ny, nm] = target.split('-').map(Number);
      setViewYear(ny);
      setViewMonth(nm - 1);
    }
  }, [mounted, sortedDates, viewYear, viewMonth]);

  /* --- step navigation --- */
  const goToStep = (step: number) => setCurrentStep(step);

  /* validate step 2 */
  const validateForm = useCallback((): boolean => {
    let valid = true;
    if (!customerName.trim()) {
      setNameError(texts.validationNameRequired);
      valid = false;
    } else {
      setNameError('');
    }
    const phone = customerPhone.trim();
    if (!phone) {
      setPhoneError(texts.validationPhoneRequired);
      valid = false;
    } else if (!/^(\+44|0)7\d{9}$|^0[1-9]\d{1,3}\s?\d{3,4}\s?\d{3,4}$/.test(phone.replace(/\s/g, ''))) {
      setPhoneError(texts.validationPhoneInvalid);
      valid = false;
    } else {
      setPhoneError('');
    }
    return valid;
  }, [customerName, customerPhone, texts]);

  /* submit */
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateForm() || !selectedSlot) return;

      setSubmitting(true);
      setSubmitError(null);

      try {
        const body: Record<string, string> = {
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          start_time: selectedSlot.start_time,
          end_time: selectedSlot.end_time,
        };

        const trimmedNotes = notes.trim();
        if (trimmedNotes) {
          body.notes = JSON.stringify({
            text: trimmedNotes,
            extensions: {},
          });
        }

        const res = await fetch(appointmentsApi, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || `HTTP ${res.status}`);
        }

        setSubmitSuccess(true);
        /* reset form */
        setCustomerName('');
        setCustomerPhone('');
        setNotes('');
        setNameError('');
        setPhoneError('');
        setSelectedSlot(null);
        setCurrentStep(0);
        /* re-fetch slots */
        await fetchSlots();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : texts.errorMessage;
        setSubmitError(msg);
      } finally {
        setSubmitting(false);
      }
    },
    [
      validateForm,
      selectedSlot,
      customerName,
      customerPhone,
      notes,
      appointmentsApi,
      texts,
      fetchSlots,
    ]
  );

  /* modify time: back to step 1, keep form */
  const handleModifyTime = useCallback(() => {
    setSelectedSlot(null);
    setCurrentStep(1);
  }, []);

  /* --- render: not mounted yet (SSR safe) --- */
  if (!mounted) {
    return (
      <div style={containerStyle} className="w-full max-w-lg mx-auto bg-background-50 border border-background-200 rounded-lg p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-background-200 rounded w-2/3" />
          <div className="h-4 bg-background-200 rounded w-1/2" />
          <div className="h-32 bg-background-200 rounded" />
        </div>
      </div>
    );
  }

  /* --- render: error --- */
  if (error) {
    return (
      <div style={containerStyle} className="w-full max-w-lg mx-auto bg-background-50 border border-background-200 rounded-lg p-6 text-center">
        <p className="text-sm text-accent-600 mb-3">{error}</p>
        <button
          type="button"
          onClick={fetchSlots}
          className="inline-flex items-center px-4 py-2 text-sm font-semibold bg-primary-500 text-background-50 rounded-md hover:bg-primary-600 transition-colors cursor-pointer whitespace-nowrap"
        >
          Retry
        </button>
      </div>
    );
  }

  /* --- render: loading --- */
  if (loading) {
    return (
      <div style={containerStyle} className="w-full max-w-lg mx-auto bg-background-50 border border-background-200 rounded-lg p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-background-200 rounded w-2/3" />
          <div className="h-4 bg-background-200 rounded w-1/2" />
          <div className="h-32 bg-background-200 rounded" />
        </div>
      </div>
    );
  }

  /* --- render: no slots --- */
  if (slots.length === 0) {
    return (
      <div style={containerStyle} className="w-full max-w-lg mx-auto bg-background-50 border border-background-200 rounded-lg p-6 text-center">
        <p className="text-sm text-foreground-600">{texts.noSlotsAvailable}</p>
      </div>
    );
  }

  /* --- render: main --- */
  return (
    <div style={containerStyle} className="w-full max-w-lg mx-auto bg-background-50 border border-background-200 rounded-lg p-5 md:p-6">
      {/* step indicator */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {[0, 1, 2].map((step) => {
          const isActive = currentStep === step;
          const isDone = currentStep > step;
          let circleClass =
            'w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors';
          if (isDone) {
            circleClass += ' bg-primary-500 text-background-50';
          } else if (isActive) {
            circleClass += ' bg-primary-500 text-background-50';
          } else {
            circleClass += ' bg-background-200 text-foreground-500';
          }

          const labels = [texts.stepDate, texts.stepTime, texts.stepReview];

          return (
            <div key={step} className="flex items-center gap-1.5">
              <div className={circleClass}>
                {isDone ? (
                  <i className="ri-check-line text-sm" aria-hidden="true"></i>
                ) : (
                  step + 1
                )}
              </div>
              <span
                className={`text-xs font-medium hidden sm:inline ${
                  isActive ? 'text-foreground-900' : 'text-foreground-400'
                }`}
              >
                {labels[step]}
              </span>
              {step < 2 && (
                <div
                  className={`w-6 h-0.5 hidden sm:block ${
                    isDone ? 'bg-primary-500' : 'bg-background-200'
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* success banner */}
      {submitSuccess && (
        <div className="mb-4 p-3 bg-primary-50 border border-primary-200 rounded-md flex items-center gap-2">
          <i className="ri-check-line text-primary-600 text-base" aria-hidden="true"></i>
          <span className="text-sm text-primary-800">{texts.successMessage}</span>
        </div>
      )}

      {/* STEP 0: date selection */}
      {currentStep === 0 && (
        <div>
          <h3 className="text-base font-semibold text-foreground-900 mb-4">{texts.selectDate}</h3>
          <CalendarGrid
            year={viewYear}
            month={viewMonth}
            availableDates={availableDates}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            texts={texts}
          />
          <div className="mt-5">
            <button
              type="button"
              disabled={!selectedDate}
              onClick={() => {
                setSelectedSlot(null);
                setCurrentStep(1);
              }}
              className="w-full inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 rounded-md hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              {texts.selectTime}
            </button>
          </div>
        </div>
      )}

      {/* STEP 1: time slot selection */}
      {currentStep === 1 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-foreground-900">{texts.selectTime}</h3>
            <button
              type="button"
              onClick={() => setCurrentStep(0)}
              className="text-xs text-foreground-500 hover:text-foreground-800 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>
              {texts.stepDate}
            </button>
          </div>

          <p className="text-sm text-foreground-600 mb-3">
            {selectedDate}
          </p>

          {daySlots.length === 0 ? (
            <p className="text-sm text-foreground-500 py-6 text-center">{texts.noSlotsAvailable}</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {daySlots.map((slot) => {
                const isSel = selectedSlot?.start_time === slot.start_time;
                return (
                  <button
                    key={slot.start_time}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-md border text-sm transition-colors cursor-pointer ${
                      isSel
                        ? 'border-primary-400 bg-primary-50 text-primary-700 font-medium'
                        : 'border-background-200 hover:border-background-300 hover:bg-background-50 text-foreground-700'
                    }`}
                  >
                    <span>
                      {extractTime(slot.start_time)} – {extractTime(slot.end_time)}
                    </span>
                    {isSel && (
                      <i className="ri-check-line text-primary-500" aria-hidden="true"></i>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-5">
            <button
              type="button"
              disabled={!selectedSlot}
              onClick={() => setCurrentStep(2)}
              className="w-full inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 rounded-md hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              {texts.reviewAndSubmit}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: review + form + submit */}
      {currentStep === 2 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-foreground-900">{texts.reviewAndSubmit}</h3>
          </div>

          {/* review: selected time */}
          <div className="mb-5 p-4 bg-background-100 border border-background-200 rounded-md">
            <h4 className="text-xs font-semibold text-foreground-500 uppercase tracking-wider mb-2">
              {texts.selectedDateTime}
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-foreground-500 text-xs">{texts.dateLabel}</span>
                <p className="text-foreground-900 font-medium">
                  {selectedDate}
                </p>
              </div>
              <div>
                <span className="text-foreground-500 text-xs">{texts.startTimeLabel}</span>
                <p className="text-foreground-900 font-medium">
                  {selectedSlot ? extractTime(selectedSlot.start_time) : '—'}
                </p>
              </div>
              <div>
                <span className="text-foreground-500 text-xs">{texts.endTimeLabel}</span>
                <p className="text-foreground-900 font-medium">
                  {selectedSlot ? extractTime(selectedSlot.end_time) : '—'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleModifyTime}
              className="mt-3 inline-flex items-center text-xs text-primary-600 hover:text-primary-700 font-medium cursor-pointer whitespace-nowrap"
            >
              <i className="ri-pencil-line mr-1" aria-hidden="true"></i>
              {texts.modifyTime}
            </button>
          </div>

          {/* form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="bc-customer-name"
                  className="text-sm font-medium text-foreground-800 flex items-center gap-1"
                >
                  {texts.customerName}
                  <span className="text-accent-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="bc-customer-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  required
                  className={`w-full mt-1.5 bg-background-50 border rounded-md text-sm text-foreground-900 px-3 py-2.5 placeholder:text-foreground-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                    nameError
                      ? 'border-accent-400 focus:ring-accent-300 focus:border-accent-500'
                      : 'border-background-300 focus:ring-primary-300 focus:border-primary-400'
                  }`}
                  placeholder="John Smith"
                />
                {nameError && (
                  <p className="text-xs text-accent-600 mt-1 flex items-center gap-1" role="alert">
                    <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
                    {nameError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bc-customer-phone"
                  className="text-sm font-medium text-foreground-800 flex items-center gap-1"
                >
                  {texts.customerPhone}
                  <span className="text-accent-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="bc-customer-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (phoneError) setPhoneError('');
                  }}
                  required
                  className={`w-full mt-1.5 bg-background-50 border rounded-md text-sm text-foreground-900 px-3 py-2.5 placeholder:text-foreground-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                    phoneError
                      ? 'border-accent-400 focus:ring-accent-300 focus:border-accent-500'
                      : 'border-background-300 focus:ring-primary-300 focus:border-primary-400'
                  }`}
                  placeholder="07123 456789"
                />
                {phoneError && (
                  <p className="text-xs text-accent-600 mt-1 flex items-center gap-1" role="alert">
                    <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
                    {phoneError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bc-notes"
                  className="text-sm font-medium text-foreground-800"
                >
                  {texts.notes}
                </label>
                <textarea
                  id="bc-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full mt-1.5 bg-background-50 border border-background-300 rounded-md text-sm text-foreground-900 px-3 py-2.5 placeholder:text-foreground-400 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 resize-none"
                  placeholder={texts.notesPlaceholder}
                />
              </div>
            </div>

            {submitError && (
              <div className="mt-4 p-3 bg-accent-50 border border-accent-200 rounded-md flex items-center gap-2">
                <i className="ri-error-warning-line text-accent-500 text-base" aria-hidden="true"></i>
                <span className="text-sm text-accent-700">{submitError}</span>
              </div>
            )}

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-foreground-600 border border-background-300 rounded-md hover:bg-background-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-arrow-left-line mr-1.5" aria-hidden="true"></i>
                {texts.stepTime}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 rounded-md hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                {submitting ? texts.submitting : texts.submit}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}