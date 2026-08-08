import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authErr } = await supabaseClient.auth.getUser(token);
    if (authErr || !user) throw new Error("Unauthorized");

    const body = await req.json();
    const { action } = body;

    let result: any = {};

    switch (action) {
      case "get_dashboard": {
        const { data: garageMembership } = await supabaseClient.from("garage_members").select("garage_id,role").eq("user_id", user.id).eq("status", "active").single();
        if (!garageMembership) throw new Error("No active garage membership");
        const gid = garageMembership.garage_id;

        const [highRisks, overdueReviews, coshhReview, equipUnavail, inspDue, statExam, maintOver, trainExp, openInc, nearMiss, actionsOD, fireChecks, recent] = await Promise.all([
          supabaseClient.from("risk_assessment_hazards").select("id", { count: "exact", head: true }).eq("garage_id", gid).eq("status", "open").in("initial_severity", ["major","catastrophic"]),
          supabaseClient.from("risk_assessments").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["approved","published"]).lt("review_date", new Date().toISOString().split("T")[0]),
          supabaseClient.from("coshh_substances").select("id", { count: "exact", head: true }).eq("garage_id", gid).eq("assessment_status", "review_due"),
          supabaseClient.from("workshop_equipment").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["defect_reported","isolated","awaiting_repair","unavailable"]),
          supabaseClient.from("workshop_equipment").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["inspection_due"]),
          supabaseClient.from("workshop_equipment").select("id", { count: "exact", head: true }).eq("garage_id", gid).not("next_statutory_examination_at", "is", null).lte("next_statutory_examination_at", new Date(Date.now() + 30*24*60*60*1000).toISOString()),
          supabaseClient.from("workshop_equipment").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["maintenance_due"]),
          supabaseClient.from("staff_training_records").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("verification_status", ["expired","renewal_due"]),
          supabaseClient.from("safety_incidents").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["open","under_investigation"]),
          supabaseClient.from("safety_incidents").select("id", { count: "exact", head: true }).eq("garage_id", gid).eq("incident_type", "near_miss").eq("status", "open"),
          supabaseClient.from("safety_actions").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["open","assigned","in_progress","blocked"]).lt("due_at", new Date().toISOString()),
          supabaseClient.from("daily_workshop_checks").select("id", { count: "exact", head: true }).eq("garage_id", gid).eq("status", "in_progress").eq("checklist_type", "opening").eq("check_date", new Date().toISOString().split("T")[0]),
          supabaseClient.from("safety_audit_events").select("*").eq("garage_id", gid).order("created_at", { ascending: false }).limit(10),
        ]);

        result = {
          highPriorityRisks: highRisks.count ?? 0,
          overdueReviews: overdueReviews.count ?? 0,
          coshhReviewDue: coshhReview.count ?? 0,
          equipmentUnavailable: equipUnavail.count ?? 0,
          inspectionsDue: inspDue.count ?? 0,
          statutoryExamsExpiring: statExam.count ?? 0,
          maintenanceOverdue: maintOver.count ?? 0,
          trainingExpiring: trainExp.count ?? 0,
          openIncidents: openInc.count ?? 0,
          nearMisses: nearMiss.count ?? 0,
          actionsOverdue: actionsOD.count ?? 0,
          fireChecksDue: fireChecks.count ?? 0,
          firstAidCheckDue: false,
          recentActivity: (recent.data ?? []).map((e: any) => ({ type: e.event_type, description: e.safe_metadata?.summary || e.event_type, timestamp: e.created_at })),
        };
        break;
      }

      case "list_risk_assessments": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("risk_assessments").select("*, created_by:garage_members!risk_assessments_created_by_user_id_fkey(display_name), approved_by:garage_members!risk_assessments_approved_by_user_id_fkey(display_name)").eq("garage_id", m.garage_id).order("created_at", { ascending: false });
        result = (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, title: r.title, activityType: r.activity_type, locationDescription: r.location_description, status: r.status, version: r.version, assessmentDate: r.assessment_date, reviewDate: r.review_date, createdByUserId: r.created_by_user_id, approvedByUserId: r.approved_by_user_id, approvedAt: r.approved_at, supersedesId: r.supersedes_id, createdAt: r.created_at, updatedAt: r.updated_at, createdByName: r.created_by?.display_name, approvedByName: r.approved_by?.display_name }));
        break;
      }

      case "get_risk_assessment": {
        const { assessmentId } = body;
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: ra } = await supabaseClient.from("risk_assessments").select("*, created_by:garage_members!risk_assessments_created_by_user_id_fkey(display_name), approved_by:garage_members!risk_assessments_approved_by_user_id_fkey(display_name)").eq("id", assessmentId).eq("garage_id", m.garage_id).single();
        const { data: hazards } = await supabaseClient.from("risk_assessment_hazards").select("*, responsible:garage_members!risk_assessment_hazards_responsible_user_id_fkey(display_name)").eq("risk_assessment_id", assessmentId).eq("garage_id", m.garage_id).order("created_at");
        result = {
          assessment: ra ? { id: ra.id, garageId: ra.garage_id, title: ra.title, activityType: ra.activity_type, locationDescription: ra.location_description, status: ra.status, version: ra.version, assessmentDate: ra.assessment_date, reviewDate: ra.review_date, createdByUserId: ra.created_by_user_id, approvedByUserId: ra.approved_by_user_id, approvedAt: ra.approved_at, supersedesId: ra.supersedes_id, createdAt: ra.created_at, updatedAt: ra.updated_at, createdByName: ra.created_by?.display_name, approvedByName: ra.approved_by?.display_name } : null,
          hazards: (hazards ?? []).map((h: any) => ({ id: h.id, garageId: h.garage_id, riskAssessmentId: h.risk_assessment_id, hazard: h.hazard, peopleAtRisk: h.people_at_risk, existingControls: h.existing_controls, initialLikelihood: h.initial_likelihood, initialSeverity: h.initial_severity, initialScore: h.initial_score, furtherControls: h.further_controls, responsibleUserId: h.responsible_user_id, targetDate: h.target_date, residualLikelihood: h.residual_likelihood, residualSeverity: h.residual_severity, residualScore: h.residual_score, status: h.status, createdAt: h.created_at, updatedAt: h.updated_at, responsibleName: h.responsible?.display_name })),
        };
        break;
      }

      case "create_risk_assessment": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const gid = m.garage_id;
        const { data: inserted } = await supabaseClient.from("risk_assessments").insert({
          garage_id: gid, title: body.title, activity_type: body.activityType || "other",
          location_description: body.locationDescription, assessment_date: body.assessmentDate,
          review_date: body.reviewDate, created_by_user_id: user.id, status: "draft", version: 1,
        }).select().single();
        await supabaseClient.from("safety_audit_events").insert({ garage_id: gid, actor_user_id: user.id, event_type: "risk_assessment_created", safe_metadata: { id: inserted.id, title: body.title } });
        result = { id: inserted.id, ...inserted };
        break;
      }

      case "update_risk_assessment": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const updates: any = { updated_at: new Date().toISOString() };
        if (body.title !== undefined) updates.title = body.title;
        if (body.activityType !== undefined) updates.activity_type = body.activityType;
        if (body.locationDescription !== undefined) updates.location_description = body.locationDescription;
        if (body.assessmentDate !== undefined) updates.assessment_date = body.assessmentDate;
        if (body.reviewDate !== undefined) updates.review_date = body.reviewDate;
        if (body.status !== undefined) updates.status = body.status;
        if (body.status === "approved") { updates.approved_by_user_id = user.id; updates.approved_at = new Date().toISOString(); }
        await supabaseClient.from("risk_assessments").update(updates).eq("id", body.assessmentId).eq("garage_id", m.garage_id);
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "risk_assessment_updated", safe_metadata: { id: body.assessmentId, status: body.status } });
        result = { updated: true };
        break;
      }

      case "add_hazard": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const is = (body.initialLikelihood || "possible");
        const ss = (body.initialSeverity || "moderate");
        const lScore = { very_unlikely: 1, unlikely: 2, possible: 3, likely: 4, very_likely: 5 }[is]!;
        const sScore = { negligible: 1, minor: 2, moderate: 3, major: 4, catastrophic: 5 }[ss]!;
        const { data: inserted } = await supabaseClient.from("risk_assessment_hazards").insert({
          garage_id: m.garage_id, risk_assessment_id: body.assessmentId, hazard: body.hazard,
          people_at_risk: body.peopleAtRisk, existing_controls: body.existingControls,
          initial_likelihood: is, initial_severity: ss, initial_score: lScore * sScore,
          further_controls: body.furtherControls, responsible_user_id: body.responsibleUserId,
          target_date: body.targetDate, residual_likelihood: body.residualLikelihood,
          residual_severity: body.residualSeverity, residual_score: body.residualScore,
          status: "open",
        }).select().single();
        result = inserted;
        break;
      }

      case "update_hazard": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const updates: any = { updated_at: new Date().toISOString() };
        for (const f of ["hazard","peopleAtRisk","existingControls","furtherControls","responsibleUserId","targetDate","status"])
          if (body[f] !== undefined) updates[f.replace(/[A-Z]/g, (c: string) => `_${c.toLowerCase()}`)] = body[f];
        if (body.initialLikelihood !== undefined) { updates.initial_likelihood = body.initialLikelihood; }
        if (body.initialSeverity !== undefined) { updates.initial_severity = body.initialSeverity; }
        if (body.residualLikelihood !== undefined) { updates.residual_likelihood = body.residualLikelihood; }
        if (body.residualSeverity !== undefined) { updates.residual_severity = body.residualSeverity; }
        if (body.residualScore !== undefined) updates.residual_score = body.residualScore;
        await supabaseClient.from("risk_assessment_hazards").update(updates).eq("id", body.hazardId).eq("garage_id", m.garage_id);
        result = { updated: true };
        break;
      }

      case "list_coshh": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("coshh_substances").select("*").eq("garage_id", m.garage_id).order("product_name");
        result = (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, productName: r.product_name, manufacturer: r.manufacturer, productCode: r.product_code, supplier: r.supplier, useDescription: r.use_description, storageLocation: r.storage_location, hazardSummary: r.hazard_summary, exposureRoutes: r.exposure_routes, requiredControls: r.required_controls, requiredPPE: r.required_ppe, firstAidSummary: r.first_aid_summary, spillResponse: r.spill_response, disposalGuidance: r.disposal_guidance, emergencyAction: r.emergency_action, assessmentStatus: r.assessment_status, assessmentDate: r.assessment_date, reviewDate: r.review_date, safetyDataSheetDate: r.safety_data_sheet_date, safetyDataSheetPrivatePath: r.safety_data_sheet_private_path, createdByUserId: r.created_by_user_id, approvedByUserId: r.approved_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at }));
        break;
      }

      case "get_coshh": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: s } = await supabaseClient.from("coshh_substances").select("*").eq("id", body.substanceId).eq("garage_id", m.garage_id).single();
        const { data: locs } = await supabaseClient.from("coshh_location_assignments").select("*").eq("coshh_substance_id", body.substanceId).eq("garage_id", m.garage_id);
        result = { substance: s, locations: locs ?? [] };
        break;
      }

      case "create_coshh": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inserted } = await supabaseClient.from("coshh_substances").insert({
          garage_id: m.garage_id, product_name: body.productName, manufacturer: body.manufacturer,
          product_code: body.productCode, supplier: body.supplier, use_description: body.useDescription,
          storage_location: body.storageLocation, hazard_summary: body.hazardSummary,
          exposure_routes: body.exposureRoutes, required_controls: body.requiredControls,
          required_ppe: body.requiredPPE, first_aid_summary: body.firstAidSummary,
          spill_response: body.spillResponse, disposal_guidance: body.disposalGuidance,
          emergency_action: body.emergencyAction, assessment_status: "draft",
          assessment_date: body.assessmentDate, review_date: body.reviewDate,
          created_by_user_id: user.id,
        }).select().single();
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "coshh_created", safe_metadata: { id: inserted.id, product: body.productName } });
        result = inserted;
        break;
      }

      case "update_coshh": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const updates: any = { updated_at: new Date().toISOString() };
        const fields = ["productName","manufacturer","productCode","supplier","useDescription","storageLocation","hazardSummary","exposureRoutes","requiredControls","requiredPPE","firstAidSummary","spillResponse","disposalGuidance","emergencyAction","assessmentStatus","assessmentDate","reviewDate","safetyDataSheetDate","safetyDataSheetPrivatePath"];
        for (const f of fields) if (body[f] !== undefined) updates[f.replace(/[A-Z]/g, (c: string) => `_${c.toLowerCase()}`)] = body[f];
        if (body.assessmentStatus === "approved") updates.approved_by_user_id = user.id;
        await supabaseClient.from("coshh_substances").update(updates).eq("id", body.substanceId).eq("garage_id", m.garage_id);
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "coshh_updated", safe_metadata: { id: body.substanceId } });
        result = { updated: true };
        break;
      }

      case "list_equipment": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("workshop_equipment").select("*, responsible:garage_members!workshop_equipment_responsible_user_id_fkey(display_name)").eq("garage_id", m.garage_id).order("asset_number");
        result = (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, assetNumber: r.asset_number, equipmentType: r.equipment_type, manufacturer: r.manufacturer, model: r.model, serialNumber: r.serial_number, location: r.location, commissionedDate: r.commissioned_date, safeWorkingLoad: r.safe_working_load, status: r.status, lastInternalInspectionAt: r.last_internal_inspection_at, nextInternalInspectionAt: r.next_internal_inspection_at, lastStatutoryExaminationAt: r.last_statutory_examination_at, nextStatutoryExaminationAt: r.next_statutory_examination_at, lastServiceAt: r.last_service_at, nextServiceAt: r.next_service_at, responsibleUserId: r.responsible_user_id, qrReference: r.qr_reference, createdAt: r.created_at, updatedAt: r.updated_at, responsibleName: r.responsible?.display_name }));
        break;
      }

      case "get_equipment": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: eq } = await supabaseClient.from("workshop_equipment").select("*, responsible:garage_members!workshop_equipment_responsible_user_id_fkey(display_name)").eq("id", body.equipmentId).eq("garage_id", m.garage_id).single();
        const { data: inspections } = await supabaseClient.from("equipment_inspections").select("*, performed_by:garage_members!equipment_inspections_performed_by_user_id_fkey(display_name)").eq("equipment_id", body.equipmentId).eq("garage_id", m.garage_id).order("inspection_date", { ascending: false });
        result = {
          equipment: eq ? { id: eq.id, garageId: eq.garage_id, assetNumber: eq.asset_number, equipmentType: eq.equipment_type, manufacturer: eq.manufacturer, model: eq.model, serialNumber: eq.serial_number, location: eq.location, commissionedDate: eq.commissioned_date, safeWorkingLoad: eq.safe_working_load, status: eq.status, lastInternalInspectionAt: eq.last_internal_inspection_at, nextInternalInspectionAt: eq.next_internal_inspection_at, lastStatutoryExaminationAt: eq.last_statutory_examination_at, nextStatutoryExaminationAt: eq.next_statutory_examination_at, lastServiceAt: eq.last_service_at, nextServiceAt: eq.next_service_at, responsibleUserId: eq.responsible_user_id, qrReference: eq.qr_reference, createdAt: eq.created_at, updatedAt: eq.updated_at, responsibleName: eq.responsible?.display_name } : null,
          inspections: (inspections ?? []).map((i: any) => ({ id: i.id, garageId: i.garage_id, equipmentId: i.equipment_id, inspectionType: i.inspection_type, status: i.status, templateId: i.template_id, performedByUserId: i.performed_by_user_id, externalExaminerName: i.external_examiner_name, externalCompany: i.external_company, certificateReference: i.certificate_reference, inspectionDate: i.inspection_date, nextDueDate: i.next_due_date, outcome: i.outcome, defectSummary: i.defect_summary, privateCertificatePath: i.private_certificate_path, completedAt: i.completed_at, createdAt: i.created_at, performedByName: i.performed_by?.display_name, equipmentName: eq?.asset_number, equipmentAssetNumber: eq?.asset_number })),
        };
        break;
      }

      case "create_equipment": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inserted } = await supabaseClient.from("workshop_equipment").insert({
          garage_id: m.garage_id, asset_number: body.assetNumber, equipment_type: body.equipmentType || "other",
          manufacturer: body.manufacturer, model: body.model, serial_number: body.serialNumber,
          location: body.location, commissioned_date: body.commissionedDate, safe_working_load: body.safeWorkingLoad,
          status: "available", responsible_user_id: body.responsibleUserId || user.id,
        }).select().single();
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "equipment_created", safe_metadata: { id: inserted.id, asset_number: body.assetNumber } });
        result = inserted;
        break;
      }

      case "update_equipment": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const updates: any = { updated_at: new Date().toISOString() };
        const fields = ["status","manufacturer","model","serialNumber","location","safeWorkingLoad","responsibleUserId","nextInternalInspectionAt","nextStatutoryExaminationAt","nextServiceAt","qrReference"];
        for (const f of fields) if (body[f] !== undefined) updates[f.replace(/[A-Z]/g, (c: string) => `_${c.toLowerCase()}`)] = body[f];
        if (body.status === "isolated") {
          await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "equipment_isolated", safe_metadata: { id: body.equipmentId, reason: body.isolationReason } });
        }
        if (body.status === "available") {
          await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "equipment_returned_to_service", safe_metadata: { id: body.equipmentId } });
        }
        await supabaseClient.from("workshop_equipment").update(updates).eq("id", body.equipmentId).eq("garage_id", m.garage_id);
        result = { updated: true };
        break;
      }

      case "create_inspection": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inserted } = await supabaseClient.from("equipment_inspections").insert({
          garage_id: m.garage_id, equipment_id: body.equipmentId, inspection_type: body.inspectionType || "internal_inspection",
          status: body.status || "in_progress", performed_by_user_id: user.id,
          external_examiner_name: body.externalExaminerName, external_company: body.externalCompany,
          certificate_reference: body.certificateReference, inspection_date: body.inspectionDate || new Date().toISOString().split("T")[0],
          next_due_date: body.nextDueDate, outcome: body.outcome || "pass",
          defect_summary: body.defectSummary, private_certificate_path: body.privateCertificatePath,
        }).select().single();
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "inspection_completed", safe_metadata: { id: inserted.id, equipment_id: body.equipmentId, type: body.inspectionType } });
        result = inserted;
        break;
      }

      case "add_inspection_item": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inserted } = await supabaseClient.from("equipment_inspection_items").insert({
          garage_id: m.garage_id, inspection_id: body.inspectionId, item_label_snapshot: body.itemLabel,
          response: body.response, outcome: body.outcome || "pass", note: body.note,
        }).select().single();
        result = inserted;
        break;
      }

      case "list_incidents": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("safety_incidents").select("*, created_by:garage_members!safety_incidents_created_by_user_id_fkey(display_name), investigator:garage_members!safety_incidents_assigned_investigator_id_fkey(display_name), responsible:garage_members!safety_incidents_responsible_person_id_fkey(display_name)").eq("garage_id", m.garage_id).order("created_at", { ascending: false });
        result = (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, incidentNumber: r.incident_number, incidentType: r.incident_type, severity: r.severity, status: r.status, occurredAt: r.occurred_at, reportedAt: r.reported_at, location: r.location, workActivity: r.work_activity, description: r.description, immediateAction: r.immediate_action, injuredPersonType: r.injured_person_type, assignedInvestigatorId: r.assigned_investigator_id, riddorReviewStatus: r.riddor_review_status, responsiblePersonId: r.responsible_person_id, regulatorReference: r.regulator_reference, insurerReference: r.insurer_reference, investigationCompletedAt: r.investigation_completed_at, closedAt: r.closed_at, createdByUserId: r.created_by_user_id, createdAt: r.created_at, updatedAt: r.updated_at, createdByName: r.created_by?.display_name, assignedInvestigatorName: r.investigator?.display_name, responsiblePersonName: r.responsible?.display_name }));
        break;
      }

      case "get_incident": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inc } = await supabaseClient.from("safety_incidents").select("*").eq("id", body.incidentId).eq("garage_id", m.garage_id).single();
        const { data: people } = await supabaseClient.from("safety_incident_people").select("*").eq("incident_id", body.incidentId).eq("garage_id", m.garage_id);
        const { data: events } = await supabaseClient.from("safety_incident_events").select("*, created_by:garage_members!safety_incident_events_created_by_user_id_fkey(display_name)").eq("incident_id", body.incidentId).eq("garage_id", m.garage_id).order("created_at", { ascending: false });
        result = { incident: inc, people: people ?? [], events: events ?? [] };
        break;
      }

      case "create_incident": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const gid = m.garage_id;
        const { data: count } = await supabaseClient.from("safety_incidents").select("id", { count: "exact", head: true }).eq("garage_id", gid);
        const seq = ((count?.length ?? 0) + 1).toString().padStart(6, "0");
        const incNumber = `IN-${new Date().getFullYear()}-${seq}`;
        const { data: inserted } = await supabaseClient.from("safety_incidents").insert({
          garage_id: gid, incident_number: incNumber, incident_type: body.incidentType || "accident",
          severity: body.severity || "low", status: "open", occurred_at: body.occurredAt,
          reported_at: new Date().toISOString(), location: body.location,
          work_activity: body.workActivity, description: body.description,
          immediate_action: body.immediateAction, injured_person_type: body.injuredPersonType,
          created_by_user_id: user.id,
        }).select().single();
        await supabaseClient.from("safety_audit_events").insert({ garage_id: gid, actor_user_id: user.id, event_type: "incident_created", safe_metadata: { id: inserted.id, number: incNumber } });
        result = inserted;
        break;
      }

      case "update_incident": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const updates: any = { updated_at: new Date().toISOString() };
        const fields = ["status","severity","description","immediateAction","assignedInvestigatorId","riddorReviewStatus","responsiblePersonId","regulatorReference","insurerReference"];
        for (const f of fields) if (body[f] !== undefined) updates[f.replace(/[A-Z]/g, (c: string) => `_${c.toLowerCase()}`)] = body[f];
        if (body.investigationCompleted) updates.investigation_completed_at = new Date().toISOString();
        if (body.status === "closed") updates.closed_at = new Date().toISOString();
        await supabaseClient.from("safety_incidents").update(updates).eq("id", body.incidentId).eq("garage_id", m.garage_id);
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "incident_updated", safe_metadata: { id: body.incidentId, status: body.status } });
        result = { updated: true };
        break;
      }

      case "add_incident_person": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        await supabaseClient.from("safety_incident_people").insert({
          garage_id: m.garage_id, incident_id: body.incidentId, person_type: body.personType || "injured_person",
          name: body.name, contact_details: body.contactDetails, role: body.role,
          injury_summary: body.injurySummary, first_aid_given: body.firstAidGiven,
          hospital_answer: body.hospitalAnswer, work_absence_start: body.workAbsenceStart,
          work_absence_end: body.workAbsenceEnd, customer_visible: body.customerVisible || false,
        });
        result = { added: true };
        break;
      }

      case "list_actions": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("safety_actions").select("*, assigned_to:garage_members!safety_actions_assigned_to_user_id_fkey(display_name), verified_by:garage_members!safety_actions_verified_by_user_id_fkey(display_name)").eq("garage_id", m.garage_id).order("created_at", { ascending: false });
        result = (data ?? []).map((a: any) => ({ id: a.id, garageId: a.garage_id, sourceType: a.source_type, sourceId: a.source_id, title: a.title, description: a.description, priority: a.priority, status: a.status, assignedToUserId: a.assigned_to_user_id, dueAt: a.due_at, completedAt: a.completed_at, verifiedByUserId: a.verified_by_user_id, verifiedAt: a.verified_at, completionEvidencePath: a.completion_evidence_path, createdAt: a.created_at, updatedAt: a.updated_at, assignedToName: a.assigned_to?.display_name, verifiedByName: a.verified_by?.display_name }));
        break;
      }

      case "create_action": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inserted } = await supabaseClient.from("safety_actions").insert({
          garage_id: m.garage_id, source_type: body.sourceType || "other", source_id: body.sourceId,
          title: body.title, description: body.description, priority: body.priority || "medium",
          status: "open", assigned_to_user_id: body.assignedToUserId, due_at: body.dueAt,
        }).select().single();
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "corrective_action_created", safe_metadata: { id: inserted.id, title: body.title } });
        result = inserted;
        break;
      }

      case "update_action": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const updates: any = { updated_at: new Date().toISOString() };
        const fields = ["status","priority","description","assignedToUserId","dueAt"];
        for (const f of fields) if (body[f] !== undefined) updates[f.replace(/[A-Z]/g, (c: string) => `_${c.toLowerCase()}`)] = body[f];
        if (body.status === "completed") updates.completed_at = new Date().toISOString();
        if (body.status === "completed" && body.verifiedByUserId) { updates.verified_by_user_id = body.verifiedByUserId; updates.verified_at = new Date().toISOString(); }
        await supabaseClient.from("safety_actions").update(updates).eq("id", body.actionId).eq("garage_id", m.garage_id);
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "corrective_action_updated", safe_metadata: { id: body.actionId, status: body.status } });
        result = { updated: true };
        break;
      }

      case "list_training": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("staff_training_records").select("*, member:garage_members!staff_training_records_member_id_fkey(display_name), training_type:training_types(name), verified_by_user:garage_members!staff_training_records_verified_by_user_id_fkey(display_name)").eq("garage_id", m.garage_id).order("created_at", { ascending: false });
        result = (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, memberId: r.member_id, trainingTypeId: r.training_type_id, provider: r.provider, certificateReference: r.certificate_reference, completedAt: r.completed_at, expiresAt: r.expires_at, verificationStatus: r.verification_status, privateEvidencePath: r.private_evidence_path, verifiedByUserId: r.verified_by_user_id, verifiedAt: r.verified_at, notes: r.notes, createdAt: r.created_at, updatedAt: r.updated_at, memberName: r.member?.display_name, trainingTypeName: r.training_type?.name, verifiedByName: r.verified_by_user?.display_name }));
        break;
      }

      case "list_training_types": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("training_types").select("*").eq("garage_id", m.garage_id).order("name");
        result = (data ?? []).map((r: any) => ({ id: r.id, garageId: r.garage_id, name: r.name, description: r.description, renewalRequired: r.renewal_required, defaultValidityMonths: r.default_validity_months, evidenceRequired: r.evidence_required, status: r.status, createdAt: r.created_at }));
        break;
      }

      case "create_training_record": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inserted } = await supabaseClient.from("staff_training_records").insert({
          garage_id: m.garage_id, member_id: body.memberId, training_type_id: body.trainingTypeId,
          provider: body.provider, certificate_reference: body.certificateReference,
          completed_at: body.completedAt, expires_at: body.expiresAt,
          verification_status: "unverified", notes: body.notes,
        }).select().single();
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "training_recorded", safe_metadata: { id: inserted.id } });
        result = inserted;
        break;
      }

      case "verify_training": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        await supabaseClient.from("staff_training_records").update({
          verification_status: "verified", verified_by_user_id: user.id, verified_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }).eq("id", body.recordId).eq("garage_id", m.garage_id);
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "training_verified", safe_metadata: { id: body.recordId } });
        result = { verified: true };
        break;
      }

      case "list_daily_checks": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("daily_workshop_checks").select("*, completed_by:garage_members!daily_workshop_checks_completed_by_user_id_fkey(display_name)").eq("garage_id", m.garage_id).order("check_date", { ascending: false }).limit(30);
        result = (data ?? []).map((c: any) => ({ id: c.id, garageId: c.garage_id, checklistType: c.checklist_type, checkDate: c.check_date, completedByUserId: c.completed_by_user_id, status: c.status, notes: c.notes, completedAt: c.completed_at, createdAt: c.created_at, completedByName: c.completed_by?.display_name }));
        break;
      }

      case "create_daily_check": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inserted } = await supabaseClient.from("daily_workshop_checks").insert({
          garage_id: m.garage_id, checklist_type: body.checklistType || "opening",
          check_date: body.checkDate || new Date().toISOString().split("T")[0],
          completed_by_user_id: user.id, status: "in_progress",
        }).select().single();
        result = inserted;
        break;
      }

      case "complete_daily_check": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        await supabaseClient.from("daily_workshop_checks").update({
          status: "completed", completed_at: new Date().toISOString(), completed_by_user_id: user.id, notes: body.notes,
        }).eq("id", body.checkId).eq("garage_id", m.garage_id);
        result = { completed: true };
        break;
      }

      case "get_emergency_info": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("emergency_info").select("*").eq("garage_id", m.garage_id).maybeSingle();
        result = data;
        break;
      }

      case "save_emergency_info": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const gid = m.garage_id;
        const row: any = { garage_id: gid, site_address: body.siteAddress || "", updated_at: new Date().toISOString() };
        const fields = ["what3words","assemblyPoint","utilityIsolationInfo","spillEquipmentLocation","emergencyContacts","insurerContact","equipmentIsolationContacts","firstAiders","fireMarshals","fireExtinguisherLocations"];
        for (const f of fields) if (body[f] !== undefined) row[f.replace(/[A-Z]/g, (c: string) => `_${c.toLowerCase()}`)] = body[f];
        await supabaseClient.from("emergency_info").upsert(row, { onConflict: "garage_id" });
        result = { saved: true };
        break;
      }

      case "list_documents": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data } = await supabaseClient.from("safety_documents").select("*, owner:garage_members!safety_documents_owner_user_id_fkey(display_name), approved_by:garage_members!safety_documents_approved_by_user_id_fkey(display_name)").eq("garage_id", m.garage_id).order("created_at", { ascending: false });
        result = (data ?? []).map((d: any) => ({ id: d.id, garageId: d.garage_id, documentType: d.document_type, title: d.title, version: d.version, ownerUserId: d.owner_user_id, approvedByUserId: d.approved_by_user_id, effectiveDate: d.effective_date, reviewDate: d.review_date, status: d.status, privateFilePath: d.private_file_path, supersedesId: d.supersedes_id, staffAcknowledgementRequired: d.staff_acknowledgement_required, createdAt: d.created_at, updatedAt: d.updated_at, ownerName: d.owner?.display_name, approvedByName: d.approved_by?.display_name }));
        break;
      }

      case "create_document": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: inserted } = await supabaseClient.from("safety_documents").insert({
          garage_id: m.garage_id, document_type: body.documentType || "other", title: body.title,
          version: 1, owner_user_id: user.id, status: "draft",
          review_date: body.reviewDate, effective_date: body.effectiveDate,
          staff_acknowledgement_required: body.staffAcknowledgementRequired || false,
        }).select().single();
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "document_published", safe_metadata: { id: inserted.id, title: body.title } });
        result = inserted;
        break;
      }

      case "publish_document": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        await supabaseClient.from("safety_documents").update({
          status: "published", approved_by_user_id: user.id, effective_date: new Date().toISOString().split("T")[0],
          updated_at: new Date().toISOString(),
        }).eq("id", body.documentId).eq("garage_id", m.garage_id);
        await supabaseClient.from("safety_audit_events").insert({ garage_id: m.garage_id, actor_user_id: user.id, event_type: "document_published", safe_metadata: { id: body.documentId } });
        result = { published: true };
        break;
      }

      case "acknowledge_document": {
        const { data: m } = await supabaseClient.from("garage_members").select("id,garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        await supabaseClient.from("safety_staff_acknowledgements").upsert({
          garage_id: m.garage_id, document_id: body.documentId, member_id: m.id,
        }, { onConflict: "garage_id,document_id,member_id" });
        result = { acknowledged: true };
        break;
      }

      case "get_safety_settings": {
        const { data: m } = await supabaseClient.from("garage_members").select("garage_id").eq("user_id", user.id).eq("status", "active").single();
        if (!m) throw new Error("No active membership");
        const { data: checklistTemplates } = await supabaseClient.from("safety_checklist_templates").select("*").eq("garage_id", m.garage_id).order("name");
        const { data: trainingTypes } = await supabaseClient.from("training_types").select("*").eq("garage_id", m.garage_id).order("name");
        result = { checklistTemplates: checklistTemplates ?? [], trainingTypes: trainingTypes ?? [] };
        break;
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify({ code: "OK", data: result }), { headers: corsHeaders });
  } catch (err: any) {
    console.error(err);
    return new Response(JSON.stringify({ code: "ERROR", message: err.message }), { status: 400, headers: corsHeaders });
  }
});