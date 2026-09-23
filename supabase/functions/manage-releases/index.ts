import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

// 17 default test cases
const DEFAULT_TEST_CASES = [
  { reference: "TC-PUB-001", title: "Public website renders all pages", module: "Public Website & Pricing", description: "Verify the home page, pricing, about, support, and legal pages load correctly", preconditions: "Production deployment active", test_steps: "1. Navigate to /\n2. Verify hero section loads\n3. Navigate to /pricing\n4. Verify plan cards display\n5. Navigate to /privacy, /terms, /cookies, /support\n6. Verify all pages render without errors", expected_result: "All public pages render correctly with proper content and no console errors", priority: "high", test_type: "functional" },
  { reference: "TC-FND-001", title: "Founding Garage application submission", module: "Founding Garage Application", description: "Submit a complete founding garage application through all 5 steps", preconditions: "Founding programme is open", test_steps: "1. Navigate to /founding-application\n2. Complete Step 1: Garage details\n3. Complete Step 2: Workshop details\n4. Complete Step 3: Current workflow\n5. Complete Step 4: GarageFlow needs\n6. Complete Step 5: Review and submit\n7. Verify success page displays", expected_result: "Application submitted successfully, success page displayed with reference number", priority: "critical", test_type: "functional" },
  { reference: "TC-INV-001", title: "Staff invitation and account creation", module: "Invitation & Account Creation", description: "Invite a staff member, accept invitation, and verify account", preconditions: "Garage owner logged in, staff email available", test_steps: "1. Owner invites a technician via Team page\n2. Verify invitation email sent\n3. Technician clicks invitation link\n4. Technician completes account setup\n5. Verify technician appears in Team list as active", expected_result: "Technician account created successfully, appears in team with correct role", priority: "critical", test_type: "functional" },
  { reference: "TC-SUB-001", title: "Subscription checkout and trial start", module: "Subscription & Billing", description: "Complete subscription checkout with trial and verify access", preconditions: "Stripe test mode configured, new garage created", test_steps: "1. Navigate to billing settings\n2. Select a paid plan\n3. Complete Stripe checkout in test mode\n4. Verify redirect to success page\n5. Verify trial status and expiry date\n6. Verify feature access during trial", expected_result: "Subscription active in trial, correct plan features available, billing portal accessible", priority: "critical", test_type: "payment" },
  { reference: "TC-WKS-001", title: "Create and manage workshop booking", module: "Workshop Diary & Bookings", description: "Create a booking, move through statuses, and complete", preconditions: "Garage configured, customer and vehicle created", test_steps: "1. Navigate to workshop calendar\n2. Create new booking for a customer vehicle\n3. Select service type (MOT)\n4. Assign technician and bay\n5. Confirm booking\n6. Mark as arrived\n7. Mark as in progress\n8. Mark as ready\n9. Mark as completed", expected_result: "Booking flows through all statuses correctly, timeline events recorded", priority: "critical", test_type: "functional" },
  { reference: "TC-JOB-001", title: "Digital job card full workflow", module: "Digital Job Cards", description: "Create a job card, add tasks, labour, inspections, and findings", preconditions: "Booking exists and can be converted to job", test_steps: "1. Create job card from booking\n2. Add tasks to job\n3. Start timer on a task\n4. Add labour entry\n5. Start an inspection from template\n6. Complete inspection responses\n7. Report a finding from inspection\n8. Add parts to job\n9. Mark job as quality check\n10. Mark job as completed", expected_result: "Full job card workflow completes, all sub-records created correctly", priority: "critical", test_type: "functional" },
  { reference: "TC-QTE-001", title: "Quote creation and customer approval", module: "Quotes & Customer Approvals", description: "Create quote with lines, send to customer, receive approval", preconditions: "Customer with email configured, vehicle exists", test_steps: "1. Create new quote for customer/vehicle\n2. Add labour and parts lines\n3. Mark as ready to send\n4. Send to customer\n5. Open customer quote link\n6. Select line items to approve\n7. Submit approval decision\n8. Verify garage sees approval status", expected_result: "Quote sent, customer approves selected lines, garage sees updated quote status", priority: "critical", test_type: "functional" },
  { reference: "TC-PRT-001", title: "Parts stock tracking end-to-end", module: "Parts & Stock", description: "Create part, receive stock, reserve for job, issue to job", preconditions: "Supplier created, stock location configured", test_steps: "1. Create new part with stock tracking\n2. Create purchase order for supplier\n3. Receive delivery against PO\n4. Verify stock balance updated\n5. Add part to job\n6. Reserve stock for job\n7. Issue stock to job\n8. Verify stock movement records", expected_result: "Stock levels update correctly through all movements, audit trail complete", priority: "high", test_type: "functional" },
  { reference: "TC-INV-002", title: "Invoice creation and payment", module: "Invoices & Payments", description: "Create invoice, issue, record payment, verify status", preconditions: "Payment account configured, customer exists", test_steps: "1. Create invoice for customer\n2. Issue invoice\n3. Verify invoice accessible via token link\n4. Record payment via Stripe test mode\n5. Verify invoice status updates to paid\n6. Verify payment allocation recorded", expected_result: "Invoice lifecycle complete, payment recorded, balances updated correctly", priority: "critical", test_type: "payment" },
  { reference: "TC-SEC-001", title: "Tenant isolation — cross-garage access denied", module: "Security & Tenant Isolation", description: "Verify Garage A cannot access Garage B data", preconditions: "Two garages with separate users", test_steps: "1. Login as Garage A owner\n2. Attempt to access Garage B customer list via direct API\n3. Attempt to view Garage B job via direct ID\n4. Attempt to access Garage B invoice\n5. Verify all attempts return access denied", expected_result: "All cross-garage access attempts denied with appropriate error", priority: "critical", test_type: "security" },
  { reference: "TC-SEC-002", title: "Role-based access — technician restrictions", module: "Security & Tenant Isolation", description: "Verify technician cannot access owner-only features", preconditions: "Technician user active", test_steps: "1. Login as technician\n2. Attempt to access billing settings\n3. Attempt to access garage settings\n4. Attempt to invite staff\n5. Attempt to access admin pages", expected_result: "All owner-only routes blocked for technician role", priority: "critical", test_type: "security" },
  { reference: "TC-SEC-003", title: "RLS enabled on all exposed tables", module: "Security & Tenant Isolation", description: "Verify Row Level Security is active on every public-schema table", preconditions: "Database admin access", test_steps: "1. Query pg_tables for public schema\n2. Verify each table has RLS enabled\n3. Verify policies exist for each table\n4. Test anonymous access denied on all tables", expected_result: "All public tables have RLS enabled with appropriate policies", priority: "critical", test_type: "security" },
  { reference: "TC-SEC-004", title: "Suspended user loses all access", module: "Security & Tenant Isolation", description: "Verify suspended users cannot access any garage data", preconditions: "Active user that can be suspended", test_steps: "1. Login as active user\n2. Owner suspends user\n3. Attempt to access any dashboard page as suspended user\n4. Verify immediate redirect or access denied", expected_result: "Suspended user blocked from all authenticated routes", priority: "high", test_type: "security" },
  { reference: "TC-SEC-005", title: "Private storage signed URL enforcement", module: "Security & Tenant Isolation", description: "Verify private documents require authorised signed access", preconditions: "Private document uploaded to storage", test_steps: "1. Upload private document\n2. Attempt direct URL access without auth\n3. Attempt direct URL access as unauthorised user\n4. Access via signed URL as authorised user\n5. Verify signed URL expires", expected_result: "Unauthorised access denied, signed URLs work with expiry", priority: "high", test_type: "security" },
  { reference: "TC-PMT-001", title: "Stripe webhook signature verification", module: "Payment & Billing Verification", description: "Verify Stripe webhooks are validated with correct signatures", preconditions: "Stripe test mode webhook endpoint configured", test_steps: "1. Send test webhook with valid signature\n2. Verify event processed\n3. Send webhook with invalid signature\n4. Verify event rejected\n5. Send duplicate webhook\n6. Verify idempotency handling", expected_result: "Valid webhooks processed, invalid signatures rejected, duplicates handled", priority: "critical", test_type: "payment" },
  { reference: "TC-DAT-001", title: "Database backup evidence current", module: "Data Integrity & Backups", description: "Verify backup records exist and are verified", preconditions: "Backup system configured", test_steps: "1. Check operations dashboard for latest backup\n2. Verify backup status is successful\n3. Verify backup was verified within retention period\n4. Check storage backup separate from database\n5. Verify restore drill completed", expected_result: "Both database and storage backups verified, restore drill passed", priority: "critical", test_type: "data_integrity" },
  { reference: "TC-INT-001", title: "Email delivery verification", module: "Integrations & Communications", description: "Verify Resend email delivery works", preconditions: "Resend configured with verified domain", test_steps: "1. Trigger portal invitation email\n2. Verify email queued in communications\n3. Verify delivery status updates\n4. Check email received at test address\n5. Verify no real customers received test emails", expected_result: "Email delivered successfully, no leakage to real customers", priority: "critical", test_type: "integration" },
  { reference: "TC-ACC-001", title: "Keyboard navigation on key journeys", module: "Accessibility & Compatibility", description: "Verify all key workflows can be completed via keyboard", preconditions: "Standard browser", test_steps: "1. Navigate to workshop calendar using Tab\n2. Create booking using keyboard only\n3. Navigate job card using keyboard\n4. Activate all interactive elements via keyboard\n5. Verify visible focus states throughout", expected_result: "All key workflows completable via keyboard with visible focus indicators", priority: "medium", test_type: "accessibility" },
  { reference: "TC-ACC-002", title: "Mobile and tablet responsiveness", module: "Accessibility & Compatibility", description: "Verify responsive layout on different device sizes", preconditions: "Multiple device emulators", test_steps: "1. Test dashboard at 1920px (desktop)\n2. Test at 1024px (tablet landscape)\n3. Test at 768px (tablet portrait)\n4. Test at 375px (mobile)\n5. Verify no horizontal overflow\n6. Verify navigation adapts correctly", expected_result: "Pages render correctly at all breakpoints without overflow", priority: "medium", test_type: "compatibility" },
];

