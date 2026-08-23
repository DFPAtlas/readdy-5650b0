import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-primary-600 text-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 flex items-center justify-center gap-3 py-2.5 text-sm">
        <span className="hidden sm:inline text-primary-100">
          Built for independent UK garages — join the early access programme.
        </span>
        <span className="sm:hidden text-primary-100 text-xs">
          Early access for UK garages
        </span>
        <Link
          to="/founding-application"
          className="text-xs font-semibold bg-background-50/15 hover:bg-background-50/25 text-background-50 px-3 py-1 rounded-full transition-colors whitespace-nowrap"
        >
          Apply for Founding Access
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="flex-shrink-0 text-primary-300 hover:text-background-50 transition-colors ml-1"
          aria-label="Dismiss announcement"
        >
          <i className="ri-close-line"></i>
        </button>
      </div>
    </div>
  );
}