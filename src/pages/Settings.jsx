import { useAuthStore } from '../store/authStore';

export default function Settings() {
  const profile = useAuthStore((state) => state.profile);
  const memberships = useAuthStore((state) => state.memberships);

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-2xl font-black text-ink">Settings</h2>
        <p className="text-sm text-slate-500">Account and workspace details.</p>
      </div>
      <section className="panel p-5">
        <h3 className="font-bold text-ink">Profile</h3>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <Info label="Name" value={profile?.full_name || 'Not set'} />
          <Info label="Email" value={profile?.email || 'Not set'} />
          <Info label="Role" value={profile?.role || 'customer'} />
          <Info label="Workspaces" value={memberships.length || (profile?.role === 'admin' ? 'All customers' : 'None')} />
        </dl>
      </section>
      <section className="panel p-5">
        <h3 className="font-bold text-ink">Deployment checklist</h3>
        <div className="mt-4 grid gap-3 text-sm text-slate-600">
          <p>Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel.</p>
          {/* <p>Run the SQL in `supabase/schema.sql` in Supabase SQL Editor.</p>
          <p>Create Auth users using the sample credentials in the README, then confirm email if enabled.</p> */}
        </div>
      </section>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}
