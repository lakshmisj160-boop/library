/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useId } from 'react';
import { Book, IssueRecord, User } from '../types';
import { BookOpen, User as UserIcon, Calendar, CheckSquare, Inbox, AlertCircle, RefreshCw, Layers } from 'lucide-react';
import { DEFAULT_CURRENT_DATE, getSystemDate } from '../data';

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
            Check volumes out to registered students or check active copies back into the shelves
          </p>
        </div>
        <button
          id="sync-date-circulation-desk"
          onClick={updateIssueDateBySystemValue}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-650 bg-gray-100 hover:bg-gray-180 border border-gray-250 rounded-lg cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Sync with System Date ({activeSystemDate})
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Issue Book Form - 5 cols */}
        <div className="lg:col-span-4">
          <form
            id="issue-book-form"
            onSubmit={handleIssueSubmit}
            className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4"
          >
            <h3 className="font-bold text-gray-950 text-sm tracking-wider uppercase flex items-center gap-1.5 text-indigo-800">
              <BookOpen className="w-4 h-4" /> Issue Book Record
            </h3>

            {/* Select Book */}
            <div>
              <label htmlFor={bookSelectId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Select Book Shelf <span className="text-red-500">*</span>
              </label>
              <select
                id={bookSelectId}
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="">-- Choose Book (In Stock Only) --</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id} disabled={b.availableCount <= 0}>
                    {b.id} - {b.name} ({b.availableCount} on shelf) {b.availableCount <= 0 ? '(OUT)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Select User */}
            <div>
              <label htmlFor={userSelectId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Select Student / Member <span className="text-red-500">*</span>
              </label>
              <select
                id={userSelectId}
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="">-- Choose Member Profile --</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.id} - {u.name} ({u.username})
                  </option>
                ))}
              </select>
            </div>

            {/* Issue Date */}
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
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Due Date */}
            <div>
              <label htmlFor={dueDateId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Return Deadline Date <span className="text-red-500">*</span>
              </label>
              <input
                id={dueDateId}
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <button
              id="confirm-checkout-btn"
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer transition-colors shadow-sm mt-3"
            >
              Confirm Issue Checkout
            </button>
          </form>
        </div>

        {/* Active Circulations Table - 7 cols */}
        <div className="lg:col-span-8 bg-white border border-gray-150 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 bg-gray-50/50 border-b border-gray-155 flex justify-between items-center">
            <h3 className="font-bold text-gray-800 text-sm">Active Outstanding Issues ({activeIssues.length})</h3>
            <span className="text-[11px] font-semibold text-gray-505 bg-gray-150/70 border px-2 py-0.5 rounded-sm">
              Current Date: {activeSystemDate}
            </span>
          </div>

          {activeIssues.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600 border-collapse">
                <thead className="bg-gray-50 border-b border-gray-150 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">Issue ID</th>
                    <th className="px-5 py-3.5">Details</th>
                    <th className="px-5 py-3.5">Dates Status</th>
                    <th className="px-5 py-3.5 text-right">Fines Accrued</th>
                    <th className="px-5 py-3.5 text-right">Return desk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-155">
                  {activeIssues.map((issue) => {
                    const book = books.find((b) => b.id === issue.bookId);
                    const user = users.find((u) => u.id === issue.userId);

                    return (
                      <tr key={issue.id} className="hover:bg-gray-50/55 transition-colors">
                        {/* Issue ID */}
                        <td className="px-5 py-3.5 align-middle">
                          <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150">
                            {issue.id}
                          </span>
                        </td>
                        
                        {/* Book and User */}
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-gray-950 truncate max-w-[15rem]">{book?.name || 'Unknown'}</div>
                          <div className="text-xs text-indigo-600 mt-1 flex items-center gap-1">
                            <UserIcon className="w-3.5 h-3.5 text-indigo-400" />
                            <span>
                              {user?.name || 'Unknown'} (id: <span className="font-mono font-bold">{issue.userId}</span>)
                            </span>
                          </div>
                        </td>

                        {/* Dates status */}
                        <td className="px-5 py-3.5 text-xs">
                          <div><span className="text-gray-400 font-medium">Issue:</span> {issue.issueDate}</div>
                          <div className="mt-1">
                            <span className="text-gray-400 font-medium">Due:</span> <span className="font-bold text-gray-900">{issue.dueDate}</span>
                          </div>
                        </td>

                        {/* Fine amount */}
                        <td className="px-5 py-3.5 text-right font-mono text-sm font-bold align-middle">
                          {issue.fineAmount > 0 ? (
                            <span className="px-2 py-0.5 bg-rose-50 border border-rose-150 text-rose-650 rounded-sm">
                              Rs. {issue.fineAmount}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-sm">
                              Rs. 0
                            </span>
                          )}
                        </td>

                        {/* Check-In Action button */}
                        <td className="px-5 py-3.5 text-right align-middle">
                          <button
                            id={`checkin-issue-${issue.id}`}
                            onClick={() => handleReturnAction(issue.id)}
                            className="inline-flex items-center gap-1 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg cursor-pointer transition-colors shadow-xs"
                          >
                            Check In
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
              <p className="text-xs text-gray-400 mt-0.5">No books are currently checked out.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
