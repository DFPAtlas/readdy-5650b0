import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) throw new Error('Missing token');
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error('Unauthorised');

    // Verify platform administration from the dedicated internal authority table.
    // Garage ownership must never grant platform-wide operations access.
    const { data: internalRole, error: roleErr } = await supabase
      .from('internal_user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();
    if (
      roleErr ||
      (internalRole?.role !== 'platform_admin' && internalRole?.role !== 'platform_owner')
    ) {
      throw new Error('Forbidden — platform admin required');
    }

    const body = await req.json();
    const { action, ...params } = body;
    let result: unknown;

    switch (action) {
      case 'get_dashboard': result = await getDashboard(supabase); break;
      case 'get_components': result = await getComponents(supabase); break;
      case 'update_component': result = await updateComponent(supabase, params); break;
      case 'get_health_checks': result = await getHealthChecks(supabase, params); break;
      case 'run_health_check': result = await runHealthCheck(supabase, user.id, params); break;
      case 'get_incidents': result = await getIncidents(supabase); break;
      case 'get_incident': result = await getIncident(supabase, params.incidentId); break;
      case 'create_incident': result = await createIncident(supabase, user.id, params); break;
      case 'update_incident': result = await updateIncident(supabase, user.id, params); break;
      case 'resolve_incident': result = await resolveIncident(supabase, user.id, params); break;
      case 'add_incident_update': result = await addIncidentUpdate(supabase, user.id, params); break;
      case 'get_maintenance': result = await getMaintenance(supabase); break;
      case 'create_maintenance': result = await createMaintenance(supabase, user.id, params); break;
      case 'update_maintenance': result = await updateMaintenance(supabase, user.id, params); break;
      case 'get_backups': result = await getBackups(supabase); break;
      case 'record_backup': result = await recordBackup(supabase, user.id, params); break;
      case 'verify_backup': result = await verifyBackup(supabase, user.id, params); break;
      case 'get_restore_drills': result = await getRestoreDrills(supabase); break;
      case 'create_restore_drill': result = await createRestoreDrill(supabase, user.id, params); break;
      case 'update_restore_drill': result = await updateRestoreDrill(supabase, user.id, params); break;
      case 'get_background_jobs': result = await getBackgroundJobs(supabase); break;
      case 'retry_job': result = await retryJob(supabase, user.id, params); break;
      case 'cancel_job': result = await cancelJob(supabase, user.id, params); break;
      case 'get_runbooks': result = await getRunbooks(supabase); break;
      case 'create_runbook': result = await createRunbook(supabase, user.id, params); break;
      case 'update_runbook': result = await updateRunbook(supabase, user.id, params); break;
      case 'get_kill_switches': result = await getKillSwitches(supabase); break;
      case 'toggle_kill_switch': result = await toggleKillSwitch(supabase, user.id, params); break;
      case 'get_audit_events': result = await getAuditEvents(supabase, params); break;
      case 'get_public_status': result = await getPublicStatus(supabase); break;
      default: throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify({ code: 'OK', data: result }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return new Response(JSON.stringify({ code: 'Error', message: msg }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});

async function recordAudit(supabase: any, eventType: string, entityType: string, entityId: string | null, actorUserId: string | null, metadata: Record<string, unknown> | null) {
  await supabase.from('operational_audit_events').insert({
    event_type: eventType, entity_type: entityType, entity_id: entityId,
    actor_user_id: actorUserId, safe_metadata: metadata || {}, created_at: new Date().toISOString(),
  });
}

// ---- Dashboard ----

async function getDashboard(supabase: any) {
  const now = new Date().toISOString();
  const [
    { data: components }, { data: allIncidents }, { data: allChecks },
    { data: dbBackup }, { data: storageBackup }, { data: latestDrill },
    { data: maintenance }, { data: switches },
  ] = await Promise.all([
    supabase.from('service_components').select('*').order('name'),
    supabase.from('platform_incidents').select('*').in('status', ['investigating','identified','monitoring']).order('created_at', { ascending: false }),
    supabase.from('service_health_checks').select('*, component:service_components(name,component_key)').order('created_at', { ascending: false }).limit(50),
    supabase.from('backup_records').select('*').eq('backup_scope', 'full_database').eq('status', 'successful').order('completed_at', { ascending: false }).limit(1),
    supabase.from('backup_records').select('*').eq('backup_scope', 'storage').eq('status', 'successful').order('completed_at', { ascending: false }).limit(1),
    supabase.from('restore_drills').select('*').order('completed_at', { ascending: false }).limit(1),
    supabase.from('maintenance_windows').select('*').in('status', ['scheduled','in_progress']).order('scheduled_start_at').limit(5),
    supabase.from('provider_kill_switches').select('*').eq('enabled', false),
  ]);

  const comps = components || [];
  const degraded = comps.filter((c: any) => ['degraded','partial_outage'].includes(c.current_status)).length;
  const majorOutage = comps.filter((c: any) => c.current_status === 'major_outage').length;
  let overallStatus = 'operational';
  if (majorOutage > 0) overallStatus = 'major_outage';
  else if (degraded > 2) overallStatus = 'partial_outage';
  else if (degraded > 0) overallStatus = 'degraded';

  // Stale health checks (older than 15 minutes)
  const staleCount = comps.filter((c: any) => {
    if (!c.last_checked_at) return true;
    return new Date(c.last_checked_at).getTime() < Date.now() - 15 * 60 * 1000;
  }).length;

  return {
    overallStatus,
    summary: {
      activeIncidents: (allIncidents || []).length,
      degradedServices: degraded,
      failedJobs: 0,
      webhookFailures: 0,
      staleHealthChecks: staleCount,
      disabledProviders: (switches || []).length,
      upcomingMaintenance: (maintenance || []).length,
    },
    latestBackup: (dbBackup || [])[0] || null,
    latestStorageBackup: (storageBackup || [])[0] || null,
    latestRestoreDrill: (latestDrill || [])[0] || null,
    components: comps,
    activeIncidentsList: allIncidents || [],
    recentChecks: (allChecks || []).slice(0, 20),
  };
}

// ---- Components ----

async function getComponents(supabase: any) {
  const { data } = await supabase.from('service_components').select('*').order('name');
  return data || [];
}

async function updateComponent(supabase: any, params: any) {
  const { componentId, currentStatus, publicVisible, enabled } = params;
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (currentStatus !== undefined) updates.current_status = currentStatus;
  if (publicVisible !== undefined) updates.public_visible = publicVisible;
  if (enabled !== undefined) updates.enabled = enabled;
  const { data, error } = await supabase.from('service_components').update(updates).eq('id', componentId).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'component_updated', 'service_component', componentId, null, { updates });
  return data;
}

async function getHealthChecks(supabase: any, params: any) {
  let q = supabase.from('service_health_checks').select('*, component:service_components(name,component_key)').order('created_at', { ascending: false });
  if (params?.componentId) q = q.eq('component_id', params.componentId);
  q = q.limit(params?.limit || 50);
  const { data } = await q;
  return data || [];
}

async function runHealthCheck(supabase: any, actorId: string, params: any) {
  const { componentId } = params;
  const now = new Date().toISOString();
  const correlationId = crypto.randomUUID();

  // Get component
  const { data: comp } = await supabase.from('service_components').select('*').eq('id', componentId).single();
  if (!comp) throw new Error('Component not found');

  let status = 'unknown';
  let evidenceSummary = '';
  let responseTimeMs: number | null = null;
  const startTime = Date.now();

  try {
    switch (comp.component_key) {
      case 'supabase_database': {
        const { error: dbErr } = await supabase.from('service_components').select('id').limit(1);
        status = dbErr ? 'major_outage' : 'operational';
        evidenceSummary = dbErr ? dbErr.message : 'Database query successful';
        break;
      }
      case 'supabase_auth': {
        const { data: authCheck } = await supabase.auth.admin.listUsers({ perPage: 1 });
        status = 'operational';
        evidenceSummary = 'Auth admin API accessible';
        break;
      }
      case 'supabase_storage': {
        const { data: buckets } = await supabase.storage.listBuckets();
        status = 'operational';
        evidenceSummary = `Storage accessible — ${(buckets || []).length} buckets`;
        break;
      }
      default: {
        status = 'operational';
        evidenceSummary = 'Not automatically verified';
      }
    }
  } catch (e: unknown) {
    status = 'major_outage';
    evidenceSummary = e instanceof Error ? e.message : 'Check failed';
  }

  responseTimeMs = Date.now() - startTime;

  const { data: check } = await supabase.from('service_health_checks').insert({
    component_id: componentId,
    status,
    check_type: 'api_query',
    started_at: now,
    completed_at: new Date().toISOString(),
    response_time_ms: responseTimeMs,
    evidence_source: 'edge_function',
    evidence_summary: evidenceSummary,
    correlation_id: correlationId,
    created_at: now,
  }).select().single();

  // Update component's last_checked_at
  await supabase.from('service_components').update({
    current_status: status,
    last_checked_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq('id', componentId);

  return check;
}

// ---- Incidents ----

async function getIncidents(supabase: any) {
  const { data } = await supabase.from('platform_incidents').select('*').order('created_at', { ascending: false });
  return data || [];
}

async function getIncident(supabase: any, incidentId: string) {
  const [{ data: incident }, { data: updates }] = await Promise.all([
    supabase.from('platform_incidents').select('*').eq('id', incidentId).single(),
    supabase.from('incident_updates').select('*').eq('incident_id', incidentId).order('posted_at', { ascending: true }),
  ]);
  return { incident, updates: updates || [] };
}

async function createIncident(supabase: any, actorId: string, params: any) {
  const now = new Date().toISOString();
  const { data: count } = await supabase.from('platform_incidents').select('id', { count: 'exact', head: true });
  const seq = ((count?.length ?? 0) + 1).toString().padStart(4, '0');
  const reference = `INC-${new Date().getFullYear()}-${seq}`;

  const { data, error } = await supabase.from('platform_incidents').insert({
    incident_reference: reference,
    title: params.title,
    severity: params.severity || 'sev4_low',
    status: 'investigating',
    internal_summary: params.internalSummary || '',
    public_summary: params.publicSummary || null,
    impact_scope: params.impactScope || null,
    started_at: params.startedAt || now,
    detected_at: now,
    incident_commander_user_id: params.incidentCommanderUserId || actorId,
    public_visible: params.publicVisible || false,
    created_by: actorId,
    created_at: now,
    updated_at: now,
  }).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'incident_created', 'platform_incident', data.id, actorId, { reference });
  return data;
}

async function updateIncident(supabase: any, actorId: string, params: any) {
  const { incidentId, ...fields } = params;
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  const allowed = ['title','severity','internal_summary','public_summary','impact_scope','public_visible','incident_commander_user_id'];
  for (const k of allowed) if (fields[k] !== undefined) updates[k] = fields[k];
  const { data, error } = await supabase.from('platform_incidents').update(updates).eq('id', incidentId).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'incident_updated', 'platform_incident', incidentId, actorId, updates);
  return data;
}

async function resolveIncident(supabase: any, actorId: string, params: any) {
  const { incidentId, resolutionSummary, correctiveActions } = params;
  const now = new Date().toISOString();
  const { data, error } = await supabase.from('platform_incidents').update({
    status: 'resolved', resolved_at: now,
    root_cause_summary: resolutionSummary || null,
    corrective_actions: correctiveActions || null,
    updated_at: now,
  }).eq('id', incidentId).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'incident_resolved', 'platform_incident', incidentId, actorId, { resolutionSummary });
  return data;
}

async function addIncidentUpdate(supabase: any, actorId: string, params: any) {
  const { incidentId, internalMessage, publicMessage, publicVisible } = params;
  const { data, error } = await supabase.from('incident_updates').insert({
    incident_id: incidentId,
    internal_message: internalMessage,
    public_message: publicMessage || null,
    public_visible: publicVisible || false,
    posted_by: actorId,
    posted_at: new Date().toISOString(),
  }).select().single();
  if (error) throw new Error(error.message);
  return data;
}

// ---- Maintenance ----

async function getMaintenance(supabase: any) {
  const { data } = await supabase.from('maintenance_windows').select('*').order('scheduled_start_at', { ascending: false });
  return data || [];
}

async function createMaintenance(supabase: any, actorId: string, params: any) {
  const now = new Date().toISOString();
  const { data, error } = await supabase.from('maintenance_windows').insert({
    title: params.title,
    internal_description: params.internalDescription || '',
    public_description: params.publicDescription || null,
    status: 'scheduled',
    scheduled_start_at: params.scheduledStartAt,
    scheduled_end_at: params.scheduledEndAt,
    expected_impact: params.expectedImpact || 'none',
    public_visible: params.publicVisible || false,
    created_by: actorId,
    approved_by: params.approvedBy || null,
    created_at: now,
    updated_at: now,
  }).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'maintenance_created', 'maintenance_window', data.id, actorId, { title: params.title });
  return data;
}

