/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { Book, IssueRecord } from './types';
import {
  initializeStorage,
  getBooks,
  saveBooks,
  getIssues,
  saveIssues,
  getUsers,
  saveUsers,
  getSystemDate,
  setSystemDate,
  DEFAULT_CURRENT_DATE
} from './data';
import Login from './components/Login';
import BookSearch from './components/BookSearch';
import BookManagement from './components/BookManagement';
import UserManagement from './components/UserManagement';
import IssueReturn from './components/IssueReturn';
import Reports from './components/Reports';

// Icons
import {
  Library,
  LogOut,
  Calendar,
  Search,
  BookOpen,
  Users,
  CheckSquare,
  FileBarChart,
  User as UserIcon,
  HelpCircle,
  TrendingUp,
  CreditCard,
  Clock,
  CheckCircle2,
  CalendarDays
} from 'lucide-react';

interface AuthenticatedUser {
  id: string;
  username: string;
  role: 'Admin' | 'Member';
  name: string;
  contact: string;
}

export default function App() {
  const [session, setSession] = useState<AuthenticatedUser | null>(null);
  
  // States of Databases
  const [books, setBooks] = useState<Book[]>([]);
  const [issues, setIssues] = useState<IssueRecord[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [activeSystemDate, setActiveSystemDate] = useState(DEFAULT_CURRENT_DATE);

  // Librarian Navigation
  const [adminTab, setAdminTab] = useState<'Catalog' | 'Inventory' | 'Patrons' | 'Circulation' | 'Reports'>('Reports');
  
  // Student Navigation
  const [memberTab, setMemberTab] = useState<'Search' | 'MyDues'>('Search');

  // Load state on mount
  useEffect(() => {
    initializeStorage();
    setBooks(getBooks());
    setIssues(getIssues());
    setUsers(getUsers());
    setActiveSystemDate(getSystemDate());
  }, []);

  // Update dynamic fines every time system date changes
  const handleSystemDateChange = (newDate: string) => {
    setSystemDate(newDate);
    setActiveSystemDate(newDate);
    
    // Reload issues so dynamic fine calculation runs with the new comparison date
    const updatedIssues = getIssues();
    setIssues(updatedIssues);
    saveIssues(updatedIssues);
  };

  const handleFastForward = (days: number) => {
    const current = new Date(activeSystemDate);
    current.setDate(current.getDate() + days);
    const dateStr = current.toISOString().split('T')[0];
    handleSystemDateChange(dateStr);
  };

  // Add Book
  const handleAddBook = (newBook: Book) => {
    const upBooks = [...books, newBook];
    setBooks(upBooks);
    saveBooks(upBooks);
  };

  // Update Book
  const handleUpdateBook = (updatedBook: Book) => {
    const upBooks = books.map((b) => (b.id === updatedBook.id ? updatedBook : b));
    setBooks(upBooks);
    saveBooks(upBooks);
  };

  // Delete Book
  const handleDeleteBook = (id: string) => {
    const upBooks = books.filter((b) => b.id !== id);
    setBooks(upBooks);
    saveBooks(upBooks);
  };

  // Register User
  const handleAddUser = (newUser: any) => {
    const upUsers = [...users, newUser];
    setUsers(upUsers);
    saveUsers(upUsers);
  };

  // Issue Book circulation logic
  const handleIssueBook = (newRecord: IssueRecord) => {
    // 1. Append Issue Record
    const upIssues = [...issues, newRecord];
    setIssues(upIssues);
    saveIssues(upIssues);

    // 2. Decrement availability in books
    const upBooks = books.map((b) => {
      if (b.id === newRecord.bookId) {
        const nextAvail = Math.max(0, b.availableCount - 1);
        return {
          ...b,
          availableCount: nextAvail,
          status: nextAvail > 0 ? ('Available' as const) : ('Out of Stock' as const)
        };
      }
      return b;
    });
    setBooks(upBooks);
    saveBooks(upBooks);
  };

  // Return Book circulation logic
  const handleReturnBook = (issueId: string, returnDateStr: string) => {
    const originalIssue = issues.find((i) => i.id === issueId);
    if (!originalIssue) return;

    // 1. Mark returned and freeze outstanding fine
    const upIssues = issues.map((iss) => {
      if (iss.id === issueId) {
        return {
          ...iss,
          returnDate: returnDateStr,
          status: 'Returned' as const
          // fine is automatically calculated at frozen value when returned in storage
        };
      }
      return iss;
    });
    setIssues(upIssues);
    saveIssues(upIssues);

    // 2. Increment availability on books shelf
    const upBooks = books.map((b) => {
      if (b.id === originalIssue.bookId) {
        const nextAvail = Math.min(b.quantity, b.availableCount + 1);
        return {
          ...b,
          availableCount: nextAvail,
          status: nextAvail > 0 ? ('Available' as const) : ('Out of Stock' as const)
        };
      }
      return b;
    });
    setBooks(upBooks);
    saveBooks(upBooks);
  };

  const handleLogout = () => {
    setSession(null);
  };

  // Calculate student personal active issues
  const myIssues = session
    ? issues.filter((iss) => iss.userId === session.id && iss.status === 'Issued')
    : [];

  const myReturns = session
    ? issues.filter((iss) => iss.userId === session.id && iss.status === 'Returned')
    : [];

  const myTotalFines = session
    ? issues.filter((iss) => iss.userId === session.id).reduce((acc, c) => acc + c.fineAmount, 0)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans">
      
      {/* Header NavBar when Authenticated */}
      {session && (
        <header className="bg-indigo-950 text-white shadow-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Title / Logo */}
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-800 rounded-xl border border-indigo-700">
                <Library className="w-5 h-5 text-indigo-300" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">Athens LMS</h1>
                <p className="text-[10px] text-indigo-300 uppercase tracking-wider font-semibold">
                  Library Management Suite
                </p>
              </div>
            </div>

            {/* Simulated UTC System Clock Date Control Desk */}
            <div className="flex items-center gap-3 bg-indigo-900/40 p-2 rounded-xl border border-indigo-800/80 text-xs text-indigo-200">
              <div className="flex items-center gap-1.5 font-semibold">
                <Clock className="w-4 h-4 text-indigo-400" />
                <span>Simulated Clock Date:</span>
              </div>
              <input
                type="date"
                value={activeSystemDate}
                onChange={(e) => handleSystemDateChange(e.target.value)}
                className="bg-indigo-950 border border-indigo-700/60 rounded px-2.2 py-1 select-none focus:outline-hidden text-white font-mono font-bold text-xs"
              />
              <div className="flex gap-1">
                <button
                  id="date-fast-forward-7d"
                  onClick={() => handleFastForward(7)}
                  className="px-2 py-1 bg-indigo-800 hover:bg-slate-700 rounded text-[10px] font-bold tracking-tight text-indigo-100 transition-colors uppercase shrink-0 cursor-pointer"
                  title="Forward 7 days"
                >
                  +7 Days
                </button>
                <button
                  id="date-reset-clock"
                  onClick={() => handleSystemDateChange(DEFAULT_CURRENT_DATE)}
                  className="px-2 py-1 bg-indigo-900 hover:bg-slate-800 rounded text-[10px] font-bold text-indigo-300 hover:text-white transition-colors uppercase shrink-0 cursor-pointer animate-pulse"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* User credentials / Profile actions */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="block text-sm font-semibold text-white leading-none">
                  {session.name}
                </span>
                <span className="inline-flex mt-1 px-2 py-0.5 text-[10px] uppercase font-bold text-yellow-500 bg-yellow-405/10 rounded border border-yellow-500/20">
                  {session.role === 'Admin' ? 'Librarian (Staff)' : `Student: ${session.id}`}
                </span>
              </div>
              <button
                id="signout-button"
                onClick={handleLogout}
                className="p-2 text-indigo-200 hover:text-white bg-indigo-900/50 hover:bg-indigo-900 border border-indigo-850 hover:border-indigo-700 rounded-xl cursor-pointer transition-all duration-150"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          {!session ? (
            <Login onLoginSuccess={(u) => setSession(u)} />
          ) : session.role === 'Admin' ? (
            
            /* LIBRARIAN STAFF DASHBOARD ARCHITECTURE */
            <div key="admin-dashboard" className="space-y-6 animate-fade-in">
              {/* Toolbar Tab Selection Row */}
              <div className="bg-white border border-gray-150 rounded-xl p-2.5 flex flex-wrap gap-1.5 shadow-xs">
                {/* Tab 1: Reports Dashboard */}
                <button
                  id="admin-nav-reports"
                  onClick={() => setAdminTab('Reports')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                    adminTab === 'Reports'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-gray-650 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <FileBarChart className="w-4 h-4" /> Dashboard Analytics
                </button>

                {/* Tab 2: Book Catalog Search */}
                <button
                  id="admin-nav-catalog"
                  onClick={() => setAdminTab('Catalog')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                    adminTab === 'Catalog'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-gray-650 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Search className="w-4 h-4" /> Search Catalog
                </button>

                {/* Tab 3: Books Management CRUD */}
                <button
                  id="admin-nav-inventory"
                  onClick={() => setAdminTab('Inventory')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                    adminTab === 'Inventory'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-gray-650 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <BookOpen className="w-4 h-4" /> Inventory Management
                </button>

                {/* Tab 4: Circulation Desk Issue/Return */}
                <button
                  id="admin-nav-circulation"
                  onClick={() => setAdminTab('Circulation')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                    adminTab === 'Circulation'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-gray-650 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <CheckSquare className="w-4 h-4" /> Circulation Desk
                </button>

                {/* Tab 5: Patron Directory */}
                <button
                  id="admin-nav-patrons"
                  onClick={() => setAdminTab('Patrons')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                    adminTab === 'Patrons'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-gray-650 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Users className="w-4 h-4" /> Student Patrons
                </button>
              </div>

              {/* Central Panel Layout for select tabs */}
              <div className="py-2">
                {adminTab === 'Reports' && (
                  <Reports books={books} users={users} issues={issues} />
                )}
                {adminTab === 'Catalog' && (
                  <BookSearch books={books} />
                )}
                {adminTab === 'Inventory' && (
                  <BookManagement
                    books={books}
                    issues={issues}
                    onAddBook={handleAddBook}
                    onUpdateBook={handleUpdateBook}
                    onDeleteBook={handleDeleteBook}
                  />
                )}
                {adminTab === 'Circulation' && (
                  <IssueReturn
                    books={books}
                    users={users.filter(u => u.role === 'Member')}
                    issues={issues}
                    onIssueBook={handleIssueBook}
                    onReturnBook={handleReturnBook}
                  />
                )}
                {adminTab === 'Patrons' && (
                  <UserManagement
                    users={users}
                    issues={issues}
                    books={books}
                    onAddUser={handleAddUser}
                  />
                )}
              </div>
            </div>
          ) : (
            
            /* REGULAR STUDENT/MEMBER USER INTERFACE */
            <div key="member-dashboard" className="space-y-6 animate-fade-in">
              {/* Member Dashboard Stats Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Stat block 1 */}
                <div className="bg-emerald-50 border border-emerald-150 rounded-2xl p-4 flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl text-emerald-700 shadow-xs shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest">Active Books Checked-out</h4>
                    <p className="text-2xl font-black text-emerald-950 font-mono mt-0.5">{myIssues.length}</p>
                    <p className="text-xs text-emerald-700">Must be returned before deadline dates</p>
                  </div>
                </div>

                {/* Stat block 2 */}
                <div className="bg-rose-50 border border-rose-150 rounded-2xl p-4 flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl text-rose-700 shadow-xs shrink-0">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-rose-800 uppercase tracking-widest">Calculated Late Penalties</h4>
                    <p className="text-2xl font-black text-rose-950 font-mono mt-0.5">Rs. {myTotalFines}</p>
                    <p className="text-xs text-rose-700 font-medium">Accumulating Rs. 10/day per late book</p>
                  </div>
                </div>

                {/* Stat block 3 */}
                <div className="bg-indigo-50 border border-indigo-150 rounded-2xl p-4 flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl text-indigo-700 shadow-xs shrink-0">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-indigo-800 uppercase tracking-widest">Current Simulated Date</h4>
                    <p className="text-lg font-black text-indigo-950 font-mono mt-1">{activeSystemDate}</p>
                    <p className="text-xs text-indigo-705">Adjust date in header to simulate latency</p>
                  </div>
                </div>
              </div>

              {/* Navigation tabs for patrons */}
              <div className="flex border-b border-gray-200">
                <button
                  id="student-nav-search"
                  onClick={() => setMemberTab('Search')}
                  className={`py-3 px-5 font-bold text-xs uppercase tracking-wider cursor-pointer border-b-2 -mb-px transition-colors ${
                    memberTab === 'Search'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Search Available Volumes
                </button>
                <button
                  id="student-nav-dues"
                  onClick={() => setMemberTab('MyDues')}
                  className={`py-3 px-5 font-bold text-xs uppercase tracking-wider cursor-pointer border-b-2 -mb-px transition-colors ${
                    memberTab === 'MyDues'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  My Checked-Out Books ({myIssues.length})
                </button>
              </div>

              {/* Render select tab info */}
              <div className="space-y-6">
                {memberTab === 'Search' && (
                  <BookSearch books={books} />
                )}

                {memberTab === 'MyDues' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Active Checkouts - Left 8 COLS */}
                    <div className="lg:col-span-8 space-y-4">
                      <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs">
                        <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <BookOpen className="w-5 h-5 text-indigo-500" />
                          Currently Issued Books
                        </h3>

                        {myIssues.length > 0 ? (
                          <div className="space-y-4">
                            {myIssues.map((it) => {
                              const relatedBook = books.find((b) => b.id === it.bookId);
                              const isOverdue = new Date(activeSystemDate) > new Date(it.dueDate);
                              return (
                                <div
                                  key={it.id}
                                  id={`student-active-row-${it.id}`}
                                  className={`p-4 border rounded-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-150 ${
                                    isOverdue
                                      ? 'bg-rose-50/40 border-rose-200 hover:bg-rose-50/70 shadow-xs'
                                      : 'bg-gray-50/50 border-gray-150 hover:bg-white hover:shadow-xs'
                                  }`}
                                >
                                  {/* Overdue visual left indicator strip */}
                                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${isOverdue ? 'bg-rose-500' : 'bg-indigo-500'}`} />

                                  <div className="pl-2 space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-2xs font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded border border-indigo-100">
                                        {it.bookId}
                                      </span>
                                      <span className="text-[10px] font-bold text-gray-400 font-mono">ISSUE ID: {it.id}</span>
                                    </div>
                                    <h4 className="font-bold text-gray-950 text-sm leading-tight">
                                      {relatedBook?.name || 'Unknown Title'}
                                    </h4>
                                    <p className="text-xs text-gray-500">By {relatedBook?.author || 'Unknown'}</p>
                                  </div>

                                  <div className="flex flex-col md:flex-row md:items-center gap-6 text-xs text-gray-650 pr-2">
                                    {/* Issue and due dates status */}
                                    <div className="space-y-1 md:text-right">
                                      <div>
                                        <span className="text-gray-400">Issued:</span> <span className="font-mono font-medium">{it.issueDate}</span>
                                      </div>
                                      <div>
                                        <span className="text-gray-400">Due:</span> <span className="font-mono font-bold text-indigo-900">{it.dueDate}</span>
                                      </div>
                                    </div>

                                    {/* Dynamic calculated late fine */}
                                    <div className="md:text-right shrink-0">
                                      <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Late Fine</span>
                                      <span className={`font-mono font-black text-sm ${it.fineAmount > 0 ? 'text-rose-650' : 'text-emerald-700'}`}>
                                        Rs. {it.fineAmount}
                                      </span>
                                      {isOverdue && (
                                        <span className="block text-[9px] text-rose-500 font-bold uppercase mt-0.5 mt-0.5">Overdue</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl bg-gray-50/50 text-gray-400 text-sm">
                            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
                            <p className="font-medium">No active outstanding checkout books!</p>
                            <p className="text-xs text-gray-400 mt-1">Your library account is healthy and clear.</p>
                          </div>
                        )}
                      </div>

                      {/* Returns list history */}
                      {myReturns.length > 0 && (
                        <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs">
                          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
                            History of Returned Books ({myReturns.length})
                          </h3>
                          <div className="divide-y divide-gray-150">
                            {myReturns.map((rec) => {
                              const relatedBook = books.find((b) => b.id === rec.bookId);
                              return (
                                <div key={rec.id} className="py-2.5 flex justify-between items-center text-xs">
                                  <div>
                                    <span className="font-bold text-gray-800 leading-tight block">
                                      {relatedBook?.name || 'Book Title'}
                                    </span>
                                    <span className="text-[10px] text-gray-400 font-mono mt-0.5">Returned on: {rec.returnDate}</span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    {rec.fineAmount > 0 && (
                                      <span className="text-rose-650 font-mono font-semibold">Fine Paid: Rs. {rec.fineAmount}</span>
                                    )}
                                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 font-semibold text-2xs rounded-full border border-emerald-150">
                                      Completed
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Quick guidelines - Right 4 COLS */}
                    <div className="lg:col-span-4 space-y-4">
                      {/* Personal contact detail display block */}
                      <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3 block">My Profile Details</h3>
                        <div className="space-y-2 text-xs text-gray-650">
                          <div>
                            <span className="text-gray-400 font-medium">Student UID:</span>
                            <span className="font-mono text-gray-800 font-bold ml-1.5">{session.id}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium font-medium">Username:</span>
                            <span className="text-gray-800 font-semibold ml-1.5">{session.username}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium">Registered Inbox:</span>
                            <span className="text-gray-900 font-medium ml-1.5 truncate max-w-44 block">{session.contact}</span>
                          </div>
                        </div>
                      </div>

                      {/* Policy Guideline */}
                      <div className="bg-indigo-30 mx-auto rounded-xl p-5 border border-indigo-150/70 text-xs text-indigo-950 space-y-3 bg-amber-50/50 border-amber-200">
                        <h4 className="font-bold flex items-center gap-1 text-[11px] uppercase tracking-wider text-amber-800">
                          <CalendarDays className="w-4 h-4" /> Circulation Regulations
                        </h4>
                        <ul className="list-disc list-inside space-y-1.5 text-amber-900/90 leading-relaxed font-medium">
                          <li>Checkouts are approved for up to <span className="font-bold">14 calendar days</span> max.</li>
                          <li>Late check-ins trigger an automatic administrative fine of <span className="font-bold text-red-700">Rs. 10.00 Rs per day</span>.</li>
                          <li>Ensure bookshelves display "Available" status on selected books.</li>
                          <li>Sign out securely once sessions are complete.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Humble, clean professional Footer */}
      <footer className="border-t border-gray-150 bg-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-400 font-medium gap-2">
          <span>Athens Library Management Suite • System v2.10</span>
          <span>University Campus Networks • Synchronized to Local Date</span>
        </div>
      </footer>
    </div>
  );
}
