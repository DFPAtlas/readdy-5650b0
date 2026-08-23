import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts";

const supabaseUrl = Deno.env.get("VITE_PUBLIC_SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_ROWS: Record<string, number> = { customers: 5000, vehicles: 5000, suppliers: 2000, stock: 5000 };
const MAX_COLUMNS = 50;
const MAX_FIELD_LENGTH = 2000;

// ---- HELPERS ----

function sha256(input: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hash = crypto.subtle.digestSync("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hash));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

function normaliseEmail(email: string): string { return email.trim().toLowerCase(); }
function normaliseRegistration(reg: string): string { return reg.replace(/\s+/g, "").toUpperCase(); }
function normalisePostcode(pc: string): string { return pc.replace(/\s+/g, "").toUpperCase(); }

function parseBoolean(val: string | undefined): boolean | null {
  if (!val) return null;
  const v = val.trim().toLowerCase();
  if (["yes", "true", "y", "1"].includes(v)) return true;
  if (["no", "false", "n", "0"].includes(v)) return false;
  return null;
}

function parseSafeDate(val: string | undefined): string | null {
  if (!val || !val.trim()) return null;
  const d = new Date(val.trim());
  if (isNaN(d.getTime())) return null;
  return d.toISOString().split("T")[0];
}

function parseSafeNumber(val: string | undefined): number | null {
  if (!val || !val.trim()) return null;
  const n = Number(val.trim());
  if (isNaN(n) || !isFinite(n) || n < 0) return null;
  return n;
}

function parseSafeCurrency(val: string | undefined): number | null {
  if (!val || !val.trim()) return null;
  const cleaned = val.trim().replace(/[£$,]/g, "");
  const n = parseFloat(cleaned);
  if (isNaN(n) || !isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

function sanitiseField(val: string | undefined): string {
  if (!val) return "";
  let s = val.trim();
  if (s.startsWith("=") || s.startsWith("+") || s.startsWith("-") || s.startsWith("@")) {
    s = "'" + s;
  }
  return s.slice(0, MAX_FIELD_LENGTH);
}

function csvEscape(val: string): string {
  if (val.includes(",") || val.includes("\"") || val.includes("\n")) {
    return `"${val.replace(/"/g, "\"\"")}"`;
  }
  return val;
}

function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\"") { inQuotes = !inQuotes; current += ch; }
    else if (ch === "\n" && !inQuotes) { lines.push(current); current = ""; }
    else if (ch === "\r") { /* skip */ }
    else { current += ch; }
  }
  if (current.trim()) lines.push(current);
  if (lines.length < 2) throw new Error("CSV file must have at least a header row and one data row");

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let field = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === "\"") {
        if (inQ && i + 1 < line.length && line[i + 1] === "\"") { field += "\""; i++; }
        else { inQ = !inQ; }
      } else if (ch === "," && !inQ) { result.push(field); field = ""; }
      else { field += ch; }
    }
    result.push(field);
    return result;
  };

  const headers = parseLine(lines[0]);
  if (headers.length > MAX_COLUMNS) throw new Error(`CSV has ${headers.length} columns, maximum is ${MAX_COLUMNS}`);
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = parseLine(lines[i]);
    if (vals.length === 0 || (vals.length === 1 && vals[0].trim() === "")) continue;
    const row: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      const h = headers[j].trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
      row[h] = vals[j]?.trim() || "";
    }
    rows.push(row);
  }
  if (rows.length === 0) throw new Error("CSV file contains no data rows");
  return { headers: headers.map(h => h.trim()), rows };
}

async function getGarageForUser(userId: string): Promise<{ garageId: string; role: string }> {
  const { data, error } = await supabase
    .from("garage_members")
    .select("garage_id, role")
    .eq("user_id", userId)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();
  if (error || !data) throw new Error("No active garage membership found");
  return { garageId: data.garage_id, role: data.role };
}

