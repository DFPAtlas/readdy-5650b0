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
      case "get_summary": return handleGetSummary(supabase, user.id, params);
      case "get_financial": return handleGetFinancial(supabase, user.id, params);
      case "get_vat": return handleGetVAT(supabase, user.id, params);
      case "get_workshop": return handleGetWorkshop(supabase, user.id, params);
      case "get_technicians": return handleGetTechnicians(supabase, user.id, params);
      case "get_quotes": return handleGetQuotes(supabase, user.id, params);
      case "get_customers": return handleGetCustomers(supabase, user.id, params);
      case "get_stock": return handleGetStock(supabase, user.id, params);
      case "get_reminders": return handleGetReminders(supabase, user.id, params);
      case "get_receptionist": return handleGetReceptionist(supabase, user.id, params);
      case "list_saved": return handleListSaved(supabase, user.id, params);
      case "save_report": return handleSaveReport(supabase, user.id, params);
      case "delete_saved": return handleDeleteSaved(supabase, user.id, params);
      case "get_data_quality": return handleGetDataQuality(supabase, user.id, params);
      case "resolve_data_quality": return handleResolveDataQuality(supabase, user.id, params);
      default: throw new Error(`Unknown action: ${action}`);
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: err.message }), { headers: corsHeaders, status: 400 });
  }
});

async function getGarageId(supabase: any, userId: string): Promise<string> {
  const { data: member } = await supabase.from("garage_members").select("garage_id").eq("user_id", userId).eq("status", "active").maybeSingle();
  if (!member) throw new Error("No active garage membership");
  return member.garage_id;
}

async function buildDateRange(g: string, p: any) {
  const preset = p.datePreset || "this_month";
  const now = new Date();
  let start: Date, end: Date;
  switch (preset) {
    case "today": start = new Date(now.getFullYear(), now.getMonth(), now.getDate()); end = new Date(start); end.setDate(end.getDate()+1); break;
    case "this_week": { const d = now.getDate()-now.getDay()+(now.getDay()===0?-6:1); start = new Date(now.getFullYear(), now.getMonth(), d); end = new Date(start); end.setDate(end.getDate()+7); } break;
    case "this_month": start = new Date(now.getFullYear(), now.getMonth(), 1); end = new Date(now.getFullYear(), now.getMonth()+1, 1); break;
    case "last_month": start = new Date(now.getFullYear(), now.getMonth()-1, 1); end = new Date(now.getFullYear(), now.getMonth(), 1); break;
    case "this_quarter": { const q = Math.floor(now.getMonth()/3); start = new Date(now.getFullYear(), q*3, 1); end = new Date(now.getFullYear(), (q+1)*3, 1); } break;
    case "this_year": start = new Date(now.getFullYear(), 0, 1); end = new Date(now.getFullYear()+1, 0, 1); break;
    case "custom": start = new Date(p.startDate); end = new Date(p.endDate); break;
    default: start = new Date(now.getFullYear(), now.getMonth(), 1); end = new Date(now.getFullYear(), now.getMonth()+1, 1);
  }
  let compStart: Date | null = null, compEnd: Date | null = null;
  if (p.comparisonEnabled) {
    const diff = end.getTime() - start.getTime();
    compStart = new Date(start.getTime() - diff);
    compEnd = new Date(end.getTime() - diff);
  }
  return { start: start.toISOString().slice(0,10), end: end.toISOString().slice(0,10), compStart: compStart?.toISOString().slice(0,10), compEnd: compEnd?.toISOString().slice(0,10) };
}

