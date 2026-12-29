import React, { useMemo } from 'react';
import {
  Users,
  Wallet,
  Briefcase,
  Banknote,
  Receipt,
  TrendingUp,
  TrendingDown,
  ArrowRight,
} from 'lucide-react';
import schoolBadge from '../assets/school-badge.jpg';
import {
  ActiveTab,
  SCHOOL_CLASSES,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
  SchoolDatabase,
  TermName,
} from '../types';
import { formatMoney } from '../utils/format';

interface OverviewTabProps {
  db: SchoolDatabase;
  activeYear: number;
  activeTerm: TermName | 'ALL';
  onNavigate: (tab: ActiveTab) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  db,
  activeYear,
  activeTerm,
  onNavigate,
}) => {
  const matchPeriod = (year: number, term: TermName) =>
    year === activeYear && (activeTerm === 'ALL' || term === activeTerm);

  const stats = useMemo(() => {
    const fees = db.studentFees.filter((f) => matchPeriod(f.year, f.term));
    const regs = db.studentRegistrations.filter((r) => matchPeriod(r.year, r.term));
    const spay = db.staffPayments.filter((p) => matchPeriod(p.year, p.term));
    const exps = db.expenses.filter((e) => matchPeriod(e.year, e.term));
    const invs = db.investments.filter((i) => matchPeriod(i.year, i.term));

    const totalFeesPaid = fees.reduce((s, r) => s + r.amountPaid, 0);
    const totalFeesBalance = fees.reduce((s, r) => s + r.balance, 0);
    const totalStaffPay = spay.reduce((s, r) => s + r.totalPaidMonthly + r.totalAllowances, 0);
    const totalExpenses = exps.reduce((s, r) => s + r.amount, 0);
    const totalInvested = invs.reduce((s, r) => s + r.amount, 0);
    const profitLoss = totalFeesPaid - (totalStaffPay + totalExpenses);

    const byClass = SCHOOL_CLASSES.map((cls) => {
      const cFees = fees.filter((f) => f.className === cls);
      const cRegs = regs.filter((r) => r.className === cls);
      return {
        cls,
        paid: cFees.reduce((s, r) => s + r.amountPaid, 0),
        expected: cFees.reduce((s, r) => s + r.totalFees, 0),
        registered: cRegs.length,
      };
    });

    return {
      totalFeesPaid,
      totalFeesBalance,
      registeredCount: regs.length,
      staffCount: db.staffRegistrations.length,
      totalStaffPay,
      totalExpenses,
      totalInvested,
      profitLoss,
      byClass,
    };
  }, [db, activeYear, activeTerm]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-slate-950 text-white p-6 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-sky-400 to-emerald-500" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-1.5 rounded-2xl bg-white shadow-lg shrink-0">
              <img
                src={schoolBadge}
                alt={SCHOOL_NAME}
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-xl"
              />
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-400/20 text-sky-300 text-xs font-bold mb-1">
                {activeYear} • {activeTerm === 'ALL' ? 'All Terms' : activeTerm}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">{SCHOOL_NAME}</h2>
              <p className="text-xs font-bold text-orange-400 uppercase tracking-widest mt-0.5">
                “{SCHOOL_MOTTO}”
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('students')}
          className="text-left rounded-2xl bg-white border-2 border-sky-200 hover:border-orange-500 p-4 shadow-sm transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase text-sky-800">
            <span>Student Fees Paid</span>
            <Wallet className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatMoney(stats.totalFeesPaid, db.currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Balance: {formatMoney(stats.totalFeesBalance, db.currency)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('student-registration')}
          className="text-left rounded-2xl bg-white border-2 border-sky-200 hover:border-sky-500 p-4 shadow-sm transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase text-sky-800">
            <span>Registered Students</span>
            <Users className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-950 mt-1">
            {stats.registeredCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Staff Directory: {stats.staffCount} member(s)
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('staff-payment')}
          className="text-left rounded-2xl bg-white border-2 border-sky-200 hover:border-orange-500 p-4 shadow-sm transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase text-orange-800">
            <span>Staff Pay + Expenses</span>
            <Banknote className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-extrabold text-orange-600 mt-1">
            {formatMoney(stats.totalStaffPay + stats.totalExpenses, db.currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Staff: {formatMoney(stats.totalStaffPay, db.currency)} • Exp:{' '}
            {formatMoney(stats.totalExpenses, db.currency)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('administration')}
          className="text-left rounded-2xl bg-slate-950 text-white border-2 border-emerald-500 hover:border-orange-400 p-4 shadow-sm transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase text-sky-300">
            <span>{stats.profitLoss >= 0 ? 'Profit Made' : 'Loss Made'}</span>
            {stats.profitLoss >= 0 ? (
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            ) : (
              <TrendingDown className="w-4 h-4 text-orange-400" />
            )}
          </div>
          <div
            className={`text-2xl font-extrabold mt-1 ${
              stats.profitLoss >= 0 ? 'text-emerald-400' : 'text-orange-400'
            }`}
          >
            {stats.profitLoss >= 0 ? '+' : '−'}
            {formatMoney(Math.abs(stats.profitLoss), db.currency)}
          </div>
          <div className="text-xs text-sky-200 mt-1">
            Invested: {formatMoney(stats.totalInvested, db.currency)}
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-sky-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-slate-900">
              Fees Collection by Class (S.1 – S.6)
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Open Students <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {stats.byClass.map((row) => {
              const pct =
                row.expected > 0 ? Math.min(100, Math.round((row.paid / row.expected) * 100)) : 0;
              return (
                <div key={row.cls}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-800">
                      {row.cls}{' '}
                      <span className="font-normal text-slate-500">
                        ({row.registered} registered)
                      </span>
                    </span>
                    <span className="text-emerald-700">
                      {formatMoney(row.paid, db.currency)}{' '}
                      <span className="text-slate-400">
                        / {formatMoney(row.expected, db.currency)} ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-sky-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 via-sky-500 to-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-sky-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 mb-3">Quick Module Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'students' as ActiveTab, label: 'Students Fees', icon: Wallet, cls: 'bg-orange-50 text-orange-800 border-orange-200' },
                { id: 'student-registration' as ActiveTab, label: 'Student Reg.', icon: Users, cls: 'bg-sky-50 text-sky-900 border-sky-200' },
                { id: 'staff-registration' as ActiveTab, label: 'Staff Reg.', icon: Briefcase, cls: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
                { id: 'staff-payment' as ActiveTab, label: 'Staff Payment', icon: Banknote, cls: 'bg-slate-900 text-white border-slate-800' },
                { id: 'expenses' as ActiveTab, label: 'Expenses', icon: Receipt, cls: 'bg-orange-50 text-orange-800 border-orange-200' },
                { id: 'administration' as ActiveTab, label: 'Administration', icon: TrendingUp, cls: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`p-3 rounded-xl border font-bold text-xs flex items-center gap-2 hover:scale-[1.02] transition cursor-pointer ${item.cls}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs text-sky-950">
            <span className="font-extrabold">Independent Offline Storage:</span> All data saves
            directly to your local computer database without any internet or browser access.
          </div>
        </div>
      </div>
    </div>
  );
};
