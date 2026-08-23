import { supabase } from '@/lib/supabase';
import type { SupportTicket, SupportTicketMessage } from '@/types/support';

async function callSupport(fnName: string, body: Record<string, unknown>) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/${fnName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok || json.code !== 'OK') throw new Error(json.message || `Failed: ${fnName}`);
  return json.data;
}

export async function listMyTickets(): Promise<SupportTicket[]> {
  return callSupport('manage-support-tickets', { action: 'list_mine' });
}

export async function createSupportTicket(input: {
  subject: string;
  message: string;
  category: string;
  priority: string;
}): Promise<SupportTicket> {
  return callSupport('manage-support-tickets', { action: 'create', ...input });
}

export async function getSupportTicket(ticketId: string): Promise<{
  ticket: SupportTicket;
  messages: SupportTicketMessage[];
}> {
  return callSupport('manage-support-tickets', { action: 'get', ticketId });
}

export async function replySupportTicket(ticketId: string, message: string): Promise<SupportTicketMessage> {
  return callSupport('manage-support-tickets', { action: 'reply', ticketId, message });
}

export async function listAllSupportTickets(filters?: { status?: string; search?: string }): Promise<SupportTicket[]> {
  return callSupport('manage-support-tickets', { action: 'list_all', ...(filters || {}) });
}

export async function updateSupportTicketStatus(ticketId: string, status: string): Promise<void> {
  await callSupport('manage-support-tickets', { action: 'update_status', ticketId, status });
}

export async function assignSupportTicket(ticketId: string, assignedTo?: string): Promise<void> {
  await callSupport('manage-support-tickets', { action: 'assign', ticketId, assigned_to: assignedTo });
}

// Internal staff reply (optionally an internal note)
export async function staffReplySupportTicket(
  ticketId: string,
  message: string,
  isInternalNote: boolean,
): Promise<SupportTicketMessage> {
  return callSupport('manage-support-tickets', { action: 'reply', ticketId, message, is_internal_note: isInternalNote });
}