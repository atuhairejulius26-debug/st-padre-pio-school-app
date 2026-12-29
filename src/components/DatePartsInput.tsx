import React from 'react';
import { DateParts, MONTHS } from '../types';

interface DatePartsInputProps {
  label: string;
  value: DateParts;
  onChange: (next: DateParts) => void;
  required?: boolean;
}

export const DatePartsInput: React.FC<DatePartsInputProps> = ({
  label,
  value,
  onChange,
  required = false,
}) => {
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 70 }, (_, i) => currentYear + 5 - i);

  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1">
        {label} {required && <span className="text-orange-600">*</span>}
        <span className="ml-1 font-normal normal-case text-sky-700">(Month / Day / Year)</span>
      </label>
      <div className="grid grid-cols-3 gap-2">
        <select
          value={value.month}
          onChange={(e) => onChange({ ...value, month: Number(e.target.value) })}
          aria-label={`${label} Month`}
          className="w-full rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        >
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>

        <select
          value={value.day}
          onChange={(e) => onChange({ ...value, day: Number(e.target.value) })}
          aria-label={`${label} Day`}
          className="w-full rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        >
          {days.map((d) => (
            <option key={d} value={d}>
              Day {d}
            </option>
          ))}
        </select>

        <select
          value={value.year}
          onChange={(e) => onChange({ ...value, year: Number(e.target.value) })}
          aria-label={`${label} Year`}
          className="w-full rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