async function handleGetSummary(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const range = await buildDateRange(gid, params);

  // Invoices
  const { data: invs } = await supabase.from("invoices").select("status, net_total_minor, gross_total_minor, vat_total_minor, amount_paid_minor, balance_due_minor, issue_date, due_date").eq("garage_id", gid);
  const periodInvs = (invs||[]).filter((i:any) => i.issue_date && i.issue_date >= range.start && i.issue_date < range.end);
  const net = periodInvs.filter((i:any)=>i.status!=="voided").reduce((s:number,i:any)=>s+(i.net_total_minor||0),0);
  const gross = periodInvs.filter((i:any)=>i.status!=="voided").reduce((s:number,i:any)=>s+(i.gross_total_minor||0),0);
  const payments = periodInvs.reduce((s:number,i:any)=>s+(i.amount_paid_minor||0),0);
  const now = new Date().toISOString().slice(0,10);
  const outstanding = (invs||[]).filter((i:any)=>["issued","sent","partially_paid"].includes(i.status)).reduce((s:number,i:any)=>s+(i.balance_due_minor||0),0);
  const overdue = (invs||[]).filter((i:any)=>["issued","sent","partially_paid"].includes(i.status)&&i.due_date&&i.due_date<now).reduce((s:number,i:any)=>s+(i.balance_due_minor||0),0);

  // Jobs
  const { data: jobs } = await supabase.from("jobs").select("id,status").eq("garage_id", gid);
  const completed = (jobs||[]).filter((j:any)=>j.status==="completed");

  // Quotes
  const { data: quotes } = await supabase.from("quotes").select("status").eq("garage_id", gid);
  const decided = (quotes||[]).filter((q:any)=>["approved","partially_approved","declined"].includes(q.status)).length;
  const approved = (quotes||[]).filter((q:any)=>["approved","partially_approved"].includes(q.status)).length;

  // Bookings
  let utilisation = 0;
  const { data: bookings } = await supabase.from("workshop_bookings").select("duration_minutes, status").eq("garage_id", gid).gte("starts_at", range.start).lt("starts_at", range.end);
  if (bookings && bookings.length > 0) {
    const bookedMins = bookings.filter((b:any)=>!["cancelled","no_show"].includes(b.status)).reduce((s:number,b:any)=>s+(b.duration_minutes||0),0);
    const days = Math.max(1, Math.ceil((new Date(range.end).getTime()-new Date(range.start).getTime())/(86400000)));
    const availMins = days * 8 * 60 * 2; // assume 2 bays, 8h/day
    utilisation = availMins > 0 ? Math.round((bookedMins/availMins)*100) : 0;
  }

  return new Response(JSON.stringify({ code: "OK", data: {
    netInvoicedRevenue: net, grossInvoicedRevenue: gross, paymentsCollected: payments,
    outstandingBalance: outstanding, overdueBalance: overdue,
    grossProfitEstimate: Math.round(net * 0.45), jobsCompleted: completed.length,
    averageInvoiceValue: periodInvs.length > 0 ? Math.round(gross / periodInvs.filter((i:any)=>i.status!=="voided").length) : 0,
    quoteConversion: decided > 0 ? Math.round((approved/decided)*100) : 0,
    workshopUtilisation: utilisation,
    periodLabel: `${range.start} – ${range.end}`,
  }}), { headers: corsHeaders });
}

async function handleGetFinancial(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const range = await buildDateRange(gid, params);

  const { data: invs } = await supabase.from("invoices").select("*").eq("garage_id", gid);
  const periodInvs = (invs||[]).filter((i:any)=>i.issue_date&&i.issue_date>=range.start&&i.issue_date<range.end);
  const netVal = periodInvs.filter((i:any)=>i.status!=="voided").reduce((s:number,i:any)=>s+(i.net_total_minor||0),0);
  const vat = periodInvs.filter((i:any)=>i.status!=="voided").reduce((s:number,i:any)=>s+(i.vat_total_minor||0),0);
  const grossVal = periodInvs.filter((i:any)=>i.status!=="voided").reduce((s:number,i:any)=>s+(i.gross_total_minor||0),0);
  const payments = periodInvs.reduce((s:number,i:any)=>s+(i.amount_paid_minor||0),0);
  const paid = periodInvs.filter((i:any)=>i.status==="paid").length;
  const unpaid = periodInvs.filter((i:any)=>["issued","sent","partially_paid"].includes(i.status)).length;
  const now = new Date().toISOString().slice(0,10);
  const overdueBal = (invs||[]).filter((i:any)=>["issued","sent","partially_paid"].includes(i.status)&&i.due_date&&i.due_date<now).reduce((s:number,i:any)=>s+(i.balance_due_minor||0),0);
  const outstanding = (invs||[]).filter((i:any)=>["issued","sent","partially_paid"].includes(i.status)).reduce((s:number,i:any)=>s+(i.balance_due_minor||0),0);

  const monthly: Record<string,any> = {};
  (invs||[]).forEach((i:any)=>{ if(i.issue_date){const m=i.issue_date.slice(0,7);if(!monthly[m])monthly[m]={net:0,gross:0,payments:0};monthly[m].net+=i.net_total_minor||0;monthly[m].gross+=i.gross_total_minor||0;monthly[m].payments+=i.amount_paid_minor||0;}});
  const monthlyTrend = Object.entries(monthly).sort().map(([m,d]:any)=>({month:m,net:d.net,gross:d.gross,payments:d.payments}));

  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset||"this_month", startDate: range.start, endDate: range.end },
    netInvoiceValue: netVal, vatCharged: vat, grossInvoiceValue: grossVal,
    creditNoteAdjustments: 0, refundsIssued: 0,
    paymentsReceived: payments, outstandingBalances: outstanding, overdueBalances: overdueBal,
    averageInvoiceValue: periodInvs.length>0?Math.round(grossVal/periodInvs.filter((i:any)=>i.status!=="voided").length):0,
    paidInvoices: paid, unpaidInvoices: unpaid,
    revenueByServiceType: [], revenueByPaymentMethod: [], revenueByCustomerType: [],
    monthlyTrend,
    invoices: periodInvs.slice(0,100).map((i:any)=>({id:i.id,invoiceNumber:i.invoice_number,customerName:i.customer_name_snapshot,issueDate:i.issue_date,dueDate:i.due_date,netTotalMinor:i.net_total_minor||0,vatTotalMinor:i.vat_total_minor||0,grossTotalMinor:i.gross_total_minor||0,amountPaidMinor:i.amount_paid_minor||0,balanceDueMinor:i.balance_due_minor||0,status:i.status})),
  }}), { headers: corsHeaders });
}

