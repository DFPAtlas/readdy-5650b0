// =============================================================================
// GarageFlow — Central Legal Identity Configuration
// =============================================================================
// This file is the single source of truth for legal-identity values used in the
// Terms of Service, Privacy Notice, Cookie Policy and related legal pages.
//
// ⚠️ PRODUCTION LAUNCH BLOCKERS
// Values marked MISSING in the BLOCKERS section below MUST be confirmed by the
// GarageFlow operator and reviewed by a UK solicitor before production launch.
// Never display MISSING or fake values publicly.
// =============================================================================

export interface LegalIdentity {
  /** Full registered legal business name, e.g. "GarageFlow Software Ltd" */
  legalBusinessName: string;
  /** Public trading / brand name */
  tradingName: string;
  /** Companies House registration number, e.g. "12345678" */
  companyNumber: string | null;
  /** Registered office or principal business address */
  registeredAddress: string | null;
  /** Public contact email for legal / privacy matters */
  contactEmail: string | null;
  /** VAT registration number, e.g. "GB 123 4567 89" */
  vatNumber: string | null;
  /** Country of establishment (ISO 3166) */
  countryOfEstablishment: string;
  /** Governing legal jurisdiction, e.g. "England and Wales" */
  governingJurisdiction: string | null;
  /** Whether jurisdiction has been confirmed by legal review */
  jurisdictionConfirmed: boolean;
  /** Agreed liability cap (monetary amount in GBP) — LAUNCH BLOCKER */
  liabilityCapGBP: number | null;
  /** Whether the liability cap has been approved */
  liabilityCapApproved: boolean;
  /** ICO registration number, e.g. "ZB123456" — LAUNCH BLOCKER */
  icoRegistrationNumber: string | null;
  /** Whether a Data Protection Officer has been formally appointed */
  dpoAppointed: boolean;
  /** DPO contact email, only if formally appointed */
  dpoEmail: string | null;
  /** Dedicated privacy contact email (may differ from general contactEmail) */
  privacyEmail: string | null;
}

// =============================================================================
// PRODUCTION LAUNCH BLOCKERS — review with a UK solicitor
// =============================================================================
// BLOCKER 1: Full legal business name
//   Currently only "GarageFlow" is used as a trading name. The registered
//   legal entity name (e.g. "GarageFlow Software Ltd" or equivalent) must
//   be confirmed and inserted into legalBusinessName below.
//
// BLOCKER 2: Company number
//   If the operator is a UK registered company, the Companies House number
//   must be provided.
//
// BLOCKER 3: Registered office address
//   A service address is required for legal notices under UK company law.
//
// BLOCKER 4: Contact email for legal matters
//   A monitored email address is required for data-protection and contract
//   communications.
//
// BLOCKER 5: VAT number
//   If the operator is VAT-registered, the VAT number must be displayed on
//   invoices and confirmed here.
//
// BLOCKER 6: Governing jurisdiction
//   Must be confirmed by a UK solicitor. Do not assume England and Wales
//   based on the .uk domain alone.
//
// BLOCKER 7: Liability cap amount
//   The monetary liability cap must be set as a commercial/legal decision
//   and approved before launch. Do not guess.
//
// BLOCKER 8: Data retention periods and export formats
//   Post-termination data access timelines, export formats and deletion
//   schedules must be confirmed and documented.
//
// BLOCKER 9: ICO registration
//   If the operator is a UK data controller, an ICO registration number
//   should be obtained and displayed in the Privacy Notice. Do not invent
//   a registration number.
//
// BLOCKER 10: DPO appointment
//   Whether a Data Protection Officer is required or has been appointed
//   must be confirmed. Do not call a normal support employee a DPO unless
//   the appointment has been formally made.
//
// BLOCKER 11: International transfer safeguards
//   The hosting regions for Supabase, Resend, Stripe and any AI provider
//   must be confirmed. If data is transferred outside the UK, the
//   applicable transfer mechanism must be documented.
//
// BLOCKER 12: Retention schedule
//   Specific retention periods for all core data categories must be
//   confirmed. Placeholder criteria (e.g. "duration of relationship")
//   should be replaced with fixed periods where required.
// =============================================================================

const legalIdentity: LegalIdentity = {
  legalBusinessName: 'GarageFlow', // LAUNCH BLOCKER — see BLOCKER 1 above
  tradingName: 'GarageFlow',
  companyNumber: null, // LAUNCH BLOCKER — see BLOCKER 2 above
  registeredAddress: null, // LAUNCH BLOCKER — see BLOCKER 3 above
  contactEmail: null, // LAUNCH BLOCKER — see BLOCKER 4 above
  vatNumber: null, // LAUNCH BLOCKER — see BLOCKER 5 above
  countryOfEstablishment: 'United Kingdom',
  governingJurisdiction: 'England and Wales', // LAUNCH BLOCKER — see BLOCKER 6 above
  jurisdictionConfirmed: false,
  liabilityCapGBP: null, // LAUNCH BLOCKER — see BLOCKER 7 above
  liabilityCapApproved: false,
  icoRegistrationNumber: null, // LAUNCH BLOCKER — see BLOCKER 9 above
  dpoAppointed: false, // LAUNCH BLOCKER — see BLOCKER 10 above
  dpoEmail: null,
  privacyEmail: null, // LAUNCH BLOCKER — see BLOCKER 4 above (may match contactEmail once confirmed)
};

export default legalIdentity;

export function isProductionReady(identity: LegalIdentity): boolean {
  return (
    identity.legalBusinessName !== 'GarageFlow' &&
    identity.companyNumber !== null &&
    identity.registeredAddress !== null &&
    identity.contactEmail !== null &&
    identity.jurisdictionConfirmed &&
    identity.liabilityCapApproved
  );
}