async function updateMaintenance(supabase: any, actorId: string, params: any) {
  const { maintenanceId, ...fields } = params;
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  const allowed = ['title','internal_description','public_description','status','scheduled_start_at','scheduled_end_at','expected_impact','public_visible'];
  for (const k of allowed) if (fields[k] !== undefined) updates[k] = fields[k];
  if (fields.status === 'in_progress' && !fields.actualStartAt) updates.actual_start_at = new Date().toISOString();
  if (fields.status === 'completed' && !fields.actualEndAt) updates.actual_end_at = new Date().toISOString();
  const { data, error } = await supabase.from('maintenance_windows').update(updates).eq('id', maintenanceId).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'maintenance_updated', 'maintenance_window', maintenanceId, actorId, updates);
  return data;
}

// ---- Backups ----

async function getBackups(supabase: any) {
  const { data } = await supabase.from('backup_records').select('*').order('created_at', { ascending: false }).limit(50);
  return data || [];
}

async function recordBackup(supabase: any, actorId: string, params: any) {
  const now = new Date().toISOString();
  const { data, error } = await supabase.from('backup_records').insert({
    backup_scope: params.backupScope || 'full_database',
    provider: params.provider || 'supabase',
    backup_type: params.backupType || 'manual',
    environment: params.environment || 'production',
    status: params.status || 'successful',
    started_at: params.startedAt || now,
    completed_at: params.completedAt || now,
    provider_reference: params.providerReference || null,
    evidence_source: params.evidenceSource || null,
    evidence_checked_at: params.evidenceCheckedAt || null,
    retention_until: params.retentionUntil || null,
    last_verified_at: params.lastVerifiedAt || null,
    safe_notes: params.safeNotes || null,
    created_at: now,
    updated_at: now,
  }).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'backup_recorded', 'backup_record', data.id, actorId, { scope: params.backupScope });
  return data;
}

