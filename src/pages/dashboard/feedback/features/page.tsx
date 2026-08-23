import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { ROADMAP_STATUS_LABELS, ROADMAP_STATUS_COLORS, FEATURE_AREAS } from '@/types/help';
import type { RoadmapStatus } from '@/types/help';
import Modal from '@/components/feature/Modal';

interface FeatureRow {
  id: string;
  title: string;
  public_summary: string | null;
  product_area: string | null;
  supporter_count: number;
  roadmap_status: RoadmapStatus;
  target_release: string | null;
  created_at: string;
  user_has_supported: boolean;
}

export default function FeatureRequestBoard() {
  const [features, setFeatures] = useState<FeatureRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newArea, setNewArea] = useState('');
  const [submittingNew, setSubmittingNew] = useState(false);
  const [newError, setNewError] = useState('');
  const [garageId, setGarageId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const loadFeatures = useCallback(async () => {
    setLoading(true);
    try {
      const session = await supabase.auth.getSession();
      const uid = session.data.session?.user?.id;
      if (!uid) { setError('Please sign in.'); setLoading(false); return; }
      setUserId(uid);

      const { data: member } = await supabase
        .from('garage_members')
        .select('garage_id')
        .eq('user_id', uid)
        .eq('status', 'active')
        .single();
      if (!member?.garage_id) { setError('No active garage membership.'); setLoading(false); return; }
      setGarageId(member.garage_id);

      const { data: fr, error: fErr } = await supabase
        .from('feature_requests')
        .select('id, title, public_summary, product_area, supporter_count, roadmap_status, target_release, created_at')
        .order('supporter_count', { ascending: false });

      if (fErr) throw fErr;

      // Get user's supported requests
      const { data: supports } = await supabase
        .from('feature_request_supporters')
        .select('feature_request_id')
        .eq('garage_id', member.garage_id);

      const supportedSet = new Set((supports || []).map(s => s.feature_request_id));

      setFeatures((fr || []).map(f => ({
        ...f,
        user_has_supported: supportedSet.has(f.id),
      })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadFeatures(); }, [loadFeatures]);

  const handleToggleSupport = useCallback(async (featureId: string, currentlySupported: boolean) => {
    if (!garageId || !userId) return;

    if (currentlySupported) {
      await supabase
        .from('feature_request_supporters')
        .delete()
        .eq('feature_request_id', featureId)
        .eq('garage_id', garageId);
    } else {
      await supabase
        .from('feature_request_supporters')
        .insert({
          feature_request_id: featureId,
          garage_id: garageId,
          user_id: userId,
        });
    }
    loadFeatures();
  }, [garageId, userId, loadFeatures]);

  const handleCreateFeature = useCallback(async () => {
    if (!newTitle.trim()) { setNewError('Please enter a title.'); return; }
    setSubmittingNew(true);
    setNewError('');

    try {
      // Check for likely duplicates
      const { data: existing } = await supabase
        .from('feature_requests')
        .select('id, title')
        .ilike('title', `%${newTitle.trim()}%`)
        .limit(3);

      if (existing && existing.length > 0) {
        setNewError(`Similar requests already exist: "${existing.map(e => e.title).join('", "')}". Please support those instead of creating a duplicate.`);
        setSubmittingNew(false);
        return;
      }

      const { error: insErr } = await supabase
        .from('feature_requests')
        .insert({
          title: newTitle.trim(),
          public_summary: newSummary.trim() || null,
          product_area: newArea || null,
          requesting_garage_count: 1,
          supporter_count: 1,
          roadmap_status: 'submitted',
          submitted_by_garage_id: garageId,
          submitted_by_user_id: userId,
        });

      if (insErr) throw insErr;

      setShowNewForm(false);
      setNewTitle('');
      setNewSummary('');
      setNewArea('');
      loadFeatures();
    } catch (err) {
      setNewError(err instanceof Error ? err.message : 'Failed to create');
    } finally {
      setSubmittingNew(false);
    }
  }, [newTitle, newSummary, newArea, garageId, userId, loadFeatures]);

  const filtered = useMemo(() => {
    return features.filter(f => {
      const matchStatus = statusFilter === 'all' || f.roadmap_status === statusFilter;
      const matchArea = areaFilter === 'all' || f.product_area === areaFilter;
      const matchSearch = !searchText || f.title.toLowerCase().includes(searchText.toLowerCase()) || (f.public_summary || '').toLowerCase().includes(searchText.toLowerCase());
      return matchStatus && matchArea && matchSearch;
    });
  }, [features, statusFilter, areaFilter, searchText]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: features.length };
    features.forEach(f => { counts[f.roadmap_status] = (counts[f.roadmap_status] || 0) + 1; });
    return counts;
  }, [features]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
        <span className="ml-2 text-sm text-foreground-500">Loading feature requests...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-red-600 mb-4">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer">Try Again</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <Link to="/dashboard/feedback" className="text-xs text-foreground-400 hover:text-foreground-600 transition-colors inline-flex items-center gap-1">
            <i className="ri-arrow-left-line" /> Feedback Centre
          </Link>
          <h1 className="font-heading text-2xl font-bold text-foreground-950 mt-1">Feature Requests</h1>
          <p className="text-sm text-foreground-500 mt-1">Suggest and support features to shape GarageFlow.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-accent-500 text-background-50 rounded-lg text-sm font-medium hover:bg-accent-600 cursor-pointer transition-colors whitespace-nowrap"
        >
          <i className="ri-add-line" /> Suggest Feature
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm" />
        <input
          type="text"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          placeholder="Search feature requests..."
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
        />
      </div>

      {/* Status tabs */}
      <div className="flex items-center gap-1 bg-background-100 rounded-full px-1 py-1 overflow-x-auto">
        {[{ key: 'all', label: 'All' }, ...Object.entries(ROADMAP_STATUS_LABELS).map(([k, v]) => ({ key: k, label: v }))].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
              statusFilter === tab.key ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'
            }`}
          >
            {tab.label} ({statusCounts[tab.key] || 0})
          </button>
        ))}
      </div>

      {/* Area filter */}
      <select
        value={areaFilter}
        onChange={e => setAreaFilter(e.target.value)}
        className="px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
      >
        <option value="all">All Areas</option>
        {FEATURE_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
      </select>

      {/* Feature list */}
      {filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-xl p-12 text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
            <i className="ri-lightbulb-line text-foreground-400 text-3xl" />
          </div>
          <p className="text-sm text-foreground-500">No feature requests match your filters.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(fr => (
            <div key={fr.id} className="bg-background-50 border border-background-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground-900 text-sm">{fr.title}</p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${ROADMAP_STATUS_COLORS[fr.roadmap_status]}`}>
                      {ROADMAP_STATUS_LABELS[fr.roadmap_status]}
                    </span>
                  </div>
                  {fr.public_summary && <p className="text-sm text-foreground-500 mt-0.5">{fr.public_summary}</p>}
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-foreground-400">
                    {fr.product_area && <span><i className="ri-price-tag-3-line mr-0.5" />{fr.product_area}</span>}
                    {fr.target_release && <span><i className="ri-rocket-line mr-0.5" />Target: {fr.target_release}</span>}
                    <span>{new Date(fr.created_at).toLocaleDateString('en-GB')}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSupport(fr.id, fr.user_has_supported)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    fr.user_has_supported
                      ? 'bg-accent-500 text-background-50'
                      : 'bg-background-100 text-foreground-600 hover:bg-background-200'
                  }`}
                >
                  <i className={`${fr.user_has_supported ? 'ri-thumb-up-fill' : 'ri-thumb-up-line'}`} />
                  {fr.supporter_count}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-foreground-400 text-center">
        Support counts help us prioritise but do not guarantee delivery. Features are reviewed by the GarageFlow product team.
      </p>

      {/* New feature request modal */}
      <Modal
        open={showNewForm}
        onClose={() => { setShowNewForm(false); setNewError(''); }}
        title="Suggest a Feature"
        size="md"
        footer={
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setShowNewForm(false)} className="px-4 py-2 text-sm text-foreground-600 border border-background-200 rounded-lg hover:bg-background-50 cursor-pointer transition-colors">Cancel</button>
            <button type="button" onClick={handleCreateFeature} disabled={submittingNew} className="px-4 py-2 bg-accent-500 text-background-50 rounded-lg text-sm font-medium hover:bg-accent-600 disabled:opacity-40 cursor-pointer transition-colors">
              {submittingNew ? 'Submitting...' : 'Suggest Feature'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-foreground-500">We will check for similar existing requests before creating yours. Your garage will automatically support the suggestion.</p>

          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Title *</label>
            <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Brief description of the feature" className="w-full px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" maxLength={200} />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">What problem would this solve?</label>
            <textarea value={newSummary} onChange={e => setNewSummary(e.target.value)} placeholder="Describe the use case and benefit..." rows={3} className="w-full px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400 resize-none" maxLength={1000} />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Product area</label>
            <select value={newArea} onChange={e => setNewArea(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400">
              <option value="">Select area...</option>
              {FEATURE_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          {newError && <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800">{newError}</div>}
        </div>
      </Modal>
    </div>
  );
}