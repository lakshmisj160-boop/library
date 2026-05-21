/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useId, useEffect } from 'react';
import { Book, IssueRecord, EmailLog } from '../types';
import { 
  DEFAULT_CURRENT_DATE, 
  getSystemDate, 
  getEmailLogs, 
  saveEmailLogs 
} from '../data';
import { 
  BookOpen, 
  User as UserIcon, 
  Calendar, 
  CheckSquare, 
  Inbox, 
  AlertCircle, 
  RefreshCw, 
  Layers, 
  QrCode, 
  Mail, 
  Camera, 
  X, 
  Sparkles,
  Send,
  CheckCircle,
  Clock
} from 'lucide-react';

interface IssueReturnProps {
  books: Book[];
  users: Array<{ id: string; username: string; name: string; contact: string }>;
  issues: IssueRecord[];
  onIssueBook: (issue: IssueRecord) => void;
  onReturnBook: (issueId: string, returnDate: string) => void;
}

export default function IssueReturn({ books, users, issues, onIssueBook, onReturnBook }: IssueReturnProps) {
  const [selectedBookId, setSelectedBookId] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  
  // Dates default setting
  const activeSystemDate = getSystemDate();
  const [issueDate, setIssueDate] = useState(activeSystemDate);
  
  // Simulated Camera Scanner state
  const [showScanner, setShowScanner] = useState(false);
  const [scannerTarget, setScannerTarget] = useState<'Book' | 'Patron' | null>(null);

  // Email Reminder State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [selectedOverdueIssue, setSelectedOverdueIssue] = useState<IssueRecord | null>(null);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [customSubject, setCustomSubject] = useState('');
  const [customBody, setCustomBody] = useState('');

  // Default due is 14 days later
  const calculateDefaultDue = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      d.setDate(d.getDate() + 14);
      return d.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const [dueDate, setDueDate] = useState(() => calculateDefaultDue(activeSystemDate));
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // form element IDs
  const bookSelectId = useId();
  const userSelectId = useId();
  const issueDateId = useId();
  const dueDateId = useId();

  useEffect(() => {
    setEmailLogs(getEmailLogs());
  }, []);

  // Handle system date sync
  const updateIssueDateBySystemValue = () => {
    const curSystem = getSystemDate();
    setIssueDate(curSystem);
    setDueDate(calculateDefaultDue(curSystem));
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!selectedBookId || !selectedUserId) {
      setErrorMsg('Please select both a Book and a Member to issue.');
      return;
    }

    if (!issueDate || !dueDate) {
      setErrorMsg('Please provide both Issue and Due dates.');
      return;
    }

    const book = books.find((b) => b.id === selectedBookId);
    const user = users.find((u) => u.id === selectedUserId);

    if (!book) {
      setErrorMsg('Invalid Book Selected!');
      return;
    }
    if (!user) {
      setErrorMsg('Invalid Member Selected!');
      return;
    }

    // Availability Check
    if (book.availableCount <= 0) {
      setErrorMsg(`"${book.name}" is currently Out of Stock (0 available on shelf).`);
      return;
    }

    // Check duplicate active issue logic (Same member, same book, currently checked out)
    const isAlreadyIssued = issues.some(
      (iss) => iss.userId === selectedUserId && iss.bookId === selectedBookId && iss.status === 'Issued'
    );
    if (isAlreadyIssued) {
      setErrorMsg(`"${book.name}" is already issued to "${user.name}" and has not been returned yet.`);
      return;
    }

    // Generate Issue ID
    const nextIssueNum = issues.length + 1;
    const newIssueId = `I${String(nextIssueNum).padStart(3, '0')}`;

    const newRecord: IssueRecord = {
      id: newIssueId,
      bookId: selectedBookId,
      userId: selectedUserId,
      issueDate: issueDate,
      dueDate: dueDate,
      returnDate: null,
      fineAmount: 0,
      status: 'Issued'
    };

    onIssueBook(newRecord);
    setSuccessMsg(`Successfully issued "${book.name}" to member ID: ${selectedUserId}! Record generated (${newIssueId}).`);
    
    // Clear selections
    setSelectedBookId('');
    setSelectedUserId('');
  };

  const handleReturnAction = (issueId: string) => {
    setErrorMsg('');
    setSuccessMsg('');

    const issueRec = issues.find((i) => i.id === issueId);
    if (!issueRec) return;

    const returnSystemDate = getSystemDate();
    onReturnBook(issueId, returnSystemDate);

    const relatedBook = books.find((b) => b.id === issueRec.bookId);
    setSuccessMsg(`Successfully checked in Book. Returned copy of "${relatedBook?.name || 'Book'}" updated!`);
  };

  // Launch Simulated QR code scan finder
  const startScanning = (target: 'Book' | 'Patron') => {
    setScannerTarget(target);
    setShowScanner(true);
  };

  const executeScannedSelection = (scannedId: string) => {
    if (scannerTarget === 'Book') {
      const bFound = books.find(b => b.id === scannedId);
      if (bFound) {
        setSelectedBookId(scannedId);
        setSuccessMsg(`QR Code scanned: Found Book "${bFound.name}" (${scannedId})`);
      } else {
        setErrorMsg(`QR Code error: Book ID ${scannedId} not registered in catalog!`);
      }
    } else if (scannerTarget === 'Patron') {
      const uFound = users.find(u => u.id === scannedId);
      if (uFound) {
        setSelectedUserId(scannedId);
        setSuccessMsg(`QR Code scanned: Found Patron "${uFound.name}" (${scannedId})`);
      } else {
        setErrorMsg(`QR Code error: Member ID ${scannedId} not found in student base.`);
      }
    }
    setShowScanner(false);
  };

  // Prep Overdue Email Remainder
  const openEmailModal = (issue: IssueRecord) => {
    const student = users.find(u => u.id === issue.userId);
    const book = books.find(b => b.id === issue.bookId);
    if (!student || !book) return;

    setSelectedOverdueIssue(issue);
    setCustomSubject(`OVERDUE LIBRARY BOOK NOTICE: ${book.name}`);
    setCustomBody(`Dear ${student.name},\n\nOur campus records indicate that the library book "${book.name}" (ID: ${book.id}) which was checked out by you on ${issue.issueDate} was due on ${issue.dueDate}.\n\nThis volume is currently overdue with an accrued late penalty of Rs. ${issue.fineAmount || 0}.\n\nPlease return this book to the circulation desk as soon as possible to prevent further late fine accumulations.\n\nWarm regards,\nAthens Campus Library Staff`);
    setShowEmailModal(true);
  };

  const submitOverdueEmail = () => {
    if (!selectedOverdueIssue) return;
    const student = users.find(u => u.id === selectedOverdueIssue.userId);
    const book = books.find(b => b.id === selectedOverdueIssue.bookId);
    if (!student || !book) return;

    const newLog: EmailLog = {
      id: "EM_" + Date.now().toString().slice(-4),
      recipientEmail: student.contact,
      recipientName: student.name,
      bookTitle: book.name,
      dueDate: selectedOverdueIssue.dueDate,
      sentDate: getSystemDate(),
      subject: customSubject,
      body: customBody
    };

    const updatedLogs = [newLog, ...emailLogs];
    setEmailLogs(updatedLogs);
    saveEmailLogs(updatedLogs);

    setSuccessMsg(`Due date email notification remainder dispatched to ${student.name} (${student.contact}) successfully.`);
    setShowEmailModal(false);
    setSelectedOverdueIssue(null);
  };

  // List active outstanding books
  const activeIssues = issues.filter((iss) => iss.status === 'Issued');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-600" />
            Book Circulation Desk
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Check volumes out using high-definition QR scans or collect checked-in returns.
          </p>
        </div>
        <button
          id="sync-date-circulation-desk"
          onClick={updateIssueDateBySystemValue}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-650 bg-gray-100 hover:bg-gray-200 border border-gray-250 rounded-lg cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5 animate-spin-hover" /> Sync System Clock ({activeSystemDate})
        </button>
      </div>

      {errorMsg && (
        <div id="circulation-error" className="flex items-start gap-2.5 p-4 bg-rose-50 border border-rose-150 text-rose-800 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div id="circulation-success" className="flex items-start gap-2.5 p-4 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-lg text-sm">
          <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Simulated Scanner Camera Viewfinder Module overlay */}
      {showScanner && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-5 text-indigo-100 shadow-2xl relative">
            <button 
              onClick={() => setShowScanner(false)}
              className="absolute right-4 top-4 p-1 rounded-md hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-300 font-extrabold uppercase text-[10px] tracking-wider rounded-full border border-indigo-500/20">
                <Camera className="w-3.5 h-3.5" /> Live Scanner Active
              </div>
              <h4 className="font-extrabold text-base text-white mt-1">Simulated Gate Camera Scan</h4>
              <p className="text-xs text-slate-400">Aim camera at book QR labels or student ID badges to capture.</p>
            </div>

            {/* Pulsing Viewfinder layout */}
            <div className="aspect-square bg-slate-950/80 rounded-xl relative overflow-hidden border border-indigo-500/30 max-w-[280px] mx-auto flex items-center justify-center p-6">
              <div className="absolute inset-4 border border-dashed border-indigo-400/40 rounded-lg" />
              {/* Laser beam */}
              <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_#6366f1] animate-bounce w-full top-1/2" />
              
              <div className="z-10 text-center space-y-1.5 p-4 bg-slate-900/90 rounded-xl border border-slate-800/80 max-w-full">
                <QrCode className="w-8 h-8 text-indigo-400 mx-auto animate-pulse" />
                <span className="text-[10px] text-indigo-200 font-bold uppercase tracking-wider block">Scanning for: {scannerTarget}</span>
              </div>
            </div>

            {/* Scan choices block to Mock Scan */}
            <div className="space-y-2">
              <span className="text-2xs uppercase tracking-widest text-slate-500 font-bold text-center block">Simulate QR Label Detection</span>
              
              <div className="grid grid-cols-2 gap-2 overflow-y-auto max-h-36 pr-1">
                {scannerTarget === 'Book' ? (
                  books.map(b => (
                    <button
                      key={b.id}
                      onClick={() => executeScannedSelection(b.id)}
                      className="p-2 py-2.5 bg-indigo-950/40 hover:bg-indigo-600/35 border border-indigo-900 rounded-lg text-2xs font-bold font-mono text-center truncate cursor-pointer transition-colors"
                      title={b.name}
                    >
                      Scan: {b.id} ({b.name})
                    </button>
                  ))
                ) : (
                  users.map(u => (
                    <button
                      key={u.id}
                      onClick={() => executeScannedSelection(u.id)}
                      className="p-2 py-2.5 bg-indigo-950/40 hover:bg-indigo-600/35 border border-indigo-900 rounded-lg text-2xs font-bold font-mono text-center truncate cursor-pointer transition-colors"
                      title={u.name}
                    >
                      Scan ID: {u.id} ({u.name})
                    </button>
                  ))
                )}
              </div>
            </div>
            
            <p className="text-[10px] text-center text-slate-500">
              Note: High speed scanning integrates database relations completely.
            </p>
          </div>
        </div>
      )}

      {/* Due Date reminder Modal Form */}
      {showEmailModal && selectedOverdueIssue && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white border border-gray-150 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
            <button 
              onClick={() => {
                setShowEmailModal(false);
                setSelectedOverdueIssue(null);
              }}
              className="absolute right-4 top-4 p-1 rounded-md hover:bg-gray-100 text-gray-400 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-600" />
              <h4 className="font-extrabold text-base text-gray-900">Send Overdue Library Notification</h4>
            </div>

            <div className="space-y-3 font-medium text-xs">
              <div>
                <label className="block text-2xs uppercase tracking-widest text-gray-400 font-bold mb-1">Recipient Destination</label>
                <div className="p-2 bg-gray-50 border border-gray-150 rounded-lg text-gray-750 font-semibold truncate">
                  {users.find(u => u.id === selectedOverdueIssue.userId)?.name} ({users.find(u => u.id === selectedOverdueIssue.userId)?.contact})
                </div>
              </div>

              <div>
                <label className="block text-2xs uppercase tracking-widest text-gray-400 font-bold mb-1">Email Subject Header</label>
                <input
                  type="text"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full p-2 border border-gray-200 bg-gray-50/60 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 font-semibold text-gray-850"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-1">Notification Letter content</label>
                <textarea
                  value={customBody}
                  onChange={(e) => setCustomBody(e.target.value)}
                  rows={8}
                  className="w-full p-3 border border-gray-200 bg-gray-50/60 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 text-gray-750 leading-relaxed font-sans"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
              <button
                onClick={() => {
                  setShowEmailModal(false);
                  setSelectedOverdueIssue(null);
                }}
                className="px-3.5 py-1.8 bg-gray-100 text-gray-650 rounded-lg text-xs font-bold cursor-pointer"
              >
                No, Cancel
              </button>
              <button
                onClick={submitOverdueEmail}
                className="px-4 py-1.8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                Dispatch Email Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Circulation dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Issue Book Form - 4 cols */}
        <div className="lg:col-span-4">
          <form
            id="issue-book-form"
            onSubmit={handleIssueSubmit}
            className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 border border-indigo-200/50 rounded-xl p-5 shadow-xs space-y-4 animate-fade-in"
          >
            <h3 className="font-bold text-gray-950 text-sm tracking-wider uppercase flex items-center gap-1.5 text-indigo-800">
              <BookOpen className="w-4 h-4" /> Issue Book Record
            </h3>

            {/* Select Book WITH SCAN SHORTCUT */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor={bookSelectId} className="block text-xs font-semibold text-gray-700">
                  Select Book Shelf <span className="text-red-500">*</span>
                </label>
                
                {/* QR Scanner trigger */}
                <button
                  type="button"
                  onClick={() => startScanning('Book')}
                  className="text-indigo-605 hover:text-indigo-800 text-2xs font-extrabold uppercase tracking-wide flex items-center gap-1 cursor-pointer bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150"
                >
                  <Camera className="w-3 h-3" /> Scan QR
                </button>
              </div>

              <select
                id={bookSelectId}
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-gray-700"
              >
                <option value="">-- Choose Book (In Stock) --</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id} disabled={b.availableCount <= 0}>
                    {b.id} - {b.name} ({b.availableCount} on shelf)
                  </option>
                ))}
              </select>
            </div>

            {/* Select User WITH SCAN SHORTCUT */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor={userSelectId} className="block text-xs font-semibold text-gray-700">
                  Select Student / Member <span className="text-red-500">*</span>
                </label>
                
                {/* ID Card Scanner */}
                <button
                  type="button"
                  onClick={() => startScanning('Patron')}
                  className="text-indigo-605 hover:text-indigo-800 text-2xs font-extrabold uppercase tracking-wide flex items-center gap-1 cursor-pointer bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150"
                >
                  <Camera className="w-3 h-3" /> Scan ID Card
                </button>
              </div>

              <select
                id={userSelectId}
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-gray-750"
              >
                <option value="">-- Choose Member Profile --</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.id} - {u.name} ({u.username})
                  </option>
                ))}
              </select>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 gap-3.5">
              <div>
                <label htmlFor={issueDateId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Check-Out Date <span className="text-red-500">*</span>
                </label>
                <input
                  id={issueDateId}
                  type="date"
                  value={issueDate}
                  onChange={(e) => {
                    setIssueDate(e.target.value);
                    setDueDate(calculateDefaultDue(e.target.value));
                  }}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor={dueDateId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Return Deadline Date <span className="text-red-500">*</span>
                </label>
                <input
                  id={dueDateId}
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden"
                />
              </div>
            </div>

            <button
              id="confirm-checkout-btn"
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-slate-700 rounded-lg cursor-pointer transition-colors shadow-sm mt-3"
            >
              Confirm Issue Checkout
            </button>
          </form>
        </div>

        {/* Active Circulations List Table - 8 cols */}
        <div className="lg:col-span-8 bg-white border border-gray-150 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 bg-gray-55 border-b border-gray-155 flex justify-between items-center text-xs">
            <h3 className="font-extrabold text-gray-800 uppercase tracking-wider text-2xs">Active Outstanding Issues ({activeIssues.length})</h3>
            <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded">
              System date tracker: {activeSystemDate}
            </span>
          </div>

          {activeIssues.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-500">
                <thead className="bg-gray-50 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-4 py-3.5">Circulation ID</th>
                    <th className="px-4 py-3.5">Book Details</th>
                    <th className="px-4 py-3.5">Dates Terms</th>
                    <th className="px-4 py-3.5 text-right">Fine Owed</th>
                    <th className="px-4 py-3.5 text-right">Actions Desk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {activeIssues.map((issue) => {
                    const book = books.find((b) => b.id === issue.bookId);
                    const user = users.find((u) => u.id === issue.userId);
                    const isOverdue = new Date(activeSystemDate) > new Date(issue.dueDate);

                    return (
                      <tr key={issue.id} className={`hover:bg-gray-50/50 ${isOverdue ? 'bg-rose-50/20' : ''}`}>
                        <td className="px-4 py-3.5 font-mono font-bold text-gray-450">{issue.id}</td>
                        <td className="px-4 py-3.5">
                          <span className="font-bold text-gray-900 block truncate max-w-44">{book?.name || 'Unknown book name'}</span>
                          <span className="text-[11px] text-gray-400 font-medium">B_ID: {issue.bookId} • To: <span className="font-bold text-indigo-650">{user?.name} ({issue.userId})</span></span>
                        </td>
                        <td className="px-4 py-3.5 space-y-1">
                          <div className="text-gray-450 font-mono">Issued: {issue.issueDate}</div>
                          <div className="font-semibold text-slate-800 font-mono">Due: {issue.dueDate}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-bold">
                          {issue.fineAmount > 0 ? (
                            <span className="px-2 py-0.5 bg-rose-50 border border-rose-150 text-rose-650 rounded">
                              Rs. {issue.fineAmount}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-55/10 text-emerald-800 rounded">
                              Clear
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                          {/* Alert Due reminder (Staff/Admin Only) */}
                          {isOverdue && (
                            <button
                              onClick={() => openEmailModal(issue)}
                              className="inline-flex items-center gap-1 py-1.2 px-2 bg-amber-50 hover:bg-amber-500 border border-amber-250 text-amber-800 hover:text-white font-bold text-[10px] uppercase rounded-md cursor-pointer transition-colors"
                              title="Email Overdue Remainder"
                            >
                              <Mail className="w-3 h-3" /> Remind
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleReturnAction(issue.id)}
                            className="inline-flex items-center gap-1 py-1.2 px-2.2 bg-indigo-600 hover:bg-slate-700 text-white font-bold text-[10px] uppercase rounded-md cursor-pointer transition-colors"
                          >
                            Check In Book
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-gray-400 flex flex-col justify-center items-center">
              <Inbox className="w-8 h-8 text-gray-300 mb-2" />
              <p className="font-medium text-sm">Circulation Desk is clear.</p>
              <p className="text-xs text-slate-400">No books are currently checked out.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
