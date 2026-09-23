// Data client abstraction layer — Supabase backend.
//
// Every function here is async and returns plain domain objects.
// All queries filter by garageId server-side to enforce multi-tenant isolation.

import { supabase } from '@/lib/supabase';
import type { Garage, User, GarageMember, Vehicle, Customer, Job, WorkshopBooking, WorkshopBookingEvent, GarageClosure, BookingStatus, JobTask, JobLabourEntry, JobNote, JobAttachment, JobStatusEvent, InspectionTemplate, InspectionTemplateItem, JobInspection, JobInspectionResponse, JobFinding, Quote, QuoteLineItem, QuoteCustomerDecision, QuoteEvent, CustomerQuoteData, Part, StockBalance, StockMovement, StockLocation, Supplier, SupplierPart, JobPart, PurchaseOrder, PurchaseOrderLine, Invoice, InvoiceLineItem, Payment, PaymentAllocation, CreditNote, CreditNoteLineItem, InvoiceEvent, InvoiceSummary, GaragePaymentAccount, CustomerInvoiceData, CustomerPortalUser, CustomerPortalInvitation, PortalData, PortalInviteResult, ReminderRule, VehicleReminderCycle, ReminderRun, CommunicationTemplate, CommunicationQueue, CommunicationDelivery, CustomerCommunicationPreference, CommunicationSuppression, AIReceptionistSettings, GarageEntitlement, GaragePhoneNumber, CallSession, CallDetailData, ReceptionistEscalation, ReceptionistKnowledgeEntry, AIUsageLedgerEntry, ReceptionistDashboardData, SimulationResult } from '@/types';
import type { NetworkDashboardData, NetworkDiaryData, NetworkReportsData, NetworkCustomerSearchResult, NetworkVehicleSearchResult, GarageOrganisation, OrganisationLocation, OrganisationMembership, OrganisationMemberLocation, LocationReferral, StockTransfer, OrganisationCustomerLink, OrganisationVehicleLink } from '@/types/network';
import type { FleetAccount, FleetContact, FleetDriver, FleetVehicle, FleetServiceAgreement, FleetAuthorisationRequest, FleetDefectReport, FleetStatement, FleetStatementItem, FleetPortalInvitation, FleetPortalMembership, FleetDashboardData, FleetPortalDashboardData, FleetCostCentre, FleetAuthorisationRule, FleetPurchaseOrder, FleetCreditSummary, FleetReportData } from '@/types/fleet';
import type { AccountingConnection, AccountingMapping, AccountingContactLink, AccountingRecordLink, AccountingSyncJob, AccountingSyncItem, SyncPreviewData, ProviderCardStatus, ReconciliationResult, ProviderAccount, ProviderTaxRate, ProviderContact, SyncCentreFilters, ReconciliationIssue, ReconciliationSeverity, SyncAttempt, InitialSyncPreview, AccountingHealthData, AdminConnectionSummary } from '@/types/accounting';
import type { RiskAssessment, RiskAssessmentHazard, COSHHSubstance, COSHHLocationAssignment, WorkshopEquipment, EquipmentInspection, EquipmentInspectionItem, DailyWorkshopCheck, DailyCheckItem, TrainingType, StaffTrainingRecord, EquipmentAuthorisation, SafetyIncident, SafetyIncidentPerson, SafetyIncidentEvent, SafetyIncidentEvidence, SafetyAction, SafetyDocument, EmergencyInfo, SafetyDashboardData, SafetyAuditEvent } from '@/types/safety';
import type { ApiKey, ApiKeyCreateResponse, WebhookEndpoint, WebhookEndpointCreateResponse, WebhookEvent, WebhookDelivery, IntegrationHealthData } from '@/types/integration';
import type { AIProviderConfig, AIConversation, AIMessage, AIDraft, AIKnowledgeDocument, AIUsageRecord, AIUsageSummary, AILimits, AIAdminHealth } from '@/types/aiAssistant';
import type { ReleaseVersion, UATTestCase, UATTestRun, UATTestResult, ReleaseIssue, ReleaseGate, ReleaseDecisionRecord, ReleaseDashboardData } from '@/types/release';
import type { OperationsDashboardData, PublicStatusData, ServiceComponent, ServiceHealthCheck, PlatformIncident, MaintenanceWindow, BackupRecord, RestoreDrill, OperationalRunbook, ProviderKillSwitch, BackgroundJob, IncidentUpdate } from '@/types/operations';
import type { TechWorkspaceData, TechJobWorkspace, TechInspectionDetail, TechTemplateData, CustomerInspectionReport, TechActivityType, InspectionCondition } from '@/types/techWorkspace';

// ---- Helpers ----

function uid() {
  return crypto.randomUUID();
}

function toCamelGarage(row: Record<string, any>): Garage {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    address: row.address ?? undefined,
    phone: row.phone ?? undefined,
    createdAt: row.created_at,
  };
}

function toCamelUser(row: Record<string, any>): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    garageId: row.garage_id ?? null,
  };
}

function toCamelGarageMember(row: Record<string, any>): GarageMember {
  return {
    id: row.id,
    garageId: row.garage_id,
    userId: row.user_id,
    role: row.role,
    invitedAt: row.invited_at,
    joinedAt: row.joined_at ?? null,
  };
}

function toCamelVehicle(row: Record<string, any>): Vehicle {
  return {
    id: row.id,
    garageId: row.garage_id,
    customerId: row.customer_id,
    registration: row.registration,
    make: row.make ?? undefined,
    model: row.model ?? undefined,
    engineSize: row.engine_size ?? undefined,
    motDueDate: row.mot_due_date ?? undefined,
    createdAt: row.created_at,
  };
}

function toCamelCustomer(row: Record<string, any>): Customer {
  return {
    id: row.id,
    garageId: row.garage_id,
    name: row.name,
    email: row.email ?? undefined,
    phone: row.phone ?? undefined,
    createdAt: row.created_at,
  };
}

function toCamelJob(row: Record<string, any>): Job {
  return {
    id: row.id, garageId: row.garage_id, vehicleId: row.vehicle_id, customerId: row.customer_id,
    title: row.title, status: row.status,
    scheduledFor: row.scheduled_for ?? undefined,
    partsCostPence: row.parts_cost_pence ?? 0, labourCostPence: row.labour_cost_pence ?? 0,
    invoiceAmountPence: row.invoice_amount_pence ?? 0, createdAt: row.created_at,
    jobNumber: row.job_number, bookingId: row.booking_id,
    customerReportedIssue: row.customer_reported_issue,
    diagnosisSummary: row.diagnosis_summary, internalSummary: row.internal_summary,
    priority: row.priority, currentMileage: row.current_mileage,
    bayId: row.bay_id, leadTechnicianMemberId: row.lead_technician_member_id,
    startedAt: row.started_at, pausedAt: row.paused_at,
    readyAt: row.ready_at, completedAt: row.completed_at,
    cancelledAt: row.cancelled_at, cancellationReason: row.cancellation_reason,
    createdByUserId: row.created_by_user_id, updatedByUserId: row.updated_by_user_id,
    updatedAt: row.updated_at,
    customerName: row.customers?.name, vehicleRegistration: row.vehicles?.registration,
    vehicleMake: row.vehicles?.make, vehicleModel: row.vehicles?.model,
    leadTechName: row.lead_tech?.display_name,
  };
}

// ---- Workshop Booking Helpers ----

function toCamelWorkshopBooking(row: Record<string, any>): WorkshopBooking {
  return {
    id: row.id, garageId: row.garage_id, customerId: row.customer_id, vehicleId: row.vehicle_id,
    title: row.title, serviceType: row.service_type, customerDescription: row.customer_description,
    internalNotes: row.internal_notes, status: row.status, priority: row.priority,
    startsAt: row.starts_at, endsAt: row.ends_at, durationMinutes: row.duration_minutes,
    bayId: row.bay_id, leadTechnicianMemberId: row.lead_technician_member_id,
    additionalTechnicianMemberId: row.additional_technician_member_id,
    waitingCustomer: row.waiting_customer, courtesyCarRequested: row.courtesy_car_requested,
    collectionRequired: row.collection_required, diagnosisAuthorised: row.diagnosis_authorised,
    source: row.source, createdByUserId: row.created_by_user_id, updatedByUserId: row.updated_by_user_id,
    confirmedAt: row.confirmed_at, arrivedAt: row.arrived_at, completedAt: row.completed_at,
    cancelledAt: row.cancelled_at, cancellationReason: row.cancellation_reason,
    jobId: row.job_id, createdAt: row.created_at, updatedAt: row.updated_at,
    customerName: row.customer_name ?? row.customers?.name,
    customerPhone: row.customer_phone ?? row.customers?.phone,
    vehicleRegistration: row.vehicle_registration ?? row.vehicles?.registration,
    vehicleMake: row.vehicle_make ?? row.vehicles?.make,
    vehicleModel: row.vehicle_model ?? row.vehicles?.model,
    leadTechName: row.lead_tech_name ?? row.lead_tech?.display_name,
  };
}

// ---- Auth ----
// Authentication is now handled by Supabase Auth via AuthContext.
// The old email-only login, localStorage session, and direct-insert signup
// have been removed. Use supabase.auth for all authentication operations.

// ---- Garage-scoped reads ----

export async function listStaff(garageId: string): Promise<User[]> {
  const { data, error } = await supabase
    .from('garage_members')
    .select('user_id, garage_id, role, display_name')
    .eq('garage_id', garageId)
    .eq('status', 'active');

  if (error) throw new Error('Failed to list staff: ' + error.message);
  return (data ?? []).map((row: any) => ({
    id: row.user_id,
    email: '',
    name: row.display_name || '',
    role: row.role === 'owner' ? 'owner' : row.role === 'manager' ? 'manager' : 'staff',
    garageId: row.garage_id,
  }));
}

export async function listVehicles(garageId: string): Promise<Vehicle[]> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('garage_id', garageId);

  if (error) throw new Error('Failed to list vehicles: ' + error.message);
  return (data ?? []).map(toCamelVehicle);
}

export async function listCustomers(garageId: string): Promise<Customer[]> {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('garage_id', garageId);

  if (error) throw new Error('Failed to list customers: ' + error.message);
  return (data ?? []).map(toCamelCustomer);
}

export async function listJobs(garageId: string): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('garage_id', garageId);

  if (error) throw new Error('Failed to list jobs: ' + error.message);
  return (data ?? []).map(toCamelJob);
}

export async function listGarageMembers(garageId: string): Promise<GarageMember[]> {
  const { data, error } = await supabase.from('garage_members').select('*').eq('garage_id', garageId);
  if (error) throw new Error('Failed to list members: ' + error.message);
  return (data ?? []).map((r: any) => ({
    id: r.id, garageId: r.garage_id, userId: r.user_id, role: r.role,
    status: r.status, displayName: r.display_name, jobTitle: r.job_title,
    phone: r.phone, invitedAt: r.invited_at, joinedAt: r.joined_at,
    suspendedAt: r.suspended_at, suspendedByUserId: r.suspended_by_user_id,
    suspensionReason: r.suspension_reason, removedAt: r.removed_at,
    removedByUserId: r.removed_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at,
  }));
}

export async function createCustomer(
  garageId: string,
  input: { name: string; email?: string; phone?: string }
): Promise<Customer> {
  const customerId = uid();
  const now = new Date().toISOString();

  const row = {
    id: customerId,
    garage_id: garageId,
    name: input.name,
    email: input.email ?? null,
    phone: input.phone ?? null,
    created_at: now,
  };

  const { error } = await supabase.from('customers').insert(row);
  if (error) throw new Error('Failed to create customer: ' + error.message);

  return toCamelCustomer(row);
}

export async function createVehicle(
  garageId: string,
  input: { customerId: string; registration: string; make?: string; model?: string }
): Promise<Vehicle> {
  const vehicleId = uid();
  const now = new Date().toISOString();

  const row = {
    id: vehicleId,
    garage_id: garageId,
    customer_id: input.customerId,
    registration: input.registration,
    make: input.make ?? null,
    model: input.model ?? null,
    created_at: now,
  };

  const { error } = await supabase.from('vehicles').insert(row);
  if (error) throw new Error('Failed to create vehicle: ' + error.message);

  return toCamelVehicle(row);
}

// ---- Job mutations ----

export async function createJob(
  garageId: string,
  input: { vehicleId: string; customerId: string; title: string; scheduledFor?: string }
): Promise<Job> {
  const jobId = uid();
  const now = new Date().toISOString();

  const row = {
    id: jobId,
    garage_id: garageId,
    vehicle_id: input.vehicleId,
    customer_id: input.customerId,
    title: input.title,
    status: 'booked',
    scheduled_for: input.scheduledFor ?? null,
    created_at: now,
  };

  const { error } = await supabase.from('jobs').insert(row);
  if (error) throw new Error('Failed to create job: ' + error.message);

  return toCamelJob(row);
}

export async function updateJobStatus(
  jobId: string,
  newStatus: Job['status'],
  garageId: string
): Promise<Job> {
  const { data, error } = await supabase
    .from('jobs')
    .update({ status: newStatus })
    .eq('id', jobId)
    .eq('garage_id', garageId)
    .select()
    .single();

  if (error) throw new Error('Failed to update job status: ' + error.message);
  if (!data) throw new Error('Job not found or access denied.');

  return toCamelJob(data);
}

export async function updateJobSchedule(
  jobId: string,
  newDate: string,
  garageId: string
): Promise<Job> {
  const { data, error } = await supabase
    .from('jobs')
    .update({ scheduled_for: newDate })
    .eq('id', jobId)
    .eq('garage_id', garageId)
    .select()
    .single();

  if (error) throw new Error('Failed to update job schedule: ' + error.message);
  if (!data) throw new Error('Job not found or access denied.');

  return toCamelJob(data);
}

export async function updateJobCosts(
  jobId: string,
  garageId: string,
  costs: { partsCostPence?: number; labourCostPence?: number; invoiceAmountPence?: number }
): Promise<Job> {
  const updates: Record<string, any> = {};
  if (costs.partsCostPence !== undefined) updates.parts_cost_pence = costs.partsCostPence;
  if (costs.labourCostPence !== undefined) updates.labour_cost_pence = costs.labourCostPence;
  if (costs.invoiceAmountPence !== undefined) updates.invoice_amount_pence = costs.invoiceAmountPence;

  const { data, error } = await supabase
    .from('jobs')
    .update(updates)
    .eq('id', jobId)
    .eq('garage_id', garageId)
    .select()
    .single();

  if (error) throw new Error('Failed to update job costs: ' + error.message);
  if (!data) throw new Error('Job not found or access denied.');

  return toCamelJob(data);
}

// ---- Workshop Booking Operations ----

export async function listWorkshopBookings(
  garageId: string,
  filters?: { status?: string; dateFrom?: string; dateTo?: string; bayId?: number; technicianId?: string; serviceType?: string; priority?: string; search?: string }
): Promise<WorkshopBooking[]> {
  let q = supabase.from('workshop_bookings')
    .select('*, customers(name,phone), vehicles(registration,make,model), lead_tech:garage_members!workshop_bookings_lead_technician_member_id_fkey(display_name)')
    .eq('garage_id', garageId);
  if (filters?.status) q = q.eq('status', filters.status);
  if (filters?.dateFrom) q = q.gte('starts_at', filters.dateFrom);
  if (filters?.dateTo) q = q.lte('starts_at', filters.dateTo);
  if (filters?.bayId) q = q.eq('bay_id', filters.bayId);
  if (filters?.technicianId) q = q.eq('lead_technician_member_id', filters.technicianId);
  if (filters?.serviceType) q = q.eq('service_type', filters.serviceType);
  if (filters?.priority) q = q.eq('priority', filters.priority);
  q = q.order('starts_at', { ascending: true });
  const { data, error } = await q;
  if (error) throw new Error('Failed to list bookings: ' + error.message);
  return (data ?? []).map(toCamelWorkshopBooking);
}

export async function getWorkshopBooking(garageId: string, bookingId: string): Promise<WorkshopBooking | null> {
  const { data, error } = await supabase.from('workshop_bookings')
    .select('*, customers(name,phone), vehicles(registration,make,model), lead_tech:garage_members!workshop_bookings_lead_technician_member_id_fkey(display_name)')
    .eq('garage_id', garageId).eq('id', bookingId).maybeSingle();
  if (error) throw new Error('Failed to get booking: ' + error.message);
  return data ? toCamelWorkshopBooking(data) : null;
}

export async function createWorkshopBooking(input: {
  customerId: string; vehicleId?: string; title: string; serviceType: string;
  startsAt: string; endsAt: string; durationMinutes: number;
  status?: string; priority?: string; bayId?: number;
  leadTechnicianMemberId?: string; additionalTechnicianMemberId?: string;
  customerDescription?: string; internalNotes?: string;
  waitingCustomer?: boolean; courtesyCarRequested?: boolean;
  collectionRequired?: boolean; diagnosisAuthorised?: boolean;
  source?: string;
}): Promise<{ bookingId: string; status: string }> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/create-workshop-booking`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(input),
  });
  const body = await res.json();
  if (!res.ok || body.code !== 'OK') throw new Error(body.message || 'Failed to create booking');
  return body.data;
}

export async function updateWorkshopBooking(input: {
  bookingId: string; title?: string; serviceType?: string; startsAt?: string; endsAt?: string;
  durationMinutes?: number; bayId?: number; leadTechnicianMemberId?: string;
  additionalTechnicianMemberId?: string; customerDescription?: string;
  internalNotes?: string; priority?: string; waitingCustomer?: boolean;
  courtesyCarRequested?: boolean; collectionRequired?: boolean; diagnosisAuthorised?: boolean;
}): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/update-workshop-booking`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(input),
  });
  const body = await res.json();
  if (!res.ok || body.code !== 'OK') throw new Error(body.message || 'Failed to update booking');
}

export async function cancelWorkshopBooking(bookingId: string, reason: string): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/cancel-workshop-booking`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ bookingId, reason }),
  });
  const body = await res.json();
  if (!res.ok || body.code !== 'OK') throw new Error(body.message || 'Failed to cancel booking');
}

export async function manageBookingStatus(bookingId: string, newStatus: string, reason?: string): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-booking-status`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ bookingId, newStatus, reason }),
  });
  const body = await res.json();
  if (!res.ok || body.code !== 'OK') throw new Error(body.message || 'Failed to change status');
}

export async function listWorkshopBookingEvents(garageId: string, bookingId: string): Promise<WorkshopBookingEvent[]> {
  const { data, error } = await supabase.from('workshop_booking_events')
    .select('*').eq('garage_id', garageId).eq('booking_id', bookingId).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list events: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, bookingId: r.booking_id, actorUserId: r.actor_user_id, eventType: r.event_type, fromStatus: r.from_status, toStatus: r.to_status, safeMetadata: r.safe_metadata, createdAt: r.created_at }));
}

