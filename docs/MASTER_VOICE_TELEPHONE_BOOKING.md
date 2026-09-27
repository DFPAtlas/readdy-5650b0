# GarageFlow × Atlas Master Voice Agent — Telephone Booking V1

## Goal

Use the Atlas Master Voice Agent as the conversational/orchestration layer while
GarageFlow remains the system of record for customers, vehicles and workshop
bookings.

## Telephone call flow

1. Inbound telephone provider sends the call to the Atlas voice entry point.
2. Master Voice Agent selects the GarageFlow website connector.
3. Identify which garage/branch the called number belongs to.
4. Normalise the caller number and search GarageFlow customers.
5. Confirm the caller before disclosing private customer/vehicle information.
6. Resolve the vehicle by registration/customer relationship.
7. Capture requested work and map it to a GarageFlow service type.
8. Query authoritative GarageFlow availability (next required API slice).
9. Offer valid times and reconfirm the chosen slot.
10. Create a provisional booking with source `ai_receptionist`.
11. Read back the appointment and trigger confirmation messaging.
12. Escalate to staff for ambiguity, complaints, pricing commitments, unsafe
    situations, unsupported work, or when the caller asks for a person.

## Changes in this branch

- Customer API search now includes phone numbers.
- Booking list filters use the current `starts_at` field.
- Booking POST now targets the current workshop schema instead of legacy
  `booking_date` / `description` / `pending` fields.
- AI receptionist writes create `provisional` bookings and preserve
  `source=ai_receptionist`.
- Customer/vehicle ownership is verified before booking creation.
- API-key creator is used as the auditable actor for the write.
- Idempotency keys are persisted per garage so retrying a call action does not
  create duplicate bookings.

## Still required before live autonomous booking

The phone agent must not promise a time until GarageFlow exposes an
authoritative availability endpoint. It needs to account for garage opening
hours, closures, bay/technician/workshop capacity, existing bookings and service
duration.

Until that exists the Master Voice Agent may gather booking details and perform
read-only lookups, but production call flows should escalate/submit a request
rather than inventing availability.
