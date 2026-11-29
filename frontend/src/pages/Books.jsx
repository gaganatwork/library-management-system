import { useEffect, useState, useCallback } from 'react';
import { booksAPI, categoriesAPI } from '../services/api';
import toast from 'react-hot-toast';
import useDebounce from '../hooks/useDebounce';
import { Plus, Search, Edit2, Trash2, X, BookOpen, Upload, Loader2, ImageOff } from 'lucide-react';

const EMPTY = { title: '', isbn: '', author: '', publisher: '', category: '', quantity: 1 };

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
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

function BookForm({ form, setForm, categories, onSubmit, loading, onImageChange, imagePreview }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm text-slate-400 mb-1">Title *</label>
          <input className="input-dark" required value={form.title}
                 onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Book title" />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">ISBN *</label>
          <input className="input-dark" required value={form.isbn}
                 onChange={e => setForm({ ...form, isbn: e.target.value })} placeholder="978-..." />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Author *</label>
          <input className="input-dark" required value={form.author}
                 onChange={e => setForm({ ...form, author: e.target.value })} placeholder="Author name" />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Publisher</label>
          <input className="input-dark" value={form.publisher}
                 onChange={e => setForm({ ...form, publisher: e.target.value })} placeholder="Publisher" />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Quantity *</label>
          <input className="input-dark" type="number" min={0} required value={form.quantity}
                 onChange={e => setForm({ ...form, quantity: e.target.value })} />
        </div>
        <div className="col-span-2">
          <label className="block text-sm text-slate-400 mb-1">Category *</label>
          <select className="input-dark" required value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}>
            <option value="">Select category</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-sm text-slate-400 mb-1">Cover Image</label>
          <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-dashed border-slate-600 hover:border-indigo-500 transition-colors">
            <Upload size={16} className="text-slate-500" />
            <span className="text-sm text-slate-400">Click to upload image</span>
            <input type="file" accept="image/*" className="hidden" onChange={onImageChange} />
          </label>
          {imagePreview && (
            <img src={imagePreview} alt="preview"
                 className="mt-2 h-28 w-auto rounded-xl object-cover border border-slate-700" />
          )}
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <Loader2 size={15} className="animate-spin" /> : null} Save Book
        </button>
      </div>
    </form>
  );
}

