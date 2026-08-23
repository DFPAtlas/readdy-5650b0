import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders, status: 204 });
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const authHeader = req.headers.get("Authorization")?.replace("Bearer ", "");
    if (!authHeader) throw new Error("Missing auth token");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(authHeader);
    if (authErr || !user) throw new Error("Invalid token");

    const body = await req.json();
    const { action, ...params } = body;

    switch (action) {
      // Owner dashboard
      case "get_owner_dashboard": return handleGetOwnerDashboard(supabase, user.id, params);
      // Workshop dashboard
      case "get_workshop_dashboard": return handleGetWorkshopDashboard(supabase, user.id, params);
      // Finance dashboard
      case "get_finance_dashboard": return handleGetFinanceDashboard(supabase, user.id, params);
      // Customer dashboard
      case "get_customer_dashboard": return handleGetCustomerDashboard(supabase, user.id, params);
      // Stock dashboard
      case "get_stock_dashboard": return handleGetStockDashboard(supabase, user.id, params);
      // Branch comparison
      case "get_branch_comparison": return handleGetBranchComparison(supabase, user.id, params);
      // KPI definitions
      case "get_kpi_definitions": return handleGetKpiDefinitions(supabase, user.id);
      // Targets CRUD
      case "list_targets": return handleListTargets(supabase, user.id, params);
      case "create_target": return handleCreateTarget(supabase, user.id, params);
      case "update_target": return handleUpdateTarget(supabase, user.id, params);
      case "delete_target": return handleDeleteTarget(supabase, user.id, params);
      case "get_target_progress": return handleGetTargetProgress(supabase, user.id, params);
      // Summary cache
      case "recalculate_summaries": return handleRecalculateSummaries(supabase, user.id, params);
      // Exports
      case "request_export": return handleRequestExport(supabase, user.id, params);
      case "list_exports": return handleListExports(supabase, user.id, params);
      default: throw new Error(`Unknown action: ${action}`);
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: err.message }), { headers: corsHeaders, status: 400 });
  }
});

async function getGarageId(supabase: any, userId: string): Promise<string> {
  const { data: member } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", userId).eq("status", "active").maybeSingle();
  if (!member) throw new Error("No active garage membership");
  return member.garage_id;
}

async function getMemberRole(supabase: any, userId: string): Promise<string> {
  const { data: member } = await supabase.from("garage_members").select("role").eq("user_id", userId).eq("status", "active").maybeSingle();
  return member?.role || "staff";
}

async function getMemberBranches(supabase: any, userId: string): Promise<string[]> {
  const { data } = await supabase.from("garage_members").select("garage_id, role, branch_ids").eq("user_id", userId).eq("status", "active").maybeSingle();
  if (!data?.branch_ids) return [];
  return Array.isArray(data.branch_ids) ? data.branch_ids : [];
}

function buildDateRange(preset: string, customStart?: string, customEnd?: string) {
  const now = new Date();
  let start: Date, end: Date;
  switch (preset) {
    case "today": start = new Date(now.getFullYear(), now.getMonth(), now.getDate()); end = new Date(start); end.setDate(end.getDate()+1); break;
    case "yesterday": start = new Date(now.getFullYear(), now.getMonth(), now.getDate()-1); end = new Date(now.getFullYear(), now.getMonth(), now.getDate()); break;
    case "this_week": { const d = now.getDate()-now.getDay()+(now.getDay()===0?-6:1); start = new Date(now.getFullYear(), now.getMonth(), d); end = new Date(start); end.setDate(end.getDate()+7); } break;
    case "last_week": { const d = now.getDate()-now.getDay()+(now.getDay()===0?-6:1)-7; start = new Date(now.getFullYear(), now.getMonth(), d); end = new Date(start); end.setDate(end.getDate()+7); } break;
    case "this_month": start = new Date(now.getFullYear(), now.getMonth(), 1); end = new Date(now.getFullYear(), now.getMonth()+1, 1); break;
    case "last_month": start = new Date(now.getFullYear(), now.getMonth()-1, 1); end = new Date(now.getFullYear(), now.getMonth(), 1); break;
    case "this_quarter": { const q = Math.floor(now.getMonth()/3); start = new Date(now.getFullYear(), q*3, 1); end = new Date(now.getFullYear(), (q+1)*3, 1); } break;
    case "last_quarter": { const q = Math.floor(now.getMonth()/3)-1; start = new Date(now.getFullYear(), q*3, 1); end = new Date(now.getFullYear(), (q+1)*3, 1); } break;
    case "this_year": start = new Date(now.getFullYear(), 0, 1); end = new Date(now.getFullYear()+1, 0, 1); break;
    case "last_year": start = new Date(now.getFullYear()-1, 0, 1); end = new Date(now.getFullYear(), 0, 1); break;
    case "custom": start = new Date(customStart || now); end = new Date(customEnd || now); break;
    case "last_30_days": start = new Date(now); start.setDate(start.getDate()-30); end = new Date(now); break;
    case "last_90_days": start = new Date(now); start.setDate(start.getDate()-90); end = new Date(now); break;
    default: start = new Date(now.getFullYear(), now.getMonth(), 1); end = new Date(now.getFullYear(), now.getMonth()+1, 1);
  }
  return {
    start: start.toISOString().slice(0,10),
    end: end.toISOString().slice(0,10),
    startDate: start,
    endDate: end,
  };
}

function previousPeriod(range: { startDate: Date; endDate: Date }) {
  const diff = range.endDate.getTime() - range.startDate.getTime();
  const prevEnd = new Date(range.startDate);
  const prevStart = new Date(prevEnd.getTime() - diff);
  return { start: prevStart.toISOString().slice(0,10), end: prevEnd.toISOString().slice(0,10) };
}

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / Math.abs(previous)) * 100);
}

function fmtMinor(v: number): number { return Math.round(v); }

// ========== OWNER DASHBOARD ==========