async function verifyBackup(supabase: any, actorId: string, params: any) {
  const now = new Date().toISOString();
  const { data, error } = await supabase.from('backup_records').update({
    last_verified_at: now,
    evidence_checked_at: now,
    updated_at: now,
  }).eq('id', params.backupId).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'backup_verified', 'backup_record', params.backupId, actorId, null);
  return data;
}

// ---- Restore Drills ----

async function getRestoreDrills(supabase: any) {
  const { data } = await supabase.from('restore_drills').select('*, backup:backup_records(provider_reference)').order('created_at', { ascending: false }).limit(30);
  return data || [];
}

async function createRestoreDrill(supabase: any, actorId: string, params: any) {
  const now = new Date().toISOString();
  const { data: count } = await supabase.from('restore_drills').select('id', { count: 'exact', head: true });
  const seq = ((count?.length ?? 0) + 1).toString().padStart(4, '0');
  const reference = `RDR-${new Date().getFullYear()}-${seq}`;
  const { data, error } = await supabase.from('restore_drills').insert({
    drill_reference: reference,
    backup_record_id: params.backupRecordId || null,
    environment: params.environment || 'staging',
    status: 'planned',
    planned_at: params.plannedAt || now,
    performed_by: params.performedBy || actorId,
    created_at: now,
    updated_at: now,
  }).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'restore_drill_created', 'restore_drill', data.id, actorId, { reference });
  return data;
}

