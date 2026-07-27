import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { listCustomers, createCustomer } from '@/lib/dataClient';
import type { Customer } from '@/types';
import Table from '@/components/feature/Table';
import Modal from '@/components/feature/Modal';
import Input from '@/components/base/Input';
import Button from '@/components/base/Button';
import { useToast } from '@/components/feature/Toast';

export default function CustomersPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function refresh() {
    if (!user?.garageId) return;
    const data = await listCustomers(user.garageId);
    setCustomers(data);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.garageId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user?.garageId) return;
    setSubmitting(true);
    try {
      await createCustomer(user.garageId, { name, email: email || undefined, phone: phone || undefined });
      setName('');
      setEmail('');
      setPhone('');
      setModalOpen(false);
      addToast('success', 'Customer added');
      refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Customers</h1>
          <p className="mt-1 text-sm text-foreground-500">Everyone your garage has on file.</p>
        </div>
        <Button variant="primary" leadingIcon="ri-add-line" onClick={() => setModalOpen(true)}>
          Add customer
        </Button>
      </div>

      <Table
        loading={customers === null}
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'email', header: 'Email' },
          { key: 'phone', header: 'Phone' },
        ]}
        data={(customers ?? []).map((c) => ({
          name: c.name,
          email: c.email || '—',
          phone: c.phone || '—',
        }))}
        emptyTitle="No customers yet"
        emptyDescription="Add your first customer to start booking jobs and tracking vehicles."
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add customer">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Button type="submit" variant="primary" loading={submitting} className="w-full">
            Add customer
          </Button>
        </form>
      </Modal>
    </div>
  );
}