async function handleGetOwnerDashboard(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const role = await getMemberRole(supabase, userId);
  const branchIds = await getMemberBranches(supabase, userId);
  const range = buildDateRange(params.datePreset || "this_month", params.startDate, params.endDate);
  const prevRange = previousPeriod(range);
  const branchId = params.branchId || null;

  const canSeeFinance = ["owner", "manager", "accountant"].includes(role);

  // Invoices
  let invQ = supabase.from("invoices").select("status, net_total_minor, gross_total_minor, amount_paid_minor, balance_due_minor, issue_date, due_date").eq("garage_id", gid);
  if (branchId) invQ = invQ.eq("branch_id", branchId);
  const { data: invs } = await invQ;

  const allInvs = invs || [];
  const currentInvs = allInvs.filter((i:any) => i.issue_date && i.issue_date >= range.start && i.issue_date < range.end);
  const prevInvs = allInvs.filter((i:any) => i.issue_date && i.issue_date >= prevRange.start && i.issue_date < prevRange.end);

  const netRevenue = currentInvs.filter((i:any) => i.status !== "voided").reduce((s:number,i:any) => s + (i.net_total_minor||0), 0);
  const grossRevenue = currentInvs.filter((i:any) => i.status !== "voided").reduce((s:number,i:any) => s + (i.gross_total_minor||0), 0);
  const paymentsCollected = currentInvs.reduce((s:number,i:any) => s + (i.amount_paid_minor||0), 0);

  const prevNet = prevInvs.filter((i:any) => i.status !== "voided").reduce((s:number,i:any) => s + (i.net_total_minor||0), 0);
  const prevPayments = prevInvs.reduce((s:number,i:any) => s + (i.amount_paid_minor||0), 0);

  const nowStr = new Date().toISOString().slice(0,10);
  const outstanding = allInvs.filter((i:any) => ["issued","sent","partially_paid"].includes(i.status)).reduce((s:number,i:any) => s + (i.balance_due_minor||0), 0);
  const overdue = allInvs.filter((i:any) => ["issued","sent","partially_paid"].includes(i.status) && i.due_date && i.due_date < nowStr).reduce((s:number,i:any) => s + (i.balance_due_minor||0), 0);

  // Jobs
  let jobQ = supabase.from("jobs").select("status, created_at, completed_at").eq("garage_id", gid);
  if (branchId) jobQ = jobQ.eq("branch_id", branchId);
  const { data: jobs } = await jobQ;
  const allJobs = jobs || [];
  const periodJobs = allJobs.filter((j:any) => j.created_at && j.created_at >= range.start && j.created_at < range.end);
  const prevPeriodJobs = allJobs.filter((j:any) => j.created_at && j.created_at >= prevRange.start && j.created_at < prevRange.end);
  const completed = periodJobs.filter((j:any) => j.status === "completed").length;
  const prevCompleted = prevPeriodJobs.filter((j:any) => j.status === "completed").length;

  // Quotes
  let quoteQ = supabase.from("quotes").select("status, net_total_minor, approved_total_minor").eq("garage_id", gid);
  if (branchId) quoteQ = quoteQ.eq("branch_id", branchId);
  const { data: quotes } = await quoteQ;
  const allQuotes = quotes || [];
  const periodQuotes = allQuotes.filter((q:any) => q.created_at && q.created_at >= range.start && q.created_at < range.end);
  const decided = periodQuotes.filter((q:any) => ["approved","partially_approved","declined"].includes(q.status)).length;
  const approved = periodQuotes.filter((q:any) => ["approved","partially_approved"].includes(q.status)).length;

  // Bookings -> utilisation
  let bkQ = supabase.from("workshop_bookings").select("duration_minutes, status").eq("garage_id", gid).gte("starts_at", range.start).lt("starts_at", range.end);
  if (branchId) bkQ = bkQ.eq("branch_id", branchId);
  const { data: bookings } = await bkQ;
  const bookedMins = (bookings||[]).filter((b:any) => !["cancelled","no_show"].includes(b.status)).reduce((s:number,b:any) => s + (b.duration_minutes||0), 0);
  const days = Math.max(1, Math.ceil((range.endDate.getTime() - range.startDate.getTime()) / 86400000));
  const availMins = days * 8 * 60 * 2;

  // Customers
  let custQ = supabase.from("customers").select("id, created_at").eq("garage_id", gid);
  if (branchId) custQ = custQ.eq("branch_id", branchId);
  const { data: customers } = await custQ;
  const allCusts = customers || [];
  const newCusts = allCusts.filter((c:any) => c.created_at && c.created_at >= range.start && c.created_at < range.end).length;

  // Reminders
  let remQ = supabase.from("vehicle_reminder_cycles").select("status, reminder_type").eq("garage_id", gid);
  if (branchId) remQ = remQ.eq("branch_id", branchId);
  const { data: reminders } = await remQ;
  const allRems = reminders || [];
  const motDue = allRems.filter((r:any) => r.reminder_type === "mot" && r.status === "pending").length;
  const svcDue = allRems.filter((r:any) => r.reminder_type === "service" && r.status === "pending").length;

  // Stock alerts
  let balQ = supabase.from("stock_balances").select("on_hand_milli, reorder_level_milli").eq("garage_id", gid);
  if (branchId) balQ = balQ.eq("branch_id", branchId);
  const { data: balances } = await balQ;
  const allBals = balances || [];
  const lowStock = allBals.filter((b:any) => b.reorder_level_milli > 0 && (b.on_hand_milli||0) <= b.reorder_level_milli).length;
  const outOfStock = allBals.filter((b:any) => (b.on_hand_milli||0) <= 0).length;

  // Xero sync health
  const { data: conn } = await supabase.from("accounting_connections").select("status, last_sync_at").eq("garage_id", gid).eq("provider", "xero").maybeSingle();
  const { count: syncPending } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("garage_id", gid).eq("status", "pending");
  const { count: syncFailed } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("garage_id", gid).eq("status", "failed");
  const { count: recIssues } = await supabase.from("accounting_reconciliation_issues").select("*", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["open","investigating"]);

  // Weekly trend (last 12 weeks)
  const weeklyTrend: any[] = [];
  for (let w = 11; w >= 0; w--) {
    const ws = new Date(range.endDate);
    ws.setDate(ws.getDate() - (w+1)*7);
    const we = new Date(range.endDate);
    we.setDate(we.getDate() - w*7);
    const wkStart = ws.toISOString().slice(0,10);
    const wkEnd = we.toISOString().slice(0,10);
    const wkInvs = allInvs.filter((i:any) => i.issue_date && i.issue_date >= wkStart && i.issue_date < wkEnd && i.status !== "voided");
    const wkNet = wkInvs.reduce((s:number,i:any) => s + (i.net_total_minor||0), 0);
    weeklyTrend.push({ week: wkStart, label: `${ws.getDate()}/${ws.getMonth()+1}`, netRevenueMinor: wkNet, invoiceCount: wkInvs.length });
  }

  // Warnings
  const warnings: string[] = [];
  if (outstanding > 0 && canSeeFinance) warnings.push(`£${(outstanding/100).toLocaleString('en-GB')} in outstanding invoices`);
  if (motDue > 0) warnings.push(`${motDue} vehicles with MOT due`);
  if (lowStock + outOfStock > 0) warnings.push(`${lowStock + outOfStock} stock items below reorder level`);
  if (syncFailed && syncFailed > 0) warnings.push(`${syncFailed} Xero sync failures`);

  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset || "this_month", start: range.start, end: range.end },
    branchId: branchId || null,
    kpis: {
      netRevenueMinor: netRevenue, netRevenueDelta: canSeeFinance ? pctChange(netRevenue, prevNet) : null,
      paymentsCollectedMinor: paymentsCollected, paymentsDelta: canSeeFinance ? pctChange(paymentsCollected, prevPayments) : null,
      outstandingBalanceMinor: outstanding,
      overdueBalanceMinor: overdue,
      jobsCompleted: completed, jobsCompletedDelta: pctChange(completed, prevCompleted),
      quotesCreated: periodQuotes.length,
      quoteConversion: decided > 0 ? Math.round((approved/decided)*100) : 0,
      newCustomers: newCusts,
      motVehiclesDue: motDue,
      serviceVehiclesDue: svcDue,
      workshopUtilisation: availMins > 0 ? Math.round((bookedMins/availMins)*100) : 0,
      averageInvoiceMinor: currentInvs.filter((i:any) => i.status !== "voided").length > 0 ? Math.round(grossRevenue / currentInvs.filter((i:any) => i.status !== "voided").length) : 0,
    },
    weeklyTrend,
    stockAlerts: { lowStock, outOfStock },
    reminders: { motDue, serviceDue },
    xeroSync: { connected: !!conn && conn.status === "active", status: conn?.status || "disconnected", lastSyncAt: conn?.last_sync_at, pendingItems: syncPending || 0, failedItems: syncFailed || 0, openReconciliationIssues: recIssues || 0 },
    warnings,
  }}), { headers: corsHeaders });
}

