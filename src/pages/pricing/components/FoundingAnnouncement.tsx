import { Link } from 'react-router-dom';

export default function FoundingAnnouncement() {
  return (
    <div className="bg-background-100 border-b border-background-200/70">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 py-2">
        <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-foreground-600">
          <i className="ri-star-fill text-accent-500 text-xs" aria-hidden="true"></i>
          <span>
            <span className="font-semibold text-foreground-800">Founding Programme:</span>{' '}
            <span className="text-foreground-500">60-day free pilot + Workshop at £69/mo for 12 months. Limited to 20 garages.</span>
          </span>
          <Link
            to="/founding-application"
            className="font-semibold text-primary-600 hover:text-primary-700 underline underline-offset-2 decoration-primary-300 hover:decoration-primary-600 transition-colors ml-1 whitespace-nowrap"
          >
            Apply now
          </Link>
        </div>
      </div>
    </div>
  );
}