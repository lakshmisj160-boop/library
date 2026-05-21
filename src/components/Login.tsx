/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useId } from 'react';
import { INITIAL_USER_AUTH } from '../data';
import { Lock, User as UserIcon, Shield, Sparkles, Key, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: { id: string; username: string; role: 'Admin' | 'Member'; name: string; contact: string }) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const usernameId = useId();
  const passwordId = useId();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    // Lookup user
    const found = INITIAL_USER_AUTH.find(
      (u) => u.username.toLowerCase() === username.toLowerCase().trim() && u.password === password
    );

    if (found) {
      onLoginSuccess({
        id: found.id,
        username: found.username,
        role: found.role as 'Admin' | 'Member',
        name: found.name,
        contact: found.contact
      });
    } else {
      setErrorMsg('Invalid login credentials. Double-check your username or password.');
    }
  };

  const handleDemoAutofill = (role: 'Admin' | 'Member') => {
    if (role === 'Admin') {
      setUsername('admin');
      setPassword('password');
    } else {
      setUsername('john_doe');
      setPassword('password');
    }
    setErrorMsg('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gray-50/50 p-4">
      <div className="w-full max-w-md bg-white border border-gray-150 rounded-2xl shadow-xl p-8 relative overflow-hidden space-y-6">
        
        {/* Subtle decorative top visual strip */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600" />

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-indigo-50 text-indigo-700 rounded-2xl border border-indigo-100">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950 font-sans">
            Athens Digital Library
          </h1>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            Gateway authentication portal for librarians, staff, and registered university students.
          </p>
        </div>

        {errorMsg && (
          <div id="login-error-alert" className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-150 text-rose-800 rounded-xl text-xs font-medium animate-bounce-subtle">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form id="login-credentials-form" onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div className="space-y-1.5">
            <label htmlFor={usernameId} className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
              Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <UserIcon className="w-4 h-4 text-gray-400" />
              </div>
              <input
                id={usernameId}
                type="text"
                placeholder="E.g. admin or john_doe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label htmlFor={passwordId} className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Lock className="w-4 h-4 text-gray-400" />
              </div>
              <input
                id={passwordId}
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            id="authenticate-btn"
            type="submit"
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer transition-colors shadow-xs"
          >
            Authenticate Credentials
          </button>
        </form>

        {/* Quick evaluation accounts help guide */}
        <div className="bg-gray-55/70 border border-gray-150 p-4 rounded-xl space-y-2 text-xs">
          <div className="flex items-center gap-1 font-bold text-gray-800 uppercase tracking-widest text-[10px]">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" /> Evaluation Quick-Fill Credentials
          </div>
          <p className="text-[11px] text-gray-500">
            For testing both roles instantly, click any preset credential below to fill and log in:
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              id="autofill-admin-btn"
              type="button"
              onClick={() => handleDemoAutofill('Admin')}
              className="px-3 py-1.5 bg-white hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 text-indigo-700 rounded-lg text-left cursor-pointer font-medium transition-colors"
            >
              <div className="text-[10px] font-bold text-gray-400">LIBRARIAN ROLE</div>
              <div className="font-semibold text-xs leading-normal mt-0.5">Admin Staff</div>
            </button>
            <button
              id="autofill-student-btn"
              type="button"
              onClick={() => handleDemoAutofill('Member')}
              className="px-3 py-1.5 bg-white hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 text-indigo-700 rounded-lg text-left cursor-pointer font-medium transition-colors"
            >
              <div className="text-[10px] font-bold text-gray-400">STUDENT ROLE</div>
              <div className="font-semibold text-xs leading-normal mt-0.5">john_doe</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
