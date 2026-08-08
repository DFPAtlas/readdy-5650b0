import { Link } from 'react-router-dom';

export default function FoundingAnnouncement() {
  return (
    <div className="bg-accent-50 border-y border-accent-200">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm md:text-base font-bold text-accent-800 font-heading">
              Founding Garage Programme
            </h2>
            <p className="text-sm text-accent-700 mt-1">
              The first 20 garages receive a 60-day free pilot and GarageFlow Workshop for £69/month for their first 12 months.
            </p>
            <p className="text-xs text-accent-600 mt-1.5">
              No card required for the pilot. Includes onboarding, basic data import and direct access to the GarageFlow team.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-700 bg-accent-100 px-2.5 py-1 rounded-full whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-500" aria-hidden="true"></span>
              Limited to 20 founding garages
            </span>
            <Link
              to="/founding-application"
              className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-background-50 bg-accent-600 hover:bg-accent-700 rounded-lg transition-colors whitespace-nowrap"
            >
              Apply for Founding Access
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}