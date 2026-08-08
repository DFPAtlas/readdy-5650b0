import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getSupplier, listSupplierParts, listParts } from '@/lib/dataClient';
import type { Supplier, SupplierPart as SupPart, Part } from '@/types';

export default function SupplierDetail() {
  const { supplierId } = useParams<{ supplierId: string }>();
  const { user } = useAuth();
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [supParts, setSupParts] = useState<SupPart[]>([]);
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.garageId || !supplierId) return;
    (async () => {
      try {
        const [s, sp, p] = await Promise.all([
          getSupplier(user.garageId!, supplierId), listSupplierParts(user.garageId!, supplierId), listParts(user.garageId!),
        ]);
        setSupplier(s); setSupParts(sp); setParts(p);
      } catch (e) { /* */ }
      setLoading(false);
    })();
  }, [user?.garageId, supplierId]);

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;
  if (!supplier) return <div className="text-center py-12"><p className="text-foreground-500">Supplier not found</p><Link to="/dashboard/parts/suppliers" className="text-primary-600 text-sm mt-2 inline-block">Back to Suppliers</Link></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard/parts/suppliers" className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-100"><i className="ri-arrow-left-line text-foreground-600"></i></Link>
        <div>
          <h1 className="text-xl font-bold text-foreground-950 font-heading">{supplier.name}</h1>
          <p className="text-xs text-foreground-500">{supplier.accountNumber && `Acc: ${supplier.accountNumber}`}{supplier.paymentTermsDays && ` · Terms: ${supplier.paymentTermsDays} days`}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h3 className="text-xs font-semibold text-foreground-500 uppercase mb-2">Contact</h3>
          {supplier.contactName && <p className="text-sm text-foreground-900 font-medium">{supplier.contactName}</p>}
          {supplier.email && <p className="text-sm text-foreground-600 flex items-center gap-1 mt-1"><i className="ri-mail-line"></i> {supplier.email}</p>}
          {supplier.phone && <p className="text-sm text-foreground-600 flex items-center gap-1"><i className="ri-phone-line"></i> {supplier.phone}</p>}
          {!supplier.contactName && !supplier.email && !supplier.phone && <p className="text-sm text-foreground-400">No contact info</p>}
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h3 className="text-xs font-semibold text-foreground-500 uppercase mb-2">Address</h3>
          {supplier.city ? (
            <div className="text-sm text-foreground-600">
              {supplier.addressLine1 && <p>{supplier.addressLine1}</p>}
              {supplier.addressLine2 && <p>{supplier.addressLine2}</p>}
              <p>{supplier.city}{supplier.postcode ? `, ${supplier.postcode}` : ''}</p>
              {supplier.country && <p>{supplier.country}</p>}
            </div>
          ) : <p className="text-sm text-foreground-400">No address</p>}
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h3 className="text-xs font-semibold text-foreground-500 uppercase mb-2">Delivery</h3>
          {supplier.deliveryNotes ? <p className="text-sm text-foreground-600">{supplier.deliveryNotes}</p> : <p className="text-sm text-foreground-400">No delivery notes</p>}
          {supplier.website && <a href={supplier.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 flex items-center gap-1 mt-2"><i className="ri-global-line"></i> Website</a>}
        </div>
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-foreground-700 mb-4">Supplier Parts ({supParts.length})</h3>
        {supParts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-background-200"><tr><th className="text-left px-3 py-2 text-foreground-600">Supplier Part #</th><th className="text-left px-3 py-2 text-foreground-600">Part</th><th className="text-right px-3 py-2 text-foreground-600">Last Cost</th><th className="text-right px-3 py-2 text-foreground-600">Delivery</th></tr></thead>
              <tbody className="divide-y divide-background-100">
                {supParts.map(sp => {
                  const p = parts.find(part => part.id === sp.partId);
                  return (
                    <tr key={sp.id} className="hover:bg-background-50">
                      <td className="px-3 py-2.5 font-mono text-xs text-foreground-600">{sp.supplierPartNumber}</td>
                      <td className="px-3 py-2.5">
                        {p ? <Link to={`/dashboard/parts/${p.id}`} className="text-foreground-900 hover:text-primary-600">{p.name}</Link> : <span className="text-foreground-400">Unknown part</span>}
                        {sp.isPreferred && <span className="text-xs px-1.5 py-0.5 rounded-full bg-accent-100 text-accent-700 ml-2">Preferred</span>}
                      </td>
                      <td className="px-3 py-2.5 text-right">£{(sp.lastCostMinor / 100).toFixed(2)}</td>
                      <td className="px-3 py-2.5 text-right text-foreground-600">{sp.standardDeliveryDays ? `${sp.standardDeliveryDays}d` : '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-foreground-400 py-4 text-center">No supplier parts linked</p>}
      </div>
    </div>
  );
}