import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = [
  "https://garageflow.uk",
  "https://www.garageflow.uk",
  /^https?:\/\/localhost(:\d+)?$/,
];

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  return ALLOWED_ORIGINS.some((allowed) => {
    if (allowed instanceof RegExp) return allowed.test(origin);
    return allowed === origin;
  });
}

const ALLOWED_TYPES = ["founding_application", "demo_request", "support_request"] as const;
type EnquiryType = typeof ALLOWED_TYPES[number];

const SUPPORT_CATEGORIES = [
  "Product question", "Founding programme", "Demo",
  "Account access", "Technical problem", "Billing or subscription",
  "Payment or invoice question", "Privacy or data request",
  "Security concern", "Other",
];

const BUSINESS_TYPES = [
  "Independent garage", "Franchised dealer workshop", "Fast-fit centre",
  "Specialist (MOT, bodywork, tyres)", "Mobile mechanic",
  "Fleet maintenance", "Other",
];

const UK_NATIONS = ["England", "Scotland", "Wales", "Northern Ireland"];

const SERVICES_OFFERED = [
  "MOT testing", "Servicing", "Mechanical repairs", "Diagnostics",
  "Tyres", "Air conditioning", "Bodywork", "Fleet maintenance",
  "Recovery", "Other",
];

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function sanitizeString(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>/g, "").trim().slice(0, maxLen);
}

function generateReference(prefix: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  const buf = new Uint8Array(8);
  crypto.getRandomValues(buf);
  for (let i = 0; i < 8; i++) {
    result += chars[buf[i] % chars.length];
  }
  return `GF-${prefix}-${result}`;
}

const RATE_LIMIT_MAP = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT_MAP.get(key);
  if (!entry || now > entry.resetAt) {
    RATE_LIMIT_MAP.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count++;
  return true;
}

