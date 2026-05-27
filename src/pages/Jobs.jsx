import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { EMPLOYMENT_TYPES, JOB_STATUSES } from '../constants';
import { deleteJob, listJobs, upsertJob } from '../services/atsService';
import { useAuthStore } from '../store/authStore';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

const blankJob = { title: '', description: '', location: '', employment_type: 'Full-time', status: 'open' };

export default function Jobs() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);
  const activeCustomerId = useAuthStore((state) => state.activeCustomerId);
  const isAdmin = profile?.role === 'admin';
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const { data: jobs = [], isLoading } = useQuery({ queryKey: ['jobs', activeCustomerId, isAdmin], queryFn: () => listJobs(activeCustomerId, isAdmin), enabled: Boolean(activeCustomerId || isAdmin) });
  const filteredJobs = useMemo(() => jobs.filter((job) => job.title.toLowerCase().includes(search.toLowerCase())), [jobs, search]);
  const saveMutation = useMutation({
    mutationFn: (payload) => upsertJob({ ...payload, customer_id: payload.customer_id || activeCustomerId, created_by: payload.created_by || user.id }),
    onSuccess: () => {
      toast.success('Job saved');
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
    onError: (error) => toast.error(error.message),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteJob,
    onSuccess: () => {
      toast.success('Job deleted');
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-black text-ink">Jobs</h2>
          <p className="text-sm text-slate-500">Create and manage open roles.</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing(blankJob)} disabled={!activeCustomerId && !isAdmin}><Plus size={16} />New job</button>
      </div>

      <input className="field max-w-md" placeholder="Search jobs" value={search} onChange={(event) => setSearch(event.target.value)} />

      {isLoading ? <p className="text-sm text-slate-500">Loading jobs...</p> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredJobs.map((job) => (
            <article key={job.id} className="panel p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-ink">{job.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{job.location || 'Remote'} · {job.employment_type}</p>
                </div>
                <span className={`rounded-md px-2 py-1 text-xs font-bold ${job.status === 'open' ? 'bg-teal-50 text-brand' : 'bg-slate-100 text-slate-600'}`}>{job.status}</span>
              </div>
              <p className="mt-4 line-clamp-3 text-sm text-slate-600">{job.description || 'No description yet.'}</p>
              <div className="mt-5 flex gap-2">
                <button className="btn-secondary px-3" onClick={() => setEditing(job)}><Edit3 size={15} />Edit</button>
                <button className="btn-danger px-3" onClick={() => deleteMutation.mutate(job.id)}><Trash2 size={15} />Delete</button>
              </div>
            </article>
          ))}
          {!filteredJobs.length && <EmptyState title="No jobs found" description="Create a job or adjust your search filter." />}
        </div>
      )}

      {editing && (
        <JobModal
          job={editing}
          saving={saveMutation.isPending}
          onClose={() => setEditing(null)}
          onSave={(payload) => saveMutation.mutate(payload)}
        />
      )}
    </div>
  );
}

function JobModal({ job, saving, onClose, onSave }) {
  const [form, setForm] = useState(job);
  return (
    <Modal title={form.id ? 'Edit job' : 'Create job'} onClose={onClose}>
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
        <label className="block"><span className="label">Title</span><input className="field mt-1" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">Location</span><input className="field mt-1" value={form.location || ''} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
          <label className="block"><span className="label">Employment type</span><select className="field mt-1" value={form.employment_type} onChange={(event) => setForm({ ...form, employment_type: event.target.value })}>{EMPLOYMENT_TYPES.map((type) => <option key={type}>{type}</option>)}</select></label>
        </div>
        <label className="block"><span className="label">Status</span><select className="field mt-1" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{JOB_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
        <label className="block"><span className="label">Description</span><textarea className="field mt-1 min-h-32" value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save job'}</button>
      </form>
    </Modal>
  );
}
