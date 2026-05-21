/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useId } from 'react';
import { getUsers, saveUsers } from '../data';
import { Lock, User as UserIcon, Shield, Sparkles, AlertCircle, UserPlus, ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: { id: string; username: string; role: 'Admin' | 'Member'; name: string; contact: string }) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  // Navigation between Register and Login
  const [isSignUp, setIsSignUp] = useState(false);

  // Login credentials states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Register state inputs
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regContact, setRegContact] = useState('');
  const [regRole, setRegRole] = useState<'Member' | 'Admin'>('Member');

  // Universal notify states
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const usernameId = useId();
  const passwordId = useId();
  const regNameId = useId();
  const regUsernameId = useId();
  const regPasswordId = useId();
  const regContactId = useId();

  // Handle standard Login Submission
  const handleSubmitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    const usersList = getUsers();
    const found = usersList.find(
      (u) => u.username.toLowerCase() === username.toLowerCase().trim() && u.password === password
    );

    if (found) {
      setSuccessMsg(`Welcome back, ${found.name}! Logging in...`);
      setTimeout(() => {
        onLoginSuccess({
          id: found.id,
          username: found.username,
          role: found.role as 'Admin' | 'Member',
          name: found.name,
          contact: found.contact
        });
      }, 1000);
    } else {
      setErrorMsg('Invalid credentials. Double-check your username or password.');
    }
  };

  // Handle Create Account Submission
  const handleSubmitRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regName.trim() || !regUsername.trim() || !regPassword.trim() || !regContact.trim()) {
      setErrorMsg('All fields are required to register your account.');
      return;
    }

    if (regUsername.trim().length < 3) {
      setErrorMsg('Username must be at least 3 characters long.');
      return;
    }

    if (regPassword.length < 4) {
      setErrorMsg('Password should be at least 4 characters long.');
      return;
    }

    const usernameNormalize = regUsername.trim().toLowerCase();
    const usersList = getUsers();

    // Prevent duplicate username
    if (usersList.some((u) => u.username.toLowerCase() === usernameNormalize)) {
      setErrorMsg(`The username "${regUsername}" has already been registered in the system.`);
      return;
    }

    // Auto-generate unique sequential ID
    const prefix = regRole === 'Admin' ? 'A' : 'M';
    const samePrefixUsers = usersList.filter((u) => u.id.startsWith(prefix));
    const nextNum = samePrefixUsers.length + 1;
    const newId = `${prefix}${String(nextNum).padStart(3, '0')}`;

    const newUser = {
      id: newId,
      username: regUsername.trim(),
      password: regPassword,
      role: regRole,
      name: regName.trim(),
      contact: regContact.trim()
    };

    const updatedUsers = [...usersList, newUser];
    saveUsers(updatedUsers);

    setSuccessMsg(`Account registered successfully as ${newUser.role}! Logging you in...`);
    
    // Auto-authenticate immediately for smooth delightful user onboarding experience
    setTimeout(() => {
      onLoginSuccess({
        id: newUser.id,
        username: newUser.username,
        role: newUser.role as 'Admin' | 'Member',
        name: newUser.name,
        contact: newUser.contact
      });
    }, 1800);
  };

  // Populate sandbox users instantly
  const handleDemoAutofill = (role: 'Admin' | 'Member') => {
    setIsSignUp(false);
    setErrorMsg('');
    setSuccessMsg('');
    if (role === 'Admin') {
      setUsername('admin');
      setPassword('password');
    } else {
      setUsername('john_doe');
      setPassword('password');
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-4 relative overflow-hidden">
      {/* Decorative ambient background orb glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Glassmorphic Auth Container with gorgeous dual purple-blue inside gradient */}
      <div className="w-full max-w-md bg-gradient-to-br from-indigo-950/85 via-slate-900/90 to-purple-950/85 backdrop-blur-xl border border-indigo-500/30 rounded-2xl shadow-2xl p-8 relative overflow-hidden space-y-6 animate-fade-in text-slate-100">
        
        {/* Beautiful Top Animated Color Gradient bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-pink-500 to-purple-600 animate-pulse" />

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-br from-indigo-550 to-purple-650 text-white rounded-2xl border border-indigo-400/30 shadow-lg">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white font-sans bg-gradient-to-r from-white via-indigo-100 to-purple-200 bg-clip-text text-transparent">
            Athens Digital Library
          </h1>
          <p className="text-[11px] sm:text-xs text-indigo-200/70 max-w-xs mx-auto leading-relaxed">
            {isSignUp 
              ? 'Join dynamic university catalog networks as a credentialed member.' 
              : 'Gateway authentication portal for librarians, staff, and university students.'}
          </p>
        </div>

        {/* State Banner Notifications */}
        {errorMsg && (
          <div id="login-error-alert" className="flex items-start gap-2.5 p-3.5 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-semibold animate-bounce-subtle">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div id="login-success-alert" className="flex items-start gap-2.5 p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-bold animate-pulse">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Toggle Form Screens */}
        {!isSignUp ? (
          /* CREDENTIALS LOGIN FORM */
          <form id="login-credentials-form" onSubmit={handleSubmitLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor={usernameId} className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest pl-0.5">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <UserIcon className="w-4 h-4 text-indigo-400" />
                </div>
                <input
                  id={usernameId}
                  type="text"
                  required
                  placeholder="E.g. admin or john_doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-950/50 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={passwordId} className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest pl-0.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-indigo-400" />
                </div>
                <input
                  id={passwordId}
                  type="password"
                  required
                  placeholder="Enter secret code"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-950/50 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 transition-all font-medium"
                />
              </div>
            </div>

            <button
              id="authenticate-btn"
              type="submit"
              className="w-full py-2.5 px-4 text-xs sm:text-sm font-black text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl cursor-pointer hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 transform active:scale-95 text-center block"
            >
              Authenticate & Enter
            </button>

            {/* Link to go to register view */}
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(true);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="text-xs text-indigo-300 hover:text-white font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                New to Athens? <span className="underline decoration-indigo-400">Create library account</span>
              </button>
            </div>
          </form>
        ) : (
          /* CREATE ACCOUNT / SIGN UP FORM */
          <form id="register-new-account-form" onSubmit={handleSubmitRegister} className="space-y-3.5">
            <div className="space-y-1">
              <label htmlFor={regNameId} className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest pl-0.5">
                Full Name
              </label>
              <input
                id={regNameId}
                type="text"
                required
                placeholder="E.g. Jennifer Lane"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-950/50 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 transition-all font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor={regUsernameId} className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest pl-0.5">
                  Username
                </label>
                <input
                  id={regUsernameId}
                  type="text"
                  required
                  placeholder="jennifer_l"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950/50 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 transition-all font-medium"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor={regPasswordId} className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest pl-0.5">
                  Password
                </label>
                <input
                  id={regPasswordId}
                  type="password"
                  required
                  placeholder="Min 4 keys"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950/50 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor={regContactId} className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest pl-0.5">
                Contact Phone / Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <input
                  id={regContactId}
                  type="text"
                  required
                  placeholder="jennifer@university.edu"
                  value={regContact}
                  onChange={(e) => setRegContact(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-950/50 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest pl-0.5">
                Select Library Role Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRegRole('Member')}
                  className={`p-2 py-2.5 rounded-xl border text-[10px] font-extrabold uppercase tracking-wider text-center cursor-pointer transition-all duration-150 ${
                    regRole === 'Member'
                      ? 'bg-gradient-to-br from-indigo-650 to-indigo-755 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Student / Member
                </button>
                <button
                  type="button"
                  onClick={() => setRegRole('Admin')}
                  className={`p-2 py-2.5 rounded-xl border text-[10px] font-extrabold uppercase tracking-wider text-center cursor-pointer transition-all duration-150 ${
                    regRole === 'Admin'
                      ? 'bg-gradient-to-br from-purple-650 to-purple-755 border-purple-500 text-white shadow-md'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Admin / Librarian
                </button>
              </div>
            </div>

            <button
              id="confirm-register-btn"
              type="submit"
              className="w-full py-2.5 px-4 text-xs sm:text-sm font-black text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl cursor-pointer hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 transform active:scale-95 text-center block mt-2"
            >
              Create Account & Initiate Login
            </button>

            {/* Back to Login toggler */}
            <div className="text-center pt-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(false);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="text-xs text-slate-400 hover:text-white font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Return to Login screen
              </button>
            </div>
          </form>
        )}

        {/* Quick sandbox preset profiles toggle container with elegant dual-gradient lining */}
        <div className="bg-gradient-to-br from-slate-950/90 via-slate-900/80 to-indigo-950/90 border border-indigo-500/10 p-4 rounded-xl space-y-2 text-xs shadow-inner">
          <div className="flex items-center gap-1 font-bold text-slate-300 uppercase tracking-widest text-[10px]">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> Sandbox Quick-Fill Presets
          </div>
          <p className="text-[10px] text-slate-400 leading-normal">
            To bypass manually filling in fields during testing, select instant role credentials below:
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              id="autofill-admin-btn"
              type="button"
              onClick={() => handleDemoAutofill('Admin')}
              className="px-3 py-2 bg-slate-900 hover:bg-indigo-950/50 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 rounded-xl text-left cursor-pointer font-bold transition-all"
            >
              <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Librarian Admin</div>
              <div className="text-[11px] leading-normal mt-0.5 text-white">Sarah Jenkins</div>
            </button>
            <button
              id="autofill-student-btn"
              type="button"
              onClick={() => handleDemoAutofill('Member')}
              className="px-3 py-2 bg-slate-900 hover:bg-indigo-950/50 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 rounded-xl text-left cursor-pointer font-bold transition-all"
            >
              <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Student Member</div>
              <div className="text-[11px] leading-normal mt-0.5 text-white">john_doe</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
