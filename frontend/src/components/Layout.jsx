import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, BookOpen, Users, Tag, ArrowLeftRight,
  AlertTriangle, LogOut, Menu, X, ChevronRight, Bell
} from 'lucide-react';

const nav = [
  { to: '/',          icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/books',     icon: BookOpen,        label: 'Books'        },
  { to: '/members',   icon: Users,           label: 'Members'      },
  { to: '/categories',icon: Tag,             label: 'Categories'   },
  { to: '/issues',    icon: ArrowLeftRight,  label: 'Issue / Return'},
  { to: '/overdue',   icon: AlertTriangle,   label: 'Overdue'      },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate          = useNavigate();
  const [open, setOpen]   = useState(true);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0f0f23' }}>

      {/* ── Sidebar ── */}
      <aside
        className="flex flex-col transition-all duration-300 ease-in-out flex-shrink-0"
        style={{
          width: open ? '240px' : '68px',
          background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
          borderRight: '1px solid rgba(99,102,241,0.15)',
        }}>

        {/* Logo row */}
        <div className="flex items-center justify-between px-4 py-5 border-b"
             style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
          {open && (
            <div className="flex items-center gap-2.5 slide-in-left">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                   style={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
                <BookOpen size={16} className="text-white" />
              </div>
              <span className="font-bold text-white text-base tracking-wide">LibraryOS</span>
            </div>
          )}
          {!open && (
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto"
                 style={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
              <BookOpen size={16} className="text-white" />
            </div>
          )}
          {open && (
            <button onClick={() => setOpen(false)}
                    className="text-slate-500 hover:text-slate-300 transition-colors">
              <X size={18} />
            </button>
          )}
        </div>

        {/* Toggle when collapsed */}
        {!open && (
          <button onClick={() => setOpen(true)}
                  className="mx-auto mt-3 text-slate-500 hover:text-slate-300 transition-colors">
            <Menu size={20} />
          </button>
        )}

        {/* Nav links */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                 ${isActive
                   ? 'text-white font-semibold'
                   : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`
              }
              style={({ isActive }) => isActive ? {
                background: 'linear-gradient(135deg,rgba(99,102,241,0.25),rgba(79,70,229,0.15))',
                boxShadow: '0 0 0 1px rgba(99,102,241,0.3)',
              } : {}}>
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'} />
                  {open && <span className="text-sm truncate">{label}</span>}
                  {open && isActive && <ChevronRight size={14} className="ml-auto text-indigo-400" />}
                  {/* Tooltip when collapsed */}
                  {!open && (
                    <div className="absolute left-full ml-3 px-2.5 py-1 rounded-lg text-xs font-medium
                                    text-white opacity-0 group-hover:opacity-100 pointer-events-none
                                    transition-opacity whitespace-nowrap z-50"
                         style={{ background: '#1a1a2e', border: '1px solid rgba(99,102,241,0.3)' }}>
                      {label}
                    </div>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User block */}
        <div className="p-3 border-t" style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
          <div className={`flex items-center gap-3 px-2 py-2 rounded-xl ${open ? '' : 'justify-center'}`}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm text-white"
                 style={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            {open && (
              <div className="flex-1 min-w-0 slide-in-left">
                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
              </div>
            )}
            {open && (
              <button onClick={handleLogout}
                      className="text-slate-500 hover:text-red-400 transition-colors" title="Logout">
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* Topbar */}
        <header className="flex items-center justify-between px-6 py-4 flex-shrink-0"
                style={{
                  background: 'rgba(26,26,46,0.8)',
                  backdropFilter: 'blur(12px)',
                  borderBottom: '1px solid rgba(99,102,241,0.12)',
                }}>
          <div className="flex items-center gap-3">
            {!open && (
              <button onClick={() => setOpen(true)} className="text-slate-400 hover:text-white transition-colors">
                <Menu size={20} />
              </button>
            )}
            <div>
              <h2 className="text-white font-semibold text-base">Library Management System</h2>
              <p className="text-xs text-slate-500">
                {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Bell button — placeholder for future notification feature */}
            <button
              className="relative w-9 h-9 rounded-xl glass flex items-center justify-center
                         text-slate-600 opacity-50 cursor-not-allowed"
              title="Notifications (coming soon)"
              aria-label="Notifications (coming soon)"
              disabled
            >
              <Bell size={16} />
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                   style={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm text-slate-300 font-medium">{user?.name}</span>
              <span className="badge badge-purple capitalize">{user?.role}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
