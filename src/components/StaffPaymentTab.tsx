import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Printer,
  Download,
  Banknote,
  X,
  PlusCircle,
} from 'lucide-react';
import schoolBadge from '../assets/school-badge.jpg';
import {
  AllowanceItem,
  DateParts,
  MONTHS,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
  StaffPaymentRecord,
  StaffRegistration,
  TERMS,
  TermName,
} from '../types';
import {
  exportToCsv,
  formatDateNumeric,
  formatDateParts,
  formatMoney,
  todayParts,
  uid,
} from '../utils/format';
import { DatePartsInput } from './DatePartsInput';

interface StaffPaymentTabProps {
  payments: StaffPaymentRecord[];
  staffList: StaffRegistration[];
  activeYear: number;
  activeTerm: TermName | 'ALL';
  currency: string;
  currentUserName: string;
  onAdd: (rec: StaffPaymentRecord) => void;
  onUpdate: (rec: StaffPaymentRecord) => void;
  onDelete: (id: string) => void;
}

export const StaffPaymentTab: React.FC<StaffPaymentTabProps> = ({
  payments,
  staffList,
  activeYear,
  activeTerm,
  currency,
  currentUserName,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState<number | 'ALL'>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [payslipRecord, setPayslipRecord] = useState<StaffPaymentRecord | null>(null);

  // Form state
  const [formStaffId, setFormStaffId] = useState('');
  const [formName, setFormName] = useState('');
  const [formDuty, setFormDuty] = useState('');
  const [formYear, setFormYear] = useState(activeYear);
  const [formTerm, setFormTerm] = useState<TermName>(
    activeTerm === 'ALL' ? 'Term 1' : activeTerm
  );
  const [daysAttended, setDaysAttended] = useState('22');
  const [amountPerDay, setAmountPerDay] = useState('25000');
  const [paymentDate, setPaymentDate] = useState<DateParts>(todayParts());
  const [allowances, setAllowances] = useState<AllowanceItem[]>([
    { id: uid('alw'), type: 'Transport Allowance', amount: 0 },
  ]);
  const [salaryAdvance, setSalaryAdvance] = useState('0');

  // Auto calculations
  const totalPaidMonthly = useMemo(() => {
    return Math.max(0, (Number(daysAttended) || 0) * (Number(amountPerDay) || 0));
  }, [daysAttended, amountPerDay]);

  const totalAllowances = useMemo(() => {
    return allowances.reduce((s, a) => s + (Number(a.amount) || 0), 0);
  }, [allowances]);

  const salaryBalance = useMemo(() => {
    const adv = Number(salaryAdvance) || 0;
    return totalPaidMonthly + totalAllowances - adv;
  }, [totalPaidMonthly, totalAllowances, salaryAdvance]);

  const visiblePayments = useMemo(() => {
    return payments
      .filter((p) => {
        if (p.year !== activeYear) return false;
        if (activeTerm !== 'ALL' && p.term !== activeTerm) return false;
        if (monthFilter !== 'ALL' && Number(p.paymentDate?.month) !== monthFilter) return false;
        return true;
      })
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.duty.toLowerCase().includes(q);
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [payments, activeYear, activeTerm, monthFilter, search]);

  const summary = useMemo(() => {
    return visiblePayments.reduce(
      (acc, p) => {
        acc.base += p.totalPaidMonthly;
        acc.allowances += p.totalAllowances;
        acc.advances += p.salaryAdvance;
        acc.balance += p.salaryBalance;
        return acc;
      },
      { base: 0, allowances: 0, advances: 0, balance: 0 }
    );
  }, [visiblePayments]);

  const openNew = () => {
    setEditingId(null);
    setFormStaffId('');
    setFormName('');
    setFormDuty('');
    setFormYear(activeYear);
    setFormTerm(activeTerm === 'ALL' ? 'Term 1' : activeTerm);
    setDaysAttended('22');
    setAmountPerDay('25000');
    setPaymentDate(todayParts());
    setAllowances([{ id: uid('alw'), type: 'Transport Allowance', amount: 0 }]);
    setSalaryAdvance('0');
    setShowForm(true);
  };

  const openEdit = (p: StaffPaymentRecord) => {
    setEditingId(p.id);
    setFormStaffId(p.staffRegId ?? '');
    setFormName(p.name);
    setFormDuty(p.duty);
    setFormYear(p.year);
    setFormTerm(p.term);
    setDaysAttended(String(p.daysAttended));
    setAmountPerDay(String(p.amountPerDay));
    setPaymentDate(p.paymentDate);
    setAllowances(
      p.allowances.length > 0
        ? p.allowances
        : [{ id: uid('alw'), type: 'Transport Allowance', amount: 0 }]
    );
    setSalaryAdvance(String(p.salaryAdvance));
    setShowForm(true);
  };

  const handlePickStaff = (id: string) => {
    setFormStaffId(id);
    const found = staffList.find((s) => s.id === id);
    if (found) {
      setFormName(found.name);
      setFormDuty(found.duty);
    }
  };

  const addAllowanceRow = () => {
    setAllowances((prev) => [...prev, { id: uid('alw'), type: '', amount: 0 }]);
  };

  const updateAllowanceRow = (id: string, field: 'type' | 'amount', val: string) => {
    setAllowances((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, [field]: field === 'amount' ? Math.max(0, Number(val) || 0) : val }
          : a
      )
    );
  };

  const removeAllowanceRow = (id: string) => {
    setAllowances((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDuty.trim()) return;

    const cleanAllowances = allowances.filter((a) => a.type.trim() || a.amount > 0);
    const calcBase = (Number(daysAttended) || 0) * (Number(amountPerDay) || 0);
    const calcAllow = cleanAllowances.reduce((s, a) => s + (Number(a.amount) || 0), 0);
    const calcAdv = Math.max(0, Number(salaryAdvance) || 0);
    const calcBal = calcBase + calcAllow - calcAdv;

    const payload: StaffPaymentRecord = {
      id: editingId ?? uid('spay'),
      staffRegId: formStaffId || undefined,
      name: formName.trim(),
      duty: formDuty.trim(),
      year: Number(formYear) || activeYear,
      term: formTerm,
      daysAttended: Math.max(0, Number(daysAttended) || 0),
      amountPerDay: Math.max(0, Number(amountPerDay) || 0),
      totalPaidMonthly: calcBase,
      paymentDate,
      allowances: cleanAllowances,
      totalAllowances: calcAllow,
      salaryAdvance: calcAdv,
      salaryBalance: calcBal,
      recordedBy: currentUserName,
      createdAt:
        editingId
          ? payments.find((x) => x.id === editingId)?.createdAt ?? new Date().toISOString()
          : new Date().toISOString(),
    };

    if (editingId) onUpdate(payload);
    else onAdd(payload);
    setShowForm(false);
  };

  const handleExport = () => {
    exportToCsv(
      `St_Padre_Pio_Staff_Payments_${activeYear}_${activeTerm}.csv`,
      [
        'Name',
        'Duty',
        'Term',
        'Year',
        'Days Attended',
        'Amount Per Day',
        'Total Paid Monthly',
        'Allowances Details',
        'Total Allowances',
        'Salary Advance',
        'Balance of Salary',
        'Payment Date (MM/DD/YYYY)',
      ],
      visiblePayments.map((p) => [
        p.name,
        p.duty,
        p.term,
        p.year,
        p.daysAttended,
        p.amountPerDay,
        p.totalPaidMonthly,
        p.allowances.map((a) => `${a.type}: ${a.amount}`).join('; '),
        p.totalAllowances,
        p.salaryAdvance,
        p.salaryBalance,
        formatDateNumeric(p.paymentDate),
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-slate-950 text-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-l-8 border-orange-500 shadow-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
            <Banknote className="w-4 h-4" />
            Staff Payment &amp; Allowances — {activeYear} ({activeTerm === 'ALL' ? 'All Terms' : activeTerm})
          </div>
          <h2 className="text-xl font-extrabold mt-1">Monthly Staff Payroll Register</h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Auto-calculates Total Paid Monthly (Days × Rate), Total Allowances, and Salary Balance after Advance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-emerald-300 border border-slate-700 hover:border-emerald-400 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openNew}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white shadow flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Record Staff Payment
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-sky-100 border border-sky-300 p-4">
          <div className="text-xs font-bold uppercase text-sky-900">Base Monthly Pay</div>
          <div className="text-xl font-extrabold text-slate-950 mt-1">
            {formatMoney(summary.base, currency)}
          </div>
          <div className="text-[11px] text-sky-800">Days Attended × Pay/Day</div>
        </div>
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4">
          <div className="text-xs font-bold uppercase text-emerald-900">Total Allowances</div>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            {formatMoney(summary.allowances, currency)}
          </div>
          <div className="text-[11px] text-emerald-700">All allowance types summed</div>
        </div>
        <div className="rounded-2xl bg-orange-50 border border-orange-300 p-4">
          <div className="text-xs font-bold uppercase text-orange-900">Salary Advances</div>
          <div className="text-xl font-extrabold text-orange-600 mt-1">
            {formatMoney(summary.advances, currency)}
          </div>
          <div className="text-[11px] text-orange-800">Deducted from gross salary</div>
        </div>
        <div className="rounded-2xl bg-slate-950 text-white border border-slate-800 p-4">
          <div className="text-xs font-bold uppercase text-sky-300">Net Salary Balance</div>
          <div className="text-xl font-extrabold text-emerald-400 mt-1">
            {formatMoney(summary.balance, currency)}
          </div>
          <div className="text-[11px] text-slate-300">
            Gross ({formatMoney(summary.base + summary.allowances, currency)}) − Advances
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3.5 rounded-2xl border border-sky-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by staff name or duty..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-sky-200 text-sm focus:border-orange-500 focus:outline-none"
          />
        </div>
        <select
          value={monthFilter}
          onChange={(e) =>
            setMonthFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
          }
          className="rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold bg-sky-50 text-slate-900"
        >
          <option value="ALL">All Months</option>
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-950 text-sky-200 text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Staff Name &amp; Duty</th>
                <th className="py-3 px-3 text-center">Days × Rate</th>
                <th className="py-3 px-3 text-right">Monthly Pay</th>
                <th className="py-3 px-4">Allowances</th>
                <th className="py-3 px-3 text-right">Total Allow.</th>
                <th className="py-3 px-3 text-right">Advance</th>
                <th className="py-3 px-3 text-right">Balance</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3 text-center no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {visiblePayments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-500">
                    No staff payments recorded for {activeYear} (
                    {activeTerm === 'ALL' ? 'All Terms' : activeTerm}).
                  </td>
                </tr>
              ) : (
                visiblePayments.map((p) => (
                  <tr key={p.id} className="hover:bg-sky-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-xs text-orange-700 font-semibold">
                        {p.duty} • {p.term} {p.year}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center text-xs font-semibold text-slate-700">
                      {p.daysAttended}d × {formatMoney(p.amountPerDay, currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">
                      {formatMoney(p.totalPaidMonthly, currency)}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {p.allowances.length === 0 ? (
                        <span className="text-slate-400">None</span>
                      ) : (
                        <div className="space-y-0.5">
                          {p.allowances.map((a) => (
                            <div key={a.id} className="flex justify-between gap-2">
                              <span className="text-slate-600">{a.type}:</span>
                              <span className="font-semibold text-emerald-700">
                                {formatMoney(a.amount, currency)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-700">
                      {formatMoney(p.totalAllowances, currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-orange-600">
                      {formatMoney(p.salaryAdvance, currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-slate-950">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs">
                        {formatMoney(p.salaryBalance, currency)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700">
                      <div>{formatDateParts(p.paymentDate)}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateNumeric(p.paymentDate)}
                      </div>
                    </td>
                    <td className="py-3 px-3 no-print">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPayslipRecord(p)}
                          title="Print Payslip"
                          className="p-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          title="Edit"
                          className="p-1.5 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-500 hover:text-white cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete payment for ${p.name}?`)) onDelete(p.id);
                          }}
                          title="Delete"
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

      {/* Add / Edit Payment Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border-2 border-slate-900">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-orange-500">
              <h3 className="text-lg font-extrabold">
                {editingId ? 'Edit Staff Payment' : 'Record Staff Monthly Payment'}
              </h3>
              <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {staffList.length > 0 && (
                <div className="rounded-xl bg-sky-50 border border-sky-200 p-3">
                  <label className="block text-xs font-bold uppercase text-sky-900 mb-1">
                    Quick-Pick Registered Staff Member
                  </label>
                  <select
                    value={formStaffId}
                    onChange={(e) => handlePickStaff(e.target.value)}
                    className="w-full rounded-lg border border-sky-300 bg-white px-3 py-2 text-sm font-medium"
                  >
                    <option value="">-- Or type staff name &amp; duty below --</option>
                    {staffList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.duty})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Staff Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Mr. Mugisha Peter"
                    className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Duty *
                  </label>
                  <input
                    type="text"
                    required
                    value={formDuty}
                    onChange={(e) => setFormDuty(e.target.value)}
                    placeholder="e.g. Teacher"
                    className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Term *
                  </label>
                  <select
                    value={formTerm}
                    onChange={(e) => setFormTerm(e.target.value as TermName)}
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
                    value={formYear}
                    onChange={(e) => setFormYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Days Attended *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={daysAttended}
                    onChange={(e) => setDaysAttended(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Pay Per Day ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={amountPerDay}
                    onChange={(e) => setAmountPerDay(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-bold"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-sky-100 border border-sky-300 px-4 py-2.5 flex items-center justify-between text-sm">
                <span className="font-bold text-sky-950">
                  Total Amount Paid Monthly (Auto: {daysAttended || 0} ×{' '}
                  {formatMoney(Number(amountPerDay) || 0, currency)})
                </span>
                <span className="text-lg font-extrabold text-slate-950">
                  {formatMoney(totalPaidMonthly, currency)}
                </span>
              </div>

              {/* Allowances Section */}
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                    Allowances (Type of Allowance &amp; Amount)
                  </h4>
                  <button
                    type="button"
                    onClick={addAllowanceRow}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 hover:bg-emerald-700 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Add Allowance
                  </button>
                </div>

                {allowances.map((a) => (
                  <div key={a.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={a.type}
                      onChange={(e) => updateAllowanceRow(a.id, 'type', e.target.value)}
                      placeholder="Allowance type (e.g. Housing, Transport)"
                      className="col-span-7 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      min="0"
                      value={a.amount}
                      onChange={(e) => updateAllowanceRow(a.id, 'amount', e.target.value)}
                      placeholder="Amount"
                      className="col-span-4 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => removeAllowanceRow(a.id)}
                      className="col-span-1 p-2 rounded-lg text-red-600 hover:bg-red-100 flex justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="flex justify-between text-xs font-extrabold text-emerald-900 pt-1 border-t border-emerald-200">
                  <span>Total Allowances (Auto):</span>
                  <span>{formatMoney(totalAllowances, currency)}</span>
                </div>
              </div>

              {/* Salary Advance & Auto Balance */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Salary Advance ({currency})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={salaryAdvance}
                    onChange={(e) => setSalaryAdvance(e.target.value)}
                    className="w-full rounded-xl border border-orange-300 bg-orange-50 px-3.5 py-2 text-sm font-bold text-orange-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Balance of Salary After Advance (Auto)
                  </label>
                  <div className="w-full rounded-xl border-2 border-slate-900 bg-slate-950 text-emerald-400 px-3.5 py-2 text-sm font-extrabold">
                    {formatMoney(salaryBalance, currency)}
                  </div>
                </div>
              </div>

              <DatePartsInput
                label="Date of Payment"
                value={paymentDate}
                onChange={setPaymentDate}
                required
              />

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white shadow cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Save Staff Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Payslip Modal */}
      {payslipRecord && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border-2 border-slate-900 overflow-hidden print-container">
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4 border-b-2 border-slate-900 pb-4">
                <img
                  src={schoolBadge}
                  alt={SCHOOL_NAME}
                  className="w-16 h-16 object-contain rounded-lg border border-sky-200"
                />
                <div>
                  <h3 className="text-lg font-extrabold text-slate-950">{SCHOOL_NAME}</h3>
                  <p className="text-xs font-bold text-orange-600 uppercase">“{SCHOOL_MOTTO}”</p>
                  <p className="text-xs font-bold text-sky-800 mt-0.5">OFFICIAL STAFF PAYSLIP</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 bg-sky-50 p-4 rounded-xl border border-sky-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Staff Name</span>
                  <span className="font-extrabold text-sm">{payslipRecord.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Duty</span>
                  <span className="font-bold text-orange-700">{payslipRecord.duty}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Period</span>
                  <span className="font-bold">
                    {payslipRecord.term} • {payslipRecord.year}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Payment Date (M/D/Y)</span>
                  <span className="font-bold">
                    {formatDateParts(payslipRecord.paymentDate)} (
                    {formatDateNumeric(payslipRecord.paymentDate)})
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm border-t border-b border-slate-200 py-3">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    Monthly Salary ({payslipRecord.daysAttended} days ×{' '}
                    {formatMoney(payslipRecord.amountPerDay, currency)})
                  </span>
                  <span className="font-bold">
                    {formatMoney(payslipRecord.totalPaidMonthly, currency)}
                  </span>
                </div>
                {payslipRecord.allowances.map((a) => (
                  <div key={a.id} className="flex justify-between text-xs text-emerald-700 pl-3">
                    <span>+ {a.type}</span>
                    <span>{formatMoney(a.amount, currency)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Total Allowances</span>
                  <span>{formatMoney(payslipRecord.totalAllowances, currency)}</span>
                </div>
                <div className="flex justify-between text-orange-700 font-semibold">
                  <span>Less: Salary Advance</span>
                  <span>− {formatMoney(payslipRecord.salaryAdvance, currency)}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-slate-950 pt-2 border-t border-dashed border-slate-300">
                  <span>Net Balance of Salary Paid</span>
                  <span className="text-emerald-700">
                    {formatMoney(payslipRecord.salaryBalance, currency)}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-500 flex justify-between">
                <span>Prepared By: {payslipRecord.recordedBy || 'Bursar'}</span>
                <span>Staff Signature: __________________</span>
              </div>

              <div className="flex justify-end gap-2 no-print">
                <button
                  type="button"
                  onClick={() => setPayslipRecord(null)}
                  className="px-4 py-2 rounded-xl text-sm font-bold border border-slate-300 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-slate-950 text-white hover:bg-orange-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print Payslip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
