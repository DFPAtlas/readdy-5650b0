// Phase 7K — Reminder data client functions
import { supabase } from '@/lib/supabase';
import type { VehicleReminderCycleExtended, ReminderRuleExtended, ReminderRuleStep, DeclinedWorkFollowUp, ReminderCampaign, CampaignDetail, CampaignRecipient, CustomerPreferencesData, PreferenceUpdateResult, ReminderOpsData, DueItemType, DueSource, DuePriority, DueConfidence } from '@/types/reminders';

async function callEdgeFunction(fnName: string, body: Record<string, unknown>) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/${fnName}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok || json.code !== 'OK') throw new Error(json.message || `Failed: ${fnName}`);
  return json.data;
}

async function callEdgePublic(fnName: string, body: Record<string, unknown>) {
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/${fnName}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok || json.code !== 'OK') throw new Error(json.message || `Failed: ${fnName}`);
  return json.data;
}

// ---- Extended Reminder Rules (with steps) ----

export async function listReminderRulesExtended(garageId: string): Promise<ReminderRuleExtended[]> {
  return callEdgeFunction('manage-reminders', { action: 'list_rules', garageId });
}

export async function createReminderRuleExtended(garageId: string, fields: Record<string, unknown>): Promise<any> {
  return callEdgeFunction('manage-reminders', { action: 'create_rule', garageId, ...fields });
}

export async function updateReminderRuleExtended(garageId: string, ruleId: string, updates: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'update_rule', garageId, ruleId, ...updates });
}

export async function deleteReminderRule(garageId: string, ruleId: string): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'delete_rule', garageId, ruleId });
}

// ---- Rule Steps ----

export async function listRuleSteps(garageId: string, ruleId?: string): Promise<ReminderRuleStep[]> {
  return callEdgeFunction('manage-reminders', { action: 'list_rule_steps', garageId, ruleId });
}

export async function createRuleStep(garageId: string, fields: Record<string, unknown>): Promise<ReminderRuleStep> {
  return callEdgeFunction('manage-reminders', { action: 'create_rule_step', garageId, ...fields });
}

export async function updateRuleStep(garageId: string, stepId: string, updates: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'update_rule_step', garageId, stepId, ...updates });
}

export async function deleteRuleStep(garageId: string, stepId: string): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'delete_rule_step', garageId, stepId });
}

// ---- Extended Vehicle Reminder Cycles ----

export async function listReminderCyclesExtended(garageId: string, filters?: {
  status?: string; type?: string; dueSource?: string; priority?: string; branchId?: string; search?: string;
}): Promise<VehicleReminderCycleExtended[]> {
  return callEdgeFunction('manage-reminders', { action: 'list_cycles', garageId, ...(filters || {}) });
}

export async function createDueItem(garageId: string, fields: {
  vehicleId: string; reminderType: DueItemType; targetDate?: string; targetMileage?: number;
  dueSource?: DueSource; priority?: DuePriority; customerDescription?: string; internalNotes?: string; branchId?: string;
}): Promise<any> {
  return callEdgeFunction('manage-reminders', { action: 'create_due_item', garageId, ...fields });
}

export async function resolveDueDateConflict(garageId: string, cycleId: string, chosenDate: string, chosenSource: DueSource, resolution: string): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'resolve_due_date_conflict', garageId, cycleId, chosenDate, chosenSource, resolution });
}

// ---- Declined Work Follow-Ups ----

export async function listDeclinedFollowUps(garageId: string, filters?: { status?: string; priority?: string }): Promise<DeclinedWorkFollowUp[]> {
  return callEdgeFunction('manage-reminders', { action: 'list_declined_follow_ups', garageId, ...(filters || {}) });
}

export async function createDeclinedFollowUp(garageId: string, fields: Record<string, unknown>): Promise<DeclinedWorkFollowUp> {
  return callEdgeFunction('manage-reminders', { action: 'create_declined_follow_up', garageId, ...fields });
}

export async function updateDeclinedFollowUp(garageId: string, followUpId: string, updates: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'update_declined_follow_up', garageId, followUpId, ...updates });
}

// ---- Campaigns ----

export async function listReminderCampaigns(garageId: string, status?: string): Promise<ReminderCampaign[]> {
  return callEdgeFunction('manage-reminders', { action: 'list_campaigns', garageId, status });
}

export async function createReminderCampaign(garageId: string, fields: Record<string, unknown>): Promise<ReminderCampaign> {
  return callEdgeFunction('manage-reminders', { action: 'create_campaign', garageId, ...fields });
}

export async function getCampaignDetail(garageId: string, campaignId: string): Promise<CampaignDetail> {
  return callEdgeFunction('manage-reminders', { action: 'get_campaign_detail', garageId, campaignId });
}

export async function updateReminderCampaign(garageId: string, campaignId: string, updates: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'update_campaign', garageId, campaignId, ...updates });
}

export async function approveReminderCampaign(garageId: string, campaignId: string): Promise<{ status: string; eligibleCount: number }> {
  return callEdgeFunction('manage-reminders', { action: 'approve_campaign', garageId, campaignId });
}

export async function queueReminderCampaign(garageId: string, campaignId: string): Promise<{ status: string; queued: number }> {
  return callEdgeFunction('manage-reminders', { action: 'queue_campaign', garageId, campaignId });
}

export async function cancelReminderCampaign(garageId: string, campaignId: string): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'cancel_campaign', garageId, campaignId });
}

// ---- Preferences & Tokens ----

export async function generatePreferenceToken(garageId: string, customerId: string, scope?: string): Promise<{ token: string }> {
  return callEdgeFunction('manage-reminders', { action: 'generate_preference_token', garageId, customerId, scope });
}

export async function validatePreferenceToken(rawToken: string): Promise<{ valid: boolean; reason?: string; token?: { garageId: string; customerId: string; scope: string } }> {
  return callEdgePublic('manage-reminders', { action: 'validate_preference_token', rawToken });
}

export async function getCustomerPreferences(garageId: string, customerId: string): Promise<CustomerPreferencesData> {
  return callEdgePublic('manage-reminders', { action: 'get_preferences', garageId, customerId });
}

export async function updateCustomerPreferences(garageId: string, customerId: string, prefs: {
  emailServiceUpdates?: boolean; smsServiceUpdates?: boolean; emailMarketing?: boolean; smsMarketing?: boolean;
}): Promise<PreferenceUpdateResult> {
  return callEdgePublic('manage-reminders', { action: 'update_preferences', garageId, customerId, ...prefs });
}

// ---- Templates ----

export async function listReminderTemplates(garageId: string, templateType?: string): Promise<any[]> {
  return callEdgeFunction('manage-reminders', { action: 'list_templates', garageId, templateType });
}

export async function createReminderTemplate(garageId: string, fields: Record<string, unknown>): Promise<any> {
  return callEdgeFunction('manage-reminders', { action: 'create_template', garageId, ...fields });
}

export async function updateReminderTemplate(garageId: string, templateId: string, updates: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'update_template', garageId, templateId, ...updates });
}

// ---- Admin Ops ----

export async function getReminderOps(): Promise<ReminderOpsData> {
  return callEdgeFunction('manage-reminders', { action: 'get_reminder_ops' });
}

export async function pauseReminderSystem(): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'pause_reminder_system' });
}

export async function resumeReminderSystem(): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'resume_reminder_system' });
}

export async function getQueueHealth(): Promise<{ queued: number; processing: number; failed24h: number }> {
  return callEdgeFunction('manage-reminders', { action: 'get_queue_health' });
}