import { useEffect, useState } from 'react';
import { membersAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, X, Loader2, UserCheck, UserX } from 'lucide-react';

const EMPTY = { name: '', email: '', phone: '', course: '', rollNo: '', isActive: true };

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

// ── Lifted OUTSIDE so React never remounts it on parent re-render ──
function MemberForm({ form, setForm, onSubmit, saving }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm text-slate-400 mb-1">Full Name *</label>
          <input
            className="input-dark"
            required
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Full name"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Email *</label>
          <input
            className="input-dark"
            type="email"
            required
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            placeholder="email@example.com"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Phone</label>
          <input
            className="input-dark"
            value={form.phone}
            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
            placeholder="Phone number"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Roll No *</label>
          <input
            className="input-dark"
            required
            value={form.rollNo}
            onChange={e => setForm(f => ({ ...f, rollNo: e.target.value }))}
            placeholder="CS001"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Course</label>
          <input
            className="input-dark"
            value={form.course}
            onChange={e => setForm(f => ({ ...f, course: e.target.value }))}
            placeholder="B.Sc CS"
          />
        </div>
        <div className="col-span-2 flex items-center gap-3">
          <label className="text-sm text-slate-400">Active Status</label>
          <button
            type="button"
            onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
            className={`relative w-11 h-6 rounded-full transition-colors ${form.isActive ? 'bg-indigo-600' : 'bg-slate-700'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.isActive ? 'translate-x-5' : ''}`} />
          </button>
          <span className={`text-xs font-medium ${form.isActive ? 'text-green-400' : 'text-slate-500'}`}>
            {form.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>
      <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
        {saving ? <Loader2 size={15} className="animate-spin" /> : null} Save Member
      </button>
    </form>
  );
}

export default function Members() {
  const [members, setMembers]   = useState([]);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [modal, setModal]       = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [selected, setSelected] = useState(null);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await membersAPI.getAll(search ? { search } : {});
      setMembers(res.data.members);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchMembers(); }, [search]);

  const openAdd    = () => { setForm(EMPTY); setModal('add'); };
  const openEdit   = (m) => {
    setSelected(m);
    setForm({ name: m.name, email: m.email, phone: m.phone || '', course: m.course || '', rollNo: m.rollNo, isActive: m.isActive });
    setModal('edit');
  };
  const openDelete = (m) => { setSelected(m); setModal('delete'); };

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await membersAPI.create(form);
      toast.success('Member added!'); setModal(null); fetchMembers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await membersAPI.update(selected._id, form);
      toast.success('Member updated!'); setModal(null); fetchMembers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await membersAPI.delete(selected._id);
      toast.success('Member deleted!'); setModal(null); fetchMembers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Members</h1>
          <p className="text-slate-400 text-sm mt-0.5">{members.length} registered members</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Member
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          className="input-dark pl-9"
          placeholder="Search name, email, roll number…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr><th>Member</th><th>Roll No</th><th>Course</th><th>Phone</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {members.length === 0
                  ? <tr><td colSpan={6} className="text-center text-slate-500 py-12">No members found</td></tr>
                  : members.map((m, i) => (
                    <tr key={m._id} className="slide-in-up" style={{ animationDelay: `${i * 40}ms` }}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm text-white flex-shrink-0"
                               style={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
                            {m.name[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white font-medium">{m.name}</p>
                            <p className="text-slate-500 text-xs">{m.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="font-mono text-xs text-slate-400">{m.rollNo}</td>
                      <td className="text-slate-300 text-sm">{m.course || '—'}</td>
                      <td className="text-slate-400 text-sm">{m.phone || '—'}</td>
                      <td>
                        <span className={`badge ${m.isActive ? 'badge-green' : 'badge-red'}`}>
                          {m.isActive
                            ? <><UserCheck size={10} className="mr-1 inline" />Active</>
                            : <><UserX size={10} className="mr-1 inline" />Inactive</>
                          }
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(m)} className="btn-ghost py-1.5 px-2.5 text-xs flex items-center gap-1">
                            <Edit2 size={12} /> Edit
                          </button>
                          <button onClick={() => openDelete(m)} className="btn-danger py-1.5 px-2.5 text-xs flex items-center gap-1">
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal === 'add' && (
        <Modal title="Add Member" onClose={() => setModal(null)}>
          <MemberForm form={form} setForm={setForm} onSubmit={handleAdd} saving={saving} />
        </Modal>
      )}
      {modal === 'edit' && (
        <Modal title="Edit Member" onClose={() => setModal(null)}>
          <MemberForm form={form} setForm={setForm} onSubmit={handleEdit} saving={saving} />
        </Modal>
      )}
      {modal === 'delete' && (
        <Modal title="Delete Member" onClose={() => setModal(null)}>
          <p className="text-slate-300 mb-6">
            Delete <strong className="text-white">{selected?.name}</strong>? This cannot be undone.
          </p>
          <div className="flex gap-3">
            <button onClick={handleDelete} disabled={saving} className="btn-danger flex items-center gap-2">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} Delete
            </button>
            <button onClick={() => setModal(null)} className="btn-ghost">Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
