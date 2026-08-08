import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getReceptionistKnowledge, saveKnowledgeEntry, archiveKnowledgeEntry } from '@/lib/dataClient';
import type { ReceptionistKnowledgeEntry } from '@/types';
import { KNOWLEDGE_CATEGORY_LABELS } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const CATEGORIES = ['services','hours','location','parking','mot','courtesy_cars','collection_delivery','payments','warranty','faq','not_offered','escalation','other'] as const;

export default function ReceptionistKnowledge() {
  const [entries, setEntries] = useState<ReceptionistKnowledgeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<ReceptionistKnowledgeEntry | null>(null);
  const [form, setForm] = useState({ category: 'faq' as string, title: '', approvedContent: '', status: 'draft' as string });

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getReceptionistKnowledge();
        setEntries(data);
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function openNew() {
    setEditing(null);
    setForm({ category: 'faq', title: '', approvedContent: '', status: 'draft' });
    setShowModal(true);
  }

  function openEdit(entry: ReceptionistKnowledgeEntry) {
    setEditing(entry);
    setForm({ category: entry.category, title: entry.title, approvedContent: entry.approvedContent, status: entry.status });
    setShowModal(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveKnowledgeEntry({
        id: editing?.id,
        category: form.category,
        title: form.title,
        approved_content: form.approvedContent,
        status: form.status,
        version: editing ? (editing.version + 1) : 1,
      });
      setShowModal(false);
      const data = await getReceptionistKnowledge();
      setEntries(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(id: string) {
    try {
      await archiveKnowledgeEntry(id);
      const data = await getReceptionistKnowledge();
      setEntries(data);
    } catch (err: any) {
      setError(err.message);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const approvedEntries = entries.filter((e) => e.status === 'approved');
  const draftEntries = entries.filter((e) => e.status !== 'approved' && e.status !== 'archived');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Knowledge Base</h1>
          <p className="text-sm text-foreground-600 mt-1">Manage what the AI receptionist can answer</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard/receptionist" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
            <i className="ri-arrow-left-line mr-1"></i>Dashboard
          </Link>
          <button onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors whitespace-nowrap">
            <i className="ri-add-line"></i>Add Entry
          </button>
        </div>
      </div>

      {/* Approved Entries */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-foreground-950 font-heading flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          Approved ({approvedEntries.length})
        </h2>
        {approvedEntries.length === 0 ? (
          <div className="bg-background-50 border border-background-200 rounded-xl p-8 text-center">
            <i className="ri-book-open-line text-3xl text-foreground-300 mb-3 block"></i>
            <p className="text-foreground-500 text-sm">No approved knowledge entries yet</p>
            <p className="text-foreground-400 text-xs mt-1">The AI will only use approved entries to answer questions</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {approvedEntries.map((entry) => (
              <KnowledgeCard key={entry.id} entry={entry} onEdit={() => openEdit(entry)} onArchive={() => handleArchive(entry.id)} />
            ))}
          </div>
        )}
      </div>

      {/* Drafts */}
      {draftEntries.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-foreground-950 font-heading flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Drafts & Pending ({draftEntries.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draftEntries.map((entry) => (
              <KnowledgeCard key={entry.id} entry={entry} onEdit={() => openEdit(entry)} onArchive={() => handleArchive(entry.id)} />
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-background-50 rounded-xl border border-background-200 w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-foreground-950 font-heading mb-4">{editing ? 'Edit Entry' : 'New Knowledge Entry'}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground-700 mb-1">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{KNOWLEDGE_CATEGORY_LABELS[c]}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground-700 mb-1">Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300" placeholder="e.g. MOT Test Information" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground-700 mb-1">Content</label>
                <textarea value={form.approvedContent} onChange={(e) => setForm({ ...form, approvedContent: e.target.value })} rows={5} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" placeholder="Write the approved content the AI can use to answer customer questions..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground-700 mb-1">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300">
                  <option value="draft">Draft</option>
                  <option value="pending_review">Pending Review</option>
                  <option value="approved">Approved</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium rounded-md border border-background-200 text-foreground-700 hover:bg-background-100 transition-colors whitespace-nowrap">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.title || !form.approvedContent} className="px-4 py-2 text-sm font-medium rounded-md bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap">
                {saving ? 'Saving...' : 'Save Entry'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KnowledgeCard({ entry, onEdit, onArchive }: { entry: ReceptionistKnowledgeEntry; onEdit: () => void; onArchive: () => void }) {
  return (
    <div className="bg-background-50 border border-background-200 rounded-xl p-4 hover:border-background-300 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-secondary-50 text-secondary-700">{KNOWLEDGE_CATEGORY_LABELS[entry.category]}</span>
            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${entry.status === 'approved' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>{entry.status.replace('_', ' ')}</span>
          </div>
          <h4 className="text-sm font-semibold text-foreground-950">{entry.title}</h4>
          <p className="text-xs text-foreground-500 mt-1 line-clamp-2">{entry.approvedContent}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={onEdit} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-100 text-foreground-400 hover:text-foreground-700 transition-colors" title="Edit">
            <i className="ri-edit-line text-sm"></i>
          </button>
          <button onClick={onArchive} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-100 text-foreground-400 hover:text-red-600 transition-colors" title="Archive">
            <i className="ri-archive-line text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  );
}