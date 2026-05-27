import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Columns3, LayoutDashboard, LogOut, Settings, Shield, Users } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import CustomerSwitcher from '../components/CustomerSwitcher';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/jobs', label: 'Jobs', icon: BriefcaseBusiness },
  { to: '/candidates', label: 'Candidates', icon: Users },
  { to: '/kanban', label: 'Pipeline', icon: Columns3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const signOut = useAuthStore((state) => state.signOut);

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-mist">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-md bg-ink text-sm font-black text-white">TP</div>
          <div>
            <p className="text-sm font-bold text-ink">TalentPilot</p>
            <p className="text-xs text-slate-500">Mini ATS MVP</p>
          </div>
        </div>

        <nav className="space-y-1">
          {profile?.role === 'admin' && <NavItem to="/admin" label="Admin" icon={Shield} />}
          {navItems.map((item) => <NavItem key={item.to} {...item} />)}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">{profile?.role || 'workspace'}</p>
              <h1 className="text-xl font-bold text-ink">Recruiting workspace</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <CustomerSwitcher />
              <button className="btn-secondary px-3" onClick={handleLogout} title="Log out">
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto lg:hidden">
            {profile?.role === 'admin' && <MobileNavItem to="/admin" label="Admin" icon={Shield} />}
            {navItems.map((item) => <MobileNavItem key={item.to} {...item} />)}
          </nav>
        </header>
        <main className="px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function NavItem({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition ${
          isActive ? 'bg-teal-50 text-brand' : 'text-slate-600 hover:bg-slate-50 hover:text-ink'
        }`
      }
    >
      <Icon size={18} />
      {label}
    </NavLink>
  );
}

function MobileNavItem({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold ${
          isActive ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700'
        }`
      }
    >
      <Icon size={14} />
      {label}
    </NavLink>
  );
}
