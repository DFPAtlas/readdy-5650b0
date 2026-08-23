import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

const stockItems = [
  { part: 'Oil filter — Bosch F026407149', supplier: 'FPS', stock: 12, location: 'A-03', reorder: 5, status: 'In stock', variant: 'positive' as const },
  { part: 'Brake pads — Brembo P85123', supplier: 'FPS', stock: 3, location: 'B-07', reorder: 4, status: 'Low stock', variant: 'warning' as const },
  { part: 'Pollen filter — Mann CU25007', supplier: 'Alliance', stock: 8, location: 'A-11', reorder: 3, status: 'In stock', variant: 'positive' as const },
  { part: 'Sump plug washer — Genuine', supplier: 'TCS', stock: 47, location: 'C-02', reorder: 20, status: 'In stock', variant: 'positive' as const },
  { part: 'Brake disc — Brembo 09.C569.11', supplier: 'FPS', stock: 0, location: 'B-08', reorder: 2, status: 'Out of stock', variant: 'negative' as const },
  { part: 'Air filter — Mahle LX3807', supplier: 'Alliance', stock: 5, location: 'A-07', reorder: 4, status: 'In stock', variant: 'positive' as const },
  { part: 'Screen wash 5L — QX', supplier: 'TCS', stock: 15, location: 'D-01', reorder: 8, status: 'In stock', variant: 'positive' as const },
];

const poSummary = [
  { po: 'PO-0482', supplier: 'FPS', items: 4, total: '£312.40', status: 'Awaiting delivery', variant: 'warning' as const },
  { po: 'PO-0481', supplier: 'Alliance', items: 2, total: '£89.60', status: 'Delivered', variant: 'positive' as const },
  { po: 'PO-0480', supplier: 'TCS', items: 6, total: '£156.20', status: 'Part received', variant: 'warning' as const },
];

export default function PartsStockHero() {
  return (
    <section className="relative w-full overflow-hidden bg-background-50">
      <div className="absolute inset-0 bg-gradient-to-br from-secondary-50/30 via-background-50 to-accent-50/20" />
      <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600 bg-accent-50 px-3 py-1 rounded-full mb-5">
              Parts, stock and suppliers
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
              Know exactly what you have in stock and what needs ordering.
            </h1>
            <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-lg leading-relaxed">
              Track parts inventory across stock locations, manage suppliers, create purchase
              orders and connect parts usage directly to workshop jobs — all from one workspace.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Link to="/founding-application">
                <Button variant="primary" size="lg">
                  Apply for Founding Access
                </Button>
              </Link>
              <Link to="/demo">
                <Button variant="outline" size="lg">
                  Book a Demo
                </Button>
              </Link>
            </div>
            <p className="mt-5 text-xs text-foreground-500">
              Parts and stock features available on eligible GarageFlow plans.
            </p>
          </div>

          <div className="flex-1 w-full max-w-2xl">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                    Parts &amp; Stock
                  </span>
                  <span className="text-[10px] text-background-400 bg-background-700 px-1.5 py-0.5 rounded">
                    Thu 8 Aug · 10:42
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-background-400">47 parts</span>
                  <span className="text-[10px] text-background-400">3 POs open</span>
                  <span className="text-[10px] text-background-400">6 suppliers</span>
                </div>
              </div>

              <div className="p-4">
                <div className="bg-background-100 rounded-lg p-2.5 mb-3 flex items-center gap-2">
                  <div className="w-7 h-7 flex items-center justify-center rounded-md bg-background-200 text-foreground-400">
                    <i className="ri-search-line text-sm" aria-hidden="true"></i>
                  </div>
                  <input
                    type="text"
                    readOnly
                    value="Brake pads"
                    className="flex-1 bg-transparent text-xs text-foreground-500 outline-none cursor-default"
                    aria-label="Search parts — illustrative"
                    tabIndex={-1}
                  />
                  <span className="text-[10px] text-foreground-400 font-mono">3 results</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-background-200">
                        <th className="text-left px-2.5 py-2 font-semibold text-foreground-500 uppercase tracking-wider">Part</th>
                        <th className="text-left px-2.5 py-2 font-semibold text-foreground-500 uppercase tracking-wider">Supplier</th>
                        <th className="text-center px-2.5 py-2 font-semibold text-foreground-500 uppercase tracking-wider">Stock</th>
                        <th className="text-left px-2.5 py-2 font-semibold text-foreground-500 uppercase tracking-wider">Location</th>
                        <th className="text-center px-2.5 py-2 font-semibold text-foreground-500 uppercase tracking-wider">Reorder</th>
                        <th className="text-left px-2.5 py-2 font-semibold text-foreground-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stockItems.map((item) => (
                        <tr key={item.part} className="border-b border-background-100 hover:bg-background-100/50 transition-colors">
                          <td className="px-2.5 py-2.5 text-foreground-800 font-medium max-w-[200px] truncate">{item.part}</td>
                          <td className="px-2.5 py-2.5 text-foreground-600">{item.supplier}</td>
                          <td className="px-2.5 py-2.5 text-center">
                            <span className={`font-bold font-mono ${item.stock === 0 ? 'text-accent-600' : item.stock <= item.reorder ? 'text-accent-600' : 'text-foreground-800'}`}>
                              {item.stock}
                            </span>
                          </td>
                          <td className="px-2.5 py-2.5 text-foreground-500 font-mono text-[11px]">{item.location}</td>
                          <td className="px-2.5 py-2.5 text-center text-foreground-500">{item.reorder}</td>
                          <td className="px-2.5 py-2.5">
                            <StatusBadge label={item.status} size="sm" variant={item.variant} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 border-t border-background-200 pt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[11px] font-semibold text-foreground-500 uppercase tracking-wider">Open purchase orders</span>
                    <span className="text-[10px] text-accent-600 bg-accent-50 px-1.5 py-0.5 rounded-full font-semibold">3</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {poSummary.map((po) => (
                      <div key={po.po} className="bg-background-100 rounded-lg p-2.5">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[11px] font-bold text-foreground-800">{po.po}</span>
                          <StatusBadge label={po.status} size="sm" variant={po.variant} />
                        </div>
                        <p className="text-[10px] text-foreground-500 mb-0.5">{po.supplier}</p>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-foreground-600">{po.items} items</span>
                          <span className="font-semibold text-foreground-800">{po.total}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Product interface preview — illustrative data only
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