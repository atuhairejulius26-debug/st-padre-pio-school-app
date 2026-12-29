import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Printer,
  Edit3,
  Trash2,
  Download,
  Wallet,
  CheckCircle2,
  Clock,
  CreditCard,
  X,
} from 'lucide-react';
import schoolBadge from '../assets/school-badge.jpg';
import {
  DateParts,
  MONTHS,
  SCHOOL_CLASSES,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
  SPONSORSHIP_OPTIONS,
  SchoolClass,
  StudentFeeRecord,
  StudentRegistration,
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

interface StudentsFeesTabProps {
  records: StudentFeeRecord[];
  registrations: StudentRegistration[];
  activeYear: number;
  activeTerm: TermName | 'ALL';
  currency: string;
  currentUserName: string;
  onAdd: (rec: StudentFeeRecord) => void;
  onUpdate: (rec: StudentFeeRecord) => void;
  onDelete: (id: string) => void;
}

export const StudentsFeesTab: React.FC<StudentsFeesTabProps> = ({
  records,
  registrations,
  activeYear,
  activeTerm,
  currency,
  currentUserName,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const [selectedClass, setSelectedClass] = useState<SchoolClass>('Senior One');
  const [showAllClasses, setShowAllClasses] = useState(false);
  const [monthFilter, setMonthFilter] = useState<number | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [installmentTarget, setInstallmentTarget] = useState<StudentFeeRecord | null>(null);
  const [installmentAmount, setInstallmentAmount] = useState('');
  const [installmentDate, setInstallmentDate] = useState<DateParts>(todayParts());
  const [receiptRecord, setReceiptRecord] = useState<StudentFeeRecord | null>(null);

  // Form state
  const defaultTerm: TermName = activeTerm === 'ALL' ? 'Term 1' : activeTerm;
  const [formClass, setFormClass] = useState<SchoolClass>('Senior One');
  const [formTerm, setFormTerm] = useState<TermName>(defaultTerm);
  const [formYear, setFormYear] = useState<number>(activeYear);
  const [formRegId, setFormRegId] = useState<string>('');
  const [formName, setFormName] = useState('');
  const [formSponsorship, setFormSponsorship] = useState<string>('Private');
  const [formTotalFees, setFormTotalFees] = useState<string>('650000');
  const [formAmountPaid, setFormAmountPaid] = useState<string>('0');
  const [formPaymentDate, setFormPaymentDate] = useState<DateParts>(todayParts());

  const autoBalance = useMemo(() => {
    const tf = Number(formTotalFees) || 0;
    const ap = Number(formAmountPaid) || 0;
    return tf - ap;
  }, [formTotalFees, formAmountPaid]);

  // Registered students matching selected formClass/year for quick picking
  const matchingRegistered = useMemo(() => {
    return registrations.filter(
      (r) => r.className === formClass && r.year === formYear
    );
  }, [registrations, formClass, formYear]);

  // Period-filtered records
  const periodRecords = useMemo(() => {
    return records.filter((r) => {
      if (r.year !== activeYear) return false;
      if (activeTerm !== 'ALL' && r.term !== activeTerm) return false;
      if (monthFilter !== 'ALL' && Number(r.paymentDate?.month) !== monthFilter) return false;
      return true;
    });
  }, [records, activeYear, activeTerm, monthFilter]);

  const classCounts = useMemo(() => {
    const map: Record<string, { count: number; paid: number; balance: number }> = {};
    for (const cls of SCHOOL_CLASSES) {
      const list = periodRecords.filter((r) => r.className === cls);
      map[cls] = {
        count: list.length,
        paid: list.reduce((s, r) => s + r.amountPaid, 0),
        balance: list.reduce((s, r) => s + r.balance, 0),
      };
    }
    return map;
  }, [periodRecords]);

  const visibleRecords = useMemo(() => {
    return periodRecords
      .filter((r) => (showAllClasses ? true : r.className === selectedClass))
      .filter((r) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          r.studentName.toLowerCase().includes(q) ||
          r.sponsorship.toLowerCase().includes(q) ||
          r.receiptNo.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [periodRecords, showAllClasses, selectedClass, search]);

  const totals = useMemo(() => {
    const expected = visibleRecords.reduce((s, r) => s + r.totalFees, 0);
    const paid = visibleRecords.reduce((s, r) => s + r.amountPaid, 0);
    const balance = visibleRecords.reduce((s, r) => s + r.balance, 0);
    return { expected, paid, balance };
  }, [visibleRecords]);

  const openAddForm = () => {
    setEditingId(null);
    setFormClass(selectedClass);
    setFormTerm(activeTerm === 'ALL' ? 'Term 1' : activeTerm);
    setFormYear(activeYear);
    setFormRegId('');
    setFormName('');
    setFormSponsorship('Private');
    setFormTotalFees('650000');
    setFormAmountPaid('');
    setFormPaymentDate(todayParts());
    setShowForm(true);
  };

  const openEditForm = (rec: StudentFeeRecord) => {
    setEditingId(rec.id);
    setFormClass(rec.className);
    setFormTerm(rec.term);
    setFormYear(rec.year);
    setFormRegId(rec.studentRegId ?? '');
    setFormName(rec.studentName);
    setFormSponsorship(rec.sponsorship);
    setFormTotalFees(String(rec.totalFees));
    setFormAmountPaid(String(rec.amountPaid));
    setFormPaymentDate(rec.paymentDate);
    setShowForm(true);
  };

  const handlePickRegistered = (regId: string) => {
    setFormRegId(regId);
    const found = registrations.find((r) => r.id === regId);
    if (found) {
      setFormName(found.studentName);
      setFormSponsorship(found.sponsorship || 'Private');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formName.trim();
    if (!cleanName) return;

    const totalFees = Math.max(0, Number(formTotalFees) || 0);
    const amountPaid = Math.max(0, Number(formAmountPaid) || 0);
    const balance = totalFees - amountPaid;

    if (editingId) {
      const prev = records.find((r) => r.id === editingId);
      if (!prev) return;
      onUpdate({
        ...prev,
        className: formClass,
        term: formTerm,
        year: Number(formYear) || activeYear,
        studentRegId: formRegId || undefined,
        studentName: cleanName,
        sponsorship: formSponsorship,
        totalFees,
        amountPaid,
        balance,
        paymentDate: formPaymentDate,
      });
    } else {
      const receiptNo = `PIO-${Math.floor(1000 + Math.random() * 9000)}`;
      onAdd({
        id: uid('fee'),
        className: formClass,
        term: formTerm,
        year: Number(formYear) || activeYear,
        studentRegId: formRegId || undefined,
        studentName: cleanName,
        sponsorship: formSponsorship,
        totalFees,
        amountPaid,
        balance,
        paymentDate: formPaymentDate,
        receiptNo,
        installments:
          amountPaid > 0
            ? [{ id: uid('inst'), amount: amountPaid, date: formPaymentDate, receiptNo }]
            : [],
        recordedBy: currentUserName,
        createdAt: new Date().toISOString(),
      });
    }
    setSelectedClass(formClass);
    setShowForm(false);
  };

  const handleSaveInstallment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!installmentTarget) return;
    const extra = Math.max(0, Number(installmentAmount) || 0);
    if (extra <= 0) return;

    const newPaid = installmentTarget.amountPaid + extra;
    const newBal = installmentTarget.totalFees - newPaid;
    const newReceipt = `PIO-${Math.floor(1000 + Math.random() * 9000)}`;

    const updated: StudentFeeRecord = {
      ...installmentTarget,
      amountPaid: newPaid,
      balance: newBal,
      paymentDate: installmentDate,
      receiptNo: newReceipt,
      installments: [
        ...(installmentTarget.installments ?? [
          {
            id: uid('inst'),
            amount: installmentTarget.amountPaid,
            date: installmentTarget.paymentDate,
            receiptNo: installmentTarget.receiptNo,
          },
        ]),
        { id: uid('inst'), amount: extra, date: installmentDate, receiptNo: newReceipt },
      ],
    };
    onUpdate(updated);
    setInstallmentTarget(null);
    setInstallmentAmount('');
    setReceiptRecord(updated);
  };

  const handleExportCsv = () => {
    const scope = showAllClasses ? 'All_Classes' : selectedClass.replace(/\s+/g, '_');
    exportToCsv(
      `St_Padre_Pio_Fees_${scope}_${activeYear}_${activeTerm}.csv`,
      [
        'Class',
        'Term',
        'Year',
        'Student Name',
        'Sponsorship',
        'Total Fees',
        'Amount Paid',
        'Balance',
        'Payment Date (MM/DD/YYYY)',
        'Receipt No',
      ],
      visibleRecords.map((r) => [
        r.className,
        r.term,
        r.year,
        r.studentName,
        r.sponsorship,
        r.totalFees,
        r.amountPaid,
        r.balance,
        formatDateNumeric(r.paymentDate),
        r.receiptNo,
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-2xl bg-slate-950 text-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-l-8 border-orange-500 shadow-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
            <Wallet className="w-4 h-4 text-orange-400" />
            Students Fees &amp; Balances — {activeYear} ({activeTerm === 'ALL' ? 'All Terms' : activeTerm})
          </div>
          <h2 className="text-xl font-extrabold mt-1">
            {showAllClasses ? 'All Classes (Senior 1 – Senior 6)' : `${selectedClass} Fees Register`}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Balances calculate automatically as Total Fees − Amount Paid. Select a class tab below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllClasses((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              showAllClasses
                ? 'bg-sky-400 text-slate-950 border-sky-300'
                : 'bg-slate-900 text-sky-200 border-slate-700 hover:border-sky-400'
            }`}
          >
            {showAllClasses ? 'Showing All Classes' : 'View All Classes'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-emerald-300 border border-slate-700 hover:border-emerald-400 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAddForm}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white shadow flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Record Student Fees
          </button>
        </div>
      </div>

      {/* Senior One - Senior Six Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {SCHOOL_CLASSES.map((cls) => {
          const active = !showAllClasses && selectedClass === cls;
          const info = classCounts[cls];
          return (
            <button
              key={cls}
              type="button"
              onClick={() => {
                setSelectedClass(cls);
                setShowAllClasses(false);
              }}
              className={`text-left p-3 rounded-2xl border-2 transition cursor-pointer ${
                active
                  ? 'bg-slate-950 text-white border-orange-500 shadow-lg'
                  : 'bg-white text-slate-900 border-sky-200 hover:border-sky-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold">{cls}</span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    active ? 'bg-orange-500 text-white' : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {info.count}
                </span>
              </div>
              <div className={`mt-1.5 text-xs font-semibold ${active ? 'text-emerald-400' : 'text-emerald-700'}`}>
                Paid: {formatMoney(info.paid, currency)}
              </div>
              <div className={`text-[11px] ${active ? 'text-sky-300' : 'text-slate-500'}`}>
                Bal: {formatMoney(info.balance, currency)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-sky-100 border border-sky-300 p-4">
          <div className="text-xs font-bold uppercase text-sky-900">Total Expected Fees</div>
          <div className="text-2xl font-extrabold text-slate-950 mt-1">
            {formatMoney(totals.expected, currency)}
          </div>
          <div className="text-xs text-sky-800 mt-0.5">{visibleRecords.length} student record(s)</div>
        </div>
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4">
          <div className="text-xs font-bold uppercase text-emerald-800">Total Fees Paid</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatMoney(totals.paid, currency)}
          </div>
          <div className="text-xs text-emerald-700 mt-0.5">
            {totals.expected > 0
              ? `${Math.round((totals.paid / totals.expected) * 100)}% collected`
              : '0% collected'}
          </div>
        </div>
        <div className="rounded-2xl bg-orange-50 border border-orange-300 p-4">
          <div className="text-xs font-bold uppercase text-orange-900">Total Fees Balance</div>
          <div className="text-2xl font-extrabold text-orange-600 mt-1">
            {formatMoney(totals.balance, currency)}
          </div>
          <div className="text-xs text-orange-800 mt-0.5">Pending / Unpaid fees balance</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3.5 rounded-2xl border border-sky-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student name, sponsorship, or receipt no..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-sky-200 text-sm focus:border-orange-500 focus:outline-none"
          />
        </div>
        <select
          value={monthFilter}
          onChange={(e) =>
            setMonthFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
          }
          className="rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold bg-sky-50 text-slate-900 focus:border-orange-500 focus:outline-none"
        >
          <option value="ALL">All Months</option>
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Records Table */}
      <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-950 text-sky-200 text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Term / Year</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Sponsorship</th>
                <th className="py-3 px-4 text-right">Total Fees</th>
                <th className="py-3 px-4 text-right">Amount Paid</th>
                <th className="py-3 px-4 text-right">Balance</th>
                <th className="py-3 px-4">Date (M/D/Y)</th>
                <th className="py-3 px-4 text-center no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {visibleRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-500">
                    No fee records found for{' '}
                    <span className="font-bold text-slate-800">
                      {showAllClasses ? 'any class' : selectedClass}
                    </span>{' '}
                    in {activeYear} ({activeTerm === 'ALL' ? 'All Terms' : activeTerm}). Click{' '}
                    <span className="font-bold text-orange-600">Record Student Fees</span> to add one.
                  </td>
                </tr>
              ) : (
                visibleRecords.map((rec) => {
                  const cleared = rec.balance <= 0;
                  return (
                    <tr key={rec.id} className="hover:bg-sky-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900">{rec.className}</td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 font-bold text-xs">
                          {rec.term} • {rec.year}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{rec.studentName}</div>
                        <div className="text-[11px] text-slate-500">Receipt: {rec.receiptNo}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800">
                          {rec.sponsorship}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-800">
                        {formatMoney(rec.totalFees, currency)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-700">
                        {formatMoney(rec.amountPaid, currency)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            cleared
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          {cleared ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Clock className="w-3.5 h-3.5" />
                          )}
                          {formatMoney(rec.balance, currency)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                        <div>{formatDateParts(rec.paymentDate)}</div>
                        <div className="text-[11px] text-slate-400">
                          {formatDateNumeric(rec.paymentDate)}
                        </div>
                      </td>
                      <td className="py-3 px-4 no-print">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setInstallmentTarget(rec);
                              setInstallmentAmount('');
                              setInstallmentDate(todayParts());
                            }}
                            title="Add Installment Payment"
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition cursor-pointer"
                          >
                            <CreditCard className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setReceiptRecord(rec)}
                            title="Print Receipt"
                            className="p-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white transition cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(rec)}
                            title="Edit Record"
                            className="p-1.5 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-500 hover:text-white transition cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete fee record for ${rec.studentName}?`)) {
                                onDelete(rec.id);
                              }
                            }}
                            title="Delete Record"
                            className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Fee Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border-2 border-slate-900">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-orange-500">
              <h3 className="text-lg font-extrabold">
                {editingId ? 'Edit Student Fee Record' : 'Record Student Fees Payment'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Class *
                  </label>
                  <select
                    value={formClass}
                    onChange={(e) => setFormClass(e.target.value as SchoolClass)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold focus:border-orange-500 focus:outline-none"
                  >
                    {SCHOOL_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Term *
                  </label>
                  <select
                    value={formTerm}
                    onChange={(e) => setFormTerm(e.target.value as TermName)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold focus:border-orange-500 focus:outline-none"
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
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {matchingRegistered.length > 0 && (
                <div className="rounded-xl bg-sky-50 border border-sky-200 p-3">
                  <label className="block text-xs font-bold uppercase text-sky-900 mb-1">
                    Quick-Pick Registered Student in {formClass} ({formYear})
                  </label>
                  <select
                    value={formRegId}
                    onChange={(e) => handlePickRegistered(e.target.value)}
                    className="w-full rounded-lg border border-sky-300 bg-white px-3 py-2 text-sm font-medium focus:border-orange-500 focus:outline-none"
                  >
                    <option value="">-- Or type student name manually below --</option>
                    {matchingRegistered.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.studentName} ({s.sponsorship}) — LIN: {s.lin || 'N/A'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Enter student full name"
                    className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-semibold focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Sponsorship of Student *
                  </label>
                  <select
                    value={formSponsorship}
                    onChange={(e) => setFormSponsorship(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-semibold focus:border-orange-500 focus:outline-none"
                  >
                    {SPONSORSHIP_OPTIONS.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Total Fees ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formTotalFees}
                    onChange={(e) => setFormTotalFees(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Amount Paid ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formAmountPaid}
                    onChange={(e) => setFormAmountPaid(e.target.value)}
                    className="w-full rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-sm font-bold text-emerald-800 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Auto Balance ({currency})
                  </label>
                  <div
                    className={`w-full rounded-xl border px-3.5 py-2 text-sm font-extrabold ${
                      autoBalance <= 0
                        ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                        : 'border-orange-300 bg-orange-50 text-orange-700'
                    }`}
                  >
                    {formatMoney(autoBalance, currency)}
                  </div>
                </div>
              </div>

              <DatePartsInput
                label="Date of Payment"
                value={formPaymentDate}
                onChange={setFormPaymentDate}
                required
              />

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white shadow cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Save Fee Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Installment Payment Modal */}
      {installmentTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border-2 border-slate-900 overflow-hidden">
            <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between border-b-4 border-emerald-500">
              <h3 className="font-extrabold">Add Installment Payment</h3>
              <button
                type="button"
                onClick={() => setInstallmentTarget(null)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveInstallment} className="p-5 space-y-4">
              <div className="rounded-xl bg-sky-50 p-3 text-sm space-y-1">
                <div className="font-extrabold text-slate-900">{installmentTarget.studentName}</div>
                <div className="text-xs text-slate-600">
                  {installmentTarget.className} • {installmentTarget.term} {installmentTarget.year}
                </div>
                <div className="flex justify-between pt-1 text-xs font-bold">
                  <span>Current Paid: {formatMoney(installmentTarget.amountPaid, currency)}</span>
                  <span className="text-orange-700">
                    Remaining Balance: {formatMoney(installmentTarget.balance, currency)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  New Payment Amount ({currency}) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={installmentAmount}
                  onChange={(e) => setInstallmentAmount(e.target.value)}
                  placeholder="Enter amount paid today"
                  className="w-full rounded-xl border border-emerald-300 px-3.5 py-2.5 text-sm font-bold focus:border-emerald-600 focus:outline-none"
                />
                {Number(installmentAmount) > 0 && (
                  <p className="mt-1 text-xs font-bold text-emerald-700">
                    New Balance will be:{' '}
                    {formatMoney(
                      installmentTarget.balance - (Number(installmentAmount) || 0),
                      currency
                    )}
                  </p>
                )}
              </div>

              <DatePartsInput
                label="Date of Payment"
                value={installmentDate}
                onChange={setInstallmentDate}
                required
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInstallmentTarget(null)}
                  className="px-4 py-2 rounded-xl text-sm font-bold border border-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Official School Fee Receipt Modal */}
      {receiptRecord && (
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
                  <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                    “{SCHOOL_MOTTO}”
                  </p>
                  <p className="text-xs font-bold text-sky-800 mt-0.5">OFFICIAL FEES RECEIPT</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm bg-sky-50/70 p-4 rounded-xl border border-sky-200">
                <div>
                  <span className="text-xs text-slate-500 block">Receipt No</span>
                  <span className="font-extrabold text-slate-900">{receiptRecord.receiptNo}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Payment Date (M/D/Y)</span>
                  <span className="font-bold text-slate-900">
                    {formatDateParts(receiptRecord.paymentDate)} (
                    {formatDateNumeric(receiptRecord.paymentDate)})
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Student Name</span>
                  <span className="font-extrabold text-slate-900">{receiptRecord.studentName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Class / Term / Year</span>
                  <span className="font-bold text-slate-900">
                    {receiptRecord.className} • {receiptRecord.term} {receiptRecord.year}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-xs text-slate-500 block">Sponsorship</span>
                  <span className="font-bold text-orange-700">{receiptRecord.sponsorship}</span>
                </div>
              </div>

              <div className="space-y-2 border-t border-b border-slate-200 py-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Term Fees</span>
                  <span className="font-bold">{formatMoney(receiptRecord.totalFees, currency)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span className="font-semibold">Total Amount Paid</span>
                  <span className="font-extrabold">
                    {formatMoney(receiptRecord.amountPaid, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-orange-700 text-base pt-1 border-t border-dashed border-slate-300">
                  <span className="font-extrabold">Remaining Balance</span>
                  <span className="font-extrabold">
                    {formatMoney(receiptRecord.balance, currency)}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-500 flex justify-between">
                <span>Recorded By: {receiptRecord.recordedBy || 'School Bursar'}</span>
                <span>Signature: __________________</span>
              </div>

              <div className="flex justify-end gap-2 pt-2 no-print">
                <button
                  type="button"
                  onClick={() => setReceiptRecord(null)}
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
                  Print Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
