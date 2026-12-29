import React, { useState } from 'react';
import {
  Download,
  Upload,
  Monitor,
  UserPlus,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Shield,
  RefreshCw,
} from 'lucide-react';
import schoolBadge from '../assets/school-badge.jpg';
import { LOGIN_DUTIES, LoginDuty, SchoolDatabase, UserAccount } from '../types';
import { downloadTextFile, hashPasswordSync, uid } from '../utils/format';

interface OfflineUsersTabProps {
  db: SchoolDatabase;
  currentUser: UserAccount;
  onAddUser: (user: UserAccount) => void;
  onDeleteUser: (id: string) => void;
  onImportDatabase: (nextDb: SchoolDatabase) => void;
  onResetAllData: () => void;
}

export const OfflineUsersTab: React.FC<OfflineUsersTabProps> = ({
  db,
  currentUser,
  onAddUser,
  onDeleteUser,
  onImportDatabase,
  onResetAllData,
}) => {
  const [duty, setDuty] = useState<LoginDuty>('Bursar');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleExportBackup = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `St_Padre_Pio_Backup_${stamp}.json`,
      JSON.stringify(db, null, 2),
      'application/json'
    );
    setMsg({ type: 'ok', text: 'Full offline backup JSON downloaded successfully.' });
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SchoolDatabase;
        if (!Array.isArray(parsed.studentFees) || !Array.isArray(parsed.users)) {
          throw new Error('Invalid backup format');
        }
        onImportDatabase(parsed);
        setMsg({ type: 'ok', text: 'Backup restored successfully!' });
      } catch {
        setMsg({
          type: 'err',
          text: 'Invalid backup file. Please choose a valid St. Padre Pio JSON backup.',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!fullName.trim() || !username.trim() || !password) {
      setMsg({ type: 'err', text: 'Fill in Full Name, Username, Password, and Confirm Password.' });
      return;
    }
    if (password !== confirmPassword) {
      setMsg({ type: 'err', text: 'Password and Confirm Password do not match.' });
      return;
    }
    if (db.users.some((u) => u.username.toLowerCase() === username.trim().toLowerCase())) {
      setMsg({ type: 'err', text: 'That username already exists.' });
      return;
    }

    onAddUser({
      id: uid('usr'),
      username: username.trim(),
      duty,
      fullName: fullName.trim(),
      passwordHash: hashPasswordSync(password),
      createdAt: new Date().toISOString(),
    });
    setFullName('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setMsg({ type: 'ok', text: `Created ${duty} login account successfully.` });
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div
          className={`rounded-2xl p-4 flex items-center gap-2.5 text-sm font-semibold border ${
            msg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-red-50 border-red-300 text-red-800'
          }`}
        >
          {msg.type === 'ok' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="rounded-3xl bg-slate-950 text-white p-6 border-l-8 border-sky-400 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={schoolBadge}
            alt="School Badge"
            className="w-16 h-16 rounded-2xl bg-white p-1 object-contain"
          />
          <div>
            <h2 className="text-xl font-extrabold flex items-center gap-2">
              <Monitor className="w-5 h-5 text-orange-400" />
              Independent Offline Desktop Application
            </h2>
            <p className="text-xs text-sky-200 mt-1">
              All school records are saved directly to your computer&apos;s offline file database. Browser access is disabled.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white border border-sky-200 p-5 shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
            <Download className="w-5 h-5 text-emerald-600" />
            Offline Backup &amp; Restore
          </h3>
          <p className="text-xs text-slate-600">
            Save a full JSON backup of Students, Registrations, Staff, Payroll, Expenses, Administration, and Logins, or restore from an existing backup file.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Export Backup (.json)
            </button>
            <label className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4" /> Restore Backup (.json)
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'Are you sure you want to clear all records (students, staff, payments, expenses)? User logins will be kept.'
                  )
                ) {
                  onResetAllData();
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1.5 hover:bg-red-100 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Clear School Records
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-sky-200 p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900 flex items-center gap-2 mb-3">
            <UserPlus className="w-5 h-5 text-orange-500" />
            Add Login Account (Headteacher / Bursar / Secretary)
          </h3>
          <form onSubmit={handleCreateUser} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={duty}
                onChange={(e) => setDuty(e.target.value as LoginDuty)}
                className="rounded-xl border border-sky-200 px-3 py-2 text-sm font-bold"
              >
                {LOGIN_DUTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl border border-sky-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="rounded-xl border border-sky-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-xl border border-sky-200 pl-3 pr-10 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute inset-y-0 right-0 px-3 text-slate-500 cursor-pointer"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showConfirmPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  className="w-full rounded-xl border border-sky-200 pl-3 pr-10 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((v) => !v)}
                  className="absolute inset-y-0 right-0 px-3 text-slate-500 cursor-pointer"
                >
                  {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-slate-950 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
            >
              Create Login Account
            </button>
          </form>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
        <div className="bg-slate-950 text-white px-5 py-3.5 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <h3 className="font-extrabold text-sm uppercase tracking-wider">
            Registered Login Accounts ({db.users.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-sky-100 text-slate-900 text-xs uppercase">
                <th className="py-2.5 px-4">Full Name</th>
                <th className="py-2.5 px-4">Username</th>
                <th className="py-2.5 px-4">Duty</th>
                <th className="py-2.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {db.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 px-4 font-bold text-slate-900">{u.fullName}</td>
                  <td className="py-2.5 px-4 font-semibold text-sky-800">{u.username}</td>
                  <td className="py-2.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
                      {u.duty}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    {u.id === currentUser.id ? (
                      <span className="text-xs font-bold text-emerald-700">Active Session</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete login account "${u.username}"?`)) {
                            onDeleteUser(u.id);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