// ========== WORKSHOP DASHBOARD ==========

async function handleGetWorkshopDashboard(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const range = buildDateRange(params.datePreset || "today", params.startDate, params.endDate);
  const branchId = params.branchId || null;

  let jobQ = supabase.from("jobs").select("*").eq("garage_id", gid);
  if (branchId) jobQ = jobQ.eq("branch_id", branchId);
  const { data: jobs } = await jobQ;
  const allJobs = jobs || [];

  const bookedToday = allJobs.filter((j:any) => j.created_at && j.created_at >= range.start && j.created_at < range.end).length;
  const checkedIn = allJobs.filter((j:any) => j.status === "checked_in" || j.status === "in_progress").length;
  const inProgress = allJobs.filter((j:any) => j.status === "in_progress").length;
  const awaitingParts = allJobs.filter((j:any) => j.status === "awaiting_parts").length;
  const awaitingApproval = allJobs.filter((j:any) => j.status === "awaiting_approval").length;
  const overdue = allJobs.filter((j:any) => j.status !== "completed" && j.status !== "cancelled" && j.due_date && j.due_date < new Date().toISOString().slice(0,10)).length;
  const readyForCollection = allJobs.filter((j:any) => j.status === "ready").length;
  const completedToday = allJobs.filter((j:any) => j.status === "completed" && j.completed_at && j.completed_at >= range.start && j.completed_at < range.end).length;

  // Bay utilisation
  let bkQ = supabase.from("workshop_bookings").select("duration_minutes, status").eq("garage_id", gid).gte("starts_at", range.start).lt("starts_at", range.end);
  if (branchId) bkQ = bkQ.eq("branch_id", branchId);
  const { data: bookings } = await bkQ;
  const bookedMins = (bookings||[]).filter((b:any) => !["cancelled","no_show"].includes(b.status)).reduce((s:number,b:any) => s + (b.duration_minutes||0), 0);
  const days = Math.max(1, Math.ceil((range.endDate.getTime() - range.startDate.getTime()) / 86400000));
  const availMins = days * 8 * 60 * 2;

  // Job cycle time (average hours from created to completed)
  const completedJobs = allJobs.filter((j:any) => j.status === "completed" && j.created_at && j.completed_at);
  let avgCycleHours = 0;
  if (completedJobs.length > 0) {
    const totalHours = completedJobs.reduce((s:number,j:any) => s + (new Date(j.completed_at).getTime() - new Date(j.created_at).getTime()) / 3600000, 0);
    avgCycleHours = Math.round(totalHours / completedJobs.length * 10) / 10;
  }

  // Recent jobs
  const periodJobs = allJobs.filter((j:any) => j.created_at && j.created_at >= range.start && j.created_at < range.end).slice(0, 50);

  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset || "today", start: range.start, end: range.end },
    statusCounts: {
      bookedToday, checkedIn, inProgress, awaitingParts, awaitingApproval, overdue, readyForCollection, completedToday,
    },
    bayUtilisationPercent: availMins > 0 ? Math.round((bookedMins/availMins)*100) : 0,
    bookedHours: Math.round(bookedMins/60),
    availableHours: Math.round(availMins/60),
    averageCycleHours: avgCycleHours,
    jobsOpened: allJobs.filter((j:any) => j.created_at && j.created_at >= range.start && j.created_at < range.end).length,
    jobsCompleted: completedJobs.length,
    jobs: periodJobs.map((j:any) => ({
      id: j.id, jobNumber: j.job_number, title: j.title, status: j.status,
      openedAt: j.created_at, completedAt: j.completed_at,
    })),
  }}), { headers: corsHeaders });
}

// ========== FINANCE DASHBOARD ==========

