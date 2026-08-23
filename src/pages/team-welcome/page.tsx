import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { GARAGE_ROLE_LABELS, GARAGE_ROLE_SUMMARIES } from '@/types';
import type { GarageRole } from '@/types';

export default function TeamWelcomePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const role = (searchParams.get('role') || 'technician') as GarageRole;
  const garageName = searchParams.get('garage') || 'your garage';
  const invitedName = searchParams.get('name') || '';

  const [displayName, setDisplayName] = useState(invitedName || user?.name || '');
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  const handleEnter = () => {
    setEntered(true);
    // Route based on role
    const routes: Record<string, string> = {
      owner: '/dashboard',
      manager: '/dashboard',
      service_advisor: '/dashboard',
      technician: '/dashboard/technician',
      reception: '/dashboard/workshop/bookings',
      accountant: '/dashboard/reports',
      read_only: '/dashboard/reports',
    };
    setTimeout(() => {
      navigate(routes[role] || '/dashboard', { replace: true });
    }, 800);
  };

  const roleName = GARAGE_ROLE_LABELS[role];
  const roleSummary = GARAGE_ROLE_SUMMARIES[role];

  if (entered) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
        <div className="text-center">
          <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-green-50 mx-auto mb-4">
            <i className="ri-rocket-line text-2xl text-green-600"></i>
          </div>
          <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Entering GarageFlow...</h1>
          <p className="text-sm text-foreground-500">Taking you to your workspace.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4 py-10">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-primary-50 mx-auto mb-4">
            <i className="ri-hand-heart-line text-2xl text-primary-600"></i>
          </div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Welcome to GarageFlow!</h1>
          <p className="text-sm text-foreground-500 mt-2">
            You&apos;re now part of <strong className="text-foreground-700">{garageName}</strong>.
          </p>
        </div>

        <div className="bg-background-50 border border-background-200 rounded-xl p-6">
          <div className="p-4 bg-primary-50 rounded-lg mb-6">
            <p className="text-sm font-semibold text-primary-700 mb-1">Your Role: {roleName}</p>
            <p className="text-xs text-primary-600">{roleSummary}</p>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label htmlFor="welcome-name" className="block text-sm font-medium text-foreground-700 mb-1">Display name</label>
              <input
                id="welcome-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-300"
              />
            </div>
            <div>
              <label htmlFor="welcome-phone" className="block text-sm font-medium text-foreground-700 mb-1">Telephone <span className="text-foreground-400">(optional)</span></label>
              <input
                id="welcome-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-300"
                placeholder="+44 7123 456789"
              />
            </div>
            <div>
              <label htmlFor="welcome-job" className="block text-sm font-medium text-foreground-700 mb-1">Job title</label>
              <input
                id="welcome-job"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-300"
                placeholder="e.g. Senior Technician"
              />
            </div>
          </div>

          <button
            onClick={handleEnter}
            className="w-full px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap"
          >
            Enter GarageFlow
          </button>
        </div>
      </div>
    </div>
  );
}