async function isPlatformAdmin(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from("internal_user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();
  return !!data;
}

function checkImportPermission(role: string): void {
  if (!["owner", "manager"].includes(role)) {
    throw new Error("Only owners and managers can manage data imports");
  }
}

function getTargetFields(type: string): { field: string; label: string; required: boolean; type: string }[] {
  const fields: Record<string, { field: string; label: string; required: boolean; type: string }[]> = {
    customers: [
      { field: "external_reference", label: "External Reference", required: false, type: "text" },
      { field: "customer_type", label: "Customer Type", required: true, type: "select" },
      { field: "title", label: "Title", required: false, type: "text" },
      { field: "first_name", label: "First Name", required: false, type: "text" },
      { field: "last_name", label: "Last Name", required: false, type: "text" },
      { field: "business_name", label: "Business Name", required: false, type: "text" },
      { field: "email", label: "Email", required: false, type: "text" },
      { field: "telephone", label: "Telephone", required: false, type: "text" },
      { field: "mobile", label: "Mobile", required: false, type: "text" },
      { field: "address_line1", label: "Address Line 1", required: false, type: "text" },
      { field: "address_line2", label: "Address Line 2", required: false, type: "text" },
      { field: "town_city", label: "Town/City", required: false, type: "text" },
      { field: "county", label: "County", required: false, type: "text" },
      { field: "postcode", label: "Postcode", required: false, type: "text" },
      { field: "notes", label: "Notes", required: false, type: "text" },
      { field: "marketing_consent", label: "Marketing Consent", required: false, type: "boolean" },
      { field: "created_date", label: "Created Date", required: false, type: "date" },
    ],
    vehicles: [
      { field: "external_reference", label: "External Reference", required: false, type: "text" },
      { field: "customer_external_reference", label: "Customer External Reference", required: true, type: "text" },
      { field: "registration", label: "Registration", required: false, type: "text" },
      { field: "vin", label: "VIN", required: false, type: "text" },
      { field: "make", label: "Make", required: false, type: "text" },
      { field: "model", label: "Model", required: false, type: "text" },
      { field: "variant", label: "Variant", required: false, type: "text" },
      { field: "fuel_type", label: "Fuel Type", required: false, type: "text" },
      { field: "transmission", label: "Transmission", required: false, type: "text" },
      { field: "colour", label: "Colour", required: false, type: "text" },
      { field: "year", label: "Year", required: false, type: "number" },
      { field: "mileage", label: "Mileage", required: false, type: "number" },
      { field: "mot_due_date", label: "MOT Due Date", required: false, type: "date" },
      { field: "service_due_date", label: "Service Due Date", required: false, type: "date" },
      { field: "notes", label: "Notes", required: false, type: "text" },
    ],
    suppliers: [
      { field: "external_reference", label: "External Reference", required: false, type: "text" },
      { field: "supplier_name", label: "Supplier Name", required: true, type: "text" },
      { field: "contact_name", label: "Contact Name", required: false, type: "text" },
      { field: "email", label: "Email", required: false, type: "text" },
      { field: "telephone", label: "Telephone", required: false, type: "text" },
      { field: "account_reference", label: "Account Reference", required: false, type: "text" },
      { field: "address_line1", label: "Address Line 1", required: false, type: "text" },
      { field: "address_line2", label: "Address Line 2", required: false, type: "text" },
      { field: "town_city", label: "Town/City", required: false, type: "text" },
      { field: "postcode", label: "Postcode", required: false, type: "text" },
      { field: "website", label: "Website", required: false, type: "text" },
      { field: "notes", label: "Notes", required: false, type: "text" },
    ],
    stock: [
      { field: "external_reference", label: "External Reference", required: false, type: "text" },
      { field: "sku", label: "SKU / Part Number", required: true, type: "text" },
      { field: "description", label: "Description", required: true, type: "text" },
      { field: "supplier_external_reference", label: "Supplier External Reference", required: false, type: "text" },
      { field: "manufacturer", label: "Manufacturer", required: false, type: "text" },
      { field: "location_bin", label: "Location / Bin", required: false, type: "text" },
      { field: "quantity_on_hand", label: "Quantity On Hand", required: false, type: "number" },
      { field: "reorder_level", label: "Reorder Level", required: false, type: "number" },
      { field: "cost_price", label: "Cost Price (£)", required: false, type: "number" },
      { field: "sale_price", label: "Sale Price (£)", required: false, type: "number" },
      { field: "vat_rate", label: "VAT Rate", required: false, type: "text" },
      { field: "barcode", label: "Barcode", required: false, type: "text" },
      { field: "active", label: "Active", required: false, type: "boolean" },
    ],
  };
  return fields[type] || [];
}

// ---- ACTION: admin_list_batches ----
async function handleAdminListBatches() {
  const { data: batches, error } = await supabase
    .from("garage_import_batches")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(200);

  if (error) throw new Error("Failed to load import batches");

  // Get garage names
  const garageIds = [...new Set(batches.map(b => b.garage_id))];
  const { data: garages } = await supabase
    .from("garages")
    .select("id, trading_name")
    .in("id", garageIds);

  const garageMap = new Map<string, string>();
  for (const g of (garages || [])) {
    garageMap.set(g.id, g.trading_name || "Unknown");
  }

  const batchesWithGarage = batches.map(b => ({
    ...b,
    garage_name: garageMap.get(b.garage_id) || "Unknown Garage",
  }));

  return { batches: batchesWithGarage };
}

// ---- ACTION: download_error_report ----
async function handleDownloadErrorReport(garageId: string, batchId: string) {
  const { data: batch } = await supabase
    .from("garage_import_batches")
    .select("*")
    .eq("id", batchId)
    .eq("garage_id", garageId)
    .maybeSingle();

  if (!batch) throw new Error("Batch not found");

  const { data: rows } = await supabase
    .from("garage_import_rows")
    .select("*")
    .eq("batch_id", batchId)
    .in("validation_status", ["error", "warning"])
    .order("source_row_number", { ascending: true })
    .limit(500);

  if (!rows || rows.length === 0) throw new Error("No errors or warnings to report");

  // Build anti-formula safe CSV
  const prefix = "GF" + batch.id.slice(0, 8).toUpperCase();
  let csv = `"${prefix} Error Report"\n`;
  csv += `"Batch: ${batch.original_filename}"\n`;
  csv += `"Type: ${batch.import_type}"\n`;
  csv += `"Generated: ${new Date().toISOString()}"\n`;
  csv += "\n";
  csv += "Row Number,Status,Codes,Data Preview\n";

  for (const row of rows) {
    const raw = row.raw_data as Record<string, string> || {};
    const preview = Object.entries(raw)
      .filter(([, v]) => v)
      .map(([, v]) => String(v))
      .join(" | ")
      .slice(0, 200)
      .replace(/"/g, "\"\"");

    const codes = [
      ...(row.error_codes || []).map((c: string) => `ERR:${c}`),
      ...(row.warning_codes || []).map((c: string) => `WARN:${c}`),
    ].join("; ");

    csv += `${row.source_row_number},"${row.validation_status}","${codes}","${preview}"\n`;
  }

  return csv;
}

// ---- REST OF EXISTING ACTIONS (unchanged signatures) ----

async function handleGetDashboard(garageId: string) {
  const { data: batches, error } = await supabase
    .from("garage_import_batches")
    .select("*")
    .eq("garage_id", garageId)
    .order("started_at", { ascending: false })
    .limit(20);
  if (error) throw new Error("Failed to load import batches");
  return { batches, recentBatch: batches.length > 0 ? batches[0] : null };
}

async function handleGetBatch(garageId: string, batchId: string) {
  const { data: batch, error } = await supabase
    .from("garage_import_batches")
    .select("*")
    .eq("id", batchId)
    .eq("garage_id", garageId)
    .maybeSingle();
  if (error || !batch) throw new Error("Import batch not found");

  const { data: rows, error: rowsErr } = await supabase
    .from("garage_import_rows")
    .select("*")
    .eq("batch_id", batchId)
    .order("source_row_number", { ascending: true })
    .limit(500);
  if (rowsErr) throw new Error("Failed to load import rows");

  const { data: events, error: eventsErr } = await supabase
    .from("garage_import_events")
    .select("*")
    .eq("batch_id", batchId)
    .order("created_at", { ascending: true })
    .limit(100);
  if (eventsErr) throw new Error("Failed to load import events");

  const allRows = rows || [];
  const summary = {
    total: allRows.length,
    valid: allRows.filter(r => r.validation_status === "valid").length,
    warning: allRows.filter(r => r.validation_status === "warning").length,
    error: allRows.filter(r => r.validation_status === "error").length,
    duplicate: allRows.filter(r => r.validation_status === "duplicate").length,
    skipped: allRows.filter(r => r.validation_status === "skipped").length,
    toCreate: allRows.filter(r => r.proposed_action === "create").length,
    toLink: allRows.filter(r => r.proposed_action === "link").length,
    toUpdate: allRows.filter(r => r.proposed_action === "update").length,
    toSkip: allRows.filter(r => r.proposed_action === "skip").length,
  };

  return { batch, rows: allRows, events: events || [], summary };
}

async function handleUploadFile(garageId: string, userId: string, formData: FormData) {
  const file = formData.get("file") as File | null;
  const importType = formData.get("import_type") as string;
  if (!file) throw new Error("No file uploaded");
  if (!["customers", "vehicles", "suppliers", "stock"].includes(importType)) throw new Error("Invalid import type");
  if (file.size > MAX_FILE_SIZE) throw new Error("File too large (max 10MB)");
  if (file.size === 0) throw new Error("File is empty");
  const filename = file.name.toLowerCase();
  if (!filename.endsWith(".csv") && !filename.endsWith(".txt")) throw new Error("Only CSV files are accepted");
  const content = await file.text();
  if (content.includes("\0")) throw new Error("File contains invalid characters");
  if (content.slice(0, 100).includes("\u0000")) throw new Error("File appears to be binary");
  const checksum = sha256(content);

  const { data: existing } = await supabase
    .from("garage_import_batches")
    .select("id, status")
    .eq("garage_id", garageId)
    .eq("file_checksum", checksum)
    .eq("import_type", importType)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing && !["failed", "cancelled", "rolled_back", "expired"].includes(existing.status)) {
    throw new Error(`This file has already been uploaded (batch ${existing.id.slice(0, 8)}).`);
  }

  const parsed = parseCsv(content);
  if (parsed.rows.length > (MAX_ROWS[importType] || 5000)) throw new Error(`Too many rows, maximum is ${MAX_ROWS[importType]}`);

  const storagePath = `${garageId}/${importType}/${crypto.randomUUID()}.csv`;
  const { error: uploadErr } = await supabase.storage
    .from("garage-imports")
    .upload(storagePath, new Blob([content], { type: "text/csv" }), { contentType: "text/csv", upsert: false });
  if (uploadErr) throw new Error(`File storage failed: ${uploadErr.message}`);

  const { data: batch, error: batchErr } = await supabase
    .from("garage_import_batches")
    .insert({
      garage_id: garageId, import_type: importType, status: "mapping_required",
      original_filename: file.name, storage_path: storagePath, file_checksum: checksum,
      file_size_bytes: file.size, uploaded_by_user_id: userId, total_rows: parsed.rows.length,
      idempotency_key: checksum, mapping_config: null,
    })
    .select("id").single();
  if (batchErr) throw new Error("Failed to create import batch");

  const rowInserts = parsed.rows.map((row, i) => ({
    batch_id: batch.id, garage_id: garageId, source_row_number: i + 2,
    raw_data: row, validation_status: "pending", proposed_action: "create",
  }));
  for (let i = 0; i < rowInserts.length; i += 100) {
    const chunk = rowInserts.slice(i, i + 100);
    await supabase.from("garage_import_rows").insert(chunk);
  }

  await supabase.from("garage_import_events").insert({
    batch_id: batch.id, garage_id: garageId, event_type: "uploaded",
    actor_user_id: userId, safe_metadata: { filename: file.name, row_count: parsed.rows.length, checksum },
  });

  const headers = parsed.headers;
  const sampleRow = parsed.rows[0];
  const targets = getTargetFields(importType);
  const autoMapping: Record<string, string> = {};
  for (const h of headers) {
    const hLower = h.toLowerCase().replace(/[^a-z0-9]/g, "_");
    for (const t of targets) {
      if (hLower === t.field || hLower.includes(t.field) || t.field.includes(hLower)) {
        autoMapping[h] = t.field;
        break;
      }
    }
  }
  await supabase.from("garage_import_batches").update({ mapping_config: autoMapping }).eq("id", batch.id);

  return { batch_id: batch.id, row_count: parsed.rows.length, headers: parsed.headers, sample: sampleRow, auto_mapping: autoMapping };
}

