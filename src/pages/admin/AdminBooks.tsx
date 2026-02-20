import React, { useState, useEffect } from 'react';
import { Plus, BookOpen, Edit, Trash2, Upload, X, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface Book {
  id: string;
  title: string;
  author: string;
  description: string | null;
  file_url: string | null;
  cover_image_url: string | null;
  category: string | null;
  created_at: string;
}

const CATEGORIES = ['General', 'Science', 'Mathematics', 'History', 'Literature', 'Technology', 'Arts', 'Religion'];

const AdminBooks = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    title: '', author: '', description: '', category: 'General',
    file: null as File | null, cover: null as File | null,
    file_url: '', cover_image_url: ''
  });

  const fetchBooks = async () => {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setBooks(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchBooks(); }, []);

  const resetForm = () => {
    setForm({ title: '', author: '', description: '', category: 'General', file: null, cover: null, file_url: '', cover_image_url: '' });
    setEditBook(null);
    setShowForm(false);
  };

  const openEdit = (book: Book) => {
    setEditBook(book);
    setForm({
      title: book.title, author: book.author,
      description: book.description ?? '',
      category: book.category ?? 'General',
      file: null, cover: null,
      file_url: book.file_url ?? '',
      cover_image_url: book.cover_image_url ?? ''
    });
    setShowForm(true);
  };

  const uploadFile = async (file: File, bucket: string) => {
    const ext = file.name.split('.').pop();
    const name = `${Date.now()}.${ext}`;
    const { data, error } = await supabase.storage.from(bucket).upload(name, file);
    if (error) throw error;
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(name);
    return urlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.author) {
      toast({ title: 'Error', description: 'Title and author are required', variant: 'destructive' });
      return;
    }
    setUploading(true);
    try {
      let file_url = form.file_url;
      let cover_image_url = form.cover_image_url;

      if (form.cover) cover_image_url = await uploadFile(form.cover, 'book-covers');
      if (form.file) file_url = await uploadFile(form.file, 'book-files');

      const payload = {
        title: form.title, author: form.author,
        description: form.description || null,
        category: form.category,
        file_url: file_url || null,
        cover_image_url: cover_image_url || null,
        created_by: user?.id,
      };

      if (editBook) {
        const { error } = await supabase.from('books').update(payload).eq('id', editBook.id);
        if (error) throw error;
        toast({ title: 'Success', description: 'Book updated successfully' });
      } else {
        const { error } = await supabase.from('books').insert(payload);
        if (error) throw error;
        toast({ title: 'Success', description: 'Book added successfully' });
      }

      resetForm();
      fetchBooks();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const deleteBook = async (id: string) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    const { error } = await supabase.from('books').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Deleted', description: 'Book removed' });
      fetchBooks();
    }
  };

  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Books</h1>
          <p className="text-muted-foreground font-sans-ui mt-1">{books.length} books in library</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-navy text-primary-foreground rounded-xl font-sans-ui font-medium hover:bg-navy-light transition shadow-md"
        >
          <Plus className="w-5 h-5" />
          Add Book
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by title or author..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-card font-sans-ui focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* Book Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">
                {editBook ? 'Edit Book' : 'Add New Book'}
              </h2>
              <button onClick={resetForm} className="text-muted-foreground hover:text-foreground transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">Title *</label>
                  <input
                    type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-background font-sans-ui focus:outline-none focus:ring-2 focus:ring-primary/30"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">Author *</label>
                  <input
                    type="text" value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-background font-sans-ui focus:outline-none focus:ring-2 focus:ring-primary/30"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">Category</label>
                  <select
                    value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-background font-sans-ui focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">Description</label>
                  <textarea
                    value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-background font-sans-ui focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">
                    Cover Image
                  </label>
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition bg-background">
                    <Upload className="w-6 h-6 text-muted-foreground mb-1" />
                    <span className="text-xs text-muted-foreground font-sans-ui text-center">
                      {form.cover ? form.cover.name : 'Upload image'}
                    </span>
                    <input type="file" accept="image/*" className="hidden"
                      onChange={e => setForm(f => ({ ...f, cover: e.target.files?.[0] ?? null }))} />
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">
                    Book File (PDF)
                  </label>
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition bg-background">
                    <BookOpen className="w-6 h-6 text-muted-foreground mb-1" />
                    <span className="text-xs text-muted-foreground font-sans-ui text-center">
                      {form.file ? form.file.name : 'Upload PDF'}
                    </span>
                    <input type="file" accept=".pdf,.epub,.doc,.docx" className="hidden"
                      onChange={e => setForm(f => ({ ...f, file: e.target.files?.[0] ?? null }))} />
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={resetForm}
                  className="flex-1 py-2.5 rounded-xl border border-border text-foreground font-sans-ui font-medium hover:bg-secondary transition">
                  Cancel
                </button>
                <button type="submit" disabled={uploading}
                  className="flex-1 py-2.5 rounded-xl bg-navy text-primary-foreground font-sans-ui font-medium hover:bg-navy-light transition flex items-center justify-center gap-2 disabled:opacity-60">
                  {uploading
                    ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    : editBook ? 'Update Book' : 'Add Book'
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Books grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => <div key={i} className="h-64 bg-muted rounded-2xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground font-sans-ui">
          <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="text-lg">{search ? 'No books match your search' : 'No books yet. Add your first book!'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(book => (
            <div key={book.id} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden hover:shadow-md transition group">
              <div className="h-48 bg-navy relative overflow-hidden">
                {book.cover_image_url
                  ? <img src={book.cover_image_url} alt={book.title} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-16 h-16 text-gold/50" />
                    </div>
                }
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button onClick={() => openEdit(book)}
                    className="p-1.5 rounded-lg bg-white/90 text-foreground hover:bg-white transition shadow">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteBook(book.id)}
                    className="p-1.5 rounded-lg bg-white/90 text-destructive hover:bg-white transition shadow">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <span className="text-xs font-sans-ui font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                  {book.category}
                </span>
                <h3 className="font-semibold text-foreground mt-2 line-clamp-1">{book.title}</h3>
                <p className="text-sm text-muted-foreground font-sans-ui">{book.author}</p>
                {book.file_url && (
                  <div className="mt-3 text-xs text-emerald-700 font-sans-ui flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    File available
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBooks;
