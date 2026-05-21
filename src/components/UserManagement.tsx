/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useId } from 'react';
import { User, IssueRecord, Book } from '../types';
import { Users, UserPlus, Mail, ShieldAlert, Award, FileText, X, AlertCircle } from 'lucide-react';

interface UserManagementProps {
  users: Array<{ id: string; username: string; password?: string; role: string; name: string; contact: string }>;
  issues: IssueRecord[];
  books: Book[];
  onAddUser: (u: { id: string; username: string; password?: string; role: string; name: string; contact: string }) => void;
}

export default function UserManagement({ users, issues, books, onAddUser }: UserManagementProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Add Member State
  const [id, setId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('password');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState<'Member' | 'Admin'>('Member');
  const [errorMsg, setErrorMsg] = useState('');

  const userIdInputId = useId();
  const userNameInputId = useId();
  const userRoleInputId = useId();
  const userFullnameInputId = useId();
  const userContactInputId = useId();
  const userPasswordInputId = useId();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!id.trim() || !username.trim() || !password.trim() || !name.trim() || !contact.trim()) {
      setErrorMsg('All fields must be filled out.');
      return;
    }

    const trimmedId = id.trim().toUpperCase();
    const cleanUsername = username.trim().toLowerCase();

    // ID Unique validation
    if (users.some((u) => u.id === trimmedId)) {
      setErrorMsg(`User ID "${trimmedId}" is already registered. Please provide a unique ID.`);
      return;
    }

    // Username unique check
    if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
      setErrorMsg(`The Username "${cleanUsername}" is already taken!`);
      return;
    }

    onAddUser({
      id: trimmedId,
      username: cleanUsername,
      password: password.trim(),
      role: role,
      name: name.trim(),
      contact: contact.trim()
    });

    // Reset
    setIsAdding(false);
    setId('');
    setUsername('');
    setPassword('password');
    setName('');
    setContact('');
    setRole('Member');
    setErrorMsg('');
  };

  // Helper: check what books correspond to a user ID
  const getUserIssuedBooks = (targetUserId: string) => {
    const userIssues = issues.filter((i) => i.userId === targetUserId && i.status === 'Issued');
    return userIssues.map((issue) => {
      const bookObj = books.find((b) => b.id === issue.bookId);
      return {
        ...issue,
        bookName: bookObj?.name || 'Unknown Book',
        author: bookObj?.author || 'Unknown Author'
      };
    });
  };

  // Helper: check history for returns
  const getUserReturnedBooks = (targetUserId: string) => {
    const userIssues = issues.filter((i) => i.userId === targetUserId && i.status === 'Returned');
    return userIssues.map((issue) => {
      const bookObj = books.find((b) => b.id === issue.bookId);
      return {
        ...issue,
        bookName: bookObj?.name || 'Unknown Book'
      };
    });
  };

  // Helper: Sum outstanding fines of a user
  const getUserFinesSum = (targetUserId: string) => {
    return issues
      .filter((i) => i.userId === targetUserId)
      .reduce((acc, current) => acc + current.fineAmount, 0);
  };

  const selectedUserObj = users.find((u) => u.id === selectedUserId);
  const activeIssuesForSelected = selectedUserId ? getUserIssuedBooks(selectedUserId) : [];
  const returnedIssuesForSelected = selectedUserId ? getUserReturnedBooks(selectedUserId) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            User & Student Directory
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Audit patron records, check their books issued, and review dynamic fine totals
          </p>
        </div>
        {!isAdding && (
          <button
            id="register-user-panel-btn"
            onClick={() => {
              setIsAdding(true);
              setErrorMsg('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer transition-colors"
          >
            <UserPlus className="w-4 h-4" /> Register New Account
          </button>
        )}
      </div>

      {/* Account provisioning form */}
      {isAdding && (
        <form
          id="user-add-form"
          onSubmit={handleCreate}
          className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 border border-indigo-200/50 rounded-xl p-5 shadow-xs animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
            <h3 className="font-medium text-gray-950 flex items-center gap-1.5 text-base">
              <UserPlus className="w-4 h-4 text-indigo-600" />
              Register Library Account (Patron / Staff)
            </h3>
            <button
              id="close-user-add-form"
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {errorMsg && (
            <div id="user-mgmt-error-alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-sm mb-4">
              <AlertCircle className="w-4 text-rose-650 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* ID */}
            <div>
              <label htmlFor={userIdInputId} className="block text-xs font-semibold text-gray-700 mb-1">
                User / Student ID <span className="text-red-500">*</span>
              </label>
              <input
                id={userIdInputId}
                type="text"
                placeholder="E.g. M005"
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Role */}
            <div>
              <label htmlFor={userRoleInputId} className="block text-xs font-semibold text-gray-700 mb-1">
                Access Role Type <span className="text-red-500">*</span>
              </label>
              <select
                id={userRoleInputId}
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="Member">Student/Member (Patron)</option>
                <option value="Admin">Librarian (Staff Admin)</option>
              </select>
            </div>

            {/* Fullname */}
            <div>
              <label htmlFor={userFullnameInputId} className="block text-xs font-semibold text-gray-700 mb-1">
                Full Display Name <span className="text-red-500">*</span>
              </label>
              <input
                id={userFullnameInputId}
                type="text"
                placeholder="E.g. Jennifer Lane"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Username */}
            <div>
              <label htmlFor={userNameInputId} className="block text-xs font-semibold text-gray-700 mb-1">
                Login Username <span className="text-red-500">*</span>
              </label>
              <input
                id={userNameInputId}
                type="text"
                placeholder="E.g. jennifer_l"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor={userPasswordInputId} className="block text-xs font-semibold text-gray-700 mb-1">
                Login Password <span className="text-red-500">*</span>
              </label>
              <input
                id={userPasswordInputId}
                type="text"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Contact Details */}
            <div>
              <label htmlFor={userContactInputId} className="block text-xs font-semibold text-gray-700 mb-1">
                Contact Details (Email/Phone) <span className="text-red-500">*</span>
              </label>
              <input
                id={userContactInputId}
                type="text"
                placeholder="E.g. j.lane@university.edu"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-5 pt-3 border-t border-gray-200">
            <button
              id="dismiss-user-add-form"
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-150 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="confirm-submit-user-btn"
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer transition-colors"
            >
              Add User Record
            </button>
          </div>
        </form>
      )}

      {/* Main Grid: directory list left, dynamic drill-down detail panel right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Users list directory - 7 cols */}
        <div className="lg:col-span-7 bg-white border border-gray-150 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 bg-gray-50/50 border-b border-gray-150">
            <h3 className="text-sm font-bold text-gray-800">Registration Database</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 border-collapse">
              <thead className="bg-gray-50 border-b border-gray-150 text-xs text-gray-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th scope="col" className="px-4 py-3">ID</th>
                  <th scope="col" className="px-4 py-3">User Details</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                  <th scope="col" className="px-3 py-3 text-right">Dues/Fines</th>
                  <th scope="col" className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {users.map((u) => {
                  const itemsCheckedOut = issues.filter((i) => i.userId === u.id && i.status === 'Issued').length;
                  const totalFines = getUserFinesSum(u.id);
                  const isCurAdmin = u.role === 'Admin';
                  const isSelected = selectedUserId === u.id;

                  return (
                    <tr
                      key={u.id}
                      className={`hover:bg-indigo-50/20 transition-colors ${isSelected ? 'bg-indigo-50/45 ring-1 ring-inset ring-indigo-200' : ''}`}
                    >
                      {/* ID */}
                      <td className="px-4 py-3 font-mono text-xs font-bold text-gray-700">
                        {u.id}
                      </td>
                      {/* Name / Contact */}
                      <td className="px-4 py-3">
                        <div className="font-semibold text-gray-900 leading-snug">{u.name}</div>
                        <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-gray-300" />
                          <span>{u.contact}</span>
                        </div>
                      </td>
                      {/* Role Banner / active issues count */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            isCurAdmin
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          }`}
                        >
                          {isCurAdmin ? 'Librarian' : 'Student/Member'}
                        </span>
                        {!isCurAdmin && (
                          <div className="text-[10px] text-gray-500 mt-1">
                            {itemsCheckedOut} Books Checked Out
                          </div>
                        )}
                      </td>
                      {/* Calculated Fine amount */}
                      <td className="px-3 py-3 text-right font-mono text-xs font-bold text-gray-800">
                        {totalFines > 0 ? (
                          <span className="text-rose-650 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                            Rs. {totalFines}
                          </span>
                        ) : (
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                            Rs. 0
                          </span>
                        )}
                      </td>
                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        <button
                          id={`drill-inspect-user-btn-${u.id}`}
                          onClick={() => setSelectedUserId(u.id)}
                          className="px-2.5 py-1.5 text-xs text-indigo-700 bg-indigo-50 border border-indigo-150 hover:bg-indigo-100 rounded-lg font-medium cursor-pointer transition-colors"
                        >
                          Inspect Activity
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected User Activity Panel - 5 cols */}
        <div className="lg:col-span-5">
          {selectedUserId && selectedUserObj ? (
            <div id="user-drill-activity-card" className="bg-white border border-gray-150 rounded-xl shadow-xs p-5 space-y-5 animate-fade-in sticky top-4">
              <div className="flex items-start justify-between border-b border-gray-150 pb-3">
                <div>
                  <h3 className="font-semibold text-gray-950 flex items-center gap-1.5 text-sm uppercase tracking-wider text-indigo-800">
                    <Award className="w-4 h-4" /> Activity Inspector
                  </h3>
                  <div className="mt-1">
                    <span className="text-base font-bold text-gray-900 leading-snug">{selectedUserObj.name}</span>
                    <span className="text-xs text-gray-500 ml-1.5 font-mono">({selectedUserObj.id})</span>
                  </div>
                </div>
                <button
                  id="deselect-user-drill-btn"
                  onClick={() => setSelectedUserId(null)}
                  className="text-gray-400 hover:text-gray-650 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Profile card metadata details */}
              <div className="bg-gray-50 border border-gray-200/60 rounded-lg p-3 space-y-2 text-xs text-gray-650">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-400">Login Username:</span>
                  <span className="font-mono text-gray-800 font-semibold">{selectedUserObj.username}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-400">Account Role:</span>
                  <span className="font-semibold text-gray-800">{selectedUserObj.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-400">Contact Address:</span>
                  <span className="text-gray-800 font-medium truncate max-w-52">{selectedUserObj.contact}</span>
                </div>
              </div>

              {/* Active Dues */}
              <div className="border border-indigo-100 bg-indigo-50/30 rounded-lg p-3 flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-orange-600" />
                  <span className="text-xs font-semibold text-indigo-900">Aggregate Library Fine</span>
                </div>
                <div className="font-mono text-sm font-bold text-indigo-950">
                  Rs. {getUserFinesSum(selectedUserObj.id)}
                </div>
              </div>

              {/* Active Issued Books Tracker */}
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-3">
                  <FileText className="w-3.5 h-3.5" /> Book Issued Logs
                </h4>

                {activeIssuesForSelected.length > 0 ? (
                  <div className="space-y-2">
                    {activeIssuesForSelected.map((rec) => (
                      <div
                        key={rec.id}
                        id={`drill-active-issue-row-${rec.id}`}
                        className="bg-gray-55/70 border border-gray-150 rounded-lg p-3 text-xs"
                      >
                        <div className="flex justify-between items-start gap-1">
                          <span className="font-bold text-gray-950 truncate max-w-[15rem]">{rec.bookName}</span>
                          <span className="font-mono text-[9px] bg-orange-50 border border-orange-200 text-orange-800 px-1.5 py-0.5 rounded-sm uppercase font-semibold">
                            Issued
                          </span>
                        </div>
                        <div className="text-[10px] text-gray-500 mt-1">
                          By {rec.author} (Book ID: {rec.bookId})
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-2 border-t border-gray-200 pt-2 text-gray-600 font-medium">
                          <div>
                            <span className="text-gray-400">Issued On:</span> {rec.issueDate}
                          </div>
                          <div>
                            <span className="text-gray-400">Due Date:</span> <span className="text-gray-900 font-semibold">{rec.dueDate}</span>
                          </div>
                        </div>
                        {rec.fineAmount > 0 && (
                          <div className="mt-1.5 text-right font-semibold text-rose-700">
                            Fine Accrued: Rs. {rec.fineAmount}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-5 bg-gray-50 border border-dashed border-gray-200 rounded-lg text-xs text-gray-400">
                    No books currently issued to this member.
                  </div>
                )}
              </div>

              {/* Returned Logs History */}
              {returnedIssuesForSelected.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">
                    Returned History
                  </h4>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {returnedIssuesForSelected.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex justify-between items-center text-xs p-2 bg-gray-50/40 rounded border border-gray-150"
                      >
                        <div className="truncate max-w-44">
                          <span className="font-medium text-gray-800">{rec.bookName}</span>
                          <div className="text-[9px] text-gray-400">Return date: {rec.returnDate}</div>
                        </div>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold shrink-0">
                          Returned
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50/50 border border-dashed border-gray-200 rounded-xl text-center min-h-[300px]">
              <Users className="w-8 h-8 text-gray-300 mb-3" />
              <p className="text-gray-500 font-semibold text-sm">Select a user to review</p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs">
                Inspect dynamic issued books, active library fines, and return logs history.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
