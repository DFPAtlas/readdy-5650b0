// ============================================================
// Phase 7D — Help Articles Content (version-controlled)
// All articles written in UK English. No features documented
// that do not exist in the current GarageFlow build.
// ============================================================

import type { HelpArticle } from '@/types/help';

export const HELP_ARTICLES: HelpArticle[] = [
  // — GETTING STARTED ———————————————————————————————————————
  {
    id: 'art-001',
    slug: 'getting-started-with-garageflow',
    title: 'Getting Started with GarageFlow',
    summary: 'Your first steps after completing the onboarding wizard. Understand the dashboard, navigation, and where to find everything.',
    category: 'getting-started',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard',
    searchKeywords: ['welcome', 'beginner', 'start', 'dashboard', 'navigation', 'first steps', 'overview'],
    readingTimeMinutes: 4,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['inviting-staff-members', 'adding-first-customer', 'protecting-account-access'],
    sections: [
      {
        heading: 'Welcome to GarageFlow',
        body: "GarageFlow is your workshop's operating system. After completing the onboarding wizard you will land on your garage dashboard. This is your home screen — it shows a summary of today's bookings, open job cards, recent activity and any items that need your attention.",
        tipNote: 'You can return to the dashboard at any time by clicking "Overview" in the left navigation.',
      },
      {
        heading: 'Understanding the Dashboard',
        body: "The dashboard is organised into sections: Portfolio Health (if you're managing a group), Top Metrics (properties, occupied, rent due, open repairs), Needs Attention (items requiring action), and Recent Activity. Each metric card is clickable and navigates to the relevant area.",
      },
      {
        heading: 'Left Navigation',
        body: 'The sidebar on the left gives you access to all GarageFlow features. The items you see depend on your role — garage owners and managers see everything, while technicians see a simpler workspace focused on job cards.',
      },
      {
        heading: 'Next Steps',
        body: 'After getting familiar with the dashboard, we recommend: 1) Invite your staff members. 2) Add your first customer. 3) Create a vehicle for that customer. 4) Create your first workshop booking. Each of these has its own help article linked below.',
      },
      {
        heading: 'Getting Help',
        body: 'If you get stuck, open the Help Centre from the sidebar or use the "Send Feedback" button in the bottom-right corner. Our Founding Garage support team is available through the support request form within the Help Centre.',
      },
    ],
  },
  {
    id: 'art-002',
    slug: 'inviting-staff-members',
    title: 'Inviting Staff Members',
    summary: 'How to invite your team to GarageFlow, assign roles, and understand what each permission level allows.',
    category: 'staff-permissions',
    intendedRoles: ['owner', 'manager'],
    featureRoute: '/dashboard/team',
    searchKeywords: ['staff', 'team', 'invite', 'permissions', 'roles', 'add user', 'technician', 'manager'],
    readingTimeMinutes: 5,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['understanding-staff-permissions', 'getting-started-with-garageflow'],
    sections: [
      {
        heading: 'Before You Invite',
        body: 'Only garage owners and managers can invite new team members. Each invitation is sent by email and the invitee must accept within 7 days. Make sure you have the correct email address and know which role to assign before sending.',
        warningNote: 'Invitations expire after 7 days. You can resend an expired invitation from the Team page.',
      },
      {
        heading: 'Step 1: Open the Team Page',
        body: "Navigate to 'Team' in the left sidebar. You'll see current members, pending invitations, and a search bar. Click the 'Invite Member' button at the top-right.",
      },
      {
        heading: 'Step 2: Fill in the Details',
        body: "Enter the person's name and work email address. Select the appropriate role from the dropdown — the system will explain what each role can do as you select it.",
      },
      {
        heading: 'Step 3: Send the Invitation',
        body: "Click 'Send Invitation'. The invitee will receive an email from GarageFlow with a unique link. They must click this link and either sign in (existing account) or create a new GarageFlow account.",
      },
      {
        heading: 'Managing Invitations',
        body: "On the Team page, the 'Pending' tab shows all outstanding invitations. You can resend or revoke any invitation. Once accepted, the new member appears in the team list with their assigned role.",
      },
      {
        heading: 'Success',
        body: 'The invited person appears in the team list with their role badge. They can now log in and access GarageFlow features according to their permissions.',
      },
    ],
  },
  {
    id: 'art-003',
    slug: 'understanding-staff-permissions',
    title: 'Understanding Staff Permissions',
    summary: "A guide to GarageFlow roles — what each role can see and do, and how to change someone's role.",
    category: 'staff-permissions',
    intendedRoles: ['owner', 'manager'],
    featureRoute: '/dashboard/team',
    searchKeywords: ['permissions', 'roles', 'access', 'owner', 'manager', 'technician', 'read-only', 'accounts'],
    readingTimeMinutes: 4,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['inviting-staff-members', 'protecting-account-access'],
    sections: [
      {
        heading: 'Available Roles',
        body: 'GarageFlow has six roles: Garage Owner (full access), Garage Manager (day-to-day management), Service Adviser (bookings and customer comms), Technician (job cards and inspections), Accounts (invoices and reports), and Read-only (view only). Each role has carefully scoped access.',
        tipNote: 'You can change a member\'s role at any time from the Team page. Click the member, select "Manage", and choose the new role.',
      },
      {
        heading: 'Garage Owner',
        body: 'Full unrestricted access. Can invite and remove staff, change roles, manage billing, configure integrations, and access all features. Each garage must have at least one owner.',
      },
      {
        heading: 'Garage Manager',
        body: 'Can manage daily operations — customers, vehicles, bookings, job cards, quotes, invoices, parts, staff invitations (but not role changes), communications, and reports. Cannot change billing settings or revoke the owner.',
      },
      {
        heading: 'Service Adviser',
        body: 'Focused on the front-of-house: creating and managing bookings, customer records, vehicle records, quotes, and customer communications.',
      },
      {
        heading: 'Technician',
        body: 'A simplified workspace centred on job cards. Technicians can view assigned jobs, start/stop labour timers, add notes and findings, complete inspections, and see parts used. They cannot create invoices or access financial reports.',
      },
      {
        heading: 'Accounts',
        body: 'Access to invoices, payments, financial reports, VAT reports, and accounting exports. Cannot modify workshop bookings or job cards.',
      },
      {
        heading: 'Read-only',
        body: 'Can view everything but cannot create, edit, or delete anything. Useful for external accountants or stakeholders who need visibility without editing rights.',
      },
      {
        heading: 'Suspending and Restoring',
        body: 'Owners and managers can suspend a team member which immediately revokes their access. Suspended members do not count towards your plan\'s member limit. You can restore a suspended member at any time.',
        warningNote: 'Suspending a member while they are signed in will end their session on their next action. Make sure you communicate the suspension clearly.',
      },
    ],
  },

  // — CUSTOMERS & VEHICLES —————————————————————————————————
  {
    id: 'art-004',
    slug: 'adding-first-customer',
    title: 'Adding Your First Customer',
    summary: 'How to create a new customer record — the first step to managing work for your clients.',
    category: 'customers-vehicles',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/customers',
    searchKeywords: ['customer', 'add customer', 'new customer', 'contact', 'client', 'create'],
    readingTimeMinutes: 3,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['adding-linking-vehicle', 'creating-a-booking'],
    sections: [
      {
        heading: 'Purpose',
        body: 'Every job in GarageFlow starts with a customer. Customer records store contact details, communication preferences, and link to their vehicles and service history.',
      },
      {
        heading: 'Who Can Add Customers',
        body: 'Garage owners, managers, and service advisers can create customer records. Technicians with appropriate permissions can also add customers.',
      },
      {
        heading: 'Step 1: Navigate to Customers',
        body: 'Click "Customers" in the left sidebar. You\'ll see your customer list (empty if this is your first). Click the "Add Customer" button.',
      },
      {
        heading: 'Step 2: Fill in Customer Details',
        body: 'Enter the customer\'s name (first and last), email address, and phone number. Email is important for sending estimates, invoices, and reminders. The phone number is used by the AI receptionist if you have that add-on enabled.',
      },
      {
        heading: 'Step 3: Add Address (Optional)',
        body: 'You can add the customer\'s address. This is useful for service records but not required for every customer.',
      },
      {
        heading: 'Step 4: Save',
        body: "Click 'Save'. The customer now appears in your customer list. You can now add vehicles to this customer.",
      },
      {
        heading: 'Success',
        body: "The new customer appears in your customer list. You can click on them to see their full profile, add vehicles, and view their service history.",
        tipNote: 'Use the search bar on the Customers page to quickly find customers by name, email, or phone number.',
      },
    ],
  },
  {
    id: 'art-005',
    slug: 'adding-linking-vehicle',
    title: 'Adding and Linking a Vehicle',
    summary: 'How to add a vehicle to a customer record, including registration, make, model, and service history.',
    category: 'customers-vehicles',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/vehicles',
    searchKeywords: ['vehicle', 'car', 'registration', 'add vehicle', 'link vehicle', 'VRM', 'VIN'],
    readingTimeMinutes: 3,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['adding-first-customer', 'creating-a-booking'],
    sections: [
      {
        heading: 'Purpose',
        body: 'Vehicles are linked to customers and hold service history, MOT dates, and reminders. Every booking and job card is associated with a specific vehicle.',
      },
      {
        heading: 'Step 1: Open a Customer',
        body: "From the Customers page, click on the customer you want to add a vehicle for. On their profile page, you'll see a 'Vehicles' section.",
      },
      {
        heading: 'Step 2: Add Vehicle Details',
        body: 'Click "Add Vehicle". Enter the registration number (VRM), make, model, and optionally the VIN, year, fuel type, and colour. The registration is used for MOT reminders and DVLA lookups.',
      },
      {
        heading: 'Step 3: Set MOT and Service Dates',
        body: 'If known, enter the MOT expiry date and next service due date or mileage. These feed into the reminder system so GarageFlow can alert you and your customer when services are due.',
      },
      {
        heading: 'Step 4: Save',
        body: 'Click "Save". The vehicle is now linked to this customer and will appear in their profile and the Vehicles list.',
      },
      {
        heading: 'Success',
        body: 'The vehicle appears in the customer\'s profile and in the Vehicles page. You can now create bookings and job cards for this vehicle.',
        warningNote: 'Double-check the registration number before saving. While you can edit it later, it\'s used as a unique identifier for reminders and service history.',
      },
    ],
  },

  // — BOOKINGS & DIARY ———————————————————————————————————
  {
    id: 'art-006',
    slug: 'creating-a-booking',
    title: 'Creating a Booking',
    summary: 'How to book a vehicle into the workshop — selecting the customer, vehicle, date, time, and service type.',
    category: 'bookings-diary',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/workshop/bookings/new',
    searchKeywords: ['booking', 'appointment', 'book', 'schedule', 'diary', 'calendar', 'workshop booking'],
    readingTimeMinutes: 4,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['moving-cancelling-booking', 'creating-digital-job-card'],
    sections: [
      {
        heading: 'Purpose',
        body: 'Bookings represent scheduled workshop appointments. They block out time in the workshop diary and are the starting point for job cards.',
      },
      {
        heading: 'Step 1: Open Quick Book',
        body: "Navigate to 'Workshop' in the sidebar, then click 'New Booking'. This opens the Quick Book wizard.",
      },
      {
        heading: 'Step 2: Select Customer and Vehicle',
        body: 'Search for an existing customer by name or email. Select them, then choose which of their vehicles the booking is for. If the customer or vehicle doesn\'t exist yet, you can create them directly from the booking wizard.',
      },
      {
        heading: 'Step 3: Choose Date and Time',
        body: 'Pick the date and time slot. The system shows available slots based on your opening hours, existing bookings, and workshop capacity. Slots that conflict with existing bookings or fall outside opening hours are greyed out.',
      },
      {
        heading: 'Step 4: Select Service Type',
        body: 'Choose the type of work from your configured services — for example MOT, Full Service, Brake Repair, or Diagnostic. You can also add a description with more detail about what the customer has reported.',
      },
      {
        heading: 'Step 5: Confirm',
        body: 'Review the booking summary and click "Create Booking". The booking now appears in the workshop calendar and the bookings list.',
        tipNote: 'You can assign a specific bay at this stage if you know which bay will be used, or leave it unassigned and allocate it later.',
      },
      {
        heading: 'Success',
        body: 'The booking appears in the workshop calendar at the selected time slot. You can click on it to see details, reschedule, or convert it into a job card when the vehicle arrives.',
      },
    ],
  },
  {
    id: 'art-007',
    slug: 'moving-cancelling-booking',
    title: 'Moving or Cancelling a Booking',
    summary: 'How to reschedule a workshop booking or cancel it entirely, including what happens to associated records.',
    category: 'bookings-diary',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/workshop/bookings',
    searchKeywords: ['reschedule', 'cancel', 'booking', 'move', 'change', 'delete booking'],
    readingTimeMinutes: 2,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['creating-a-booking'],
    sections: [
      {
        heading: 'Moving a Booking',
        body: "Open the booking from the calendar or bookings list. Click 'Reschedule'. Select a new date and time — the system will show available slots respecting opening hours and existing bookings. Confirm to move the booking. A note is added to the booking history.",
      },
      {
        heading: 'Cancelling a Booking',
        body: "Open the booking and click 'Cancel'. You'll be asked to confirm — cancelling is permanent but leaves an audit record. If the booking has already been converted to a job card, cancelling the booking does not affect the job card.",
        warningNote: 'Cancelling a booking removes it from the calendar immediately. If the customer still needs the work done, reschedule instead of cancelling.',
      },
    ],
  },

  // — WORKSHOP & JOB CARDS ——————————————————————————————
  {
    id: 'art-008',
    slug: 'creating-digital-job-card',
    title: 'Creating a Digital Job Card',
    summary: 'How to start a digital job card from a booking — the core workflow that tracks all work on a vehicle.',
    category: 'workshop-job-cards',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/jobs',
    searchKeywords: ['job card', 'job', 'digital job', 'start job', 'workshop', 'work order'],
    readingTimeMinutes: 3,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['assigning-technician-bay', 'adding-labour-parts', 'completing-a-job'],
    sections: [
      {
        heading: 'Purpose',
        body: 'A digital job card is created when a vehicle arrives for its booking. It replaces paper job sheets and tracks everything: tasks, labour time, parts used, technician notes, inspection results, and findings.',
      },
      {
        heading: 'Step 1: Find the Booking',
        body: 'From the workshop calendar or bookings list, find the booking for the vehicle that has arrived. Open the booking details.',
      },
      {
        heading: 'Step 2: Create Job Card',
        body: "Click 'Create Job Card'. The system generates a unique job number (format: GF-YYYY-NNNNNN), copies the customer, vehicle and service details from the booking, and creates the job card.",
      },
      {
        heading: 'Step 3: The Job Card View',
        body: "The job card shows: job status, assigned technician, workshop bay, tasks, labour timer, parts list, notes, inspection results and findings. You can now assign a technician and start work.",
      },
      {
        heading: 'Success',
        body: "The job card status changes to 'In Progress' and appears in the Jobs list. The technician's workspace also updates to show this job.",
      },
    ],
  },
  {
    id: 'art-009',
    slug: 'assigning-technician-bay',
    title: 'Assigning a Technician and Workshop Bay',
    summary: 'How to allocate a technician and bay to a job card so work can begin.',
    category: 'workshop-job-cards',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/jobs',
    searchKeywords: ['technician', 'assign', 'bay', 'allocate', 'mechanic', 'workshop bay'],
    readingTimeMinutes: 2,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['creating-digital-job-card', 'adding-labour-parts'],
    sections: [
      {
        heading: 'Assigning a Technician',
        body: "Open the job card. In the header, click the technician field and select from the list of active team members. Technicians see this job appear in their personal workspace immediately.",
        tipNote: 'Only one technician can be assigned per job at a time. If multiple people need to work on the same vehicle, use the Notes section to coordinate.',
      },
      {
        heading: 'Assigning a Bay',
        body: "Next to the technician field, select a workshop bay from the dropdown. This marks the bay as occupied and prevents double-booking. The bay selection shows which bays are currently free.",
      },
      {
        heading: 'Success',
        body: 'The job card header updates to show the assigned technician\'s name and bay number. The workshop calendar also reflects the bay allocation.',
      },
    ],
  },
  {
    id: 'art-010',
    slug: 'adding-labour-parts',
    title: 'Adding Labour and Parts',
    summary: 'How to record labour time and parts used on a job card — the building blocks of your invoice.',
    category: 'workshop-job-cards',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/jobs',
    searchKeywords: ['labour', 'labour timer', 'parts', 'add parts', 'job parts', 'time tracking'],
    readingTimeMinutes: 4,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['creating-digital-job-card', 'creating-an-estimate'],
    sections: [
      {
        heading: 'Recording Labour Time',
        body: 'Technicians use the labour timer on the job card. Click "Start Timer" when beginning work. The timer runs until stopped, recording actual time spent. You can also add manual labour entries with a description and time.',
        tipNote: 'The labour timer automatically pauses if the technician starts another timer on a different job. Only one timer can be active per technician.',
      },
      {
        heading: 'Adding Parts to the Job',
        body: "In the 'Parts' section of the job card, click 'Add Part'. Search your catalogue by part number, name, or barcode. Enter the quantity used and the system pulls the current selling price from your parts database. Parts are deducted from stock automatically.",
        warningNote: 'Adding parts to a job reduces your stock levels. If stock falls below the reorder level, you\'ll see a low-stock warning.',
      },
      {
        heading: 'Success',
        body: 'Labour entries and parts appear on the job card with their costs. These are automatically totalled and will flow through to any estimate or invoice created from this job.',
      },
    ],
  },
  {
    id: 'art-011',
    slug: 'completing-a-job',
    title: 'Completing a Job',
    summary: 'How to mark a job as complete — final checks, customer notification, and preparing the invoice.',
    category: 'workshop-job-cards',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/jobs',
    searchKeywords: ['complete', 'finish', 'job done', 'close job', 'completed'],
    readingTimeMinutes: 2,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['creating-digital-job-card', 'raising-an-invoice'],
    sections: [
      {
        heading: 'Before You Complete',
        body: 'Before marking a job complete, verify: all tasks are done, all parts are recorded, labour time is correct, any inspection findings are resolved, and the technician has added final notes.',
      },
      {
        heading: 'Step 1: Mark as Complete',
        body: "On the job card, click 'Complete Job'. The system checks that all required fields are filled — if anything is missing, you'll see a warning.",
      },
      {
        heading: 'Step 2: Confirm',
        body: 'Review the summary: total labour, parts used, and any findings. Confirm to mark the job complete. The status changes to "Completed" and the bay is freed.',
      },
      {
        heading: 'Success',
        body: 'The job is now complete. The vehicle is ready for collection. From here, you can create an invoice directly from the job data.',
      },
    ],
  },

  // — ESTIMATES & APPROVALS ———————————————————————————
  {
    id: 'art-012',
    slug: 'creating-an-estimate',
    title: 'Creating an Estimate',
    summary: 'How to create an estimate or quote from job findings and send it for customer approval.',
    category: 'estimates-approvals',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/quotes/new',
    searchKeywords: ['estimate', 'quote', 'send quote', 'create quote', 'approval', 'customer approval'],
    readingTimeMinutes: 4,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['requesting-customer-approval', 'completing-a-job'],
    sections: [
      {
        heading: 'Purpose',
        body: 'Estimates (quotes) let you send a professional breakdown of work and costs to your customer before starting the job. Customers can approve or decline online through a secure link.',
      },
      {
        heading: 'Step 1: Navigate to Quotes',
        body: "From the left sidebar, click 'Quotes'. Then click 'New Quote' to open the quote builder.",
      },
      {
        heading: 'Step 2: Select Customer and Vehicle',
        body: 'Search for the customer and select their vehicle. If there\'s an active job card for this vehicle, you can import labour and parts directly from the job.',
      },
      {
        heading: 'Step 3: Add Line Items',
        body: 'Add labour lines (description, hours, rate) and parts lines (select from catalogue, quantity, price). You can also add free-text items for anything not in your catalogue. The system calculates VAT automatically based on your settings.',
      },
      {
        heading: 'Step 4: Review and Send',
        body: "Review the quote total including VAT. Add any notes for the customer. Click 'Send Quote' — the customer receives an email with a secure link to view, approve, or decline.",
        tipNote: 'You can save a quote as a draft and come back to it later. Drafts are not visible to the customer.',
      },
      {
        heading: 'Success',
        body: "The quote appears in your quotes list with status 'Sent'. You'll see whether the customer has viewed it, and receive a notification when they respond.",
      },
    ],
  },
  {
    id: 'art-013',
    slug: 'requesting-customer-approval',
    title: 'Requesting Customer Approval',
    summary: 'How the customer approval flow works — what the customer sees and how to handle their response.',
    category: 'estimates-approvals',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/quotes',
    searchKeywords: ['approval', 'approve', 'decline', 'customer response', 'quote response'],
    readingTimeMinutes: 3,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['creating-an-estimate', 'completing-a-job'],
    sections: [
      {
        heading: 'What the Customer Sees',
        body: 'The customer receives an email with a secure link. The link opens a page showing: the garage name, the quote details, all line items with prices, the total including VAT, any notes you added, and Accept/Decline buttons. No login is required — the link itself is the security token.',
      },
      {
        heading: 'When the Customer Approves',
        body: 'The quote status changes to "Approved" and you receive an in-app notification. The approved quote can be converted directly into a job card or an invoice.',
      },
      {
        heading: 'When the Customer Declines',
        body: 'The quote status changes to "Declined". You can view the quote and decide whether to create a revised quote or discuss with the customer.',
      },
      {
        heading: 'No Response',
        body: "If the customer hasn't responded after a reasonable time, you can resend the quote email from the quote detail page. The original link remains valid.",
      },
    ],
  },

  // — INVOICES & PAYMENTS ———————————————————————————
  {
    id: 'art-014',
    slug: 'raising-an-invoice',
    title: 'Raising an Invoice',
    summary: 'How to create an invoice — from a job card, from a quote, or from scratch.',
    category: 'invoices-payments',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/invoices/new',
    searchKeywords: ['invoice', 'bill', 'create invoice', 'raise invoice', 'charge'],
    readingTimeMinutes: 3,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['recording-payment', 'completing-a-job'],
    sections: [
      {
        heading: 'Creating from a Job',
        body: "The fastest way: open the completed job card and click 'Create Invoice'. All labour and parts from the job are automatically added as line items. The system generates an invoice number (format: INV-YYYY-NNNNNN).",
      },
      {
        heading: 'Creating from a Quote',
        body: "Open an approved quote and click 'Convert to Invoice'. All approved line items are copied across. This is ideal when the customer has approved the estimate and you've completed the work.",
      },
      {
        heading: 'Creating from Scratch',
        body: "From the Invoices page, click 'New Invoice'. Select the customer, add line items manually, and save. The system calculates VAT based on your garage settings and each line item's VAT treatment.",
      },
      {
        heading: 'Sending the Invoice',
        body: "After creating the invoice, click 'Send to Customer'. The customer receives an email with a secure link to view and pay the invoice online if you have Stripe payments enabled.",
      },
      {
        heading: 'Success',
        body: 'The invoice appears in your invoices list. You can track its status — Draft, Sent, Partially Paid, or Paid.',
      },
    ],
  },
  {
    id: 'art-015',
    slug: 'recording-payment',
    title: 'Recording Payment',
    summary: 'How to record a payment against an invoice — cash, card, bank transfer, or cheque.',
    category: 'invoices-payments',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/payments',
    searchKeywords: ['payment', 'record payment', 'paid', 'receive money', 'cash', 'card payment'],
    readingTimeMinutes: 2,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['raising-an-invoice'],
    sections: [
      {
        heading: 'Recording a Manual Payment',
        body: "Open the invoice and click 'Record Payment'. Enter the amount, payment method (cash, card, bank transfer, or cheque), and optionally a reference number. Click 'Save'.",
      },
      {
        heading: 'Online Payments',
        body: 'If you have Stripe connected, customers can pay online through the invoice link. These payments are recorded automatically — no manual entry needed. The payment appears in your Payments dashboard with the Stripe transaction ID.',
      },
      {
        heading: 'Partial Payments',
        body: 'You can record multiple payments against one invoice. Each payment reduces the outstanding balance. The invoice status changes to "Partially Paid" until the full amount is received.',
      },
      {
        heading: 'Success',
        body: 'The invoice status updates to "Paid" (or "Partially Paid" for partial payments). The payment appears in your Payments dashboard and financial reports.',
      },
    ],
  },

  // — PARTS & STOCK ————————————————————————————————
  {
    id: 'art-016',
    slug: 'adding-stock-item',
    title: 'Adding a Stock Item',
    summary: 'How to add a new part or consumable to your stock catalogue.',
    category: 'parts-stock',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/parts/catalogue',
    searchKeywords: ['stock', 'part', 'add part', 'inventory', 'catalogue', 'new part'],
    readingTimeMinutes: 3,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['adjusting-stock-safely'],
    sections: [
      {
        heading: 'Step 1: Open the Catalogue',
        body: "Navigate to 'Parts & Stock' in the sidebar, then 'Catalogue'. This shows all parts in your inventory.",
      },
      {
        heading: 'Step 2: Add New Part',
        body: "Click 'Add Part'. Enter the SKU/part number, name, description, manufacturer, and optionally the barcode. Set the cost price (what you pay) and selling price (what you charge).",
      },
      {
        heading: 'Step 3: Set Stock Levels',
        body: 'Enter the initial quantity on hand, the reorder level (when to order more), and optionally a bin location. You can link the part to a supplier if you have suppliers set up.',
      },
      {
        heading: 'Step 4: Save',
        body: "Click 'Save'. The part now appears in your catalogue and is available to add to job cards and purchase orders.",
      },
      {
        heading: 'Success',
        body: 'The new part appears in your catalogue with the quantity you entered. You can now use it on job cards, and it will appear in stock reports.',
      },
    ],
  },
  {
    id: 'art-017',
    slug: 'adjusting-stock-safely',
    title: 'Adjusting Stock Safely',
    summary: 'How to correct stock levels — stocktakes, adjustments, and understanding stock movements.',
    category: 'parts-stock',
    intendedRoles: ['owner', 'manager'],
    featureRoute: '/dashboard/parts/stock',
    searchKeywords: ['stock', 'adjust', 'stocktake', 'inventory', 'count', 'correction'],
    readingTimeMinutes: 2,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['adding-stock-item'],
    sections: [
      {
        heading: 'Stock Movements',
        body: 'Every change to stock quantity is recorded as a stock movement. Movements are created automatically when parts are used on jobs, received from purchase orders, or manually adjusted.',
      },
      {
        heading: 'Making an Adjustment',
        body: "From the Stock page, find the part and click 'Adjust'. Enter the new correct quantity. The system calculates the adjustment (+ or -) and records it as a stock movement with a reason.",
        warningNote: 'Stock adjustments affect your inventory valuation. Only owners and managers can make manual adjustments. Always add a clear reason — it appears in the audit trail.',
      },
      {
        heading: 'Stocktake',
        body: 'We recommend doing a full stocktake periodically. Count your physical stock, compare it to the system quantities, and make adjustments where needed. The Stock Report in the Reports section can help with this.',
      },
    ],
  },

  // — IMPORTS ————————————————————————————————————
  {
    id: 'art-018',
    slug: 'importing-existing-data',
    title: 'Importing Existing Data',
    summary: 'How to import customers, vehicles, suppliers and stock from CSV files using the secure import centre.',
    category: 'imports-integrations',
    intendedRoles: ['owner', 'manager'],
    featureRoute: '/dashboard/settings/data-import',
    searchKeywords: ['import', 'CSV', 'data import', 'migrate', 'upload', 'spreadsheet'],
    readingTimeMinutes: 5,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['adding-first-customer', 'adding-stock-item'],
    sections: [
      {
        heading: 'Accessing the Import Centre',
        body: 'Navigate to Settings → Data Import. Only garage owners and managers can access this area.',
      },
      {
        heading: 'Download a Template',
        body: 'Before importing, download the CSV template for the type of data you want to import — Customers, Vehicles, Suppliers, or Stock. Each template includes the correct column headings and an example row.',
      },
      {
        heading: 'Prepare Your File',
        body: "Fill in your data following the template structure. Remove the example row before uploading. Make sure dates are in a consistent format and text fields don't contain commas that would break the CSV structure. Maximum file size is 10MB.",
        warningNote: 'Never include passwords, card details, or sensitive personal information in import files. The import centre is designed for customer and vehicle data only.',
      },
      {
        heading: 'Upload and Map Columns',
        body: 'Upload your CSV file. The system parses it and shows you a column mapping screen where you match each source column to the correct GarageFlow field. Required fields are marked — you must map these before proceeding.',
      },
      {
        heading: 'Review and Validate',
        body: 'After mapping, the system validates every row and shows errors, warnings, and potential duplicates. Review each issue — you can change the action for each row (create, link to existing, update, or skip).',
      },
      {
        heading: 'Commit the Import',
        body: "Once all errors are resolved, review the dry-run summary showing exactly what will happen. Check the confirmation box and click 'Commit Import'. The data is imported into your live garage records.",
      },
      {
        heading: 'Success',
        body: 'Imported records appear in your Customers, Vehicles, Suppliers, or Stock pages. The import batch is recorded with full audit history.',
      },
    ],
  },

  // — REMINDERS ——————————————————————————————————
  {
    id: 'art-019',
    slug: 'configuring-customer-reminders',
    title: 'Configuring Customer Reminders',
    summary: 'How to set up automatic MOT, service, and custom reminders so customers are contacted at the right time.',
    category: 'customer-comms',
    intendedRoles: ['owner', 'manager'],
    featureRoute: '/dashboard/reminders',
    searchKeywords: ['reminder', 'MOT', 'service reminder', 'automated reminder', 'customer reminder'],
    readingTimeMinutes: 3,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['getting-help-from-garageflow'],
    sections: [
      {
        heading: 'Purpose',
        body: 'Reminders help you retain customers by automatically contacting them when their MOT, service, or other vehicle maintenance is due. This increases repeat business and helps customers keep their vehicles roadworthy.',
      },
      {
        heading: 'Step 1: Open Reminders',
        body: "Navigate to 'Reminders' in the left sidebar. You'll see your active reminder rules and a calendar view of upcoming reminders.",
      },
      {
        heading: 'Step 2: Create a Rule',
        body: "Click 'New Reminder Rule'. Choose the type — MOT, Service, or Custom. Set how many days before the due date the reminder should be sent. Select whether to send by email, SMS, or both.",
      },
      {
        heading: 'Step 3: Assign to Vehicles',
        body: 'The rule applies to all vehicles that have the relevant date set (MOT due date, service due date, or a custom date field). Ensure your vehicles have these dates populated — without them, reminders cannot trigger.',
        tipNote: 'You can create multiple reminder rules for the same type — for example, a 30-day reminder, a 14-day reminder, and a 7-day reminder before an MOT expires.',
      },
      {
        heading: 'Success',
        body: 'The reminder rule is active. When a vehicle\'s due date approaches within the configured window, the system automatically queues a communication. You can see scheduled reminders on the Reminders Calendar.',
        warningNote: 'Reminders only work if the vehicle has the relevant date field filled. Check your vehicles list to make sure MOT and service dates are up to date.',
      },
    ],
  },

  // — HELP & SUPPORT ——————————————————————————————
  {
    id: 'art-020',
    slug: 'getting-help-from-garageflow',
    title: 'Getting Help from GarageFlow',
    summary: 'How to find answers, contact support, send feedback, and get the most out of your GarageFlow subscription.',
    category: 'getting-started',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/help',
    searchKeywords: ['help', 'support', 'contact', 'feedback', 'problem', 'assistance', 'get help'],
    readingTimeMinutes: 2,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['protecting-account-access'],
    sections: [
      {
        heading: 'Help Centre',
        body: 'The in-app Help Centre (this page) is your first stop. Search for articles, browse by category, or follow guided tours for common tasks. The Help Centre is accessible from the sidebar or by clicking the help icon in the navigation bar.',
      },
      {
        heading: 'Send Feedback',
        body: "Use the 'Send Feedback' button in the bottom-right corner of the app. Choose whether you're reporting a problem, suggesting an idea, sharing usability feedback, or praising something that works well. Founding Garage members receive priority attention.",
      },
      {
        heading: 'Contact Support',
        body: "If you can't find an answer in the Help Centre, select 'I need help' when submitting feedback. This routes your message to the GarageFlow support team. Include as much detail as possible about what you were trying to do, what happened, and what you expected.",
        warningNote: 'Do not include customer names, vehicle registrations, payment details or passwords in feedback or support messages. Our team may ask you for specific details through a secure channel if needed.',
      },
      {
        heading: 'Founding Garage Support',
        body: 'As a Founding Garage, you have access to priority support and direct input into the product roadmap. Your feedback shapes future GarageFlow features.',
      },
    ],
  },

  // — ACCOUNT & SECURITY —————————————————————————————
  {
    id: 'art-021',
    slug: 'protecting-account-access',
    title: 'Protecting Account Access',
    summary: 'Best practices for keeping your GarageFlow account secure — passwords, staff access, and what to do if something goes wrong.',
    category: 'account-security',
    intendedRoles: ['owner', 'manager', 'staff'],
    featureRoute: '/dashboard/settings',
    searchKeywords: ['security', 'password', 'account', 'protect', 'login', 'access', 'safe'],
    readingTimeMinutes: 3,
    status: 'published',
    version: 1,
    lastReviewed: '2026-08-01',
    relatedSlugs: ['understanding-staff-permissions', 'getting-help-from-garageflow'],
    sections: [
      {
        heading: 'Strong Passwords',
        body: 'Use a unique password for GarageFlow — not one you use elsewhere. A good password is at least 12 characters, includes letters, numbers, and symbols, and is not based on garage names or personal information.',
      },
      {
        heading: 'Staff Access',
        body: 'Only invite people who genuinely need access. Assign the minimum role they need — not everyone needs to be a manager. Regularly review your team list and remove or suspend people who no longer need access.',
        tipNote: 'Use the Read-only role for external accountants or stakeholders who need to see reports but should not make changes.',
      },
      {
        heading: 'What to Do If Something Is Wrong',
        body: "If you suspect unauthorised access, immediately change your password from the Settings page. Remove or suspend any staff accounts you don't recognise. Contact GarageFlow support immediately through the Help Centre.",
      },
      {
        heading: 'Sign Out When Done',
        body: 'Always sign out of GarageFlow when using a shared or public computer. The sign-out option is in the user menu at the top-right of the screen.',
      },
    ],
  },
];

