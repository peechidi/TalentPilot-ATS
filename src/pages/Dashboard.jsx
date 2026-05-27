import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { listApplications, listCandidates, listJobs } from '../services/atsService';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';

export default function Dashboard() {
  const profile = useAuthStore((state) => state.profile);
  const activeCustomerId = useAuthStore((state) => state.activeCustomerId);
  const isAdmin = profile?.role === 'admin';
  const { data: jobs = [], isLoading: jobsLoading } = useQuery({ queryKey: ['jobs', activeCustomerId, isAdmin], queryFn: () => listJobs(activeCustomerId, isAdmin), enabled: Boolean(activeCustomerId || isAdmin) });
  const { data: candidates = [] } = useQuery({ queryKey: ['candidates', activeCustomerId, isAdmin], queryFn: () => listCandidates(activeCustomerId, isAdmin), enabled: Boolean(activeCustomerId || isAdmin) });
  const { data: applications = [] } = useQuery({ queryKey: ['applications', activeCustomerId, isAdmin], queryFn: () => listApplications(activeCustomerId, isAdmin), enabled: Boolean(activeCustomerId || isAdmin) });

  if (!activeCustomerId && !isAdmin) {
    return <EmptyState title="No customer workspace yet" description="Ask an admin to attach your user to a customer organization." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-black text-ink">Dashboard</h2>
          <p className="text-sm text-slate-500">Snapshot of active recruiting work.</p>
        </div>
        <Link className="btn-primary" to="/jobs"><Plus size={16} />New job</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Open jobs" value={jobs.filter((job) => job.status === 'open').length} helper={jobsLoading ? 'syncing' : 'live'} />
        <StatCard label="Candidates" value={candidates.length} helper="total" tone="coral" />
        <StatCard label="Applications" value={applications.length} helper="pipeline" tone="amber" />
      </div>

      <div className="panel overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="font-bold text-ink">Recent jobs</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {jobs.slice(0, 6).map((job) => (
            <div key={job.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-ink">{job.title}</p>
                <p className="text-sm text-slate-500">{job.location || 'Remote'} · {job.employment_type}</p>
              </div>
              <span className={`w-fit rounded-md px-2 py-1 text-xs font-bold ${job.status === 'open' ? 'bg-teal-50 text-brand' : 'bg-slate-100 text-slate-600'}`}>{job.status}</span>
            </div>
          ))}
          {!jobs.length && <EmptyState title="No jobs yet" description="Create the first role to start building a candidate pipeline." />}
        </div>
      </div>
    </div>
  );
}