export async function listGarageClosures(garageId: string): Promise<GarageClosure[]> {
  const { data, error } = await supabase.from('garage_closures')
    .select('*').eq('garage_id', garageId).order('starts_at', { ascending: true });
  if (error) throw new Error('Failed to list closures: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, title: r.title, startsAt: r.starts_at, endsAt: r.ends_at, closureType: r.closure_type, notes: r.notes, createdByUserId: r.created_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at }));
}

export async function createGarageClosure(garageId: string, input: { title: string; startsAt: string; endsAt: string; closureType: string; notes?: string }): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const now = new Date().toISOString();
  const { error } = await supabase.from('garage_closures').insert({
    garage_id: garageId, title: input.title, starts_at: input.startsAt, ends_at: input.endsAt,
    closure_type: input.closureType, notes: input.notes ?? null, created_by_user_id: session.user.id,
    created_at: now, updated_at: now,
  });
  if (error) throw new Error('Failed to create closure: ' + error.message);
}

// ---- Digital Job Card Operations ----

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

export async function listJobsDetailed(garageId: string): Promise<Job[]> {
  const { data, error } = await supabase.from('jobs')
    .select('*, customers(name), vehicles(registration,make,model), lead_tech:garage_members!jobs_lead_technician_member_id_fkey(display_name)')
    .eq('garage_id', garageId).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list jobs: ' + error.message);
  return (data ?? []).map(toCamelJob);
}

export async function getJobDetailed(garageId: string, jobId: string): Promise<Job | null> {
  const { data, error } = await supabase.from('jobs')
    .select('*, customers(name,phone), vehicles(registration,make,model,year,fuel_type,mot_due_date), lead_tech:garage_members!jobs_lead_technician_member_id_fkey(display_name)')
    .eq('garage_id', garageId).eq('id', jobId).maybeSingle();
  if (error) throw new Error('Failed to get job: ' + error.message);
  return data ? toCamelJob(data) : null;
}

export async function createJobCard(input: {
  bookingId?: string; customerId: string; vehicleId?: string; title: string;
  customerReportedIssue?: string; currentMileage?: number; bayId?: number;
  leadTechnicianMemberId?: string; priority?: string; initialTasks?: { title: string }[];
}): Promise<{ jobId: string; jobNumber: string }> {
  return callEdgeFunction('create-job-card', input);
}

export async function manageJobStatus(jobId: string, action: string, data?: Record<string, unknown>): Promise<any> {
  return callEdgeFunction('manage-job-status', { jobId, action, ...data });
}

export async function manageJobTimer(input: { action: string; jobId: string; taskId?: string; notes?: string; entryId?: string; durationMinutes?: number; correctionReason?: string }): Promise<any> {
  return callEdgeFunction('manage-job-timer', input);
}

export async function manageJobTasks(input: { action: string; jobId: string; taskId?: string; title?: string; description?: string; assignedMemberId?: string; estimatedMinutes?: number; sortOrder?: number; status?: string; reason?: string; taskIds?: string[] }): Promise<any> {
  return callEdgeFunction('manage-job-tasks', input);
}

export async function manageJobInspections(input: { action: string; jobId: string; inspectionId?: string; templateId?: string; responseId?: string; condition?: string; responseText?: string; responseNumber?: number; technicianNote?: string; reason?: string }): Promise<any> {
  return callEdgeFunction('manage-job-inspections', input);
}

export async function manageJobFindings(input: { action: string; jobId: string; findingId?: string; title?: string; description?: string; severity?: string; recommendedAction?: string; inspectionResponseId?: string; status?: string; reason?: string }): Promise<any> {
  return callEdgeFunction('manage-job-findings', input);
}

// ---- Job sub-resource lists ----

export async function listJobTasks(garageId: string, jobId: string): Promise<JobTask[]> {
  const { data, error } = await supabase.from('job_tasks')
    .select('*, assigned:garage_members!job_tasks_assigned_member_id_fkey(display_name)')
    .eq('garage_id', garageId).eq('job_id', jobId).order('sort_order');
  if (error) throw new Error('Failed to list tasks: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, jobId: r.job_id, title: r.title, description: r.description, status: r.status, assignedMemberId: r.assigned_member_id, estimatedMinutes: r.estimated_minutes, sortOrder: r.sort_order, completedAt: r.completed_at, completedByUserId: r.completed_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at, assignedMemberName: r.assigned?.display_name }));
}

export async function listJobLabour(garageId: string, jobId: string): Promise<JobLabourEntry[]> {
  const { data, error } = await supabase.from('job_labour_entries')
    .select('*, member:garage_members!job_labour_entries_member_id_fkey(display_name)')
    .eq('garage_id', garageId).eq('job_id', jobId).order('started_at', { ascending: false });
  if (error) throw new Error('Failed to list labour: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, jobId: r.job_id, taskId: r.task_id, memberId: r.member_id, startedAt: r.started_at, endedAt: r.ended_at, durationMinutes: r.duration_minutes, entryType: r.entry_type, notes: r.notes, correctedAt: r.corrected_at, correctedByUserId: r.corrected_by_user_id, correctionReason: r.correction_reason, createdAt: r.created_at, updatedAt: r.updated_at, memberName: r.member?.display_name }));
}

export async function listJobNotes(garageId: string, jobId: string): Promise<JobNote[]> {
  const { data, error } = await supabase.from('job_notes')
    .select('*').eq('garage_id', garageId).eq('job_id', jobId).is('deleted_at', null).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list notes: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, jobId: r.job_id, authorUserId: r.author_user_id, noteType: r.note_type, body: r.body, customerVisible: r.customer_visible, createdAt: r.created_at, updatedAt: r.updated_at, deletedAt: r.deleted_at, deletedByUserId: r.deleted_by_user_id }));
}

export async function createJobNote(input: { garageId: string; jobId: string; noteType: string; body: string; customerVisible?: boolean; authorUserId: string }): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await supabase.from('job_notes').insert({
    garage_id: input.garageId, job_id: input.jobId, author_user_id: input.authorUserId,
    note_type: input.noteType, body: input.body, customer_visible: input.customerVisible ?? false,
    created_at: now, updated_at: now,
  });
  if (error) throw new Error('Failed to create note: ' + error.message);
}

export async function listJobEvents(garageId: string, jobId: string): Promise<JobStatusEvent[]> {
  const { data, error } = await supabase.from('job_status_events')
    .select('*').eq('garage_id', garageId).eq('job_id', jobId).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list events: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, jobId: r.job_id, actorUserId: r.actor_user_id, eventType: r.event_type, fromStatus: r.from_status, toStatus: r.to_status, safeMetadata: r.safe_metadata, createdAt: r.created_at }));
}

export async function listJobAttachments(garageId: string, jobId: string): Promise<JobAttachment[]> {
  const { data, error } = await supabase.from('job_attachments')
    .select('*').eq('garage_id', garageId).eq('job_id', jobId).is('deleted_at', null).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list attachments: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, jobId: r.job_id, uploadedByUserId: r.uploaded_by_user_id, attachmentType: r.attachment_type, storagePath: r.storage_path, originalFilename: r.original_filename, mimeType: r.mime_type, sizeBytes: r.size_bytes, caption: r.caption, customerVisible: r.customer_visible, createdAt: r.created_at, deletedAt: r.deleted_at }));
}

// ---- Inspection Templates ----

export async function listInspectionTemplates(garageId: string): Promise<InspectionTemplate[]> {
  const { data, error } = await supabase.from('inspection_templates')
    .select('*').eq('garage_id', garageId).eq('is_active', true).order('name');
  if (error) throw new Error('Failed to list templates: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, name: r.name, description: r.description, isActive: r.is_active, isDefault: r.is_default, createdByUserId: r.created_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at }));
}

export async function getInspectionTemplateItems(garageId: string, templateId: string): Promise<InspectionTemplateItem[]> {
  const { data, error } = await supabase.from('inspection_template_items')
    .select('*').eq('garage_id', garageId).eq('template_id', templateId).order('sort_order');
  if (error) throw new Error('Failed to list template items: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, templateId: r.template_id, sectionName: r.section_name, label: r.label, helpText: r.help_text, responseType: r.response_type, isRequired: r.is_required, sortOrder: r.sort_order, createdAt: r.created_at, updatedAt: r.updated_at }));
}

export async function listJobInspections(garageId: string, jobId: string): Promise<JobInspection[]> {
  const { data, error } = await supabase.from('job_inspections')
    .select('*, template:inspection_templates(name)').eq('garage_id', garageId).eq('job_id', jobId).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list inspections: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, jobId: r.job_id, templateId: r.template_id, status: r.status, startedByUserId: r.started_by_user_id, completedByUserId: r.completed_by_user_id, startedAt: r.started_at, completedAt: r.completed_at, createdAt: r.created_at, updatedAt: r.updated_at, templateName: r.template?.name }));
}

export async function listInspectionResponses(garageId: string, inspectionId: string): Promise<JobInspectionResponse[]> {
  const { data, error } = await supabase.from('job_inspection_responses')
    .select('*, item:inspection_template_items(label,section_name,response_type)')
    .eq('garage_id', garageId).eq('inspection_id', inspectionId).order('updated_at', { ascending: false });
  if (error) throw new Error('Failed to list responses: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, inspectionId: r.inspection_id, templateItemId: r.template_item_id, condition: r.condition, responseText: r.response_text, responseNumber: r.response_number, technicianNote: r.technician_note, updatedByUserId: r.updated_by_user_id, updatedAt: r.updated_at, itemLabel: r.item?.label, itemSection: r.item?.section_name, itemResponseType: r.item?.response_type }));
}

export async function listJobFindings(garageId: string, jobId: string): Promise<JobFinding[]> {
  const { data, error } = await supabase.from('job_findings')
    .select('*').eq('garage_id', garageId).eq('job_id', jobId).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list findings: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, jobId: r.job_id, inspectionResponseId: r.inspection_response_id, reportedByUserId: r.reported_by_user_id, title: r.title, description: r.description, severity: r.severity, recommendedAction: r.recommended_action, status: r.status, customerVisible: r.customer_visible, createdAt: r.created_at, updatedAt: r.updated_at }));
}

// ---- Quote Operations ----

function toCamelQuote(row: Record<string, any>): Quote {
  return {
    id: row.id, garageId: row.garage_id, quoteNumber: row.quote_number,
    jobId: row.job_id, customerId: row.customer_id, vehicleId: row.vehicle_id,
    status: row.status, approvalMode: row.approval_mode, title: row.title,
    customerMessage: row.customer_message, internalNotes: row.internal_notes,
    versionNumber: row.version_number, parentQuoteId: row.parent_quote_id,
    currency: row.currency, netTotalMinor: row.net_total_minor,
    vatTotalMinor: row.vat_total_minor, grossTotalMinor: row.gross_total_minor,
    approvedTotalMinor: row.approved_total_minor, depositRequiredMinor: row.deposit_required_minor,
    issuedAt: row.issued_at, expiresAt: row.expires_at, viewedAt: row.viewed_at,
    respondedAt: row.responded_at, createdByUserId: row.created_by_user_id,
    updatedByUserId: row.updated_by_user_id, createdAt: row.created_at, updatedAt: row.updated_at,
    customerName: row.customers?.name, customerEmail: row.customers?.email,
    vehicleRegistration: row.vehicles?.registration, vehicleMake: row.vehicles?.make,
    vehicleModel: row.vehicles?.model, jobNumber: row.jobs?.job_number,
  };
}

function toCamelQuoteLine(row: Record<string, any>): QuoteLineItem {
  return {
    id: row.id, garageId: row.garage_id, quoteId: row.quote_id, findingId: row.finding_id,
    lineType: row.line_type, category: row.category, customerChoice: row.customer_choice,
    description: row.description, quantityMilli: row.quantity_milli, unit: row.unit,
    unitPriceMinor: row.unit_price_minor, vatRateBasisPoints: row.vat_rate_basis_points,
    netTotalMinor: row.net_total_minor, vatTotalMinor: row.vat_total_minor,
    grossTotalMinor: row.gross_total_minor, estimatedMinutes: row.estimated_minutes,
    partNumber: row.part_number, sortOrder: row.sort_order, createdAt: row.created_at,
    updatedAt: row.updated_at, findingTitle: row.finding?.title,
  };
}

export async function listQuotes(garageId: string, filters?: { status?: string; search?: string; jobId?: string }): Promise<Quote[]> {
  let q = supabase.from('quotes')
    .select('*, customers(name,email), vehicles(registration,make,model), jobs(job_number)')
    .eq('garage_id', garageId);
  if (filters?.status) q = q.eq('status', filters.status);
  if (filters?.jobId) q = q.eq('job_id', filters.jobId);
  if (filters?.search) q = q.or(`quote_number.ilike.%${filters.search}%,vehicles(registration.ilike.%${filters.search}%),customers(name.ilike.%${filters.search}%)`);
  q = q.order('created_at', { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error('Failed to list quotes: ' + error.message);
  return (data ?? []).map(toCamelQuote);
}

export async function getQuote(garageId: string, quoteId: string): Promise<Quote | null> {
  const { data, error } = await supabase.from('quotes')
    .select('*, customers(name,email), vehicles(registration,make,model), jobs(job_number)')
    .eq('garage_id', garageId).eq('id', quoteId).maybeSingle();
  if (error) throw new Error('Failed to get quote: ' + error.message);
  return data ? toCamelQuote(data) : null;
}

export async function createQuote(input: {
  garageId: string; jobId?: string; customerId: string; vehicleId: string;
  title: string; approvalMode?: string; customerMessage?: string; internalNotes?: string;
  expiresAt?: string;
}): Promise<{ id: string; quoteNumber: string }> {
  const now = new Date().toISOString();
  const quoteId = crypto.randomUUID();
  const { data: { session } } = await supabase.auth.getSession();

  // Generate quote number server-side style: Q-YYYY-NNNN
  const year = new Date().getFullYear();
  const { data: countData } = await supabase.from('quotes')
    .select('id', { count: 'exact', head: true })
    .eq('garage_id', input.garageId);
  const seq = ((countData?.length ?? 0) + 1).toString().padStart(6, '0');
  const quoteNumber = `Q-${year}-${seq}`;

  const { error } = await supabase.from('quotes').insert({
    id: quoteId, garage_id: input.garageId, quote_number: quoteNumber,
    job_id: input.jobId ?? null, customer_id: input.customerId, vehicle_id: input.vehicleId,
    title: input.title, approval_mode: input.approvalMode ?? 'whole',
    customer_message: input.customerMessage ?? null, internal_notes: input.internalNotes ?? null,
    status: 'draft', version_number: 1, expires_at: input.expiresAt ?? null,
    created_by_user_id: session?.user.id ?? null, created_at: now, updated_at: now,
  });
  if (error) throw new Error('Failed to create quote: ' + error.message);

  // Record event
  await supabase.from('quote_events').insert({
    garage_id: input.garageId, quote_id: quoteId, actor_user_id: session?.user.id ?? null,
    event_type: 'created', safe_metadata: {}, created_at: now,
  });

  return { id: quoteId, quoteNumber };
}

export async function updateQuote(quoteId: string, garageId: string, input: Record<string, any>): Promise<void> {
  const now = new Date().toISOString();
  const { data: { session } } = await supabase.auth.getSession();
  const updates: Record<string, any> = { updated_at: now, updated_by_user_id: session?.user.id ?? null };
  if (input.title !== undefined) updates.title = input.title;
  if (input.customerMessage !== undefined) updates.customer_message = input.customerMessage;
  if (input.internalNotes !== undefined) updates.internal_notes = input.internalNotes;
  if (input.approvalMode !== undefined) updates.approval_mode = input.approvalMode;
  if (input.expiresAt !== undefined) updates.expires_at = input.expiresAt;
  if (input.status !== undefined) updates.status = input.status;
  if (input.customerId !== undefined) updates.customer_id = input.customerId;
  if (input.vehicleId !== undefined) updates.vehicle_id = input.vehicleId;

  const { error } = await supabase.from('quotes').update(updates).eq('id', quoteId).eq('garage_id', garageId);
  if (error) throw new Error('Failed to update quote: ' + error.message);

  await supabase.from('quote_events').insert({
    garage_id: garageId, quote_id: quoteId, actor_user_id: session?.user.id ?? null,
    event_type: 'updated', safe_metadata: {}, created_at: now,
  });
}

export async function cancelQuote(quoteId: string, garageId: string): Promise<void> {
  const now = new Date().toISOString();
  const { data: { session } } = await supabase.auth.getSession();
  const { error } = await supabase.from('quotes').update({
    status: 'cancelled', updated_at: now, updated_by_user_id: session?.user.id ?? null,
  }).eq('id', quoteId).eq('garage_id', garageId);
  if (error) throw new Error('Failed to cancel quote: ' + error.message);
  await supabase.from('quote_events').insert({
    garage_id: garageId, quote_id: quoteId, actor_user_id: session?.user.id ?? null,
    event_type: 'cancelled', safe_metadata: {}, created_at: now,
  });
}

// ---- Quote Line Items ----

export async function listQuoteLines(garageId: string, quoteId: string): Promise<QuoteLineItem[]> {
  const { data, error } = await supabase.from('quote_line_items')
    .select('*, finding:job_findings(title)').eq('garage_id', garageId).eq('quote_id', quoteId).order('sort_order');
  if (error) throw new Error('Failed to list quote lines: ' + error.message);
  return (data ?? []).map(toCamelQuoteLine);
}

export async function addQuoteLine(input: {
  garageId: string; quoteId: string; lineType: string; category?: string; customerChoice?: string;
  description: string; quantityMilli?: number; unit?: string; unitPriceMinor?: number;
  vatRateBasisPoints?: number; estimatedMinutes?: number; partNumber?: string;
  findingId?: string; sortOrder?: number;
}): Promise<QuoteLineItem> {
  const now = new Date().toISOString();
  const lineId = crypto.randomUUID();
  const qty = input.quantityMilli ?? 1000;
  const unitPrice = input.unitPriceMinor ?? 0;
  const vatRate = input.vatRateBasisPoints ?? 2000;
  const lineNet = Math.round((qty / 1000) * unitPrice);
  const lineVat = Math.round(lineNet * vatRate / 10000);
  const lineGross = lineNet + lineVat;

  const { data, error } = await supabase.from('quote_line_items').insert({
    id: lineId, garage_id: input.garageId, quote_id: input.quoteId,
    finding_id: input.findingId ?? null, line_type: input.lineType,
    category: input.category ?? 'required', customer_choice: input.customerChoice ?? 'mandatory',
    description: input.description, quantity_milli: qty, unit: input.unit ?? 'each',
    unit_price_minor: unitPrice, vat_rate_basis_points: vatRate,
    net_total_minor: lineNet, vat_total_minor: lineVat, gross_total_minor: lineGross,
    estimated_minutes: input.estimatedMinutes ?? null, part_number: input.partNumber ?? null,
    sort_order: input.sortOrder ?? 0, created_at: now, updated_at: now,
  }).select('*, finding:job_findings(title)').single();
  if (error) throw new Error('Failed to add line: ' + error.message);
  return toCamelQuoteLine(data);
}

export async function updateQuoteLine(lineId: string, garageId: string, input: Record<string, any>): Promise<void> {
  const now = new Date().toISOString();
  const updates: Record<string, any> = { updated_at: now };
  if (input.description !== undefined) updates.description = input.description;
  if (input.quantityMilli !== undefined) updates.quantity_milli = input.quantityMilli;
  if (input.unit !== undefined) updates.unit = input.unit;
  if (input.unitPriceMinor !== undefined) updates.unit_price_minor = input.unitPriceMinor;
  if (input.vatRateBasisPoints !== undefined) updates.vat_rate_basis_points = input.vatRateBasisPoints;
  if (input.category !== undefined) updates.category = input.category;
  if (input.customerChoice !== undefined) updates.customer_choice = input.customerChoice;
  if (input.estimatedMinutes !== undefined) updates.estimated_minutes = input.estimatedMinutes;
  if (input.partNumber !== undefined) updates.part_number = input.partNumber;
  if (input.sortOrder !== undefined) updates.sort_order = input.sortOrder;

  // Recalculate totals
  if (input.quantityMilli !== undefined || input.unitPriceMinor !== undefined || input.vatRateBasisPoints !== undefined) {
    const { data: line } = await supabase.from('quote_line_items').select('*').eq('id', lineId).eq('garage_id', garageId).single();
    if (line) {
      const qty = (input.quantityMilli ?? line.quantity_milli) / 1000;
      const up = input.unitPriceMinor ?? line.unit_price_minor;
      const vr = input.vatRateBasisPoints ?? line.vat_rate_basis_points;
      updates.net_total_minor = Math.round(qty * up);
      updates.vat_total_minor = Math.round(updates.net_total_minor * vr / 10000);
      updates.gross_total_minor = updates.net_total_minor + updates.vat_total_minor;
    }
  }

  const { error } = await supabase.from('quote_line_items').update(updates).eq('id', lineId).eq('garage_id', garageId);
  if (error) throw new Error('Failed to update line: ' + error.message);
}

export async function deleteQuoteLine(lineId: string, garageId: string): Promise<void> {
  const { error } = await supabase.from('quote_line_items').delete().eq('id', lineId).eq('garage_id', garageId);
  if (error) throw new Error('Failed to delete line: ' + error.message);
}

// ---- Quote Sending and Customer Response ----

export async function sendCustomerQuote(quoteId: string): Promise<{ status: string; quoteNumber: string; grossTotal: number }> {
  return callEdgeFunction('send-customer-quote', { quoteId });
}

export async function validateCustomerQuote(token: string): Promise<CustomerQuoteData> {
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/validate-customer-quote`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  const json = await res.json();
  if (json.code !== 'OK') throw new Error(json.message || 'Failed to validate quote');
  return json.data;
}

export async function respondCustomerQuote(input: {
  token: string; decision: string; customerName: string;
  customerComment?: string; lineDecisions?: { lineId: string; decision: string }[];
}): Promise<{ status: string; approvedTotal: number }> {
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/respond-customer-quote`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const json = await res.json();
  if (json.code !== 'OK') throw new Error(json.message || 'Failed to respond to quote');
  return json.data;
}

// ---- Quote Events and Decisions ----

export async function listQuoteEvents(garageId: string, quoteId: string): Promise<QuoteEvent[]> {
  const { data, error } = await supabase.from('quote_events')
    .select('*').eq('garage_id', garageId).eq('quote_id', quoteId).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list quote events: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, quoteId: r.quote_id, actorUserId: r.actor_user_id, eventType: r.event_type, safeMetadata: r.safe_metadata, createdAt: r.created_at }));
}