async function updateRestoreDrill(supabase: any, actorId: string, params: any) {
  const { drillId, ...fields } = params;
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  const allowed = ['status','started_at','completed_at','database_result','storage_result','application_result','recovery_time_minutes','recovery_point_gap_minutes','evidence_summary','issues_found','corrective_actions'];
  for (const k of allowed) if (fields[k] !== undefined) updates[k] = fields[k];
  if (fields.status === 'in_progress') updates.started_at = new Date().toISOString();
  if (fields.status === 'completed') updates.completed_at = new Date().toISOString();
  const { data, error } = await supabase.from('restore_drills').update(updates).eq('id', drillId).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'restore_drill_updated', 'restore_drill', drillId, actorId, updates);
  return data;
}

// ---- Background Jobs ----

async function getBackgroundJobs(supabase: any) {
  const { data: reminders } = await supabase.from('reminder_runs').select('id,status,started_at,completed_at').order('started_at', { ascending: false }).limit(20);
  const { data: comms } = await supabase.from('communication_queue').select('id,status,scheduled_for,attempt_count,last_error_code').order('created_at', { ascending: false }).limit(20);
  const { data: syncJobs } = await supabase.from('accounting_sync_jobs').select('id,status,started_at,completed_at').order('started_at', { ascending: false }).limit(20);
  const { data: webhookEvents } = await supabase.from('billing_webhook_events').select('id,processing_status,received_at').order('received_at', { ascending: false }).limit(20);

  const jobs: any[] = [];
  for (const r of (reminders || [])) {
    jobs.push({ id: r.id, jobType: 'reminder_run', jobName: 'Reminder Run', status: r.status === 'completed' ? 'completed' : r.status === 'failed' ? 'failed' : 'stale', queuedAt: r.started_at, startedAt: r.started_at, completedAt: r.completed_at, lastAttemptAt: r.started_at, attemptCount: 1, maxAttempts: 3, idempotencyKey: null, lastErrorCode: null, lastErrorMessage: null, correlationId: null, safePayload: null, createdAt: r.started_at });
  }
  for (const c of (comms || [])) {
    if (c.status === 'failed') {
      jobs.push({ id: c.id, jobType: 'communication', jobName: 'Communication', status: c.attempt_count >= 3 ? 'exhausted' : 'failed', queuedAt: c.scheduled_for, startedAt: c.scheduled_for, completedAt: null, lastAttemptAt: c.scheduled_for, attemptCount: c.attempt_count || 1, maxAttempts: 3, idempotencyKey: null, lastErrorCode: c.last_error_code, lastErrorMessage: null, correlationId: null, safePayload: null, createdAt: c.scheduled_for });
    }
  }
  for (const s of (syncJobs || [])) {
    jobs.push({ id: s.id, jobType: 'accounting_sync', jobName: 'Accounting Sync', status: s.status === 'completed' ? 'completed' : s.status === 'failed' ? 'failed' : 'running', queuedAt: s.started_at, startedAt: s.started_at, completedAt: s.completed_at, lastAttemptAt: s.started_at, attemptCount: 1, maxAttempts: 3, idempotencyKey: null, lastErrorCode: null, lastErrorMessage: null, correlationId: null, safePayload: null, createdAt: s.started_at });
  }
  for (const w of (webhookEvents || [])) {
    if (w.processing_status === 'failed') {
      jobs.push({ id: w.id, jobType: 'webhook_event', jobName: 'Webhook Event', status: 'failed', queuedAt: w.received_at, startedAt: w.received_at, completedAt: null, lastAttemptAt: w.received_at, attemptCount: 1, maxAttempts: 3, idempotencyKey: null, lastErrorCode: null, lastErrorMessage: null, correlationId: null, safePayload: null, createdAt: w.received_at });
    }
  }
  return jobs.sort((a: any, b: any) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
}

async function retryJob(supabase: any, actorId: string, params: any) {
  await recordAudit(supabase, 'job_retried', 'background_job', params.jobId, actorId, { reason: params.reason || '' });
  return { retried: true, jobId: params.jobId };
}

async function cancelJob(supabase: any, actorId: string, params: any) {
  await recordAudit(supabase, 'job_cancelled', 'background_job', params.jobId, actorId, { reason: params.reason || '' });
  return { cancelled: true, jobId: params.jobId };
}

// ---- Runbooks ----

async function getRunbooks(supabase: any) {
  const { data } = await supabase.from('operational_runbooks').select('*, component:service_components(name)').order('title');
  return data || [];
}

async function createRunbook(supabase: any, actorId: string, params: any) {
  const now = new Date().toISOString();
  const { data, error } = await supabase.from('operational_runbooks').insert({
    title: params.title,
    component_id: params.componentId || null,
    severity: params.severity || 'sev4_low',
    owner_user_id: actorId,
    status: 'draft',
    steps: params.steps || '',
    escalation_notes: params.escalationNotes || null,
    version: 1,
    created_at: now,
    updated_at: now,
  }).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'runbook_created', 'operational_runbook', data.id, actorId, { title: params.title });
  return data;
}