async function handleGetFinanceDashboard(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const role = await getMemberRole(supabase, userId);
  const branchId = params.branchId || null;
  const canSeeFinance = ["owner", "manager", "accountant"].includes(role);
  if (!canSeeFinance) throw new Error("Insufficient permissions for finance data");

  const range = buildDateRange(params.datePreset || "this_month", params.startDate, params.endDate);

  let invQ = supabase.from("invoices").select("*").eq("garage_id", gid);
  if (branchId) invQ = invQ.eq("branch_id", branchId);
  const { data: invs } = await invQ;
  const allInvs = invs || [];

  const nowStr = new Date().toISOString().slice(0,10);
  const currentInvs = allInvs.filter((i:any) => i.issue_date && i.issue_date >= range.start && i.issue_date < range.end && i.status !== "voided" && i.status !== "draft");

  const issuedValue = currentInvs.reduce((s:number,i:any) => s + (i.gross_total_minor||0), 0);
  const netValue = currentInvs.reduce((s:number,i:any) => s + (i.net_total_minor||0), 0);
  const vatValue = currentInvs.reduce((s:number,i:any) => s + (i.vat_total_minor||0), 0);
  const paidValue = currentInvs.reduce((s:number,i:any) => s + (i.amount_paid_minor||0), 0);
  const outstandingTotal = allInvs.filter((i:any) => ["issued","sent","partially_paid"].includes(i.status)).reduce((s:number,i:any) => s + (i.balance_due_minor||0), 0);

  // Ageing bands
  const ageing: Record<string, number> = { "current": 0, "1_30": 0, "31_60": 0, "61_90": 0, "90_plus": 0 };
  allInvs.filter((i:any) => ["issued","sent","partially_paid"].includes(i.status) && i.due_date).forEach((i:any) => {
    const daysOverdue = Math.floor((new Date(nowStr).getTime() - new Date(i.due_date).getTime()) / 86400000);
    if (daysOverdue <= 0) ageing["current"] += (i.balance_due_minor||0);
    else if (daysOverdue <= 30) ageing["1_30"] += (i.balance_due_minor||0);
    else if (daysOverdue <= 60) ageing["31_60"] += (i.balance_due_minor||0);
    else if (daysOverdue <= 90) ageing["61_90"] += (i.balance_due_minor||0);
    else ageing["90_plus"] += (i.balance_due_minor||0);
  });

  // Labour vs parts from invoice_line_items
  const { data: lines } = await supabase.from("invoice_line_items").select("type, net_total_minor, cost_minor").in("invoice_id", currentInvs.map((i:any) => i.id));
  const allLines = lines || [];
  const labourSales = allLines.filter((l:any) => l.type === "labour").reduce((s:number,l:any) => s + (l.net_total_minor||0), 0);
  const partsSales = allLines.filter((l:any) => l.type === "part").reduce((s:number,l:any) => s + (l.net_total_minor||0), 0);
  const partsCost = allLines.filter((l:any) => l.type === "part").reduce((s:number,l:any) => s + (l.cost_minor||0), 0);
  const grossMarginMinor = netValue - partsCost;
  const marginPct = netValue > 0 ? Math.round((grossMarginMinor / netValue) * 100) : 0;

  // Monthly trend (last 12 months)
  const monthlyTrend: any[] = [];
  for (let m = 11; m >= 0; m--) {
    const ms = new Date(range.endDate.getFullYear(), range.endDate.getMonth() - m, 1);
    const me = new Date(range.endDate.getFullYear(), range.endDate.getMonth() - m + 1, 1);
    const mStr = ms.toISOString().slice(0,7);
    const mInvs = allInvs.filter((i:any) => i.issue_date && i.issue_date >= ms.toISOString().slice(0,10) && i.issue_date < me.toISOString().slice(0,10) && i.status !== "voided");
    monthlyTrend.push({
      month: mStr,
      netRevenueMinor: mInvs.reduce((s:number,i:any) => s + (i.net_total_minor||0), 0),
      grossRevenueMinor: mInvs.reduce((s:number,i:any) => s + (i.gross_total_minor||0), 0),
      paymentsMinor: mInvs.reduce((s:number,i:any) => s + (i.amount_paid_minor||0), 0),
      invoiceCount: mInvs.length,
    });
  }

  // Refunds and credit notes
  const { data: refunds } = await supabase.from("refunds").select("amount_minor, status").eq("garage_id", gid);
  const refundedValue = (refunds||[]).filter((r:any) => r.status === "completed").reduce((s:number,r:any) => s + (r.amount_minor||0), 0);
  const { count: creditNoteCount } = await supabase.from("credit_notes").select("*", { count: "exact", head: true }).eq("garage_id", gid);

  const avgInvoice = currentInvs.length > 0 ? Math.round(issuedValue / currentInvs.length) : 0;
  const paidCount = currentInvs.filter((i:any) => i.status === "paid").length;

  // Xero sync health
  const { count: syncPending } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("garage_id", gid).eq("entity_type", "invoice").eq("status", "pending");
  const { count: recIssues } = await supabase.from("accounting_reconciliation_issues").select("*", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["open","investigating"]);

  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset || "this_month", start: range.start, end: range.end },
    summary: {
      issuedInvoiceValueMinor: issuedValue, netInvoiceValueMinor: netValue, vatChargedMinor: vatValue,
      paymentsReceivedMinor: paidValue, outstandingBalanceMinor: outstandingTotal,
      refundedValueMinor: refundedValue, creditNoteCount: creditNoteCount || 0,
      labourSalesMinor: labourSales, partsSalesMinor: partsSales, partsCostMinor: partsCost,
      grossMarginMinor, marginPercent: marginPct,
      averageInvoiceMinor: avgInvoice, paidCount, totalCount: currentInvs.length,
    },
    ageing: {
      currentMinor: ageing["current"], days1to30Minor: ageing["1_30"], days31to60Minor: ageing["31_60"],
      days61to90Minor: ageing["61_90"], days90PlusMinor: ageing["90_plus"],
    },
    monthlyTrend,
    xeroSync: { pendingItems: syncPending || 0, openReconciliationIssues: recIssues || 0 },
    invoices: currentInvs.slice(0, 100).map((i:any) => ({
      id: i.id, invoiceNumber: i.invoice_number, customerName: i.customer_name_snapshot,
      issueDate: i.issue_date, dueDate: i.due_date,
      netTotalMinor: i.net_total_minor||0, vatTotalMinor: i.vat_total_minor||0,
      grossTotalMinor: i.gross_total_minor||0, amountPaidMinor: i.amount_paid_minor||0,
      balanceDueMinor: i.balance_due_minor||0, status: i.status,
    })),
    disclaimer: "These figures are operational reports, not statutory accounts.",
  }}), { headers: corsHeaders });
}