export async function listQuoteDecisions(garageId: string, quoteId: string): Promise<QuoteCustomerDecision[]> {
  const { data, error } = await supabase.from('quote_customer_decisions')
    .select('*').eq('garage_id', garageId).eq('quote_id', quoteId).order('decided_at');
  if (error) throw new Error('Failed to list decisions: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, quoteId: r.quote_id, lineItemId: r.line_item_id, decision: r.decision, customerName: r.customer_name, customerComment: r.customer_comment, termsVersion: r.terms_version, decidedAt: r.decided_at, createdAt: r.created_at }));
}

export async function reviseQuote(quoteId: string, garageId: string): Promise<{ id: string; quoteNumber: string }> {
  const now = new Date().toISOString();
  const { data: { session } } = await supabase.auth.getSession();

  // Get original quote
  const { data: original } = await supabase.from('quotes').select('*').eq('id', quoteId).eq('garage_id', garageId).single();
  if (!original) throw new Error('Original quote not found');

  const newId = crypto.randomUUID();
  const year = new Date().getFullYear();
  const { data: countData } = await supabase.from('quotes')
    .select('id', { count: 'exact', head: true }).eq('garage_id', garageId);
  const seq = ((countData?.length ?? 0) + 1).toString().padStart(6, '0');
  const newNumber = `Q-${year}-${seq}`;
  const newVersion = (original.version_number || 1) + 1;

  await supabase.from('quotes').insert({
    id: newId, garage_id: garageId, quote_number: newNumber,
    job_id: original.job_id, customer_id: original.customer_id, vehicle_id: original.vehicle_id,
    title: original.title, approval_mode: original.approval_mode,
    customer_message: original.customer_message, internal_notes: original.internal_notes,
    status: 'draft', version_number: newVersion, parent_quote_id: original.id,
    created_by_user_id: session?.user.id, created_at: now, updated_at: now,
  });

  // Copy line items
  const { data: origLines } = await supabase.from('quote_line_items').select('*').eq('quote_id', quoteId).order('sort_order');
  if (origLines) {
    for (const line of origLines) {
      await supabase.from('quote_line_items').insert({
        id: crypto.randomUUID(), garage_id: garageId, quote_id: newId,
        finding_id: line.finding_id, line_type: line.line_type, category: line.category,
        customer_choice: line.customer_choice, description: line.description,
        quantity_milli: line.quantity_milli, unit: line.unit, unit_price_minor: line.unit_price_minor,
        vat_rate_basis_points: line.vat_rate_basis_points, net_total_minor: line.net_total_minor,
        vat_total_minor: line.vat_total_minor, gross_total_minor: line.gross_total_minor,
        estimated_minutes: line.estimated_minutes, part_number: line.part_number,
        sort_order: line.sort_order, created_at: now, updated_at: now,
      });
    }
  }

  await supabase.from('quote_events').insert({
    garage_id: garageId, quote_id: newId, actor_user_id: session?.user.id,
    event_type: 'revised', safe_metadata: { from_quote_id: original.id, from_quote_number: original.quote_number }, created_at: now,
  });

  return { id: newId, quoteNumber: newNumber };
}

// ---- Parts & Stock Operations ----

export async function listParts(garageId: string, filters?: { search?: string; category?: string; lowStock?: boolean }): Promise<Part[]> {
  let q = supabase.from('parts').select('*, default_supplier:suppliers(name)').eq('garage_id', garageId).eq('is_active', true);
  if (filters?.search) q = q.or(`name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%,barcode.ilike.%${filters.search}%`);
  if (filters?.category) q = q.eq('category', filters.category);
  q = q.order('name');
  const { data, error } = await q;
  if (error) throw new Error('Failed to list parts: ' + error.message);
  return (data ?? []).map((r: any) => ({
    id: r.id, garageId: r.garage_id, sku: r.sku, name: r.name, description: r.description,
    manufacturer: r.manufacturer, manufacturerPartNumber: r.manufacturer_part_number, barcode: r.barcode,
    category: r.category, unit: r.unit, trackStock: r.track_stock, defaultSupplierId: r.default_supplier_id,
    currentCostMinor: r.current_cost_minor, defaultSalePriceMinor: r.default_sale_price_minor,
    vatRateBasisPoints: r.vat_rate_basis_points, reorderLevelMilli: r.reorder_level_milli,
    reorderQuantityMilli: r.reorder_quantity_milli, isActive: r.is_active,
    createdByUserId: r.created_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at,
    defaultSupplierName: r.default_supplier?.name,
  }));
}

export async function getPart(garageId: string, partId: string): Promise<Part | null> {
  const { data, error } = await supabase.from('parts').select('*, default_supplier:suppliers(name)').eq('garage_id', garageId).eq('id', partId).maybeSingle();
  if (error) throw new Error('Failed to get part: ' + error.message);
  if (!data) return null;
  return { id: data.id, garageId: data.garage_id, sku: data.sku, name: data.name, description: data.description, manufacturer: data.manufacturer, manufacturerPartNumber: data.manufacturer_part_number, barcode: data.barcode, category: data.category, unit: data.unit, trackStock: data.track_stock, defaultSupplierId: data.default_supplier_id, currentCostMinor: data.current_cost_minor, defaultSalePriceMinor: data.default_sale_price_minor, vatRateBasisPoints: data.vat_rate_basis_points, reorderLevelMilli: data.reorder_level_milli, reorderQuantityMilli: data.reorder_quantity_milli, isActive: data.is_active, createdByUserId: data.created_by_user_id, createdAt: data.created_at, updatedAt: data.updated_at, defaultSupplierName: data.default_supplier?.name };
}

export async function createPart(input: Record<string, unknown>): Promise<Part> {
  return callEdgeFunction('manage-parts', { action: 'create', ...input });
}

export async function updatePart(partId: string, input: Record<string, unknown>): Promise<Part> {
  return callEdgeFunction('manage-parts', { action: 'update', partId, ...input });
}

export async function searchParts(garageId: string, query: string, category?: string): Promise<Part[]> {
  const { data, error } = await supabase.from('parts').select('*, default_supplier:suppliers(name)').eq('garage_id', garageId).eq('is_active', true).or(`name.ilike.%${query}%,sku.ilike.%${query}%,barcode.ilike.%${query}%`).order('name').limit(30);
  if (error) throw new Error('Failed to search parts: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, sku: r.sku, name: r.name, description: r.description, manufacturer: r.manufacturer, manufacturerPartNumber: r.manufacturer_part_number, barcode: r.barcode, category: r.category, unit: r.unit, trackStock: r.track_stock, defaultSupplierId: r.default_supplier_id, currentCostMinor: r.current_cost_minor, defaultSalePriceMinor: r.default_sale_price_minor, vatRateBasisPoints: r.vat_rate_basis_points, reorderLevelMilli: r.reorder_level_milli, reorderQuantityMilli: r.reorder_quantity_milli, isActive: r.is_active, createdByUserId: r.created_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at, defaultSupplierName: r.default_supplier?.name }));
}

// ---- Stock Operations ----

export async function listStockBalances(garageId: string): Promise<StockBalance[]> {
  const { data, error } = await supabase.from('stock_balances').select('*, part:parts(sku,name,category,unit,reorder_level_milli,reorder_quantity_milli,current_cost_minor,default_sale_price_minor,is_active,track_stock), location:stock_locations(name,location_type), bin:stock_bins(code,name)').eq('garage_id', garageId).order('part(name)');
  if (error) throw new Error('Failed to list stock: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, partId: r.part_id, stockLocationId: r.stock_location_id, stockBinId: r.stock_bin_id, onHandMilli: r.on_hand_milli, reservedMilli: r.reserved_milli, availableMilli: r.available_milli, averageCostMinor: r.average_cost_minor, updatedAt: r.updated_at, partSku: r.part?.sku, partName: r.part?.name, partCategory: r.part?.category, partUnit: r.part?.unit, partReorderLevelMilli: r.part?.reorder_level_milli, partReorderQuantityMilli: r.part?.reorder_quantity_milli, partCurrentCostMinor: r.part?.current_cost_minor, partDefaultSalePriceMinor: r.part?.default_sale_price_minor, partIsActive: r.part?.is_active, partTrackStock: r.part?.track_stock, locationName: r.location?.name, locationType: r.location?.location_type, binCode: r.bin?.code, binName: r.bin?.name }));
}

export async function listStockMovements(garageId: string, partId?: string, jobId?: string): Promise<StockMovement[]> {
  let q = supabase.from('stock_movements').select('*, part:parts(sku,name), location:stock_locations(name)').eq('garage_id', garageId);
  if (partId) q = q.eq('part_id', partId);
  if (jobId) q = q.eq('job_id', jobId);
  q = q.order('created_at', { ascending: false }).limit(100);
  const { data, error } = await q;
  if (error) throw new Error('Failed to list movements: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, partId: r.part_id, stockLocationId: r.stock_location_id, stockBinId: r.stock_bin_id, jobId: r.job_id, purchaseOrderId: r.purchase_order_id, movementType: r.movement_type, quantityMilli: r.quantity_milli, unitCostMinor: r.unit_cost_minor, reference: r.reference, reason: r.reason, actorUserId: r.actor_user_id, createdAt: r.created_at, partSku: r.part?.sku, partName: r.part?.name, locationName: r.location?.name }));
}

export async function listStockLocations(garageId: string): Promise<StockLocation[]> {
  const { data, error } = await supabase.from('stock_locations').select('*, bins:stock_bins(id,code,name,is_active)').eq('garage_id', garageId).eq('is_active', true).order('name');
  if (error) throw new Error('Failed to list locations: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, name: r.name, locationType: r.location_type, isActive: r.is_active, createdAt: r.created_at, updatedAt: r.updated_at, bins: (r.bins ?? []).map((b: any) => ({ id: b.id, garageId: b.garage_id, stockLocationId: b.stock_location_id, code: b.code, name: b.name, isActive: b.is_active, createdAt: b.created_at, updatedAt: b.updated_at })) }));
}

// ---- Supplier Operations ----

export async function listSuppliers(garageId: string): Promise<Supplier[]> {
  const { data, error } = await supabase.from('suppliers').select('*').eq('garage_id', garageId).eq('is_active', true).order('name');
  if (error) throw new Error('Failed to list suppliers: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, name: r.name, accountNumber: r.account_number, contactName: r.contact_name, email: r.email, phone: r.phone, website: r.website, addressLine1: r.address_line1, addressLine2: r.address_line2, city: r.city, postcode: r.postcode, country: r.country, paymentTermsDays: r.payment_terms_days, deliveryNotes: r.delivery_notes, isActive: r.is_active, notes: r.notes, createdAt: r.created_at, updatedAt: r.updated_at }));
}

export async function getSupplier(garageId: string, supplierId: string): Promise<Supplier | null> {
  const { data, error } = await supabase.from('suppliers').select('*').eq('garage_id', garageId).eq('id', supplierId).maybeSingle();
  if (error) throw new Error('Failed to get supplier: ' + error.message);
  if (!data) return null;
  return { id: data.id, garageId: data.garage_id, name: data.name, accountNumber: data.account_number, contactName: data.contact_name, email: data.email, phone: data.phone, website: data.website, addressLine1: data.address_line1, addressLine2: data.address_line2, city: data.city, postcode: data.postcode, country: data.country, paymentTermsDays: data.payment_terms_days, deliveryNotes: data.delivery_notes, isActive: data.is_active, notes: data.notes, createdAt: data.created_at, updatedAt: data.updated_at };
}

export async function createSupplier(garageId: string, input: Record<string, unknown>): Promise<Supplier> {
  const now = new Date().toISOString();
  const supId = crypto.randomUUID();
  const row: Record<string, unknown> = { id: supId, garage_id: garageId, name: input.name, is_active: true, created_at: now, updated_at: now };
  if (input.accountNumber) row.account_number = input.accountNumber;
  if (input.contactName) row.contact_name = input.contactName;
  if (input.email) row.email = input.email;
  if (input.phone) row.phone = input.phone;
  if (input.website) row.website = input.website;
  if (input.addressLine1) row.address_line1 = input.addressLine1;
  if (input.city) row.city = input.city;
  if (input.postcode) row.postcode = input.postcode;
  if (input.paymentTermsDays) row.payment_terms_days = input.paymentTermsDays;
  if (input.deliveryNotes) row.delivery_notes = input.deliveryNotes;
  const { data, error } = await supabase.from('suppliers').insert(row).select().single();
  if (error) throw new Error('Failed to create supplier: ' + error.message);
  return { id: data.id, garageId: data.garage_id, name: data.name, accountNumber: data.account_number, contactName: data.contact_name, email: data.email, phone: data.phone, website: data.website, addressLine1: data.address_line1, addressLine2: data.address_line2, city: data.city, postcode: data.postcode, country: data.country, paymentTermsDays: data.payment_terms_days, deliveryNotes: data.delivery_notes, isActive: data.is_active, notes: data.notes, createdAt: data.created_at, updatedAt: data.updated_at };
}

// ---- Supplier Parts ----

export async function listSupplierParts(garageId: string, supplierId?: string): Promise<SupplierPart[]> {
  let q = supabase.from('supplier_parts').select('*').eq('garage_id', garageId);
  if (supplierId) q = q.eq('supplier_id', supplierId);
  const { data, error } = await q;
  if (error) throw new Error('Failed to list supplier parts: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, supplierId: r.supplier_id, partId: r.part_id, supplierPartNumber: r.supplier_part_number, lastCostMinor: r.last_cost_minor, standardDeliveryDays: r.standard_delivery_days, isPreferred: r.is_preferred, lastOrderedAt: r.last_ordered_at, updatedAt: r.updated_at }));
}

export async function createSupplierPart(garageId: string, input: Record<string, unknown>): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await supabase.from('supplier_parts').insert({
    garage_id: garageId, supplier_id: input.supplierId, part_id: input.partId,
    supplier_part_number: input.supplierPartNumber, last_cost_minor: input.lastCostMinor || 0,
    standard_delivery_days: input.standardDeliveryDays, is_preferred: input.isPreferred || false,
    updated_at: now,
  });
  if (error) throw new Error('Failed to add supplier part: ' + error.message);
}

// ---- Job Parts ----

export async function listJobParts(garageId: string, jobId: string): Promise<JobPart[]> {
  const { data, error } = await supabase.from('job_parts').select('*, part:parts(sku,name), supplier:suppliers(name)').eq('garage_id', garageId).eq('job_id', jobId).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list job parts: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, jobId: r.job_id, partId: r.part_id, quoteLineItemId: r.quote_line_item_id, findingId: r.finding_id, descriptionSnapshot: r.description_snapshot, status: r.status, quantityRequiredMilli: r.quantity_required_milli, quantityReservedMilli: r.quantity_reserved_milli, quantityIssuedMilli: r.quantity_issued_milli, quantityReturnedMilli: r.quantity_returned_milli, unitCostMinor: r.unit_cost_minor, unitSalePriceMinor: r.unit_sale_price_minor, vatRateBasisPoints: r.vat_rate_basis_points, supplierId: r.supplier_id, purchaseOrderLineId: r.purchase_order_line_id, requestedByUserId: r.requested_by_user_id, approvedByUserId: r.approved_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at, partSku: r.part?.sku, partName: r.part?.name, supplierName: r.supplier?.name }));
}

export async function createJobPart(garageId: string, input: Record<string, unknown>): Promise<{ id: string }> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const { error } = await supabase.from('job_parts').insert({
    id, garage_id: garageId, job_id: input.jobId, part_id: input.partId || null,
    quote_line_item_id: input.quoteLineItemId || null, finding_id: input.findingId || null,
    description_snapshot: input.descriptionSnapshot || input.description || 'Part', status: 'requested',
    quantity_required_milli: input.quantityRequiredMilli || 1000,
    unit_cost_minor: input.unitCostMinor || 0, unit_sale_price_minor: input.unitSalePriceMinor || 0,
    vat_rate_basis_points: input.vatRateBasisPoints || 2000,
    requested_by_user_id: input.requestedByUserId || null, created_at: now, updated_at: now,
  });
  if (error) throw new Error('Failed to create job part: ' + error.message);
  return { id };
}

// ---- Purchase Orders ----

export async function listPurchaseOrders(garageId: string, filters?: { status?: string; supplierId?: string }): Promise<PurchaseOrder[]> {
  let q = supabase.from('purchase_orders').select('*, supplier:suppliers(name)').eq('garage_id', garageId);
  if (filters?.status) q = q.eq('status', filters.status);
  if (filters?.supplierId) q = q.eq('supplier_id', filters.supplierId);
  q = q.order('created_at', { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error('Failed to list POs: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, poNumber: r.po_number, supplierId: r.supplier_id, status: r.status, currency: r.currency, netTotalMinor: r.net_total_minor, vatTotalMinor: r.vat_total_minor, grossTotalMinor: r.gross_total_minor, expectedAt: r.expected_at, supplierReference: r.supplier_reference, deliveryLocationId: r.delivery_location_id, internalNotes: r.internal_notes, createdByUserId: r.created_by_user_id, approvedByUserId: r.approved_by_user_id, approvedAt: r.approved_at, orderedAt: r.ordered_at, receivedAt: r.received_at, cancelledAt: r.cancelled_at, cancellationReason: r.cancellation_reason, createdAt: r.created_at, updatedAt: r.updated_at, supplierName: r.supplier?.name }));
}

export async function getPurchaseOrder(garageId: string, poId: string): Promise<PurchaseOrder | null> {
  const { data: po, error: poErr } = await supabase.from('purchase_orders').select('*, supplier:suppliers(*), lines:purchase_order_lines(*, part:parts(sku,name), job:jobs(job_number,title))').eq('garage_id', garageId).eq('id', poId).maybeSingle();
  if (poErr) throw new Error('Failed to get PO: ' + poErr.message);
  if (!po) return null;
  return {
    id: po.id, garageId: po.garage_id, poNumber: po.po_number, supplierId: po.supplier_id, status: po.status,
    currency: po.currency, netTotalMinor: po.net_total_minor, vatTotalMinor: po.vat_total_minor, grossTotalMinor: po.gross_total_minor,
    expectedAt: po.expected_at, supplierReference: po.supplier_reference, deliveryLocationId: po.delivery_location_id,
    internalNotes: po.internal_notes, createdByUserId: po.created_by_user_id, approvedByUserId: po.approved_by_user_id,
    approvedAt: po.approved_at, orderedAt: po.ordered_at, receivedAt: po.received_at, cancelledAt: po.cancelled_at,
    cancellationReason: po.cancellation_reason, createdAt: po.created_at, updatedAt: po.updated_at,
    supplierName: po.supplier?.name,
    lines: (po.lines ?? []).map((l: any) => ({ id: l.id, garageId: l.garage_id, purchaseOrderId: l.purchase_order_id, partId: l.part_id, jobId: l.job_id, jobPartId: l.job_part_id, description: l.description, supplierPartNumber: l.supplier_part_number, quantityOrderedMilli: l.quantity_ordered_milli, quantityReceivedMilli: l.quantity_received_milli, unitCostMinor: l.unit_cost_minor, vatRateBasisPoints: l.vat_rate_basis_points, netTotalMinor: l.net_total_minor, vatTotalMinor: l.vat_total_minor, grossTotalMinor: l.gross_total_minor, createdAt: l.created_at, updatedAt: l.updated_at, partSku: l.part?.sku, partName: l.part?.name, jobNumber: l.job?.job_number })),
  };
}

export async function createPurchaseOrder(input: Record<string, unknown>): Promise<{ id: string; poNumber: string }> {
  return callEdgeFunction('manage-purchase-orders', { action: 'create', ...input });
}

export async function updatePurchaseOrder(poId: string, input: Record<string, unknown>): Promise<void> {
  await callEdgeFunction('manage-purchase-orders', { action: 'update', poId, ...input });
}

export async function approvePurchaseOrder(poId: string): Promise<void> {
  await callEdgeFunction('manage-purchase-orders', { action: 'approve', poId });
}

export async function markPOOrdered(poId: string): Promise<void> {
  await callEdgeFunction('manage-purchase-orders', { action: 'mark_ordered', poId });
}

export async function cancelPurchaseOrder(poId: string, reason: string): Promise<void> {
  await callEdgeFunction('manage-purchase-orders', { action: 'cancel', poId, reason });
}

export async function receiveDelivery(poId: string, lines: Array<{ lineId: string; quantityReceivedMilli: number; unitCostMinor?: number; binId?: string; condition?: string }>, deliveryReference?: string, deliveryLocationId?: string): Promise<{ status: string }> {
  return callEdgeFunction('receive-delivery', { action: 'receive', poId, lines, deliveryReference, deliveryLocationId });
}

// ---- Invoice Operations ----

function toCamelInvoice(row: Record<string, any>): Invoice {
  let custSnap: any = {};
  let vehSnap: any = {};
  try { if (row.customer_name_snapshot) custSnap = JSON.parse(row.customer_name_snapshot); } catch { /* ignore parse errors */ }
  try { if (row.vehicle_snapshot) vehSnap = JSON.parse(row.vehicle_snapshot); } catch { /* ignore parse errors */ }
  return {
    id: row.id, garageId: row.garage_id, invoiceNumber: row.invoice_number,
    jobId: row.job_id, quoteId: row.quote_id, customerId: row.customer_id,
    vehicleId: row.vehicle_id, status: row.status, currency: row.currency ?? 'GBP',
    issueDate: row.issue_date, taxPointDate: row.tax_point_date, dueDate: row.due_date,
    customerNameSnapshot: row.customer_name_snapshot, customerEmailSnapshot: row.customer_email_snapshot,
    customerPhoneSnapshot: row.customer_phone_snapshot, billingAddressSnapshot: row.billing_address_snapshot,
    vehicleSnapshot: row.vehicle_snapshot, garageDetailsSnapshot: row.garage_details_snapshot,
    netTotalMinor: row.net_total_minor ?? 0, vatTotalMinor: row.vat_total_minor ?? 0,
    grossTotalMinor: row.gross_total_minor ?? 0, amountPaidMinor: row.amount_paid_minor ?? 0,
    balanceDueMinor: row.balance_due_minor ?? 0,
    description: row.description, customerNotes: row.customer_notes, internalNotes: row.internal_notes,
    issuedAt: row.issued_at, paidAt: row.paid_at, voidedAt: row.voided_at, voidReason: row.void_reason,
    createdBy: row.created_by, createdAt: row.created_at, updatedAt: row.updated_at,
    customerName: custSnap.name, vehicleRegistration: vehSnap.registration,
    jobNumber: row.jobs?.job_number, quoteNumber: row.quotes?.quote_number,
  };
}

export async function listInvoices(garageId: string, filters?: { status?: string; search?: string; dateFrom?: string; dateTo?: string }): Promise<Invoice[]> {
  let q = supabase.from('invoices').select('*, jobs(job_number), quotes(quote_number)').eq('garage_id', garageId);
  if (filters?.status) q = q.eq('status', filters.status);
  if (filters?.dateFrom) q = q.gte('issue_date', filters.dateFrom);
  if (filters?.dateTo) q = q.lte('issue_date', filters.dateTo);
  if (filters?.search) q = q.or(`invoice_number.ilike.%${filters.search}%,customer_name_snapshot.ilike.%${filters.search}%,vehicle_snapshot.ilike.%${filters.search}%`);
  q = q.order('created_at', { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error('Failed to list invoices: ' + error.message);
  return (data ?? []).map(toCamelInvoice);
}

export async function getInvoice(garageId: string, invoiceId: string): Promise<Invoice | null> {
  const { data, error } = await supabase.from('invoices').select('*, jobs(job_number), quotes(quote_number)').eq('garage_id', garageId).eq('id', invoiceId).maybeSingle();
  if (error) throw new Error('Failed to get invoice: ' + error.message);
  return data ? toCamelInvoice(data) : null;
}

export async function createInvoice(input: Record<string, unknown>): Promise<{ id: string; invoiceNumber: string; netTotalMinor: number; vatTotalMinor: number; grossTotalMinor: number }> {
  return callEdgeFunction('manage-invoices', { action: 'create', ...input });
}

export async function issueInvoice(invoiceId: string): Promise<{ status: string }> {
  return callEdgeFunction('manage-invoices', { action: 'issue', invoiceId });
}

export async function voidInvoice(invoiceId: string, correctionReason: string): Promise<{ status: string }> {
  return callEdgeFunction('manage-invoices', { action: 'void', invoiceId, correctionReason });
}

export async function updateInvoiceLines(invoiceId: string, lines: Array<Record<string, unknown>>): Promise<{ netTotalMinor: number; vatTotalMinor: number; grossTotalMinor: number }> {
  return callEdgeFunction('manage-invoices', { action: 'update_lines', invoiceId, lines });
}

export async function recordPayment(invoiceId: string, input: { amountMinor?: number; paymentMethod: string; paymentReference?: string; internalNote?: string }): Promise<{ paymentId: string; status: string }> {
  if (input.amountMinor && input.amountMinor > 0) {
    return callEdgeFunction('manage-invoices', { action: 'record_partial_payment', invoiceId, amountMinor: input.amountMinor, paymentMethod: input.paymentMethod, paymentReference: input.paymentReference, internalNote: input.internalNote });
  }
  return callEdgeFunction('manage-invoices', { action: 'record_payment', invoiceId, paymentMethod: input.paymentMethod, paymentReference: input.paymentReference, internalNote: input.internalNote });
}

export async function createCreditNote(invoiceId: string, input: { reason: string; reasonCode: string; internalNote?: string; creditLines?: Array<Record<string, unknown>> }): Promise<{ creditNoteId: string; creditNumber: string }> {
  return callEdgeFunction('manage-invoices', { action: 'credit_note', invoiceId, ...input });
}

export async function listInvoiceLines(garageId: string, invoiceId: string): Promise<InvoiceLineItem[]> {
  const { data, error } = await supabase.from('invoice_line_items').select('*').eq('garage_id', garageId).eq('invoice_id', invoiceId).order('display_order');
  if (error) throw new Error('Failed to list invoice lines: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, invoiceId: r.invoice_id, lineType: r.line_type, sourceLabourId: r.source_labour_id, sourcePartId: r.source_part_id, sourceQuoteLineId: r.source_quote_line_id, description: r.description, quantity: r.quantity, unit: r.unit, unitPriceMinor: r.unit_price_minor, discountMinor: r.discount_minor, vatRateBasisPoints: r.vat_rate_basis_points, netTotalMinor: r.net_total_minor, vatTotalMinor: r.vat_total_minor, grossTotalMinor: r.gross_total_minor, displayOrder: r.display_order, createdAt: r.created_at }));
}

export async function listInvoiceEvents(garageId: string, invoiceId: string): Promise<InvoiceEvent[]> {
  const { data, error } = await supabase.from('invoice_events').select('*').eq('garage_id', garageId).eq('invoice_id', invoiceId).order('created_at', { ascending: false });
  if (error) throw new Error('Failed to list invoice events: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, invoiceId: r.invoice_id, actorUserId: r.actor_user_id, eventType: r.event_type, safeMetadata: r.safe_metadata, createdAt: r.created_at }));
}

export async function listPayments(garageId: string, invoiceId?: string): Promise<Payment[]> {
  let q = supabase.from('payments').select('*').eq('garage_id', garageId).order('created_at', { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error('Failed to list payments: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, customerId: r.customer_id, provider: r.provider, method: r.method, status: r.status, amount: r.amount, currency: r.currency, externalPaymentId: r.external_payment_id, externalEventId: r.external_event_id, reference: r.reference, notes: r.notes, receivedAt: r.received_at, recordedBy: r.recorded_by, refundedAmountMinor: r.refunded_amount_minor ?? 0, createdAt: r.created_at, updatedAt: r.updated_at }));
}

export async function listPaymentAllocations(garageId: string, paymentId?: string, invoiceId?: string): Promise<PaymentAllocation[]> {
  let q = supabase.from('payment_allocations').select('*').eq('garage_id', garageId);
  if (paymentId) q = q.eq('payment_id', paymentId);
  if (invoiceId) q = q.eq('invoice_id', invoiceId);
  const { data, error } = await q;
  if (error) throw new Error('Failed to list payment allocations: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, paymentId: r.payment_id, invoiceId: r.invoice_id, amountMinor: r.amount_minor, createdAt: r.created_at }));
}

export async function getInvoiceSummary(garageId: string): Promise<InvoiceSummary> {
  const { data, error } = await supabase.from('invoices').select('status, gross_total_minor, amount_paid_minor, balance_due_minor, due_date').eq('garage_id', garageId);
  if (error) throw new Error('Failed to get summary: ' + error.message);
  const invs = data ?? [];
  const now = new Date();
  const totalInvoiced = invs.reduce((s: number, i: any) => i.status !== 'voided' ? s + (i.gross_total_minor ?? 0) : s, 0);
  const totalCollected = invs.reduce((s: number, i: any) => s + (i.amount_paid_minor ?? 0), 0);
  const outstanding = invs.filter((i: any) => ['issued','sent','partially_paid'].includes(i.status)).reduce((s: number, i: any) => s + (i.balance_due_minor ?? 0), 0);
  const overdue = invs.filter((i: any) => ['issued','sent','partially_paid'].includes(i.status) && i.due_date && new Date(i.due_date) < now).reduce((s: number, i: any) => s + (i.balance_due_minor ?? 0), 0);
  return {
    totalInvoiced, totalCollected, outstanding, overdue,
    draftCount: invs.filter((i: any) => i.status === 'draft').length,
    issuedCount: invs.filter((i: any) => ['issued','sent','partially_paid'].includes(i.status)).length,
    overdueCount: invs.filter((i: any) => ['issued','sent','partially_paid'].includes(i.status) && i.due_date && new Date(i.due_date) < now).length,
    paidCount: invs.filter((i: any) => i.status === 'paid').length,
    voidedCount: invs.filter((i: any) => i.status === 'voided').length,
    creditedCount: invs.filter((i: any) => i.status === 'credited').length,
  };
}

// ---- Stripe Connect ----

export async function createStripeOnboarding(): Promise<{ url: string }> {
  return callEdgeFunction('garage-stripe-connect', { action: 'create_onboarding' });
}

export async function refreshStripeStatus(): Promise<{ chargesEnabled: boolean; payoutsEnabled: boolean }> {
  return callEdgeFunction('garage-stripe-connect', { action: 'refresh_status' });
}

export async function createInvoicePaymentSession(invoiceId: string, amountMinor?: number): Promise<{ url: string; sessionId: string }> {
  const origin = window.location.origin;
  return callEdgeFunction('garage-stripe-connect', {
    action: 'create_payment', invoiceId, amountMinor,
    successUrl: `${origin}/invoice/payment-success`,
    cancelUrl: `${origin}/invoice/payment-cancel`,
  });
}

// ---- Payment Account Settings ----

export async function getPaymentAccount(garageId: string): Promise<GaragePaymentAccount | null> {
  const { data, error } = await supabase.from('garage_payment_accounts').select('*').eq('garage_id', garageId).maybeSingle();
  if (error) throw new Error('Failed to get payment account: ' + error.message);
  if (!data) return null;
  return { id: data.id, garageId: data.garage_id, stripeConnectedAccountId: data.stripe_connected_account_id, stripeOnboardingComplete: data.stripe_onboarding_complete ?? false, stripeChargesEnabled: data.stripe_charges_enabled ?? false, stripePayoutsEnabled: data.stripe_payouts_enabled ?? false, onlinePaymentsEnabled: data.online_payments_enabled ?? false, partialPaymentsEnabled: data.partial_payments_enabled ?? false, defaultPaymentTermsDays: data.default_payment_terms_days ?? 14, bankTransferInstructions: data.bank_transfer_instructions, invoiceFooter: data.invoice_footer, vatRegistered: data.vat_registered ?? false, vatNumber: data.vat_number, invoicePrefix: data.invoice_prefix ?? 'INV', nextNumber: data.next_number ?? 1, testMode: data.test_mode ?? false, createdAt: data.created_at, updatedAt: data.updated_at };
}

export async function updatePaymentAccount(garageId: string, input: Record<string, unknown>): Promise<void> {
  const now = new Date().toISOString();
  const updates: Record<string, unknown> = { updated_at: now };
  if (input.onlinePaymentsEnabled !== undefined) updates.online_payments_enabled = input.onlinePaymentsEnabled;
  if (input.partialPaymentsEnabled !== undefined) updates.partial_payments_enabled = input.partialPaymentsEnabled;
  if (input.defaultPaymentTermsDays !== undefined) updates.default_payment_terms_days = input.defaultPaymentTermsDays;
  if (input.bankTransferInstructions !== undefined) updates.bank_transfer_instructions = input.bankTransferInstructions;
  if (input.invoiceFooter !== undefined) updates.invoice_footer = input.invoiceFooter;
  if (input.vatRegistered !== undefined) updates.vat_registered = input.vatRegistered;
  if (input.vatNumber !== undefined) updates.vat_number = input.vatNumber;
  if (input.invoicePrefix !== undefined) updates.invoice_prefix = input.invoicePrefix;
  const { error } = await supabase.from('garage_payment_accounts').upsert({ garage_id: garageId, ...updates, created_at: now }, { onConflict: 'garage_id' });
  if (error) throw new Error('Failed to update payment account: ' + error.message);
}

// ---- Customer Invoice Access ----

export async function validateInvoiceToken(token: string): Promise<CustomerInvoiceData> {
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/validate-invoice-token`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }),
  });
  const json = await res.json();
  if (json.code !== 'OK') throw new Error(json.message || 'Failed to validate invoice');
  return json.data;
}

export async function generateInvoiceToken(invoiceId: string): Promise<{ token: string }> {
  return callEdgeFunction('manage-invoices', { action: 'generate_token', invoiceId });
}

// ---- Customer Portal Operations ----

export async function listPortalUsers(garageId: string): Promise<CustomerPortalUser[]> {
  const { data, error } = await supabase.from('customer_portal_users').select('*').eq('garage_id', garageId);
  if (error) throw new Error('Failed to list portal users: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, customerId: r.customer_id, authUserId: r.auth_user_id, status: r.status, invitedAt: r.invited_at, activatedAt: r.activated_at, revokedAt: r.revoked_at, createdAt: r.created_at }));
}

export async function listPortalInvitations(garageId: string, customerId?: string): Promise<CustomerPortalInvitation[]> {
  let q = supabase.from('customer_portal_invitations').select('*').eq('garage_id', garageId);
  if (customerId) q = q.eq('customer_id', customerId);
  q = q.order('created_at', { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error('Failed to list invitations: ' + error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, customerId: r.customer_id, tokenHash: r.token_hash, emailSnapshot: r.email_snapshot, expiresAt: r.expires_at, acceptedAt: r.accepted_at, revokedAt: r.revoked_at, invitedBy: r.invited_by, createdAt: r.created_at }));
}

export async function inviteCustomerToPortal(garageId: string, customerId: string): Promise<PortalInviteResult> {
  return callEdgeFunction('manage-portal', { action: 'invite_customer', garageId, customerId });
}

export async function acceptPortalInvitation(token: string, authUserId: string): Promise<{ garageId: string; customerId: string }> {
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-portal`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}` },
    body: JSON.stringify({ action: 'accept_invitation', token, authUserId }),
  });
  const json = await res.json();
  if (json.code !== 'OK') throw new Error(json.message || 'Failed to accept invitation');
  return json.data;
}

export async function validatePortalInvitationToken(token: string): Promise<{ valid: boolean; reason?: string; invitationId?: string; garageId?: string; customerId?: string; emailSnapshot?: string; garageName?: string; expiresAt?: string }> {
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/validate-portal-invitation`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }),
  });
  const json = await res.json();
  if (json.code !== 'OK') throw new Error(json.message || 'Failed to validate invitation');
  return json.data;
}

export async function revokePortalInvitation(garageId: string, invitationId: string): Promise<void> {
  return callEdgeFunction('manage-portal', { action: 'revoke_invitation', garageId, invitationId });
}

export async function resendPortalInvitation(garageId: string, invitationId: string): Promise<PortalInviteResult> {
  return callEdgeFunction('manage-portal', { action: 'resend_invitation', garageId, invitationId });
}

export async function getPortalData(): Promise<PortalData> {
  return callEdgeFunction('manage-portal', { action: 'get_portal_data' });
}

export async function updateCommunicationPreferences(customerId: string, garageId: string, prefs: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-portal', { action: 'update_preferences', customerId, garageId, ...prefs });
}

export async function getCommunicationPreferences(customerId: string, garageId: string): Promise<CustomerCommunicationPreference | null> {
  const data = await callEdgeFunction('manage-portal', { action: 'get_preferences', customerId, garageId });
  return data || null;
}

export async function getPortalJobTimeline(garageId: string, jobId: string): Promise<any> {
  return callEdgeFunction('manage-portal', { action: 'get_job_timeline', garageId, jobId });
}

export async function getPortalVehicleHistory(garageId: string, vehicleId: string): Promise<any> {
  return callEdgeFunction('manage-portal', { action: 'get_vehicle_history', garageId, vehicleId });
}

export async function getPortalDocuments(garageId: string, customerId?: string, vehicleId?: string): Promise<any> {
  return callEdgeFunction('manage-portal', { action: 'get_documents', garageId, customerId, vehicleId });
}

export async function getPortalMessages(garageId: string, customerId: string, jobId?: string): Promise<any> {
  return callEdgeFunction('manage-portal', { action: 'get_messages', garageId, customerId, jobId });
}

export async function sendPortalMessage(input: { garageId: string; customerId: string; jobId?: string; vehicleId?: string; body: string; senderType: string }): Promise<any> {
  return callEdgeFunction('manage-portal', { action: 'send_message', ...input });
}

export async function publishJobUpdate(input: { garageId: string; jobId: string; customerId: string; title: string; description?: string; priority?: string; expectedCompletionDate?: string }): Promise<any> {
  return callEdgeFunction('manage-portal', { action: 'publish_job_update', ...input });
}

export async function getPortalProfile(garageId: string, customerId: string): Promise<any> {
  return callEdgeFunction('manage-portal', { action: 'get_portal_profile', garageId, customerId });
}

export async function updatePortalProfile(garageId: string, customerId: string, input: { phone?: string; address?: string }): Promise<any> {
  return callEdgeFunction('manage-portal', { action: 'update_portal_profile', garageId, customerId, ...input });
}

// ---- Reminder Operations ----

export async function listReminderRules(garageId: string): Promise<ReminderRule[]> {
  const data = await callEdgeFunction('manage-reminders', { action: 'list_rules', garageId });
  return (data || []) as ReminderRule[];
}

export async function updateReminderRule(garageId: string, ruleId: string, updates: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'update_rule', garageId, ruleId, ...updates });
}

export async function createReminderRule(garageId: string, fields: Record<string, unknown>): Promise<ReminderRule> {
  return callEdgeFunction('manage-reminders', { action: 'create_rule', garageId, ...fields });
}

export async function listReminderCycles(garageId: string, filters?: { status?: string; type?: string }): Promise<VehicleReminderCycle[]> {
  const data = await callEdgeFunction('manage-reminders', { action: 'list_cycles', garageId, ...(filters || {}) });
  return (data || []) as VehicleReminderCycle[];
}

export async function updateReminderCycle(garageId: string, cycleId: string, updates: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'update_cycle', garageId, cycleId, ...updates });
}

export async function runReminders(garageId: string): Promise<ReminderRun> {
  return callEdgeFunction('manage-reminders', { action: 'run_reminders', garageId });
}

export async function sendReminderNow(garageId: string, vehicleId: string, type: string): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'send_reminder_now', garageId, vehicleId, type });
}

export async function pauseVehicleReminders(garageId: string, vehicleId: string, suppressUntil: string): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'pause_reminders', garageId, vehicleId, suppressUntil });
}

