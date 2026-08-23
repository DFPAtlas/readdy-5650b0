import { createClient } from "jsr:@supabase/supabase-js@2";

const VALID_STATUSES = ["open", "in_progress", "waiting_on_customer", "resolved", "closed"];
const VALID_CATEGORIES = ["general", "billing", "technical", "feature_request", "account_access", "data_import", "integrations", "other"];
const VALID_PRIORITIES = ["low", "normal", "high", "urgent"];

const corsHeaders = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin || "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
});

const ok = (data: unknown) => JSON.stringify({ code: "OK", data });

function sanitizeString(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>/g, "").trim().slice(0, maxLen);
}

function generateReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const buf = new Uint8Array(8);
  crypto.getRandomValues(buf);
  for (let i = 0; i < 8; i++) out += chars[buf[i] % chars.length];
  return `GF-TKT-${out}`;
}

async function attachThreadMeta(supabase: any, tickets: any[]) {
  if (!tickets || tickets.length === 0) return [];
  const ids = tickets.map((t) => t.id);
  const { data: msgs } = await supabase
    .from("gf_support_ticket_messages")
    .select("ticket_id, body, author_type, created_at")
    .in("ticket_id", ids)
    .order("created_at", { ascending: false });
  const byTicket: Record<string, any[]> = {};
  for (const m of msgs ?? []) {
    (byTicket[m.ticket_id] ||= []).push(m);
  }
  return tickets.map((t) => {
    const thread = byTicket[t.id] || [];
    const last = thread[0] || null;
    return {
      ...t,
      message_count: thread.length,
      last_message: last ? last.body : null,
      last_message_author_type: last ? last.author_type : null,
      last_message_at: last ? last.created_at : t.created_at,
    };
  });
}

