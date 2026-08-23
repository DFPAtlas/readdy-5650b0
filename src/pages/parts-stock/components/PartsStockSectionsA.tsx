const partsWorkflowSteps = [
  { step: 1, icon: 'ri-calendar-check-line', title: 'Job created', desc: 'A workshop job is opened with the reported issue, vehicle and assigned technician.' },
  { step: 2, icon: 'ri-search-eye-line', title: 'Inspection completed', desc: 'The technician inspects the vehicle and identifies the parts required for the repair.' },
  { step: 3, icon: 'ri-shopping-cart-2-line', title: 'Parts requested', desc: 'Technician or service adviser adds required parts to the job card from the catalogue.' },
  { step: 4, icon: 'ri-checkbox-circle-line', title: 'Stock checked', desc: 'GarageFlow checks current stock levels. In-stock parts are reserved. Others are flagged for ordering.' },
  { step: 5, icon: 'ri-file-list-3-line', title: 'Purchase order raised', desc: 'A purchase order is created for out-of-stock parts with the preferred supplier. Delivery tracking begins.' },
  { step: 6, icon: 'ri-truck-line', title: 'Delivery received', desc: 'The delivery is booked in against the PO. Stock levels update automatically and parts are marked as received.' },
  { step: 7, icon: 'ri-tools-line', title: 'Parts allocated to job', desc: 'Parts are allocated to the job card. Stock levels decrease and the job cost is updated.' },
  { step: 8, icon: 'ri-file-copy-line', title: 'Invoice reflects usage', desc: 'The parts and labour used on the job flow directly into the invoice for an accurate customer charge.' },
];

const stockManagementFeatures = [
  { icon: 'ri-database-2-line', text: 'Central parts catalogue — one searchable record of parts, part numbers, suppliers and current pricing' },
  { icon: 'ri-map-pin-line', text: 'Stock locations — assign parts to bins, shelves or zones so staff can find what they need quickly' },
  { icon: 'ri-alert-line', text: 'Reorder levels — set minimum stock thresholds and see which parts need ordering before you run out' },
  { icon: 'ri-exchange-line', text: 'Stock movements — every addition, allocation, return and adjustment is recorded with a timestamp' },
  { icon: 'ri-links-line', text: 'Connected to jobs — parts allocated to workshop jobs show real-time stock impact and cost' },
  { icon: 'ri-file-list-3-line', text: 'Connected to purchase orders — out-of-stock parts flow directly into purchase order creation' },
  { icon: 'ri-line-chart-line', text: 'Usage reporting — understand which parts are used most and plan purchasing accordingly' },
  { icon: 'ri-price-tag-3-line', text: 'Supplier pricing — record cost and selling prices, supplier part numbers and preferred suppliers' },
];

const stockCardParts = [
  { partNo: 'P85123', name: 'Front brake pads — Brembo', supplier: 'FPS', cost: '£42.60', sale: '£68.00', stock: 3, location: 'B-07', reorder: 4, linked: 'Fits Golf Mk8, A3, Leon, Octavia' },
  { partNo: 'OL-5W30', name: 'Engine oil 5W-30 — 5L', supplier: 'Alliance', cost: '£18.40', sale: '£32.00', stock: 15, location: 'D-04', reorder: 6, linked: 'Synthetic — 504.00/507.00' },
  { partNo: 'OF-149', name: 'Oil filter — Bosch', supplier: 'FPS', cost: '£5.20', sale: '£9.50', stock: 12, location: 'A-03', reorder: 5, linked: 'Common — multiple applications' },
  { partNo: 'CU25007', name: 'Pollen filter — Mann', supplier: 'Alliance', cost: '£8.70', sale: '£16.00', stock: 8, location: 'A-11', reorder: 3, linked: 'Most VAG models' },
];

export function ConnectedPartsWorkflowSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Parts flow through the workshop, not around it
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            How parts move from the job card through stock checking, ordering and delivery back to the workshop bay.
          </p>
        </div>

        <div className="hidden lg:block">
          <div className="relative">
            <div className="absolute top-7 left-[3%] right-[3%] h-0.5 bg-background-200" aria-hidden="true" />
            <div className="grid grid-cols-8 gap-1.5 relative">
              {partsWorkflowSteps.map((step) => (
                <div key={step.step} className="flex flex-col items-center text-center relative z-10">
                  <div className="w-14 h-14 flex items-center justify-center rounded-full bg-secondary-500 text-background-50 shadow-sm mb-2.5">
                    <i className={`${step.icon} text-lg`} aria-hidden="true"></i>
                  </div>
                  <div className="bg-background-50 border border-background-200 rounded-lg px-1.5 py-2 w-full">
                    <p className="text-[9px] font-bold text-foreground-400 uppercase tracking-wider mb-0.5">
                      Step {step.step}
                    </p>
                    <p className="text-[11px] font-semibold text-foreground-900 leading-tight mb-1">
                      {step.title}
                    </p>
                    <p className="text-[9px] text-foreground-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:hidden space-y-4">
          {partsWorkflowSteps.map((step) => (
            <div key={step.step} className="flex gap-4 p-4 bg-background-50 border border-background-200 rounded-lg">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-secondary-500 text-background-50 flex-shrink-0 shadow-sm">
                <span className="text-lg font-bold font-heading">{step.step}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground-900 mb-0.5">{step.title}</p>
                <p className="text-xs text-foreground-600 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-foreground-500 flex items-center justify-center gap-1.5">
          <i className="ri-information-line text-accent-500" aria-hidden="true"></i>
          GarageFlow records parts activity. Physical stock checking remains the responsibility of garage staff.
        </p>
      </div>
    </section>
  );
}

export function StockManagementSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            One digital record for every part you stock
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Replace spreadsheets and mental notes with a structured parts catalogue that keeps
            stock levels, locations, suppliers and pricing connected.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-5xl mx-auto">
          {stockManagementFeatures.map((feature, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5 hover:border-background-300 transition-colors">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50 text-secondary-600 mb-3">
                <i className={`${feature.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <p className="text-sm text-foreground-700 leading-relaxed">{feature.text}</p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-foreground-500 max-w-xl mx-auto">
          GarageFlow should help organise your parts information. Physical stock counts and
          supplier negotiations remain the responsibility of each garage.
        </p>
      </div>
    </section>
  );
}

export function DigitalStockCardSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Build a searchable parts catalogue
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              Add parts with supplier information, cost and selling prices, stock locations,
              reorder levels and vehicle compatibility — all searchable from the workshop floor.
            </p>

            <ul className="mt-6 space-y-2.5">
              {[
                { icon: 'ri-search-line', text: 'Search by part name, part number or supplier' },
                { icon: 'ri-price-tag-3-line', text: 'Store cost price, selling price and supplier part numbers' },
                { icon: 'ri-car-line', text: 'Link parts to compatible vehicle makes and models' },
                { icon: 'ri-stack-line', text: 'Track stock across multiple bins, shelves or zones' },
                { icon: 'ri-bar-chart-2-line', text: 'Set reorder levels and review usage history' },
                { icon: 'ri-file-list-3-line', text: 'See which jobs have used each part' },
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
                <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">Parts Catalogue</span>
                <span className="text-[10px] text-background-400">4 of 47 parts shown</span>
              </div>
              <div className="p-4">
                <div className="space-y-3">
                  {stockCardParts.map((part) => (
                    <div key={part.partNo} className="bg-background-100 rounded-lg p-3.5">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-sm font-semibold text-foreground-900">{part.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="font-mono text-[11px] text-foreground-400">{part.partNo}</span>
                            <span className="text-[10px] text-foreground-500">· {part.supplier}</span>
                          </div>
                        </div>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          part.stock <= part.reorder && part.stock > 0
                            ? 'bg-accent-50 text-accent-600'
                            : 'bg-primary-50 text-primary-600'
                        }`}>
                          {part.stock} in stock
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center mb-2">
                        <div className="bg-background-50 rounded-md py-1.5">
                          <p className="text-[10px] text-foreground-500">Cost</p>
                          <p className="text-xs font-bold text-foreground-800">{part.cost}</p>
                        </div>
                        <div className="bg-background-50 rounded-md py-1.5">
                          <p className="text-[10px] text-foreground-500">Sale</p>
                          <p className="text-xs font-bold text-foreground-800">{part.sale}</p>
                        </div>
                        <div className="bg-background-50 rounded-md py-1.5">
                          <p className="text-[10px] text-foreground-500">Location</p>
                          <p className="text-xs font-bold font-mono text-foreground-800">{part.location}</p>
                        </div>
                        <div className="bg-background-50 rounded-md py-1.5">
                          <p className="text-[10px] text-foreground-500">Reorder</p>
                          <p className="text-xs font-bold text-foreground-800">{part.reorder}</p>
                        </div>
                      </div>

                      <p className="text-[10px] text-foreground-500 italic">{part.linked}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative catalogue — not real parts data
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