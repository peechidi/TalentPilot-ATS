import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Building2, Plus } from 'lucide-react';
import { createCustomer, listCandidates, listCustomers, listJobs } from '../services/atsService';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const { data: customers = [] } = useQuery({ queryKey: ['customers'], queryFn: listCustomers });
  const { data: jobs = [] } = useQuery({ queryKey: ['jobs', null, true], queryFn: () => listJobs(null, true) });
  const { data: candidates = [] } = useQuery({ queryKey: ['candidates', null, true], queryFn: () => listCandidates(null, true) });
  const mutation = useMutation({
    mutationFn: () => createCustomer({ company_name: companyName }),
    onSuccess: () => {
      toast.success('Customer created');
      setCompanyName('');
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-black text-ink">Admin dashboard</h2>
          <p className="text-sm text-slate-500">Global view across customer workspaces.</p>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} />Create customer</button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Customers" value={customers.length} helper="tenants" />
        <StatCard label="Jobs" value={jobs.length} helper="all" tone="amber" />
        <StatCard label="Candidates" value={candidates.length} helper="all" tone="coral" />
      </div>

      <div className="panel overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="font-bold text-ink">Customer organizations</h3>
        </div>
        <div className="grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-3">
          {customers.map((customer) => (
            <div key={customer.id} className="rounded-lg border border-slate-200 p-4">
              <Building2 className="text-brand" size={20} />
              <p className="mt-3 font-bold text-ink">{customer.company_name}</p>
              <p className="mt-1 text-xs text-slate-500">Created {new Date(customer.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      </div>

      {open && (
        <Modal title="Create customer organization" onClose={() => setOpen(false)}>
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>
            <label className="block">
              <span className="label">Company name</span>
              <input className="field mt-1" value={companyName} onChange={(event) => setCompanyName(event.target.value)} required />
            </label>
            <button className="btn-primary" disabled={mutation.isPending}>Create customer</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
