import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Edit3, FileUp, Plus, Sparkles, Trash2 } from 'lucide-react';
import { assessResume } from '../utils/aiAssessment';
import { deleteCandidate, listCandidates, listJobs, uploadResume, upsertApplication, upsertCandidate } from '../services/atsService';
import { useAuthStore } from '../store/authStore';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

const blankCandidate = { full_name: '', email: '', phone: '', linkedin_url: '', resume_url: '', notes: '' };

export default function Candidates() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((state) => state.profile);
  const activeCustomerId = useAuthStore((state) => state.activeCustomerId);
  const isAdmin = profile?.role === 'admin';
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const { data: candidates = [], isLoading } = useQuery({ queryKey: ['candidates', activeCustomerId, isAdmin], queryFn: () => listCandidates(activeCustomerId, isAdmin), enabled: Boolean(activeCustomerId || isAdmin) });
  const { data: jobs = [] } = useQuery({ queryKey: ['jobs', activeCustomerId, isAdmin], queryFn: () => listJobs(activeCustomerId, isAdmin), enabled: Boolean(activeCustomerId || isAdmin) });
  const filtered = useMemo(() => candidates.filter((candidate) => candidate.full_name.toLowerCase().includes(search.toLowerCase())), [candidates, search]);
  const saveMutation = useMutation({
    mutationFn: (payload) => upsertCandidate({ ...payload, customer_id: payload.customer_id || activeCustomerId }),
    onSuccess: () => {
      toast.success('Candidate saved');
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
    },
    onError: (error) => toast.error(error.message),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteCandidate,
    onSuccess: () => {
      toast.success('Candidate deleted');
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
    },
    onError: (error) => toast.error(error.message),
  });
  const linkMutation = useMutation({
    mutationFn: upsertApplication,
    onSuccess: () => {
      toast.success('Candidate added to job');
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-black text-ink">Candidates</h2>
          <p className="text-sm text-slate-500">Track candidates, resumes, notes, and AI summaries.</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing(blankCandidate)} disabled={!activeCustomerId && !isAdmin}><Plus size={16} />Add candidate</button>
      </div>
      <input className="field max-w-md" placeholder="Search candidates" value={search} onChange={(event) => setSearch(event.target.value)} />

      {isLoading ? <p className="text-sm text-slate-500">Loading candidates...</p> : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((candidate) => (
            <article key={candidate.id} className="panel p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h3 className="text-lg font-bold text-ink">{candidate.full_name}</h3>
                  <p className="text-sm text-slate-500">{candidate.email} {candidate.phone ? `· ${candidate.phone}` : ''}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary px-3" onClick={() => setEditing(candidate)}><Edit3 size={15} />Edit</button>
                  <button className="btn-danger px-3" onClick={() => deleteMutation.mutate(candidate.id)}><Trash2 size={15} />Delete</button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm text-slate-600">{candidate.notes || 'No notes yet.'}</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <select className="field" defaultValue="" onChange={(event) => event.target.value && linkMutation.mutate({ job_id: event.target.value, candidate_id: candidate.id, stage: 'Applied' })}>
                  <option value="">Associate with job</option>
                  {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
                </select>
                {candidate.resume_url && <a className="btn-secondary" href={candidate.resume_url} target="_blank" rel="noreferrer">Resume</a>}
              </div>
            </article>
          ))}
          {!filtered.length && <EmptyState title="No candidates found" description="Add a candidate or adjust your search filter." />}
        </div>
      )}

      {editing && (
        <CandidateModal
          candidate={editing}
          activeCustomerId={activeCustomerId}
          jobs={jobs}
          saving={saveMutation.isPending}
          onClose={() => setEditing(null)}
          onSave={(payload) => saveMutation.mutate(payload)}
        />
      )}
    </div>
  );
}

function CandidateModal({ candidate, activeCustomerId, jobs, saving, onClose, onSave }) {
  const [form, setForm] = useState(candidate);
  const [resumeText, setResumeText] = useState(candidate.notes || '');
  const [jobId, setJobId] = useState(jobs[0]?.id || '');
  const [assessing, setAssessing] = useState(false);
  const selectedJob = jobs.find((job) => job.id === jobId);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const resumeUrl = await uploadResume({ customerId: activeCustomerId, file });
      setForm((current) => ({ ...current, resume_url: resumeUrl }));
      toast.success('Resume uploaded');
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function handleAssessment() {
    setAssessing(true);
    const result = await assessResume({ resumeText, jobTitle: selectedJob?.title || '' });
    setForm((current) => ({ ...current, notes: `${current.notes || ''}\n\nAI Assessment\n${result.summary}`.trim() }));
    setAssessing(false);
    toast.success('Assessment generated');
  }

  return (
    <Modal title={form.id ? 'Edit candidate' : 'Add candidate'} onClose={onClose}>
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">Full name</span><input className="field mt-1" value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} required /></label>
          <label className="block"><span className="label">Email</span><input className="field mt-1" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
          <label className="block"><span className="label">Phone</span><input className="field mt-1" value={form.phone || ''} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
          <label className="block"><span className="label">LinkedIn</span><input className="field mt-1" value={form.linkedin_url || ''} onChange={(event) => setForm({ ...form, linkedin_url: event.target.value })} /></label>
        </div>
        <label className="block"><span className="label">Notes</span><textarea className="field mt-1 min-h-28" value={form.notes || ''} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></label>
        <div className="rounded-lg border border-slate-200 p-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="btn-secondary cursor-pointer">
              <FileUp size={16} />Upload resume
              <input className="hidden" type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleFile} />
            </label>
            <select className="field" value={jobId} onChange={(event) => setJobId(event.target.value)}>
              {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
            </select>
          </div>
          <textarea className="field mt-3 min-h-24" placeholder="Paste resume text for AI assessment" value={resumeText} onChange={(event) => setResumeText(event.target.value)} />
          <button type="button" className="btn-secondary mt-3" onClick={handleAssessment} disabled={assessing || !resumeText.trim()}><Sparkles size={16} />{assessing ? 'Assessing...' : 'Generate AI assessment'}</button>
        </div>
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save candidate'}</button>
      </form>
    </Modal>
  );
}