function validateFoundingApplication(body: Record<string, unknown>): { valid: boolean; errors: string[]; data: Record<string, unknown> | null } {
  const errors: string[] = [];
  const d: Record<string, unknown> = {};

  d.garage_trading_name = sanitizeString(body.garage_trading_name, 120);
  if (!d.garage_trading_name) errors.push("Garage trading name is required.");

  d.contact_first_name = sanitizeString(body.contact_first_name, 60);
  if (!d.contact_first_name) errors.push("Contact first name is required.");

  d.contact_last_name = sanitizeString(body.contact_last_name, 60);
  if (!d.contact_last_name) errors.push("Contact last name is required.");

  d.job_title = sanitizeString(body.job_title, 80);
  if (!d.job_title) errors.push("Job title is required.");

  const rawEmail = sanitizeString(body.business_email, 254).toLowerCase();
  if (!rawEmail) errors.push("Business email is required.");
  else if (!EMAIL_REGEX.test(rawEmail)) errors.push("Business email is not valid.");
  d.business_email = rawEmail;

  d.telephone_number = sanitizeString(body.telephone_number, 30);
  if (!d.telephone_number) errors.push("Telephone number is required.");

  d.garage_website = sanitizeString(body.garage_website, 200) || null;

  d.address_line_1 = sanitizeString(body.address_line_1, 120);
  if (!d.address_line_1) errors.push("Address line 1 is required.");

  d.address_line_2 = sanitizeString(body.address_line_2, 120) || null;
  d.town_city = sanitizeString(body.town_city, 80);
  if (!d.town_city) errors.push("Town/city is required.");

  d.county = sanitizeString(body.county, 60) || null;

  d.postcode = sanitizeString(body.postcode, 10).toUpperCase();
  if (!d.postcode) errors.push("Postcode is required.");

  const ukNation = sanitizeString(body.uk_nation, 30);
  if (!UK_NATIONS.includes(ukNation)) errors.push("UK nation is required.");
  d.uk_nation = ukNation;

  const bizType = sanitizeString(body.business_type, 50);
  if (!BUSINESS_TYPES.includes(bizType)) errors.push("Business type is required.");
  d.business_type = bizType;

  d.business_type_other = sanitizeString(body.business_type_other, 80) || null;

  d.num_locations = typeof body.num_locations === "number" ? Math.max(0, Math.floor(body.num_locations)) : 0;
  d.num_bays = typeof body.num_bays === "number" ? Math.max(0, Math.floor(body.num_bays)) : 0;
  d.num_mot_bays = typeof body.num_mot_bays === "number" ? Math.max(0, Math.floor(body.num_mot_bays)) : 0;
  d.num_owners_managers = typeof body.num_owners_managers === "number" ? Math.max(0, Math.floor(body.num_owners_managers)) : 0;
  d.num_technicians = typeof body.num_technicians === "number" ? Math.max(0, Math.floor(body.num_technicians)) : 0;
  d.num_service_advisors = typeof body.num_service_advisors === "number" ? Math.max(0, Math.floor(body.num_service_advisors)) : 0;

  d.jobs_per_week = sanitizeString(body.jobs_per_week, 50);
  if (!d.jobs_per_week) errors.push("Jobs per week is required.");

  d.calls_per_weekday = sanitizeString(body.calls_per_weekday, 50);
  if (!d.calls_per_weekday) errors.push("Calls per weekday is required.");

  const services = Array.isArray(body.services_offered) ? body.services_offered : [];
  d.services_offered = services.filter((s: unknown) => typeof s === "string" && SERVICES_OFFERED.includes(s as string));

  const tools = Array.isArray(body.current_tools) ? body.current_tools : [];
  d.current_tools = tools.filter((s: unknown) => typeof s === "string").map((s: string) => s.slice(0, 80));

  d.current_system_name = sanitizeString(body.current_system_name, 100) || null;
  d.current_system_duration = sanitizeString(body.current_system_duration, 50) || null;
  d.considering_replacing = sanitizeString(body.considering_replacing, 30) || null;

  d.workflow_problems = sanitizeString(body.workflow_problems, 2000);
  if (!d.workflow_problems) errors.push("Workflow problems description is required.");

  d.workflow_what_works = sanitizeString(body.workflow_what_works, 2000);
  if (!d.workflow_what_works) errors.push("What works description is required.");

  d.team_software_comfort = sanitizeString(body.team_software_comfort, 30);
  if (!d.team_software_comfort) errors.push("Team software comfort is required.");

  d.can_import_data = sanitizeString(body.can_import_data, 30);
  if (!d.can_import_data) errors.push("Data import capability is required.");

  const areas = Array.isArray(body.important_areas) ? body.important_areas : [];
  d.important_areas = areas.filter((s: unknown) => typeof s === "string").map((s: string) => s.slice(0, 80));

  if (areas.length < 3) errors.push("At least 3 important areas must be selected.");

  d.selected_plan = sanitizeString(body.selected_plan, 50);
  if (!d.selected_plan) errors.push("Plan selection is required.");

  d.ai_interest = sanitizeString(body.ai_interest, 50);
  if (!d.ai_interest) errors.push("AI interest is required.");

  d.ai_coverage = sanitizeString(body.ai_coverage, 50) || null;
  d.ai_call_minutes = sanitizeString(body.ai_call_minutes, 50) || null;
  d.ai_telephone_setup = sanitizeString(body.ai_telephone_setup, 50) || null;

  d.pilot_success_definition = sanitizeString(body.pilot_success_definition, 2000);
  if (!d.pilot_success_definition) errors.push("Pilot success definition is required.");

  d.readiness = sanitizeString(body.readiness, 50);
  if (!d.readiness) errors.push("Readiness is required.");

  d.willing_to_provide_feedback = sanitizeString(body.willing_to_provide_feedback, 30);
  if (!d.willing_to_provide_feedback) errors.push("Feedback willingness is required.");

  return { valid: errors.length === 0, errors, data: d };
}

function validateDemoRequest(body: Record<string, unknown>): { valid: boolean; errors: string[]; data: Record<string, unknown> | null } {
  const errors: string[] = [];
  const d: Record<string, unknown> = {};

  d.name = sanitizeString(body.name, 120);
  if (!d.name) errors.push("Full name is required.");

  const rawEmail = sanitizeString(body.email, 254).toLowerCase();
  if (!rawEmail) errors.push("Work email is required.");
  else if (!EMAIL_REGEX.test(rawEmail)) errors.push("Work email is not valid.");
  d.email = rawEmail;

  d.company_name = sanitizeString(body.company_name || body.garage_name, 120);
  if (!d.company_name) errors.push("Garage or business name is required.");

  d.phone = sanitizeString(body.phone, 30) || null;

  d.message = sanitizeString(body.message || body.notes, 2000) || null;

  const interestAreas = Array.isArray(body.interest_areas) ? body.interest_areas : [];
  if (interestAreas.length === 0) errors.push("At least one area of interest must be selected.");

  d.enquiry_data = {
    interest_areas: interestAreas.filter((s: unknown) => typeof s === "string").map((s: string) => s.slice(0, 80)),
  };

  return { valid: errors.length === 0, errors, data: d };
}