async function handleSaveMapping(garageId: string, batchId: string, mappingConfig: Record<string, string>) {
  await supabase.from("garage_import_batches").update({ mapping_config: mappingConfig, status: "validating" }).eq("id", batchId).eq("garage_id", garageId);
  await supabase.from("garage_import_events").insert({
    batch_id: batchId, garage_id: garageId, event_type: "mapping_saved",
    safe_metadata: { field_count: Object.keys(mappingConfig).length },
  });
  await applyNormalisation(garageId, batchId, mappingConfig);
  await handleValidate(garageId, batchId);
  return { success: true };
}

async function applyNormalisation(garageId: string, batchId: string, mapping: Record<string, string>) {
  const { data: batch } = await supabase.from("garage_import_batches").select("import_type").eq("id", batchId).maybeSingle();
  if (!batch) return;
  const { data: rows } = await supabase.from("garage_import_rows").select("id, raw_data").eq("batch_id", batchId).limit(6000);
  if (!rows || rows.length === 0) return;

  const updates: { id: string; normalised_data: Record<string, any> }[] = [];
  for (const row of rows) {
    const raw = row.raw_data as Record<string, string>;
    const norm: Record<string, any> = {};
    for (const [src, target] of Object.entries(mapping)) {
      const val = raw[src] || "";
      if (target === "email") { norm[target] = val ? normaliseEmail(val) : ""; norm[target + "_display"] = sanitiseField(val); }
      else if (target === "registration") { norm[target] = val ? normaliseRegistration(val) : ""; }
      else if (target === "postcode") { norm[target] = val ? normalisePostcode(val) : ""; norm[target + "_display"] = sanitiseField(val); }
      else if (["year", "mileage", "quantity_on_hand", "reorder_level"].includes(target)) { norm[target] = parseSafeNumber(val); }
      else if (["cost_price", "sale_price"].includes(target)) { norm[target] = parseSafeCurrency(val); }
      else if (["marketing_consent", "active"].includes(target)) { norm[target] = parseBoolean(val); }
      else if (["created_date", "mot_due_date", "service_due_date"].includes(target)) { norm[target] = parseSafeDate(val); }
      else if (target === "customer_type") { norm[target] = val.trim().toLowerCase() === "business" ? "business" : "individual"; }
      else { norm[target] = sanitiseField(val); }
    }
    updates.push({ id: row.id, normalised_data: norm });
  }
  for (let i = 0; i < updates.length; i += 100) {
    const chunk = updates.slice(i, i + 100);
    for (const u of chunk) {
      await supabase.from("garage_import_rows").update({ normalised_data: u.normalised_data }).eq("id", u.id);
    }
  }
}