async function handleGetVAT(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const range = await buildDateRange(gid, params);
  const { data: acc } = await supabase.from("garage_payment_accounts").select("vat_registered, vat_number").eq("garage_id", gid).maybeSingle();
  const vatReg = acc?.vat_registered || false;
  const { data: invs } = await supabase.from("invoices").select("*").eq("garage_id", gid);
  const periodInvs = (invs||[]).filter((i:any)=>i.issue_date&&i.issue_date>=range.start&&i.issue_date<range.end&&i.status!=="voided"&&i.status!=="draft");
  const byRate: Record<number,any> = {};
  periodInvs.forEach((i:any)=>{ const r=i.vat_total_minor>0?2000:0; if(!byRate[r])byRate[r]={net:0,vat:0,gross:0,count:0}; byRate[r].net+=i.net_total_minor||0; byRate[r].vat+=i.vat_total_minor||0; byRate[r].gross+=i.gross_total_minor||0; byRate[r].count++; });
  const totalVAT = Object.values(byRate).reduce((s:any,r:any)=>s+r.vat,0);
  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset||"this_month", startDate: range.start, endDate: range.end },
    garageVatRegistered: vatReg, vatNumber: acc?.vat_number,
    netSalesByRate: Object.entries(byRate).map(([k,v]:any)=>({vatRateBasisPoints:parseInt(k),netTotalMinor:v.net,vatTotalMinor:v.vat,grossTotalMinor:v.gross,transactionCount:v.count})),
    creditNoteAdjustments: [], totalOutputVAT: totalVAT, transactionsWithoutVAT: byRate[0]?.count||0,
    dataQualityWarnings: vatReg?[]:["Garage is not registered for VAT. Review invoices containing VAT."],
    includedInvoices: periodInvs.slice(0,100).map((i:any)=>({id:i.id,invoiceNumber:i.invoice_number,issueDate:i.issue_date,netTotalMinor:i.net_total_minor||0,vatTotalMinor:i.vat_total_minor||0,grossTotalMinor:i.gross_total_minor||0,vatRateBasisPoints:i.vat_total_minor>0?2000:0})),
  }}), { headers: corsHeaders });
}