// ========== CUSTOMER DASHBOARD ==========

async function handleGetCustomerDashboard(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const range = buildDateRange(params.datePreset || "this_year", params.startDate, params.endDate);
  const branchId = params.branchId || null;

  let custQ = supabase.from("customers").select("*").eq("garage_id", gid);
  if (branchId) custQ = custQ.eq("branch_id", branchId);
  const { data: customers } = await custQ;
  const allCusts = customers || [];

  const newCusts = allCusts.filter((c:any) => c.created_at && c.created_at >= range.start && c.created_at < range.end).length;

  // Count visits by joining invoices
  const { data: invs } = await supabase.from("invoices").select("customer_id, net_total_minor, issue_date").eq("garage_id", gid).neq("status", "voided");
  const allInvs = invs || [];
  const custVisitMap: Record<string, { count: number; total: number; lastVisit: string }> = {};
  allInvs.forEach((i:any) => {
    if (!i.customer_id) return;
    if (!custVisitMap[i.customer_id]) custVisitMap[i.customer_id] = { count: 0, total: 0, lastVisit: "" };
    custVisitMap[i.customer_id].count++;
    custVisitMap[i.customer_id].total += (i.net_total_minor||0);
    if (!custVisitMap[i.customer_id].lastVisit || i.issue_date > custVisitMap[i.customer_id].lastVisit) {
      custVisitMap[i.customer_id].lastVisit = i.issue_date;
    }
  });

  const returning = Object.values(custVisitMap).filter((v:any) => v.count > 1).length;
  const oneVisit = Object.values(custVisitMap).filter((v:any) => v.count === 1).length;
  const avgCustValue = Object.values(custVisitMap).length > 0
    ? Math.round(Object.values(custVisitMap).reduce((s:number,v:any)=>s+v.total,0) / Object.values(custVisitMap).length)
    : 0;

  // Dormant: no visit in 12+ months
  const twelveMoAgo = new Date(); twelveMoAgo.setMonth(twelveMoAgo.getMonth() - 12);
  const dormant = allCusts.filter((c:any) => {
    const v = custVisitMap[c.id];
    if (!v) return true;
    return v.lastVisit < twelveMoAgo.toISOString().slice(0,10);
  }).length;

  // Reminder conversion
  const { data: cycles } = await supabase.from("vehicle_reminder_cycles").select("status").eq("garage_id", gid);
  const allCycles = cycles || [];
  const totalReminders = allCycles.filter((c:any) => c.status === "sent" || c.status === "completed" || c.status === "booked").length;
  const convertedReminders = allCycles.filter((c:any) => c.status === "booked" || c.status === "completed").length;
  const reminderConversion = totalReminders > 0 ? Math.round((convertedReminders / totalReminders) * 100) : 0;

  // Communication opt-outs
  const { count: optOuts } = await supabase.from("communication_suppressions").select("*", { count: "exact", head: true }).eq("garage_id", gid);

  // Customer list with visit data
  const custList = allCusts.slice(0, 100).map((c:any) => {
    const v = custVisitMap[c.id];
    return {
      id: c.id, name: c.name, email: c.email,
      visitCount: v?.count || 0, totalSpentMinor: v?.total || 0, lastVisit: v?.lastVisit || null,
    };
  }).sort((a:any,b:any) => b.totalSpentMinor - a.totalSpentMinor);

  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset || "this_year", start: range.start, end: range.end },
    summary: {
      totalCustomers: allCusts.length, newCustomers: newCusts,
      returningCustomers: returning, oneVisitCustomers: oneVisit,
      averageCustomerValueMinor: avgCustValue,
      reminderConversionRate: reminderConversion,
      dormantCustomers: dormant,
      communicationOptOuts: optOuts || 0,
    },
    customers: custList,
  }}), { headers: corsHeaders });
}

// ========== STOCK DASHBOARD ==========

async function handleGetStockDashboard(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const branchId = params.branchId || null;

  let balQ = supabase.from("stock_balances").select("*, part:parts(sku, name, category, current_cost_minor, default_sale_price_minor)").eq("garage_id", gid);
  if (branchId) balQ = balQ.eq("branch_id", branchId);
  const { data: balances } = await balQ;
  const allBals = balances || [];

  const stockValCost = Math.round(allBals.reduce((s:number,b:any) => s + ((b.on_hand_milli||0)/1000 * (b.part?.current_cost_minor||0)), 0));
  const retailVal = Math.round(allBals.reduce((s:number,b:any) => s + ((b.on_hand_milli||0)/1000 * (b.part?.default_sale_price_minor||0)), 0));
  const potentialMargin = retailVal - stockValCost;

  const lowStock = allBals.filter((b:any) => b.reorder_level_milli > 0 && (b.on_hand_milli||0) <= b.reorder_level_milli).length;
  const outOfStock = allBals.filter((b:any) => (b.on_hand_milli||0) <= 0).length;
  const reservedValue = Math.round(allBals.reduce((s:number,b:any) => s + ((b.reserved_milli||0)/1000 * (b.part?.current_cost_minor||0)), 0));

  // Recent stock movements
  const { data: movements } = await supabase.from("stock_movements").select("*").eq("garage_id", gid).order("created_at", { ascending: false }).limit(50);
  const writeOffs = (movements||[]).filter((m:any) => m.movement_type === "written_off").length;
  const adjustments = (movements||[]).filter((m:any) => m.movement_type === "adjustment").length;

  // Stock items list
  const stockItems = allBals.slice(0, 100).map((b:any) => ({
    partId: b.part_id, sku: b.part?.sku || "", name: b.part?.name || "", category: b.part?.category || "",
    onHand: (b.on_hand_milli||0)/1000, reserved: (b.reserved_milli||0)/1000,
    available: (b.available_milli||0)/1000,
    costMinor: b.part?.current_cost_minor||0, salePriceMinor: b.part?.default_sale_price_minor||0,
    stockValueMinor: Math.round(((b.on_hand_milli||0)/1000) * (b.part?.current_cost_minor||0)),
  }));

  return new Response(JSON.stringify({ code: "OK", data: {
    summary: {
      stockValueCostMinor: stockValCost, retailValueMinor: retailVal,
      potentialMarginMinor: potentialMargin, reservedValueMinor: reservedValue,
      lowStockItems: lowStock, outOfStockItems: outOfStock,
      writeOffs: writeOffs, adjustments: adjustments,
    },
    valuationMethod: "Recorded purchase cost (not FIFO/weighted-average)",
    stockItems,
  }}), { headers: corsHeaders });
}

