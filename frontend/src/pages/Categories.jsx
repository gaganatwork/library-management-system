import { useEffect, useState } from 'react';
import { categoriesAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X, Tag, Loader2 } from 'lucide-react';

const EMPTY  = { name: '', description: '' };

// 10 distinct colours for category cards
const PALETTE = [
  '#6366f1', '#22c55e', '#f59e0b', '#3b82f6', '#ef4444',
  '#a855f7', '#06b6d4', '#ec4899', '#84cc16', '#f97316',
];

/**
 * Derive a stable colour from a MongoDB ObjectId string.
 * Uses a simple sum of char codes so the same category always
 * gets the same colour regardless of sort order.
 */
function stableColor(id = '') {
  const sum = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return PALETTE[sum % PALETTE.length];
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: '420px' }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CatForm({ form, setForm, onSubmit, saving }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-slate-400 mb-1">Category Name *</label>
        <input className="input-dark" required value={form.name}
               onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Science Fiction" />
      </div>
      <div>
        <label className="block text-sm text-slate-400 mb-1">Description</label>
        <textarea className="input-dark resize-none" rows={3} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Short description…" />
      </div>
      <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
        {saving ? <Loader2 size={14} className="animate-spin" /> : null} Save Category
      </button>
    </form>
  );
}

export default function Categories() {
  const [cats,     setCats]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [modal,    setModal]    = useState(null);
  const [form,     setForm]     = useState(EMPTY);
  const [selected, setSelected] = useState(null);

  const fetchCats = async () => {
    setLoading(true);
    try {
      const r = await categoriesAPI.getAll();
      setCats(r.data.categories);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCats(); }, []);

  const openAdd  = ()  => { setForm(EMPTY); setModal('add'); };
  const openEdit = (c) => { setSelected(c); setForm({ name: c.name, description: c.description || '' }); setModal('edit'); };
  const openDel  = (c) => { setSelected(c); setModal('delete'); };

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await categoriesAPI.create(form);
      toast.success('Category added!'); setModal(null); fetchCats();
    } catch (err) { toast.error(err.response?.data?.message || 'Error adding category'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await categoriesAPI.update(selected._id, form);
      toast.success('Category updated!'); setModal(null); fetchCats();
    } catch (err) { toast.error(err.response?.data?.message || 'Error updating category'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await categoriesAPI.delete(selected._id);
      toast.success('Category deleted!'); setModal(null); fetchCats();
    } catch (err) { toast.error(err.response?.data?.message || 'Error deleting category'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Categories</h1>
          <p className="text-slate-400 text-sm mt-0.5">{cats.length} categories</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cats.length === 0
            ? <p className="text-slate-500 col-span-3 text-center py-12">No categories yet</p>
            : cats.map((c, i) => {
                // stableColor derives the colour from the _id — survives re-ordering
                const color = stableColor(c._id);
                return (
                  <div key={c._id} className="glass rounded-2xl p-5 card-hover slide-in-up"
                       style={{ animationDelay: `${i * 60}ms`, borderLeft: `3px solid ${color}` }}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                             style={{ background: `${color}20` }}>
                          <Tag size={18} style={{ color }} />
                        </div>
                        <div>
                          <p className="font-semibold text-white">{c.name}</p>
                          <p className="text-xs text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-400 mb-4 min-h-[2rem]">
                      {c.description || <span className="italic text-slate-600">No description</span>}
                    </p>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(c)} className="btn-ghost py-1.5 px-3 text-xs flex items-center gap-1 flex-1 justify-center">
                        <Edit2 size={11} /> Edit
                      </button>
                      <button onClick={() => openDel(c)} className="btn-danger py-1.5 px-3 text-xs flex items-center gap-1 flex-1 justify-center">
                        <Trash2 size={11} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
        </div>
      )}

      {modal === 'add'    && <Modal title="Add Category"    onClose={() => setModal(null)}><CatForm form={form} setForm={setForm} onSubmit={handleAdd}  saving={saving} /></Modal>}
      {modal === 'edit'   && <Modal title="Edit Category"   onClose={() => setModal(null)}><CatForm form={form} setForm={setForm} onSubmit={handleEdit} saving={saving} /></Modal>}
      {modal === 'delete' && (
        <Modal title="Delete Category" onClose={() => setModal(null)}>
          <p className="text-slate-300 mb-6">Delete <strong className="text-white">"{selected?.name}"</strong>? This cannot be undone.</p>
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