async function enrichForStaff(supabase: any, tickets: any[]) {
  const withMeta = await attachThreadMeta(supabase, tickets);
  const garageIds = [...new Set(tickets.map((t) => t.garage_id))];
  const userIds = [...new Set(tickets.map((t) => t.created_by))];
  const garageNames: Record<string, string> = {};
  const memberNames: Record<string, string> = {};
  if (garageIds.length) {
    const { data: gs } = await supabase.from("garages").select("id, name").in("id", garageIds);
    for (const g of gs ?? []) garageNames[g.id] = g.name;
  }
  if (userIds.length) {
    const { data: ms } = await supabase.from("garage_members").select("user_id, display_name").in("user_id", userIds);
    for (const m of ms ?? []) if (!memberNames[m.user_id]) memberNames[m.user_id] = m.display_name;
  }
  return withMeta.map((t) => ({
    ...t,
    garage_name: garageNames[t.garage_id] || "Unknown garage",
    member_name: memberNames[t.created_by] || "Customer",
  }));
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const h = corsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin || "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ code: "ERROR", message: "Method not allowed" }), { status: 405, headers: h });
  }

  const ah = req.headers.get("Authorization") || "";
  if (!ah.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ code: "ERROR", message: "Unauthorized" }), { status: 401, headers: h });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
  const { data: { user: actor }, error: aErr } = await supabase.auth.getUser(ah.slice(7));
  if (aErr || !actor) {
    return new Response(JSON.stringify({ code: "ERROR", message: "Invalid auth" }), { status: 401, headers: h });
  }

  let body: any;
  try { body = await req.json(); } catch {
    return new Response(JSON.stringify({ code: "ERROR", message: "Invalid JSON" }), { status: 400, headers: h });
  }

  const action = body.action;

  const { data: iur } = await supabase.from("internal_user_roles").select("role").eq("user_id", actor.id).maybeSingle();
  const isStaff = iur?.role === "platform_admin" || iur?.role === "platform_owner";

  const { data: member } = await supabase.from("garage_members").select("garage_id, role, display_name").eq("user_id", actor.id).eq("status", "active").maybeSingle();
  const garageId = member?.garage_id ?? null;

  try {
    if (action === "list_mine") {
      if (!garageId) return new Response(JSON.stringify({ code: "ERROR", message: "No active garage membership" }), { status: 403, headers: h });
      const { data: tickets } = await supabase.from("gf_support_tickets").select("*").eq("created_by", actor.id).order("updated_at", { ascending: false });
      const enriched = await attachThreadMeta(supabase, tickets ?? []);
      return new Response(ok(enriched), { status: 200, headers: h });
    }

    if (action === "create") {
      if (!garageId) return new Response(JSON.stringify({ code: "ERROR", message: "No active garage membership" }), { status: 403, headers: h });
      const subject = sanitizeString(body.subject, 200);
      const message = sanitizeString(body.message, 10000);
      if (!subject) return new Response(JSON.stringify({ code: "ERROR", message: "Subject is required" }), { status: 400, headers: h });
      if (!message) return new Response(JSON.stringify({ code: "ERROR", message: "Message is required" }), { status: 400, headers: h });
      const category = VALID_CATEGORIES.includes(body.category) ? body.category : "general";
      const priority = VALID_PRIORITIES.includes(body.priority) ? body.priority : "normal";
      const reference = generateReference();
      const now = new Date().toISOString();

      const { data: ticket, error: tErr } = await supabase.from("gf_support_tickets").insert({
        ticket_reference: reference,
        garage_id: garageId,
        created_by: actor.id,
        subject,
        category,
        priority,
        status: "open",
        last_activity_at: now,
        created_at: now,
        updated_at: now,
      }).select().single();
      if (tErr) return new Response(JSON.stringify({ code: "ERROR", message: "Could not create ticket" }), { status: 500, headers: h });

      const { error: mErr } = await supabase.from("gf_support_ticket_messages").insert({
        ticket_id: ticket.id,
        author_type: "member",
        author_id: actor.id,
        body: message,
        created_at: now,
      });
      if (mErr) return new Response(JSON.stringify({ code: "ERROR", message: "Could not create ticket" }), { status: 500, headers: h });

      return new Response(ok({ ...ticket, message_count: 1, last_message: message }), { status: 200, headers: h });
    }

    if (action === "get") {
      const ticketId = body.ticketId || body.ticket_id;
      if (!ticketId) return new Response(JSON.stringify({ code: "ERROR", message: "ticketId required" }), { status: 400, headers: h });
      const { data: ticket } = await supabase.from("gf_support_tickets").select("*").eq("id", ticketId).maybeSingle();
      if (!ticket) return new Response(JSON.stringify({ code: "ERROR", message: "Ticket not found" }), { status: 404, headers: h });
      const allowed = isStaff || ticket.created_by === actor.id;
      if (!allowed) return new Response(JSON.stringify({ code: "ERROR", message: "Access denied" }), { status: 403, headers: h });

      const { data: messages } = await supabase.from("gf_support_ticket_messages").select("*").eq("ticket_id", ticketId).order("created_at", { ascending: true });
      let msgs = messages ?? [];
      if (!isStaff) msgs = msgs.filter((m: any) => !m.is_internal_note);

      let garage_name: string | null = null;
      let member_name: string | null = null;
      if (isStaff) {
        const { data: g } = await supabase.from("garages").select("name").eq("id", ticket.garage_id).maybeSingle();
        garage_name = g?.name ?? null;
        const { data: m } = await supabase.from("garage_members").select("display_name").eq("user_id", ticket.created_by).maybeSingle();
        member_name = m?.display_name ?? null;
      }

      return new Response(ok({ ticket: { ...ticket, garage_name, member_name }, messages: msgs }), { status: 200, headers: h });
    }

    if (action === "reply") {
      const ticketId = body.ticketId || body.ticket_id;
      const text = sanitizeString(body.message || body.body, 10000);
      if (!ticketId) return new Response(JSON.stringify({ code: "ERROR", message: "ticketId required" }), { status: 400, headers: h });
      if (!text) return new Response(JSON.stringify({ code: "ERROR", message: "Message is required" }), { status: 400, headers: h });
      const { data: ticket } = await supabase.from("gf_support_tickets").select("*").eq("id", ticketId).maybeSingle();
      if (!ticket) return new Response(JSON.stringify({ code: "ERROR", message: "Ticket not found" }), { status: 404, headers: h });
      const allowed = isStaff || ticket.created_by === actor.id;
      if (!allowed) return new Response(JSON.stringify({ code: "ERROR", message: "Access denied" }), { status: 403, headers: h });

      const authorType = isStaff ? "staff" : "member";
      const isInternalNote = isStaff && body.is_internal_note === true;
      const now = new Date().toISOString();
      const { data: msg, error: mErr } = await supabase.from("gf_support_ticket_messages").insert({
        ticket_id: ticketId,
        author_type: authorType,
        author_id: actor.id,
        body: text,
        is_internal_note: isInternalNote,
        created_at: now,
      }).select().single();
      if (mErr) return new Response(JSON.stringify({ code: "ERROR", message: "Could not send message" }), { status: 500, headers: h });

      const updates: any = { updated_at: now, last_activity_at: now };
      if (authorType === "member" && (ticket.status === "resolved" || ticket.status === "closed")) {
        updates.status = "open";
        updates.resolved_at = null;
        updates.closed_at = null;
      }
      if (authorType === "staff" && !ticket.first_response_at) {
        updates.first_response_at = now;
      }
      await supabase.from("gf_support_tickets").update(updates).eq("id", ticketId);

      return new Response(ok(msg), { status: 200, headers: h });
    }

    if (action === "list_all") {
      if (!isStaff) return new Response(JSON.stringify({ code: "ERROR", message: "Admin access required" }), { status: 403, headers: h });
      let q = supabase.from("gf_support_tickets").select("*");
      if (body.status && VALID_STATUSES.includes(body.status)) q = q.eq("status", body.status);
      if (body.search) q = q.or(`subject.ilike.%${body.search}%,ticket_reference.ilike.%${body.search}%`);
      q = q.order("updated_at", { ascending: false });
      const { data: tickets } = await q;
      const enriched = await enrichForStaff(supabase, tickets ?? []);
      return new Response(ok(enriched), { status: 200, headers: h });
    }

    if (action === "update_status") {
      if (!isStaff) return new Response(JSON.stringify({ code: "ERROR", message: "Admin access required" }), { status: 403, headers: h });
      const ticketId = body.ticketId || body.ticket_id;
      const status = body.status;
      if (!ticketId || !VALID_STATUSES.includes(status)) return new Response(JSON.stringify({ code: "ERROR", message: "Invalid request" }), { status: 400, headers: h });
      const now = new Date().toISOString();
      const updates: any = { status, updated_at: now, last_activity_at: now };
      if (status === "resolved") updates.resolved_at = now;
      if (status === "closed") updates.closed_at = now;
      const { error } = await supabase.from("gf_support_tickets").update(updates).eq("id", ticketId);
      if (error) return new Response(JSON.stringify({ code: "ERROR", message: "Could not update status" }), { status: 500, headers: h });
      return new Response(ok({ updated: true, status }), { status: 200, headers: h });
    }

    if (action === "assign") {
      if (!isStaff) return new Response(JSON.stringify({ code: "ERROR", message: "Admin access required" }), { status: 403, headers: h });
      const ticketId = body.ticketId || body.ticket_id;
      if (!ticketId) return new Response(JSON.stringify({ code: "ERROR", message: "ticketId required" }), { status: 400, headers: h });
      const assignedTo = body.assigned_to === "me" ? actor.id : (typeof body.assigned_to === "string" ? body.assigned_to : null);
      const { error } = await supabase.from("gf_support_tickets").update({ assigned_to: assignedTo, updated_at: new Date().toISOString() }).eq("id", ticketId);
      if (error) return new Response(JSON.stringify({ code: "ERROR", message: "Could not assign" }), { status: 500, headers: h });
      return new Response(ok({ updated: true, assigned_to: assignedTo }), { status: 200, headers: h });
    }

    return new Response(JSON.stringify({ code: "ERROR", message: "Unknown action" }), { status: 400, headers: h });
  } catch (e) {
    console.error("manage-support-tickets error:", e);
    return new Response(JSON.stringify({ code: "ERROR", message: "An unexpected error occurred" }), { status: 500, headers: h });
  }
});