async function handleValidate(garageId: string, batchId: string) {
  const { data: batch } = await supabase.from("garage_import_batches").select("import_type, mapping_config").eq("id", batchId).maybeSingle();
  if (!batch) throw new Error("Batch not found");
  const importType = batch.import_type;
  const { data: rows } = await supabase.from("garage_import_rows").select("*").eq("batch_id", batchId).limit(6000);
  if (!rows) return { success: true };

  let validCount = 0, warningCount = 0, errorCount = 0, duplicateCount = 0;
  const existingEmails = new Set<string>();
  const existingRegs = new Set<string>();
  const existingSkus = new Set<string>();
  const existingSupplierNames = new Set<string>();

  if (importType === "customers") {
    const { data: existingCusts } = await supabase.from("customers").select("email").eq("garage_id", garageId);
    for (const c of (existingCusts || [])) { if (c.email) existingEmails.add(c.email.toLowerCase()); }
  } else if (importType === "vehicles") {
    const { data: existingVehs } = await supabase.from("vehicles").select("registration").eq("garage_id", garageId);
    for (const v of (existingVehs || [])) { if (v.registration) existingRegs.add(v.registration.replace(/\s+/g, "").toUpperCase()); }
  } else if (importType === "stock") {
    const { data: existingParts } = await supabase.from("parts").select("sku").eq("garage_id", garageId);
    for (const p of (existingParts || [])) { if (p.sku) existingSkus.add(p.sku.toLowerCase()); }
  } else if (importType === "suppliers") {
    const { data: existingSupps } = await supabase.from("suppliers").select("name").eq("garage_id", garageId);
    for (const s of (existingSupps || [])) { if (s.name) existingSupplierNames.add(s.name.toLowerCase()); }
  }

  const seenInFile: Record<string, Set<string>> = {
    customers: new Set(), vehicles: new Set(), suppliers: new Set(), stock: new Set(),
  };

  const updates: { id: string; validation_status: string; warning_codes: string[]; error_codes: string[]; duplicate_match: any; proposed_action: string }[] = [];

  for (const row of rows) {
    const norm = row.normalised_data as Record<string, any> || {};
    const warnings: string[] = [];
    const errors: string[] = [];
    let dupMatch: any = null;
    let action = "create";

    if (importType === "customers") {
      if (!norm.customer_type) errors.push("missing_customer_type");
      const isBusiness = norm.customer_type === "business";
      const isIndividual = norm.customer_type === "individual";
      if (isIndividual && !norm.first_name && !norm.last_name) errors.push("individual_requires_name");
      if (isBusiness && !norm.business_name) errors.push("business_requires_name");
      if (norm.email) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm.email)) warnings.push("invalid_email_format");
        if (existingEmails.has(norm.email)) { dupMatch = { type: "existing", field: "email", value: norm.email }; action = "link"; duplicateCount++; }
        if (seenInFile.customers.has(norm.email)) { dupMatch = { type: "within_file", field: "email", value: norm.email }; action = "link"; duplicateCount++; }
        if (norm.email) seenInFile.customers.add(norm.email);
      }
      if (norm.telephone && norm.telephone.length < 5) warnings.push("telephone_too_short");
      if (norm.postcode && !/^[A-Z]{1,2}[0-9][0-9A-Z]?\s?[0-9][A-Z]{2}$/i.test(norm.postcode)) warnings.push("postcode_format_unusual");
    } else if (importType === "vehicles") {
      if (!norm.registration && !norm.vin) errors.push("registration_or_vin_required");
      if (!norm.customer_external_reference) errors.push("customer_reference_required");
      if (norm.registration) {
        const nReg = normaliseRegistration(norm.registration);
        if (existingRegs.has(nReg)) { dupMatch = { type: "existing", field: "registration", value: nReg }; action = "link"; duplicateCount++; }
        if (seenInFile.vehicles.has(nReg)) { dupMatch = { type: "within_file", field: "registration", value: nReg }; action = "link"; duplicateCount++; }
        seenInFile.vehicles.add(nReg);
      }
      if (norm.mileage !== null && norm.mileage !== undefined && norm.mileage < 0) errors.push("mileage_negative");
      if (norm.year !== null && norm.year !== undefined && (norm.year < 1900 || norm.year > 2030)) warnings.push("year_unusual");
    } else if (importType === "suppliers") {
      if (!norm.supplier_name) errors.push("supplier_name_required");
      if (norm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm.email)) warnings.push("invalid_email_format");
      const sName = (norm.supplier_name || "").toLowerCase();
      if (sName && existingSupplierNames.has(sName)) { dupMatch = { type: "existing", field: "name", value: sName }; action = "link"; duplicateCount++; }
      if (sName && seenInFile.suppliers.has(sName)) { dupMatch = { type: "within_file", field: "name", value: sName }; action = "link"; duplicateCount++; }
      if (sName) seenInFile.suppliers.add(sName);
    } else if (importType === "stock") {
      if (!norm.sku) errors.push("sku_required");
      if (!norm.description) errors.push("description_required");
      if (norm.sku) {
        const skuLower = norm.sku.toLowerCase();
        if (existingSkus.has(skuLower)) { dupMatch = { type: "existing", field: "sku", value: skuLower }; action = "link"; duplicateCount++; }
        if (seenInFile.stock.has(skuLower)) { dupMatch = { type: "within_file", field: "sku", value: skuLower }; action = "link"; duplicateCount++; }
        seenInFile.stock.add(skuLower);
      }
      if (norm.quantity_on_hand !== null && norm.quantity_on_hand !== undefined && norm.quantity_on_hand < 0) errors.push("quantity_negative");
      if (norm.cost_price !== null && norm.cost_price !== undefined && norm.cost_price < 0) errors.push("cost_price_negative");
      if (norm.sale_price !== null && norm.sale_price !== undefined && norm.sale_price < 0) errors.push("sale_price_negative");
    }

    let status: string;
    if (errors.length > 0) { status = "error"; errorCount++; }
    else if (dupMatch) { status = "duplicate"; }
    else if (warnings.length > 0) { status = "warning"; warningCount++; }
    else { status = "valid"; validCount++; }

    updates.push({ id: row.id, validation_status: status, warning_codes: warnings, error_codes: errors, duplicate_match: dupMatch, proposed_action: action });
  }

  for (let i = 0; i < updates.length; i += 100) {
    const chunk = updates.slice(i, i + 100);
    for (const u of chunk) {
      await supabase.from("garage_import_rows").update({
        validation_status: u.validation_status, warning_codes: u.warning_codes, error_codes: u.error_codes,
        duplicate_match: u.duplicate_match, proposed_action: u.proposed_action,
      }).eq("id", u.id);
    }
  }
  await supabase.from("garage_import_batches").update({
    status: "ready", validated_at: new Date().toISOString(),
    valid_rows: validCount, warning_rows: warningCount, invalid_rows: errorCount, duplicate_rows: duplicateCount,
  }).eq("id", batchId);
  await supabase.from("garage_import_events").insert({
    batch_id: batchId, garage_id: garageId, event_type: "validated",
    safe_metadata: { valid: validCount, warning: warningCount, error: errorCount, duplicate: duplicateCount },
  });
  return { success: true, valid: validCount, warning: warningCount, error: errorCount, duplicate: duplicateCount };
}