function validateSupportRequest(body: Record<string, unknown>): { valid: boolean; errors: string[]; data: Record<string, unknown> | null } {
  const errors: string[] = [];
  const d: Record<string, unknown> = {};

  d.name = sanitizeString(body.name, 120);
  if (!d.name) errors.push("Full name is required.");

  const rawEmail = sanitizeString(body.email, 254).toLowerCase();
  if (!rawEmail) errors.push("Work email is required.");
  else if (!EMAIL_REGEX.test(rawEmail)) errors.push("Work email is not valid.");
  d.email = rawEmail;

  d.company_name = sanitizeString(body.company_name || body.garage_name, 120) || null;

  d.phone = sanitizeString(body.phone, 30) || null;

  const category = sanitizeString(body.category, 50);
  if (!SUPPORT_CATEGORIES.includes(category)) errors.push("Valid enquiry type is required.");

  const subject = sanitizeString(body.subject, 200);
  if (!subject) errors.push("Subject is required.");

  d.message = sanitizeString(body.message, 5000);
  if (!d.message) errors.push("Message is required.");

  d.enquiry_type = category;
  d.enquiry_data = {
    subject,
    existing_customer: sanitizeString(body.existing_customer, 30) || null,
    account_email: sanitizeString(body.account_email, 254) || null,
  };

  return { valid: errors.length === 0, errors, data: d };
}

async function sendEmails(
  enquiryType: EnquiryType,
  reference: string,
  recipientEmail: string,
  recipientName: string,
  garageName: string | null,
): Promise<boolean> {
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const fromDomain = Deno.env.get("RESEND_FROM_DOMAIN");

  if (!resendKey || !fromDomain) {
    console.warn("Resend credentials not configured, skipping email");
    return false;
  }

  const from = `noreply@${fromDomain}`;
  const internalTo = `team@${fromDomain}`;

  const typeLabels: Record<EnquiryType, string> = {
    founding_application: "Founding Application",
    demo_request: "Demo Request",
    support_request: "Support Request",
  };

  const typeLabel = typeLabels[enquiryType];

  let subject = "";
  let html = "";

  if (enquiryType === "founding_application") {
    subject = `Your GarageFlow founding application \u2014 ${reference}`;
    html = `<p>Hi ${recipientName},</p>
<p>Thank you for applying to the GarageFlow founding programme. We have received your application and will review the information provided.</p>
<p>Your reference: <strong>${reference}</strong></p>
<p>Submitting this application does not guarantee acceptance. Each application is reviewed individually.</p>
<p>We will contact you at this email address with an update.</p>
<p>\u2014 The GarageFlow Team</p>`;
  } else if (enquiryType === "demo_request") {
    subject = `Your GarageFlow demo request \u2014 ${reference}`;
    html = `<p>Hi ${recipientName},</p>
<p>We have received your request for a GarageFlow demonstration. The team will contact you using the details provided to arrange the walkthrough.</p>
<p>Your reference: <strong>${reference}</strong></p>
<p>\u2014 The GarageFlow Team</p>`;
  } else {
    subject = `Your GarageFlow support request \u2014 ${reference}`;
    html = `<p>Hi ${recipientName},</p>
<p>Your support request has been received. Keep the reference number below if you need to contact us again.</p>
<p>Your reference: <strong>${reference}</strong></p>
<p>We aim to respond as promptly as possible during UK business hours.</p>
<p>\u2014 The GarageFlow Team</p>`;
  }

  const internalSubject = `New ${typeLabel}: ${reference} \u2014 ${garageName || recipientName}`;
  const internalHtml = `<p>A new ${typeLabel.toLowerCase()} has been submitted.</p>
<p><strong>Reference:</strong> ${reference}</p>
<p><strong>Name:</strong> ${recipientName}</p>
<p><strong>Email:</strong> ${recipientEmail}</p>
${garageName ? `<p><strong>Garage:</strong> ${garageName}</p>` : ""}
<p>Review this submission in the GarageFlow admin area.</p>`;

  let allOk = true;

  try {
    const confirmRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [recipientEmail],
        subject,
        html,
      }),
    });
    if (!confirmRes.ok) {
      console.error("Confirmation email failed:", await confirmRes.text());
      allOk = false;
    }
  } catch (err) {
    console.error("Confirmation email error:", err);
    allOk = false;
  }

  try {
    const internalRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [internalTo],
        subject: internalSubject,
        html: internalHtml,
      }),
    });
    if (!internalRes.ok) {
      console.error("Internal email failed:", await internalRes.text());
      allOk = false;
    }
  } catch (err) {
    console.error("Internal email error:", err);
    allOk = false;
  }

  return allOk;
}

