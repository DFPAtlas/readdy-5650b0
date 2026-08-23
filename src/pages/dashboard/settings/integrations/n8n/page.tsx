import { Link } from 'react-router-dom';

const N8N_WORKFLOW_TEMPLATES = [
  {
    title: 'New Booking Notification',
    description: 'Send a notification to your team chat when a new booking is created in GarageFlow.',
    events: ['booking.created'],
    webhookUrl: 'https://your-n8n-server/webhook/garageflow-booking',
    steps: [
      'Create a Webhook trigger node in n8n with POST method',
      'Copy the webhook URL and register it in GarageFlow Webhooks',
      'Subscribe to the "booking.created" event',
      'Use the signing secret to verify incoming webhooks (see verification section below)',
      'Parse the JSON payload and extract customer name, vehicle registration, booking date',
      'Send a formatted message to Slack, Teams, or email',
    ],
  },
  {
    title: 'Job Status Automation',
    description: 'Update your internal systems when a job changes status in GarageFlow.',
    events: ['job.created', 'job.status_changed'],
    webhookUrl: 'https://your-n8n-server/webhook/garageflow-job-status',
    steps: [
      'Create a Webhook trigger node for "job.status_changed" events',
      'Register the webhook URL in GarageFlow with the signing secret',
      'Map job statuses to your internal workflow states',
      'Use n8n conditions to route based on status (e.g. completed → send invoice reminder)',
      'Update your CRM, accounting system, or dashboard accordingly',
    ],
  },
  {
    title: 'Paid Invoice Notification',
    description: 'Trigger actions when an invoice payment is confirmed.',
    events: ['invoice.paid'],
    webhookUrl: 'https://your-n8n-server/webhook/garageflow-invoice-paid',
    steps: [
      'Create a Webhook trigger for "invoice.paid" events',
      'Register the endpoint in GarageFlow Webhooks',
      'Parse the invoice number, amount, and customer details from the payload',
      'Send a confirmation email to the customer (if not done by GarageFlow)',
      'Update your accounting system or mark the job as ready for collection',
    ],
  },
  {
    title: 'Low Stock Alert',
    description: 'Get notified when parts drop below reorder level.',
    events: ['stock.low'],
    webhookUrl: 'https://your-n8n-server/webhook/garageflow-low-stock',
    steps: [
      'Create a Webhook trigger for "stock.low" events',
      'Register the endpoint in GarageFlow Webhooks',
      'Parse the part number, description, current stock level from the payload',
      'Send an email to your parts manager with reorder recommendations',
      'Optionally create a draft purchase order in your ERP system',
    ],
  },
  {
    title: 'Daily Workshop Summary',
    description: 'Receive a daily digest of workshop activity.',
    events: [],
    webhookUrl: 'N/A — uses GarageFlow API polling',
    steps: [
      'Create a Schedule trigger node set to run daily at your preferred time',
      'Add an HTTP Request node configured to call the GarageFlow API v1',
      'Use your GarageFlow API key (created in API Keys) as the X-GarageFlow-API-Key header',
      'Call GET /api/v1/bookings?date_from={{today}}&date_to={{today}} for today\'s bookings',
      'Call GET /api/v1/jobs?status=in_progress for active work',
      'Format and send the summary to your preferred channel',
    ],
  },
  {
    title: 'Xero Sync Failure Alert',
    description: 'Get alerted when accounting sync fails so you can reconcile manually.',
    events: [],
    webhookUrl: 'N/A — uses GarageFlow API polling',
    steps: [
      'Create a Schedule trigger node (hourly or daily depending on your sync frequency)',
      'Add an HTTP Request node with your GarageFlow API key',
      'Call the accounting sync health endpoint (see integration settings)',
      'Check for failed sync items or reconciliation issues',
      'If failures exist, send an alert via email, Slack, or Teams to your accountant',
      'Optionally trigger a manual reconciliation or retry',
    ],
  },
];

