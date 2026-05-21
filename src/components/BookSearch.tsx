/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Book, BookReview } from '../types';
import { 
  getReviews, 
  saveReviews, 
  getSystemDate 
} from '../data';
import { 
  Search, 
  BookOpen, 
  Layers, 
  User as UserIcon, 
  Tag, 
  Database, 
  CheckCircle, 
  XCircle, 
  Sparkles, 
  Star, 
  QrCode, 
  Loader2, 
  Flame, 
  Send,
  MessageSquare,
  ThumbsUp,
  Bookmark,
  Share2,
  Check,
  Camera,
  X,
  History,
  Download,
  Clock,
  HelpCircle
} from 'lucide-react';

interface BookSearchProps {
  books: Book[];
  currentUserId?: string;
  currentUserName?: string;
  currentUserRole?: 'Admin' | 'Member';
  users?: Array<{ id: string; username: string; name: string; contact: string; role: string }>;
  issues?: any[];
  onIssueBook?: (issue: any) => void;
}

export default function BookSearch({ 
  books, 
  currentUserId = "M001", 
  currentUserName = "John Doe",
  currentUserRole = "Member",
  users = [],
  issues = [],
  onIssueBook
}: BookSearchProps) {
  const [query, setQuery] = useState('');
  const [searchField, setSearchField] = useState<'All' | 'ID' | 'Name' | 'Author' | 'Category'>('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | 'Available' | 'Out of Stock'>('All');
  const [showTopRatedOnly, setShowTopRatedOnly] = useState(false);
  const [showAddBookGuide, setShowAddBookGuide] = useState(false);

  // Direct Checkout & Issuing states
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [directIssueUserId, setDirectIssueUserId] = useState('');
  const activeSystemDate = getSystemDate();
  const [directIssueDate, setDirectIssueDate] = useState(activeSystemDate);
  
  const calculateDefaultDue = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      d.setDate(d.getDate() + 14);
      return d.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };
  
  const [directIssueDueDate, setDirectIssueDueDate] = useState(() => calculateDefaultDue(activeSystemDate));
  const [directIssueError, setDirectIssueError] = useState('');
  const [directIssueSuccess, setDirectIssueSuccess] = useState('');

  const handleDirectIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDirectIssueError('');
    setDirectIssueSuccess('');

    if (!selectedBook) return;
    if (!onIssueBook) {
      setDirectIssueError('This operation is not supported in the current mode.');
      return;
    }

    const targetUserId = currentUserRole === 'Admin' ? directIssueUserId : currentUserId;
    
    if (!targetUserId) {
      setDirectIssueError('Please select a Member to issue.');
      return;
    }

    const targetUser = users.find(u => u.id === targetUserId);
    if (currentUserRole === 'Admin' && !targetUser) {
      setDirectIssueError('Invalid member selected.');
      return;
    }

    if (!directIssueDate || !directIssueDueDate) {
      setDirectIssueError('Please provide check-out and return deadline dates.');
      return;
    }

    // Availability validation check
    if (selectedBook.availableCount <= 0) {
      setDirectIssueError(`"${selectedBook.name}" is currently Out of Stock.`);
      return;
    }

    // Dup issue check
    const isAlreadyIssued = issues.some(
      (iss) => iss.userId === targetUserId && iss.bookId === selectedBook.id && iss.status === 'Issued'
    );
    if (isAlreadyIssued) {
      setDirectIssueError(`"${selectedBook.name}" is already issued to this member and hasn't been checked in yet.`);
      return;
    }

    // Generate Issue ID
    const nextIssueNum = issues.length + 1;
    const newIssueId = `I${String(nextIssueNum).padStart(3, '0')}`;

    const newRecord = {
      id: newIssueId,
      bookId: selectedBook.id,
      userId: targetUserId,
      issueDate: directIssueDate,
      dueDate: directIssueDueDate,
      returnDate: null,
      fineAmount: 0,
      status: 'Issued'
    };

    onIssueBook(newRecord);
    setDirectIssueSuccess(`Successfully issued "${selectedBook.name}"! Record ID code: ${newIssueId}`);
    
    // Auto-close form after a brief period of success
    setTimeout(() => {
      setShowIssueForm(false);
      setDirectIssueSuccess('');
      setDirectIssueUserId('');
    }, 2500);
  };

  // Reviews State
  const [reviews, setReviews] = useState<BookReview[]>([]);
  // Detail Modal / View State
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  // Clear checkout forms on switching books
  useEffect(() => {
    setShowIssueForm(false);
    setDirectIssueError('');
    setDirectIssueSuccess('');
    setDirectIssueUserId('');
    setDirectIssueDate(activeSystemDate);
    setDirectIssueDueDate(calculateDefaultDue(activeSystemDate));
  }, [selectedBook]);
  
  // AI State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string>('');
  
  // Chat ask prompt
  const [askPrompt, setAskPrompt] = useState('');
  
  // New Review state
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Share and Clipboard copying state
  const [copiedBookId, setCopiedBookId] = useState<string | null>(null);
  const [copiedTemplateText, setCopiedTemplateText] = useState<string | null>(null);

  // Scanner UI States
  const [showScanner, setShowScanner] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [scannerSuccess, setScannerSuccess] = useState<string | null>(null);
  
  // List of last 5 scanned book IDs for quick lookup
  const [recentScans, setRecentScans] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('recent_book_scans');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Helper function to handle sharing deep link to clipboard
  const handleShareBook = (bookId: string) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?bookId=${bookId}`;
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        setCopiedBookId(bookId);
        setTimeout(() => setCopiedBookId(null), 2000);
      })
      .catch((err) => {
        console.error('Failed to copy book link: ', err);
      });
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTemplateText(label);
    setTimeout(() => setCopiedTemplateText(null), 1500);
  };

  // Process selected book from scanned QR identifier lookup
  const handleExecuteScannedBook = (scannedId: string) => {
    const book = books.find(b => b.id === scannedId);
    if (book) {
      // Clear filters so the scanned book is fully visible
      setQuery('');
      setSelectedCategory('All');
      setSearchField('All');
      setAvailabilityFilter('All');
      setShowTopRatedOnly(false);

      // Select scanned book
      setSelectedBook(book);
      setAiResponse('');
      setScannerSuccess(`QR Code scanned: Found Book "${book.name}" (${scannedId})`);

      // Update recent scans list (keep max 5, unique, chronological with latest at the top)
      setRecentScans(prev => {
        const next = [scannedId, ...prev.filter(id => id !== scannedId)].slice(0, 5);
        try {
          localStorage.setItem('recent_book_scans', JSON.stringify(next));
        } catch (e) {
          console.error('Failed to save recent scans: ', e);
        }
        return next;
      });

      setTimeout(() => {
        setScannerSuccess(null);
        setShowScanner(false);
      }, 1500);
    } else {
      setScannerError(`QR Code error: Book ID ${scannedId} not found in library!`);
      setTimeout(() => setScannerError(null), 3000);
    }
  };

  // Export scanned books to CSV format for download
  const handleExportCSV = () => {
    if (recentScans.length === 0) return;
    
    // Header
    let csvContent = "Book ID,Title,Author,Category,Publisher,Available Count,Total Quantity,Status\n";
    
    // Rows
    recentScans.forEach(scannedId => {
      const b = books.find(item => item.id === scannedId);
      if (b) {
        // Safe quote escaping for clean CSV
        const title = b.name.replace(/"/g, '""');
        const author = b.author.replace(/"/g, '""');
        const category = b.category.replace(/"/g, '""');
        const publisher = b.publisher.replace(/"/g, '""');
        
        csvContent += `"${b.id}","${title}","${author}","${category}","${publisher}",${b.availableCount},${b.quantity},"${b.status}"\n`;
      } else {
        csvContent += `"${scannedId}","Unknown Volume","","","","","",""\n`;
      }
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `scanned_books_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Load reviews and handle incoming deep-link selection
  useEffect(() => {
    setReviews(getReviews());
  }, []);

  useEffect(() => {
    if (books && books.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const deepLinkBookId = params.get('bookId');
      if (deepLinkBookId) {
        const found = books.find(b => b.id === deepLinkBookId);
        if (found) {
          setSelectedBook(found);
        }
      }
    }
  }, [books]);

  // Compute average rating and count per book Id
  const bookStats = useMemo(() => {
    const stats: Record<string, { avg: number; count: number; reviews: BookReview[] }> = {};
    
    // Ensure all books have an entry
    books.forEach(b => {
      stats[b.id] = { avg: 0, count: 0, reviews: [] };
    });

    reviews.forEach(r => {
      if (!stats[r.bookId]) {
        stats[r.bookId] = { avg: 0, count: 0, reviews: [] };
      }
      stats[r.bookId].reviews.push(r);
      stats[r.bookId].count += 1;
    });

    Object.keys(stats).forEach(id => {
      const bReviews = stats[id].reviews;
      if (bReviews.length > 0) {
        const sum = bReviews.reduce((acc, curr) => acc + curr.rating, 0);
        stats[id].avg = Math.round((sum / bReviews.length) * 10) / 10;
      } else {
        stats[id].avg = 4.0; // Default sweet value for unreviewed titles
      }
    });

    return stats;
  }, [reviews, books]);

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set(books.map((b) => b.category));
    return ['All', ...Array.from(cats)];
  }, [books]);

  // Top books list (Leaderboard) for sidebar
  const topRatedBooksList = useMemo(() => {
    return books
      .map(b => ({
        ...b,
        avgRating: bookStats[b.id]?.avg || 4.0,
        reviewCount: bookStats[b.id]?.count || 0
      }))
      .sort((a, b) => b.avgRating - a.avgRating)
      .slice(0, 5);
  }, [books, bookStats]);

  // New arrivals list (The last 2 books based on ID or custom tags)
  const newArrivals = useMemo(() => {
    return books.slice(-2);
  }, [books]);

  // Filter books list
  const filteredBooks = useMemo(() => {
    let result = books.map(book => ({
      ...book,
      avgRating: bookStats[book.id]?.avg || 4.0,
      reviewCount: bookStats[book.id]?.count || 0,
      isNewArrival: newArrivals.some(n => n.id === book.id)
    }));

    if (showTopRatedOnly) {
      result = result.filter(b => b.avgRating >= 4.5);
    }

    return result.filter((book) => {
      // Category Filter
      if (selectedCategory !== 'All' && book.category !== selectedCategory) {
        return false;
      }

      // Availability Filter
      if (availabilityFilter === 'Available' && book.availableCount <= 0) {
        return false;
      }
      if (availabilityFilter === 'Out of Stock' && book.availableCount > 0) {
        return false;
      }

      // Text search query
      if (!query.trim()) {
        return true;
      }

      const q = query.toLowerCase();
      const idMatch = book.id.toLowerCase().includes(q);
      const nameMatch = book.name.toLowerCase().includes(q);
      const authorMatch = book.author.toLowerCase().includes(q);
      const categoryMatch = book.category.toLowerCase().includes(q);

      if (searchField === 'ID') return idMatch;
      if (searchField === 'Name') return nameMatch;
      if (searchField === 'Author') return authorMatch;
      if (searchField === 'Category') return categoryMatch;

      return idMatch || nameMatch || authorMatch || categoryMatch;
    });
  }, [books, query, searchField, selectedCategory, availabilityFilter, showTopRatedOnly, bookStats, newArrivals]);

  // Submit Review logic
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook || !reviewText.trim()) return;

    const newRev: BookReview = {
      id: 'REV_' + Date.now().toString().slice(-6),
      bookId: selectedBook.id,
      userId: currentUserId,
      userName: currentUserName,
      rating: rating,
      reviewText: reviewText.trim(),
      date: getSystemDate()
    };

    const updated = [newRev, ...reviews];
    setReviews(updated);
    saveReviews(updated);
    setReviewText('');
    setRating(5);
  };

  // Call server-side Gemini suggest proxy route
  const getAISuggestion = async (promptText?: string, specificType: "summarize" | "recommendations" = "summarize") => {
    if (!selectedBook && specificType === "summarize") return;
    setAiLoading(true);
    setAiResponse('');

    try {
      const response = await fetch('/api/gemini/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText || askPrompt,
          type: specificType,
          bookContext: selectedBook
        })
      });

      const data = await response.json();
      if (response.ok) {
        setAiResponse(data.text || "AI details received successfully.");
      } else {
        setAiResponse(`Failed to fetch AI details: ${data.error || "Unknown server error"}`);
      }
    } catch (err: any) {
      setAiResponse(`Network Error prompting Gemini Assistant: ${err.message || err}`);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Search and Filters Catalog Main Panel (8 COLS) */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* New Arrivals Premium Showcase shelf */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 top-0 transform translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
            <BookOpen className="w-48 h-48 text-amber-900" />
          </div>
          
          <div className="flex items-center gap-2 mb-3">
            <span className="animate-bounce inline-flex items-center gap-1 bg-amber-500 text-white font-bold tracking-widest uppercase text-[9px] px-2 py-0.5 rounded-full">
              New Arrival
            </span>
            <h3 className="font-bold text-sm text-amber-950 uppercase tracking-wider">Fresh in the Library</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {newArrivals.map((arrival) => (
              <div 
                key={arrival.id} 
                onClick={() => {
                  setSelectedBook(arrival);
                  setAiResponse('');
                }}
                className="bg-white/80 backdrop-blur-xs hover:bg-white border border-amber-200/65 rounded-lg p-3 hover:shadow-xs transition-all cursor-pointer flex gap-3 text-xs"
              >
                <div className="p-2.5 bg-amber-500/10 text-amber-800 rounded-md flex items-center justify-center shrink-0">
                  <Bookmark className="w-5 h-5 text-amber-600" />
                </div>
                <div className="space-y-1 truncate-text">
                  <span className="text-[10px] text-amber-800 font-mono font-bold leading-none">{arrival.id}</span>
                  <h4 className="font-bold text-gray-900 leading-tight truncate">{arrival.name}</h4>
                  <p className="text-gray-500 truncate">By {arrival.author}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Catalog Control Header */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-150 p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-gray-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                University Book Catalogue
              </h2>
              <p className="text-xs text-gray-500">
                Browse, search, check availability, read peer reviews and extract instant AI executive summaries.
              </p>
            </div>
            
            <div className="flex flex-row gap-2 max-w-full">
              <button
                id="toggle-add-book-guide"
                onClick={() => setShowAddBookGuide(!showAddBookGuide)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  showAddBookGuide 
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800 shadow-inner' 
                    : 'bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 border-indigo-200/50 text-indigo-900'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-indigo-650" />
                How to Add Books?
              </button>

              <button
                id="toggle-top-rated-only"
                onClick={() => setShowTopRatedOnly(!showTopRatedOnly)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  showTopRatedOnly 
                    ? 'bg-yellow-500/10 border-yellow-300 text-yellow-800' 
                    : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-600'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${showTopRatedOnly ? 'fill-yellow-505 text-yellow-605' : ''}`} />
                {showTopRatedOnly ? "Showing Top-Rated" : "Filter Top-Rated"}
              </button>
              
              <div className="bg-indigo-50 px-2.5 py-1.5 rounded-lg border border-indigo-125 text-xs text-indigo-850 font-bold shrink-0">
                Inventory: {books.reduce((a, b) => a + b.quantity, 0)} Vol.
              </div>
            </div>
          </div>

          {/* Interactive Help Guide Panel for Adding Books */}
          {showAddBookGuide && (
            <div id="add-book-guide-panel" className="bg-gradient-to-r from-indigo-50/90 via-sky-50/50 to-purple-50/90 border border-indigo-150 rounded-xl p-5 space-y-4 animate-fade-in text-gray-750 shadow-xs relative">
              <button
                type="button"
                onClick={() => setShowAddBookGuide(false)}
                className="absolute top-3.5 right-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-indigo-950 font-extrabold text-sm">
                <HelpCircle className="w-4 h-4 text-indigo-600 animate-pulse" />
                Interactive Guide: How to Add Books to the Library
              </div>
              <p className="text-xs text-gray-650 leading-relaxed">
                As a fully functional systems register, you can catalog books belonging to specialized subgenres like <strong className="text-indigo-900">Programming (JS, TypeScript, etc.)</strong>, <strong className="text-pink-900">Story/Fiction</strong>, <strong className="text-purple-900">Comics</strong>, and other custom genres anytime!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-white/90 border border-indigo-100/50 rounded-lg p-3 space-y-1 shadow-2xs">
                  <div className="font-bold text-indigo-850 font-mono text-[10px] uppercase tracking-wider">Step 1: Admin Power</div>
                  <p className="text-[11px] text-gray-500 leading-normal font-medium">
                    You need administrative permissions. Go to login screen and click the <strong className="text-indigo-950 font-semibold">Sarah Jenkins (Librarian)</strong> preset.
                  </p>
                </div>
                <div className="bg-white/90 border border-indigo-100/50 rounded-lg p-3 space-y-1 shadow-2xs">
                  <div className="font-bold text-pink-850 font-mono text-[10px] uppercase tracking-wider">Step 2: Inventory Tab</div>
                  <p className="text-[11px] text-gray-500 leading-normal font-medium">
                    On the main dashboard, switch to the <strong className="text-indigo-950 font-semibold">Inventory Management</strong> tab in the central interface.
                  </p>
                </div>
                <div className="bg-white/90 border border-indigo-100/50 rounded-lg p-3 space-y-1 shadow-2xs">
                  <div className="font-bold text-purple-850 font-mono text-[10px] uppercase tracking-wider">Step 3: New Book Form</div>
                  <p className="text-[11px] text-gray-500 leading-normal font-medium">
                    Click the violet <strong className="text-indigo-950 font-semibold">"+ Add New Book Record"</strong> button to open the register pane.
                  </p>
                </div>
                <div className="bg-white/90 border border-indigo-100/50 rounded-lg p-3 space-y-1 shadow-2xs">
                  <div className="font-bold text-emerald-850 font-mono text-[10px] uppercase tracking-wider">Step 4: Select Genre & Save</div>
                  <p className="text-[11px] text-gray-500 leading-normal font-medium">
                    Choose categories like <strong className="text-emerald-950 font-black">Programming</strong>, <strong className="text-emerald-950 font-black">Story</strong>, or <strong className="text-emerald-950 font-black">Comics</strong> and hit Save!
                  </p>
                </div>
              </div>

              {/* Copyable Examples Section */}
              <div className="pt-4 border-t border-indigo-100/75 space-y-2">
                <div className="flex justify-between items-center">
                  <div className="text-indigo-900 font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5">
                    📁 Ready Copy-Pasteable Book Examples & Templates
                  </div>
                  {copiedTemplateText && (
                    <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-150 font-bold animate-pulse">
                      Copied: "{copiedTemplateText}"
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Hover and click the copy icon on any field below to immediately copy that detail to your clipboard for easy inventory adding:
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 pt-1">
                  {/* Item 1 - Programming */}
                  <div className="bg-indigo-50/45 border border-indigo-100 rounded-lg p-3 space-y-2 text-xs relative group">
                    <span className="bg-indigo-100 text-indigo-800 text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded uppercase">
                      💻 Programming
                    </span>
                    <div className="space-y-1.5 text-[11px] text-gray-600">
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('B015', 'Book ID')}>
                        <span>ID: <strong className="text-gray-900 font-mono">B015</strong></span>
                        <span className="text-[9px] text-indigo-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                      <div className="flex items-start justify-between group/row cursor-pointer select-all" onClick={() => handleCopyText('React Design Patterns and Best Practices', 'Book Title')}>
                        <span className="leading-tight">Title: <strong className="text-gray-900">React Design Patterns and Best Practices</strong></span>
                        <span className="text-[9px] text-indigo-600 font-bold opacity-0 group-hover/row:opacity-100 shrink-0 ml-1">Copy</span>
                      </div>
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('Carlos Santana', 'Author')}>
                        <span>Author: <strong className="text-gray-900">Carlos Santana</strong></span>
                        <span className="text-[9px] text-indigo-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('Packt Publishing', 'Publisher')}>
                        <span>Publisher: <strong className="text-gray-900">Packt Publishing</strong></span>
                        <span className="text-[9px] text-indigo-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                    </div>
                  </div>

                  {/* Item 2 - Story */}
                  <div className="bg-pink-50/45 border border-pink-100 rounded-lg p-3 space-y-2 text-xs relative group">
                    <span className="bg-pink-100 text-pink-800 text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded uppercase">
                      📖 Story/Novel
                    </span>
                    <div className="space-y-1.5 text-[11px] text-gray-600">
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('B020', 'Book ID')}>
                        <span>ID: <strong className="text-gray-900 font-mono">B020</strong></span>
                        <span className="text-[9px] text-pink-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                      <div className="flex items-start justify-between group/row cursor-pointer select-all" onClick={() => handleCopyText('The Midnight Library', 'Book Title')}>
                        <span className="leading-tight">Title: <strong className="text-gray-900">The Midnight Library</strong></span>
                        <span className="text-[9px] text-pink-600 font-bold opacity-0 group-hover/row:opacity-100 shrink-0 ml-1">Copy</span>
                      </div>
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('Matt Haig', 'Author')}>
                        <span>Author: <strong className="text-gray-900">Matt Haig</strong></span>
                        <span className="text-[9px] text-pink-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('Viking Books', 'Publisher')}>
                        <span>Publisher: <strong className="text-gray-900">Viking Books</strong></span>
                        <span className="text-[9px] text-pink-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                    </div>
                  </div>

                  {/* Item 3 - Comic */}
                  <div className="bg-purple-50/45 border border-purple-100 rounded-lg p-3 space-y-2 text-xs relative group">
                    <span className="bg-purple-100 text-purple-800 text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded uppercase">
                      🦸 Comic Book
                    </span>
                    <div className="space-y-1.5 text-[11px] text-gray-600">
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('B030', 'Book ID')}>
                        <span>ID: <strong className="text-gray-900 font-mono">B030</strong></span>
                        <span className="text-[9px] text-purple-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                      <div className="flex items-start justify-between group/row cursor-pointer select-all" onClick={() => handleCopyText('Batman: Year One', 'Book Title')}>
                        <span className="leading-tight">Title: <strong className="text-gray-900">Batman: Year One</strong></span>
                        <span className="text-[9px] text-purple-600 font-bold opacity-0 group-hover/row:opacity-100 shrink-0 ml-1">Copy</span>
                      </div>
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('Frank Miller', 'Author')}>
                        <span>Author: <strong className="text-gray-900">Frank Miller</strong></span>
                        <span className="text-[9px] text-purple-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('DC Comics', 'Publisher')}>
                        <span>Publisher: <strong className="text-gray-900">DC Comics</strong></span>
                        <span className="text-[9px] text-purple-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                    </div>
                  </div>

                  {/* Item 4 - Education */}
                  <div className="bg-amber-50/45 border border-amber-100 rounded-lg p-3 space-y-2 text-xs relative group">
                    <span className="bg-amber-100 text-amber-800 text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded uppercase">
                      🧪 Science/Syllabus
                    </span>
                    <div className="space-y-1.5 text-[11px] text-gray-600">
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('B040', 'Book ID')}>
                        <span>ID: <strong className="text-gray-900 font-mono">B040</strong></span>
                        <span className="text-[9px] text-amber-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                      <div className="flex items-start justify-between group/row cursor-pointer select-all" onClick={() => handleCopyText('Organic Chemistry Crash Syllabus', 'Book Title')}>
                        <span className="leading-tight">Title: <strong className="text-gray-900">Organic Chemistry Crash Syllabus</strong></span>
                        <span className="text-[9px] text-amber-600 font-bold opacity-0 group-hover/row:opacity-100 shrink-0 ml-1">Copy</span>
                      </div>
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('Prof. David Miller', 'Author')}>
                        <span>Author: <strong className="text-gray-900">Prof. David Miller</strong></span>
                        <span className="text-[9px] text-amber-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                      <div className="flex items-center justify-between group/row cursor-pointer" onClick={() => handleCopyText('Academic Press', 'Publisher')}>
                        <span>Publisher: <strong className="text-gray-900">Academic Press</strong></span>
                        <span className="text-[9px] text-amber-600 font-bold opacity-0 group-hover/row:opacity-100">Copy</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Category Tab-Bar Selection */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-gray-100 pb-2.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-950'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search tool inputs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Find Text */}
            <div className="md:col-span-6 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Query name, author, categories..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Scope select field */}
            <div className="md:col-span-3">
              <select
                value={searchField}
                onChange={(e) => setSearchField(e.target.value as any)}
                className="w-full py-2 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-gray-750"
              >
                <option value="All">All Fields</option>
                <option value="ID">Book ID Code</option>
                <option value="Name">Title Name</option>
                <option value="Author">Author</option>
                <option value="Category">Subject Category</option>
              </select>
            </div>

            {/* Live Status filter */}
            <div className="md:col-span-3">
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value as any)}
                className="w-full py-2 px-3 text-sm bg-gray-50 border border-gray-250 rounded-lg focus:outline-hidden text-gray-700"
              >
                <option value="All">All Availabilities</option>
                <option value="Available">Available On Shelf</option>
                <option value="Out of Stock">Checked Out (OOS)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results grid */}
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBooks.map((book) => {
              const isAvail = book.availableCount > 0;
              return (
                <div
                  key={book.id}
                  onClick={() => {
                    setSelectedBook(book);
                    setAiResponse('');
                  }}
                  className={`group border border-gray-150 rounded-xl p-4 bg-white hover:border-indigo-400 hover:shadow-md transition-all duration-200 relative overflow-hidden cursor-pointer ${
                    selectedBook?.id === book.id ? 'ring-2 ring-indigo-500 border-transparent shadow-xs' : ''
                  }`}
                >
                  {/* Visual status accent line */}
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${isAvail ? 'bg-emerald-500' : 'bg-rose-500'}`} />

                  <div className="pl-2">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[9px] font-bold tracking-wider text-indigo-700 bg-indigo-50 px-1.8 py-0.5 rounded border border-indigo-120">
                          {book.id}
                        </span>
                        {book.isNewArrival && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500 text-white font-black text-[8px] uppercase tracking-wider animate-pulse">
                            NEW
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1.5 shrink-0 font-medium">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isAvail ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' : 'bg-rose-50 text-rose-800 border border-rose-150'
                        }`}>
                          {isAvail ? `${book.availableCount}/${book.quantity} Available` : "Checked Out"}
                        </span>
                        <button
                          type="button"
                          id={`share-btn-${book.id}`}
                          title="Copy sharable deep-link"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShareBook(book.id);
                          }}
                          className="p-1 rounded-md bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-200 text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          {copiedBookId === book.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Share2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <h3 className="font-bold text-gray-950 text-sm leading-snug group-hover:text-indigo-600 transition-colors truncate">
                      {book.name}
                    </h3>

                    <p className="text-xs text-gray-400 mt-0.5 truncate font-medium">By {book.author}</p>

                    <div className="mt-3.5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                      <div className="flex items-center gap-1 text-gray-500">
                        <Layers className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{book.category}</span>
                      </div>
                      
                      <div className="flex items-center gap-1 bg-yellow-50 text-yellow-800 font-bold px-1.5 py-0.5 rounded text-[10px] border border-yellow-200/50">
                        <Star className="w-3 h-3 text-yellow-600 fill-yellow-600" />
                        <span>{book.avgRating} ({book.reviewCount})</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white border border-dashed border-gray-200 rounded-xl">
            <p className="text-gray-400 text-sm font-medium">No matches found. Try modifying filters.</p>
            <button
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
                setSearchField('All');
                setAvailabilityFilter('All');
                setShowTopRatedOnly(false);
              }}
              className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold mt-2 underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Books Sidepanel details, QR Codes, Reviews, and AI suggestions (4 COLS) */}
      <div className="lg:col-span-4 space-y-6">
        
        {selectedBook ? (
          <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-sm space-y-5 sticky top-20">
            {/* Header info */}
            <div className="flex justify-between items-start border-b border-gray-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold font-mono bg-indigo-50 border border-indigo-150 text-indigo-700 px-2 py-0.5 rounded">
                    {selectedBook.id}
                  </span>
                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{selectedBook.category}</span>
                </div>
                <h3 className="font-extrabold text-gray-950 text-base leading-tight mt-1">{selectedBook.name}</h3>
                <p className="text-xs text-gray-500 font-medium">Author: {selectedBook.author}</p>
              </div>
              <button 
                onClick={() => setSelectedBook(null)}
                className="text-gray-405 hover:text-gray-700 p-1 bg-gray-50 hover:bg-gray-100 rounded-md cursor-pointer transition-colors"
                title="Deselect Book"
              >
                <XCircle className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {/* Simulated QR Code generation segment */}
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-150 flex flex-col items-center text-center space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600 uppercase tracking-widest bg-white border border-gray-150 px-2.5 py-1 rounded-full">
                <QrCode className="w-3.5 h-3.5 text-indigo-600" />
                <span>Simulated Book QR Code</span>
              </div>
              
              {/* Render dynamic virtual QR block */}
              <div className="p-3 bg-white border border-gray-200 rounded-xl relative group">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${selectedBook.id}&color=312e81&bgcolor=ffffff`}
                  alt={`QR code for ${selectedBook.id}`}
                  referrerPolicy="no-referrer"
                  className="w-32 h-32 select-none border border-gray-100"
                  onError={(e) => {
                    // Fallback to high fidelity pixelated SVG mockup in case api is offline
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                
                {/* Fallback mockup UI */}
                <div className="w-32 h-32 bg-gray-900 rounded flex flex-wrap p-3 gap-1 grid grid-cols-4 hidden absolute inset-0">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <div key={i} className={`w-full h-full rounded-xs ${Math.random() > 0.4 ? 'bg-indigo-950' : 'bg-white'}`} />
                  ))}
                </div>
              </div>
              
              <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
                Scan via checkout "Simulated Scanner Camera" to issue or return this volumes instantly.
              </p>
            </div>

            {/* Direct Issue Book Action Module */}
            <div className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 border border-indigo-200/50 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 uppercase tracking-widest text-[10px]">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <span>Direct Book Issue</span>
                </div>
                {selectedBook.availableCount > 0 ? (
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-extrabold border border-emerald-200">
                    {selectedBook.availableCount} Available
                  </span>
                ) : (
                  <span className="text-[10px] bg-rose-50 text-rose-700 px-2 py-0.5 rounded font-extrabold border border-rose-200">
                    Out of Stock
                  </span>
                )}
              </div>

              {!showIssueForm ? (
                <button
                  type="button"
                  id="toggle-issue-form-btn"
                  onClick={() => setShowIssueForm(true)}
                  disabled={selectedBook.availableCount <= 0 || !onIssueBook}
                  className="w-full py-2 px-3 text-xs font-bold text-center text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:border-transparent rounded-lg cursor-pointer transition-colors shadow-xs"
                >
                  {selectedBook.availableCount <= 0 
                    ? "Copies Out of Stock" 
                    : !onIssueBook 
                      ? "Issue Feature Disabled" 
                      : currentUserRole === 'Admin' 
                        ? `Issue Book to Student` 
                        : `Check Out This Book (Self)`}
                </button>
              ) : (
                <form onSubmit={handleDirectIssueSubmit} className="space-y-3 pt-1 border-t border-slate-200/60 font-sans">
                  {directIssueError && (
                    <div className="text-[11px] font-bold text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-150 leading-snug">
                      {directIssueError}
                    </div>
                  )}

                  {directIssueSuccess && (
                    <div className="text-[11px] font-bold text-emerald-750 bg-emerald-50 p-2 rounded-lg border border-emerald-150 leading-snug">
                      {directIssueSuccess}
                    </div>
                  )}

                  {/* SELECT MEMBER (ADMIN ONLY) */}
                  {currentUserRole === 'Admin' ? (
                    <div className="space-y-1">
                      <label className="block text-[10px] font-black text-slate-605 uppercase tracking-wider pl-0.5">
                        Target Member/Student <span className="text-rose-500">*</span>
                      </label>
                      <select
                        required
                        value={directIssueUserId}
                        onChange={(e) => setDirectIssueUserId(e.target.value)}
                        className="w-full px-2.5 py-1.8 text-xs bg-white border border-gray-200 rounded-lg text-gray-750 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="">-- Choose Member Profile --</option>
                        {users.filter(u => u.role === 'Member' || !u.role).map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.id} - {u.name} ({u.username})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label className="block text-[10px] font-black text-slate-605 uppercase tracking-wider pl-0.5">
                        Issue To (Self)
                      </label>
                      <div className="p-2 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs font-semibold text-slate-700">
                        {currentUserName} ({currentUserId})
                      </div>
                    </div>
                  )}

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-black text-slate-605 uppercase tracking-wider pl-0.5">
                        Issue Date
                      </label>
                      <input
                        type="date"
                        required
                        value={directIssueDate}
                        onChange={(e) => {
                          setDirectIssueDate(e.target.value);
                          setDirectIssueDueDate(calculateDefaultDue(e.target.value));
                        }}
                        className="w-full px-2 py-1.5 text-2xs bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-hidden"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-black text-slate-605 uppercase tracking-wider pl-0.5">
                        Deadline / Due
                      </label>
                      <input
                        type="date"
                        required
                        value={directIssueDueDate}
                        onChange={(e) => setDirectIssueDueDate(e.target.value)}
                        className="w-full px-2 py-1.5 text-2xs bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowIssueForm(false);
                        setDirectIssueError('');
                        setDirectIssueSuccess('');
                      }}
                      className="flex-1 py-1.8 bg-gray-100 hover:bg-gray-200 text-gray-750 text-2xs rounded-lg font-bold text-center cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      id="confirm-direct-issue-btn"
                      className="flex-1 py-1.8 bg-indigo-600 hover:bg-indigo-700 text-white text-2xs rounded-lg font-black text-center cursor-pointer transition-colors shadow-xs"
                    >
                      Confirm Checkout
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* AI Assistant Summarization and info suggestion */}
            <div className="border border-indigo-150 rounded-xl overflow-hidden bg-indigo-50/20">
              <div className="bg-indigo-950 text-white px-3.5 py-2 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-300 animate-pulse" />
                  Gemini AI Library Assistant
                </span>
                
                <button
                  id="gemini-summarize-btn"
                  onClick={() => getAISuggestion(undefined, "summarize")}
                  disabled={aiLoading}
                  className="px-2 py-0.8 bg-indigo-805 hover:bg-slate-700 rounded text-[9px] text-indigo-200 border border-indigo-700/60 transition-colors uppercase cursor-pointer"
                >
                  {aiLoading ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : "Summarize"}
                </button>
              </div>

              <div className="p-3.5 space-y-3">
                {aiLoading ? (
                  <div className="py-8 text-center flex flex-col justify-center items-center text-xs text-indigo-950/70 font-medium">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mb-2" />
                    <p className="animate-pulse">Consulting Gemini for executive book summary...</p>
                  </div>
                ) : aiResponse ? (
                  <div className="text-xs text-indigo-950 leading-relaxed font-normal overflow-y-auto max-h-56 bg-white/70 p-2.5 rounded border border-indigo-100">
                    <div className="whitespace-pre-line font-serif">{aiResponse}</div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-xs text-gray-500 font-medium">
                    Click "Summarize" or feed custom cues to get AI summaries, target audience, and trivia facts!
                  </div>
                )}

                {/* Question builder */}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Ask AI anything about the volume..."
                    value={askPrompt}
                    onChange={(e) => setAskPrompt(e.target.value)}
                    className="flex-1 px-2.2 py-1 text-xs bg-white border border-indigo-200/60 rounded-md focus:outline-hidden text-gray-800"
                  />
                  <button
                    onClick={() => getAISuggestion(askPrompt)}
                    disabled={aiLoading || !askPrompt.trim()}
                    className="p-1 px-2.2 bg-indigo-600 text-white hover:bg-indigo-700 rounded text-xs transition-colors shrink-0 flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Peer Reviews log & review rater box */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase text-gray-400 tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-indigo-500" />
                Patron Classroom Reviews
              </h4>

              {/* Existing Reviews */}
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {(bookStats[selectedBook.id]?.reviews || []).length > 0 ? (
                  (bookStats[selectedBook.id]?.reviews || []).map((rev) => (
                    <div key={rev.id} className="p-2.5 bg-gray-50 rounded-lg text-xs border border-gray-150 space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-gray-800">{rev.userName}</span>
                        <span className="text-gray-400 font-medium font-mono">{rev.date}</span>
                      </div>
                      
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, rankIdx) => (
                          <Star 
                            key={rankIdx} 
                            className={`w-3 h-3 ${rankIdx < rev.rating ? 'text-yellow-501 fill-yellow-501' : 'text-gray-200'}`} 
                          />
                        ))}
                      </div>
                      
                      <p className="text-gray-650 leading-relaxed italic">"{rev.reviewText}"</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-4 text-xs text-gray-400 font-medium italic">
                    No classroom reviews published yet. Be the first!
                  </p>
                )}
              </div>

              {/* Submit novel review */}
              <form onSubmit={handleAddReview} className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase">My Star Rating</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <button
                        key={stars}
                        type="button"
                        onClick={() => setRating(stars)}
                        className="focus:outline-hidden cursor-pointer p-0.5"
                      >
                        <Star className={`w-4 h-4 ${stars <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 hover:text-yellow-400'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    placeholder="Write a brief, anonymous review guide..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    rows={2}
                    className="w-full p-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 text-gray-800"
                  />
                  <button
                    type="submit"
                    disabled={!reviewText.trim()}
                    className="absolute right-2 bottom-2 p-1.2 bg-indigo-600 font-semibold hover:bg-slate-700 text-white rounded text-[10px] cursor-pointer inline-flex items-center gap-1 shrink-0"
                  >
                    Post Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            
            {/* Top-Rated Books Leaderboard Panel widget */}
            <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-black uppercase text-gray-400 tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2.5">
                <Flame className="w-4 h-4 text-orange-505 shrink-0" />
                Highest-Rated Book Shelf
              </h3>

              <div className="space-y-3.5">
                {topRatedBooksList.map((topBook, index) => (
                  <div 
                    key={topBook.id}
                    onClick={() => {
                      setSelectedBook(topBook);
                      setAiResponse('');
                    }}
                    className="flex justify-between items-center gap-3 text-xs border-b border-gray-55 pb-2 cursor-pointer hover:text-indigo-600 transition-colors last:border-b-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold font-mono text-2xs ${
                        index === 0 ? 'bg-yellow-450/20 text-yellow-800' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {index + 1}
                      </span>
                      <div className="truncate-text max-w-44">
                        <h4 className="font-extrabold text-gray-950 truncate leading-snug">{topBook.name}</h4>
                        <p className="text-[10px] text-gray-400 truncate mt-0.5">By {topBook.author}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-0.8 bg-yellow-50 text-yellow-800 font-extrabold px-1.8 py-0.5 rounded text-[10px] border border-yellow-100/50">
                      <Star className="w-2.8 h-2.8 text-yellow-600 fill-yellow-600" />
                      <span>{topBook.avgRating}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* General helpful instructions */}
            <div className="bg-gradient-to-r from-indigo-950 to-indigo-900 text-indigo-100 rounded-xl p-5 border border-indigo-805 space-y-2.5 shadow-md">
              <h4 className="font-bold text-xs uppercase tracking-wide text-indigo-300">Catalog Actions</h4>
              <ul className="list-disc list-inside text-xs text-indigo-200/90 leading-relaxed font-semibold space-y-1">
                <li>Select a book card to scan QR codes and generate summaries.</li>
                <li>Write peer star rankings for student research.</li>
                <li>Sort search queries by IDs or Subjects.</li>
              </ul>
            </div>
            
          </div>
        )}

      </div>

      {/* Floating Scan Button to bottom-right corner */}
      <button
        type="button"
        id="floating-qr-scan-btn"
        title="Open QR scanner view"
        onClick={() => {
          setScannerError(null);
          setScannerSuccess(null);
          setShowScanner(true);
        }}
        className="fixed bottom-24 md:bottom-8 right-6 md:right-8 z-40 flex items-center gap-2 px-4.5 py-3 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold uppercase tracking-wider text-[10px] sm:text-xs rounded-full shadow-2xl transition-all duration-200 transform hover:scale-105 active:scale-95 border border-indigo-500/30 cursor-pointer animate-fade-in group"
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <Camera className="w-4 h-4 text-indigo-200 group-hover:text-white transition-colors" />
        <span>Scan QR Code</span>
      </button>

      {/* Simulated Scanner Viewfinder Overlay Modal */}
      {showScanner && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full space-y-5 text-indigo-100 shadow-2xl relative">
            <button 
              type="button"
              onClick={() => {
                setShowScanner(false);
                setScannerError(null);
                setScannerSuccess(null);
              }}
              className="absolute right-4 top-4 p-1.5 rounded-md hover:bg-slate-800 text-slate-400 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-300 font-extrabold uppercase text-[10px] tracking-wider rounded-full border border-indigo-500/20">
                <Camera className="w-3.5 h-3.5 animate-pulse" /> Live Book Scanner Active
              </div>
              <h4 className="font-extrabold text-base text-white mt-1">Catalog QR Code Finder</h4>
              <p className="text-xs text-slate-400 font-medium">Aim simulated camera at a book QR label to display detail indices immediately.</p>
            </div>

            {/* Pulsing Viewfinder layout */}
            <div className="aspect-square bg-slate-950/80 rounded-xl relative overflow-hidden border border-indigo-500/30 max-w-[220px] mx-auto flex items-center justify-center p-6 shadow-inner">
              <div className="absolute inset-4 border border-dashed border-indigo-400/40 rounded-lg animate-pulse" />
              {/* Laser beam */}
              <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_#6366f1] animate-bounce w-full top-1/2" />
              
              <div className="z-10 text-center space-y-2 p-3 bg-slate-900/95 rounded-xl border border-slate-800/80 max-w-full">
                <QrCode className="w-8 h-8 text-indigo-400 mx-auto animate-pulse" />
                <span className="text-[10px] text-indigo-200 font-bold uppercase tracking-wider block">Ready to Scan</span>
              </div>
            </div>

            {/* Error notification banner */}
            {scannerError && (
              <div className="p-3 bg-rose-950/50 border border-rose-800 text-rose-200 text-xs rounded-lg font-medium text-center animate-fade-in">
                {scannerError}
              </div>
            )}

            {/* Success notification banner */}
            {scannerSuccess && (
              <div className="p-3 bg-emerald-950/50 border border-emerald-800 text-emerald-200 text-xs rounded-lg font-bold text-center animate-pulse">
                {scannerSuccess}
              </div>
            )}

            {/* Recent Scans list */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-indigo-400 animate-spin-slow" />
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold">Recent Scans (Last 5)</span>
                </div>
                {recentScans.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="flex items-center gap-1 px-2.5 py-1 bg-indigo-950/80 hover:bg-indigo-650 text-[10px] text-indigo-300 hover:text-white font-bold uppercase tracking-wider rounded-md border border-indigo-900 hover:border-indigo-500/50 transition-colors cursor-pointer"
                    title="Export recent scans to CSV file"
                  >
                    <Download className="w-3 h-3" />
                    <span>Export CSV</span>
                  </button>
                )}
              </div>
              
              {recentScans.length > 0 ? (
                <div className="space-y-1">
                  {recentScans.map(scannedId => {
                    const matchedBook = books.find(b => b.id === scannedId);
                    return (
                      <button
                        key={`recent-${scannedId}`}
                        type="button"
                        onClick={() => handleExecuteScannedBook(scannedId)}
                        className="w-full text-left p-1.5 px-2 bg-slate-950/45 hover:bg-slate-950/80 border border-slate-800/80 hover:border-indigo-500/50 rounded-lg text-[10px] sm:text-[11px] flex items-center justify-between gap-2 overflow-hidden transition-all duration-150 cursor-pointer group"
                      >
                        <div className="truncate flex-1 min-w-0">
                          <span className="font-extrabold font-mono text-indigo-400 mr-1.5 text-[9px] sm:text-[10px]">[{scannedId}]</span>
                          <span className="text-slate-300 font-medium group-hover:text-white transition-colors truncate">
                            {matchedBook ? matchedBook.name : 'Unknown Volume'}
                          </span>
                        </div>
                        <span className="text-[8px] sm:text-[9px] text-indigo-500 font-bold uppercase tracking-wider shrink-0 group-hover:text-indigo-400 transition-colors">Select &rarr;</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[10px] text-slate-500 italic font-medium pl-1">
                  No books scanned recently.
                </p>
              )}
            </div>

            {/* Scan choices block to Mock Scan */}
            <div className="space-y-2 pt-1 pb-1">
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black text-center block">Detect Simulated QR Label</span>
              
              <div className="grid grid-cols-2 gap-2 overflow-y-auto max-h-36 pr-1">
                {books.map(b => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleExecuteScannedBook(b.id)}
                    className="p-2 py-2.5 bg-indigo-950/40 hover:bg-indigo-600/35 border border-indigo-900 rounded-lg text-[10px] font-bold font-mono text-center truncate cursor-pointer transition-all duration-150 text-indigo-300 hover:text-white"
                    title={b.name}
                  >
                    Scan: {b.id}
                  </button>
                ))}
              </div>
            </div>
            
            <p className="text-[10px] text-center text-slate-500 leading-normal font-medium">
              Detecting an inventory label clears active category/search constraints and selects the volume's rich index.
            </p>
          </div>
        </div>
      )}
      
    </div>
  );
}
