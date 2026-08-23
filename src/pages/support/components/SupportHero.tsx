import { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';

interface SupportHeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const quickLinks = [
  { label: 'Account access', href: '#account-access', icon: 'ri-lock-line' },
  { label: 'Founding programme', href: '#founding-programme', icon: 'ri-rocket-line' },
  { label: 'Billing and payments', href: '#support-cards', icon: 'ri-bank-card-line' },
  { label: 'Privacy and security', href: '#privacy-security', icon: 'ri-shield-keyhole-line' },
  { label: 'Contact support', href: '#contact-form', icon: 'ri-mail-send-line' },
];

export default function SupportHero({ searchQuery, onSearchChange }: SupportHeroProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section className="relative w-full overflow-hidden bg-background-50">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/20 via-background-50 to-accent-50/20" />
      <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600 bg-accent-50 px-3 py-1 rounded-full mb-5">
            GarageFlow Support
          </span>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
            How can we help?
          </h1>
          <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-xl mx-auto leading-relaxed">
            Find answers, check the service status or contact the GarageFlow team about your
            account, founding access or product questions.
          </p>

          <div className="mt-8 max-w-lg mx-auto relative">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <i className="ri-search-line text-foreground-400 text-lg"></i>
              </div>
              <input
                ref={inputRef}
                type="text"
                id="support-search"
                aria-label="Search support topics"
                placeholder="Try 'reset password', 'invoice' or 'founding access'"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-xl placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow shadow-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                  aria-label="Clear search"
                >
                  <i className="ri-close-circle-fill text-foreground-400 hover:text-foreground-600 text-lg transition-colors"></i>
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-foreground-400">
              Press <kbd className="px-1.5 py-0.5 text-[11px] bg-background-100 border border-background-200 rounded font-mono">Ctrl K</kbd> to focus search
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {quickLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-foreground-700 bg-background-50 border border-background-200 rounded-full hover:text-foreground-950 hover:border-background-300 hover:bg-background-100 transition-colors whitespace-nowrap"
              >
                <i className={`${link.icon} text-base`} aria-hidden="true"></i>
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}