async function handleUpdateRow(garageId: string, batchId: string, rowId: string, updates: Record<string, any>) {
  await supabase.from("garage_import_rows").update(updates).eq("id", rowId).eq("garage_id", garageId).eq("batch_id", batchId);
  return { success: true };
}

async function handleCommitImport(garageId: string, userId: string, batchId: string) {
  const { data: batch } = await supabase.from("garage_import_batches").select("*").eq("id", batchId).eq("garage_id", garageId).maybeSingle();
  if (!batch) throw new Error("Batch not found");
  if (batch.status !== "ready") throw new Error(`Batch is not ready (current status: ${batch.status})`);

  const { error: claimErr } = await supabase.from("garage_import_batches").update({ status: "importing" }).eq("id", batchId).eq("status", "ready");
  if (claimErr) throw new Error("Failed to claim batch for import");

  await supabase.from("garage_import_events").insert({ batch_id: batchId, garage_id: garageId, event_type: "import_started", actor_user_id: userId });

  try {
    const { data: fileData, error: dlErr } = await supabase.storage.from("garage-imports").download(batch.storage_path);
    if (dlErr) throw new Error(`Cannot verify source file: ${dlErr.message}`);
    const content = await fileData.text();
    if (sha256(content) !== batch.file_checksum) throw new Error("Source file checksum mismatch");
  } catch (e) {
    await supabase.from("garage_import_batches").update({ status: "failed", failure_summary: (e as Error).message }).eq("id", batchId);
    throw e;
  }

  const { data: rows } = await supabase.from("garage_import_rows").select("*").eq("batch_id", batchId)
    .in("validation_status", ["valid", "warning"]).not("proposed_action", "eq", "skip")
    .order("source_row_number", { ascending: true }).limit(6000);

  if (!rows || rows.length === 0) {
    await supabase.from("garage_import_batches").update({ status: "completed", committed_at: new Date().toISOString(), imported_rows: 0 }).eq("id", batchId);
    return { created: 0, linked: 0, updated: 0, skipped: 0 };
  }

  const importType = batch.import_type;
  let created = 0, linked = 0, updated = 0, skipped = 0;

  for (const row of rows) {
    try {
      const norm = row.normalised_data as Record<string, any> || {};
      const action = row.proposed_action;
      if (action === "skip") { skipped++; continue; }

      if (importType === "customers") {
        if (action === "link" && row.duplicate_match?.type === "existing") {
          let matchId = null;
          if (norm.email) { const { data: ex } = await supabase.from("customers").select("id").eq("garage_id", garageId).ilike("email", norm.email).limit(1).maybeSingle(); if (ex) matchId = ex.id; }
          if (matchId) { await supabase.from("garage_import_rows").update({ resolved_record_id: matchId, imported_at: new Date().toISOString() }).eq("id", row.id); linked++; }
          else { skipped++; }
          continue;
        }
        const insert: any = { garage_id: garageId, name: norm.business_name || `${norm.first_name || ""} ${norm.last_name || ""}`.trim(), first_name: norm.first_name || null, last_name: norm.last_name || null, email: norm.email_display || norm.email || null, phone: norm.telephone || norm.mobile || null, address: [norm.address_line1, norm.address_line2, norm.town_city, norm.county, norm.postcode_display].filter(Boolean).join(", ") || null, notes: norm.notes || null };
        const { data: cr } = await supabase.from("customers").insert(insert).select("id").single();
        if (!cr) throw new Error("Customer insert failed");
        await supabase.from("garage_import_rows").update({ resolved_record_id: cr.id, imported_at: new Date().toISOString() }).eq("id", row.id);
        created++;
      } else if (importType === "vehicles") {
        if (action === "link" && row.duplicate_match?.type === "existing") {
          let matchId = null;
          if (norm.registration) { const nReg = normaliseRegistration(norm.registration); const { data: ex } = await supabase.from("vehicles").select("id").eq("garage_id", garageId).eq("registration", nReg).limit(1).maybeSingle(); if (ex) matchId = ex.id; }
          if (matchId) { await supabase.from("garage_import_rows").update({ resolved_record_id: matchId, imported_at: new Date().toISOString() }).eq("id", row.id); linked++; }
          else { skipped++; }
          continue;
        }
        let customerId: string | null = null;
        if (norm.customer_external_reference) {
          const { data: bc } = await supabase.from("garage_import_rows").select("resolved_record_id").eq("batch_id", batchId).not("resolved_record_id", "is", null).filter("normalised_data->>external_reference", "eq", norm.customer_external_reference).limit(1).maybeSingle();
          if (bc?.resolved_record_id) customerId = bc.resolved_record_id;
        }
        if (!customerId) throw new Error(`Row ${row.source_row_number}: Cannot resolve customer reference`);
        const vI: any = { garage_id: garageId, customer_id: customerId, registration: norm.registration || null, vrm: norm.registration || null, make: norm.make || null, model: norm.model || null, colour: norm.colour || null, fuel_type: norm.fuel_type || null, year: norm.year || null, vin: norm.vin || null, mileage: norm.mileage || null, mot_due_date: norm.mot_due_date || null, service_due_date: norm.service_due_date || null };
        const { data: crV } = await supabase.from("vehicles").insert(vI).select("id").single();
        if (!crV) throw new Error("Vehicle insert failed");
        await supabase.from("garage_import_rows").update({ resolved_record_id: crV.id, imported_at: new Date().toISOString() }).eq("id", row.id);
        created++;
      } else if (importType === "suppliers") {
        if (action === "link" && row.duplicate_match?.type === "existing") {
          let matchId = null;
          if (norm.supplier_name) { const { data: ex } = await supabase.from("suppliers").select("id").eq("garage_id", garageId).ilike("name", norm.supplier_name).limit(1).maybeSingle(); if (ex) matchId = ex.id; }
          if (matchId) { await supabase.from("garage_import_rows").update({ resolved_record_id: matchId, imported_at: new Date().toISOString() }).eq("id", row.id); linked++; }
          else { skipped++; }
          continue;
        }
        const sRef = norm.external_reference || `IMP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const sI: any = { garage_id: garageId, supplier_reference: sRef, name: norm.supplier_name, contact_name: norm.contact_name || null, contact_email: norm.email_display || norm.email || null, contact_phone: norm.telephone || null, account_number: norm.account_reference || null, address_line1: norm.address_line1 || null, address_line2: norm.address_line2 || null, city: norm.town_city || null, postcode: norm.postcode_display || norm.postcode || null, website: norm.website || null, notes: norm.notes || null, is_active: true };
        const { data: crS } = await supabase.from("suppliers").insert(sI).select("id").single();
        if (!crS) throw new Error("Supplier insert failed");
        await supabase.from("garage_import_rows").update({ resolved_record_id: crS.id, imported_at: new Date().toISOString() }).eq("id", row.id);
        created++;
      } else if (importType === "stock") {
        if (action === "link" && row.duplicate_match?.type === "existing") {
          let matchId = null;
          if (norm.sku) { const { data: ex } = await supabase.from("parts").select("id").eq("garage_id", garageId).ilike("sku", norm.sku).limit(1).maybeSingle(); if (ex) matchId = ex.id; }
          if (matchId) { await supabase.from("garage_import_rows").update({ resolved_record_id: matchId, imported_at: new Date().toISOString() }).eq("id", row.id); linked++; }
          else { skipped++; }
          continue;
        }
        let supplierId: string | null = null;
        if (norm.supplier_external_reference) {
          const { data: bs } = await supabase.from("garage_import_rows").select("resolved_record_id").eq("batch_id", batchId).not("resolved_record_id", "is", null).filter("normalised_data->>external_reference", "eq", norm.supplier_external_reference).limit(1).maybeSingle();
          if (bs?.resolved_record_id) supplierId = bs.resolved_record_id;
        }
        const vatMap: Record<string, number> = { standard: 2000, reduced: 500, zero: 0, exempt: 0 };
        const pI: any = { garage_id: garageId, sku: norm.sku, name: norm.description, description: norm.description, manufacturer: norm.manufacturer || null, barcode: norm.barcode || null, category: "Imported", unit: "each", track_stock: true, default_supplier_id: supplierId, current_cost_minor: norm.cost_price || 0, default_sale_price_minor: norm.sale_price || 0, vat_rate_basis_points: vatMap[norm.vat_rate] || 2000, reorder_level_milli: (norm.reorder_level || 0) * 1000, reorder_quantity_milli: ((norm.reorder_level || 0) * 2) * 1000, is_active: norm.active !== false, created_by_user_id: userId };
        const { data: crP } = await supabase.from("parts").insert(pI).select("id").single();
        if (!crP) throw new Error("Part insert failed");
        if (norm.quantity_on_hand > 0) {
          const { data: locs } = await supabase.from("stock_locations").select("id").eq("garage_id", garageId).eq("is_active", true).limit(1);
          if (locs && locs.length > 0) {
            const loc = locs[0];
            const binCode = norm.location_bin || "IMPORT";
            const { data: eBin } = await supabase.from("stock_bins").select("id").eq("garage_id", garageId).eq("stock_location_id", loc.id).eq("code", binCode).limit(1).maybeSingle();
            let binId = eBin?.id;
            if (!binId) { const { data: nB } = await supabase.from("stock_bins").insert({ garage_id: garageId, stock_location_id: loc.id, code: binCode, name: binCode, is_active: true }).select("id").single(); if (nB) binId = nB.id; }
            if (binId) {
              const q = (norm.quantity_on_hand || 0) * 1000;
              await supabase.from("stock_balances").upsert({ garage_id: garageId, part_id: crP.id, stock_location_id: loc.id, stock_bin_id: binId, on_hand_milli: q, reserved_milli: 0, available_milli: q, average_cost_minor: norm.cost_price || 0 }, { onConflict: "garage_id, part_id, stock_location_id" });
            }
          }
        }
        await supabase.from("garage_import_rows").update({ resolved_record_id: crP.id, imported_at: new Date().toISOString() }).eq("id", row.id);
        created++;
      }
    } catch (e) {
      await supabase.from("garage_import_rows").update({ validation_status: "error", error_codes: ["import_failed"] }).eq("id", row.id);
    }
  }

  await supabase.from("garage_import_batches").update({
    status: "completed", committed_at: new Date().toISOString(),
    imported_rows: created + linked + updated, skipped_rows: skipped,
    created_records: created, linked_records: linked, updated_records: updated,
  }).eq("id", batchId);

  await supabase.from("garage_import_events").insert({
    batch_id: batchId, garage_id: garageId, event_type: "import_completed",
    actor_user_id: userId, safe_metadata: { created, linked, updated, skipped },
  });

  return { created, linked, updated, skipped };
}

async function handleCancelBatch(garageId: string, userId: string, batchId: string) {
  const { data: batch } = await supabase.from("garage_import_batches").select("status").eq("id", batchId).eq("garage_id", garageId).maybeSingle();
  if (!batch) throw new Error("Batch not found");
  if (["completed", "cancelled", "importing"].includes(batch.status)) throw new Error("Cannot cancel batch in current status");
  await supabase.from("garage_import_batches").update({ status: "cancelled" }).eq("id", batchId);
  await supabase.from("garage_import_events").insert({ batch_id: batchId, garage_id: garageId, event_type: "batch_cancelled", actor_user_id: userId });
  return { success: true };
}

async function handleRollbackBatch(garageId: string, userId: string, batchId: string, reason: string) {
  const { data: batch } = await supabase.from("garage_import_batches").select("*").eq("id", batchId).eq("garage_id", garageId).maybeSingle();
  if (!batch) throw new Error("Batch not found");
  if (batch.status !== "completed") throw new Error("Can only rollback completed batches");

  const { data: rows } = await supabase.from("garage_import_rows").select("id, resolved_record_id").eq("batch_id", batchId).not("resolved_record_id", "is", null).limit(6000);
  if (!rows || rows.length === 0) {
    await supabase.from("garage_import_batches").update({ status: "rolled_back" }).eq("id", batchId);
    return { deleted: 0, conflicts: 0 };
  }

  let deleted = 0, conflicts = 0;
  const tableMap: Record<string, string> = { customers: "customers", vehicles: "vehicles", suppliers: "suppliers", stock: "parts" };
  const table = tableMap[batch.import_type];
  if (!table) throw new Error("Unknown import type");

  for (const row of rows) {
    if (!row.resolved_record_id) continue;
    if (batch.import_type === "stock") {
      const { data: jp } = await supabase.from("job_parts").select("id").eq("part_id", row.resolved_record_id).limit(1);
      if (jp && jp.length > 0) { conflicts++; continue; }
    }
    const { error: delErr } = await supabase.from(table).delete().eq("id", row.resolved_record_id).eq("garage_id", garageId);
    if (delErr) { conflicts++; } else { deleted++; }
  }

  const newStatus = conflicts > 0 ? "rollback_partial" : "rolled_back";
  await supabase.from("garage_import_batches").update({ status: newStatus, rolled_back_at: new Date().toISOString(), failure_summary: conflicts > 0 ? `${conflicts} records could not be safely removed` : null }).eq("id", batchId);
  await supabase.from("garage_import_events").insert({ batch_id: batchId, garage_id: garageId, event_type: "rollback_completed", actor_user_id: userId, safe_metadata: { deleted, conflicts, reason } });
  return { deleted, conflicts, status: newStatus };
}

// ---- MAIN HANDLER ----
serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
  if (req.method !== "POST") return new Response(JSON.stringify({ code: "MethodNotAllowed", message: "POST only" }), { status: 405, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ code: "Unauthorized", message: "Missing token" }), { status: 401, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    const token = authHeader.split(" ")[1];
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) {
      return new Response(JSON.stringify({ code: "Unauthorized", message: "Invalid token" }), { status: 401, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    let action: string;
    let body: any = {};
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      action = formData.get("action") as string;
      body = Object.fromEntries(formData.entries());
      body._formData = formData;
    } else {
      body = await req.json();
      action = body.action;
    }

    if (!action) throw new Error("Missing action");

    // Admin-only: template download (no garage needed)
    if (action === "download_template") {
      const importType = body.import_type;
      if (!["customers", "vehicles", "suppliers", "stock"].includes(importType)) throw new Error("Invalid import type");
      const targets = getTargetFields(importType);
      const header = targets.map(t => t.field).join(",");
      const example = targets.map(t => `"${t.field}"`).join(",");
      return new Response(`${header}\n${example}`, { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="garageflow_${importType}_import_template.csv"` } });
    }

    // Admin-only: list all batches across all garages
    if (action === "admin_list_batches") {
      const isAdmin = await isPlatformAdmin(user.id);
      if (!isAdmin) throw new Error("Platform admin access required");
      const data = await handleAdminListBatches();
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    // All other actions require garage membership
    const { garageId, role } = await getGarageForUser(user.id);

    if (action === "get_dashboard") {
      const data = await handleGetDashboard(garageId);
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "get_batch") {
      checkImportPermission(role);
      const data = await handleGetBatch(garageId, body.batch_id);
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "upload_file") {
      checkImportPermission(role);
      const data = await handleUploadFile(garageId, user.id, body._formData);
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "save_mapping") {
      checkImportPermission(role);
      const data = await handleSaveMapping(garageId, body.batch_id, body.mapping_config);
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "validate_batch") {
      checkImportPermission(role);
      const data = await handleValidate(garageId, body.batch_id);
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "update_row") {
      checkImportPermission(role);
      const data = await handleUpdateRow(garageId, body.batch_id, body.row_id, body.updates || {});
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "commit_import") {
      checkImportPermission(role);
      const data = await handleCommitImport(garageId, user.id, body.batch_id);
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "cancel_batch") {
      checkImportPermission(role);
      const data = await handleCancelBatch(garageId, user.id, body.batch_id);
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "rollback_batch") {
      checkImportPermission(role);
      const data = await handleRollbackBatch(garageId, user.id, body.batch_id, body.reason || "");
      return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (action === "download_error_report") {
      checkImportPermission(role);
      const csv = await handleDownloadErrorReport(garageId, body.batch_id);
      return new Response(csv, { status: 200, headers: {
        ...CORS_HEADERS,
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="garageflow_error_report_${body.batch_id.slice(0, 8)}.csv"`,
      } });
    }

    throw new Error(`Unknown action: ${action}`);

  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ code: "Error", message: msg }), { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
  }
});
