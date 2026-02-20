import React, { useState, useEffect } from 'react';
import { BookOpen, Search, ExternalLink, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import StudentHeader from '@/components/StudentHeader';

interface Book {
  id: string;
  title: string;
  author: string;
  description: string | null;
  file_url: string | null;
  cover_image_url: string | null;
  category: string | null;
}

// Extract the storage path from a full Supabase storage URL
const getStoragePath = (url: string): string | null => {
  try {
    const match = url.match(/\/storage\/v1\/object\/(?:public|sign)\/book-files\/(.+)/);
    if (match) return match[1];
    // fallback: try to get everything after /book-files/
    const parts = url.split('/book-files/');
    if (parts.length > 1) return parts[1].split('?')[0];
    return null;
  } catch {
    return null;
  }
};

const StudentLibrary = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [openingBook, setOpeningBook] = useState(false);

  const categories = ['All', ...Array.from(new Set(books.map(b => b.category ?? 'General')))];

  useEffect(() => {
    const fetchBooks = async () => {
      const { data } = await supabase.from('books').select('*').order('title');
      setBooks(data ?? []);
      setLoading(false);
    };
    fetchBooks();
  }, []);

  const handleOpenBook = async (book: Book) => {
    if (!book.file_url) return;
    setOpeningBook(true);
    try {
      // Check if it's a book-files bucket URL (private) — generate a signed URL
      if (book.file_url.includes('/book-files/')) {
        const path = getStoragePath(book.file_url);
        if (path) {
          const { data, error } = await supabase.storage
            .from('book-files')
            .createSignedUrl(path, 60 * 60); // 1 hour
          if (error) throw error;
          window.open(data.signedUrl, '_blank');
          return;
        }
      }
      // Public URL or external link — open directly
      window.open(book.file_url, '_blank');
    } catch (err) {
      console.error('Failed to open book:', err);
      alert('Could not open the book file. Please try again.');
    } finally {
      setOpeningBook(false);
    }
  };

  const filtered = books.filter(b => {
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'All' || b.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <StudentHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero */}
        <div className="gradient-hero rounded-2xl p-8 mb-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Library Collection</h1>
          <p className="text-white/70 font-sans-ui mb-6">
            Explore our digital library — {books.length} books available
          </p>
          <div className="relative max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search books, authors..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/30 font-sans-ui backdrop-blur"
            />
          </div>
        </div>

        {/* Category filter */}
        <div className="flex gap-2 flex-wrap mb-6">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-sans-ui font-medium transition ${
                category === cat
                  ? 'bg-navy text-primary-foreground shadow-md'
                  : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Books */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {[...Array(10)].map((_, i) => <div key={i} className="h-64 bg-muted rounded-2xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground font-sans-ui">
            <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">No books found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {filtered.map(book => (
              <div
                key={book.id}
                className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden hover:shadow-md transition cursor-pointer group"
                onClick={() => setSelectedBook(book)}
              >
                <div className="h-44 bg-navy relative overflow-hidden">
                  {book.cover_image_url
                    ? <img src={book.cover_image_url} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    : <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-12 h-12 text-gold/50" />
                      </div>
                  }
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/60 to-transparent opacity-0 group-hover:opacity-100 transition" />
                </div>
                <div className="p-3">
                  <span className="text-xs font-sans-ui px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                    {book.category}
                  </span>
                  <h3 className="font-semibold text-foreground mt-1.5 text-sm line-clamp-2 leading-snug">{book.title}</h3>
                  <p className="text-xs text-muted-foreground font-sans-ui mt-1">{book.author}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Book detail modal */}
      {selectedBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="h-56 bg-navy relative">
              {selectedBook.cover_image_url
                ? <img src={selectedBook.cover_image_url} alt={selectedBook.title} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-20 h-20 text-gold/40" />
                  </div>
              }
              <button
                onClick={() => setSelectedBook(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-white hover:bg-black/60 transition"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <span className="text-xs font-sans-ui px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
                {selectedBook.category}
              </span>
              <h2 className="text-2xl font-bold text-foreground mt-3">{selectedBook.title}</h2>
              <p className="text-muted-foreground font-sans-ui mt-1">by {selectedBook.author}</p>
              {selectedBook.description && (
                <p className="text-foreground/80 text-sm font-sans-ui mt-4 leading-relaxed">{selectedBook.description}</p>
              )}
              {selectedBook.file_url && (
                <button
                  onClick={() => handleOpenBook(selectedBook)}
                  disabled={openingBook}
                  className="mt-6 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-navy text-primary-foreground font-sans-ui font-medium hover:bg-navy-light transition disabled:opacity-60"
                >
                  {openingBook
                    ? <Loader2 className="w-5 h-5 animate-spin" />
                    : <ExternalLink className="w-5 h-5" />
                  }
                  {openingBook ? 'Opening...' : 'Read / Download Book'}
                </button>
              )}
              {!selectedBook.file_url && (
                <div className="mt-6 py-3 rounded-xl bg-muted text-center text-sm text-muted-foreground font-sans-ui">
                  No digital file available yet
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentLibrary;