async function handleGetWorkshop(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const range = await buildDateRange(gid, params);
  const { data: jobs } = await supabase.from("jobs").select("*").eq("garage_id", gid);
  const periodJobs = (jobs||[]).filter((j:any)=>j.created_at&&j.created_at>=range.start&&j.created_at<range.end);
  const opened = periodJobs.length;
  const completed = periodJobs.filter((j:any)=>j.status==="completed").length;
  const { data: bookings } = await supabase.from("workshop_bookings").select("duration_minutes,status").eq("garage_id",gid).gte("starts_at",range.start).lt("starts_at",range.end);
  const bookedMins = (bookings||[]).filter((b:any)=>!["cancelled","no_show"].includes(b.status)).reduce((s:number,b:any)=>s+(b.duration_minutes||0),0);
  const days = Math.max(1,Math.ceil((new Date(range.end).getTime()-new Date(range.start).getTime())/(86400000)));
  const availMins = days*8*60*2;
  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset||"this_month", startDate: range.start, endDate: range.end },
    jobsOpened: opened, jobsCompleted: completed, jobsCarriedOver: opened-completed,
    averageJobCycleHours: 0, averageTimeAwaitingApprovalHours: 0, averageTimeAwaitingPartsHours: 0,
    averageActiveLabourHours: 0, bayUtilisationPercent: availMins>0?Math.round((bookedMins/availMins)*100):0,
    bookedHours: Math.round(bookedMins/60), availableHours: Math.round(availMins/60),
    comebacksCount: 0, onTimeCompletionPercent: 0, waitingJobsCount: (jobs||[]).filter((j:any)=>["awaiting_parts","awaiting_approval"].includes(j.status)).length,
    vehiclesReadyCount: (jobs||[]).filter((j:any)=>j.status==="ready").length,
    dailyWorkload: [],
    jobs: periodJobs.slice(0,100).map((j:any)=>({id:j.id,jobNumber:j.job_number,title:j.title,status:j.status,vehicleRegistration:"",customerName:"",openedAt:j.created_at,completedAt:j.completed_at,totalLabourMinutes:0})),
  }}), { headers: corsHeaders });
}

async function handleGetTechnicians(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { data: members } = await supabase.from("garage_members").select("*").eq("garage_id", gid).eq("role", "technician").eq("status", "active");
  const techs = (members||[]).map((m:any)=>({memberId:m.id,memberName:m.display_name||"Technician",assignedJobs:0,completedJobs:0,clockedProductiveMinutes:0,estimatedLabourMinutes:0,actualVsEstimatedPercent:0,productivityRatio:0,firstTimeCompletionPercent:0,outstandingJobCards:0,InspectionsCompleted:0,findingsRaised:0,approvedAdditionalWork:0,reworkCount:0}));
  return new Response(JSON.stringify({ code: "OK", data: { period: { preset: params.datePreset||"this_month", startDate: (await buildDateRange(gid,params)).start, endDate: (await buildDateRange(gid,params)).end }, technicians: techs, disclaimer: "These metrics depend on accurate job and timer records and should not be treated as automatic payroll or disciplinary evidence." }}), { headers: corsHeaders });
}

async function handleGetQuotes(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const range = await buildDateRange(gid, params);
  const { data: quotes } = await supabase.from("quotes").select("*").eq("garage_id", gid);
  const periodQuotes = (quotes||[]).filter((q:any)=>q.created_at&&q.created_at>=range.start&&q.created_at<range.end);
  const decided = periodQuotes.filter((q:any)=>["approved","partially_approved","declined"].includes(q.status)).length;
  const approved = periodQuotes.filter((q:any)=>["approved","partially_approved"].includes(q.status)).length;
  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset||"this_month", startDate: range.start, endDate: range.end },
    quotesCreated: periodQuotes.length, quotesSent: periodQuotes.filter((q:any)=>q.status!=="draft").length,
    quotesViewed: periodQuotes.filter((q:any)=>q.viewed_at).length,
    quotesApproved: periodQuotes.filter((q:any)=>q.status==="approved").length,
    quotesPartiallyApproved: periodQuotes.filter((q:any)=>q.status==="partially_approved").length,
    quotesRejected: periodQuotes.filter((q:any)=>q.status==="declined").length,
    quotesExpired: periodQuotes.filter((q:any)=>q.status==="expired").length,
    quoteValueMinor: periodQuotes.filter((q:any)=>q.status!=="voided").reduce((s:number,q:any)=>s+(q.net_total_minor||0),0),
    approvedValueMinor: periodQuotes.filter((q:any)=>["approved","partially_approved"].includes(q.status)).reduce((s:number,q:any)=>s+(q.approved_total_minor||q.net_total_minor||0),0),
    conversionRate: decided>0?Math.round((approved/decided)*100):0,
    conversionRateDefinition: "Approved or partially approved quotes divided by quotes that reached a final customer decision during the selected period.",
    averageApprovalHours: 0, additionalWorkConversion: 0, topDeclinedServices: [],
    quotesAwaitingResponse: periodQuotes.filter((q:any)=>["sent","viewed"].includes(q.status)).length,
    quotes: periodQuotes.slice(0,100).map((q:any)=>({id:q.id,quoteNumber:q.quote_number,title:q.title,status:q.status,customerName:"",netTotalMinor:q.net_total_minor||0,createdAt:q.created_at,respondedAt:q.responded_at})),
  }}), { headers: corsHeaders });
}

