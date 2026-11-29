import { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';
import { BookOpen, Users, ArrowLeftRight, AlertTriangle, DollarSign, BookCheck, BarChart3, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);

  return (
    <div className={`card-hover glass rounded-2xl p-5 transition-all duration-500 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
         style={{ transitionDelay: `${delay}ms`, border: `1px solid ${color}25` }}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
             style={{ background: `${color}20` }}>
          <Icon size={20} style={{ color }} />
        </div>
        {sub && <span className="text-xs text-slate-500 mt-1">{sub}</span>}
      </div>
      <p className="text-2xl font-bold text-white mb-1">{value ?? '—'}</p>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}

function RecentRow({ issue, index }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), index * 60); return () => clearTimeout(t); }, [index]);

  const book   = issue.bookId;
  const member = issue.memberId;
  const status = issue.status;

  const coverSrc = book?.coverImage
    ? `/${book.coverImage.replace(/\\/g, '/')}`
    : null;

  // Use isOverdue flag (computed by backend) to show the correct badge
  const badgeClass = status === 'returned'
    ? 'badge-green'
    : issue.isOverdue
      ? 'badge-red'
      : 'badge-blue';

  const badgeLabel = status === 'returned'
    ? 'returned'
    : issue.isOverdue
      ? 'overdue'
      : 'issued';

  return (
    <tr className={`transition-all duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <td>
        <div className="flex items-center gap-3">
          {coverSrc ? (
            <img
              src={coverSrc}
              alt={book?.title}
              className="rounded-lg object-cover flex-shrink-0"
              style={{ width: '36px', height: '48px' }}
              onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'flex'; }}
            />
          ) : null}
          <div
            className="rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ width: '36px', height: '48px', background: 'rgba(99,102,241,0.15)', display: coverSrc ? 'none' : 'flex' }}
          >
            <BookOpen size={16} className="text-indigo-400" />
          </div>
          <div>
            <p className="text-white text-sm font-medium leading-tight">{book?.title}</p>
            <p className="text-slate-500 text-xs mt-0.5">{book?.isbn}</p>
          </div>
        </div>
      </td>
      <td>
        <span className="text-slate-300">{member?.name}</span><br/>
        <span className="text-slate-500 text-xs">{member?.rollNo}</span>
      </td>
      <td>{new Date(issue.issueDate).toLocaleDateString()}</td>
      <td>{new Date(issue.dueDate).toLocaleDateString()}</td>
      <td><span className={`badge ${badgeClass}`}>{badgeLabel}</span></td>
    </tr>
  );
}

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [recent,  setRecent]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([dashboardAPI.getStats(), dashboardAPI.getRecentIssues()])
      .then(([statsResult, recentResult]) => {
        if (statsResult.status === 'fulfilled') {
          setStats(statsResult.value.data.stats);
        } else {
          toast.error('Failed to load dashboard stats');
        }
        if (recentResult.status === 'fulfilled') {
          setRecent(recentResult.value.data.recentIssues);
        } else {
          toast.error('Failed to load recent transactions');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = stats ? [
    { icon: BookOpen,       label: 'Total Books',        value: stats.totalBooks,          sub: stats.availablePercentage + ' available', color: '#6366f1' },
    { icon: BookCheck,      label: 'Available',          value: stats.availableBooksCount,  sub: stats.availablePercentage,               color: '#22c55e' },
    { icon: ArrowLeftRight, label: 'Currently Issued',   value: stats.issuedBooks,          sub: stats.issuedPercentage,                  color: '#f59e0b' },
    { icon: Users,          label: 'Active Members',     value: stats.totalMembers,         sub: '',                                      color: '#3b82f6' },
    { icon: AlertTriangle,  label: 'Overdue Returns',    value: stats.pendingReturns,        sub: stats.overduePercentage + ' of issued',  color: '#ef4444' },
    { icon: DollarSign,     label: 'Fine Collected',     value: stats.fineCollected,        sub: 'total',                                 color: '#a855f7' },
    { icon: BookCheck,      label: 'Total Returned',     value: stats.returnedBooks,        sub: '',                                      color: '#06b6d4' },
    { icon: BarChart3,      label: 'Total Transactions', value: stats.issuedBooks + stats.returnedBooks, sub: '', color: '#ec4899' },
  ] : [];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Overview of your library system</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((c, i) => <StatCard key={i} {...c} delay={i * 80} />)}
          </div>

          <div className="glass rounded-2xl overflow-hidden slide-in-up">
            <div className="flex items-center justify-between px-6 py-4 border-b"
                 style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-indigo-400" />
                <h3 className="text-white font-semibold">Recent Transactions</h3>
              </div>
              <Link to="/issues" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                View all →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr><th>Book</th><th>Member</th><th>Issued</th><th>Due</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {recent.length === 0
                    ? <tr><td colSpan={5} className="text-center text-slate-500 py-8">No transactions yet</td></tr>
                    : recent.map((r, i) => <RecentRow key={r._id} issue={r} index={i} />)
                  }
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
