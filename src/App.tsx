import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Wallet,
  UserPlus,
  Briefcase,
  Banknote,
  Receipt,
  Building2,
  HardDriveDownload,
  LogOut,
  Menu,
  X,
  Calendar,
  WifiOff,
  Lock,
} from 'lucide-react';
import schoolBadge from './assets/school-badge.jpg';
import {
  ActiveTab,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
  SchoolDatabase,
  TERMS,
  TermName,
  UserAccount,
} from './types';
import {
  createEmptyDatabase,
  loadSchoolDatabase,
  saveSchoolDatabase,
} from './db/storage';
import { LoginScreen } from './components/LoginScreen';
import { OverviewTab } from './components/OverviewTab';
import { StudentsFeesTab } from './components/StudentsFeesTab';
import { StudentRegistrationTab } from './components/StudentRegistrationTab';
import { StaffRegistrationTab } from './components/StaffRegistrationTab';
import { StaffPaymentTab } from './components/StaffPaymentTab';
import { ExpensesTab } from './components/ExpensesTab';
import { AdministrationTab } from './components/AdministrationTab';
import { OfflineUsersTab } from './components/OfflineUsersTab';

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard, accent: 'text-sky-400' },
  { id: 'students', label: 'STUDENTS (Fees)', icon: Wallet, accent: 'text-orange-400' },
  {
    id: 'student-registration',
    label: 'STUDENT REGISTRATION',
    icon: UserPlus,
    accent: 'text-sky-400',
  },
  {
    id: 'staff-registration',
    label: 'STAFF REGISTRATION',
    icon: Briefcase,
    accent: 'text-emerald-400',
  },
  { id: 'staff-payment', label: 'STAFF PAYMENT', icon: Banknote, accent: 'text-orange-400' },
  { id: 'expenses', label: 'EXPENSES', icon: Receipt, accent: 'text-orange-400' },
  { id: 'administration', label: 'ADMINISTRATION', icon: Building2, accent: 'text-emerald-400' },
  {
    id: 'offline-users',
    label: 'Offline App & Users',
    icon: HardDriveDownload,
    accent: 'text-sky-400',
  },
];

