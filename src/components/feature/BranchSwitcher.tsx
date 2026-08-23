import { useState, useRef, useEffect } from 'react';
import { useBranch } from '@/contexts/BranchContext';
import { BRANCH_STATUS_LABELS } from '@/types/branch';

export default function BranchSwitcher() {
  const { currentBranchId, availableBranches, currentGroup, switchBranch, loading } = useBranch();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (loading || availableBranches.length === 0) return null;

  const current = availableBranches.find((b) => b.garageId === currentBranchId);

  const filtered = search.trim()
    ? availableBranches.filter((b) =>
        b.displayName.toLowerCase().includes(search.toLowerCase()) ||
        b.branchCode.toLowerCase().includes(search.toLowerCase())
      )
    : availableBranches;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-background-200 hover:border-background-300 bg-background-50 transition-colors cursor-pointer"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Current branch: ${current?.displayName || 'Select branch'}`}
      >
        <i className="ri-store-2-line text-sm text-foreground-600"></i>
        <span className="text-sm font-medium text-foreground-800 max-w-[140px] truncate">
          {current?.displayName || 'Select Branch'}
        </span>
        {current?.isHeadOffice && (
          <span className="px-1.5 py-0.5 bg-primary-100 text-primary-700 rounded text-[10px] font-medium leading-none">HQ</span>
        )}
        <i className={`ri-arrow-down-s-line text-xs text-foreground-500 transition-transform ${open ? 'rotate-180' : ''}`}></i>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-72 bg-background-50 border border-background-200 rounded-lg shadow-lg z-50 overflow-hidden">
          {currentGroup && (
            <div className="px-4 py-2.5 border-b border-background-200 bg-background-100/50">
              <p className="text-xs font-medium text-foreground-700">{currentGroup.name}</p>
              <p className="text-[11px] text-foreground-500">{availableBranches.length} branch{availableBranches.length !== 1 ? 'es' : ''}</p>
            </div>
          )}

          {availableBranches.length > 8 && (
            <div className="px-3 py-2 border-b border-background-200">
              <div className="relative">
                <i className="ri-search-line absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-foreground-400"></i>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-7 pr-3 py-1.5 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-800 placeholder:text-foreground-400"
                  placeholder="Search branches..."
                />
              </div>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto py-1" role="listbox">
            {filtered.map((branch) => (
              <button
                key={branch.garageId}
                onClick={() => {
                  switchBranch(branch.garageId);
                  setOpen(false);
                  setSearch('');
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer ${
                  branch.garageId === currentBranchId ? 'bg-primary-50 text-primary-700' : 'text-foreground-700'
                }`}
                role="option"
                aria-selected={branch.garageId === currentBranchId}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  branch.isHeadOffice ? 'bg-primary-100' : 'bg-secondary-100'
                }`}>
                  <i className={`text-sm ${branch.isHeadOffice ? 'ri-building-2-line text-primary-600' : 'ri-store-2-line text-secondary-600'}`}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{branch.displayName}</p>
                  <p className="text-[11px] text-foreground-500 truncate">{branch.garageName || branch.branchCode}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {branch.isHeadOffice && (
                    <span className="px-1.5 py-0.5 bg-primary-100 text-primary-700 rounded text-[10px] font-medium">HQ</span>
                  )}
                  {branch.status !== 'active' && (
                    <span className="px-1.5 py-0.5 bg-background-200 text-foreground-600 rounded text-[10px] font-medium">
                      {BRANCH_STATUS_LABELS[branch.status]}
                    </span>
                  )}
                  {branch.garageId === currentBranchId && (
                    <i className="ri-check-line text-primary-600 text-sm"></i>
                  )}
                </div>
              </button>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-foreground-500">No branches match your search.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}