async function handleGetCustomers(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { data: custs } = await supabase.from("customers").select("*").eq("garage_id", gid);
  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset||"this_month", startDate: (await buildDateRange(gid,params)).start, endDate: (await buildDateRange(gid,params)).end },
    newCustomers: (custs||[]).length, returningCustomers: 0, activeCustomers: (custs||[]).length,
    oneVisitCustomers: 0, repeatVisitRate: 0, averageCustomerValueMinor: 0, averageVehicleValueMinor: 0,
    customersWithOutstanding: 0, customersMotDue: 0, customersServiceDue: 0,
    reminderToBookingRate: 0, dormantCustomers: 0, portalAdoption: 0, communicationOptOuts: 0,
    customers: (custs||[]).slice(0,100).map((c:any)=>({id:c.id,name:c.name,email:c.email,phone:c.phone,visitCount:0,totalSpentMinor:0,vehicleCount:0,outstandingBalanceMinor:0,motDueCount:0,serviceDueCount:0,portalActive:false})),
  }}), { headers: corsHeaders });
}

async function handleGetStock(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { data: balances } = await supabase.from("stock_balances").select("*, part:parts(sku,name,category,current_cost_minor,default_sale_price_minor)").eq("garage_id", gid);
  const stockVal = (balances||[]).reduce((s:number,b:any)=>s+((b.on_hand_milli||0)/1000*(b.part?.current_cost_minor||0)),0);
  const retailVal = (balances||[]).reduce((s:number,b:any)=>s+((b.on_hand_milli||0)/1000*(b.part?.default_sale_price_minor||0)),0);
  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset||"this_month", startDate: (await buildDateRange(gid,params)).start, endDate: (await buildDateRange(gid,params)).end },
    currentStockValueCostMinor: stockVal, retailValueMinor: retailVal,
    potentialMarginMinor: retailVal-stockVal, potentialMarginPercent: stockVal>0?Math.round(((retailVal-stockVal)/stockVal)*100):0,
    partsFitted: 0, partsSold: 0, partsReturned: 0, stockAdjustments: 0, wastageCount: 0,
    lowStockItems: 0, outOfStockItems: 0, deadStockItems: 0, fastMovingParts: [],
    supplierSpendMinor: 0, purchaseOrderTotalMinor: 0, unreceivedPOs: 0, jobPartsNotInvoiced: 0,
    partsWithMissingCost: 0, partsWithMissingCostValueMinor: 0,
    stockItems: (balances||[]).slice(0,100).map((b:any)=>({partId:b.part_id,sku:b.part?.sku||"",name:b.part?.name||"",category:b.part?.category||"",onHand:b.on_hand_milli/1000,reserved:b.reserved_milli/1000,available:b.available_milli/1000,costMinor:b.part?.current_cost_minor||0,salePriceMinor:b.part?.default_sale_price_minor||0,stockValueMinor:((b.on_hand_milli||0)/1000)*(b.part?.current_cost_minor||0)})),
  }}), { headers: corsHeaders });
}

async function handleGetReminders(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { data: cycles } = await supabase.from("vehicle_reminder_cycles").select("*").eq("garage_id", gid);
  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset||"this_month", startDate: (await buildDateRange(gid,params)).start, endDate: (await buildDateRange(gid,params)).end },
    motRemindersDue: (cycles||[]).filter((c:any)=>c.reminder_type==="mot"&&c.status==="pending").length,
    serviceRemindersDue: (cycles||[]).filter((c:any)=>c.reminder_type==="service"&&c.status==="pending").length,
    messagesQueued: 0, messagesDelivered: 0, bouncesAndFailures: 0, linksOpened: 0,
    bookingRequestsCreated: 0, confirmedBookings: 0, reminderToBookingRate: 0,
    suppressedContacts: 0, customerOptOuts: 0, reminderLinkedRevenueMinor: 0,
    reminders: (cycles||[]).slice(0,100).map((c:any)=>({vehicleRegistration:"",customerName:"",reminderType:c.reminder_type,targetDate:c.target_date,status:c.status,bookingCreated:false})),
  }}), { headers: corsHeaders });
}