// ========== BRANCH COMPARISON ==========

async function handleGetBranchComparison(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const role = await getMemberRole(supabase, userId);
  if (!["owner", "manager"].includes(role)) throw new Error("Insufficient permissions for branch comparison");

  const range = buildDateRange(params.datePreset || "this_month", params.startDate, params.endDate);
  const canSeeFinance = ["owner", "manager", "accountant"].includes(role);

  const { data: branches } = await supabase.from("garage_branches").select("id, branch_name").eq("garage_id", gid).eq("status", "active");
  const allBranches = branches || [];

  const branchData: any[] = [];

  for (const branch of allBranches) {
    // Invoices
    const { data: bInvs } = await supabase.from("invoices").select("net_total_minor, gross_total_minor, amount_paid_minor, balance_due_minor, status, issue_date").eq("garage_id", gid).eq("branch_id", branch.id);
    const binvs = (bInvs||[]).filter((i:any) => i.issue_date && i.issue_date >= range.start && i.issue_date < range.end);
    const netRev = binvs.filter((i:any) => i.status !== "voided").reduce((s:number,i:any) => s+(i.net_total_minor||0),0);
    const paid = binvs.reduce((s:number,i:any) => s+(i.amount_paid_minor||0),0);
    const outstanding = (bInvs||[]).filter((i:any) => ["issued","sent","partially_paid"].includes(i.status)).reduce((s:number,i:any)=>s+(i.balance_due_minor||0),0);
    const avgInv = binvs.filter((i:any) => i.status !== "voided").length > 0 ? Math.round(netRev / binvs.filter((i:any) => i.status !== "voided").length) : 0;

    // Jobs
    const { data: bJobs } = await supabase.from("jobs").select("status, created_at, completed_at").eq("garage_id", gid).eq("branch_id", branch.id);
    const bjobs = (bJobs||[]).filter((j:any) => j.created_at && j.created_at >= range.start && j.created_at < range.end);
    const completed = bjobs.filter((j:any) => j.status === "completed").length;

    // Bookings
    const { data: bBks } = await supabase.from("workshop_bookings").select("duration_minutes, status").eq("garage_id", gid).eq("branch_id", branch.id).gte("starts_at", range.start).lt("starts_at", range.end);
    const bMins = (bBks||[]).filter((b:any) => !["cancelled","no_show"].includes(b.status)).reduce((s:number,b:any)=>s+(b.duration_minutes||0),0);
    const days = Math.max(1, Math.ceil((range.endDate.getTime() - range.startDate.getTime()) / 86400000));
    const util = days*8*60 > 0 ? Math.round((bMins/(days*8*60))*100) : 0;

    // Quotes
    const { data: bQuotes } = await supabase.from("quotes").select("status").eq("garage_id", gid).eq("branch_id", branch.id);
    const bquotes = (bQuotes||[]).filter((q:any) => q.created_at && q.created_at >= range.start && q.created_at < range.end);
    const bdecided = bquotes.filter((q:any) => ["approved","partially_approved","declined"].includes(q.status)).length;
    const bapproved = bquotes.filter((q:any) => ["approved","partially_approved"].includes(q.status)).length;
    const conv = bdecided > 0 ? Math.round((bapproved / bdecided) * 100) : 0;

    branchData.push({
      branchId: branch.id, branchName: branch.branch_name,
      bookings: bjobs.length, completedJobs: completed,
      invoiceValueMinor: canSeeFinance ? netRev : null,
      paidValueMinor: canSeeFinance ? paid : null,
      averageInvoiceMinor: canSeeFinance ? avgInv : null,
      quoteConversion: conv,
      utilisationPercent: util,
      outstandingMinor: canSeeFinance ? outstanding : null,
    });
  }

  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset || "this_month", start: range.start, end: range.end },
    branches: branchData,
    canSeeFinance,
    note: "Branch comparison uses like-for-like date ranges. Metrics with insufficient data are omitted. These are operational snapshots — not formal branch performance reviews.",
  }}), { headers: corsHeaders });
}

// ========== KPI DEFINITIONS ==========