// 25 default launch gates
const DEFAULT_GATES = [
  { gateKey: "functional_uat_complete", title: "All critical and high test cases passed", category: "functional", blocking: true },
  { gateKey: "tenant_isolation_verified", title: "Tenant isolation verified across all roles", category: "security", blocking: true },
  { gateKey: "rls_all_tables", title: "RLS enabled on every exposed table", category: "security", blocking: true },
  { gateKey: "no_secrets_exposed", title: "No service-role or secret keys in browser bundles", category: "security", blocking: true },
  { gateKey: "webhook_signatures", title: "All webhooks verify provider signatures", category: "security", blocking: true },
  { gateKey: "stripe_test_mode_passed", title: "Stripe payment flows tested in test mode", category: "payment", blocking: true },
  { gateKey: "subscription_billing_verified", title: "Subscription checkout, upgrade, downgrade, cancel verified", category: "payment", blocking: true },
  { gateKey: "stripe_connect_verified", title: "Stripe Connect onboarding and payments verified", category: "payment", blocking: true },
  { gateKey: "backup_current", title: "Database and Storage backup evidence current", category: "data", blocking: true },
  { gateKey: "restore_drill_passed", title: "Restore drill completed successfully", category: "data", blocking: true },
  { gateKey: "migrations_ordered", title: "All migrations ordered and repeatable", category: "data", blocking: true },
  { gateKey: "email_delivery_verified", title: "Email delivery verified with Resend", category: "integration", blocking: true },
  { gateKey: "xero_sync_tested", title: "Xero sync tested with test organisation", category: "integration", blocking: false },
  { gateKey: "ai_receptionist_tested", title: "AI receptionist tested without real calls", category: "integration", blocking: false },
  { gateKey: "scheduled_jobs_verified", title: "Scheduled jobs configured and tested", category: "integration", blocking: true },
  { gateKey: "keyboard_navigation", title: "Keyboard navigation verified on key journeys", category: "accessibility", blocking: false },
  { gateKey: "mobile_responsive", title: "Mobile and tablet responsive verified", category: "accessibility", blocking: false },
  { gateKey: "browser_compatibility", title: "Chrome, Firefox, Edge compatibility verified", category: "accessibility", blocking: false },
  { gateKey: "legal_pages_present", title: "Privacy, terms, cookies pages present and correct", category: "legal", blocking: true },
  { gateKey: "production_domain_https", title: "Production domain with HTTPS configured", category: "operational", blocking: true },
  { gateKey: "production_supabase", title: "Production Supabase project configured", category: "operational", blocking: true },
  { gateKey: "secrets_configured", title: "All production secrets and env vars configured", category: "operational", blocking: true },
  { gateKey: "monitoring_active", title: "Monitoring and alerting active", category: "operational", blocking: true },
  { gateKey: "status_page_ready", title: "Public status page configured", category: "operational", blocking: false },
  { gateKey: "rollback_plan_ready", title: "Rollback plan documented and tested", category: "operational", blocking: true },
];