serve(async (req: Request) => {
  const origin = req.headers.get("origin");

  if (!isAllowedOrigin(origin)) {
    return new Response(JSON.stringify({ success: false, error: "Origin not allowed" }), {
      status: 403,
      headers: { "Content-Type": "application/json", "Vary": "Origin" },
    });
  }

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin || "https://garageflow.uk",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, X-Idempotency-Key",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin",
      },
    });
  }

  const corsOrigin = origin || "https://garageflow.uk";

  const headers = {
    "Access-Control-Allow-Origin": corsOrigin,
    "Content-Type": "application/json",
    "Vary": "Origin",
  };

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed" }), { status: 405, headers });
  }

  const contentType = req.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return new Response(JSON.stringify({ success: false, error: "Unsupported content type" }), { status: 415, headers });
  }

  const bodyText = await req.text();
  if (bodyText.length > 131072) {
    return new Response(JSON.stringify({ success: false, error: "Request too large" }), { status: 413, headers });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return new Response(JSON.stringify({ success: false, error: "Invalid JSON" }), { status: 400, headers });
  }

  // Honeypot check
  const honeypot = typeof body.website_alt === "string" ? body.website_alt.trim() : "";
  if (honeypot !== "") {
    return new Response(JSON.stringify({ success: true, message: "Thank you. Your submission has been received.", reference: "GF-XXX-00000000" }), { status: 200, headers });
  }

  // Top-level enquiry type for routing
  const topLevelType = sanitizeString(body.enquiry_type, 30) as EnquiryType;
  if (!ALLOWED_TYPES.includes(topLevelType)) {
    return new Response(JSON.stringify({ success: false, error: "Invalid enquiry type" }), { status: 400, headers });
  }

  // Idempotency key
  const idempotencyKey = sanitizeString(body.idempotency_key || body.idempotencyKey, 128);
  if (!idempotencyKey) {
    return new Response(JSON.stringify({ success: false, error: "Idempotency key is required" }), { status: 400, headers });
  }

  // Rate limiting
  const clientIp = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "unknown";
  const rateLimitKey = `${clientIp}:${topLevelType}`;
  if (!checkRateLimit(rateLimitKey)) {
    return new Response(JSON.stringify({ success: false, error: "Too many requests. Please try again shortly." }), { status: 429, headers });
  }

  // Time-based abuse check
  const formLoadedAt = typeof body.form_loaded_at === "number" ? body.form_loaded_at : 0;
  if (Date.now() - formLoadedAt < 2500) {
    return new Response(JSON.stringify({ success: true, message: "Thank you. Your submission has been received.", reference: "GF-XXX-00000000" }), { status: 200, headers });
  }

  // Privacy consent
  const privacyConsent = body.consent_privacy === true || body.consent_privacy === "true";
  if (!privacyConsent) {
    return new Response(JSON.stringify({ success: false, error: "Privacy Notice consent is required." }), { status: 400, headers });
  }

  const marketingConsent = body.consent_marketing === true || body.consent_marketing === "true";
  const source = sanitizeString(body.source, 200) || "direct";
  const privacyVersion = sanitizeString(body.privacy_version, 20) || "1.0";

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } }
  );

  try {
    // Check idempotency
    if (topLevelType === "founding_application") {
      const { data: existingFGA } = await supabaseAdmin
        .from("founding_garage_applications")
        .select("id, reference_number, submitted_at")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();

      if (existingFGA) {
        return new Response(JSON.stringify({
          success: true,
          reference: existingFGA.reference_number,
          submittedAt: existingFGA.submitted_at,
          message: "Application already received.",
        }), { status: 200, headers });
      }
    } else {
      const { data: existingLead } = await supabaseAdmin
        .from("leads")
        .select("id, lead_reference, created_at")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();

      if (existingLead) {
        return new Response(JSON.stringify({
          success: true,
          reference: existingLead.lead_reference,
          submittedAt: existingLead.created_at,
          message: "Your submission has already been received.",
        }), { status: 200, headers });
      }
    }

    let reference = "";
    let submittedAt: string;
    let recipientEmail = "";
    let recipientName = "";
    let garageName: string | null = null;

    if (topLevelType === "founding_application") {
      const { valid, errors, data } = validateFoundingApplication(body);
      if (!valid) {
        return new Response(JSON.stringify({ success: false, error: errors.join(" ") }), { status: 400, headers });
      }

      reference = generateReference("FND");
      recipientEmail = data!.business_email as string;
      recipientName = `${data!.contact_first_name} ${data!.contact_last_name}`;
      garageName = data!.garage_trading_name as string;

      const { error: insertErr } = await supabaseAdmin
        .from("founding_garage_applications")
        .insert({
          ...data!,
          reference_number: reference,
          idempotency_key: idempotencyKey,
          status: "submitted",
          source,
          marketing_consent: marketingConsent,
          terms_version: "1.0",
          privacy_version: privacyVersion,
          notification_status: "pending",
          submitted_at: new Date().toISOString(),
        });

      if (insertErr) {
        console.error("Founding application insert error:", insertErr);
        return new Response(JSON.stringify({ success: false, error: "We could not submit your application just now. Please try again." }), { status: 500, headers });
      }

      const { data: created } = await supabaseAdmin
        .from("founding_garage_applications")
        .select("submitted_at")
        .eq("idempotency_key", idempotencyKey)
        .single();
      submittedAt = created?.submitted_at || new Date().toISOString();
    } else {
      let valid: boolean;
      let errors: string[];
      let data: Record<string, unknown> | null;

      if (topLevelType === "demo_request") {
        const result = validateDemoRequest(body);
        valid = result.valid;
        errors = result.errors;
        data = result.data;
        reference = generateReference("DMO");
      } else {
        const result = validateSupportRequest(body);
        valid = result.valid;
        errors = result.errors;
        data = result.data;
        reference = generateReference("SUP");
      }

      if (!valid) {
        return new Response(JSON.stringify({ success: false, error: errors.join(" ") }), { status: 400, headers });
      }

      recipientEmail = data!.email as string;
      recipientName = data!.name as string;
      garageName = (data!.company_name as string) || null;

      const leadPayload: Record<string, unknown> = {
        ...data!,
        lead_reference: reference,
        idempotency_key: idempotencyKey,
        project_type: topLevelType,
        source,
        status: "new",
        stage: "new",
        priority: "medium",
        consent_marketing: marketingConsent,
        consent_contact: true,
        notification_status: "pending",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { error: insertErr } = await supabaseAdmin
        .from("leads")
        .insert(leadPayload);

      if (insertErr) {
        console.error("Lead insert error:", insertErr);
        return new Response(JSON.stringify({ success: false, error: "We could not submit your request just now. Please try again." }), { status: 500, headers });
      }

      submittedAt = new Date().toISOString();
    }

    // Send emails (non-blocking)
    const resendKey = Deno.env.get("RESEND_API_KEY") || "";
    const fromDomain = Deno.env.get("RESEND_FROM_DOMAIN") || "";
    let emailOk = false;
    if (resendKey && fromDomain) {
      emailOk = await sendEmails(topLevelType, reference, recipientEmail, recipientName, garageName);
    }

    const notifStatus = emailOk ? "sent" : "failed";
    if (topLevelType === "founding_application") {
      await supabaseAdmin
        .from("founding_garage_applications")
        .update({ notification_status: notifStatus })
        .eq("idempotency_key", idempotencyKey);
    } else {
      await supabaseAdmin
        .from("leads")
        .update({ notification_status: notifStatus })
        .eq("idempotency_key", idempotencyKey);
    }

    return new Response(JSON.stringify({
      success: true,
      reference,
      submittedAt,
      message: "Your submission has been received.",
    }), { status: 200, headers });
  } catch (err) {
    console.error("Unexpected error:", err);
    return new Response(JSON.stringify({ success: false, error: "An unexpected error occurred. Please try again." }), { status: 500, headers });
  }
});