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
    const { action, exportType, format, filterConfiguration } = body;

    const { data: member } = await supabase.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!member) throw new Error("No active garage membership");
    const gid = member.garage_id;

    if (action === "list_exports") {
      const { data } = await supabase.from("report_export_jobs").select("*").eq("garage_id", gid).order("requested_at",{ascending:false}).limit(50);
      const jobs = (data||[]).map((r:any)=>({id:r.id,garageId:r.garage_id,reportType:r.report_type,format:r.format,filterConfiguration:r.filter_configuration||{},status:r.status,requestedBy:r.requested_by,requestedAt:r.requested_at,startedAt:r.started_at,completedAt:r.completed_at,expiresAt:r.expires_at,privateStoragePath:r.private_storage_path,rowCount:r.row_count,errorCode:r.error_code}));
      return new Response(JSON.stringify({ code: "OK", data: jobs }), { headers: corsHeaders });
    }

    if (action === "request_export") {
      const now = new Date().toISOString();
      const { data, error } = await supabase.from("report_export_jobs").insert({
        garage_id: gid, report_type: exportType, format: format || "csv",
        filter_configuration: filterConfiguration || {}, status: "pending",
        requested_by: user.id, requested_at: now,
      }).select().single();
      if (error) throw new Error(error.message);

      // Process export immediately for simple cases
      try {
        const rows = await generateExport(supabase, gid, exportType, filterConfiguration || {});
        const csv = arrayToCSV(rows);
        const path = `exports/${gid}/${data.id}.csv`;
        await supabase.storage.from("private").upload(path, new Blob([csv],{type:"text/csv"}),{upsert:true});
        const expires = new Date(Date.now()+7*86400000).toISOString();
        await supabase.from("report_export_jobs").update({ status: "completed", completed_at: now, private_storage_path: path, row_count: rows.length-1, expires_at: expires }).eq("id", data.id);
      } catch (e: any) {
        await supabase.from("report_export_jobs").update({ status: "failed", error_code: e.message }).eq("id", data.id);
      }

      return new Response(JSON.stringify({ code: "OK", data: { jobId: data.id, status: "processing" } }), { headers: corsHeaders });
    }

    if (action === "get_download_url") {
      const { data: job } = await supabase.from("report_export_jobs").select("*").eq("id", body.jobId).eq("garage_id", gid).maybeSingle();
      if (!job || job.status !== "completed" || !job.private_storage_path) throw new Error("Export not ready");
      const { data: signed } = await supabase.storage.from("private").createSignedUrl(job.private_storage_path, 600);
      if (!signed) throw new Error("Failed to generate download URL");
      await supabase.from("report_export_downloads").insert({ garage_id: gid, export_job_id: job.id, downloaded_by: user.id });
      return new Response(JSON.stringify({ code: "OK", data: { url: signed.signedUrl } }), { headers: corsHeaders });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: err.message }), { headers: corsHeaders, status: 400 });
  }
});

async function generateExport(supabase: any, gid: string, exportType: string, filters: any): Promise<any[][]> {
  switch (exportType) {
    case "sales_invoices": {
      const { data } = await supabase.from("invoices").select("*").eq("garage_id", gid).order("created_at",{ascending:false});
      const rows = [["Invoice Number","Customer","Issue Date","Due Date","Net","VAT","Gross","Amount Paid","Balance","Status"]];
      (data||[]).forEach((i:any)=>rows.push([i.invoice_number||"",i.customer_name_snapshot||"",i.issue_date||"",i.due_date||"",((i.net_total_minor||0)/100).toFixed(2),((i.vat_total_minor||0)/100).toFixed(2),((i.gross_total_minor||0)/100).toFixed(2),((i.amount_paid_minor||0)/100).toFixed(2),((i.balance_due_minor||0)/100).toFixed(2),i.status]));
      return rows;
    }
    case "payments": {
      const { data } = await supabase.from("payments").select("*").eq("garage_id", gid).order("created_at",{ascending:false});
      const rows = [["Payment ID","Method","Amount","Status","Received At","Reference"]];
      (data||[]).forEach((p:any)=>rows.push([p.id,p.method,((p.amount||0)/100).toFixed(2),p.status,p.received_at||"",p.reference||""]));
      return rows;
    }
    case "customers_export": {
      const { data } = await supabase.from("customers").select("*").eq("garage_id", gid).order("name");
      const rows = [["Name","Email","Phone","Created"]];
      (data||[]).forEach((c:any)=>rows.push([c.name,c.email||"",c.phone||"",c.created_at]));
      return rows;
    }
    case "suppliers": {
      const { data } = await supabase.from("suppliers").select("*").eq("garage_id", gid).order("name");
      const rows = [["Name","Contact","Email","Phone","Account Number","Active"]];
      (data||[]).forEach((s:any)=>rows.push([s.name,s.contact_name||"",s.email||"",s.phone||"",s.account_number||"",s.is_active?"Yes":"No"]));
      return rows;
    }
    case "vat_summary": {
      const { data } = await supabase.from("invoices").select("vat_total_minor,net_total_minor,gross_total_minor").eq("garage_id", gid).neq("status","voided");
      const rows = [["Metric","Amount"]];
      const totalNet = (data||[]).reduce((s:number,i:any)=>s+(i.net_total_minor||0),0);
      const totalVat = (data||[]).reduce((s:number,i:any)=>s+(i.vat_total_minor||0),0);
      const totalGross = (data||[]).reduce((s:number,i:any)=>s+(i.gross_total_minor||0),0);
      rows.push(["Total Net Sales",(totalNet/100).toFixed(2)],["Total VAT",(totalVat/100).toFixed(2)],["Total Gross",(totalGross/100).toFixed(2)]);
      return rows;
    }
    default: {
      const rows = [["Export Type","Status"], [exportType, "No data available"]];
      return rows;
    }
  }
}

function arrayToCSV(rows: any[][]): string {
  return rows.map(r=>r.map(c=>{const s=String(c??"");return s.includes(",")||s.includes("\"")||s.includes("\n")?`"${s.replace(/"/g,'""')}"`:s;}).join(",")).join("\n") + "\n";
}
