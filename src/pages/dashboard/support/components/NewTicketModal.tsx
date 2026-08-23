import { useState, type FormEvent } from 'react';
import { createSupportTicket } from '@/lib/dataClientSupport';
import {
  SUPPORT_CATEGORIES,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_PRIORITIES,
  SUPPORT_PRIORITY_LABELS,
} from '@/types/support';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export default function NewTicketModal({ onClose, onCreated }: Props) {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('normal');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!subject.trim() || !message.trim()) {
      setError('Please provide a subject and a description.');
      return;
    }
    setSubmitting(true);
    try {
      await createSupportTicket({
        subject: subject.trim(),
        message: message.trim(),
        category,
        priority,
      });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-lg bg-background-50 rounded-lg border border-background-200 p-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-heading text-lg font-bold text-foreground-950">New support ticket</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-500 hover:bg-background-100 cursor-pointer"
            aria-label="Close"
          >
            <i className="ri-close-line text-lg" aria-hidden="true" />
          </button>
        </div>
        <p className="text-sm text-foreground-500 mb-5">
          Tell us what you need help with and our team will get back to you.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
              placeholder="Short summary of your issue"
              className="w-full px-3 py-2 text-sm rounded-md border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-400"
              >
                {SUPPORT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{SUPPORT_CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-400"
              >
                {SUPPORT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>{SUPPORT_PRIORITY_LABELS[p]}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Description</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={10000}
              rows={5}
              placeholder="Describe the issue in as much detail as you can..."
              className="w-full px-3 py-2 text-sm rounded-md border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-400 resize-y"
            />
          </div>

          {error && (
            <p className="text-sm text-accent-600">{error}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-md text-foreground-600 hover:bg-background-100 whitespace-nowrap cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {submitting && <i className="ri-loader-4-line animate-spin" aria-hidden="true" />}
              {submitting ? 'Submitting…' : 'Submit ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}