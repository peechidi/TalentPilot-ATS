export default function StatCard({ label, value, helper, tone = 'brand' }) {
  const tones = {
    brand: 'bg-teal-50 text-brand',
    coral: 'bg-rose-50 text-coral',
    amber: 'bg-amber-50 text-amber',
    ink: 'bg-slate-100 text-ink',
  };

  return (
    <div className="panel p-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-3xl font-black text-ink">{value}</p>
        <span className={`rounded-md px-2 py-1 text-xs font-bold ${tones[tone]}`}>{helper}</span>
      </div>
    </div>
  );
}
