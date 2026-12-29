import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  WifiOff,
} from 'lucide-react';
import schoolBadge from '../assets/school-badge.jpg';
import {
  LOGIN_DUTIES,
  LoginDuty,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
  UserAccount,
} from '../types';
import { hashPasswordSync, uid } from '../utils/format';

interface LoginScreenProps {
  users: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
  onRegisterUser: (user: UserAccount) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  users,
  onLoginSuccess,
  onRegisterUser,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(
    users.length === 0 ? 'register' : 'login'
  );
  const [username, setUsername] = useState('');
  const [duty, setDuty] = useState<LoginDuty>('Headteacher');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const passwordsMatch =
    password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanUser = username.trim();
    const cleanFull = fullName.trim();

    if (!cleanUser) {
      setError('Please enter your Username.');
      return;
    }
    if (!cleanFull) {
      setError('Please enter your Full Name.');
      return;
    }
    if (!password) {
      setError('Please enter your Password.');
      return;
    }
    if (!confirmPassword) {
      setError('Please confirm your Password.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    const hashed = hashPasswordSync(password);

    if (mode === 'login') {
      const match = users.find(
        (u) =>
          u.username.toLowerCase() === cleanUser.toLowerCase() &&
          u.duty === duty
      );
      if (!match) {
        setError(
          `No ${duty} account found with username "${cleanUser}". Check your duty/username or switch to New Account to register.`
        );
        return;
      }
      if (match.passwordHash !== hashed) {
        setError('Incorrect password for this account.');
        return;
      }
      const updatedUser: UserAccount =
        cleanFull && cleanFull !== match.fullName
          ? { ...match, fullName: cleanFull }
          : match;
      onLoginSuccess(updatedUser);
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }
    const exists = users.some(
      (u) => u.username.toLowerCase() === cleanUser.toLowerCase()
    );
    if (exists) {
      setError(`Username "${cleanUser}" already exists. Choose a different username or Sign In.`);
      return;
    }

    const newUser: UserAccount = {
      id: uid('usr'),
      username: cleanUser,
      duty,
      fullName: cleanFull,
      passwordHash: hashed,
      createdAt: new Date().toISOString(),
    };
    onRegisterUser(newUser);
    setSuccessMsg(`Account created for ${cleanFull} (${duty}). Signing you in...`);
    setTimeout(() => {
      onLoginSuccess(newUser);
    }, 250);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />

      <div className="relative mx-auto w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 bg-white">
        {/* Left Branding Panel */}
        <div className="lg:col-span-5 bg-slate-950 text-white p-8 flex flex-col justify-between relative">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-sky-400 to-emerald-500" />
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-6">
              <WifiOff className="w-3.5 h-3.5" />
              Independent Offline Desktop App
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="p-2 rounded-2xl bg-gradient-to-br from-sky-300 via-white to-orange-300 shadow-lg mb-4">
                <img
                  src={schoolBadge}
                  alt={SCHOOL_NAME}
                  className="w-32 h-32 object-contain rounded-xl bg-white p-1"
                />
              </div>
              <h1 className="text-xl font-extrabold tracking-wide text-white leading-tight">
                {SCHOOL_NAME}
              </h1>
              <p className="mt-1.5 text-xs font-bold tracking-widest text-orange-400 uppercase">
                “{SCHOOL_MOTTO}”
              </p>
            </div>

            <div className="mt-6 space-y-2.5 text-xs text-sky-100">
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-900/90 border border-slate-800 px-3.5 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shrink-0" />
                <span>Students Fees &amp; Registrations (Senior 1 – Senior 6)</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-900/90 border border-slate-800 px-3.5 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500 shrink-0" />
                <span>Staff Registration, Attendance Payroll &amp; Allowances</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-900/90 border border-slate-800 px-3.5 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Expenses, Investments &amp; Auto Profit / Loss Reports</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-800 text-[11px] text-slate-400">
            {users.length === 0
              ? 'Clean Database: Create your first Headteacher, Bursar, or Secretary login account to begin.'
              : `${users.length} registered staff login account(s) stored locally offline.`}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 bg-gradient-to-br from-white via-sky-50/40 to-white">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {mode === 'login' ? 'Staff Portal Login' : 'Create Staff Login'}
              </h2>
              <p className="text-sm text-slate-600">
                Authorized access for Headteacher, Bursar &amp; Secretary
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-orange-500 text-white shadow'
                    : 'text-sky-200 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  mode === 'register'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-sky-200 hover:text-white'
                }`}
              >
                New Account
              </button>
            </div>
          </div>

          {users.length === 0 && mode === 'register' && (
            <div className="mb-4 rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-xs font-semibold text-sky-900">
              No accounts exist yet in this clean installation. Enter your Duty, Full Name, Username, Password, and Confirm Password below to create your account.
            </div>
          )}

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                Duty / Role <span className="text-orange-600">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {LOGIN_DUTIES.map((role) => {
                  const active = duty === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setDuty(role)}
                      className={`py-2.5 px-3 rounded-xl text-sm font-bold border-2 transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        active
                          ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-sm'
                          : 'border-sky-200 bg-white text-slate-700 hover:border-sky-400'
                      }`}
                    >
                      <ShieldCheck
                        className={`w-4 h-4 ${active ? 'text-orange-600' : 'text-sky-500'}`}
                      />
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1">
                  Full Name <span className="text-orange-600">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1">
                  Username <span className="text-orange-600">*</span>
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1">
                Password <span className="text-orange-600">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-sky-200 bg-white pl-3.5 pr-11 py-2.5 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-orange-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Confirm Password <span className="text-orange-600">*</span>
                </label>
                {confirmPassword.length > 0 && (
                  <span
                    className={`text-xs font-bold ${
                      passwordsMatch ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {passwordsMatch ? '✓ Passwords match' : '✗ Passwords do not match'}
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password to confirm"
                  className={`w-full rounded-xl border bg-white pl-3.5 pr-11 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                    confirmPassword.length > 0 && !passwordsMatch
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-sky-200 focus:border-emerald-500 focus:ring-emerald-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-emerald-600 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-3 px-5 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-slate-950 via-orange-600 to-orange-500 hover:from-slate-900 hover:to-orange-600'
                  : 'bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700'
              }`}
            >
              {mode === 'login' ? (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In as {duty}
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  Create {duty} Account &amp; Sign In
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