// — SEARCH HELPER ————————————————————————————————————

export function searchHelpArticles(query: string, limit: number = 20): HelpArticle[] {
  if (!query || query.trim().length < 2) return [];

  const terms = query.toLowerCase().trim().split(/\s+/);

  const scored = HELP_ARTICLES
    .filter(a => a.status === 'published')
    .map(article => {
      let score = 0;
      const titleLower = article.title.toLowerCase();
      const summaryLower = article.summary.toLowerCase();
      const keywordsLower = article.searchKeywords.map(k => k.toLowerCase());

      for (const term of terms) {
        // Title match (highest weight)
        if (titleLower.includes(term)) score += 10;
        // Exact keyword match
        if (keywordsLower.some(k => k === term)) score += 8;
        // Summary match
        if (summaryLower.includes(term)) score += 5;
        // Partial keyword match
        if (keywordsLower.some(k => k.includes(term) || term.includes(k))) score += 3;
        // Content match
        for (const section of article.sections) {
          if (section.heading.toLowerCase().includes(term)) score += 4;
          if (section.body.toLowerCase().includes(term)) score += 2;
        }
      }

      // Bonus for shorter articles (more likely to be exactly what they want)
      score += Math.max(0, 5 - article.readingTimeMinutes);

      return { article, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ article }) => article);

  return scored;
}

export function getHelpArticleBySlug(slug: string): HelpArticle | undefined {
  return HELP_ARTICLES.find(a => a.slug === slug && a.status === 'published');
}

export function getHelpArticlesByCategory(category: string): HelpArticle[] {
  return HELP_ARTICLES.filter(a => a.category === category && a.status === 'published');
}

export function getSuggestedArticlesForRoute(route: string, limit: number = 4): HelpArticle[] {
  return HELP_ARTICLES
    .filter(a => a.status === 'published' && a.featureRoute === route)
    .slice(0, limit);
}