async function handleGetKpiDefinitions(supabase: any, _userId: string) {
  const definitions = [
    { key: "net_revenue", name: "Net Revenue", description: "Total net value of issued invoices (excludes VAT, discounts, voided invoices) in the selected period.", formula: "SUM(invoices.net_total_minor) WHERE status != 'voided' AND issue_date IN period", sourceTables: ["invoices"], includedStatuses: ["issued","sent","partially_paid","paid"], excludedStatuses: ["draft","voided"], dateField: "issue_date", updateFrequency: "live", permissionRequired: "view_finance_analytics" },
    { key: "gross_revenue", name: "Gross Revenue", description: "Total gross value of issued invoices (includes VAT) in the selected period.", formula: "SUM(invoices.gross_total_minor) WHERE status != 'voided' AND issue_date IN period", sourceTables: ["invoices"], includedStatuses: ["issued","sent","partially_paid","paid"], excludedStatuses: ["draft","voided"], dateField: "issue_date", updateFrequency: "live", permissionRequired: "view_finance_analytics" },
    { key: "payments_collected", name: "Payments Collected", description: "Total amount paid against invoices in the selected period.", formula: "SUM(invoices.amount_paid_minor) WHERE issue_date IN period", sourceTables: ["invoices","payments"], includedStatuses: ["issued","sent","partially_paid","paid"], excludedStatuses: ["draft","voided"], dateField: "issue_date", updateFrequency: "live", permissionRequired: "view_finance_analytics" },
    { key: "outstanding_balance", name: "Outstanding Balance", description: "Total unpaid balance across all issued invoices, regardless of period.", formula: "SUM(invoices.balance_due_minor) WHERE status IN ('issued','sent','partially_paid')", sourceTables: ["invoices"], includedStatuses: ["issued","sent","partially_paid"], excludedStatuses: ["draft","voided","paid"], dateField: "due_date", updateFrequency: "live", permissionRequired: "view_finance_analytics" },
    { key: "overdue_balance", name: "Overdue Balance", description: "Total balance past due date across all issued invoices.", formula: "SUM(invoices.balance_due_minor) WHERE status IN ('issued','sent','partially_paid') AND due_date < today", sourceTables: ["invoices"], includedStatuses: ["issued","sent","partially_paid"], excludedStatuses: ["draft","voided","paid"], dateField: "due_date", updateFrequency: "live", permissionRequired: "view_finance_analytics" },
    { key: "jobs_completed", name: "Jobs Completed", description: "Number of jobs with status 'completed' in the selected period.", formula: "COUNT(jobs) WHERE status = 'completed' AND created_at IN period", sourceTables: ["jobs"], includedStatuses: ["completed"], excludedStatuses: ["draft","cancelled"], dateField: "created_at", updateFrequency: "live", permissionRequired: "view_operational_analytics" },
    { key: "quotes_created", name: "Quotes Created", description: "Number of quotes created in the selected period.", formula: "COUNT(quotes) WHERE created_at IN period", sourceTables: ["quotes"], includedStatuses: ["all"], excludedStatuses: [], dateField: "created_at", updateFrequency: "live", permissionRequired: "view_operational_analytics" },
    { key: "quote_conversion", name: "Quote Conversion Rate", description: "Percentage of decided quotes that were approved (full or partial).", formula: "COUNT(quotes WHERE status IN ('approved','partially_approved')) / COUNT(quotes WHERE status IN ('approved','partially_approved','declined')) * 100", sourceTables: ["quotes"], includedStatuses: ["approved","partially_approved","declined"], excludedStatuses: ["draft","sent","viewed","expired"], dateField: "created_at", updateFrequency: "live", permissionRequired: "view_operational_analytics" },
    { key: "average_invoice", name: "Average Invoice Value", description: "Mean gross value of non-voided invoices in the selected period.", formula: "SUM(gross_total_minor) / COUNT WHERE status != 'voided' AND issue_date IN period", sourceTables: ["invoices"], includedStatuses: ["issued","sent","partially_paid","paid"], excludedStatuses: ["draft","voided"], dateField: "issue_date", updateFrequency: "live", permissionRequired: "view_finance_analytics" },
    { key: "workshop_utilisation", name: "Workshop Utilisation", description: "Booked minutes as percentage of available bay time (assumes 2 bays, 8h/day).", formula: "SUM(bookings.duration_minutes) / (days * 8 * 60 * 2) * 100", sourceTables: ["workshop_bookings"], includedStatuses: ["all except cancelled and no_show"], excludedStatuses: ["cancelled","no_show"], dateField: "starts_at", updateFrequency: "live", permissionRequired: "view_operational_analytics" },
    { key: "gross_margin", name: "Gross Margin", description: "Net revenue minus parts cost as a percentage of net revenue.", formula: "(SUM(invoices.net_total_minor) - SUM(parts.cost)) / SUM(invoices.net_total_minor) * 100", sourceTables: ["invoices","invoice_line_items"], includedStatuses: ["issued","sent","partially_paid","paid"], excludedStatuses: ["draft","voided"], dateField: "issue_date", updateFrequency: "daily", permissionRequired: "view_costs" },
    { key: "new_customers", name: "New Customers", description: "Customers created in the selected period.", formula: "COUNT(customers) WHERE created_at IN period", sourceTables: ["customers"], includedStatuses: ["all"], excludedStatuses: [], dateField: "created_at", updateFrequency: "live", permissionRequired: "view_operational_analytics" },
    { key: "returning_customers", name: "Returning Customers", description: "Customers with more than one invoice across all time.", formula: "COUNT(DISTINCT customer_id) FROM invoices GROUP BY customer_id HAVING COUNT > 1", sourceTables: ["invoices"], includedStatuses: ["issued","sent","partially_paid","paid"], excludedStatuses: ["draft","voided"], dateField: "issue_date", updateFrequency: "daily", permissionRequired: "view_operational_analytics" },
    { key: "reminder_conversion", name: "Reminder to Booking Rate", description: "Percentage of sent reminders that resulted in a booking.", formula: "COUNT(cycles WHERE status = 'booked') / COUNT(cycles WHERE status = 'sent') * 100", sourceTables: ["vehicle_reminder_cycles"], includedStatuses: ["sent","booked","completed"], excludedStatuses: ["pending","cancelled"], dateField: "updated_at", updateFrequency: "live", permissionRequired: "view_operational_analytics" },
    { key: "stock_value_cost", name: "Stock Value (Cost)", description: "Total on-hand stock valued at recorded purchase cost. Not FIFO or weighted-average.", formula: "SUM((on_hand_milli/1000) * parts.current_cost_minor)", sourceTables: ["stock_balances","parts"], includedStatuses: ["all locations"], excludedStatuses: ["quarantined","returns_only"], dateField: "N/A (current snapshot)", updateFrequency: "live", permissionRequired: "view_costs" },
  ];

  return new Response(JSON.stringify({ code: "OK", data: definitions }), { headers: corsHeaders });
}

// ========== TARGETS ==========