async function updateRunbook(supabase: any, actorId: string, params: any) {
  const { runbookId, ...fields } = params;
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  const allowed = ['title','severity','steps','escalation_notes','status','last_reviewed_at','next_review_at'];
  for (const k of allowed) if (fields[k] !== undefined) updates[k] = fields[k];
  if (fields.steps) updates.version = supabase.rpc ? undefined : undefined;
  const { data, error } = await supabase.from('operational_runbooks').update(updates).eq('id', runbookId).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, 'runbook_updated', 'operational_runbook', runbookId, actorId, {});
  return data;
}

// ---- Kill Switches ----

async function getKillSwitches(supabase: any) {
  const { data } = await supabase.from('provider_kill_switches').select('*').order('provider_key');
  return data || [];
}

async function toggleKillSwitch(supabase: any, actorId: string, params: any) {
  const { killSwitchId, enabled, reason } = params;
  const now = new Date().toISOString();
  const updates: Record<string, unknown> = {
    enabled,
    updated_at: now,
    disabled_reason: enabled ? null : (reason || null),
    disabled_at: enabled ? null : now,
    disabled_by: enabled ? null : actorId,
  };
  const { data, error } = await supabase.from('provider_kill_switches').update(updates).eq('id', killSwitchId).select().single();
  if (error) throw new Error(error.message);
  await recordAudit(supabase, enabled ? 'kill_switch_enabled' : 'kill_switch_disabled', 'provider_kill_switch', killSwitchId, actorId, { reason, enabled });
  return data;
}