export default function Books() {
  const [books,        setBooks]        = useState([]);
  const [cats,         setCats]         = useState([]);
  const [search,       setSearch]       = useState('');
  const [filterCat,    setFilterCat]    = useState('');
  const [loading,      setLoading]      = useState(true);
  const [saving,       setSaving]       = useState(false);
  const [modal,        setModal]        = useState(null);
  const [form,         setForm]         = useState(EMPTY);
  const [selected,     setSelected]     = useState(null);
  const [imageFile,    setImageFile]    = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Debounce search — consistent with Members page; avoids one API call per keystroke
  const debouncedSearch = useDebounce(search, 300);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedSearch) params.search   = debouncedSearch;
      if (filterCat)       params.category = filterCat;
      const res = await booksAPI.getAll(params);
      setBooks(res.data.books);
    } catch {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filterCat]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  useEffect(() => {
    categoriesAPI.getAll()
      .then(r => setCats(r.data.categories))
      .catch(() => toast.error('Failed to load categories'));
  }, []);

  const revokePreview = () => {
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
  };

  const openAdd = () => {
    revokePreview();
    setForm(EMPTY); setImageFile(null); setImagePreview(''); setModal('add');
  };

  const openEdit = (book) => {
    revokePreview();
    setSelected(book);
    setForm({
      title:     book.title,
      isbn:      book.isbn,
      author:    book.author,
      publisher: book.publisher || '',
      category:  book.category?._id || '',
      quantity:  book.quantity,
    });
    setImagePreview(book.coverImage ? `/${book.coverImage.replace(/\\/g, '/')}` : '');
    setImageFile(null);
    setModal('edit');
  };

  const openDelete = (book) => { setSelected(book); setModal('delete'); };

  const onImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    revokePreview();
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const buildFormData = () => {
    const fd = new FormData();
    // Required fields that must have a value — skip if empty to let the
    // backend's Mongoose validation produce a clean error message.
    const REQUIRED = ['title', 'isbn', 'author', 'category', 'quantity'];
    Object.entries(form).forEach(([k, v]) => {
      if (REQUIRED.includes(k)) {
        if (v !== '') fd.append(k, v);  // skip empty required fields
      } else {
        fd.append(k, v);  // always send optional fields (e.g. empty publisher clears it)
      }
    });
    if (imageFile) fd.append('coverImage', imageFile);
    return fd;
  };

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await booksAPI.create(buildFormData());
      toast.success('Book added!'); setModal(null); fetchBooks();
    } catch (err) { toast.error(err.response?.data?.message || 'Error adding book'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await booksAPI.update(selected._id, buildFormData());
      toast.success('Book updated!'); setModal(null); fetchBooks();
    } catch (err) { toast.error(err.response?.data?.message || 'Error updating book'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await booksAPI.delete(selected._id);
      toast.success('Book deleted!'); setModal(null); fetchBooks();
    } catch (err) { toast.error(err.response?.data?.message || 'Error deleting book'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Books</h1>
          <p className="text-slate-400 text-sm mt-0.5">{books.length} books in library</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Book
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input className="input-dark pl-9" placeholder="Search title, author, ISBN…"
                 value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-dark sm:w-52" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          {cats.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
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
                <tr><th>Book</th><th>ISBN</th><th>Category</th><th>Qty</th><th>Available</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {books.length === 0
                  ? <tr><td colSpan={6} className="text-center text-slate-500 py-12">No books found</td></tr>
                  : books.map((book, i) => (
                    <tr key={book._id} className="slide-in-up" style={{ animationDelay: `${i * 40}ms` }}>
                      <td>
                        <div className="flex items-center gap-3">
                          {book.coverImage
                            ? <img src={`/${book.coverImage.replace(/\\/g, '/')}`} alt={book.title}
                                   className="w-10 rounded-lg object-cover flex-shrink-0"
                                   style={{ height: '52px' }} />
                            : <div className="w-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-slate-800"
                                   style={{ height: '52px' }}>
                                <ImageOff size={14} className="text-slate-600" />
                              </div>
                          }
                          <div>
                            <p className="text-white font-medium">{book.title}</p>
                            <p className="text-slate-500 text-xs">{book.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="font-mono text-xs text-slate-400">{book.isbn}</td>
                      <td><span className="badge badge-purple">{book.category?.name}</span></td>
                      <td className="text-slate-300">{book.quantity}</td>
                      <td>
                        <span className={`badge ${book.availableCopies > 0 ? 'badge-green' : 'badge-red'}`}>
                          {book.availableCopies}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(book)} className="btn-ghost py-1.5 px-2.5 text-xs flex items-center gap-1">
                            <Edit2 size={12} /> Edit
                          </button>
                          <button onClick={() => openDelete(book)} className="btn-danger py-1.5 px-2.5 text-xs flex items-center gap-1">
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal === 'add' && (
        <Modal title="Add New Book" onClose={() => setModal(null)}>
          <BookForm form={form} setForm={setForm} categories={cats} onSubmit={handleAdd}
                    loading={saving} onImageChange={onImageChange} imagePreview={imagePreview} />
        </Modal>
      )}
      {modal === 'edit' && (
        <Modal title="Edit Book" onClose={() => setModal(null)}>
          <BookForm form={form} setForm={setForm} categories={cats} onSubmit={handleEdit}
                    loading={saving} onImageChange={onImageChange} imagePreview={imagePreview} />
        </Modal>
      )}
      {modal === 'delete' && (
        <Modal title="Delete Book" onClose={() => setModal(null)}>
          <p className="text-slate-300 mb-6">
            Delete <strong className="text-white">"{selected?.title}"</strong>? This cannot be undone.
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
