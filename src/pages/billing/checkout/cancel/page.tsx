import { Link } from 'react-router-dom';

export default function BillingCheckoutCancel() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
      <div className="max-w-md w-full bg-background-50 border border-background-200 rounded-lg p-8 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-background-200 flex items-center justify-center">
          <i className="ri-close-line text-2xl text-foreground-500"></i>
        </div>
        <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Checkout Cancelled</h1>
        <p className="text-sm text-foreground-600 mb-6">
          Your subscription checkout was not completed. No charges have been made. 
          Your existing plan and access remain unchanged.
        </p>
        <div className="flex flex-col gap-3">
          <Link to="/dashboard/settings/billing" className="inline-block w-full px-6 py-2.5 text-sm font-medium bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer">
            Back to Billing
          </Link>
          <Link to="/pricing" className="inline-block w-full px-6 py-2.5 text-sm font-medium border border-background-300 rounded-lg hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">
            View Plans
          </Link>
        </div>
      </div>
    </div>
  );
}