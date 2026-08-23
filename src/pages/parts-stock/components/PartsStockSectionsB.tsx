import StatusBadge from '@/components/feature/StatusBadge';

const poLineItems = [
  { part: 'Brake discs — Brembo 09.C569.11', qty: 4, cost: '£28.90', total: '£115.60' },
  { part: 'Brake pads — Brembo P85123', qty: 3, cost: '£42.60', total: '£127.80' },
  { part: 'Oil filter — Bosch F026407149', qty: 10, cost: '£5.20', total: '£52.00' },
  { part: 'Sump plug — Genuine', qty: 5, cost: '£3.40', total: '£17.00' },
];

const poTimeline = [
  { date: '7 Aug 14:30', event: 'PO-0482 created by Dave M.', icon: 'ri-file-add-line' },
  { date: '7 Aug 14:35', event: 'Sent to FPS Distribution', icon: 'ri-send-plane-line' },
  { date: '7 Aug 15:10', event: 'FPS confirmed — delivery 8 Aug AM', icon: 'ri-check-line' },
  { date: '8 Aug 09:15', event: 'Delivery received — 14 items checked', icon: 'ri-truck-line' },
  { date: '8 Aug 09:30', event: 'Stock levels updated — PO marked received', icon: 'ri-check-double-line' },
];

const supplierCards = [
  { name: 'FPS Distribution', contact: 'Mark Henderson', phone: '—', leadTime: 'Next day', rating: 'Preferred', parts: 23, icon: 'ri-building-line' },
  { name: 'Alliance Automotive', contact: 'Julie Park', phone: '—', leadTime: 'Same day', rating: 'Preferred', parts: 15, icon: 'ri-building-2-line' },
  { name: 'TCS Automotive', contact: 'Raj Patel', phone: '—', leadTime: '2–3 days', rating: 'Standard', parts: 9, icon: 'ri-store-2-line' },
];

const lowStockAlerts = [
  { part: 'Brake discs — Brembo 09.C569.11', stock: 0, reorder: 2, supplier: 'FPS', urgency: 'Order now', variant: 'negative' as const },
  { part: 'Brake pads — Brembo P85123', stock: 3, reorder: 4, supplier: 'FPS', urgency: 'Order soon', variant: 'warning' as const },
  { part: 'Timing belt kit — Gates K015634XS', stock: 1, reorder: 2, supplier: 'Alliance', urgency: 'Order soon', variant: 'warning' as const },
  { part: 'Cabin filter — Mann CU26009', stock: 2, reorder: 4, supplier: 'Alliance', urgency: 'Review', variant: 'warning' as const },
];

const stockMovements = [
  { date: '8 Aug 10:42', part: 'Oil filter — Bosch', qty: -1, type: 'Allocated to J-1044', reference: 'J-1044', user: 'Ali K.' },
  { date: '8 Aug 10:15', part: 'Brake pads — Brembo', qty: -1, type: 'Allocated to J-1033', reference: 'J-1033', user: 'Dave M.' },
  { date: '8 Aug 09:30', part: 'Brake discs — Brembo', qty: +4, type: 'Delivery — PO-0482', reference: 'PO-0482', user: 'Dave M.' },
  { date: '8 Aug 09:30', part: 'Brake pads — Brembo', qty: +3, type: 'Delivery — PO-0482', reference: 'PO-0482', user: 'Dave M.' },
  { date: '8 Aug 09:30', part: 'Oil filter — Bosch', qty: +10, type: 'Delivery — PO-0482', reference: 'PO-0482', user: 'Dave M.' },
  { date: '7 Aug 16:20', part: 'Screen wash 5L', qty: -2, type: 'Allocated to J-1040', reference: 'J-1040', user: 'Pete W.' },
  { date: '7 Aug 14:00', part: 'Pollen filter — Mann', qty: -1, type: 'Allocated to J-1035', reference: 'J-1035', user: 'Pete W.' },
  { date: '7 Aug 11:45', part: 'Engine oil 5W-30', qty: -4, type: 'Stock adjustment', reference: 'ADJ-0017', user: 'Dave M.' },
];