export async function updateVehicleDates(garageId: string, vehicleId: string, fields: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-reminders', { action: 'update_vehicle_dates', garageId, vehicleId, ...fields });
}

// ---- Communication Operations ----

export async function listCommunicationQueue(garageId: string, filters?: { status?: string; search?: string; channel?: string }): Promise<CommunicationQueue[]> {
  const data = await callEdgeFunction('manage-communications', { action: 'list_queue', garageId, ...(filters || {}) });
  return (data || []) as CommunicationQueue[];
}

export async function listCommunicationTemplates(garageId: string, templateType?: string): Promise<CommunicationTemplate[]> {
  const data = await callEdgeFunction('manage-communications', { action: 'list_templates', garageId, templateType });
  return (data || []) as CommunicationTemplate[];
}

export async function saveCommunicationTemplate(garageId: string, fields: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-communications', { action: 'save_template', garageId, ...fields });
}

export async function cancelCommunication(garageId: string, queueId: string): Promise<void> {
  return callEdgeFunction('manage-communications', { action: 'cancel_message', garageId, queueId });
}

export async function retryCommunication(garageId: string, queueId: string): Promise<void> {
  return callEdgeFunction('manage-communications', { action: 'retry_message', garageId, queueId });
}

export async function getCustomerCommunications(garageId: string, customerId: string): Promise<CommunicationQueue[]> {
  const data = await callEdgeFunction('manage-communications', { action: 'get_customer_communications', garageId, customerId });
  return (data || []) as CommunicationQueue[];
}

