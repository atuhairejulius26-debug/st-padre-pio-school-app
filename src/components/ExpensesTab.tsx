import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Download,
  Receipt,
  X,
} from 'lucide-react';
import { DateParts, ExpenseRecord, MONTHS, TERMS, TermName } from '../types';
import {
  exportToCsv,
  formatDateNumeric,
  formatDateParts,
  formatMoney,
  todayParts,
  uid,
} from '../utils/format';
import { DatePartsInput } from './DatePartsInput';

interface ExpensesTabProps {
  expenses: ExpenseRecord[];
  activeYear: number;
  activeTerm: TermName | 'ALL';
  currency: string;
  currentUserName: string;
  onAdd: (rec: ExpenseRecord) => void;
  onUpdate: (rec: ExpenseRecord) => void;
  onDelete: (id: string) => void;
}

export const ExpensesTab: React.FC<ExpensesTabProps> = ({
  expenses,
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

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Operations');
  const [date, setDate] = useState<DateParts>(todayParts());
  const [formYear, setFormYear] = useState(activeYear);
  const [formTerm, setFormTerm] = useState<TermName>(
    activeTerm === 'ALL' ? 'Term 1' : activeTerm
  );

  const visibleExpenses = useMemo(() => {
    return expenses
      .filter((e) => {
        if (e.year !== activeYear) return false;
        if (activeTerm !== 'ALL' && e.term !== activeTerm) return false;
        if (monthFilter !== 'ALL' && Number(e.date?.month) !== monthFilter) return false;
        return true;
      })
      .filter((e) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          e.name.toLowerCase().includes(q) ||
          (e.category ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [expenses, activeYear, activeTerm, monthFilter, search]);

  const totalExpenses = useMemo(
    () => visibleExpenses.reduce((s, e) => s + e.amount, 0),
    [visibleExpenses]
  );

  const openNew = () => {
    setEditingId(null);
    setName('');
    setAmount('');
    setCategory('Operations');
    setDate(todayParts());
    setFormYear(activeYear);
    setFormTerm(activeTerm === 'ALL' ? 'Term 1' : activeTerm);
    setShowForm(true);
  };

  const openEdit = (rec: ExpenseRecord) => {
    setEditingId(rec.id);
    setName(rec.name);
    setAmount(String(rec.amount));
    setCategory(rec.category || 'Operations');
    setDate(rec.date);
    setFormYear(rec.year);
    setFormTerm(rec.term);
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload: ExpenseRecord = {
      id: editingId ?? uid('exp'),
      name: name.trim(),
      amount: Math.max(0, Number(amount) || 0),
      date,
      year: Number(formYear) || activeYear,
      term: formTerm,
      category,
      recordedBy: currentUserName,
      createdAt:
        editingId
          ? expenses.find((x) => x.id === editingId)?.createdAt ?? new Date().toISOString()
          : new Date().toISOString(),
    };
    if (editingId) onUpdate(payload);
    else onAdd(payload);
    setShowForm(false);
  };

  const handleExport = () => {
    exportToCsv(
      `St_Padre_Pio_Expenses_${activeYear}_${activeTerm}.csv`,
      ['Expense Name', 'Category', 'Amount', 'Date (MM/DD/YYYY)', 'Term', 'Year'],
      visibleExpenses.map((e) => [
        e.name,
        e.category || '',
        e.amount,
        formatDateNumeric(e.date),
        e.term,
        e.year,
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-slate-950 text-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-l-8 border-orange-500 shadow-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
            <Receipt className="w-4 h-4" />
            School Expenses — {activeYear} ({activeTerm === 'ALL' ? 'All Terms' : activeTerm})
          </div>
          <h2 className="text-xl font-extrabold mt-1">Expenses Ledger &amp; Auto Total</h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Record Expense Name, Amount, and Date (Month, Day, Year). Total updates automatically.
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
            Add Expense
          </button>
        </div>
      </div>

      {/* Total Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-orange-50 border-2 border-orange-300 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase text-orange-900">
              Total Expenses ({activeTerm === 'ALL' ? 'All Terms' : activeTerm} • {activeYear})
            </div>
            <div className="text-3xl font-extrabold text-orange-600 mt-1">
              {formatMoney(totalExpenses, currency)}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-950 text-sky-300 text-xs font-bold">
            {visibleExpenses.length} Item(s)
          </div>
        </div>
        <div className="rounded-2xl bg-sky-100 border border-sky-300 p-5 flex flex-col justify-center">
          <div className="text-xs font-bold uppercase text-sky-900">Period Breakdown</div>
          <div className="text-sm font-semibold text-slate-800 mt-1">
            {monthFilter === 'ALL'
              ? 'Showing all months in selected term & year'
              : `Filtered to ${MONTHS.find((m) => m.value === monthFilter)?.label}`}
          </div>
          <div className="text-xs text-sky-800 mt-0.5">
            Automatically feeds into the Administration Profit / Loss statement.
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3.5 rounded-2xl border border-sky-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expense name or category..."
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

      {/* Expenses Table */}
      <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-950 text-sky-200 text-xs uppercase tracking-wider">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Expense Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Term / Year</th>
                <th className="py-3 px-4">Date (Month / Day / Year)</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {visibleExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No expenses recorded for {activeYear} (
                    {activeTerm === 'ALL' ? 'All Terms' : activeTerm}).
                  </td>
                </tr>
              ) : (
                visibleExpenses.map((e, idx) => (
                  <tr key={e.id} className="hover:bg-sky-50/70 transition">
                    <td className="py-3 px-4 text-xs font-bold text-slate-500">{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{e.name}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 text-xs font-semibold">
                        {e.category || 'Operations'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                      {e.term} • {e.year}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                      {formatDateParts(e.date)} ({formatDateNumeric(e.date)})
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-orange-600">
                      {formatMoney(e.amount, currency)}
                    </td>
                    <td className="py-3 px-4 no-print">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(e)}
                          className="p-1.5 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-500 hover:text-white cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete expense "${e.name}"?`)) onDelete(e.id);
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
            {visibleExpenses.length > 0 && (
              <tfoot>
                <tr className="bg-slate-950 text-white font-extrabold">
                  <td colSpan={5} className="py-3.5 px-4 text-right uppercase text-xs tracking-wider">
                    Total Expenses:
                  </td>
                  <td className="py-3.5 px-4 text-right text-orange-400 text-base">
                    {formatMoney(totalExpenses, currency)}
                  </td>
                  <td className="no-print" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border-2 border-slate-900 overflow-hidden">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-orange-500">
              <h3 className="font-extrabold">
                {editingId ? 'Edit Expense' : 'Record New School Expense'}
              </h3>
              <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Expense Name / Description *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Food Supplies, Chalk, Water Bill"
                  className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Amount ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl border border-orange-300 bg-orange-50 px-3.5 py-2 text-sm font-extrabold text-orange-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold"
                  >
                    <option value="Feeding">Feeding</option>
                    <option value="Academics">Academics &amp; Stationery</option>
                    <option value="Utilities">Utilities (Water &amp; Power)</option>
                    <option value="Maintenance">Maintenance &amp; Repairs</option>
                    <option value="Transport">Transport &amp; Fuel</option>
                    <option value="Operations">General Operations</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
              </div>

              <DatePartsInput label="Expense Date" value={date} onChange={setDate} required />

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-xl text-sm font-bold border border-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white shadow cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