export function App() {
  const isIndependentDesktopApp =
    typeof window !== 'undefined' &&
    (window.stPadrePioDesktop?.isDesktopApp === true ||
      window.Capacitor?.isNativePlatform?.() === true);

  const [db, setDb] = useState<SchoolDatabase | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [activeYear, setActiveYear] = useState<number>(new Date().getFullYear());
  const [activeTerm, setActiveTerm] = useState<TermName | 'ALL'>('Term 1');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isIndependentDesktopApp) return;
    loadSchoolDatabase().then((loaded) => setDb(loaded));
  }, [isIndependentDesktopApp]);

  if (!isIndependentDesktopApp) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-slate-900 border-2 border-orange-500 p-8 text-center shadow-2xl space-y-4">
          <div className="mx-auto w-20 h-20 rounded-2xl bg-white p-1.5 shadow">
            <img src={schoolBadge} alt={SCHOOL_NAME} className="w-full h-full object-contain" />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-extrabold">
            <Lock className="w-3.5 h-3.5" />
            Browser Access Disabled
          </div>
          <h1 className="text-xl font-extrabold">{SCHOOL_NAME}</h1>
          <p className="text-sm text-sky-200 leading-relaxed">
            This system is an independent offline application and does not run in web browsers. Please open{' '}
            <strong className="text-orange-400">St Padre Pio Secondary School.exe</strong> directly on your Desktop.
          </p>
        </div>
      </div>
    );
  }

  const updateDb = (updater: (prev: SchoolDatabase) => SchoolDatabase) => {
    setDb((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveSchoolDatabase(next);
      return next;
    });
  };

  if (!db) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4">
        <img src={schoolBadge} alt={SCHOOL_NAME} className="w-24 h-24 rounded-2xl bg-white p-1" />
        <p className="text-sm font-bold text-sky-300">
          Loading {SCHOOL_NAME} Offline System...
        </p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <LoginScreen
        users={db.users}
        onLoginSuccess={(usr) => {
          setCurrentUser(usr);
          updateDb((prev) => ({
            ...prev,
            users: prev.users.map((u) => (u.id === usr.id ? usr : u)),
          }));
        }}
        onRegisterUser={(newUsr) =>
          updateDb((prev) => ({ ...prev, users: [...prev.users, newUsr] }))
        }
      />
    );
  }

  const currentYearNow = new Date().getFullYear();
  const yearChoices = Array.from({ length: 11 }, (_, i) => currentYearNow - 4 + i);

  return (
    <div className="min-h-screen bg-sky-50 flex flex-col lg:flex-row">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/70 lg:hidden no-print"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-slate-950 text-white flex flex-col justify-between border-r border-slate-800 transition-transform duration-200 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="overflow-y-auto flex-1">
          <div className="h-1.5 bg-gradient-to-r from-orange-500 via-sky-400 to-emerald-500" />

          <div className="p-4 border-b border-slate-800 flex items-center gap-3">
            <img
              src={schoolBadge}
              alt={SCHOOL_NAME}
              className="w-12 h-12 rounded-xl bg-white p-0.5 object-contain shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold tracking-wide text-white leading-snug">
                ST. PADRE PIO S.S.
              </div>
              <div className="text-[10px] font-bold text-orange-400 uppercase truncate">
                {SCHOOL_MOTTO}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : item.accent}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/60">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-white truncate">
                {currentUser.fullName}
              </div>
              <div className="text-[11px] font-bold text-sky-300">
                {currentUser.duty} • @{currentUser.username}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCurrentUser(null)}
              title="Sign Out"
              className="p-2 rounded-xl bg-slate-800 hover:bg-orange-600 text-slate-200 hover:text-white transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-sky-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 no-print shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-950 text-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-950">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-bold">
                <WifiOff className="w-3.5 h-3.5" />
                <span>Independent Offline App • Auto-Saved Locally</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-950 text-white px-3 py-1.5 rounded-xl text-xs font-bold">
              <Calendar className="w-3.5 h-3.5 text-orange-400" />
              <span className="text-sky-300">Year:</span>
              <select
                value={activeYear}
                onChange={(e) => setActiveYear(Number(e.target.value))}
                className="bg-slate-950 text-white font-extrabold focus:outline-none cursor-pointer"
              >
                {yearChoices.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex rounded-xl bg-sky-100 p-1 border border-sky-300">
              {([...TERMS, 'ALL'] as const).map((t) => {
                const active = activeTerm === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setActiveTerm(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-orange-500 text-white shadow'
                        : 'text-slate-800 hover:bg-white/70'
                    }`}
                  >
                    {t === 'ALL' ? 'All Terms' : t}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewTab
              db={db}
              activeYear={activeYear}
              activeTerm={activeTerm}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'students' && (
            <StudentsFeesTab
              records={db.studentFees}
              registrations={db.studentRegistrations}
              activeYear={activeYear}
              activeTerm={activeTerm}
              currency={db.currency}
              currentUserName={`${currentUser.fullName} (${currentUser.duty})`}
              onAdd={(rec) =>
                updateDb((prev) => ({ ...prev, studentFees: [rec, ...prev.studentFees] }))
              }
              onUpdate={(rec) =>
                updateDb((prev) => ({
                  ...prev,
                  studentFees: prev.studentFees.map((f) => (f.id === rec.id ? rec : f)),
                }))
              }
              onDelete={(id) =>
                updateDb((prev) => ({
                  ...prev,
                  studentFees: prev.studentFees.filter((f) => f.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'student-registration' && (
            <StudentRegistrationTab
              registrations={db.studentRegistrations}
              activeYear={activeYear}
              activeTerm={activeTerm}
              onAdd={(reg) =>
                updateDb((prev) => ({
                  ...prev,
                  studentRegistrations: [reg, ...prev.studentRegistrations],
                }))
              }
              onUpdate={(reg) =>
                updateDb((prev) => ({
                  ...prev,
                  studentRegistrations: prev.studentRegistrations.map((r) =>
                    r.id === reg.id ? reg : r
                  ),
                }))
              }
              onDelete={(id) =>
                updateDb((prev) => ({
                  ...prev,
                  studentRegistrations: prev.studentRegistrations.filter((r) => r.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'staff-registration' && (
            <StaffRegistrationTab
              staff={db.staffRegistrations}
              activeYear={activeYear}
              activeTerm={activeTerm}
              onAdd={(rec) =>
                updateDb((prev) => ({
                  ...prev,
                  staffRegistrations: [rec, ...prev.staffRegistrations],
                }))
              }
              onUpdate={(rec) =>
                updateDb((prev) => ({
                  ...prev,
                  staffRegistrations: prev.staffRegistrations.map((s) =>
                    s.id === rec.id ? rec : s
                  ),
                }))
              }
              onDelete={(id) =>
                updateDb((prev) => ({
                  ...prev,
                  staffRegistrations: prev.staffRegistrations.filter((s) => s.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'staff-payment' && (
            <StaffPaymentTab
              payments={db.staffPayments}
              staffList={db.staffRegistrations}
              activeYear={activeYear}
              activeTerm={activeTerm}
              currency={db.currency}
              currentUserName={`${currentUser.fullName} (${currentUser.duty})`}
              onAdd={(rec) =>
                updateDb((prev) => ({
                  ...prev,
                  staffPayments: [rec, ...prev.staffPayments],
                }))
              }
              onUpdate={(rec) =>
                updateDb((prev) => ({
                  ...prev,
                  staffPayments: prev.staffPayments.map((p) => (p.id === rec.id ? rec : p)),
                }))
              }
              onDelete={(id) =>
                updateDb((prev) => ({
                  ...prev,
                  staffPayments: prev.staffPayments.filter((p) => p.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesTab
              expenses={db.expenses}
              activeYear={activeYear}
              activeTerm={activeTerm}
              currency={db.currency}
              currentUserName={`${currentUser.fullName} (${currentUser.duty})`}
              onAdd={(rec) =>
                updateDb((prev) => ({ ...prev, expenses: [rec, ...prev.expenses] }))
              }
              onUpdate={(rec) =>
                updateDb((prev) => ({
                  ...prev,
                  expenses: prev.expenses.map((e) => (e.id === rec.id ? rec : e)),
                }))
              }
              onDelete={(id) =>
                updateDb((prev) => ({
                  ...prev,
                  expenses: prev.expenses.filter((e) => e.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'administration' && (
            <AdministrationTab
              studentFees={db.studentFees}
              staffPayments={db.staffPayments}
              expenses={db.expenses}
              investments={db.investments}
              activeYear={activeYear}
              activeTerm={activeTerm}
              currency={db.currency}
              currentUserName={`${currentUser.fullName} (${currentUser.duty})`}
              onAddInvestment={(inv) =>
                updateDb((prev) => ({ ...prev, investments: [inv, ...prev.investments] }))
              }
              onUpdateInvestment={(inv) =>
                updateDb((prev) => ({
                  ...prev,
                  investments: prev.investments.map((i) => (i.id === inv.id ? inv : i)),
                }))
              }
              onDeleteInvestment={(id) =>
                updateDb((prev) => ({
                  ...prev,
                  investments: prev.investments.filter((i) => i.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'offline-users' && (
            <OfflineUsersTab
              db={db}
              currentUser={currentUser}
              onAddUser={(u) =>
                updateDb((prev) => ({ ...prev, users: [...prev.users, u] }))
              }
              onDeleteUser={(id) =>
                updateDb((prev) => ({
                  ...prev,
                  users: prev.users.filter((u) => u.id !== id),
                }))
              }
              onImportDatabase={(nextDb) => updateDb(() => nextDb)}
              onResetAllData={() =>
                updateDb((prev) => ({
                  ...createEmptyDatabase(),
                  users: prev.users,
                }))
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
