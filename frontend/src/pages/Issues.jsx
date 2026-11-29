import { useEffect, useState, useCallback } from 'react';
import { issuesAPI, booksAPI, membersAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, RotateCcw, X, Loader2, BookOpen, Filter } from 'lucide-react';

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function Issues() {
  const [issues,        setIssues]        = useState([]);
  // allIssuedIssues holds ALL issued records regardless of statusFilter,
  // so the Return modal always has the full list to pick from.
  const [allIssued,     setAllIssued]     = useState([]);
  const [books,         setBooks]         = useState([]);
  const [members,       setMembers]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [saving,        setSaving]        = useState(false);
  const [modal,         setModal]         = useState(null);
  const [statusFilter,  setStatusFilter]  = useState('');
  const [issueForm,     setIssueForm]     = useState({ bookId: '', memberId: '', dueDate: '' });
  const [returnIssueId, setReturnIssueId] = useState('');

  const fetchIssues = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await issuesAPI.getAll(params);
      setIssues(res.data.issues);
    } catch {
      toast.error('Failed to load issue records');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  // Separately fetch ALL currently-issued records for the Return modal dropdown.
  // This is independent of the display filter so the select always shows open issues.
  const fetchAllIssued = useCallback(async () => {
    try {
      const res = await issuesAPI.getAll({ status: 'issued' });
      setAllIssued(res.data.issues);
    } catch {
      // Non-critical — the Return modal will show an empty list at worst
    }
  }, []);

  useEffect(() => { fetchIssues(); }, [fetchIssues]);
  useEffect(() => { fetchAllIssued(); }, [fetchAllIssued]);

  // Fetch books as a reusable callback so availability counts can be
  // refreshed after an issue/return — previously fetched only once on mount.
  const fetchBooks = useCallback(async () => {
    try {
      const r = await booksAPI.getAll();
      setBooks(r.data.books);
    } catch {
      toast.error('Failed to load books');
    }
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  useEffect(() => {
    membersAPI.getAll()
      .then(r => setMembers(r.data.members))
      .catch(() => toast.error('Failed to load members'));
  }, []);

  const handleIssue = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await issuesAPI.issueBook(issueForm);
      toast.success('Book issued successfully!');
      setModal(null);
      setIssueForm({ bookId: '', memberId: '', dueDate: '' });
      fetchIssues();
      fetchAllIssued();
      fetchBooks();   // refresh "(X left)" counts in the Issue modal
    } catch (err) { toast.error(err.response?.data?.message || 'Error issuing book'); }
    finally { setSaving(false); }
  };

  const handleReturn = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const res = await issuesAPI.returnBook({ issueId: returnIssueId });
      // Show fine amount from the numeric `fine` field, not the string message
      const fineAmt = res.data.issue?.fine;
      toast.success(fineAmt > 0 ? `Book returned! Fine charged: $${fineAmt}` : 'Book returned! No fine.');
      setModal(null);
      setReturnIssueId('');
      fetchIssues();
      fetchAllIssued();
      fetchBooks();   // refresh availability counts after return
    } catch (err) { toast.error(err.response?.data?.message || 'Error returning book'); }
    finally { setSaving(false); }
  };

  // Default due date recalculated each time the modal opens (not memoized),
  // so it's always 14 days from today even after a long session.
  const getDefaultDue = () =>
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];

  const statusBadge = (s, isOverdue) => {
    if (isOverdue)        return <span className="badge badge-red">overdue</span>;
    if (s === 'returned') return <span className="badge badge-green">returned</span>;
    return <span className="badge badge-blue">issued</span>;
  };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Issue / Return</h1>
          <p className="text-slate-400 text-sm mt-0.5">{issues.length} records</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setIssueForm({ bookId: '', memberId: '', dueDate: getDefaultDue() }); setModal('issue'); }}
                  className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Issue Book
          </button>
          <button onClick={() => { setReturnIssueId(''); setModal('return'); }}
                  className="btn-ghost flex items-center gap-2">
            <RotateCcw size={15} /> Return Book
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Filter size={14} className="text-slate-500" />
        {['', 'issued', 'returned'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                    statusFilter === s ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white glass'
                  }`}>
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr><th>Book</th><th>Member</th><th>Issued</th><th>Due</th><th>Return Date</th><th>Fine</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {issues.length === 0
                  ? <tr><td colSpan={8} className="text-center text-slate-500 py-12">No records found</td></tr>
                  : issues.map((issue, i) => {
                    const book   = issue.bookId;
                    const member = issue.memberId;
                    return (
                      <tr key={issue._id} className="slide-in-up" style={{ animationDelay: `${i * 35}ms` }}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                                 style={{ background: 'rgba(99,102,241,0.15)' }}>
                              <BookOpen size={12} className="text-indigo-400" />
                            </div>
                            <div>
                              <p className="text-white text-sm">{book?.title}</p>
                              <p className="text-slate-500 text-xs">{book?.isbn}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <p className="text-slate-300 text-sm">{member?.name}</p>
                          <p className="text-slate-500 text-xs">{member?.rollNo}</p>
                        </td>
                        <td className="text-slate-400 text-sm">{new Date(issue.issueDate).toLocaleDateString()}</td>
                        <td className="text-slate-400 text-sm">{new Date(issue.dueDate).toLocaleDateString()}</td>
                        <td className="text-slate-400 text-sm">
                          {issue.returnDate
                            ? new Date(issue.returnDate).toLocaleDateString()
                            : <span className="text-slate-600">—</span>}
                        </td>
                        <td>
                          {issue.fine > 0
                            ? <span className="badge badge-red">${issue.fine}</span>
                            : <span className="text-slate-600 text-xs">—</span>}
                        </td>
                        <td>{statusBadge(issue.status, issue.isOverdue)}</td>
                        <td>
                          {issue.status === 'issued' && (
                            <button onClick={() => { setReturnIssueId(issue._id); setModal('return'); }}
                                    className="btn-ghost py-1.5 px-2.5 text-xs flex items-center gap-1">
                              <RotateCcw size={11} /> Return
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                }
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal === 'issue' && (
        <Modal title="Issue a Book" onClose={() => setModal(null)}>
          <form onSubmit={handleIssue} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Select Book *</label>
              <select className="input-dark" required value={issueForm.bookId}
                      onChange={e => setIssueForm({ ...issueForm, bookId: e.target.value })}>
                <option value="">Choose book</option>
                {books.filter(b => b.availableCopies > 0).map(b => (
                  <option key={b._id} value={b._id}>{b.title} — {b.author} ({b.availableCopies} left)</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Select Member *</label>
              <select className="input-dark" required value={issueForm.memberId}
                      onChange={e => setIssueForm({ ...issueForm, memberId: e.target.value })}>
                <option value="">Choose member</option>
                {members.filter(m => m.isActive).map(m => (
                  <option key={m._id} value={m._id}>{m.name} — {m.rollNo}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Due Date *</label>
              <input className="input-dark" type="date" required value={issueForm.dueDate}
                     min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                     onChange={e => setIssueForm({ ...issueForm, dueDate: e.target.value })} />
            </div>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Issue Book
            </button>
          </form>
        </Modal>
      )}

      {modal === 'return' && (
        <Modal title="Return a Book" onClose={() => setModal(null)}>
          <form onSubmit={handleReturn} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Select Issued Record *</label>
              <select className="input-dark" required value={returnIssueId}
                      onChange={e => setReturnIssueId(e.target.value)}>
                <option value="">Choose issue record</option>
                {/* Use allIssued (not filtered issues) so the list is always complete */}
                {allIssued.map(i => (
                  <option key={i._id} value={i._id}>
                    {i.bookId?.title} → {i.memberId?.name} (due {new Date(i.dueDate).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
            <div className="p-3 rounded-xl text-sm"
                 style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <p className="text-slate-300">Fine is calculated automatically based on the return date and your configured grace period.</p>
            </div>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />} Confirm Return
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
