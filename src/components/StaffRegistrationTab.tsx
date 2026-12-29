import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Search,
  Edit3,
  Trash2,
  Eye,
  Download,
  Camera,
  X,
  Phone,
  Mail,
  MapPin,
  Briefcase,
} from 'lucide-react';
import { DateParts, StaffRegistration, TERMS, TermName } from '../types';
import {
  compressImageFile,
  exportToCsv,
  formatDateNumeric,
  formatDateParts,
  uid,
} from '../utils/format';
import { DatePartsInput } from './DatePartsInput';

interface StaffRegistrationTabProps {
  staff: StaffRegistration[];
  activeYear: number;
  activeTerm: TermName | 'ALL';
  onAdd: (rec: StaffRegistration) => void;
  onUpdate: (rec: StaffRegistration) => void;
  onDelete: (id: string) => void;
}

const DUTY_PRESETS = [
  'Headteacher',
  'Deputy Headteacher',
  'Bursar',
  'Secretary',
  'Director of Studies (DOS)',
  'Teacher',
  'Matron / Warden',
  'Librarian',
  'Lab Technician',
  'Head Cook',
  'Cook',
  'Security / Askari',
  'Cleaner',
  'Nurse',
];

export const StaffRegistrationTab: React.FC<StaffRegistrationTabProps> = ({
  staff,
  activeYear,
  activeTerm,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [showAllYears, setShowAllYears] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewStaff, setViewStaff] = useState<StaffRegistration | null>(null);

  const [name, setName] = useState('');
  const [duty, setDuty] = useState('Teacher');
  const [dob, setDob] = useState<DateParts>({ month: 1, day: 15, year: 1990 });
  const [contact1, setContact1] = useState('');
  const [contact2, setContact2] = useState('');
  const [email, setEmail] = useState('');
  const [nationality, setNationality] = useState('Ugandan');
  const [district, setDistrict] = useState('');
  const [subcounty, setSubcounty] = useState('');
  const [village, setVillage] = useState('');
  const [photo, setPhoto] = useState('');
  const [formYear, setFormYear] = useState(activeYear);
  const [formTerm, setFormTerm] = useState<TermName>(
    activeTerm === 'ALL' ? 'Term 1' : activeTerm
  );

  const visibleStaff = useMemo(() => {
    return staff
      .filter((s) => {
        if (!showAllYears) {
          if (s.year !== activeYear) return false;
          if (activeTerm !== 'ALL' && s.term !== activeTerm) return false;
        }
        return true;
      })
      .filter((s) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.duty.toLowerCase().includes(q) ||
          s.contact1.toLowerCase().includes(q) ||
          s.contact2.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [staff, showAllYears, activeYear, activeTerm, search]);

  const openNew = () => {
    setEditingId(null);
    setName('');
    setDuty('Teacher');
    setDob({ month: 1, day: 15, year: 1990 });
    setContact1('');
    setContact2('');
    setEmail('');
    setNationality('Ugandan');
    setDistrict('');
    setSubcounty('');
    setVillage('');
    setPhoto('');
    setFormYear(activeYear);
    setFormTerm(activeTerm === 'ALL' ? 'Term 1' : activeTerm);
    setShowForm(true);
  };

  const openEdit = (s: StaffRegistration) => {
    setEditingId(s.id);
    setName(s.name);
    setDuty(s.duty);
    setDob(s.dob);
    setContact1(s.contact1);
    setContact2(s.contact2);
    setEmail(s.email);
    setNationality(s.nationality);
    setDistrict(s.district);
    setSubcounty(s.subcounty);
    setVillage(s.village);
    setPhoto(s.photo);
    setFormYear(s.year);
    setFormTerm(s.term);
    setShowForm(true);
  };

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setPhoto(await compressImageFile(file, 360));
    } catch {
      alert('Failed to process image.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !duty.trim()) return;

    const payload: StaffRegistration = {
      id: editingId ?? uid('staff'),
      name: name.trim(),
      duty: duty.trim(),
      dob,
      contact1: contact1.trim(),
      contact2: contact2.trim(),
      email: email.trim(),
      nationality: nationality.trim(),
      district: district.trim(),
      subcounty: subcounty.trim(),
      village: village.trim(),
      photo,
      year: Number(formYear) || activeYear,
      term: formTerm,
      createdAt:
        editingId
          ? staff.find((x) => x.id === editingId)?.createdAt ?? new Date().toISOString()
          : new Date().toISOString(),
    };

    if (editingId) onUpdate(payload);
    else onAdd(payload);
    setShowForm(false);
  };

  const handleExport = () => {
    exportToCsv(
      `St_Padre_Pio_Staff_Directory_${activeYear}.csv`,
      [
        'Name',
        'Duty',
        'DOB (MM/DD/YYYY)',
        'Contact 1',
        'Contact 2',
        'Email',
        'Nationality',
        'District',
        'Subcounty',
        'Village',
        'Year',
        'Term',
      ],
      visibleStaff.map((s) => [
        s.name,
        s.duty,
        formatDateNumeric(s.dob),
        s.contact1,
        s.contact2,
        s.email,
        s.nationality,
        s.district,
        s.subcounty,
        s.village,
        s.year,
        s.term,
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-slate-950 text-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-l-8 border-emerald-500 shadow-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <Briefcase className="w-4 h-4" />
            Staff Registration &amp; Directory
          </div>
          <h2 className="text-xl font-extrabold mt-1">
            Teaching &amp; Non-Teaching Staff ({visibleStaff.length})
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Store staff Name, Duty, DOB (Month/Day/Year), Two Contacts, Email, Nationality, District, Subcounty, Village &amp; Photo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllYears((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              showAllYears
                ? 'bg-sky-400 text-slate-950 border-sky-300'
                : 'bg-slate-900 text-sky-200 border-slate-700'
            }`}
          >
            {showAllYears ? 'Showing All Staff' : `Only ${activeYear} ${activeTerm}`}
          </button>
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
            <UserPlus className="w-4 h-4" />
            Register New Staff
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-3.5 rounded-2xl border border-sky-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search staff by Name, Duty, Contact, Email, or District..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-sky-200 text-sm focus:border-orange-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Staff Cards */}
      {visibleStaff.length === 0 ? (
        <div className="rounded-2xl bg-white border border-sky-200 p-10 text-center text-slate-500">
          No staff members registered yet. Click{' '}
          <span className="font-bold text-orange-600">Register New Staff</span> to add staff.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleStaff.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden flex flex-col justify-between hover:border-emerald-400 transition"
            >
              <div className="p-4 flex gap-3.5">
                <div className="w-20 h-20 rounded-2xl bg-emerald-50 border-2 border-emerald-300 overflow-hidden shrink-0 flex items-center justify-center">
                  {s.photo ? (
                    <img src={s.photo} alt={s.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl font-extrabold text-emerald-700">
                      {s.name
                        .split(' ')
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[11px] font-bold">
                    {s.duty}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 truncate mt-1">
                    {s.name}
                  </h3>
                  <p className="text-xs text-slate-600">
                    DOB: <span className="font-semibold">{formatDateParts(s.dob)}</span>
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    {s.nationality} • {s.district || '—'}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-3 space-y-1 text-xs text-slate-700 border-t border-sky-100 pt-2.5 bg-sky-50/40">
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="font-semibold truncate">
                    {[s.contact1, s.contact2].filter(Boolean).join(' / ') || 'No contact'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="truncate">{s.email || 'No email'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">
                    {[s.village, s.subcounty, s.district].filter(Boolean).join(', ') || '—'}
                  </span>
                </div>
              </div>

              <div className="px-4 py-2.5 bg-slate-950 text-white flex items-center justify-between text-xs">
                <span className="text-sky-300">
                  {s.term} • {s.year}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setViewStaff(s)}
                    className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500 hover:text-white font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="px-2.5 py-1 rounded-lg bg-orange-500/20 text-orange-300 hover:bg-orange-500 hover:text-white font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete staff member ${s.name}?`)) onDelete(s.id);
                    }}
                    className="p-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-600 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Staff Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border-2 border-slate-900">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-emerald-500">
              <h3 className="text-lg font-extrabold">
                {editingId ? 'Edit Staff Registration' : 'Register New Staff Member'}
              </h3>
              <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <div className="w-28 h-28 rounded-2xl bg-emerald-50 border-2 border-dashed border-emerald-400 overflow-hidden flex items-center justify-center">
                    {photo ? (
                      <img src={photo} alt="Staff" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-emerald-500" />
                    )}
                  </div>
                  <label className="px-3 py-1.5 rounded-xl bg-slate-950 text-white text-xs font-bold cursor-pointer hover:bg-orange-600 transition">
                    Upload Photo
                    <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
                  </label>
                  {photo && (
                    <button
                      type="button"
                      onClick={() => setPhoto('')}
                      className="text-[11px] text-red-600 font-bold cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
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
                      list="staff-duty-presets"
                      value={duty}
                      onChange={(e) => setDuty(e.target.value)}
                      placeholder="e.g. Teacher, Bursar, Cook"
                      className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-semibold"
                    />
                    <datalist id="staff-duty-presets">
                      {DUTY_PRESETS.map((d) => (
                        <option key={d} value={d} />
                      ))}
                    </datalist>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                        Year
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
                        Term
                      </label>
                      <select
                        value={formTerm}
                        onChange={(e) => setFormTerm(e.target.value as TermName)}
                        className="w-full rounded-xl border border-sky-200 px-2.5 py-2 text-sm font-semibold"
                      >
                        {TERMS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <DatePartsInput label="Date of Birth" value={dob} onChange={setDob} required />

              {/* Two Contacts & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Contact 1 (Primary) *
                  </label>
                  <input
                    type="text"
                    required
                    value={contact1}
                    onChange={(e) => setContact1(e.target.value)}
                    placeholder="e.g. 0772-554433"
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Contact 2 (Alternative)
                  </label>
                  <input
                    type="text"
                    value={contact2}
                    onChange={(e) => setContact2(e.target.value)}
                    placeholder="e.g. 0701-554433"
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="staff@stpadrepio.sc.ug"
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Nationality *
                  </label>
                  <input
                    type="text"
                    required
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    District *
                  </label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="e.g. Wakiso"
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Subcounty
                  </label>
                  <input
                    type="text"
                    value={subcounty}
                    onChange={(e) => setSubcounty(e.target.value)}
                    placeholder="e.g. Kira"
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Village
                  </label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="e.g. Namugongo"
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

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
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Register Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewStaff && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border-2 border-slate-900 overflow-hidden">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-emerald-500">
              <h3 className="font-extrabold">Staff Member Profile</h3>
              <button type="button" onClick={() => setViewStaff(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-2xl bg-emerald-50 border-2 border-emerald-300 overflow-hidden flex items-center justify-center shrink-0">
                  {viewStaff.photo ? (
                    <img
                      src={viewStaff.photo}
                      alt={viewStaff.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-extrabold text-emerald-700">
                      {viewStaff.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-slate-900">{viewStaff.name}</h4>
                  <p className="text-xs font-bold text-orange-600">{viewStaff.duty}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Registered: {viewStaff.term} • {viewStaff.year}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-sky-50 p-4 rounded-2xl border border-sky-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Date of Birth (M/D/Y)</span>
                  <span className="font-bold">
                    {formatDateParts(viewStaff.dob)} ({formatDateNumeric(viewStaff.dob)})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Nationality</span>
                  <span className="font-bold">{viewStaff.nationality || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Contact 1</span>
                  <span className="font-bold">{viewStaff.contact1 || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Contact 2</span>
                  <span className="font-bold">{viewStaff.contact2 || '—'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block">Email</span>
                  <span className="font-bold">{viewStaff.email || '—'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block">Residence</span>
                  <span className="font-bold">
                    District: {viewStaff.district || '—'} | Subcounty: {viewStaff.subcounty || '—'}{' '}
                    | Village: {viewStaff.village || '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