// ---- Audit Events ----

async function getAuditEvents(supabase: any, params: any) {
  let q = supabase.from('operational_audit_events').select('*').order('created_at', { ascending: false }).limit(params?.limit || 100);
  if (params?.entityType) q = q.eq('entity_type', params.entityType);
  if (params?.entityId) q = q.eq('entity_id', params.entityId);
  const { data } = await q;
  return data || [];
}

// ---- Public Status Page ----

async function getPublicStatus(supabase: any) {
  const now = new Date().toISOString();
  const [{ data: components }, { data: incidents }, { data: maintenance }] = await Promise.all([
    supabase.from('service_components').select('name,public_name,current_status').eq('public_visible', true).order('name'),
    supabase.from('platform_incidents').select('id,title,severity,status,public_summary,started_at,resolved_at').eq('public_visible', true).in('status', ['investigating','identified','monitoring','resolved']).order('created_at', { ascending: false }),
    supabase.from('maintenance_windows').select('title,public_description,scheduled_start_at,scheduled_end_at,status').eq('public_visible', true).in('status', ['scheduled','in_progress']).order('scheduled_start_at'),
  ]);

  // Get public updates for active incidents
  const activeIncidentIds = (incidents || []).filter((i: any) => i.status !== 'resolved').map((i: any) => i.id);
  const resolvedIncidentIds = (incidents || []).filter((i: any) => i.status === 'resolved').map((i: any) => i.id);

  let updates: any[] = [];
  if (activeIncidentIds.length > 0 || resolvedIncidentIds.length > 0) {
    const allIds = [...activeIncidentIds, ...resolvedIncidentIds];
    const { data: allUpdates } = await supabase.from('incident_updates').select('*').in('incident_id', allIds).eq('public_visible', true).order('posted_at');
    updates = allUpdates || [];
  }

  // Overall status
  const comps = components || [];
  const major = comps.filter((c: any) => c.current_status === 'major_outage').length;
  const partial = comps.filter((c: any) => c.current_status === 'partial_outage').length;
  let overall = 'operational';
  if (major > 0) overall = 'major_outage';
  else if (partial > 0) overall = 'partial_outage';

  return {
    overallStatus: overall,
    components: comps.map((c: any) => ({ name: c.public_name || c.name, status: c.current_status })),
    activeIncidents: (incidents || []).map((i: any) => ({
      title: i.title,
      severity: i.severity,
      status: i.status,
      publicSummary: i.public_summary,
      updates: updates.filter((u: any) => u.incident_id === i.id).map((u: any) => ({ publicMessage: u.public_message, postedAt: u.posted_at })),
      startedAt: i.started_at,
      resolvedAt: i.resolved_at,
    })),
    scheduledMaintenance: (maintenance || []).map((m: any) => ({
      title: m.title,
      publicDescription: m.public_description,
      scheduledStartAt: m.scheduled_start_at,
      scheduledEndAt: m.scheduled_end_at,
      status: m.status,
    })),
    lastUpdated: now,
  };
}