export async function sendManualCommunication(garageId: string, input: { customerId: string; vehicleId?: string; subject: string; body: string; channel?: string }): Promise<void> {
  return callEdgeFunction('manage-communications', { action: 'send_manual', garageId, ...input });
}

export async function listCommunicationSuppressions(garageId: string): Promise<CommunicationSuppression[]> {
  const data = await callEdgeFunction('manage-communications', { action: 'list_suppressions', garageId });
  return (data || []) as CommunicationSuppression[];
}

export async function listCommunicationDeliveries(garageId: string, queueId?: string): Promise<CommunicationDelivery[]> {
  const data = await callEdgeFunction('manage-communications', { action: 'list_deliveries', garageId, queueId });
  return (data || []) as CommunicationDelivery[];
}

// ---- AI Receptionist Operations ----

export async function getReceptionistDashboard(): Promise<ReceptionistDashboardData> {
  return callEdgeFunction('manage-receptionist', { action: 'get_dashboard' });
}

export async function getReceptionistSettings(): Promise<{ settings: AIReceptionistSettings | null; entitlement: GarageEntitlement | null }> {
  return callEdgeFunction('manage-receptionist', { action: 'get_settings' });
}

export async function saveReceptionistSettings(input: Record<string, unknown>): Promise<void> {
  await callEdgeFunction('manage-receptionist', { action: 'save_settings', ...input });
}

export async function getReceptionistPhoneNumbers(): Promise<GaragePhoneNumber[]> {
  return callEdgeFunction('manage-receptionist', { action: 'get_phone_numbers' });
}

export async function addReceptionistPhoneNumber(input: { phone_number: string; provider?: string; provider_number_id?: string }): Promise<GaragePhoneNumber> {
  return callEdgeFunction('manage-receptionist', { action: 'add_phone_number', ...input });
}

export async function getCallDetail(callId: string): Promise<CallDetailData> {
  return callEdgeFunction('manage-receptionist', { action: 'get_call_detail', callId });
}

export async function listReceptionistEscalations(): Promise<ReceptionistEscalation[]> {
  return callEdgeFunction('manage-receptionist', { action: 'list_escalations' });
}

export async function resolveEscalation(escalationId: string, resolutionNote: string): Promise<void> {
  await callEdgeFunction('manage-receptionist', { action: 'resolve_escalation', escalationId, resolution_note: resolutionNote });
}

export async function getReceptionistKnowledge(): Promise<ReceptionistKnowledgeEntry[]> {
  return callEdgeFunction('manage-receptionist', { action: 'get_knowledge' });
}

export async function saveKnowledgeEntry(input: Record<string, unknown>): Promise<void> {
  await callEdgeFunction('manage-receptionist', { action: 'save_knowledge', ...input });
}

export async function archiveKnowledgeEntry(id: string): Promise<void> {
  await callEdgeFunction('manage-receptionist', { action: 'archive_knowledge', id });
}

export async function getReceptionistUsage(): Promise<AIUsageLedgerEntry[]> {
  return callEdgeFunction('manage-receptionist', { action: 'get_usage' });
}

export async function getReceptionistEntitlement(): Promise<GarageEntitlement | null> {
  return callEdgeFunction('manage-receptionist', { action: 'get_entitlement' });
}

export async function requestReceptionistTrial(): Promise<void> {
  await callEdgeFunction('manage-receptionist', { action: 'request_entitlement' });
}

export async function runSimulation(input: { callerName?: string; registration?: string; question: string }): Promise<SimulationResult> {
  return callEdgeFunction('receptionist-simulator', { action: 'simulate', ...input });
}

// ---- Platform Billing Operations ----

export async function getGarageBilling(): Promise<import('@/types').GarageBillingData> {
  return callEdgeFunction('manage-platform-billing', { action: 'get_billing' });
}

export async function getPlatformBillingInvoices(): Promise<import('@/types').PlatformBillingInvoice[]> {
  return callEdgeFunction('manage-platform-billing', { action: 'get_billing_invoices' });
}

export async function getBillingStatus(): Promise<{ accessStatus: string; stripeStatus: string | null }> {
  return callEdgeFunction('manage-platform-billing', { action: 'get_billing_status' });
}

export async function getBillingPlans(): Promise<import('@/types').BillingPlan[]> {
  return callEdgeFunction('manage-platform-billing', { action: 'get_plans' });
}

export async function getAddonProducts(): Promise<import('@/types').AddonProduct[]> {
  return callEdgeFunction('manage-platform-billing', { action: 'get_addons' });
}

export async function createSubscriptionCheckout(planKey: string, addonKey?: string): Promise<{ url: string; sessionId: string }> {
  const basePath = (window as any).__BASE_PATH__ ? (window as any).__BASE_PATH__.split('/').filter(Boolean).join('/') : '';
  const pathPrefix = basePath ? `/${basePath}` : '';
  const successUrl = `${window.location.origin}${pathPrefix}/billing/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${window.location.origin}${pathPrefix}/billing/checkout/cancel`;
  return callEdgeFunction('create-platform-subscription-checkout', { planKey, addonKey, successUrl, cancelUrl, basePath: pathPrefix });
}

export async function createPlatformCustomerPortal(returnUrl?: string): Promise<{ url: string }> {
  const basePath = (window as any).__BASE_PATH__ ? (window as any).__BASE_PATH__.split('/').filter(Boolean).join('/') : '';
  const pathPrefix = basePath ? `/${basePath}` : '';
  return callEdgeFunction('create-platform-customer-portal', { returnUrl: returnUrl || `${window.location.origin}${pathPrefix}/dashboard/settings/billing`, basePath: pathPrefix });
}

export async function getAdminBillingDashboard(): Promise<import('@/types').AdminBillingDashboard> {
  return callEdgeFunction('manage-platform-billing', { action: 'admin_get_dashboard' });
}

export async function getAdminGarageBilling(garageId: string): Promise<import('@/types').GarageBillingDetail> {
  return callEdgeFunction('manage-platform-billing', { action: 'admin_get_garage_billing', garageId });
}

export async function adminReconcileBilling(garageId: string): Promise<{ reconciled: boolean }> {
  return callEdgeFunction('manage-platform-billing', { action: 'admin_reconcile', garageId });
}

export async function adminGrantTrial(garageId: string, reason: string): Promise<{ trialEnd: string }> {
  return callEdgeFunction('manage-platform-billing', { action: 'admin_grant_trial', garageId, reason });
}

export async function adminSuspendBilling(garageId: string, reason: string): Promise<{ suspended: boolean }> {
  return callEdgeFunction('manage-platform-billing', { action: 'admin_suspend', garageId, reason });
}

export async function adminRetryWebhookEvent(eventId: string): Promise<{ retried: boolean }> {
  return callEdgeFunction('manage-platform-billing', { action: 'admin_retry_webhook', eventId });
}

// ---- Reporting & Analytics Operations ----

export async function getReportsSummary(params: Record<string, unknown>): Promise<import('@/types/reports').ReportsSummary> {
  return callEdgeFunction('manage-reports', { action: 'get_summary', ...params });
}

export async function getFinancialReport(params: Record<string, unknown>): Promise<import('@/types/reports').FinancialReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_financial', ...params });
}

export async function getVATReport(params: Record<string, unknown>): Promise<import('@/types/reports').VATReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_vat', ...params });
}

export async function getWorkshopReport(params: Record<string, unknown>): Promise<import('@/types/reports').WorkshopReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_workshop', ...params });
}

export async function getTechnicianReport(params: Record<string, unknown>): Promise<import('@/types/reports').TechnicianReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_technicians', ...params });
}

export async function getQuoteReport(params: Record<string, unknown>): Promise<import('@/types/reports').QuoteReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_quotes', ...params });
}

export async function getCustomerReport(params: Record<string, unknown>): Promise<import('@/types/reports').CustomerReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_customers', ...params });
}

export async function getStockReport(params: Record<string, unknown>): Promise<import('@/types/reports').StockReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_stock', ...params });
}

export async function getReminderReport(params: Record<string, unknown>): Promise<import('@/types/reports').ReminderReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_reminders', ...params });
}

export async function getReceptionistReport(params: Record<string, unknown>): Promise<import('@/types/reports').ReceptionistReportData> {
  return callEdgeFunction('manage-reports', { action: 'get_receptionist', ...params });
}

export async function listSavedReports(): Promise<import('@/types/reports').SavedReport[]> {
  return callEdgeFunction('manage-reports', { action: 'list_saved' });
}

export async function saveReport(input: Record<string, unknown>): Promise<{ id: string; name: string }> {
  return callEdgeFunction('manage-reports', { action: 'save_report', ...input });
}

export async function deleteSavedReport(reportId: string): Promise<void> {
  return callEdgeFunction('manage-reports', { action: 'delete_saved', reportId });
}

export async function getDataQualityIssues(): Promise<import('@/types/reports').DataQualityIssue[]> {
  return callEdgeFunction('manage-reports', { action: 'get_data_quality' });
}

export async function resolveDataQualityIssue(issueId: string): Promise<void> {
  return callEdgeFunction('manage-reports', { action: 'resolve_data_quality', issueId });
}

export async function listReportExports(): Promise<import('@/types/reports').ReportExportJob[]> {
  return callEdgeFunction('manage-report-exports', { action: 'list_exports' });
}

export async function requestReportExport(input: Record<string, unknown>): Promise<{ jobId: string; status: string }> {
  return callEdgeFunction('manage-report-exports', { action: 'request_export', ...input });
}

export async function getExportDownloadUrl(jobId: string): Promise<{ url: string }> {
  return callEdgeFunction('manage-report-exports', { action: 'get_download_url', jobId });
}

// ---- Network Operations ----

export async function getOrganisations(): Promise<GarageOrganisation[]> {
  return callEdgeFunction('manage-network', { action: 'get_organisations' });
}

export async function getOrganisation(organisationId: string): Promise<GarageOrganisation & { locations: OrganisationLocation[]; memberships: OrganisationMembership[] }> {
  return callEdgeFunction('manage-network', { action: 'get_organisation', organisationId });
}

export async function getOrganisationLocations(organisationId: string): Promise<OrganisationLocation[]> {
  return callEdgeFunction('manage-network', { action: 'get_organisation_locations', organisationId });
}

export async function getOrgMemberLocations(organisationId: string): Promise<OrganisationMemberLocation[]> {
  return callEdgeFunction('manage-network', { action: 'get_org_member_locations', organisationId });
}

export async function getNetworkDashboard(organisationId: string): Promise<NetworkDashboardData> {
  return callEdgeFunction('manage-network', { action: 'get_network_dashboard', organisationId });
}

export async function getNetworkTeam(organisationId: string): Promise<OrganisationMembership[]> {
  return callEdgeFunction('manage-network', { action: 'get_team', organisationId });
}

export async function inviteNetworkMember(input: { organisationId: string; email: string; role: string; locationIds?: string[] }): Promise<any> {
  return callEdgeFunction('manage-network', { action: 'invite_member', ...input });
}

export async function removeNetworkMember(membershipId: string, organisationId: string): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'remove_member', membershipId, organisationId });
}

export async function updateNetworkMemberRole(membershipId: string, organisationId: string, newRole: string): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'update_member_role', membershipId, organisationId, newRole });
}

export async function listReferrals(organisationId: string): Promise<LocationReferral[]> {
  return callEdgeFunction('manage-network', { action: 'list_referrals', organisationId });
}

export async function createReferral(input: Record<string, unknown>): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'create_referral', ...input });
}

export async function updateReferralStatus(referralId: string, organisationId: string, newStatus: string, targetBookingId?: string): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'update_referral_status', referralId, organisationId, newStatus, targetBookingId });
}

export async function searchNetworkCustomers(organisationId: string, query: string, garageIds?: string[]): Promise<NetworkCustomerSearchResult[]> {
  return callEdgeFunction('manage-network', { action: 'search_customers', organisationId, query, garageIds });
}

export async function searchNetworkVehicles(organisationId: string, query: string, garageIds?: string[]): Promise<NetworkVehicleSearchResult[]> {
  return callEdgeFunction('manage-network', { action: 'search_vehicles', organisationId, query, garageIds });
}

export async function listCustomerLinks(organisationId: string): Promise<OrganisationCustomerLink[]> {
  return callEdgeFunction('manage-network', { action: 'list_customer_links', organisationId });
}

export async function listVehicleLinks(organisationId: string): Promise<OrganisationVehicleLink[]> {
  return callEdgeFunction('manage-network', { action: 'list_vehicle_links', organisationId });
}

export async function createCustomerLink(input: { organisationId: string; customerIds: string[]; garageIds: string[] }): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'create_customer_link', ...input });
}

export async function createVehicleLink(input: { organisationId: string; vehicleIds: string[]; garageIds: string[]; registrationNormalised: string }): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'create_vehicle_link', ...input });
}

export async function getNetworkDiary(organisationId: string, params?: Record<string, unknown>): Promise<NetworkDiaryData> {
  return callEdgeFunction('manage-network', { action: 'get_network_diary', organisationId, ...(params || {}) });
}

export async function getNetworkReports(organisationId: string, params?: Record<string, unknown>): Promise<NetworkReportsData> {
  return callEdgeFunction('manage-network', { action: 'get_network_reports', organisationId, ...(params || {}) });
}

export async function getNetworkSettings(organisationId: string): Promise<GarageOrganisation> {
  return callEdgeFunction('manage-network', { action: 'get_network_settings', organisationId });
}

