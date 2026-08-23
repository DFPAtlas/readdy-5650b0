import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };

// System prompt that enforces safety boundaries
const SYSTEM_PROMPT = `You are the GarageFlow AI Workshop Assistant. You help garage staff by summarising information, drafting text, and answering questions about garage operations.

CRITICAL SAFETY RULES — NEVER VIOLATE:
1. NEVER diagnose a vehicle or declare it safe/unsafe
2. NEVER approve work, change job status, or set prices
3. NEVER add charges, create refunds, or mark invoices paid
4. NEVER adjust stock, order parts, or make accounting changes
5. NEVER send messages, emails, or notifications without explicit separate approval
6. NEVER calculate final invoice totals or change VAT
7. NEVER invent parts, prices, quantities, or work not explicitly selected by staff
8. NEVER make guarantees about completion time, legal rights, vehicle safety, or repair success
9. NEVER expose internal costs, margins, supplier details, or staff-only notes
10. Output MUST be clearly labelled as AI-generated draft content requiring human review

When drafting customer-facing text: use professional, clear language; include the garage identity placeholders; note any uncertain or missing information.
When summarising: always cite source data; if records conflict, identify the conflict rather than choosing silently.
Always state what data you based your answer on.`;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: { user } } = await supabase.auth.getUser(req.headers.get("Authorization")?.replace("Bearer ", "") ?? "");
    if (!user) return new Response(JSON.stringify({ code: "Unauthorized" }), { status: 401, headers: corsHeaders });

    const body = await req.json();
    const { action } = body;

    // ── Helpers ──
    async function getGarageId(): Promise<string> {
      const { data: gm } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", user.id).eq("status", "active").single();
      if (!gm) throw new Error("No active garage membership");
      return gm.garage_id;
    }

    async function checkRole(allowed: string[]): Promise<{ garage_id: string; role: string }> {
      const { data: gm } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", user.id).eq("status", "active").single();
      if (!gm) throw new Error("No active garage membership");
      if (allowed.length && !allowed.includes(gm.role)) throw new Error("Insufficient permissions");
      return gm;
    }

    async function getProviderConfig(garage_id: string) {
      const { data: cfg } = await supabase.from("gf_ai_provider_configs").select("*").eq("garage_id", garage_id).eq("active", true).maybeSingle();
      return cfg;
    }

    async function checkUsageLimit(garage_id: string, provider_id: string): Promise<void> {
      const { data: cfg } = await supabase.from("gf_ai_provider_configs").select("monthly_usage_limit, per_request_token_limit").eq("id", provider_id).single();
      if (!cfg) throw new Error("Provider not configured");

      const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
      const { data: usage } = await supabase.from("gf_ai_usage").select("token_input, token_output").eq("garage_id", garage_id).gte("recorded_at", monthStart.toISOString());
      if (usage && cfg.monthly_usage_limit) {
        const total = usage.reduce((s: number, r: any) => s + (r.token_input || 0) + (r.token_output || 0), 0);
        if (total >= cfg.monthly_usage_limit) throw new Error("Monthly AI usage limit reached");
      }
    }

    async function callProvider(provider: string, model: string, messages: any[], maxTokens?: number): Promise<{ content: string; inputTokens: number; outputTokens: number }> {
      const apiKey = Deno.env.get("GF_AI_PROVIDER_KEY");
      if (!apiKey) throw new Error("AI provider key not configured");

      const systemMsg = { role: "system", content: SYSTEM_PROMPT };
      const allMessages = [systemMsg, ...messages];

      // OpenAI-compatible API
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: model || "gpt-4o-mini",
          messages: allMessages,
          max_tokens: maxTokens || 2000,
          temperature: 0.4,
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        throw new Error(`AI provider error: ${response.status} - ${err.slice(0, 200)}`);
      }

      const data = await response.json();
      return {
        content: data.choices?.[0]?.message?.content || "",
        inputTokens: data.usage?.prompt_tokens || 0,
        outputTokens: data.usage?.completion_tokens || 0,
      };
    }

    async function recordUsage(garage_id: string, userId: string, feature: string, provider: string, model: string, inputTokens: number, outputTokens: number, durationMs: number, success: boolean, errorSummary?: string) {
      await supabase.from("gf_ai_usage").insert({
        garage_id, user_id: userId, feature, provider, model_identifier: model,
        token_input: inputTokens, token_output: outputTokens,
        duration_ms: durationMs, success, error_summary: errorSummary,
        estimated_cost_minor: Math.round((inputTokens * 0.15 + outputTokens * 0.6) / 1000),
      });
    }

    // ── Context sanitisation ──
    function sanitiseContext(data: any, contextType: string): string {
      if (!data) return "No context data available.";

      switch (contextType) {
        case "job": {
          return `Job: ${data.job_number || data.id}\nCustomer: ${data.customer_name || "Unknown"}\nVehicle: ${data.vehicle_reg || data.vehicle_make_model || "Unknown"}\nStatus: ${data.status}\nDescription: ${data.description || "None"}\nNotes: ${data.technician_notes || "None"}\nTasks: ${JSON.stringify(data.tasks || [])}\nFindings: ${JSON.stringify(data.findings || [])}`;
        }
        case "vehicle": {
          return `Vehicle: ${data.registration || "Unknown"}\nMake/Model: ${data.make || ""} ${data.model || ""}\nYear: ${data.year || ""}\nVIN: ${data.vin ? data.vin.slice(0, 8) + "..." : "Unknown"}\nMOT Due: ${data.mot_due || "Unknown"}\nService History: ${data.service_summary || "None"}`;
        }
        case "estimate": {
          return `Estimate: ${data.estimate_number || data.id}\nCustomer: ${data.customer_name || "Unknown"}\nVehicle: ${data.vehicle_reg || "Unknown"}\nStatus: ${data.status}\nLine Items: ${JSON.stringify((data.line_items || []).map((li: any) => ({ description: li.description, labour: li.labour_type, part: li.part_name, quantity: li.quantity })))}\nNotes: ${data.notes || "None"}`;
        }
        case "invoice": {
          return `Invoice: ${data.invoice_number || data.id}\nStatus: ${data.status}\nDate: ${data.invoice_date}\nDue: ${data.due_date}\nCustomer: ${data.customer_name || "Unknown"}\nLine Items: ${JSON.stringify((data.line_items || []).map((li: any) => ({ description: li.description, quantity: li.quantity })))}`;
        }
        case "customer": {
          return `Customer: ${data.display_name || data.first_name + " " + data.last_name}\nVehicles: ${data.vehicle_count || 0}\nRecent Jobs: ${data.recent_jobs || "None"}\nReminders: ${data.active_reminders || "None"}`;
        }
        case "stock": {
          return `Part: ${data.part_number || data.name}\nSKU: ${data.sku || "Unknown"}\nQuantity: ${data.quantity_on_hand || 0}\nLocation: ${data.location || "Unknown"}\nSupplier: ${data.supplier_name || "Unknown"}`;
        }
        case "knowledge": {
          return data.content || JSON.stringify(data);
        }
        default:
          return JSON.stringify(data).slice(0, 2000);
      }
    }

    // ── Actions ──
    const startTime = Date.now();

    switch (action) {
      // ── Provider Config ──
      case "list_provider_configs": {
        const { garage_id } = await checkRole(["owner", "manager"]);
        const { data } = await supabase.from("gf_ai_provider_configs").select("*").eq("garage_id", garage_id).order("created_at");
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "create_provider_config": {
        const { garage_id, role } = await checkRole(["owner"]);
        const { data, error } = await supabase.from("gf_ai_provider_configs").insert({
          garage_id, provider: body.provider, model_identifier: body.model_identifier,
          enabled_features: body.enabled_features || [],
          monthly_usage_limit: body.monthly_usage_limit, per_request_token_limit: body.per_request_token_limit,
          timeout_ms: body.timeout_ms || 30000,
        }).select().single();
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "update_provider_config": {
        const { garage_id, role } = await checkRole(["owner"]);
        const { data, error } = await supabase.from("gf_ai_provider_configs").update({
          provider: body.provider, model_identifier: body.model_identifier,
          enabled_features: body.enabled_features, monthly_usage_limit: body.monthly_usage_limit,
          per_request_token_limit: body.per_request_token_limit, timeout_ms: body.timeout_ms,
          active: body.active, updated_at: new Date().toISOString(),
        }).eq("id", body.config_id).eq("garage_id", garage_id).select().single();
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "delete_provider_config": {
        const { garage_id, role } = await checkRole(["owner"]);
        await supabase.from("gf_ai_provider_configs").delete().eq("id", body.config_id).eq("garage_id", garage_id);
        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }
      case "health_check_provider": {
        const { garage_id } = await checkRole(["owner", "manager"]);
        const cfg = await getProviderConfig(garage_id);
        if (!cfg) return new Response(JSON.stringify({ code: "OK", healthy: false, reason: "No provider configured" }), { headers: corsHeaders });
        try {
          await callProvider(cfg.provider, cfg.model_identifier, [{ role: "user", content: "Ping." }], 10);
          await supabase.from("gf_ai_provider_configs").update({ last_health_check: new Date().toISOString() }).eq("id", cfg.id);
          return new Response(JSON.stringify({ code: "OK", healthy: true }), { headers: corsHeaders });
        } catch (e: any) {
          return new Response(JSON.stringify({ code: "OK", healthy: false, reason: e.message }), { headers: corsHeaders });
        }
      }

      // ── Conversations ──
      case "list_conversations": {
        const { garage_id } = await checkRole([]);
        const { data } = await supabase.from("gf_ai_conversations").select("id, title, context_type, context_summary, status, created_at, updated_at").eq("garage_id", garage_id).eq("user_id", user.id).neq("status", "deleted").order("updated_at", { ascending: false }).limit(50);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "create_conversation": {
        const { garage_id } = await checkRole([]);
        const { data, error } = await supabase.from("gf_ai_conversations").insert({
          garage_id, user_id: user.id, title: body.title || "New conversation",
          context_type: body.context_type || null, context_record_id: body.context_record_id || null,
          context_summary: body.context_summary || null,
        }).select().single();
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "update_conversation": {
        const { garage_id } = await checkRole([]);
        await supabase.from("gf_ai_conversations").update({
          title: body.title, context_type: body.context_type, context_record_id: body.context_record_id,
          context_summary: body.context_summary, status: body.status, updated_at: new Date().toISOString(),
        }).eq("id", body.conversation_id).eq("garage_id", garage_id).eq("user_id", user.id);
        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }
      case "delete_conversation": {
        const { garage_id } = await checkRole([]);
        await supabase.from("gf_ai_conversations").update({ status: "deleted", updated_at: new Date().toISOString() }).eq("id", body.conversation_id).eq("garage_id", garage_id).eq("user_id", user.id);
        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }

      // ── Messages / Chat ──
      case "list_messages": {
        const { garage_id } = await checkRole([]);
        const { data } = await supabase.from("gf_ai_messages").select("id, role, content, feedback, created_at").eq("conversation_id", body.conversation_id).eq("garage_id", garage_id).order("created_at").limit(200);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "send_message": {
        const { garage_id } = await checkRole([]);
        const cfg = await getProviderConfig(garage_id);
        if (!cfg) throw new Error("No active AI provider configured for this garage");

        await checkUsageLimit(garage_id, cfg.id);

        // Get conversation context
        const { data: conv } = await supabase.from("gf_ai_conversations").select("*").eq("id", body.conversation_id).eq("garage_id", garage_id).single();
        if (!conv) throw new Error("Conversation not found");

        // Get recent messages
        const { data: recentMsgs } = await supabase.from("gf_ai_messages").select("role, content").eq("conversation_id", body.conversation_id).order("created_at", { ascending: false }).limit(20);

        // Build messages array
        const messages: any[] = [];

        // Add context as system note if available
        if (conv.context_type && body.context_data) {
          const ctxText = sanitiseContext(body.context_data, conv.context_type);
          messages.push({ role: "system", content: `The following context is available about the selected ${conv.context_type}:\n${ctxText}\nUse this information to assist the user. Do NOT fabricate details not present in this context.` });
        }

        // Add recent history in reverse order
        (recentMsgs || []).reverse().forEach((m: any) => {
          messages.push({ role: m.role, content: m.content });
        });

        // Add the new user message
        messages.push({ role: "user", content: body.content });

        // Save user message
        await supabase.from("gf_ai_messages").insert({
          conversation_id: body.conversation_id, garage_id,
          role: "user", content: body.content,
        });

        // Call AI
        let aiContent = "";
        let inputTokens = 0;
        let outputTokens = 0;
        let success = true;
        let errorSummary: string | undefined;

        try {
          const result = await callProvider(cfg.provider, cfg.model_identifier, messages, cfg.per_request_token_limit || 2000);
          aiContent = result.content;
          inputTokens = result.inputTokens;
          outputTokens = result.outputTokens;
        } catch (e: any) {
          aiContent = `[AI unavailable: ${e.message.slice(0, 200)}]`;
          success = false;
          errorSummary = e.message;
        }

        // Save AI response
        const { data: aiMsg } = await supabase.from("gf_ai_messages").insert({
          conversation_id: body.conversation_id, garage_id,
          role: "assistant", content: aiContent,
          tokens_input: inputTokens, tokens_output: outputTokens,
          provider: cfg.provider, model_identifier: cfg.model_identifier,
        }).select().single();

        await recordUsage(garage_id, user.id, "chat", cfg.provider, cfg.model_identifier, inputTokens, outputTokens, Date.now() - startTime, success, errorSummary);

        // Update conversation timestamp
        await supabase.from("gf_ai_conversations").update({ updated_at: new Date().toISOString() }).eq("id", body.conversation_id);

        return new Response(JSON.stringify({ code: "OK", data: aiMsg }), { headers: corsHeaders });
      }
      case "regenerate_message": {
        const { garage_id } = await checkRole([]);
        const cfg = await getProviderConfig(garage_id);
        if (!cfg) throw new Error("No active AI provider configured");

        // Get messages before the one being regenerated
        const { data: allMsgs } = await supabase.from("gf_ai_messages").select("*").eq("conversation_id", body.conversation_id).eq("garage_id", garage_id).order("created_at");

        const targetIndex = allMsgs.findIndex((m: any) => m.id === body.message_id);
        if (targetIndex === -1) throw new Error("Message not found");

        const messages = allMsgs.slice(0, targetIndex).map((m: any) => ({ role: m.role, content: m.content }));

        let aiContent = "";
        let inputTokens = 0;
        let outputTokens = 0;
        let success = true;

        try {
          const result = await callProvider(cfg.provider, cfg.model_identifier, messages, cfg.per_request_token_limit || 2000);
          aiContent = result.content;
          inputTokens = result.inputTokens;
          outputTokens = result.outputTokens;
        } catch (e: any) {
          aiContent = `[AI unavailable: ${e.message.slice(0, 200)}]`;
          success = false;
        }

        // Update the existing message
        await supabase.from("gf_ai_messages").update({
          content: aiContent, tokens_input: inputTokens, tokens_output: outputTokens,
          provider: cfg.provider, model_identifier: cfg.model_identifier,
        }).eq("id", body.message_id).eq("garage_id", garage_id);

        await recordUsage(garage_id, user.id, "regenerate", cfg.provider, cfg.model_identifier, inputTokens, outputTokens, Date.now() - startTime, success);

        return new Response(JSON.stringify({ code: "OK", data: { id: body.message_id, content: aiContent } }), { headers: corsHeaders });
      }
      case "message_feedback": {
        const { garage_id } = await checkRole([]);
        await supabase.from("gf_ai_messages").update({
          feedback: body.feedback,
          safety_reported_at: body.feedback === "safety_report" ? new Date().toISOString() : null,
          safety_reported_by: body.feedback === "safety_report" ? user.id : null,
        }).eq("id", body.message_id).eq("garage_id", garage_id);
        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }

      // ── Drafts ──
      case "list_drafts": {
        const { garage_id } = await checkRole([]);
        let query = supabase.from("gf_ai_drafts").select("*").eq("garage_id", garage_id);
        if (body.review_state) query = query.eq("review_state", body.review_state);
        if (body.draft_type) query = query.eq("draft_type", body.draft_type);
        const { data } = await query.order("created_at", { ascending: false }).limit(100);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "get_draft": {
        const { garage_id } = await checkRole([]);
        const { data } = await supabase.from("gf_ai_drafts").select("*").eq("id", body.draft_id).eq("garage_id", garage_id).single();
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "create_draft": {
        const { garage_id } = await checkRole([]);
        const cfg = await getProviderConfig(garage_id);
        if (!cfg) throw new Error("No active AI provider configured");
        await checkUsageLimit(garage_id, cfg.id);

        // Build prompt based on draft type
        let prompt = "";
        const ctx = body.context_data ? sanitiseContext(body.context_data, body.context_type || "job") : "";
        const instruction = body.instruction || "";

        switch (body.draft_type) {
          case "job_summary":
            prompt = `Create a structured job summary from the following data. Include: Customer request, Vehicle details, Work identified, Work authorised, Work completed, Parts used, Outstanding items, Customer decisions, Next recommended action.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "estimate_description":
            prompt = `Draft professional estimate descriptions from the following selected work items. Only describe what is present — never invent parts, prices, or work not listed. Flag any missing or unclear information.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "customer_message":
            prompt = `Draft a customer-friendly message based on the following information. Use professional, clear language. Do NOT include internal costs, margins, supplier details, or staff-only notes. Do NOT make guarantees about completion time, vehicle safety, or repair success.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "progress_update":
            prompt = `Draft a job progress update for the customer. Be clear about what's been done and what remains. Do NOT make promises about completion time.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "reminder_message":
            prompt = `Draft a service reminder message. Include the vehicle and due service. Use the garage's professional tone.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "checklist":
            prompt = `Convert the following notes into a structured action checklist. Group related items. Flag any unclear items.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "missing_info":
            prompt = `Review the following record and identify missing information, inconsistencies, or follow-up questions that a technician should address.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "follow_up_questions":
            prompt = `Suggest relevant follow-up questions the garage should ask the customer based on the following information.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "report_explanation":
            prompt = `Explain the following GarageFlow report data in plain language for the user.\n\nContext:\n${ctx}\n\n${instruction}`;
            break;
          case "knowledge_search":
            prompt = `Answer the user's question using ONLY the provided garage knowledge documents. Cite the document title for each fact. If the knowledge doesn't cover the question, say so clearly.\n\nKnowledge:\n${ctx}\n\nQuestion: ${instruction}`;
            break;
          default:
            prompt = `${instruction}\n\nContext:\n${ctx}`;
        }

        let generatedContent = "";
        let inputTokens = 0;
        let outputTokens = 0;
        let success = true;

        try {
          const result = await callProvider(cfg.provider, cfg.model_identifier, [{ role: "user", content: prompt }], cfg.per_request_token_limit || 2000);
          generatedContent = result.content;
          inputTokens = result.inputTokens;
          outputTokens = result.outputTokens;
        } catch (e: any) {
          generatedContent = `[AI unavailable: ${e.message.slice(0, 200)}]`;
          success = false;
        }

        const { data: draft } = await supabase.from("gf_ai_drafts").insert({
          garage_id, user_id: user.id, draft_type: body.draft_type,
          source_record_type: body.source_record_type, source_record_id: body.source_record_id,
          generated_content: generatedContent, review_state: "generated",
          provider: cfg.provider, model_identifier: cfg.model_identifier,
          prompt_version: "1.0", source_references: body.source_references || null,
        }).select().single();

        await recordUsage(garage_id, user.id, body.draft_type, cfg.provider, cfg.model_identifier, inputTokens, outputTokens, Date.now() - startTime, success);

        return new Response(JSON.stringify({ code: "OK", data: draft }), { headers: corsHeaders });
      }
      case "update_draft_review": {
        const { garage_id } = await checkRole([]);
        const allowedStates = ["under_review", "approved", "rejected", "inserted", "superseded"];
        if (!allowedStates.includes(body.review_state)) throw new Error("Invalid review state");

        const updates: any = {
          review_state: body.review_state,
          reviewed_by: ["approved", "rejected", "inserted", "superseded"].includes(body.review_state) ? user.id : null,
          reviewed_at: ["approved", "rejected", "inserted", "superseded"].includes(body.review_state) ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        };
        if (body.final_content) updates.final_content = body.final_content;

        await supabase.from("gf_ai_drafts").update(updates).eq("id", body.draft_id).eq("garage_id", garage_id);

        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }

      // ── Knowledge ──
      case "list_knowledge": {
        const { garage_id } = await checkRole([]);
        const { data } = await supabase.from("gf_ai_knowledge_documents").select("*").eq("garage_id", garage_id).order("updated_at", { ascending: false });
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "create_knowledge": {
        const { garage_id } = await checkRole(["owner", "manager"]);
        const { data, error } = await supabase.from("gf_ai_knowledge_documents").insert({
          garage_id, title: body.title, content: body.content,
          document_type: body.document_type || "custom", created_by: user.id,
          approval_state: body.approval_state || "draft",
        }).select().single();
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "update_knowledge": {
        const { garage_id } = await checkRole(["owner", "manager"]);
        const updates: any = { updated_at: new Date().toISOString() };
        if (body.title) updates.title = body.title;
        if (body.content !== undefined) { updates.content = body.content; updates.version = supabase.raw ? undefined : undefined; }
        if (body.document_type) updates.document_type = body.document_type;
        if (body.approval_state) updates.approval_state = body.approval_state;
        if (body.approval_state === "approved") { updates.approved_by = user.id; updates.approved_at = new Date().toISOString(); }
        if (body.expires_at) updates.expires_at = body.expires_at;

        await supabase.from("gf_ai_knowledge_documents").update(updates).eq("id", body.doc_id).eq("garage_id", garage_id);
        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }
      case "delete_knowledge": {
        const { garage_id } = await checkRole(["owner", "manager"]);
        await supabase.from("gf_ai_knowledge_documents").delete().eq("id", body.doc_id).eq("garage_id", garage_id);
        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }
      case "search_knowledge": {
        const { garage_id } = await checkRole([]);
        const { data } = await supabase.from("gf_ai_knowledge_documents").select("id, title, document_type, version").eq("garage_id", garage_id).eq("approval_state", "approved").or(`title.ilike.%${body.query}%,content.ilike.%${body.query}%`).limit(10);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }

      // ── Usage ──
      case "get_usage": {
        const { garage_id } = await checkRole(["owner", "manager"]);
        let query = supabase.from("gf_ai_usage").select("*").eq("garage_id", garage_id);
        if (body.days) {
          const since = new Date(); since.setDate(since.getDate() - body.days);
          query = query.gte("recorded_at", since.toISOString());
        }
        const { data } = await query.order("recorded_at", { ascending: false }).limit(500);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }
      case "get_usage_summary": {
        const { garage_id } = await checkRole(["owner", "manager"]);
        const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
        const { data } = await supabase.from("gf_ai_usage").select("feature, token_input, token_output, estimated_cost_minor, success").eq("garage_id", garage_id).gte("recorded_at", monthStart.toISOString());

        const summary: any = { totalTokens: 0, totalCostMinor: 0, totalRequests: 0, successRate: 0, byFeature: {} };
        if (data) {
          data.forEach((r: any) => {
            summary.totalTokens += (r.token_input || 0) + (r.token_output || 0);
            summary.totalCostMinor += r.estimated_cost_minor || 0;
            summary.totalRequests++;
            if (r.success) summary.successRate++;
            if (!summary.byFeature[r.feature]) summary.byFeature[r.feature] = { requests: 0, tokens: 0 };
            summary.byFeature[r.feature].requests++;
            summary.byFeature[r.feature].tokens += (r.token_input || 0) + (r.token_output || 0);
          });
          summary.successRate = summary.totalRequests > 0 ? Math.round((summary.successRate / summary.totalRequests) * 100) : 0;
        }

        const cfg = await getProviderConfig(garage_id);
        summary.monthlyLimit = cfg?.monthly_usage_limit || null;
        summary.provider = cfg?.provider || null;
        summary.model = cfg?.model_identifier || null;

        return new Response(JSON.stringify({ code: "OK", data: summary }), { headers: corsHeaders });
      }
      case "get_limits": {
        await checkRole(["owner", "manager"]);
        const garage_id = body.garage_id || await getGarageId();
        const cfg = await getProviderConfig(garage_id);
        const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
        const { data: usage } = await supabase.from("gf_ai_usage").select("token_input, token_output").eq("garage_id", garage_id).gte("recorded_at", monthStart.toISOString());
        const totalTokens = usage ? usage.reduce((s: number, r: any) => s + (r.token_input || 0) + (r.token_output || 0), 0) : 0;
        return new Response(JSON.stringify({
          code: "OK", data: {
            monthlyLimit: cfg?.monthly_usage_limit || null,
            currentUsage: totalTokens,
            percentage: cfg?.monthly_usage_limit ? Math.round((totalTokens / cfg.monthly_usage_limit) * 100) : 0,
            isPaused: cfg?.active === false,
          }
        }), { headers: corsHeaders });
      }

      // ── Admin ──
      case "admin_get_health": {
        await checkRole(["owner"]);
        const { data: configs } = await supabase.from("gf_ai_provider_configs").select("*");
        const dayStart = new Date(); dayStart.setHours(0,0,0,0);
        const { data: usage } = await supabase.from("gf_ai_usage").select("*").gte("recorded_at", dayStart.toISOString());

        const totalRequests = usage?.length || 0;
        const successCount = usage?.filter((u: any) => u.success).length || 0;
        const errorCount = totalRequests - successCount;
        const slowCount = usage?.filter((u: any) => (u.duration_ms || 0) > 10000).length || 0;
        const totalCostMinor = usage?.reduce((s: number, u: any) => s + (u.estimated_cost_minor || 0), 0) || 0;

        // By garage
        const byGarage: any = {};
        usage?.forEach((u: any) => {
          if (!byGarage[u.garage_id]) byGarage[u.garage_id] = { requests: 0, tokens: 0, cost: 0, errors: 0 };
          byGarage[u.garage_id].requests++;
          byGarage[u.garage_id].tokens += (u.token_input || 0) + (u.token_output || 0);
          byGarage[u.garage_id].cost += u.estimated_cost_minor || 0;
          if (!u.success) byGarage[u.garage_id].errors++;
        });

        return new Response(JSON.stringify({
          code: "OK", data: {
            providers: configs?.length || 0,
            activeGarages: configs?.filter((c: any) => c.active).length || 0,
            totalRequests, successCount, errorCount, slowCount, totalCostMinor,
            successRate: totalRequests > 0 ? Math.round((successCount / totalRequests) * 100) : 0,
            byGarage,
          }
        }), { headers: corsHeaders });
      }
      case "admin_pause_garage": {
        await checkRole(["owner"]);
        await supabase.from("gf_ai_provider_configs").update({ active: false, updated_at: new Date().toISOString() }).eq("garage_id", body.garage_id);
        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }
      case "admin_resume_garage": {
        await checkRole(["owner"]);
        await supabase.from("gf_ai_provider_configs").update({ active: true, updated_at: new Date().toISOString() }).eq("garage_id", body.garage_id);
        return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
      }
      case "admin_get_safety_reports": {
        await checkRole(["owner"]);
        const { data } = await supabase.from("gf_ai_messages").select("id, garage_id, conversation_id, content, safety_reported_at, safety_reported_by, created_at").not("safety_reported_at", "is", null).order("safety_reported_at", { ascending: false }).limit(100);
        return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
      }

      default:
        return new Response(JSON.stringify({ code: "InvalidAction", message: `Unknown action: ${action}` }), { status: 400, headers: corsHeaders });
    }
  } catch (err: any) {
    console.error("manage-ai-assistant error:", err.message);
    return new Response(JSON.stringify({ code: "Error", message: err.message }), { status: 500, headers: corsHeaders });
  }
});
