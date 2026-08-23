import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { listStaff } from '@/lib/dataClient';
import type { User } from '@/types';
import Table from '@/components/feature/Table';
import Modal from '@/components/feature/Modal';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Button from '@/components/base/Button';
import Alert from '@/components/feature/Alert';
import { useToast } from '@/components/feature/Toast';
import { supabase } from '@/lib/supabase';

export default function StaffPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [staff, setStaff] = useState<User[] | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'manager' | 'staff'>('staff');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function refresh() {
    if (!user?.garageId) return;
    const data = await listStaff(user.garageId);
    setStaff(data);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.garageId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user?.garageId) return;
    setError(null);
    setSubmitting(true);
    try {
      await supabase.functions.invoke('invite-garage-member', {
        body: { garageId: user.garageId, name, email, role },
      });
      setName('');
      setEmail('');
      setRole('staff');
      setModalOpen(false);
      addToast('success', 'Staff member invited');
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Staff</h1>
          <p className="mt-1 text-sm text-foreground-500">Everyone with access to your garage.</p>
        </div>
        <Button variant="primary" leadingIcon="ri-user-add-line" onClick={() => setModalOpen(true)}>
          Invite staff
        </Button>
      </div>

      <Table
        loading={staff === null}
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'email', header: 'Email' },
          { key: 'role', header: 'Role' },
        ]}
        data={(staff ?? []).map((s) => ({
          name: s.name,
          email: s.email,
          role: <span className="capitalize">{s.role}</span>,
        }))}
        emptyTitle="No staff yet"
        emptyDescription="Invite your team to give them access to the workshop dashboard."
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Invite staff member">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <Alert variant="error">{error}</Alert>}
          <Input label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Select
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'manager' | 'staff')}
            options={[
              { value: 'staff', label: 'Staff' },
              { value: 'manager', label: 'Manager' },
            ]}
          />
          <Button type="submit" variant="primary" loading={submitting} className="w-full">
            Send invite
          </Button>
        </form>
      </Modal>
    </div>
  );
}