const jobPartsUsage = [
  { job: 'J-1033', vehicle: 'AB20 CDE — Golf', parts: 2, cost: '£100.40', sale: '£166.00', status: 'Parts allocated' },
  { job: 'J-1035', vehicle: 'DS22 FTR — A4 Avant', parts: 3, cost: '£89.20', sale: '£142.00', status: 'Awaiting parts' },
  { job: 'J-1038', vehicle: 'LM70 GHB — XC60', parts: 1, cost: '£56.30', sale: '£95.00', status: 'On order' },
  { job: 'J-1044', vehicle: 'KN68 TRW — Qashqai', parts: 1, cost: '£5.20', sale: '£9.50', status: 'Parts allocated' },
];

export function PurchaseOrdersSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Create purchase orders without leaving the workshop
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              When stock runs low or a job needs a part not on the shelf, create a purchase order
              directly from the parts catalogue or job card. Track delivery and update stock
              automatically when it arrives.
            </p>

            <ul className="mt-6 space-y-2.5">
              {[
                { icon: 'ri-file-add-line', text: 'Create POs from the parts catalogue or directly from a job' },
                { icon: 'ri-building-line', text: 'Select the preferred supplier and their part number' },
                { icon: 'ri-truck-line', text: 'Track delivery status — sent, confirmed, part-received, delivered' },
                { icon: 'ri-check-double-line', text: 'Receive delivery and update stock levels in one step' },
                { icon: 'ri-history-line', text: 'Full PO history — every order and receipt recorded' },
                { icon: 'ri-bar-chart-2-line', text: 'Review supplier lead times and order patterns' },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-foreground-700">
                  <div className="w-7 h-7 flex items-center justify-center rounded-md bg-accent-50 text-accent-600 flex-shrink-0 mt-0.5">
                    <i className={`${item.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <span className="pt-0.5">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex-1 w-full max-w-xl">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">PO-0482</span>
                  <StatusBadge label="Received" size="sm" variant="positive" />
                </div>
                <span className="text-[10px] text-background-400">Supplier: FPS Distribution</span>
              </div>
              <div className="p-4">
                <table className="w-full text-xs mb-4">
                  <thead>
                    <tr className="border-b border-background-200">
                      <th className="text-left py-2 font-semibold text-foreground-500 uppercase tracking-wider">Part</th>
                      <th className="text-center py-2 font-semibold text-foreground-500 uppercase tracking-wider">Qty</th>
                      <th className="text-right py-2 font-semibold text-foreground-500 uppercase tracking-wider">Cost</th>
                      <th className="text-right py-2 font-semibold text-foreground-500 uppercase tracking-wider">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {poLineItems.map((item, i) => (
                      <tr key={i} className="border-b border-background-100">
                        <td className="py-2.5 text-foreground-700 max-w-[200px] truncate">{item.part}</td>
                        <td className="py-2.5 text-center text-foreground-600">{item.qty}</td>
                        <td className="py-2.5 text-right text-foreground-600 font-mono">{item.cost}</td>
                        <td className="py-2.5 text-right font-semibold text-foreground-800 font-mono">{item.total}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="py-2.5 text-right text-xs font-semibold text-foreground-900">PO total</td>
                      <td className="py-2.5 text-right text-xs font-bold text-foreground-950 font-mono">£312.40</td>
                    </tr>
                  </tfoot>
                </table>

                <div className="border-t border-background-200 pt-3">
                  <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-2">Activity log</p>
                  <div className="space-y-1.5">
                    {poTimeline.map((entry, i) => (
                      <div key={i} className="flex gap-2.5 items-start text-[10px]">
                        <span className="text-foreground-400 font-mono flex-shrink-0 w-[88px]">{entry.date}</span>
                        <div className="w-4 h-4 flex items-center justify-center rounded-full bg-secondary-50 text-secondary-500 flex-shrink-0">
                          <i className={`${entry.icon} text-[8px]`} aria-hidden="true"></i>
                        </div>
                        <span className="text-foreground-600">{entry.event}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative PO — not real purchase data
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SupplierManagementSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Keep supplier information where the team can find it
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Store supplier details, part numbers, lead times and pricing so staff can order
            confidently without hunting for catalogues or contact information.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
          {supplierCards.map((supplier) => (
            <div key={supplier.name} className="bg-background-50 border border-background-200 rounded-xl p-5 hover:border-background-300 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50 text-secondary-600">
                  <i className={`${supplier.icon} text-lg`} aria-hidden="true"></i>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground-900">{supplier.name}</p>
                  <p className="text-[11px] text-foreground-500">{supplier.contact}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-foreground-500">Lead time</span>
                  <span className="font-medium text-foreground-800">{supplier.leadTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-500">Rating</span>
                  <span className="font-medium text-foreground-800">{supplier.rating}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-500">Parts supplied</span>
                  <span className="font-medium text-foreground-800">{supplier.parts}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-foreground-500 max-w-xl mx-auto">
          GarageFlow stores the supplier information you provide. Supplier terms, pricing and
          availability remain the responsibility of each garage and its suppliers.
        </p>
      </div>
    </section>
  );
}

export function LowStockAndMovementsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            See what is low, what is moving and what is on order
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Stock alerts, movement history and job allocation tracking give the workshop a clear
            picture of parts activity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-foreground-900 px-4 py-3 flex items-center gap-2">
              <i className="ri-alert-line text-accent-400" aria-hidden="true"></i>
              <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">Low stock alerts</span>
              <span className="text-[10px] text-background-400 bg-background-700 px-1.5 py-0.5 rounded-full">4 items</span>
            </div>
            <div className="p-4 space-y-2.5">
              {lowStockAlerts.map((alert) => (
                <div key={alert.part} className="bg-background-100 rounded-lg p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground-800 truncate">{alert.part}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-foreground-500">{alert.supplier}</span>
                      <span className="text-[10px] text-foreground-400">· Reorder at {alert.reorder}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs font-bold font-mono ${
                      alert.stock === 0 ? 'text-red-600' : 'text-accent-600'
                    }`}>
                      {alert.stock === 0 ? '0' : alert.stock}
                    </span>
                    <StatusBadge label={alert.urgency} size="sm" variant={alert.variant} />
                  </div>
                </div>
              ))}

              <div className="mt-3 text-center">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                  <i className="ri-information-line"></i>
                  Illustrative alerts — not real stock data
                </span>
              </div>
            </div>
          </div>

          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">Recent stock movements</span>
              <span className="text-[10px] text-background-400">Today</span>
            </div>
            <div className="p-4">
              <div className="space-y-1.5">
                {stockMovements.map((move, i) => (
                  <div key={i} className="flex items-center gap-2.5 bg-background-100 rounded-md px-3 py-2 text-[11px]">
                    <span className="font-mono text-foreground-400 w-[72px] flex-shrink-0">{move.date.split(' ')[1]}</span>
                    <span className={`font-bold font-mono w-6 text-center flex-shrink-0 ${
                      move.qty > 0 ? 'text-emerald-600' : 'text-red-500'
                    }`}>
                      {move.qty > 0 ? `+${move.qty}` : move.qty}
                    </span>
                    <span className="text-foreground-700 truncate flex-1">{move.part}</span>
                    <span className="text-foreground-500 flex-shrink-0">{move.type}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 text-center">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                  <i className="ri-information-line"></i>
                  Illustrative movements — not real data
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function JobPartsAllocationSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Parts connected to jobs, right through to the invoice
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            When a technician adds a part to a job card, stock levels update, job costs are
            calculated and the invoice is accurate — without the office chasing missing information.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-foreground-900 px-4 py-3">
              <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">Parts allocated to active jobs</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-background-200">
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Job</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Vehicle</th>
                    <th className="text-center px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Parts</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Cost</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Sale</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {jobPartsUsage.map((job) => (
                    <tr key={job.job} className="border-b border-background-100 hover:bg-background-100/50 transition-colors">
                      <td className="px-4 py-2.5 font-mono font-bold text-foreground-800">{job.job}</td>
                      <td className="px-4 py-2.5 text-foreground-600">{job.vehicle}</td>
                      <td className="px-4 py-2.5 text-center text-foreground-600">{job.parts}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-foreground-700">{job.cost}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground-800">{job.sale}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge label={job.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 text-center border-t border-background-200">
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                <i className="ri-information-line"></i>
                Illustrative job-parts data — not real workshop records
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}