export async function updateNetworkSettings(organisationId: string, updates: Record<string, unknown>): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'update_network_settings', organisationId, ...updates });
}

export async function adminGetNetworks(): Promise<GarageOrganisation[]> {
  return callEdgeFunction('manage-network', { action: 'admin_get_networks' });
}

export async function adminCreateOrganisation(input: Record<string, unknown>): Promise<GarageOrganisation> {
  return callEdgeFunction('manage-network', { action: 'admin_create_organisation', ...input });
}

export async function adminAttachLocation(input: { organisationId: string; garageId: string; displayName?: string; locationCode?: string; isHeadOffice?: boolean }): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'admin_attach_location', ...input });
}

export async function adminDetachLocation(organisationId: string, garageId: string): Promise<void> {
  await callEdgeFunction('manage-network', { action: 'admin_detach_location', organisationId, garageId });
}

// ---- Stock Transfer Operations ----

export async function listStockTransfers(organisationId: string): Promise<StockTransfer[]> {
  return callEdgeFunction('network-stock-transfer', { action: 'list_transfers', organisationId });
}

export async function getStockTransfer(transferId: string): Promise<StockTransfer> {
  return callEdgeFunction('network-stock-transfer', { action: 'get_transfer', transferId });
}

export async function createStockTransfer(input: Record<string, unknown>): Promise<StockTransfer> {
  return callEdgeFunction('network-stock-transfer', { action: 'create_transfer', ...input });
}

export async function requestStockTransfer(transferId: string): Promise<void> {
  await callEdgeFunction('network-stock-transfer', { action: 'request_transfer', transferId });
}

export async function approveStockTransfer(transferId: string): Promise<void> {
  await callEdgeFunction('network-stock-transfer', { action: 'approve_transfer', transferId });
}

export async function rejectStockTransfer(transferId: string): Promise<void> {
  await callEdgeFunction('network-stock-transfer', { action: 'reject_transfer', transferId });
}

export async function dispatchStockTransfer(transferId: string, dispatchItems: Array<{ id: string; quantityDispatched: number; sourceStockBalanceId?: string }>): Promise<void> {
  await callEdgeFunction('network-stock-transfer', { action: 'dispatch_transfer', transferId, dispatchItems });
}

export async function receiveStockTransfer(transferId: string, receiveItems: Array<{ id: string; quantityReceived: number; destinationStockBalanceId?: string }>): Promise<{ updated: boolean; status: string }> {
  return callEdgeFunction('network-stock-transfer', { action: 'receive_transfer', transferId, receiveItems });
}

export async function cancelStockTransfer(transferId: string): Promise<void> {
  await callEdgeFunction('network-stock-transfer', { action: 'cancel_transfer', transferId });
}

// ---- Fleet & Trade Account Operations ----

export async function listFleetAccounts(): Promise<FleetAccount[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_fleet_accounts' });
}

export async function getFleetAccount(fleetAccountId: string): Promise<{ account: FleetAccount; vehicleCount: number; contacts: FleetContact[] }> {
  return callEdgeFunction('manage-fleet', { action: 'get_fleet_account', fleetAccountId });
}

export async function createFleetAccount(input: Record<string, unknown>): Promise<FleetAccount> {
  return callEdgeFunction('manage-fleet', { action: 'create_fleet_account', ...input });
}

export async function updateFleetAccount(fleetAccountId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'update_fleet_account', fleetAccountId, ...input });
}

export async function listFleetContacts(fleetAccountId: string): Promise<FleetContact[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_fleet_contacts', fleetAccountId });
}

export async function createFleetContact(input: Record<string, unknown>): Promise<FleetContact> {
  return callEdgeFunction('manage-fleet', { action: 'create_fleet_contact', ...input });
}

export async function updateFleetContact(contactId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'update_fleet_contact', contactId, ...input });
}

export async function deleteFleetContact(contactId: string): Promise<{ deleted: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'delete_fleet_contact', contactId });
}

export async function listFleetDrivers(fleetAccountId: string): Promise<FleetDriver[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_fleet_drivers', fleetAccountId });
}

export async function createFleetDriver(input: Record<string, unknown>): Promise<FleetDriver> {
  return callEdgeFunction('manage-fleet', { action: 'create_fleet_driver', ...input });
}

export async function updateFleetDriver(driverId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'update_fleet_driver', driverId, ...input });
}

export async function listFleetVehicles(fleetAccountId: string): Promise<FleetVehicle[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_fleet_vehicles', fleetAccountId });
}

export async function addFleetVehicle(input: Record<string, unknown>): Promise<FleetVehicle> {
  return callEdgeFunction('manage-fleet', { action: 'add_fleet_vehicle', ...input });
}

export async function updateFleetVehicle(fleetVehicleId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'update_fleet_vehicle', fleetVehicleId, ...input });
}

export async function getFleetDashboard(fleetAccountId: string): Promise<FleetDashboardData> {
  return callEdgeFunction('manage-fleet', { action: 'get_fleet_dashboard', fleetAccountId });
}

export async function listFleetAuthorisations(fleetAccountId?: string): Promise<FleetAuthorisationRequest[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_authorisations', fleetAccountId });
}

export async function createFleetAuthorisation(input: Record<string, unknown>): Promise<FleetAuthorisationRequest> {
  return callEdgeFunction('manage-fleet', { action: 'create_authorisation', ...input });
}

export async function decideFleetAuthorisation(input: Record<string, unknown>): Promise<{ decided: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'decide_authorisation', ...input });
}

export async function listFleetDefectReports(fleetAccountId?: string, status?: string): Promise<FleetDefectReport[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_defect_reports', fleetAccountId, status });
}

export async function createFleetDefectReport(input: Record<string, unknown>): Promise<FleetDefectReport> {
  return callEdgeFunction('manage-fleet', { action: 'create_defect_report', ...input });
}

export async function updateFleetDefectStatus(defectId: string, newStatus: string): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'update_defect_status', defectId, newStatus });
}

export async function generateFleetStatement(input: Record<string, unknown>): Promise<FleetStatement> {
  return callEdgeFunction('manage-fleet', { action: 'generate_statement', ...input });
}

export async function listFleetStatements(fleetAccountId: string): Promise<FleetStatement[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_statements', fleetAccountId });
}

export async function getFleetStatement(statementId: string): Promise<{ statement: FleetStatement; items: FleetStatementItem[] }> {
  return callEdgeFunction('manage-fleet', { action: 'get_statement', statementId });
}

export async function inviteFleetPortalUser(input: Record<string, unknown>): Promise<{ invitation: FleetPortalInvitation; token: string }> {
  return callEdgeFunction('manage-fleet', { action: 'invite_fleet_portal_user', ...input });
}

export async function listFleetPortalInvitations(fleetAccountId: string): Promise<FleetPortalInvitation[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_portal_invitations', fleetAccountId });
}

export async function revokeFleetPortalInvitation(invitationId: string): Promise<{ revoked: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'revoke_portal_invitation', invitationId });
}

export async function getFleetInvoices(fleetAccountId: string): Promise<any[]> {
  return callEdgeFunction('manage-fleet', { action: 'get_fleet_invoices', fleetAccountId });
}

export async function listFleetServiceAgreements(fleetAccountId: string): Promise<FleetServiceAgreement[]> {
  return callEdgeFunction('manage-fleet', { action: 'list_service_agreements', fleetAccountId });
}

export async function createFleetServiceAgreement(input: Record<string, unknown>): Promise<FleetServiceAgreement> {
  return callEdgeFunction('manage-fleet', { action: 'create_service_agreement', ...input });
}

// ---- Fleet Portal Operations ----

export async function getFleetPortalDashboard(): Promise<FleetPortalDashboardData> {
  return callEdgeFunction('fleet-portal', { action: 'get_portal_dashboard' });
}

export async function listFleetPortalVehicles(): Promise<FleetVehicle[]> {
  return callEdgeFunction('fleet-portal', { action: 'list_fleet_portal_vehicles' });
}

export async function getFleetPortalVehicle(vehicleId: string): Promise<FleetVehicle | null> {
  return callEdgeFunction('fleet-portal', { action: 'get_fleet_vehicle', vehicleId });
}

export async function listFleetPortalBookings(): Promise<any[]> {
  return callEdgeFunction('fleet-portal', { action: 'list_fleet_bookings' });
}

export async function listFleetPortalApprovals(): Promise<FleetAuthorisationRequest[]> {
  return callEdgeFunction('fleet-portal', { action: 'list_fleet_approvals' });
}

export async function decideFleetPortalApproval(input: Record<string, unknown>): Promise<{ decided: boolean }> {
  return callEdgeFunction('fleet-portal', { action: 'decide_fleet_approval', ...input });
}

export async function listFleetPortalInvoices(): Promise<any[]> {
  return callEdgeFunction('fleet-portal', { action: 'list_fleet_invoices' });
}

export async function listFleetPortalStatements(): Promise<FleetStatement[]> {
  return callEdgeFunction('fleet-portal', { action: 'list_fleet_statements' });
}

export async function listFleetPortalDefects(): Promise<FleetDefectReport[]> {
  return callEdgeFunction('fleet-portal', { action: 'list_fleet_defects' });
}

export async function createFleetPortalDefect(input: Record<string, unknown>): Promise<FleetDefectReport> {
  return callEdgeFunction('fleet-portal', { action: 'create_fleet_defect', ...input });
}

export async function getFleetPortalTeam(): Promise<FleetPortalMembership[]> {
  return callEdgeFunction('fleet-portal', { action: 'get_fleet_team' });
}

export async function getFleetPortalSettings(): Promise<{ account: FleetAccount; membership: FleetPortalMembership }> {
  return callEdgeFunction('fleet-portal', { action: 'get_fleet_settings' });
}

export async function validateFleetInvitation(token: string): Promise<{ valid: boolean; reason?: string; invitation?: any }> {
  return callEdgeFunction('fleet-portal', { action: 'validate_fleet_invitation', token });
}

export async function acceptFleetInvitation(token: string): Promise<{ membership: FleetPortalMembership }> {
  return callEdgeFunction('fleet-portal', { action: 'accept_fleet_invitation', token });
}

// ---- Accounting Integration Operations ----

export async function getAccountingConnections(): Promise<AccountingConnection[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_connections' });
}

export async function getAccountingConnection(provider: string): Promise<AccountingConnection | null> {
  return callEdgeFunction('manage-accounting', { action: 'get_connection', provider });
}

export async function getProviderStatuses(): Promise<ProviderCardStatus[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_provider_status' });
}

export async function disconnectAccountingProvider(provider: string): Promise<{ disconnected: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'disconnect_provider', provider });
}

export async function getAccountingMappings(provider: string): Promise<AccountingMapping[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_mappings', provider });
}

export async function saveAccountingMappings(provider: string, mappings: Record<string, unknown>[]): Promise<{ saved: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'save_mappings', provider, mappings });
}

export async function getAccountingContactLinks(provider: string): Promise<AccountingContactLink[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_contact_links', provider });
}

export async function createAccountingContactLink(input: Record<string, unknown>): Promise<AccountingContactLink> {
  return callEdgeFunction('manage-accounting', { action: 'create_contact_link', ...input });
}

export async function getAccountingSyncJobs(provider?: string): Promise<AccountingSyncJob[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_sync_jobs', provider });
}

export async function getAccountingSyncJob(syncJobId: string): Promise<{ job: AccountingSyncJob; items: AccountingSyncItem[] }> {
  return callEdgeFunction('manage-accounting', { action: 'get_sync_job', syncJobId });
}

export async function getAccountingSyncItems(filters?: SyncCentreFilters): Promise<AccountingSyncItem[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_sync_items', ...(filters || {}) });
}

export async function retryAccountingSyncItem(itemId: string): Promise<{ retried: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'retry_sync_item', itemId });
}

export async function skipAccountingSyncItem(itemId: string): Promise<{ skipped: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'skip_sync_item', itemId });
}

export async function getAccountingSyncPreview(provider: string): Promise<SyncPreviewData> {
  return callEdgeFunction('manage-accounting', { action: 'get_sync_preview', provider });
}

export async function requestAccountingSync(provider: string, syncType?: string): Promise<{ jobId: string; status: string }> {
  return callEdgeFunction('manage-accounting', { action: 'request_sync', provider, syncType });
}

export async function requestHistoricalSync(provider: string, dateFrom?: string, dateTo?: string): Promise<{ jobId: string; totalRecords: number; status: string }> {
  return callEdgeFunction('manage-accounting', { action: 'request_historical_sync', provider, dateFrom, dateTo });
}

export async function getAccountingRecordLinks(localRecordType?: string, localRecordId?: string): Promise<AccountingRecordLink[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_record_links', localRecordType, localRecordId });
}

export async function runAccountingReconciliation(provider: string): Promise<{ reconciled: number; checkedAt: string }> {
  return callEdgeFunction('manage-accounting', { action: 'run_reconciliation', provider });
}

export async function updateAccountingAutoSync(provider: string, enabled: boolean): Promise<{ autoSync: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'update_auto_sync', provider, enabled });
}

export async function getAdminAccountingHealth(): Promise<Record<string, unknown>> {
  return callEdgeFunction('manage-accounting', { action: 'admin_get_health' });
}

export async function getAdminAllConnections(): Promise<AccountingConnection[]> {
  return callEdgeFunction('manage-accounting', { action: 'admin_get_all_connections' });
}

// Xero OAuth

export async function beginXeroAuthorisation(returnPath?: string): Promise<{ authUrl: string; state: string }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'begin_authorisation', returnPath });
}

export async function completeXeroAuthorisation(code: string, state: string, garageId: string): Promise<{ connected: boolean; provider: string }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'complete_authorisation', code, state, garageId });
}

export async function listXeroOrganisations(): Promise<{ organisations: Array<{ id: string; name: string }> }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'list_organisations' });
}

export async function selectXeroOrganisation(organisationId: string, organisationName: string): Promise<{ selected: boolean; organisationName: string }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'select_organisation', organisationId, organisationName });
}

export async function testXeroConnection(): Promise<{ connected: boolean; organisation: string | null; refreshedAt: string }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'test_connection' });
}

export async function getXeroAccounts(): Promise<{ accounts: ProviderAccount[] }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'get_accounts' });
}

export async function getXeroTaxRates(): Promise<{ taxRates: ProviderTaxRate[] }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'get_tax_rates' });
}

export async function getXeroContacts(): Promise<{ contacts: ProviderContact[] }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'get_contacts' });
}

// ---- Safety & Compliance Operations ----

export async function getSafetyDashboard(): Promise<SafetyDashboardData> {
  return callEdgeFunction('manage-safety', { action: 'get_dashboard' });
}

export async function listRiskAssessments(): Promise<RiskAssessment[]> {
  return callEdgeFunction('manage-safety', { action: 'list_risk_assessments' });
}

export async function getRiskAssessment(assessmentId: string): Promise<{ assessment: RiskAssessment | null; hazards: RiskAssessmentHazard[] }> {
  return callEdgeFunction('manage-safety', { action: 'get_risk_assessment', assessmentId });
}

export async function createRiskAssessment(input: Record<string, unknown>): Promise<RiskAssessment> {
  return callEdgeFunction('manage-safety', { action: 'create_risk_assessment', ...input });
}

export async function updateRiskAssessment(assessmentId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'update_risk_assessment', assessmentId, ...input });
}

export async function addRiskHazard(input: Record<string, unknown>): Promise<RiskAssessmentHazard> {
  return callEdgeFunction('manage-safety', { action: 'add_hazard', ...input });
}

export async function updateRiskHazard(hazardId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'update_hazard', hazardId, ...input });
}

export async function listCOSHHSubstances(): Promise<COSHHSubstance[]> {
  return callEdgeFunction('manage-safety', { action: 'list_coshh' });
}

export async function getCOSHHSubstance(substanceId: string): Promise<{ substance: COSHHSubstance; locations: COSHHLocationAssignment[] }> {
  return callEdgeFunction('manage-safety', { action: 'get_coshh', substanceId });
}

export async function createCOSHHSubstance(input: Record<string, unknown>): Promise<COSHHSubstance> {
  return callEdgeFunction('manage-safety', { action: 'create_coshh', ...input });
}

export async function updateCOSHHSubstance(substanceId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'update_coshh', substanceId, ...input });
}

export async function listWorkshopEquipment(): Promise<WorkshopEquipment[]> {
  return callEdgeFunction('manage-safety', { action: 'list_equipment' });
}

export async function getWorkshopEquipment(equipmentId: string): Promise<{ equipment: WorkshopEquipment | null; inspections: EquipmentInspection[] }> {
  return callEdgeFunction('manage-safety', { action: 'get_equipment', equipmentId });
}

export async function createWorkshopEquipment(input: Record<string, unknown>): Promise<WorkshopEquipment> {
  return callEdgeFunction('manage-safety', { action: 'create_equipment', ...input });
}

export async function updateWorkshopEquipment(equipmentId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'update_equipment', equipmentId, ...input });
}

export async function createEquipmentInspection(input: Record<string, unknown>): Promise<EquipmentInspection> {
  return callEdgeFunction('manage-safety', { action: 'create_inspection', ...input });
}

export async function addInspectionItem(input: Record<string, unknown>): Promise<EquipmentInspectionItem> {
  return callEdgeFunction('manage-safety', { action: 'add_inspection_item', ...input });
}

export async function listSafetyIncidents(): Promise<SafetyIncident[]> {
  return callEdgeFunction('manage-safety', { action: 'list_incidents' });
}

export async function getSafetyIncident(incidentId: string): Promise<{ incident: SafetyIncident; people: SafetyIncidentPerson[]; events: SafetyIncidentEvent[] }> {
  return callEdgeFunction('manage-safety', { action: 'get_incident', incidentId });
}

export async function createSafetyIncident(input: Record<string, unknown>): Promise<SafetyIncident> {
  return callEdgeFunction('manage-safety', { action: 'create_incident', ...input });
}

export async function updateSafetyIncident(incidentId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'update_incident', incidentId, ...input });
}

export async function addIncidentPerson(input: Record<string, unknown>): Promise<{ added: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'add_incident_person', ...input });
}

export async function listSafetyActions(): Promise<SafetyAction[]> {
  return callEdgeFunction('manage-safety', { action: 'list_actions' });
}

export async function createSafetyAction(input: Record<string, unknown>): Promise<SafetyAction> {
  return callEdgeFunction('manage-safety', { action: 'create_action', ...input });
}

export async function updateSafetyAction(actionId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'update_action', actionId, ...input });
}

export async function listStaffTraining(): Promise<StaffTrainingRecord[]> {
  return callEdgeFunction('manage-safety', { action: 'list_training' });
}

export async function listTrainingTypes(): Promise<TrainingType[]> {
  return callEdgeFunction('manage-safety', { action: 'list_training_types' });
}

export async function createTrainingRecord(input: Record<string, unknown>): Promise<StaffTrainingRecord> {
  return callEdgeFunction('manage-safety', { action: 'create_training_record', ...input });
}

export async function verifyTrainingRecord(recordId: string): Promise<{ verified: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'verify_training', recordId });
}

export async function listDailyChecks(): Promise<DailyWorkshopCheck[]> {
  return callEdgeFunction('manage-safety', { action: 'list_daily_checks' });
}