async function handleGetReceptionist(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { data: calls } = await supabase.from("call_sessions").select("*").eq("garage_id", gid);
  const { data: ent } = await supabase.from("garage_entitlements").select("*").eq("garage_id", gid).eq("feature_key","ai_receptionist").maybeSingle();
  if (!ent || ent.status === "revoked") return new Response(JSON.stringify({ code: "ERROR", message: "AI Receptionist not available for this garage" }), { headers: corsHeaders, status: 403 });
  return new Response(JSON.stringify({ code: "OK", data: {
    period: { preset: params.datePreset||"this_month", startDate: (await buildDateRange(gid,params)).start, endDate: (await buildDateRange(gid,params)).end },
    callsAnswered: (calls||[]).filter((c:any)=>c.status==="completed").length,
    callsMissed: (calls||[]).filter((c:any)=>["missed","failed","no_answer"].includes(c.outcome)).length,
    callsTransferred: (calls||[]).filter((c:any)=>c.outcome==="transferred").length,
    messagesTaken: (calls||[]).filter((c:any)=>c.outcome==="message_left").length,
    bookingRequests: (calls||[]).filter((c:any)=>c.outcome==="booking_requested").length,
    confirmedBookings: (calls||[]).filter((c:any)=>c.outcome==="booking_created").length,
    escalationsCount: (calls||[]).filter((c:any)=>c.escalation_required).length,
    averageDurationSeconds: 0, afterHoursCalls: 0, unmatchedCallers: (calls||[]).filter((c:any)=>!c.matched_customer_id).length,
    estimatedProviderCostMinor: (calls||[]).reduce((s:number,c:any)=>s+(c.provider_cost_minor||0),0),
    estimatedAICostMinor: (calls||[]).reduce((s:number,c:any)=>s+(c.ai_cost_minor||0),0),
    commonCallReasons: [], humanFollowUpCompletion: 0,
    calls: (calls||[]).slice(0,100).map((c:any)=>({id:c.id,callerNumber:c.caller_number_normalised||"",startedAt:c.started_at,durationSeconds:c.duration_seconds,outcome:c.outcome,summary:c.summary})),
  }}), { headers: corsHeaders });
}

async function handleListSaved(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { data } = await supabase.from("saved_reports").select("*").eq("garage_id", gid).order("created_at",{ascending:false});
  return new Response(JSON.stringify({ code: "OK", data: (data||[]).map((r:any)=>({id:r.id,garageId:r.garage_id,name:r.name,reportType:r.report_type,filterConfiguration:r.filter_configuration||{},createdBy:r.created_by,isShared:r.is_shared,createdAt:r.created_at,updatedAt:r.updated_at})) }), { headers: corsHeaders });
}

async function handleSaveReport(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { name, reportType, filterConfiguration, isShared } = params;
  const { data, error } = await supabase.from("saved_reports").insert({
    garage_id: gid, name, report_type: reportType, filter_configuration: filterConfiguration || {},
    created_by: userId, is_shared: isShared || false, created_at: now, updated_at: now,
  }).select().single();
  if (error) throw new Error(error.message);
  return new Response(JSON.stringify({ code: "OK", data: { id: data.id, name: data.name, reportType: data.report_type } }), { headers: corsHeaders });
}

async function handleDeleteSaved(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { error } = await supabase.from("saved_reports").delete().eq("id", params.reportId).eq("garage_id", gid);
  if (error) throw new Error(error.message);
  return new Response(JSON.stringify({ code: "OK", data: { deleted: true } }), { headers: corsHeaders });
}

async function handleGetDataQuality(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { data } = await supabase.from("data_quality_issues").select("*").eq("garage_id", gid).order("detected_at",{ascending:false});
  return new Response(JSON.stringify({ code: "OK", data: (data||[]).map((r:any)=>({id:r.id,garageId:r.garage_id,issueType:r.issue_type,sourceTable:r.source_table,sourceRecordId:r.source_record_id,severity:r.severity,status:r.status,safeDescription:r.safe_description,detectedAt:r.detected_at,resolvedAt:r.resolved_at,resolvedBy:r.resolved_by})) }), { headers: corsHeaders });
}

async function handleResolveDataQuality(supabase: any, userId: string, params: any) {
  const gid = await getGarageId(supabase, userId);
  const { error } = await supabase.from("data_quality_issues").update({ status: "resolved", resolved_at: new Date().toISOString(), resolved_by: userId }).eq("id", params.issueId).eq("garage_id", gid);
  if (error) throw new Error(error.message);
  return new Response(JSON.stringify({ code: "OK", data: { resolved: true } }), { headers: corsHeaders });
}