export default function N8NGuidePage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">n8n Automation</h1>
        <p className="text-sm text-foreground-600 mt-1">Connect GarageFlow to n8n for powerful workflow automation.</p>
      </div>

      {/* Setup guide */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-8">
        <h2 className="text-base font-semibold text-foreground-950 mb-4">Getting Started</h2>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-sm font-semibold text-primary-700">1</span>
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground-800">Create a Scoped API Key</h3>
              <p className="text-xs text-foreground-500 mt-0.5">
                Go to <Link to="/dashboard/settings/developers/api-keys" className="text-primary-600 hover:text-primary-700">API Keys</Link> and create a key with the scopes you need (e.g. bookings:read, jobs:read, invoices:read). Copy the key — you will only see it once.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-sm font-semibold text-primary-700">2</span>
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground-800">Register a Webhook Endpoint (for real-time events)</h3>
              <p className="text-xs text-foreground-500 mt-0.5">
                Go to <Link to="/dashboard/settings/developers/webhooks" className="text-primary-600 hover:text-primary-700">Webhooks</Link> and add your n8n webhook URL. GarageFlow will generate a signing secret — use it to verify incoming webhooks in your n8n workflow.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-sm font-semibold text-primary-700">3</span>
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground-800">Configure n8n</h3>
              <p className="text-xs text-foreground-500 mt-0.5">
                In your n8n instance, create a Webhook trigger node (for events) or HTTP Request node (for API polling). Use the GarageFlow API key as the <code className="bg-background-100 px-1 py-0.5 rounded text-[11px]">X-GarageFlow-API-Key</code> header.
              </p>
              <p className="text-xs text-foreground-400 mt-1">
                API base URL: <code className="bg-background-100 px-1 py-0.5 rounded text-[11px]">https://your-project.supabase.co/functions/v1/api-gateway/api/v1</code>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Signature verification */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-8">
        <h2 className="text-base font-semibold text-foreground-950 mb-3">Webhook Signature Verification</h2>
        <p className="text-xs text-foreground-600 mb-3">
          Every outbound webhook includes headers for verification. Use the signing secret to compute an HMAC-SHA256 signature and compare it.
        </p>
        <div className="bg-background-100 rounded-md p-4 font-mono text-xs text-foreground-700 overflow-x-auto">
          <pre>{`Headers sent with each webhook:
X-GarageFlow-Event-Id: <uuid>
X-GarageFlow-Event-Type: booking.created
X-GarageFlow-Timestamp: 1723392000
X-GarageFlow-Signature: t=1723392000,v1=<hmac-sha256>
X-GarageFlow-API-Version: v1

Signature algorithm (pseudo-code):
signed_payload = event_id + "." + timestamp + "." + raw_body
expected_signature = HMAC_SHA256(signing_secret, signed_payload)

Compare expected_signature to the v1= value in the signature header.
Reject if timestamps are more than 5 minutes old.
Reject duplicate event IDs (store processed IDs for replay protection).`}</pre>
        </div>
      </div>

      {/* Workflow templates */}
      <h2 className="text-base font-semibold text-foreground-950 mb-4">Example Workflows</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {N8N_WORKFLOW_TEMPLATES.map((tmpl) => (
          <div key={tmpl.title} className="rounded-lg border border-background-200 bg-background-50 p-5">
            <h3 className="font-semibold text-foreground-950 text-sm mb-1">{tmpl.title}</h3>
            <p className="text-xs text-foreground-500 mb-3">{tmpl.description}</p>
            {tmpl.events.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {tmpl.events.map((evt) => (
                  <span key={evt} className="px-1.5 py-0.5 text-[10px] rounded bg-accent-100 text-accent-700">{evt}</span>
                ))}
              </div>
            )}
            <div className="text-xs text-foreground-500">
              <span className="font-medium text-foreground-700">Webhook URL (placeholder):</span>
              <code className="block bg-background-100 px-2 py-1 rounded mt-1 text-[11px] break-all">{tmpl.webhookUrl}</code>
            </div>
            <details className="mt-3">
              <summary className="text-xs text-primary-600 cursor-pointer hover:text-primary-700 font-medium">Steps</summary>
              <ol className="mt-2 ml-4 space-y-1 text-xs text-foreground-600 list-decimal">
                {tmpl.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </details>
          </div>
        ))}
      </div>

      <div className="mt-8 p-5 rounded-lg border border-background-200 bg-background-50">
        <h3 className="text-sm font-semibold text-foreground-950 mb-2">Security Best Practices</h3>
        <ul className="space-y-1 text-xs text-foreground-600 list-disc list-inside">
          <li>Store your GarageFlow API key and signing secrets in n8n credentials, never in workflow JSON</li>
          <li>Rotate API keys and webhook secrets periodically</li>
          <li>Use the minimum required scopes for each key</li>
          <li>Always verify webhook signatures before processing payloads</li>
          <li>Implement idempotency — use the <code className="bg-background-100 px-1 rounded text-[11px]">X-Idempotency-Key</code> header for API writes</li>
          <li>Set up monitoring for failed webhook deliveries in the webhook logs</li>
        </ul>
      </div>
    </div>
  );
}