// Allowed MIME types and max size for evidence uploads
const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg", "image/webp", "application/pdf", "text/plain"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

async function getTesterTestResultIds(db: any, userId: string): Promise<string[]> {
  const { data } = await db.from("release_test_results").select("id").eq("tester_user_id", userId);
  return (data || []).map((r: any) => r.id);
}

function sanitiseFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").substring(0, 100);
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabaseClient = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authErr } = await supabaseClient.auth.getUser();
    if (authErr || !user) return new Response(JSON.stringify({ code: "Unauthorized", message: "Not authenticated" }), { status: 401, headers: corsHeaders });

    const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false } });
    const { data: internalRole, error: internalRoleErr } = await admin
      .from("internal_user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["platform_admin", "platform_owner"])
      .maybeSingle();
    if (internalRoleErr) throw new Error(internalRoleErr.message);
    const isOwner = Boolean(internalRole);

    const body = await req.json();
    const { action } = body;
    const db = supabaseClient;
    const now = new Date().toISOString();

    async function userLabel(userId: string | null | undefined) {
      if (!userId) return null;
      const { data, error } = await admin.auth.admin.getUserById(userId);
      if (error || !data.user) return null;
      return data.user.user_metadata?.full_name || data.user.user_metadata?.name || data.user.email || null;
    }

    // ---- Helper: record audit event ----
    async function auditEvent(eventType: string, safeMetadata: Record<string, unknown>) {
      try {
        await db.from("operational_audit_events").insert({
          actor_user_id: user.id,
          event_type: `release.${eventType}`,
          safe_metadata: safeMetadata,
          created_at: now,
        });
      } catch { /* audit failure must not block the main action */ }
    }

    // ---- Helper: verify tester is assigned to a result ----
    async function isTesterAssignedToResult(resultId: string): Promise<boolean> {
      const { data } = await db.from("release_test_results").select("tester_user_id").eq("id", resultId).single();
      return data?.tester_user_id === user.id;
    }

    // ---- Helper: verify tester can access a test run ----
    async function testerHasAccessToRun(runId: string): Promise<boolean> {
      const { data } = await db.from("release_test_results").select("id").eq("test_run_id", runId).eq("tester_user_id", user.id);
      return (data || []).length > 0;
    }

    // ---- Release Versions ----
    if (action === "get_release_dashboard") {
      // Access control: only owners or assigned testers
      const { data: versions } = await db.from("release_versions").select("*").order("created_at", { ascending: false }).limit(1);
      const currentVersion = versions?.[0] || null;
      const versionId = currentVersion?.id;

      // Non-owners can only see if they have test results assigned
      if (!isOwner && versionId) {
        const { data: testerResults } = await db.from("release_test_results").select("id").eq("tester_user_id", user.id);
        if (!testerResults || testerResults.length === 0) {
          return new Response(JSON.stringify({ code: "OK", data: { currentVersion: null, decision: null, readinessScore: 0, testStats: { total: 0, passed: 0, failed: 0, blocked: 0, untested: 0, completionPercentage: 0 }, openIssuesBySeverity: { critical: 0, high: 0, medium: 0, low: 0 }, blockingGates: [], securityStatus: "not_started", integrationStatus: "not_started", coverageByModule: [], latestBackup: null, latestRestoreDrill: null, rollbackReady: false } }), { headers: corsHeaders });
        }
      }

      let decisionData = null, testStats = { total: 0, passed: 0, failed: 0, blocked: 0, untested: 0, completionPercentage: 0 };
      let openIssuesBySeverity = { critical: 0, high: 0, medium: 0, low: 0 };
      let blockingGates: any[] = [], securityStatus = "not_started", integrationStatus = "not_started";
      let coverageByModule: any[] = [], latestBackup = null, latestRestoreDrill = null;

      if (versionId) {
        const [{ data: dec }, { data: results }, { data: issues }, { data: gates }] = await Promise.all([
          db.from("release_decisions").select("*").eq("release_version_id", versionId).order("decided_at", { ascending: false }).limit(1),
          db.from("release_test_results").select("status, test_case_id").in("test_run_id", db.from("release_test_runs").select("id").eq("release_version_id", versionId)),
          db.from("release_issues").select("severity").eq("release_version_id", versionId).not("status", "in", '("closed","resolved")'),
          db.from("release_gates").select("*").eq("release_version_id", versionId).eq("blocking", true),
        ]);
        decisionData = dec?.[0] || null;

        const resArr = results || [];
        testStats.total = resArr.length;
        testStats.passed = resArr.filter((r: any) => r.status === "passed").length;
        testStats.failed = resArr.filter((r: any) => r.status === "failed").length;
        testStats.blocked = resArr.filter((r: any) => r.status === "blocked").length;
        testStats.untested = resArr.filter((r: any) => r.status === "not_started").length;
        testStats.completionPercentage = testStats.total > 0 ? Math.round((testStats.passed / testStats.total) * 100) : 0;

        for (const iss of (issues || [])) { if (iss.severity === "critical") openIssuesBySeverity.critical++; else if (iss.severity === "high") openIssuesBySeverity.high++; else if (iss.severity === "medium") openIssuesBySeverity.medium++; else openIssuesBySeverity.low++; }
        blockingGates = (gates || []).filter((g: any) => g.status === "failed" || g.status === "blocked");
      }

      let score = 0;
      if (versionId) {
        const { data: allGates } = await db.from("release_gates").select("*").eq("release_version_id", versionId);
        const gs = allGates || [];
        const weightMap: Record<string, number> = { functional: 30, security: 25, payment: 15, data: 10, integration: 10, accessibility: 10, legal: 5, operational: 5 };
        let totalWeight = 0, earnedWeight = 0;
        for (const g of gs) {
          const w = weightMap[g.category] || 5;
          totalWeight += w;
          if (g.status === "passed") earnedWeight += w;
          else if (g.status === "in_progress") earnedWeight += w * 0.5;
        }
        score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
      }

      if (versionId) {
        const { data: critIssues } = await db.from("release_issues").select("id").eq("release_version_id", versionId).eq("severity", "critical").not("status", "in", '("closed","accepted_risk")');
        if ((critIssues || []).length > 0) score = Math.min(score, 49);
      }

      return new Response(JSON.stringify({ code: "OK", data: { currentVersion, decision: decisionData, readinessScore: score, testStats, openIssuesBySeverity, blockingGates, securityStatus, integrationStatus, coverageByModule, latestBackup, latestRestoreDrill, rollbackReady: false } }), { headers: corsHeaders });
    }

    if (action === "list_release_versions") {
      if (!isOwner) throw new Error("Only platform admins can list release versions");
      const { data, error } = await db.from("release_versions").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "create_release_version") {
      if (!isOwner) throw new Error("Only platform admins can create releases");
      if (!body.versionName || !body.environment) throw new Error("Version name and environment are required");

      // Check uniqueness
      const { data: existing } = await db.from("release_versions").select("id").eq("version_name", body.versionName).maybeSingle();
      if (existing) throw new Error("A release with this version name already exists");

      // Validate target date
      if (body.targetReleaseAt && isNaN(Date.parse(body.targetReleaseAt))) throw new Error("Invalid target release date");

      const { data: version, error } = await db.from("release_versions").insert({
        version_name: body.versionName.trim(),
        environment: body.environment,
        commit_reference: body.commitReference ? body.commitReference.trim() : null,
        release_notes: body.releaseNotes || null,
        target_release_at: body.targetReleaseAt || null,
        status: "draft",
        created_by: user.id,
        created_at: now,
        updated_at: now,
      }).select().single();
      if (error) throw new Error(error.message);

      // Auto-seed 25 gates
      let gatesCreated = 0;
      let gatesError = null;
      try {
        const gateRows = DEFAULT_GATES.map(g => ({
          release_version_id: version.id,
          gate_key: g.gateKey,
          title: g.title,
          category: g.category,
          blocking: g.blocking,
          status: "not_started",
          created_at: now,
          updated_at: now,
        }));
        const { error: gateErr } = await db.from("release_gates").upsert(gateRows, { onConflict: "release_version_id,gate_key" });
        if (!gateErr) gatesCreated = gateRows.length;
        else gatesError = gateErr.message;
      } catch (e: any) {
        gatesError = e.message;
      }

      await auditEvent("create_release_version", { versionId: version.id, versionName: version.version_name, gatesCreated });

      return new Response(JSON.stringify({
        code: "OK",
        data: version,
        meta: {
          gatesSeeded: gatesCreated,
          gatesPartial: gatesError ? true : false,
          gatesError: gatesError || undefined,
        }
      }), { headers: corsHeaders });
    }

    if (action === "update_release_version") {
      if (!isOwner) throw new Error("Only platform admins");
      const { data, error } = await db.from("release_versions").update({
        version_name: body.versionName, environment: body.environment,
        commit_reference: body.commitReference, release_notes: body.releaseNotes,
        status: body.status, target_release_at: body.targetReleaseAt,
        updated_at: now,
      }).eq("id", body.releaseVersionId).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    // ---- Seed Default Test Cases (idempotent) ----
    if (action === "seed_default_test_cases") {
      if (!isOwner) throw new Error("Only platform admins can seed test cases");

      let created = 0, updated = 0, skipped = 0;

      for (const tc of DEFAULT_TEST_CASES) {
        const { data: existing } = await db.from("release_test_cases").select("id,title,description,test_steps,expected_result,priority,test_type").eq("reference", tc.reference).maybeSingle();

        if (!existing) {
          const { error: insErr } = await db.from("release_test_cases").insert({
            reference: tc.reference, title: tc.title, module: tc.module,
            description: tc.description, preconditions: tc.preconditions,
            test_steps: tc.test_steps, expected_result: tc.expected_result,
            priority: tc.priority, test_type: tc.test_type,
            automated: false, active: true,
            created_at: now, updated_at: now,
          });
          if (insErr) throw new Error(`Failed to create ${tc.reference}: ${insErr.message}`);
          created++;
        } else {
          // Update if default content is missing (but don't overwrite customisations unnecessarily)
          let needsUpdate = false;
          const up: Record<string, string> = {};
          if (!existing.title || existing.title.trim() === "") { up.title = tc.title; needsUpdate = true; }
          if (!existing.description || existing.description.trim() === "") { up.description = tc.description; needsUpdate = true; }
          if (!existing.test_steps || existing.test_steps.trim() === "") { up.test_steps = tc.test_steps; needsUpdate = true; }
          if (!existing.expected_result || existing.expected_result.trim() === "") { up.expected_result = tc.expected_result; needsUpdate = true; }
          if (!existing.priority) { up.priority = tc.priority; needsUpdate = true; }
          if (!existing.test_type) { up.test_type = tc.test_type; needsUpdate = true; }

          if (needsUpdate) {
            up.updated_at = now;
            const { error: updErr } = await db.from("release_test_cases").update(up).eq("id", existing.id);
            if (updErr) throw new Error(`Failed to update ${tc.reference}: ${updErr.message}`);
            updated++;
          } else {
            skipped++;
          }
        }
      }

      await auditEvent("seed_default_test_cases", { created, updated, skipped, total: DEFAULT_TEST_CASES.length });
      return new Response(JSON.stringify({ code: "OK", data: { created, updated, skipped, total: DEFAULT_TEST_CASES.length } }), { headers: corsHeaders });
    }

    // ---- Test Cases ----
    if (action === "list_test_cases") {
      if (!isOwner) {
        // Testers can only see test cases assigned to their test run
        const testerResultIds = await getTesterTestResultIds(db, user.id);
        if (testerResultIds.length === 0) return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders });
        const { data: results } = await db.from("release_test_results").select("test_case_id").in("id", testerResultIds);
        const tcIds = [...new Set((results || []).map((r: any) => r.test_case_id))];
        if (tcIds.length === 0) return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders });
        const { data, error } = await db.from("release_test_cases").select("*").in("id", tcIds).order("module").order("priority");
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      const { data, error } = await db.from("release_test_cases").select("*").eq("active", true).order("module").order("priority");
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "create_test_case") { if (!isOwner) throw new Error("Only platform admins"); const { data, error } = await db.from("release_test_cases").insert({ reference: body.reference, title: body.title, module: body.module, description: body.description, preconditions: body.preconditions, test_steps: body.testSteps, expected_result: body.expectedResult, priority: body.priority, test_type: body.testType, automated: body.automated || false, active: true, created_at: now, updated_at: now }).select().single(); if (error) throw new Error(error.message); return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders }); }
    if (action === "update_test_case") { if (!isOwner) throw new Error("Only platform admins"); const { data, error } = await db.from("release_test_cases").update({ title: body.title, description: body.description, preconditions: body.preconditions, test_steps: body.testSteps, expected_result: body.expectedResult, priority: body.priority, active: body.active, updated_at: now }).eq("id", body.testCaseId).select().single(); if (error) throw new Error(error.message); return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders }); }

    // ---- Test Runs ----
    if (action === "list_test_runs") {
      let query = db.from("release_test_runs").select("*, release:release_versions(version_name)").order("created_at", { ascending: false });
      if (!isOwner) {
        // Testers only see runs they have results in
        const { data: testerResults } = await db.from("release_test_results").select("test_run_id").eq("tester_user_id", user.id);
        const runIds = [...new Set((testerResults || []).map((r: any) => r.test_run_id))];
        if (runIds.length === 0) return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders });
        query = query.in("id", runIds);
      }
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      const enriched = await Promise.all((data || []).map(async (r: any) => {
        const { count } = await db.from("release_test_results").select("id", { count: "exact", head: true }).eq("test_run_id", r.id);
        const { data: stats } = await db.from("release_test_results").select("status").eq("test_run_id", r.id);
        const statusArr = (stats || []).map((s: any) => s.status);
        return { ...r, releaseVersionName: r.release?.version_name, totalTests: count || 0, passedCount: statusArr.filter((s: string) => s === "passed").length, failedCount: statusArr.filter((s: string) => s === "failed").length, blockedCount: statusArr.filter((s: string) => s === "blocked").length };
      }));
      return new Response(JSON.stringify({ code: "OK", data: enriched }), { headers: corsHeaders });
    }

    if (action === "get_test_run") {
      const { data: run } = await db.from("release_test_runs").select("*, release:release_versions(version_name)").eq("id", body.testRunId).single();
      if (!run) throw new Error("Test run not found");

      // Access check: owner or tester assigned to this run
      if (!isOwner) {
        const hasAccess = await testerHasAccessToRun(run.id);
        if (!hasAccess) throw new Error("Access denied");
      }

      let resultsQuery = db.from("release_test_results").select("*, test_case:release_test_cases(*)").eq("test_run_id", body.testRunId);
      if (!isOwner) resultsQuery = resultsQuery.eq("tester_user_id", user.id);
      const { data: results } = await resultsQuery.order("created_at");

      const enriched = (results || []).map((r: any) => ({ ...r, testCaseTitle: r.test_case?.title, testCaseReference: r.test_case?.reference, testCaseModule: r.test_case?.module, testCasePriority: r.test_case?.priority, testCaseType: r.test_case?.test_type, testCaseSteps: r.test_case?.test_steps, testCaseExpected: r.test_case?.expected_result, testCasePreconditions: r.test_case?.preconditions }));
      return new Response(JSON.stringify({ code: "OK", data: { run: { ...run, releaseVersionName: run.release?.version_name }, results: enriched } }), { headers: corsHeaders });
    }

    if (action === "create_test_run") { if (!isOwner) throw new Error("Only platform admins"); const { data: run } = await db.from("release_test_runs").insert({ release_version_id: body.releaseVersionId, environment: body.environment || "uat", created_by: user.id, notes: body.notes }).select().single(); if (body.testCaseIds && body.testCaseIds.length > 0) { const results = body.testCaseIds.map((tcId: string) => ({ test_run_id: run.id, test_case_id: tcId, status: "not_started", created_at: now, updated_at: now })); await db.from("release_test_results").insert(results); } await auditEvent("create_test_run", { testRunId: run.id, releaseVersionId: body.releaseVersionId }); return new Response(JSON.stringify({ code: "OK", data: run }), { headers: corsHeaders }); }
    if (action === "update_test_run_status") { if (!isOwner) throw new Error("Only platform admins"); const updates: any = { status: body.status, updated_at: now }; if (body.status === "in_progress") updates.started_at = now; if (body.status === "completed") updates.completed_at = now; await db.from("release_test_runs").update(updates).eq("id", body.testRunId); return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders }); }

    // ---- Test Results ----
    if (action === "update_test_result") {
      const { data: existing } = await db.from("release_test_results").select("tester_user_id,test_run_id").eq("id", body.resultId).single();
      if (!existing) throw new Error("Test result not found");

      if (!isOwner && existing.tester_user_id !== user.id) throw new Error("Only assigned testers or admins can update results");

      // Check test run is still open
      const { data: run } = await db.from("release_test_runs").select("status,release_version_id").eq("id", existing.test_run_id).single();
      if (run && run.status === "completed" || run?.status === "cancelled") throw new Error("Test run is no longer open");

      // Check release decision not finalised
      const { data: decision } = await db.from("release_decisions").select("id").eq("release_version_id", run?.release_version_id).maybeSingle();
      if (decision) throw new Error("Release decision has already been recorded");

      const updates: any = { status: body.status, actual_result: body.actualResult, evidence_notes: body.evidenceNotes, browser: body.browser, device: body.device, tested_at: now, updated_at: now, tester_user_id: user.id };
      if (body.evidenceFilePath) updates.evidence_file_path = body.evidenceFilePath;
      const { data, error } = await db.from("release_test_results").update(updates).eq("id", body.resultId).select("*, test_case:release_test_cases(*)").single();
      if (error) throw new Error(error.message);
      await auditEvent("update_test_result", { resultId: body.resultId, status: body.status });
      return new Response(JSON.stringify({ code: "OK", data: { ...data, testCaseTitle: data.test_case?.title, testCaseReference: data.test_case?.reference } }), { headers: corsHeaders });
    }

    // ---- Issues ----
    if (action === "list_issues") {
      let q = db.from("release_issues").select("*, test_case:release_test_cases(reference,title)").order("created_at", { ascending: false });
      if (!isOwner) {
        q = q.or(`assigned_to.eq.${user.id},reported_by.eq.${user.id}`);
      }
      if (body.releaseVersionId) q = q.eq("release_version_id", body.releaseVersionId);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      const enriched = await Promise.all((data || []).map(async (r: any) => ({
        ...r,
        assignedToName: await userLabel(r.assigned_to),
        reportedByName: await userLabel(r.reported_by),
        testCaseReference: r.test_case?.reference,
        testCaseTitle: r.test_case?.title,
      })));
      return new Response(JSON.stringify({ code: "OK", data: enriched }), { headers: corsHeaders });
    }

    if (action === "get_issue") {
      const { data: issue, error } = await db.from("release_issues").select("*, test_case:release_test_cases(reference,title)").eq("id", body.issueId).single();
      if (error) throw new Error(error.message);
      if (!isOwner && issue.assigned_to !== user.id && issue.reported_by !== user.id) throw new Error("Access denied");
      return new Response(JSON.stringify({ code: "OK", data: {
        ...issue,
        assignedToName: await userLabel(issue.assigned_to),
        reportedByName: await userLabel(issue.reported_by),
        testCaseReference: issue.test_case?.reference,
        testCaseTitle: issue.test_case?.title,
      } }), { headers: corsHeaders });
    }

    if (action === "create_issue") { if (!isOwner) throw new Error("Only platform admins"); const ref = `ISS-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 99999)).padStart(5, "0")}`; const { data, error } = await db.from("release_issues").insert({ issue_reference: ref, release_version_id: body.releaseVersionId, test_result_id: body.testResultId, title: body.title, description: body.description, module: body.module, severity: body.severity, priority: body.priority, assigned_to: body.assignedTo, reported_by: user.id, reproduction_steps: body.reproductionSteps, expected_result: body.expectedResult, actual_result: body.actualResult }).select().single(); if (error) throw new Error(error.message); await auditEvent("create_issue", { issueId: data.id, issueReference: ref, severity: body.severity }); return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders }); }
    if (action === "update_issue") {
      const { data: issue } = await db.from("release_issues").select("assigned_to,reported_by").eq("id", body.issueId).single();
      if (!isOwner && issue?.assigned_to !== user.id && issue?.reported_by !== user.id) throw new Error("Access denied");
      const updates: any = { status: body.status, priority: body.priority !== undefined ? body.priority : undefined, assigned_to: body.assignedTo !== undefined ? body.assignedTo : undefined, resolution_notes: body.resolutionNotes, updated_at: now };
      if (body.status === "resolved") updates.fixed_at = now;
      if (body.status === "closed" || body.status === "ready_for_retest") updates.verified_at = now;
      Object.keys(updates).forEach(k => updates[k] === undefined && delete updates[k]);
      const { data, error } = await db.from("release_issues").update(updates).eq("id", body.issueId).select().single();
      if (error) throw new Error(error.message);
      await auditEvent("update_issue", { issueId: body.issueId, status: body.status });
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "accept_issue_risk") { if (!isOwner) throw new Error("Only platform admins"); if (!body.reason) throw new Error("Reason required to accept risk"); const { data, error } = await db.from("release_issues").update({ status: "accepted_risk", resolution_notes: body.reason, updated_at: now }).eq("id", body.issueId).select().single(); if (error) throw new Error(error.message); await auditEvent("accept_issue_risk", { issueId: body.issueId }); return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders }); }

    // ---- Gates ----
    if (action === "list_gates") {
      const { data, error } = await db.from("release_gates").select("*").eq("release_version_id", body.releaseVersionId).order("category").order("blocking");
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "update_gate") { if (!isOwner) throw new Error("Only platform admins"); const { data, error } = await db.from("release_gates").update({ status: body.status, evidence_summary: body.evidenceSummary, verified_by: user.id, verified_at: now, updated_at: now }).eq("id", body.gateId).select().single(); if (error) throw new Error(error.message); return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders }); }
    if (action === "seed_release_gates") {
      if (!isOwner) throw new Error("Only platform admins");
      if (!body.releaseVersionId) throw new Error("Release version ID required");
      const gates = DEFAULT_GATES;
      const gateRows = gates.map(g => ({
        release_version_id: body.releaseVersionId,
        gate_key: g.gateKey,
        title: g.title,
        category: g.category,
        blocking: g.blocking,
        status: "not_started",
        created_at: now,
        updated_at: now,
      }));
      // Use upsert to avoid duplicates — only inserts missing gates, doesn't overwrite existing results
      const { data: existingGates } = await db.from("release_gates").select("id,gate_key,status,evidence_summary").eq("release_version_id", body.releaseVersionId);
      const existingKeys = new Set((existingGates || []).map((g: any) => g.gate_key));
      const toInsert = gateRows.filter(g => !existingKeys.has(g.gate_key));

      if (toInsert.length === 0) {
        return new Response(JSON.stringify({ code: "OK", data: { created: 0, skipped: gateRows.length, message: "All gates already present" } }), { headers: corsHeaders });
      }

      const { error } = await db.from("release_gates").insert(toInsert);
      if (error) throw new Error(error.message);
      await auditEvent("seed_release_gates", { releaseVersionId: body.releaseVersionId, created: toInsert.length });
      return new Response(JSON.stringify({ code: "OK", data: { created: toInsert.length, skipped: gateRows.length - toInsert.length } }), { headers: corsHeaders });
    }

    // ---- Seed Gates (for backwards compatibility) ----
    if (action === "seed_gates") {
      if (!isOwner) throw new Error("Only platform admins");
      const gates = body.gates || [];
      const rows = gates.map((g: any) => ({ release_version_id: body.releaseVersionId, gate_key: g.gateKey, title: g.title, category: g.category, blocking: g.blocking, status: "not_started", created_at: now, updated_at: now }));
      const { error } = await db.from("release_gates").upsert(rows, { onConflict: "release_version_id,gate_key" });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: { seeded: rows.length } }), { headers: corsHeaders });
    }

    // ---- Seed Test Cases (for backwards compatibility) ----
    if (action === "seed_test_cases") {
      if (!isOwner) throw new Error("Only platform admins");
      const cases = body.testCases || [];
      const rows = cases.map((tc: any) => ({ reference: tc.reference, title: tc.title, module: tc.module, description: tc.description, preconditions: tc.preconditions, test_steps: tc.testSteps, expected_result: tc.expectedResult, priority: tc.priority, test_type: tc.testType, automated: tc.automated || false, active: true, created_at: now, updated_at: now }));
      const { error } = await db.from("release_test_cases").upsert(rows, { onConflict: "reference" });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: { seeded: rows.length } }), { headers: corsHeaders });
    }

    // ---- Decision ----
    if (action === "get_decision") {
      const { data, error } = await db.from("release_decisions").select("*").eq("release_version_id", body.releaseVersionId).order("decided_at", { ascending: false }).limit(1);
      if (error) throw new Error(error.message);
      const d = data?.[0] || null;
      return new Response(JSON.stringify({ code: "OK", data: d ? { ...d, decidedByName: await userLabel(d.decided_by) } : null }), { headers: corsHeaders });
    }
    if (action === "make_decision") {
      if (!isOwner) throw new Error("Only platform admins");
      const { data, error } = await db.from("release_decisions").insert({ release_version_id: body.releaseVersionId, decision: body.decision, readiness_score: body.readinessScore, summary: body.summary, blocking_reasons: body.blockingReasons, accepted_risks: body.acceptedRisks, conditions: body.conditions, rollback_reference: body.rollbackReference, decided_by: user.id }).select().single();
      if (error) throw new Error(error.message);
      const newStatus = body.decision === "GO" ? "released" : body.decision === "CONDITIONAL_GO" ? "ready_for_decision" : "in_testing";
      await db.from("release_versions").update({ status: newStatus, updated_at: now }).eq("id", body.releaseVersionId);
      await auditEvent("make_decision", { releaseVersionId: body.releaseVersionId, decision: body.decision, score: body.readinessScore });
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    // ---- Evidence File Operations ----
    if (action === "list_evidence_files") {
      const { data: result } = await db.from("release_test_results").select("tester_user_id,test_run_id,release_version_id").eq("id", body.testResultId).single();
      if (!result) throw new Error("Test result not found");

      // Access control: owner or assigned tester
      if (!isOwner && result.tester_user_id !== user.id) throw new Error("Access denied");

      let q = db.from("release_evidence_files").select("*").eq("test_result_id", body.testResultId).order("created_at", { ascending: false });
      if (body.issueId) q = q.eq("issue_id", body.issueId);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      const files = await Promise.all((data || []).map(async (file: any) => ({
        ...file,
        uploaderName: await userLabel(file.uploaded_by),
      })));
      return new Response(JSON.stringify({ code: "OK", data: files }), { headers: corsHeaders });
    }

    if (action === "get_evidence_download_url") {
      const { data: file } = await db.from("release_evidence_files").select("*, result:release_test_results(tester_user_id)").eq("id", body.fileId).single();
      if (!file) throw new Error("File not found");

      if (!isOwner && file.result?.tester_user_id !== user.id) throw new Error("Access denied");

      // Generate short-lived signed URL (60 seconds)
      const { data: signedData, error: signedErr } = await db.storage
        .from(file.storage_bucket)
        .createSignedUrl(file.storage_path, 60);

      if (signedErr) throw new Error("Failed to generate download URL");
      return new Response(JSON.stringify({ code: "OK", data: { url: signedData.signedUrl } }), { headers: corsHeaders });
    }

    if (action === "upload_evidence") {
      if (!body.testResultId) throw new Error("Test result ID required");
      if (!body.fileName || !body.fileContent || !body.mimeType) throw new Error("File details required");

      // Validate MIME type
      if (!ALLOWED_MIME_TYPES.includes(body.mimeType)) throw new Error(`File type ${body.mimeType} not allowed. Accepted: ${ALLOWED_MIME_TYPES.join(", ")}`);

      // Validate size (body.fileContent is base64, decode to check)
      const decoded = Uint8Array.from(atob(body.fileContent), c => c.charCodeAt(0));
      if (decoded.length > MAX_FILE_SIZE) throw new Error("File exceeds 10 MB limit");

      const { data: result } = await db.from("release_test_results").select("tester_user_id,test_run_id").eq("id", body.testResultId).single();
      if (!result) throw new Error("Test result not found");

      // Access: owner or assigned tester
      if (!isOwner && result.tester_user_id !== user.id) throw new Error("Only assigned testers or admins can upload evidence");

      // Check test run is still open and release not finalised
      const { data: run } = await db.from("release_test_runs").select("status,release_version_id").eq("id", result.test_run_id).single();
      if (!run) throw new Error("Test run not found");
      if (run.status === "completed" || run.status === "cancelled") throw new Error("Test run is no longer open");

      const { data: decision } = await db.from("release_decisions").select("id").eq("release_version_id", run.release_version_id).maybeSingle();
      if (decision) throw new Error("Release decision has already been recorded — cannot add evidence");

      // Build safe path: {releaseVersionId}/{testRunId}/{testResultId}/{randomId}-{sanitisedFilename}
      const randomId = crypto.randomUUID();
      const sanitised = sanitiseFilename(body.fileName);
      const storagePath = `${run.release_version_id}/${result.test_run_id}/${body.testResultId}/${randomId}-${sanitised}`;

      // Upload to storage
      const { error: uploadErr } = await db.storage.from("release-evidence").upload(storagePath, decoded, {
        contentType: body.mimeType,
        upsert: false,
      });
      if (uploadErr) throw new Error(`Storage upload failed: ${uploadErr.message}`);

      // Create evidence record
      const { data: fileRecord, error: recErr } = await db.from("release_evidence_files").insert({
        release_version_id: run.release_version_id,
        test_run_id: result.test_run_id,
        test_result_id: body.testResultId,
        issue_id: body.issueId || null,
        storage_bucket: "release-evidence",
        storage_path: storagePath,
        original_filename: body.fileName,
        mime_type: body.mimeType,
        size_bytes: decoded.length,
        uploaded_by: user.id,
        created_at: now,
      }).select().single();

      if (recErr) {
        // Clean up the uploaded file if record creation fails
        await db.storage.from("release-evidence").remove([storagePath]);
        throw new Error(`Failed to record evidence: ${recErr.message}`);
      }

      // Link to test result
      if (body.linkToResult) {
        await db.from("release_test_results").update({ evidence_file_path: storagePath, updated_at: now }).eq("id", body.testResultId);
      }

      await auditEvent("upload_evidence", { fileId: fileRecord.id, testResultId: body.testResultId, storagePath });
      return new Response(JSON.stringify({ code: "OK", data: fileRecord }), { headers: corsHeaders });
    }

    if (action === "delete_evidence") {
      const { data: file } = await db.from("release_evidence_files").select("*").eq("id", body.fileId).single();
      if (!file) throw new Error("File not found");
      if (!isOwner) throw new Error("Only platform admins can delete evidence");

      // Remove from storage
      await db.storage.from(file.storage_bucket).remove([file.storage_path]);

      // Remove record
      await db.from("release_evidence_files").delete().eq("id", body.fileId);

      await auditEvent("delete_evidence", { fileId: body.fileId, storagePath: file.storage_path });
      return new Response(JSON.stringify({ code: "OK", data: { deleted: true } }), { headers: corsHeaders });
    }

    // ---- Security Checks ----
    if (action === "list_security_checks") { return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders }); }
    if (action === "list_integration_checks") { return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders }); }
    if (action === "get_checklist") { return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders }); }

    return new Response(JSON.stringify({ code: "InvalidAction", message: `Unknown action: ${action}` }), { status: 400, headers: corsHeaders });
  } catch (e: any) {
    return new Response(JSON.stringify({ code: "Error", message: e.message }), { status: 500, headers: corsHeaders });
  }
});