async function handleListTargets(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  let q = supabase.from("analytics_targets").select("*").eq("garage_id", gid).order("period_start", { ascending: false });
  if (params.periodType) q = q.eq("period_type", params.periodType);
  if (params.branchId) q = q.eq("branch_id", params.branchId);
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleCreateTarget(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const role = await getMemberRole(supabase, userId);
  if (!["owner", "manager"].includes(role)) throw new Error("Only owners and managers can set targets");
  const { data, error } = await supabase.from("analytics_targets").insert({
    garage_id: gid, branch_id: params.branchId || null,
    target_name: params.targetName, target_description: params.targetDescription || null,
    metric_key: params.metricKey, target_value: params.targetValue,
    period_type: params.periodType, period_start: params.periodStart, period_end: params.periodEnd,
    created_by: userId, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }).select().single();
  if (error) throw new Error(error.message);
  return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
}

async function handleUpdateTarget(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const role = await getMemberRole(supabase, userId);
  if (!["owner", "manager"].includes(role)) throw new Error("Only owners and managers can update targets");
  const { data, error } = await supabase.from("analytics_targets").update({
    target_name: params.targetName, target_description: params.targetDescription,
    metric_key: params.metricKey, target_value: params.targetValue,
    period_type: params.periodType, period_start: params.periodStart, period_end: params.periodEnd,
    updated_at: new Date().toISOString(),
  }).eq("id", params.targetId).eq("garage_id", gid).select().single();
  if (error) throw new Error(error.message);
  return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
}

async function handleDeleteTarget(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const role = await getMemberRole(supabase, userId);
  if (!["owner", "manager"].includes(role)) throw new Error("Only owners and managers can delete targets");
  const { error } = await supabase.from("analytics_targets").delete().eq("id", params.targetId).eq("garage_id", gid);
  if (error) throw new Error(error.message);
  return new Response(JSON.stringify({ code: "OK", data: { deleted: true } }), { headers: corsHeaders });
}

async function handleGetTargetProgress(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  // Get active targets and compute current progress
  const { data: targets } = await supabase.from("analytics_targets").select("*").eq("garage_id", gid).gte("period_end", new Date().toISOString().slice(0,10)).order("period_start");

  const progress: any[] = [];
  for (const t of (targets || [])) {
    let currentValue = 0;
    const start = t.period_start;
    const end = new Date().toISOString().slice(0,10);

    if (t.metric_key === "net_revenue") {
      const { data: invs } = await supabase.from("invoices").select("net_total_minor").eq("garage_id", gid).neq("status", "voided").gte("issue_date", start).lte("issue_date", end);
      currentValue = (invs||[]).reduce((s:number,i:any) => s+(i.net_total_minor||0),0);
    } else if (t.metric_key === "jobs_completed") {
      const { count } = await supabase.from("jobs").select("*", { count: "exact", head: true }).eq("garage_id", gid).eq("status", "completed").gte("created_at", start).lte("created_at", end);
      currentValue = count || 0;
    } else if (t.metric_key === "quote_conversion") {
      const { data: quotes } = await supabase.from("quotes").select("status").eq("garage_id", gid).gte("created_at", start).lte("created_at", end);
      const decided = (quotes||[]).filter((q:any)=>["approved","partially_approved","declined"].includes(q.status)).length;
      const approved = (quotes||[]).filter((q:any)=>["approved","partially_approved"].includes(q.status)).length;
      currentValue = decided > 0 ? Math.round((approved/decided)*100) : 0;
    } else if (t.metric_key === "average_invoice") {
      const { data: invs } = await supabase.from("invoices").select("gross_total_minor").eq("garage_id", gid).neq("status", "voided").neq("status", "draft").gte("issue_date", start).lte("issue_date", end);
      currentValue = (invs||[]).length > 0 ? Math.round((invs||[]).reduce((s:number,i:any)=>s+(i.gross_total_minor||0),0) / (invs||[]).length) : 0;
    }

    const pctDone = t.target_value > 0 ? Math.round((currentValue / t.target_value) * 100) : 0;
    progress.push({ ...t, currentValue, percentComplete: Math.min(pctDone, 100) });
  }

  return new Response(JSON.stringify({ code: "OK", data: progress }), { headers: corsHeaders });
}

// ========== SUMMARY CACHE ==========

async function handleRecalculateSummaries(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const role = await getMemberRole(supabase, userId);
  if (!["owner", "manager", "accountant"].includes(role)) throw new Error("Insufficient permissions");

  const range = buildDateRange("last_90_days");
  const now = new Date().toISOString();

  // Delete existing entries for this garage in the range
  await supabase.from("analytics_summary_cache").delete().eq("garage_id", gid).gte("metric_date", range.start).lte("metric_date", range.end);

  // Daily net revenue
  const { data: invs } = await supabase.from("invoices").select("net_total_minor, issue_date").eq("garage_id", gid).neq("status", "voided").gte("issue_date", range.start).lte("issue_date", range.end);
  const dailyRevenue: Record<string, number> = {};
  (invs||[]).forEach((i:any) => {
    if (!i.issue_date) return;
    dailyRevenue[i.issue_date] = (dailyRevenue[i.issue_date] || 0) + (i.net_total_minor||0);
  });

  const rows: any[] = [];
  for (const [date, val] of Object.entries(dailyRevenue)) {
    rows.push({ garage_id: gid, metric_date: date, metric_key: "net_revenue", metric_category: "financial", value: val, unit: "pence_gbp", calculated_at: now });
  }

  if (rows.length > 0) {
    const { error } = await supabase.from("analytics_summary_cache").upsert(rows, { onConflict: "garage_id,branch_id,metric_date,metric_key" });
    if (error) throw new Error(error.message);
  }

  return new Response(JSON.stringify({ code: "OK", data: { rowsInserted: rows.length } }), { headers: corsHeaders });
}

// ========== EXPORTS ==========

async function handleRequestExport(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  // Create an export job in the existing report_export_jobs table
  const now = new Date().toISOString();
  const expires = new Date(Date.now() + 7 * 86400000).toISOString();
  const { data, error } = await supabase.from("report_export_jobs").insert({
    garage_id: gid, report_type: params.reportType || "analytics",
    format: params.format || "csv",
    filter_configuration: {
      datePreset: params.datePreset || "this_month",
      startDate: params.startDate, endDate: params.endDate,
      branchId: params.branchId, kpiKeys: params.kpiKeys,
    },
    status: "pending", requested_by: userId, requested_at: now, expires_at: expires,
  }).select().single();
  if (error) throw new Error(error.message);
  return new Response(JSON.stringify({ code: "OK", data: { exportJobId: data.id, status: "pending", expiresAt: expires } }), { headers: corsHeaders });
}

async function handleListExports(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { data } = await supabase.from("report_export_jobs").select("*").eq("garage_id", gid).order("requested_at", { ascending: false }).limit(50);
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}