export async function createDailyCheck(input: Record<string, unknown>): Promise<DailyWorkshopCheck> {
  return callEdgeFunction('manage-safety', { action: 'create_daily_check', ...input });
}

export async function completeDailyCheck(checkId: string, notes?: string): Promise<{ completed: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'complete_daily_check', checkId, notes });
}

export async function getEmergencyInfo(): Promise<EmergencyInfo | null> {
  return callEdgeFunction('manage-safety', { action: 'get_emergency_info' });
}

export async function saveEmergencyInfo(input: Record<string, unknown>): Promise<{ saved: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'save_emergency_info', ...input });
}

export async function listSafetyDocuments(): Promise<SafetyDocument[]> {
  return callEdgeFunction('manage-safety', { action: 'list_documents' });
}

export async function createSafetyDocument(input: Record<string, unknown>): Promise<SafetyDocument> {
  return callEdgeFunction('manage-safety', { action: 'create_document', ...input });
}

export async function publishSafetyDocument(documentId: string): Promise<{ published: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'publish_document', documentId });
}

export async function acknowledgeSafetyDocument(documentId: string): Promise<{ acknowledged: boolean }> {
  return callEdgeFunction('manage-safety', { action: 'acknowledge_document', documentId });
}

export async function getSafetySettings(): Promise<{ checklistTemplates: any[]; trainingTypes: TrainingType[] }> {
  return callEdgeFunction('manage-safety', { action: 'get_safety_settings' });
}

// ---- Operations & Incident Response ----

export async function getOperationsDashboard(): Promise<OperationsDashboardData> {
  return callEdgeFunction('manage-operations', { action: 'get_dashboard' });
}

export async function listServiceComponents(): Promise<ServiceComponent[]> {
  return callEdgeFunction('manage-operations', { action: 'get_components' });
}

export async function updateServiceComponent(componentId: string, updates: Record<string, unknown>): Promise<ServiceComponent> {
  return callEdgeFunction('manage-operations', { action: 'update_component', componentId, ...updates });
}

export async function listHealthChecks(componentId?: string): Promise<ServiceHealthCheck[]> {
  return callEdgeFunction('manage-operations', { action: 'get_health_checks', componentId });
}

export async function runHealthCheck(componentId: string): Promise<ServiceHealthCheck> {
  return callEdgeFunction('manage-operations', { action: 'run_health_check', componentId });
}

export async function listPlatformIncidents(): Promise<PlatformIncident[]> {
  return callEdgeFunction('manage-operations', { action: 'get_incidents' });
}

export async function getPlatformIncident(incidentId: string): Promise<{ incident: PlatformIncident; updates: IncidentUpdate[] }> {
  return callEdgeFunction('manage-operations', { action: 'get_incident', incidentId });
}

export async function createPlatformIncident(input: Record<string, unknown>): Promise<PlatformIncident> {
  return callEdgeFunction('manage-operations', { action: 'create_incident', ...input });
}

export async function updatePlatformIncident(incidentId: string, input: Record<string, unknown>): Promise<PlatformIncident> {
  return callEdgeFunction('manage-operations', { action: 'update_incident', incidentId, ...input });
}

export async function resolvePlatformIncident(incidentId: string, resolutionSummary: string, correctiveActions?: string): Promise<PlatformIncident> {
  return callEdgeFunction('manage-operations', { action: 'resolve_incident', incidentId, resolutionSummary, correctiveActions });
}

export async function addIncidentUpdate(input: Record<string, unknown>): Promise<IncidentUpdate> {
  return callEdgeFunction('manage-operations', { action: 'add_incident_update', ...input });
}

export async function listMaintenanceWindows(): Promise<MaintenanceWindow[]> {
  return callEdgeFunction('manage-operations', { action: 'get_maintenance' });
}

export async function createMaintenanceWindow(input: Record<string, unknown>): Promise<MaintenanceWindow> {
  return callEdgeFunction('manage-operations', { action: 'create_maintenance', ...input });
}

export async function updateMaintenanceWindow(maintenanceId: string, input: Record<string, unknown>): Promise<MaintenanceWindow> {
  return callEdgeFunction('manage-operations', { action: 'update_maintenance', maintenanceId, ...input });
}

export async function listBackupRecords(): Promise<BackupRecord[]> {
  return callEdgeFunction('manage-operations', { action: 'get_backups' });
}

export async function recordBackup(input: Record<string, unknown>): Promise<BackupRecord> {
  return callEdgeFunction('manage-operations', { action: 'record_backup', ...input });
}

export async function verifyBackup(backupId: string): Promise<BackupRecord> {
  return callEdgeFunction('manage-operations', { action: 'verify_backup', backupId });
}

export async function listRestoreDrills(): Promise<RestoreDrill[]> {
  return callEdgeFunction('manage-operations', { action: 'get_restore_drills' });
}

export async function createRestoreDrill(input: Record<string, unknown>): Promise<RestoreDrill> {
  return callEdgeFunction('manage-operations', { action: 'create_restore_drill', ...input });
}

export async function updateRestoreDrill(drillId: string, input: Record<string, unknown>): Promise<RestoreDrill> {
  return callEdgeFunction('manage-operations', { action: 'update_restore_drill', drillId, ...input });
}

export async function listBackgroundJobs(): Promise<BackgroundJob[]> {
  return callEdgeFunction('manage-operations', { action: 'get_background_jobs' });
}

export async function retryBackgroundJob(jobId: string, reason: string): Promise<{ retried: boolean }> {
  return callEdgeFunction('manage-operations', { action: 'retry_job', jobId, reason });
}

export async function cancelBackgroundJob(jobId: string, reason: string): Promise<{ cancelled: boolean }> {
  return callEdgeFunction('manage-operations', { action: 'cancel_job', jobId, reason });
}

export async function listOperationalRunbooks(): Promise<OperationalRunbook[]> {
  return callEdgeFunction('manage-operations', { action: 'get_runbooks' });
}

export async function createOperationalRunbook(input: Record<string, unknown>): Promise<OperationalRunbook> {
  return callEdgeFunction('manage-operations', { action: 'create_runbook', ...input });
}

export async function updateOperationalRunbook(runbookId: string, input: Record<string, unknown>): Promise<OperationalRunbook> {
  return callEdgeFunction('manage-operations', { action: 'update_runbook', runbookId, ...input });
}

export async function listProviderKillSwitches(): Promise<ProviderKillSwitch[]> {
  return callEdgeFunction('manage-operations', { action: 'get_kill_switches' });
}

export async function toggleKillSwitch(killSwitchId: string, enabled: boolean, reason?: string): Promise<ProviderKillSwitch> {
  return callEdgeFunction('manage-operations', { action: 'toggle_kill_switch', killSwitchId, enabled, reason });
}

export async function getPublicStatus(): Promise<PublicStatusData> {
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-operations`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'get_public_status' }),
  });
  const json = await res.json();
  if (json.code !== 'OK') throw new Error(json.message || 'Failed to get public status');
  return json.data;
}

// ---- Release Readiness Operations ----

export async function getReleaseDashboard(): Promise<ReleaseDashboardData> {
  return callEdgeFunction('manage-releases', { action: 'get_release_dashboard' });
}

export async function listReleaseVersions(): Promise<ReleaseVersion[]> {
  return callEdgeFunction('manage-releases', { action: 'list_release_versions' });
}

export async function createReleaseVersion(input: {
  versionName: string; environment: string; commitReference?: string;
  releaseNotes?: string; targetReleaseAt?: string;
}): Promise<{ data: ReleaseVersion; meta: { gatesSeeded: number; gatesPartial?: boolean; gatesError?: string } }> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-releases`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ action: 'create_release_version', ...input }),
  });
  const json = await res.json();
  if (json.code !== 'OK') throw new Error(json.message || 'Failed to create release version');
  return { data: json.data, meta: json.meta };
}

export async function updateReleaseVersion(releaseVersionId: string, input: Record<string, unknown>): Promise<ReleaseVersion> {
  return callEdgeFunction('manage-releases', { action: 'update_release_version', releaseVersionId, ...input });
}

export async function listTestCases(): Promise<UATTestCase[]> {
  return callEdgeFunction('manage-releases', { action: 'list_test_cases' });
}

export async function createTestCase(input: Record<string, unknown>): Promise<UATTestCase> {
  return callEdgeFunction('manage-releases', { action: 'create_test_case', ...input });
}

export async function updateTestCase(testCaseId: string, input: Record<string, unknown>): Promise<UATTestCase> {
  return callEdgeFunction('manage-releases', { action: 'update_test_case', testCaseId, ...input });
}

export async function listTestRuns(): Promise<UATTestRun[]> {
  return callEdgeFunction('manage-releases', { action: 'list_test_runs' });
}

export async function getTestRun(testRunId: string): Promise<{ run: UATTestRun; results: UATTestResult[] }> {
  return callEdgeFunction('manage-releases', { action: 'get_test_run', testRunId });
}

export async function createTestRun(input: Record<string, unknown>): Promise<UATTestRun> {
  return callEdgeFunction('manage-releases', { action: 'create_test_run', ...input });
}

export async function updateTestRunStatus(testRunId: string, status: string): Promise<void> {
  return callEdgeFunction('manage-releases', { action: 'update_test_run_status', testRunId, status });
}

export async function updateTestResult(resultId: string, input: Record<string, unknown>): Promise<UATTestResult> {
  return callEdgeFunction('manage-releases', { action: 'update_test_result', resultId, ...input });
}

export async function listReleaseIssues(releaseVersionId?: string): Promise<ReleaseIssue[]> {
  return callEdgeFunction('manage-releases', { action: 'list_issues', releaseVersionId });
}

export async function getReleaseIssue(issueId: string): Promise<ReleaseIssue> {
  return callEdgeFunction('manage-releases', { action: 'get_issue', issueId });
}

export async function createReleaseIssue(input: Record<string, unknown>): Promise<ReleaseIssue> {
  return callEdgeFunction('manage-releases', { action: 'create_issue', ...input });
}

export async function updateReleaseIssue(issueId: string, input: Record<string, unknown>): Promise<ReleaseIssue> {
  return callEdgeFunction('manage-releases', { action: 'update_issue', issueId, ...input });
}

export async function acceptIssueRisk(issueId: string, reason: string): Promise<ReleaseIssue> {
  return callEdgeFunction('manage-releases', { action: 'accept_issue_risk', issueId, reason });
}

export async function listReleaseGates(releaseVersionId: string): Promise<ReleaseGate[]> {
  return callEdgeFunction('manage-releases', { action: 'list_gates', releaseVersionId });
}

export async function updateReleaseGate(gateId: string, input: Record<string, unknown>): Promise<ReleaseGate> {
  return callEdgeFunction('manage-releases', { action: 'update_gate', gateId, ...input });
}

export async function seedReleaseGates(releaseVersionId: string, gates: Array<Record<string, unknown>>): Promise<void> {
  return callEdgeFunction('manage-releases', { action: 'seed_gates', releaseVersionId, gates });
}

export async function seedTestCases(testCases: Array<Record<string, unknown>>): Promise<void> {
  return callEdgeFunction('manage-releases', { action: 'seed_test_cases', testCases });
}

export async function getReleaseDecision(releaseVersionId: string): Promise<ReleaseDecisionRecord | null> {
  return callEdgeFunction('manage-releases', { action: 'get_decision', releaseVersionId });
}

export async function makeReleaseDecision(input: Record<string, unknown>): Promise<ReleaseDecisionRecord> {
  return callEdgeFunction('manage-releases', { action: 'make_decision', ...input });
}

export async function seedDefaultTestCases(): Promise<{ created: number; updated: number; skipped: number; total: number }> {
  return callEdgeFunction('manage-releases', { action: 'seed_default_test_cases' });
}

export async function seedReleaseGatesAction(releaseVersionId: string): Promise<{ created: number; skipped: number; message?: string }> {
  return callEdgeFunction('manage-releases', { action: 'seed_release_gates', releaseVersionId });
}

// Evidence file operations
export async function listEvidenceFiles(testResultId: string, issueId?: string): Promise<any[]> {
  return callEdgeFunction('manage-releases', { action: 'list_evidence_files', testResultId, issueId });
}

export async function getEvidenceDownloadUrl(fileId: string): Promise<{ url: string }> {
  return callEdgeFunction('manage-releases', { action: 'get_evidence_download_url', fileId });
}

export async function deleteEvidenceFile(fileId: string): Promise<{ deleted: boolean }> {
  return callEdgeFunction('manage-releases', { action: 'delete_evidence', fileId });
}

// ---- Phase 7M: Reconciliation, Supplier Bill & Initial Sync ----

export async function getReconciliationIssues(severity?: string, issueType?: string): Promise<ReconciliationIssue[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_reconciliation_issues', severity, issueType });
}

export async function createReconciliationIssue(input: Record<string, unknown>): Promise<ReconciliationIssue> {
  return callEdgeFunction('manage-accounting', { action: 'create_reconciliation_issue', ...input });
}

export async function resolveReconciliationIssue(issueId: string, severity: ReconciliationSeverity, resolutionNotes?: string): Promise<ReconciliationIssue> {
  return callEdgeFunction('manage-accounting', { action: 'resolve_reconciliation_issue', issueId, severity, resolutionNotes });
}

export async function getSyncAttempts(syncItemId?: string): Promise<SyncAttempt[]> {
  return callEdgeFunction('manage-accounting', { action: 'get_sync_attempts', syncItemId });
}

export async function cancelAccountingSyncItems(params: { syncJobId?: string; ids?: string[] }): Promise<{ cancelled: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'cancel_sync_items', ...params });
}

export async function requestSupplierBillSync(provider: string): Promise<{ jobId: string | null; totalRecords: number; message?: string }> {
  return callEdgeFunction('manage-accounting', { action: 'request_supplier_bill_sync', provider });
}

export async function updateAccountingModel(provider: string, model: string): Promise<{ accountingModel: string }> {
  return callEdgeFunction('manage-accounting', { action: 'update_accounting_model', provider, model });
}

export async function getInitialSyncPreview(provider: string, dateFrom?: string, cutOffDate?: string): Promise<InitialSyncPreview> {
  return callEdgeFunction('manage-accounting', { action: 'get_initial_sync_preview', provider, dateFrom, cutOffDate });
}

export async function deleteAccountingMapping(mappingId: string): Promise<{ deleted: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'delete_mapping', mappingId });
}

export async function updateAccountingContactLink(linkId: string, input: Record<string, unknown>): Promise<AccountingContactLink> {
  return callEdgeFunction('manage-accounting', { action: 'update_contact_link', linkId, ...input });
}

export async function getAdminAccountingHealthFull(): Promise<AccountingHealthData> {
  return callEdgeFunction('manage-accounting', { action: 'admin_get_health' });
}

export async function getAdminAccountingConnections(): Promise<AdminConnectionSummary[]> {
  return callEdgeFunction('manage-accounting', { action: 'admin_get_all_connections' });
}

export async function adminPauseGarageSync(garageId: string, provider: string, reason?: string): Promise<{ paused: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'admin_pause_garage_sync', garageId, provider, reason });
}

export async function adminResumeGarageSync(garageId: string, provider: string): Promise<{ resumed: boolean }> {
  return callEdgeFunction('manage-accounting', { action: 'admin_resume_garage_sync', garageId, provider });
}

export async function refreshXeroToken(): Promise<{ refreshed: boolean }> {
  return callEdgeFunction('accounting-xero-oauth', { action: 'refresh_token' });
}

// ---- Phase 7N: Analytics & KPIs ----

export async function getOwnerDashboard(params: Record<string, unknown>): Promise<import('@/types/analytics').OwnerDashboardData> {
  return callEdgeFunction('manage-analytics', { action: 'get_owner_dashboard', ...params });
}

export async function getWorkshopDashboard(params: Record<string, unknown>): Promise<import('@/types/analytics').WorkshopDashboardData> {
  return callEdgeFunction('manage-analytics', { action: 'get_workshop_dashboard', ...params });
}

export async function getFinanceDashboard(params: Record<string, unknown>): Promise<import('@/types/analytics').FinanceDashboardData> {
  return callEdgeFunction('manage-analytics', { action: 'get_finance_dashboard', ...params });
}

export async function getCustomerDashboard(params: Record<string, unknown>): Promise<import('@/types/analytics').CustomerDashboardData> {
  return callEdgeFunction('manage-analytics', { action: 'get_customer_dashboard', ...params });
}

export async function getStockDashboard(params: Record<string, unknown>): Promise<import('@/types/analytics').StockDashboardData> {
  return callEdgeFunction('manage-analytics', { action: 'get_stock_dashboard', ...params });
}

export async function getBranchComparison(params: Record<string, unknown>): Promise<import('@/types/analytics').BranchComparisonData> {
  return callEdgeFunction('manage-analytics', { action: 'get_branch_comparison', ...params });
}

export async function getKpiDefinitions(): Promise<import('@/types/analytics').KpiDefinition[]> {
  return callEdgeFunction('manage-analytics', { action: 'get_kpi_definitions' });
}

export async function listAnalyticsTargets(params?: Record<string, unknown>): Promise<import('@/types/analytics').AnalyticsTarget[]> {
  return callEdgeFunction('manage-analytics', { action: 'list_targets', ...(params || {}) });
}

export async function createAnalyticsTarget(input: Record<string, unknown>): Promise<import('@/types/analytics').AnalyticsTarget> {
  return callEdgeFunction('manage-analytics', { action: 'create_target', ...input });
}

export async function updateAnalyticsTarget(input: Record<string, unknown>): Promise<import('@/types/analytics').AnalyticsTarget> {
  return callEdgeFunction('manage-analytics', { action: 'update_target', ...input });
}

export async function deleteAnalyticsTarget(targetId: string): Promise<void> {
  return callEdgeFunction('manage-analytics', { action: 'delete_target', targetId });
}

export async function getTargetProgress(): Promise<import('@/types/analytics').TargetWithProgress[]> {
  return callEdgeFunction('manage-analytics', { action: 'get_target_progress' });
}

export async function recalculateSummaries(params?: Record<string, unknown>): Promise<{ rowsInserted: number }> {
  return callEdgeFunction('manage-analytics', { action: 'recalculate_summaries', ...(params || {}) });
}

export async function requestAnalyticsExport(params: Record<string, unknown>): Promise<{ exportJobId: string }> {
  return callEdgeFunction('manage-analytics', { action: 'request_export', ...params });
}

// ---- Phase 7O: Integration, API Keys & Webhook Operations ----

export async function listApiKeys(status?: string, branchId?: string): Promise<ApiKey[]> {
  const data = await callEdgeFunction('manage-integrations', { action: 'list_api_keys', status, branch_id: branchId });
  return (data?.keys || []) as ApiKey[];
}

export async function createApiKey(input: { name: string; scopes: string[]; expires_at?: string; branch_id?: string; rate_limit_rpm?: number }): Promise<ApiKeyCreateResponse> {
  return callEdgeFunction('manage-integrations', { action: 'create_api_key', ...input });
}

export async function revokeApiKey(keyId: string): Promise<void> {
  await callEdgeFunction('manage-integrations', { action: 'revoke_api_key', key_id: keyId });
}

export async function rotateApiKey(keyId: string): Promise<{ prefix: string; secret: string }> {
  return callEdgeFunction('manage-integrations', { action: 'rotate_api_key', key_id: keyId });
}

