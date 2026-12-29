import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Printer,
  Download,
  Building2,
  X,
  Edit3,
} from 'lucide-react';
import schoolBadge from '../assets/school-badge.jpg';
import {
  DateParts,
  ExpenseRecord,
  InvestmentRecord,
  MONTHS,
  SCHOOL_CLASSES,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
  StaffPaymentRecord,
  StudentFeeRecord,
  TERMS,
  TermName,
} from '../types';
import {
  exportToCsv,
  formatDateParts,
  formatMoney,
  getMonthName,
  todayParts,
  uid,
} from '../utils/format';
import { DatePartsInput } from './DatePartsInput';

interface AdministrationTabProps {
  studentFees: StudentFeeRecord[];
  staffPayments: StaffPaymentRecord[];
  expenses: ExpenseRecord[];
  investments: InvestmentRecord[];
  activeYear: number;
  activeTerm: TermName | 'ALL';
  currency: string;
  currentUserName: string;
  onAddInvestment: (inv: InvestmentRecord) => void;
  onUpdateInvestment: (inv: InvestmentRecord) => void;
  onDeleteInvestment: (id: string) => void;
}

export const AdministrationTab: React.FC<AdministrationTabProps> = ({
  studentFees,
  staffPayments,
  expenses,
  investments,
  activeYear,
  activeTerm,
  currency,
  currentUserName,
  onAddInvestment,
  onUpdateInvestment,
  onDeleteInvestment,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<number | 'ALL'>('ALL');
  const [showInvForm, setShowInvForm] = useState(false);
  const [editingInvId, setEditingInvId] = useState<string | null>(null);

  // Investment form
  const [invYear, setInvYear] = useState(activeYear);
  const [invTerm, setInvTerm] = useState<TermName>(
    activeTerm === 'ALL' ? 'Term 1' : activeTerm
  );
  const [invMonth, setInvMonth] = useState<number>(new Date().getMonth() + 1);
  const [invAmount, setInvAmount] = useState('');
  const [invDesc, setInvDesc] = useState('');
  const [invDate, setInvDate] = useState<DateParts>(todayParts());

  // Helper to filter by activeYear & activeTerm (and optional month)
  const matchesTermYear = (year: number, term: TermName) => {
    if (year !== activeYear) return false;
    if (activeTerm !== 'ALL' && term !== activeTerm) return false;
    return true;
  };

  // Term-level datasets
  const termFees = useMemo(
    () => studentFees.filter((f) => matchesTermYear(f.year, f.term)),
    [studentFees, activeYear, activeTerm]
  );
  const termStaffPay = useMemo(
    () => staffPayments.filter((p) => matchesTermYear(p.year, p.term)),
    [staffPayments, activeYear, activeTerm]
  );
  const termExpenses = useMemo(
    () => expenses.filter((e) => matchesTermYear(e.year, e.term)),
    [expenses, activeYear, activeTerm]
  );
  const termInvestments = useMemo(
    () => investments.filter((i) => matchesTermYear(i.year, i.term)),
    [investments, activeYear, activeTerm]
  );

  // Active filter (either whole term OR selected month inside term)
  const filteredFees = useMemo(
    () =>
      selectedMonth === 'ALL'
        ? termFees
        : termFees.filter((f) => Number(f.paymentDate?.month) === selectedMonth),
    [termFees, selectedMonth]
  );
  const filteredStaffPay = useMemo(
    () =>
      selectedMonth === 'ALL'
        ? termStaffPay
        : termStaffPay.filter((p) => Number(p.paymentDate?.month) === selectedMonth),
    [termStaffPay, selectedMonth]
  );
  const filteredExpenses = useMemo(
    () =>
      selectedMonth === 'ALL'
        ? termExpenses
        : termExpenses.filter((e) => Number(e.date?.month) === selectedMonth),
    [termExpenses, selectedMonth]
  );
  const filteredInvestments = useMemo(
    () =>
      selectedMonth === 'ALL'
        ? termInvestments
        : termInvestments.filter((i) => Number(i.month) === selectedMonth),
    [termInvestments, selectedMonth]
  );

  // Class-by-class fees breakdown (per selected month OR per term)
  const feesByClass = useMemo(() => {
    return SCHOOL_CLASSES.map((cls) => {
      const termRows = termFees.filter((f) => f.className === cls);
      const monthRows = filteredFees.filter((f) => f.className === cls);
      return {
        className: cls,
        termPaid: termRows.reduce((s, r) => s + r.amountPaid, 0),
        termExpected: termRows.reduce((s, r) => s + r.totalFees, 0),
        termBalance: termRows.reduce((s, r) => s + r.balance, 0),
        monthPaid: monthRows.reduce((s, r) => s + r.amountPaid, 0),
        studentCount: monthRows.length,
      };
    });
  }, [termFees, filteredFees]);

  // Core Totals (Selected Scope: Month or Term)
  const totals = useMemo(() => {
    const totalFeesGeneral = filteredFees.reduce((s, r) => s + r.amountPaid, 0);
    const totalInvested = filteredInvestments.reduce((s, r) => s + r.amount, 0);
    const totalAllowances = filteredStaffPay.reduce((s, r) => s + r.totalAllowances, 0);
    const totalStaffBase = filteredStaffPay.reduce((s, r) => s + r.totalPaidMonthly, 0);
    const totalStaffAdvances = filteredStaffPay.reduce((s, r) => s + r.salaryAdvance, 0);
    // Total amount paid to staff = Base Pay + Allowances (gross staff remuneration)
    const totalPaidToStaff = totalStaffBase + totalAllowances;
    const totalStaffNetBalance = filteredStaffPay.reduce((s, r) => s + r.salaryBalance, 0);
    const totalExpenses = filteredExpenses.reduce((s, r) => s + r.amount, 0);

    const totalOutflow = totalPaidToStaff + totalExpenses;
    const operatingProfitOrLoss = totalFeesGeneral - totalOutflow;
    const netIncludingInvestment = totalFeesGeneral + totalInvested - totalOutflow;

    return {
      totalFeesGeneral,
      totalInvested,
      totalAllowances,
      totalStaffBase,
      totalStaffAdvances,
      totalPaidToStaff,
      totalStaffNetBalance,
      totalExpenses,
      totalOutflow,
      operatingProfitOrLoss,
      netIncludingInvestment,
    };
  }, [filteredFees, filteredInvestments, filteredStaffPay, filteredExpenses]);

  // Month-by-Month summary table across the active Year & Term
  const monthlyBreakdown = useMemo(() => {
    return MONTHS.map((m) => {
      const fees = termFees
        .filter((f) => Number(f.paymentDate?.month) === m.value)
        .reduce((s, r) => s + r.amountPaid, 0);
      const invested = termInvestments
        .filter((i) => Number(i.month) === m.value)
        .reduce((s, r) => s + r.amount, 0);
      const staffRows = termStaffPay.filter((p) => Number(p.paymentDate?.month) === m.value);
      const allowances = staffRows.reduce((s, r) => s + r.totalAllowances, 0);
      const staffPay = staffRows.reduce(
        (s, r) => s + r.totalPaidMonthly + r.totalAllowances,
        0
      );
      const exp = termExpenses
        .filter((e) => Number(e.date?.month) === m.value)
        .reduce((s, r) => s + r.amount, 0);
      const profitLoss = fees - (staffPay + exp);
      const hasActivity = fees > 0 || invested > 0 || staffPay > 0 || exp > 0;
      return {
        month: m.value,
        label: m.label,
        fees,
        invested,
        allowances,
        staffPay,
        exp,
        profitLoss,
        hasActivity,
      };
    });
  }, [termFees, termInvestments, termStaffPay, termExpenses]);

  const activeMonths = monthlyBreakdown.filter((m) => m.hasActivity);

  const openNewInvestment = () => {
    setEditingInvId(null);
    setInvYear(activeYear);
    setInvTerm(activeTerm === 'ALL' ? 'Term 1' : activeTerm);
    setInvMonth(selectedMonth === 'ALL' ? new Date().getMonth() + 1 : selectedMonth);
    setInvAmount('');
    setInvDesc('');
    setInvDate(todayParts());
    setShowInvForm(true);
  };

  const openEditInvestment = (inv: InvestmentRecord) => {
    setEditingInvId(inv.id);
    setInvYear(inv.year);
    setInvTerm(inv.term);
    setInvMonth(inv.month);
    setInvAmount(String(inv.amount));
    setInvDesc(inv.description);
    setInvDate(inv.date);
    setShowInvForm(true);
  };

  const handleSaveInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(0, Number(invAmount) || 0);
    if (amt <= 0) return;

    const payload: InvestmentRecord = {
      id: editingInvId ?? uid('inv'),
      year: Number(invYear) || activeYear,
      term: invTerm,
      month: Number(invMonth) || 1,
      amount: amt,
      description: invDesc.trim() || 'School Capital Investment',
      date: invDate,
      recordedBy: currentUserName,
      createdAt:
        editingInvId
          ? investments.find((x) => x.id === editingInvId)?.createdAt ?? new Date().toISOString()
          : new Date().toISOString(),
    };

    if (editingInvId) onUpdateInvestment(payload);
    else onAddInvestment(payload);
    setShowInvForm(false);
  };

  const handleExportAdminCsv = () => {
    exportToCsv(
      `St_Padre_Pio_Administration_Report_${activeYear}_${activeTerm}.csv`,
      [
        'Month',
        'Fees Paid (All Classes)',
        'Amount Invested',
        'Total Staff Pay (incl. Allowances)',
        'Total Allowances',
        'Total Expenses',
        'Operating Profit / Loss',
      ],
      monthlyBreakdown.map((m) => [
        m.label,
        m.fees,
        m.invested,
        m.staffPay,
        m.allowances,
        m.exp,
        m.profitLoss,
      ])
    );
  };

  const isProfit = totals.operatingProfitOrLoss >= 0;
  const scopeLabel =
    selectedMonth === 'ALL'
      ? `${activeTerm === 'ALL' ? 'All Terms' : activeTerm} • ${activeYear}`
      : `${getMonthName(selectedMonth)} • ${activeTerm === 'ALL' ? 'All Terms' : activeTerm} • ${activeYear}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-slate-950 text-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-l-8 border-emerald-500 shadow-md no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
            <Building2 className="w-4 h-4 text-emerald-400" />
            Administration &amp; Financial Control — {scopeLabel}
          </div>
          <h2 className="text-xl font-extrabold mt-1">
            Automated School Profit, Loss &amp; Investment Summary
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Enter Amount Invested (per Month / Term). All fees, staff pay, allowances, expenses &amp; profit/loss calculate automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) =>
              setSelectedMonth(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
            }
            className="rounded-xl bg-slate-900 border border-sky-400/50 text-sky-200 px-3 py-2 text-xs font-bold"
          >
            <option value="ALL">Full Term Summary (All Months)</option>
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                Month: {m.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExportAdminCsv}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-emerald-300 border border-slate-700 hover:border-emerald-400 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-500 text-slate-950 hover:bg-sky-400 flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Report
          </button>
          <button
            type="button"
            onClick={openNewInvestment}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white shadow flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Enter Amount Invested
          </button>
        </div>
      </div>

      {/* Print Header */}
      <div className="hidden print:flex items-center gap-4 border-b-2 border-slate-900 pb-3">
        <img src={schoolBadge} alt={SCHOOL_NAME} className="w-16 h-16 object-contain" />
        <div>
          <h2 className="text-xl font-extrabold">{SCHOOL_NAME}</h2>
          <p className="text-xs font-bold text-orange-600">“{SCHOOL_MOTTO}”</p>
          <p className="text-sm font-bold">ADMINISTRATION FINANCIAL REPORT — {scopeLabel}</p>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* General Total Fees */}
        <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-emerald-900">
            General Total Fees Paid (All Classes)
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatMoney(totals.totalFeesGeneral, currency)}
          </div>
          <div className="text-xs text-emerald-800 mt-1">
            S.1 – S.6 collected in {selectedMonth === 'ALL' ? 'this term' : getMonthName(selectedMonth)}
          </div>
        </div>

        {/* Amount Invested */}
        <div className="rounded-2xl bg-sky-100 border-2 border-sky-400 p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-sky-950">
            Amount Invested ({selectedMonth === 'ALL' ? 'Per Term' : 'Per Month'})
          </div>
          <div className="text-2xl font-extrabold text-slate-950 mt-1">
            {formatMoney(totals.totalInvested, currency)}
          </div>
          <div className="text-xs text-sky-900 mt-1">
            {filteredInvestments.length} investment entry(ies) recorded
          </div>
        </div>

        {/* Total Paid to Staff */}
        <div className="rounded-2xl bg-orange-50 border-2 border-orange-300 p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-orange-950">
            Total Paid to Staff (Salaries + Allowances)
          </div>
          <div className="text-2xl font-extrabold text-orange-700 mt-1">
            {formatMoney(totals.totalPaidToStaff, currency)}
          </div>
          <div className="text-xs text-orange-900 mt-1">
            Base Pay: {formatMoney(totals.totalStaffBase, currency)} • Allowances:{' '}
            {formatMoney(totals.totalAllowances, currency)}
          </div>
        </div>

        {/* Total Allowances */}
        <div className="rounded-2xl bg-white border border-sky-300 p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-600">
            Total Allowances ({selectedMonth === 'ALL' ? 'Per Term' : 'Per Month'})
          </div>
          <div className="text-2xl font-extrabold text-sky-700 mt-1">
            {formatMoney(totals.totalAllowances, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Staff Advances Issued: {formatMoney(totals.totalStaffAdvances, currency)}
          </div>
        </div>

        {/* Total Expenses */}
        <div className="rounded-2xl bg-white border border-orange-300 p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-600">
            Total School Expenses ({selectedMonth === 'ALL' ? 'Per Term' : 'Per Month'})
          </div>
          <div className="text-2xl font-extrabold text-orange-600 mt-1">
            {formatMoney(totals.totalExpenses, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Combined Outflows (Staff + Expenses): {formatMoney(totals.totalOutflow, currency)}
          </div>
        </div>

        {/* Profit Made / Loss Made */}
        <div
          className={`rounded-2xl p-4 shadow-md border-2 ${
            isProfit
              ? 'bg-slate-950 border-emerald-500 text-white'
              : 'bg-slate-950 border-orange-500 text-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
              {isProfit ? 'PROFIT MADE (OPERATING)' : 'LOSS MADE (OPERATING)'}
            </span>
            {isProfit ? (
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            ) : (
              <TrendingDown className="w-5 h-5 text-orange-400" />
            )}
          </div>
          <div
            className={`text-2xl font-extrabold mt-1 ${
              isProfit ? 'text-emerald-400' : 'text-orange-400'
            }`}
          >
            {isProfit ? '+' : '−'}
            {formatMoney(Math.abs(totals.operatingProfitOrLoss), currency)}
          </div>
          <div className="text-[11px] text-slate-300 mt-1">
            Fees ({formatMoney(totals.totalFeesGeneral, currency)}) − Outflows (
            {formatMoney(totals.totalOutflow, currency)})
          </div>
          <div className="text-[11px] font-bold text-sky-300 mt-0.5">
            With Investment: {totals.netIncludingInvestment >= 0 ? '+' : '−'}
            {formatMoney(Math.abs(totals.netIncludingInvestment), currency)}
          </div>
        </div>
      </div>

      {/* Total Fees Paid According to Classes (S.1 - S.6) */}
      <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
        <div className="bg-slate-950 text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-sky-200">
            Total Fees Paid by Students According to Classes ({scopeLabel})
          </h3>
          <span className="text-xs font-bold text-emerald-400">
            General Total: {formatMoney(totals.totalFeesGeneral, currency)}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-sky-100 text-slate-900 text-xs uppercase">
                <th className="py-2.5 px-4">Class</th>
                <th className="py-2.5 px-4 text-center">Records</th>
                <th className="py-2.5 px-4 text-right">Selected Period Paid</th>
                <th className="py-2.5 px-4 text-right">Full Term Paid</th>
                <th className="py-2.5 px-4 text-right">Full Term Expected</th>
                <th className="py-2.5 px-4 text-right">Outstanding Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {feesByClass.map((row) => (
                <tr key={row.className} className="hover:bg-sky-50/60">
                  <td className="py-2.5 px-4 font-bold text-slate-900">{row.className}</td>
                  <td className="py-2.5 px-4 text-center font-semibold">{row.studentCount}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-emerald-700">
                    {formatMoney(row.monthPaid, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold text-slate-800">
                    {formatMoney(row.termPaid, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600">
                    {formatMoney(row.termExpected, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold text-orange-600">
                    {formatMoney(row.termBalance, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-950 text-white font-extrabold">
                <td className="py-3 px-4">GENERAL TOTAL (ALL STUDENTS)</td>
                <td className="py-3 px-4 text-center">{filteredFees.length}</td>
                <td className="py-3 px-4 text-right text-emerald-400">
                  {formatMoney(totals.totalFeesGeneral, currency)}
                </td>
                <td className="py-3 px-4 text-right text-sky-300">
                  {formatMoney(
                    termFees.reduce((s, r) => s + r.amountPaid, 0),
                    currency
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  {formatMoney(
                    termFees.reduce((s, r) => s + r.totalFees, 0),
                    currency
                  )}
                </td>
                <td className="py-3 px-4 text-right text-orange-400">
                  {formatMoney(
                    termFees.reduce((s, r) => s + r.balance, 0),
                    currency
                  )}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Month-by-Month Breakdown Table */}
      <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
        <div className="bg-slate-950 text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-orange-300">
            Monthly Breakdown — {activeTerm === 'ALL' ? 'All Terms' : activeTerm} ({activeYear})
          </h3>
          <span className="text-xs text-sky-200">{activeMonths.length} active month(s)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-sky-100 text-slate-900 text-xs uppercase">
                <th className="py-2.5 px-4">Month</th>
                <th className="py-2.5 px-4 text-right">Fees Paid</th>
                <th className="py-2.5 px-4 text-right">Amount Invested</th>
                <th className="py-2.5 px-4 text-right">Staff Pay (Total)</th>
                <th className="py-2.5 px-4 text-right">Allowances</th>
                <th className="py-2.5 px-4 text-right">Expenses</th>
                <th className="py-2.5 px-4 text-right">Profit / Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {(activeMonths.length > 0 ? activeMonths : monthlyBreakdown.slice(0, 4)).map((m) => (
                <tr key={m.month} className="hover:bg-sky-50/60">
                  <td className="py-2.5 px-4 font-bold text-slate-900">{m.label}</td>
                  <td className="py-2.5 px-4 text-right font-semibold text-emerald-700">
                    {formatMoney(m.fees, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold text-sky-800">
                    {formatMoney(m.invested, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold text-slate-800">
                    {formatMoney(m.staffPay, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600">
                    {formatMoney(m.allowances, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold text-orange-600">
                    {formatMoney(m.exp, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-extrabold">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs ${
                        m.profitLoss >= 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {m.profitLoss >= 0 ? 'Profit ' : 'Loss '}
                      {formatMoney(Math.abs(m.profitLoss), currency)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Investments Log */}
      <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
        <div className="bg-slate-950 text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-sky-200">
            Recorded Investments ({scopeLabel})
          </h3>
          <button
            type="button"
            onClick={openNewInvestment}
            className="px-3 py-1 rounded-lg bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 no-print cursor-pointer"
          >
            + Add Investment
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-sky-100 text-slate-900 text-xs uppercase">
                <th className="py-2.5 px-4">Description</th>
                <th className="py-2.5 px-4">Month</th>
                <th className="py-2.5 px-4">Term / Year</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4 text-right">Amount Invested</th>
                <th className="py-2.5 px-4 text-center no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {filteredInvestments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No investments entered for {scopeLabel}. Click &ldquo;Enter Amount Invested&rdquo; to add.
                  </td>
                </tr>
              ) : (
                filteredInvestments.map((inv) => (
                  <tr key={inv.id} className="hover:bg-sky-50/60">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{inv.description}</td>
                    <td className="py-2.5 px-4">{getMonthName(inv.month)}</td>
                    <td className="py-2.5 px-4 text-xs font-semibold">
                      {inv.term} • {inv.year}
                    </td>
                    <td className="py-2.5 px-4 text-xs">{formatDateParts(inv.date)}</td>
                    <td className="py-2.5 px-4 text-right font-extrabold text-sky-800">
                      {formatMoney(inv.amount, currency)}
                    </td>
                    <td className="py-2.5 px-4 no-print">
                      <div className="flex justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditInvestment(inv)}
                          className="p-1.5 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-500 hover:text-white cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Delete this investment record?')) {
                              onDeleteInvestment(inv.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Investment Modal */}
      {showInvForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border-2 border-slate-900 overflow-hidden">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-sky-400">
              <h3 className="font-extrabold">
                {editingInvId ? 'Edit Amount Invested' : 'Enter Amount Invested (Per Month / Term)'}
              </h3>
              <button type="button" onClick={() => setShowInvForm(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveInvestment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Investment Description *
                </label>
                <input
                  type="text"
                  required
                  value={invDesc}
                  onChange={(e) => setInvDesc(e.target.value)}
                  placeholder="e.g. Opening Term Capital / Classroom Block Fund"
                  className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Month *
                  </label>
                  <select
                    value={invMonth}
                    onChange={(e) => setInvMonth(Number(e.target.value))}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold"
                  >
                    {MONTHS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Term *
                  </label>
                  <select
                    value={invTerm}
                    onChange={(e) => setInvTerm(e.target.value as TermName)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold"
                  >
                    {TERMS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Year *
                  </label>
                  <input
                    type="number"
                    value={invYear}
                    onChange={(e) => setInvYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Amount Invested ({currency}) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={invAmount}
                  onChange={(e) => setInvAmount(e.target.value)}
                  placeholder="Enter amount invested"
                  className="w-full rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2.5 text-sm font-extrabold text-slate-950"
                />
              </div>

              <DatePartsInput
                label="Date Recorded"
                value={invDate}
                onChange={setInvDate}
                required
              />

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowInvForm(false)}
                  className="px-4 py-2 rounded-xl text-sm font-bold border border-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white shadow cursor-pointer"
                >
                  Save Investment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
