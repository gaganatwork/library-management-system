import { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';
import { AlertTriangle, BookOpen, Phone, Mail, Clock } from 'lucide-react';

export default function Overdue() {
  const [books, setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getOverdue()
      .then(r => setBooks(r.data.overdueBooks))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.15)' }}>
          <AlertTriangle size={20} className="text-red-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Overdue Books</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {books.length} book{books.length !== 1 ? 's' : ''} past due date
          </p>
        </div>
      </div>

      {/* Alert banner */}
      {books.length > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl"
             style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
          <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-red-300 text-sm">
            <strong>{books.length}</strong> book{books.length !== 1 ? 's are' : ' is'} overdue.
            Please contact the respective members for return.
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 rounded-full border-2 border-red-500 border-t-transparent animate-spin" /></div>
      ) : books.length === 0 ? (
        <div className="glass rounded-2xl flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
               style={{ background: 'rgba(34,197,94,0.1)' }}>
            <BookOpen size={28} className="text-green-400" />
          </div>
          <p className="text-xl font-semibold text-white mb-2">All clear!</p>
          <p className="text-slate-400">No overdue books at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {books.map((item, i) => {
            const book   = item.bookId;
            const member = item.memberId;
            return (
              <div key={item._id}
                   className="glass rounded-2xl p-5 card-hover slide-in-up"
                   style={{
                     animationDelay: `${i * 60}ms`,
                     borderLeft: '3px solid rgba(239,68,68,0.6)',
                   }}>
                <div className="flex items-start gap-4">
                  {/* Book icon */}
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                       style={{ background: 'rgba(239,68,68,0.12)' }}>
                    <BookOpen size={22} className="text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                      <p className="font-semibold text-white text-base">{book?.title}</p>
                      <span className="badge badge-red flex items-center gap-1">
                        <Clock size={10} /> {item.daysOverdue}d overdue
                      </span>
                    </div>
                    <p className="text-slate-500 text-xs mb-3">{book?.isbn} · {book?.author}</p>

                    {/* Member info */}
                    <div className="p-3 rounded-xl space-y-1.5" style={{ background: 'rgba(255,255,255,0.04)' }}>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs text-white flex-shrink-0"
                             style={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
                          {member?.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="text-white text-sm font-medium">{member?.name}</span>
                        <span className="badge badge-purple text-xs">Roll: {member?.rollNo}</span>
                      </div>
                      {member?.email && (
                        <div className="flex items-center gap-2 text-slate-400 text-xs">
                          <Mail size={11} /> {member.email}
                        </div>
                      )}
                      {member?.phone && (
                        <div className="flex items-center gap-2 text-slate-400 text-xs">
                          <Phone size={11} /> {member.phone}
                        </div>
                      )}
                    </div>

                    {/* Dates */}
                    <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                      <span>Issued: <span className="text-slate-400">{new Date(item.issueDate).toLocaleDateString()}</span></span>
                      <span>Due: <span className="text-red-400 font-medium">{new Date(item.dueDate).toLocaleDateString()}</span></span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