export async function pauseApiKey(keyId: string): Promise<void> {
  await callEdgeFunction('manage-integrations', { action: 'pause_api_key', key_id: keyId });
}

export async function resumeApiKey(keyId: string): Promise<{ ok: boolean; status: string }> {
  return callEdgeFunction('manage-integrations', { action: 'resume_api_key', key_id: keyId });
}

export async function listWebhookEndpoints(status?: string): Promise<WebhookEndpoint[]> {
  const data = await callEdgeFunction('manage-integrations', { action: 'list_webhook_endpoints', status });
  return (data?.endpoints || []) as WebhookEndpoint[];
}

export async function createWebhookEndpoint(input: { url: string; description?: string; events: string[]; branch_id?: string }): Promise<WebhookEndpointCreateResponse> {
  return callEdgeFunction('manage-integrations', { action: 'create_webhook_endpoint', ...input });
}

export async function updateWebhookEndpoint(input: { endpoint_id: string; description?: string; events?: string[]; status?: string }): Promise<void> {
  await callEdgeFunction('manage-integrations', { action: 'update_webhook_endpoint', ...input });
}

export async function deleteWebhookEndpoint(endpointId: string): Promise<void> {
  await callEdgeFunction('manage-integrations', { action: 'delete_webhook_endpoint', endpoint_id: endpointId });
}

export async function rotateWebhookSecret(endpointId: string): Promise<{ signing_secret: string }> {
  return callEdgeFunction('manage-integrations', { action: 'rotate_webhook_secret', endpoint_id: endpointId });
}

export async function listWebhookEvents(status?: string, eventType?: string, limit?: number, offset?: number): Promise<{ events: WebhookEvent[]; count: number }> {
  return callEdgeFunction('manage-integrations', { action: 'list_webhook_events', status, event_type: eventType, limit, offset });
}

export async function listWebhookDeliveries(eventId?: string, endpointId?: string, status?: string, limit?: number, offset?: number): Promise<{ deliveries: WebhookDelivery[]; count: number }> {
  return callEdgeFunction('manage-integrations', { action: 'list_webhook_deliveries', event_id: eventId, endpoint_id: endpointId, status, limit, offset });
}

export async function retryWebhookDelivery(deliveryId: string): Promise<{ ok: boolean; http_status?: number }> {
  return callEdgeFunction('manage-integrations', { action: 'retry_delivery', delivery_id: deliveryId });
}

export async function sendTestWebhook(endpointId: string): Promise<{ event_id: string; delivery_id: string }> {
  return callEdgeFunction('manage-integrations', { action: 'send_test_event', endpoint_id: endpointId });
}

export async function getIntegrationHealth(admin?: boolean): Promise<IntegrationHealthData> {
  return callEdgeFunction('manage-integrations', { action: 'get_integration_health', admin });
}

// Admin integration operations
export async function adminListApiKeys(): Promise<ApiKey[]> {
  const data = await callEdgeFunction('manage-integrations', { action: 'admin_list_api_keys' });
  return (data?.keys || []) as ApiKey[];
}

export async function adminSuspendApiKey(keyId: string): Promise<void> {
  await callEdgeFunction('manage-integrations', { action: 'admin_suspend_key', key_id: keyId });
}

export async function adminListWebhookEndpoints(): Promise<WebhookEndpoint[]> {
  const data = await callEdgeFunction('manage-integrations', { action: 'admin_list_webhook_endpoints' });
  return (data?.endpoints || []) as WebhookEndpoint[];
}

export async function adminSuspendWebhookEndpoint(endpointId: string): Promise<void> {
  await callEdgeFunction('manage-integrations', { action: 'admin_suspend_endpoint', endpoint_id: endpointId });
}

// ---- Phase 7P: AI Workshop Assistant Operations ----

export async function listAIProviderConfigs(): Promise<AIProviderConfig[]> {
  return callEdgeFunction('manage-ai-assistant', { action: 'list_provider_configs' });
}

export async function createAIProviderConfig(input: Record<string, unknown>): Promise<AIProviderConfig> {
  return callEdgeFunction('manage-ai-assistant', { action: 'create_provider_config', ...input });
}

export async function updateAIProviderConfig(configId: string, input: Record<string, unknown>): Promise<AIProviderConfig> {
  return callEdgeFunction('manage-ai-assistant', { action: 'update_provider_config', config_id: configId, ...input });
}

export async function deleteAIProviderConfig(configId: string): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'delete_provider_config', config_id: configId });
}

export async function healthCheckAIProvider(): Promise<{ healthy: boolean; reason?: string }> {
  return callEdgeFunction('manage-ai-assistant', { action: 'health_check_provider' });
}

export async function listAIConversations(): Promise<AIConversation[]> {
  return callEdgeFunction('manage-ai-assistant', { action: 'list_conversations' });
}

export async function createAIConversation(input: { title?: string; context_type?: string; context_record_id?: string; context_summary?: string }): Promise<AIConversation> {
  return callEdgeFunction('manage-ai-assistant', { action: 'create_conversation', ...input });
}

export async function updateAIConversation(conversationId: string, input: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'update_conversation', conversation_id: conversationId, ...input });
}

export async function deleteAIConversation(conversationId: string): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'delete_conversation', conversation_id: conversationId });
}

export async function listAIMessages(conversationId: string): Promise<AIMessage[]> {
  return callEdgeFunction('manage-ai-assistant', { action: 'list_messages', conversation_id: conversationId });
}

export async function sendAIMessage(conversationId: string, content: string, contextData?: Record<string, unknown>): Promise<AIMessage> {
  return callEdgeFunction('manage-ai-assistant', { action: 'send_message', conversation_id: conversationId, content, context_data: contextData });
}

export async function regenerateAIMessage(conversationId: string, messageId: string): Promise<{ id: string; content: string }> {
  return callEdgeFunction('manage-ai-assistant', { action: 'regenerate_message', conversation_id: conversationId, message_id: messageId });
}

export async function submitAIFeedback(messageId: string, feedback: string): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'message_feedback', message_id: messageId, feedback });
}

export async function listAIDrafts(reviewState?: string, draftType?: string): Promise<AIDraft[]> {
  return callEdgeFunction('manage-ai-assistant', { action: 'list_drafts', review_state: reviewState, draft_type: draftType });
}

export async function getAIDraft(draftId: string): Promise<AIDraft> {
  return callEdgeFunction('manage-ai-assistant', { action: 'get_draft', draft_id: draftId });
}

export async function createAIDraft(input: { draft_type: string; context_type?: string; context_data?: Record<string, unknown>; instruction?: string; source_record_type?: string; source_record_id?: string; source_references?: Record<string, unknown> }): Promise<AIDraft> {
  return callEdgeFunction('manage-ai-assistant', { action: 'create_draft', ...input });
}

export async function updateAIDraftReview(draftId: string, reviewState: string, finalContent?: string): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'update_draft_review', draft_id: draftId, review_state: reviewState, final_content: finalContent });
}

export async function listAIKnowledge(): Promise<AIKnowledgeDocument[]> {
  return callEdgeFunction('manage-ai-assistant', { action: 'list_knowledge' });
}

export async function createAIKnowledge(input: { title: string; content: string; document_type?: string; approval_state?: string }): Promise<AIKnowledgeDocument> {
  return callEdgeFunction('manage-ai-assistant', { action: 'create_knowledge', ...input });
}

export async function updateAIKnowledge(docId: string, input: Record<string, unknown>): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'update_knowledge', doc_id: docId, ...input });
}

export async function deleteAIKnowledge(docId: string): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'delete_knowledge', doc_id: docId });
}

export async function searchAIKnowledge(query: string): Promise<AIKnowledgeDocument[]> {
  return callEdgeFunction('manage-ai-assistant', { action: 'search_knowledge', query });
}

export async function getAIUsage(days?: number): Promise<AIUsageRecord[]> {
  return callEdgeFunction('manage-ai-assistant', { action: 'get_usage', days });
}

export async function getAIUsageSummary(): Promise<AIUsageSummary> {
  return callEdgeFunction('manage-ai-assistant', { action: 'get_usage_summary' });
}

export async function getAILimits(): Promise<AILimits> {
  return callEdgeFunction('manage-ai-assistant', { action: 'get_limits' });
}

export async function adminGetAIHealth(): Promise<AIAdminHealth> {
  return callEdgeFunction('manage-ai-assistant', { action: 'admin_get_health' });
}

export async function adminPauseGarageAI(garageId: string): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'admin_pause_garage', garage_id: garageId });
}

export async function adminResumeGarageAI(garageId: string): Promise<void> {
  return callEdgeFunction('manage-ai-assistant', { action: 'admin_resume_garage', garage_id: garageId });
}

export async function adminGetAISafetyReports(): Promise<{ id: string; garage_id: string; content: string; safety_reported_at: string }[]> {
  return callEdgeFunction('manage-ai-assistant', { action: 'admin_get_safety_reports' });
}

// ---- Phase 7R: Fleet Credit Control, Cost Centres, Auth Rules, POs & Reporting ----

function toCamelFleetAccount(row: any): FleetAccount {
  return {
    id: row.id,
    garageId: row.garage_id,
    accountReference: row.account_reference,
    businessName: row.business_name,
    legalName: row.legal_name ?? null,
    companyNumber: row.company_number ?? null,
    vatNumber: row.vat_number ?? null,
    phone: row.phone ?? null,
    email: row.email ?? null,
    billingEmail: row.billing_email ?? null,
    status: row.status,
    paymentTermsDays: row.payment_terms_days ?? 30,
    poRequired: row.po_required ?? false,
    authorisationRequired: row.authorisation_required ?? true,
    authorisationThresholdMinor: row.authorisation_threshold_minor ?? 0,
    creditWarningLimitMinor: row.credit_warning_limit_minor ?? 0,
    creditLimitMinor: row.credit_limit_minor ?? 0,
    defaultCostCentreId: row.default_cost_centre_id ?? null,
    xeroContactId: row.xero_contact_id ?? null,
    primaryContactId: row.primary_contact_id ?? null,
    labourDiscountBasisPoints: row.labour_discount_basis_points ?? 0,
    partsDiscountBasisPoints: row.parts_discount_basis_points ?? 0,
    notes: row.notes ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listFleetCostCentres(fleetAccountId: string): Promise<FleetCostCentre[]> {
  const data = await callEdgeFunction('manage-fleet', { action: 'list_cost_centres', fleetAccountId });
  return (data || []).map((r: any) => ({
    id: r.id, garageId: r.garage_id, fleetAccountId: r.fleet_account_id, name: r.name,
    code: r.code ?? null, description: r.description ?? null, isDefault: r.is_default ?? false,
    status: r.status, createdAt: r.created_at, updatedAt: r.updated_at,
  }));
}

export async function createFleetCostCentre(input: Record<string, unknown>): Promise<FleetCostCentre> {
  return callEdgeFunction('manage-fleet', { action: 'create_cost_centre', ...input });
}

export async function updateFleetCostCentre(costCentreId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'update_cost_centre', costCentreId, ...input });
}

export async function deleteFleetCostCentre(costCentreId: string): Promise<{ deleted: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'delete_cost_centre', costCentreId });
}

export async function listFleetAuthorisationRules(fleetAccountId: string): Promise<FleetAuthorisationRule[]> {
  const data = await callEdgeFunction('manage-fleet', { action: 'list_authorisation_rules', fleetAccountId });
  return (data || []).map((r: any) => ({
    id: r.id, garageId: r.garage_id, fleetAccountId: r.fleet_account_id, name: r.name,
    description: r.description ?? null, approverContactId: r.approver_contact_id ?? null,
    approvalLimitMinor: r.approval_limit_minor ?? 0, requiresPo: r.requires_po ?? false,
    requiresApprovalAboveMinor: r.requires_approval_above_minor ?? 0,
    vehicleScope: r.vehicle_scope ?? 'all', costCentreId: r.cost_centre_id ?? null,
    status: r.status, createdAt: r.created_at, updatedAt: r.updated_at,
    approverName: r.approver?.name ?? null,
  }));
}

export async function createFleetAuthorisationRule(input: Record<string, unknown>): Promise<FleetAuthorisationRule> {
  return callEdgeFunction('manage-fleet', { action: 'create_authorisation_rule', ...input });
}

export async function updateFleetAuthorisationRule(ruleId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'update_authorisation_rule', ruleId, ...input });
}

export async function deleteFleetAuthorisationRule(ruleId: string): Promise<{ deleted: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'delete_authorisation_rule', ruleId });
}

export async function listFleetPurchaseOrders(fleetAccountId: string, status?: string): Promise<FleetPurchaseOrder[]> {
  const data = await callEdgeFunction('manage-fleet', { action: 'list_purchase_orders', fleetAccountId, status });
  return (data || []).map((r: any) => ({
    id: r.id, garageId: r.garage_id, fleetAccountId: r.fleet_account_id, poNumber: r.po_number,
    description: r.description ?? null, amountMinor: r.amount_minor ?? 0,
    sourceType: r.source_type ?? 'job', sourceId: r.source_id ?? null,
    status: r.status, issuedDate: r.issued_date ?? null, expiryDate: r.expiry_date ?? null,
    createdAt: r.created_at, updatedAt: r.updated_at,
  }));
}

export async function createFleetPurchaseOrder(input: Record<string, unknown>): Promise<FleetPurchaseOrder> {
  return callEdgeFunction('manage-fleet', { action: 'create_purchase_order', ...input });
}

export async function updateFleetPurchaseOrder(purchaseOrderId: string, input: Record<string, unknown>): Promise<{ updated: boolean }> {
  return callEdgeFunction('manage-fleet', { action: 'update_purchase_order', purchaseOrderId, ...input });
}

export async function getFleetAccountCredit(fleetAccountId: string): Promise<FleetCreditSummary> {
  const data = await callEdgeFunction('manage-fleet', { action: 'get_account_credit', fleetAccountId });
  return { ...data, account: toCamelFleetAccount(data.account) };
}

export async function setFleetAccountHold(fleetAccountId: string, hold: boolean, reason: string, override = false): Promise<{ status: string }> {
  return callEdgeFunction('manage-fleet', { action: 'set_account_hold', fleetAccountId, hold, reason, override });
}

export async function getFleetReportData(fleetAccountId: string): Promise<FleetReportData> {
  const data = await callEdgeFunction('manage-fleet', { action: 'get_fleet_report', fleetAccountId });
  return { ...data, account: toCamelFleetAccount(data.account) };
}

// ---- Phase 7S: Technician Mobile Workspace Operations ----

export async function getTechWorkspace(): Promise<TechWorkspaceData> {
  return callEdgeFunction('manage-tech-workspace', { action: 'get_workspace' });
}

export async function getTechJobWorkspace(jobId: string): Promise<TechJobWorkspace> {
  return callEdgeFunction('manage-tech-workspace', { action: 'get_job_workspace', jobId });
}

export async function transitionTechJobStatus(jobId: string, newStatus: string, note?: string): Promise<{ status: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'transition_status', jobId, newStatus, note });
}

export async function startTechTimer(jobId: string, activityType: TechActivityType = 'repair', notes?: string): Promise<{ entryId: string; startedAt: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'start_timer', jobId, activityType, notes });
}

export async function stopTechTimer(jobId: string): Promise<{ entryId: string; durationMinutes: number }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'stop_timer', jobId });
}

export async function pauseTechTimer(jobId: string): Promise<{ entryId: string; durationMinutes: number }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'pause_timer', jobId });
}

export async function requestTimeCorrection(input: { jobId: string; labourEntryId: string; reason: string; requestedDurationMinutes: number; requestedActivityType?: TechActivityType }): Promise<{ correctionId: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'request_correction', ...input });
}

export async function decideTimeCorrection(correctionId: string, decision: 'approved' | 'rejected', reviewNote?: string): Promise<{ status: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'decide_correction', correctionId, decision, reviewNote });
}

export async function startTechInspection(jobId: string, templateId: string, mileage?: number): Promise<{ inspectionId: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'start_inspection', jobId, templateId, mileage });
}

export async function respondTechInspection(input: { inspectionId: string; responseId: string; condition: InspectionCondition; technicianNote?: string; recommendedWork?: string; estimatedLabourMinutes?: number; estimatedPartsMinor?: number }): Promise<{ saved: boolean }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'respond_inspection', ...input });
}

export async function completeTechInspection(inspectionId: string): Promise<{ inspectionId: string; snapshot: any }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'complete_inspection', inspectionId });
}

export async function reopenTechInspection(inspectionId: string, reason?: string): Promise<{ inspectionId: string; versionNumber: number }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'reopen_inspection', inspectionId, reason });
}

export async function shareTechInspection(inspectionId: string): Promise<{ status: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'share_inspection', inspectionId });
}

export async function getTechInspectionResponses(inspectionId: string): Promise<TechInspectionDetail> {
  return callEdgeFunction('manage-tech-workspace', { action: 'get_inspection_responses', inspectionId });
}

export async function uploadTechMedia(input: { inspectionId: string; jobId: string; fileBase64: string; mimeType: string; caption?: string; customerVisible?: boolean }): Promise<{ media: any }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'upload_media', ...input });
}

export async function deleteTechMedia(mediaId: string): Promise<{ deleted: boolean }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'delete_media', mediaId });
}

export async function markPartFitted(jobId: string, jobPartId: string, quantityMilli?: number): Promise<{ status: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'mark_part_fitted', jobId, jobPartId, quantityMilli });
}

export async function returnTechPart(jobId: string, jobPartId: string, quantityMilli?: number): Promise<{ status: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'return_part', jobId, jobPartId, quantityMilli });
}

export async function reportTechPartIssue(jobId: string, jobPartId: string, reason: string): Promise<{ status: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'report_part_issue', jobId, jobPartId, reason });
}

export async function requestTechPart(jobId: string, descriptionSnapshot: string, quantityMilli?: number): Promise<{ jobPartId: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'request_part', jobId, descriptionSnapshot, quantityMilli });
}

export async function listTechTemplates(): Promise<TechTemplateData> {
  return callEdgeFunction('manage-tech-workspace', { action: 'list_templates' });
}

export async function createTechTemplate(input: { name: string; description?: string; sections: Array<{ name: string; sortOrder?: number; items: Array<{ label: string; helpText?: string; responseType?: string; isRequired?: boolean; sortOrder?: number }> }> }): Promise<{ templateId: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'create_template', ...input });
}

export async function updateTechTemplate(input: { templateId: string; name: string; description?: string; sections: Array<Record<string, unknown>> }): Promise<{ templateId: string }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'update_template', ...input });
}

export async function deleteTechTemplate(templateId: string): Promise<{ deleted: boolean }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'delete_template', templateId });
}

export async function convertInspectionToEstimate(inspectionId: string, responseId: string): Promise<{ quoteLineItemId: string; quoteId: string; requiresReview: boolean }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'convert_to_estimate', inspectionId, responseId });
}

export async function getCustomerInspectionReport(inspectionId: string): Promise<CustomerInspectionReport> {
  return callEdgeFunction('manage-tech-workspace', { action: 'get_customer_report', inspectionId });
}

export async function getTechHistory(): Promise<{ jobs: any[] }> {
  return callEdgeFunction('manage-tech-workspace', { action: 'get_history' });
}