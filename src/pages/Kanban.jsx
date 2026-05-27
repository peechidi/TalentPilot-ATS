import { useMemo, useState } from 'react';
import { DndContext, PointerSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Sparkles } from 'lucide-react';
import { STAGES } from '../constants';
import { listApplications, listJobs, updateApplicationStage, upsertApplication } from '../services/atsService';
import { assessResume } from '../utils/aiAssessment';
import { useAuthStore } from '../store/authStore';
import EmptyState from '../components/EmptyState';

export default function Kanban() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((state) => state.profile);
  const activeCustomerId = useAuthStore((state) => state.activeCustomerId);
  const isAdmin = profile?.role === 'admin';
  const [jobFilter, setJobFilter] = useState('');
  const [candidateFilter, setCandidateFilter] = useState('');
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const { data: jobs = [] } = useQuery({ queryKey: ['jobs', activeCustomerId, isAdmin], queryFn: () => listJobs(activeCustomerId, isAdmin), enabled: Boolean(activeCustomerId || isAdmin) });
  const { data: applications = [], isLoading } = useQuery({ queryKey: ['applications', activeCustomerId, isAdmin], queryFn: () => listApplications(activeCustomerId, isAdmin), enabled: Boolean(activeCustomerId || isAdmin) });
  const filtered = useMemo(() => applications.filter((application) => {
    const matchesJob = !jobFilter || application.job_id === jobFilter;
    const matchesCandidate = !candidateFilter || application.candidates?.full_name?.toLowerCase().includes(candidateFilter.toLowerCase());
    return matchesJob && matchesCandidate;
  }), [applications, jobFilter, candidateFilter]);
  const grouped = useMemo(() => Object.fromEntries(STAGES.map((stage) => [stage, filtered.filter((application) => application.stage === stage)])), [filtered]);
  const stageMutation = useMutation({
    mutationFn: ({ id, stage }) => updateApplicationStage(id, stage),
    onMutate: async ({ id, stage }) => {
      await queryClient.cancelQueries({ queryKey: ['applications'] });
      const previous = queryClient.getQueryData(['applications', activeCustomerId, isAdmin]);
      queryClient.setQueryData(['applications', activeCustomerId, isAdmin], (current = []) => current.map((item) => item.id === id ? { ...item, stage } : item));
      return { previous };
    },
    onError: (error, _variables, context) => {
      toast.error(error.message);
      queryClient.setQueryData(['applications', activeCustomerId, isAdmin], context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['applications'] }),
  });
  const aiMutation = useMutation({
    mutationFn: async (application) => {
      const result = await assessResume({
        resumeText: application.candidates?.full_name + '\n' + (application.candidates?.email || ''),
        jobTitle: application.jobs?.title || '',
      });
      return upsertApplication({ id: application.id, ai_score: result.score, ai_summary: result.summary });
    },
    onSuccess: () => {
      toast.success('AI assessment saved');
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
    onError: (error) => toast.error(error.message),
  });

  function handleDragEnd(event) {
    const applicationId = event.active?.id;
    const overId = event.over?.id;
    const overApplication = applications.find((item) => item.id === overId);
    const newStage = STAGES.includes(overId) ? overId : overApplication?.stage;
    if (!applicationId || !STAGES.includes(newStage)) return;
    const application = applications.find((item) => item.id === applicationId);
    if (application && application.stage !== newStage) stageMutation.mutate({ id: applicationId, stage: newStage });
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-black text-ink">Recruiting pipeline</h2>
        <p className="text-sm text-slate-500">Drag candidates between hiring stages.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <select className="field" value={jobFilter} onChange={(event) => setJobFilter(event.target.value)}>
          <option value="">All jobs</option>
          {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
        </select>
        <input className="field" placeholder="Filter by candidate name" value={candidateFilter} onChange={(event) => setCandidateFilter(event.target.value)} />
      </div>

      {isLoading ? <p className="text-sm text-slate-500">Loading pipeline...</p> : filtered.length ? (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="grid min-h-[540px] gap-4 overflow-x-auto pb-4 lg:grid-cols-3 2xl:grid-cols-6">
            {STAGES.map((stage) => (
              <StageColumn key={stage} stage={stage} applications={grouped[stage]} onAssess={(application) => aiMutation.mutate(application)} />
            ))}
          </div>
        </DndContext>
      ) : (
        <EmptyState title="No applications yet" description="Associate candidates with jobs from the Candidates page to populate the board." />
      )}
    </div>
  );
}

function StageColumn({ stage, applications, onAssess }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <div ref={setNodeRef} className={`min-w-72 rounded-lg border p-3 transition ${isOver ? 'border-brand bg-teal-50' : 'border-slate-200 bg-slate-50'}`}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-black text-ink">{stage}</h3>
        <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-slate-500">{applications.length}</span>
      </div>
      <SortableContext items={applications.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {applications.map((application) => (
            <ApplicationCard key={application.id} application={application} onAssess={() => onAssess(application)} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

function ApplicationCard({ application, onAssess }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: application.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <article ref={setNodeRef} style={style} {...attributes} {...listeners} className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${isDragging ? 'opacity-70' : ''}`}>
      <p className="font-bold text-ink">{application.candidates?.full_name}</p>
      <p className="mt-1 text-xs text-slate-500">{application.jobs?.title}</p>
      {application.ai_score && (
        <div className="mt-3 rounded-md bg-teal-50 p-2 text-xs text-teal-900">
          <strong>{application.ai_score}/100</strong>
          <p className="mt-1 line-clamp-3 whitespace-pre-line">{application.ai_summary}</p>
        </div>
      )}
      <button className="btn-secondary mt-3 w-full px-3 py-1.5 text-xs" onClick={onAssess} type="button">
        <Sparkles size={14} />Assess
      </button>
    </article>
  );
}
