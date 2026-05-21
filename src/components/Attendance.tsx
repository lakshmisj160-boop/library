/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { AttendanceRecord, User, StaffRecord } from '../types';
import { 
  getAttendance, 
  saveAttendance, 
  getSystemDate, 
  getUsers, 
  getStaff 
} from '../data';
import { 
  Users, 
  Clock, 
  UserCheck, 
  Plus, 
  Search, 
  AlertCircle, 
  UserX, 
  GraduationCap, 
  Briefcase, 
  CheckCircle,
  TrendingUp,
  LogIn,
  LogOut
} from 'lucide-react';

interface AttendanceProps {
  currentUserId: string;
  currentUserName: string;
  userRole: 'Admin' | 'Member';
}

export default function Attendance({ currentUserId, currentUserName, userRole }: AttendanceProps) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allStaff, setAllStaff] = useState<StaffRecord[]>([]);
  
  // Tab selects
  const [activeTab, setActiveTab] = useState<'Kiosk' | 'Logs'>('Kiosk');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Student' | 'Staff'>('All');
  
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom manual Check In form
  const [selectedUserId, setSelectedUserId] = useState('');
  const [manualRole, setManualRole] = useState<'Student' | 'Staff'>('Student');
  
  const [notification, setNotification] = useState<{ text: string; success: boolean } | null>(null);

  // Load states
  useEffect(() => {
    setRecords(getAttendance());
    setAllUsers(getUsers());
    setAllStaff(getStaff());
  }, []);

  const triggerNotification = (text: string, success = true) => {
    setNotification({ text, success });
    setTimeout(() => setNotification(null), 3000);
  };

  // List of active checked-in library patrons
  const currentlyCheckedIn = useMemo(() => {
    return records.filter(r => r.status === 'Present');
  }, [records]);

  // Submit Check-In
  const handleCheckIn = (uid: string, name: string, role: 'Student' | 'Staff') => {
    // Check if already checked in
    const alreadyPresent = records.find(r => r.userId === uid && r.status === 'Present');
    if (alreadyPresent) {
      triggerNotification(`${name} is already checked in to the library!`, false);
      return;
    }

    const t = new Date();
    const formattedTime = t.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    const newRecord: AttendanceRecord = {
      id: 'AT_' + Date.now().toString().slice(-5),
      userId: uid,
      userName: name,
      userRole: role,
      checkInDate: getSystemDate(),
      checkInTime: formattedTime,
      checkOutTime: null,
      status: 'Present'
    };

    const updated = [newRecord, ...records];
    setRecords(updated);
    saveAttendance(updated);
    triggerNotification(`Successfully checked IN: ${name} (${role})`);
  };

  // Submit Check-Out
  const handleCheckOut = (recordId: string, name: string) => {
    const t = new Date();
    const formattedTime = t.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    const updated = records.map(r => {
      if (r.id === recordId) {
        return {
          ...r,
          checkOutTime: formattedTime,
          status: 'Completed' as const
        };
      }
      return r;
    });

    setRecords(updated);
    saveAttendance(updated);
    triggerNotification(`Successfully checked OUT: ${name}`);
  };

  // Submit Custom Manual Check-In form
  const handleManualCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      triggerNotification("Please select a patron.", false);
      return;
    }

    let foundName = '';
    if (manualRole === 'Student') {
      const stu = allUsers.find(u => u.id === selectedUserId);
      foundName = stu ? (stu.name || stu.username) : 'Unknown Student';
    } else {
      const sta = allStaff.find(s => s.id === selectedUserId);
      foundName = sta ? sta.name : 'Unknown Staff';
    }

    handleCheckIn(selectedUserId, foundName, manualRole);
    setSelectedUserId('');
  };

  // Find users not currently checked in depending on selection role
  const checkInCandidates = useMemo(() => {
    if (manualRole === 'Student') {
      const activeIds = currentlyCheckedIn.filter(r => r.userRole === 'Student').map(r => r.userId);
      return allUsers.filter(u => u.role === 'Member' && !activeIds.includes(u.id));
    } else {
      const activeIds = currentlyCheckedIn.filter(r => r.userRole === 'Staff').map(r => r.userId);
      return allStaff.filter(s => !activeIds.includes(s.id));
    }
  }, [allUsers, allStaff, currentlyCheckedIn, manualRole]);

  // Filter Attendance Logs
  const filteredLogs = useMemo(() => {
    return records.filter(rec => {
      if (roleFilter !== 'All' && rec.userRole !== roleFilter) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        rec.userName.toLowerCase().includes(q) ||
        rec.userId.toLowerCase().includes(q) ||
        rec.checkInDate.toLowerCase().includes(q)
      );
    });
  }, [records, roleFilter, searchQuery]);

  // Quick statistical summaries
  const statsSummary = useMemo(() => {
    const studentPresent = currentlyCheckedIn.filter(r => r.userRole === 'Student').length;
    const staffPresent = currentlyCheckedIn.filter(r => r.userRole === 'Staff').length;
    const totalToday = records.filter(r => r.checkInDate === getSystemDate()).length;
    
    return {
      studentPresent,
      staffPresent,
      totalToday
    };
  }, [currentlyCheckedIn, records]);

  // Find if current login session is checked-in right now
  const activeSessionCheckIn = useMemo(() => {
    return records.find(r => r.userId === currentUserId && r.status === 'Present');
  }, [records, currentUserId]);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Panel */}
      <div className="bg-white rounded-xl border border-gray-150 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            Library Gate Entry Attendance Desk
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Register and monitor library daily visits for Students and Staff members separately.
          </p>
        </div>

        <div className="flex flex-row gap-2 max-w-full">
          {/* Quick Stats Block */}
          <div className="bg-indigo-50 border border-indigo-150 px-3.5 py-1.5 rounded-lg text-xs font-bold text-indigo-850 shrink-0">
            Current Count: {statsSummary.studentPresent} Students • {statsSummary.staffPresent} Staff
          </div>
          <div className="bg-amber-50 border border-amber-150 px-3.5 py-1.5 rounded-lg text-xs font-bold text-amber-850 shrink-0">
            Total Today: {statsSummary.totalToday} Checked-in
          </div>
        </div>
      </div>

      {notification && (
        <div className={`p-4 rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 animate-fade-in ${
          notification.success ? 'bg-emerald-50 border border-emerald-250 text-emerald-805' : 'bg-red-50 border border-red-250 text-red-800'
        }`}>
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{notification.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('Kiosk')}
          className={`py-3 px-5 font-bold text-xs uppercase tracking-wider cursor-pointer border-b-2 -mb-px transition-colors ${
            activeTab === 'Kiosk'
              ? 'border-indigo-650 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-950'
          }`}
        >
          Check-In Reception Desk
        </button>
        <button
          onClick={() => setActiveTab('Logs')}
          className={`py-3 px-5 font-bold text-xs uppercase tracking-wider cursor-pointer border-b-2 -mb-px transition-colors ${
            activeTab === 'Logs'
              ? 'border-indigo-650 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-950'
          }`}
        >
          Attendance History Logs ({filteredLogs.length})
        </button>
      </div>

      {activeTab === 'Kiosk' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Active Gate Actions (Left 5 COLS) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Self-checkin section for logged-in Member */}
            <div className="bg-gradient-to-r from-indigo-950 to-indigo-900 text-white rounded-xl p-5 border border-indigo-950 space-y-4 shadow-sm relative overflow-hidden">
              <div className="absolute right-0 top-0 transform translate-x-4 -translate-y-4 opacity-5 pointer-events-none">
                <LogIn className="w-48 h-48" />
              </div>
              
              <div>
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-indigo-300">Self Entry Kiosk</h3>
                <p className="text-xs text-indigo-100 flex mt-0.5">Quickly register your presence as you walk in or out.</p>
              </div>

              <div className="bg-indigo-900/45 p-4 rounded-xl border border-indigo-805/75 space-y-3.5 flex flex-col items-center text-center">
                <div className="space-y-1">
                  <span className="text-2xs uppercase tracking-widest text-indigo-300 font-bold">Logged Patron account</span>
                  <p className="text-base font-black text-white leading-snug">{currentUserName}</p>
                  <span className="inline-flex mt-1 px-2 py-0.5 text-[9px] uppercase font-bold text-indigo-105 bg-indigo-950/60 rounded border border-indigo-802">
                    {userRole === 'Admin' ? 'Library Staff' : `Student ID: ${currentUserId}`}
                  </span>
                </div>

                {activeSessionCheckIn ? (
                  <button
                    onClick={() => handleCheckOut(activeSessionCheckIn.id, currentUserName)}
                    className="w-full max-w-xs py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold rounded-xl text-xs transition-transform transform active:scale-95 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <LogOut className="w-4 h-4" />
                    Check OUT of Library
                  </button>
                ) : (
                  <button
                    onClick={() => handleCheckIn(currentUserId, currentUserName, userRole === 'Admin' ? 'Staff' : 'Student')}
                    className="w-full max-w-xs py-2.5 bg-emerald-600 hover:bg-emerald-750 text-white font-extrabold rounded-xl text-xs transition-transform transform active:scale-95 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <LogIn className="w-4 h-4" />
                    Check IN to Library
                  </button>
                )}
              </div>
            </div>

            {/* Administrator custom register form */}
            {userRole === 'Admin' && (
              <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4">
                <h3 className="text-xs font-black uppercase text-gray-400 tracking-wider flex items-center gap-1 border-b border-gray-100 pb-2.5">
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  Manual Check-In Assistant
                </h3>

                <form onSubmit={handleManualCheckInSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 p-1 bg-gray-50 border border-gray-200 rounded-lg">
                    <button
                      type="button"
                      onClick={() => {
                        setManualRole('Student');
                        setSelectedUserId('');
                      }}
                      className={`py-1.5 text-xs font-bold rounded-md flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                        manualRole === 'Student' ? 'bg-white text-indigo-705 shadow-xs' : 'text-gray-500'
                      }`}
                    >
                      <GraduationCap className="w-4.5 h-4.5" /> Students
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setManualRole('Staff');
                        setSelectedUserId('');
                      }}
                      className={`py-1.5 text-xs font-bold rounded-md flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                        manualRole === 'Staff' ? 'bg-white text-indigo-705 shadow-xs' : 'text-gray-500'
                      }`}
                    >
                      <Briefcase className="w-4.5 h-4.5" /> Staff
                    </button>
                  </div>

                  <div>
                    <label className="block text-2xs uppercase tracking-widest text-gray-400 font-bold mb-1">
                      Choose {manualRole}
                    </label>
                    <select
                      value={selectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                      className="w-full py-2 px-3 text-xs bg-gray-50 border border-gray-250 rounded-lg focus:outline-hidden text-gray-700"
                      required
                    >
                      <option value="">-- Choose Profile --</option>
                      {checkInCandidates.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.id} - {c.name || c.username}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-650 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors text-xs cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Check In Nominee
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Currently checked-in lists separated by Student & Staff (Right 7 COLS) */}
          <div className="lg:col-span-7 bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5 border-b border-gray-100 pb-2.5">
              <Users className="w-4.5 h-4.5 text-indigo-600" />
              Active Patrons Present ({currentlyCheckedIn.length})
            </h3>

            <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
              {currentlyCheckedIn.length > 0 ? (
                currentlyCheckedIn.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 bg-gray-50 border border-gray-150 hover:bg-white rounded-xl shadow-xs transition-all flex justify-between items-center relative overflow-hidden group"
                  >
                    {/* Visual left role indicator ribbon */}
                    <div className={`absolute top-0 left-0 w-1.5 h-full ${
                      rec.userRole === 'Student' ? 'bg-gradient-to-b from-indigo-550 to-indigo-700' : 'bg-gradient-to-b from-emerald-555 to-emerald-700'
                    }`} />

                    <div className="pl-2 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-mono leading-none font-extrabold uppercase p-0.5 px-1.5 rounded border ${
                          rec.userRole === 'Student' 
                            ? 'bg-indigo-50 border-indigo-150 text-indigo-700' 
                            : 'bg-emerald-50 border-emerald-150 text-emerald-800'
                        }`}>
                          {rec.userRole}
                        </span>
                        <span className="text-2xs text-gray-400 font-bold font-mono">ID: {rec.userId}</span>
                      </div>
                      <h4 className="font-bold text-gray-950 text-sm leading-tight">{rec.userName}</h4>
                      <p className="text-[11px] text-gray-400 font-medium font-mono flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> Check In Time: {rec.checkInTime}
                      </p>
                    </div>

                    {/* Admin or corresponding owner checkout button */}
                    {(userRole === 'Admin' || rec.userId === currentUserId) && (
                      <button
                        onClick={() => handleCheckOut(rec.id, rec.userName)}
                        className="px-2.5 py-1.6 bg-red-50 hover:bg-red-500 border border-red-200 text-red-700 hover:text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1 shrink-0"
                        title="Simulate departure checkout"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Check Out
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-16 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                  <UserX className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm font-semibold">The library is currently clear.</p>
                  <p className="text-gray-400 text-xs mt-1">No active Student or Staff entry logins registered.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      ) : (
        /* Logs view */
        <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-100 pb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400">
              Filtered Library Entry Logs
            </h3>

            {/* Logs Search Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="py-1 px-2.5 bg-gray-50 border border-gray-250 text-xs font-medium rounded-md text-gray-700"
              >
                <option value="All">All Formats</option>
                <option value="Student">Students Only</option>
                <option value="Staff">Staff Only</option>
              </select>

              <div className="relative max-w-full">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Query Name or Date..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1 bg-gray-50 text-xs border border-gray-200 rounded-md focus:outline-hidden text-gray-700 font-medium"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-gray-500">
              <thead className="text-2xs uppercase tracking-wider bg-gray-50 text-gray-400 border-b border-gray-100 font-bold">
                <tr>
                  <th className="py-3 px-4">Log ID</th>
                  <th className="py-3 px-4">Patron User</th>
                  <th className="py-3 px-4">Role Classification</th>
                  <th className="py-3 px-4">Entry Date</th>
                  <th className="py-3 px-4">Walk-In</th>
                  <th className="py-3 px-4">Departure Walk-Out</th>
                  <th className="py-3 px-4">Activity Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50/50">
                      <td className="py-3 px-4 font-mono font-bold text-gray-400">{log.id}</td>
                      <td className="py-3 px-4">
                        <span className="font-extrabold text-gray-800 block">{log.userName}</span>
                        <span className="text-[10px] text-gray-400 font-mono">UID: {log.userId}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-1.8 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                          log.userRole === 'Student' 
                            ? 'bg-indigo-55/10 border-indigo-150/50 text-indigo-700' 
                            : 'bg-emerald-55/15 border-emerald-150/50 text-emerald-805'
                        }`}>
                          {log.userRole}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-700 font-semibold">{log.checkInDate}</td>
                      <td className="py-3 px-4 font-mono text-gray-500 font-bold">{log.checkInTime}</td>
                      <td className="py-3 px-4 font-mono text-gray-500 font-bold">
                        {log.checkOutTime || '--:--'}
                      </td>
                      <td className="py-3 px-4">
                        {log.status === 'Present' ? (
                          <span className="px-2 py-0.5 rounded-full text-2xs uppercase font-extrabold bg-emerald-500/10 text-emerald-800 border border-emerald-300">
                            Inside Library
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-2xs uppercase font-extrabold bg-gray-100 text-gray-500 border border-gray-200">
                            Completed checkout
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400 font-semibold italic">No attendance log files recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
