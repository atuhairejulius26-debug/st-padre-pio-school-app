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
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import {
  DateParts,
  SCHOOL_CLASSES,
  SPONSORSHIP_OPTIONS,
  SchoolClass,
  StudentRegistration,
  TERMS,
  TermName,
} from '../types';
import {
  compressImageFile,
  exportToCsv,
  formatDateNumeric,
  formatDateParts,
} from '../utils/format';
import { uid } from '../utils/format';
import { DatePartsInput } from './DatePartsInput';

interface StudentRegistrationTabProps {
  registrations: StudentRegistration[];
  activeYear: number;
  activeTerm: TermName | 'ALL';
  onAdd: (reg: StudentRegistration) => void;
  onUpdate: (reg: StudentRegistration) => void;
  onDelete: (id: string) => void;
}

export const StudentRegistrationTab: React.FC<StudentRegistrationTabProps> = ({
  registrations,
  activeYear,
  activeTerm,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const [selectedClass, setSelectedClass] = useState<SchoolClass>('Senior One');
  const [showAllClasses, setShowAllClasses] = useState(false);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewStudent, setViewStudent] = useState<StudentRegistration | null>(null);

  // Form fields
  const [formClass, setFormClass] = useState<SchoolClass>('Senior One');
  const [formTerm, setFormTerm] = useState<TermName>(
    activeTerm === 'ALL' ? 'Term 1' : activeTerm
  );
  const [formYear, setFormYear] = useState<number>(activeYear);
  const [studentName, setStudentName] = useState('');
  const [nin, setNin] = useState('');
  const [lin, setLin] = useState('');
  const [dob, setDob] = useState<DateParts>({ month: 1, day: 15, year: 2010 });
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [parentsContact, setParentsContact] = useState('');
  const [sponsorship, setSponsorship] = useState<string>('Private');
  const [nationality, setNationality] = useState('Ugandan');
  const [district, setDistrict] = useState('');
  const [subcounty, setSubcounty] = useState('');
  const [village, setVillage] = useState('');
  const [photo, setPhoto] = useState('');

  const periodStudents = useMemo(() => {
    return registrations.filter((r) => {
      if (r.year !== activeYear) return false;
      if (activeTerm !== 'ALL' && r.term !== activeTerm) return false;
      return true;
    });
  }, [registrations, activeYear, activeTerm]);

  const classCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of SCHOOL_CLASSES) {
      map[c] = periodStudents.filter((s) => s.className === c).length;
    }
    return map;
  }, [periodStudents]);

  const visibleStudents = useMemo(() => {
    return periodStudents
      .filter((s) => (showAllClasses ? true : s.className === selectedClass))
      .filter((s) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          s.studentName.toLowerCase().includes(q) ||
          s.nin.toLowerCase().includes(q) ||
          s.lin.toLowerCase().includes(q) ||
          s.parentsContact.toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.studentName.localeCompare(b.studentName));
  }, [periodStudents, showAllClasses, selectedClass, search]);

  const openNewForm = () => {
    setEditingId(null);
    setFormClass(selectedClass);
    setFormTerm(activeTerm === 'ALL' ? 'Term 1' : activeTerm);
    setFormYear(activeYear);
    setStudentName('');
    setNin('');
    setLin('');
    setDob({ month: 1, day: 15, year: 2010 });
    setFatherName('');
    setMotherName('');
    setGuardianName('');
    setParentsContact('');
    setSponsorship('Private');
    setNationality('Ugandan');
    setDistrict('');
    setSubcounty('');
    setVillage('');
    setPhoto('');
    setShowForm(true);
  };

  const openEditForm = (s: StudentRegistration) => {
    setEditingId(s.id);
    setFormClass(s.className);
    setFormTerm(s.term);
    setFormYear(s.year);
    setStudentName(s.studentName);
    setNin(s.nin);
    setLin(s.lin);
    setDob(s.dob);
    setFatherName(s.fatherName);
    setMotherName(s.motherName);
    setGuardianName(s.guardianName);
    setParentsContact(s.parentsContact);
    setSponsorship(s.sponsorship);
    setNationality(s.nationality);
    setDistrict(s.district);
    setSubcounty(s.subcounty);
    setVillage(s.village);
    setPhoto(s.photo);
    setShowForm(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 360);
      setPhoto(dataUrl);
    } catch {
      alert('Could not read the selected image.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;

    const payload: StudentRegistration = {
      id: editingId ?? uid('sreg'),
      className: formClass,
      term: formTerm,
      year: Number(formYear) || activeYear,
      studentName: studentName.trim(),
      nin: nin.trim(),
      lin: lin.trim(),
      dob,
      fatherName: fatherName.trim(),
      motherName: motherName.trim(),
      guardianName: guardianName.trim(),
      parentsContact: parentsContact.trim(),
      sponsorship,
      nationality: nationality.trim(),
      district: district.trim(),
      subcounty: subcounty.trim(),
      village: village.trim(),
      photo,
      createdAt:
        editingId
          ? registrations.find((r) => r.id === editingId)?.createdAt ?? new Date().toISOString()
          : new Date().toISOString(),
    };

    if (editingId) {
      onUpdate(payload);
    } else {
      onAdd(payload);
    }
    setSelectedClass(formClass);
    setShowForm(false);
  };

  const handleExport = () => {
    exportToCsv(
      `St_Padre_Pio_Student_Registrations_${activeYear}_${activeTerm}.csv`,
      [
        'Class',
        'Term',
        'Year',
        'Student Name',
        'NIN',
        'LIN',
        'Date of Birth (MM/DD/YYYY)',
        'Father Name',
        'Mother Name',
        'Guardian Name',
        'Parents Contact',
        'Sponsorship',
        'Nationality',
        'District',
        'Subcounty',
        'Village',
      ],
      visibleStudents.map((s) => [
        s.className,
        s.term,
        s.year,
        s.studentName,
        s.nin,
        s.lin,
        formatDateNumeric(s.dob),
        s.fatherName,
        s.motherName,
        s.guardianName,
        s.parentsContact,
        s.sponsorship,
        s.nationality,
        s.district,
        s.subcounty,
        s.village,
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-slate-950 text-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-l-8 border-sky-400 shadow-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
            <Users className="w-4 h-4 text-sky-400" />
            Student Registration — {activeYear} ({activeTerm === 'ALL' ? 'All Terms' : activeTerm})
          </div>
          <h2 className="text-xl font-extrabold mt-1">
            {showAllClasses
              ? 'Registered Students (Senior 1 – Senior 6)'
              : `${selectedClass} Student Admissions`}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Register student biodata, NIN, LIN, DOB (Month/Day/Year), Parents, Sponsorship, Location &amp; Photo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllClasses((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              showAllClasses
                ? 'bg-sky-400 text-slate-950 border-sky-300'
                : 'bg-slate-900 text-sky-200 border-slate-700 hover:border-sky-400'
            }`}
          >
            {showAllClasses ? 'Showing All Classes' : 'View All Classes'}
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
            onClick={openNewForm}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white shadow flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Register New Student
          </button>
        </div>
      </div>

      {/* Class Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {SCHOOL_CLASSES.map((cls) => {
          const active = !showAllClasses && selectedClass === cls;
          return (
            <button
              key={cls}
              type="button"
              onClick={() => {
                setSelectedClass(cls);
                setShowAllClasses(false);
              }}
              className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                active
                  ? 'bg-slate-950 text-white border-sky-400 shadow-lg'
                  : 'bg-white text-slate-900 border-sky-200 hover:border-orange-400'
              }`}
            >
              <div className="text-sm font-extrabold">{cls}</div>
              <div className={`text-xs font-bold mt-1 ${active ? 'text-sky-300' : 'text-sky-700'}`}>
                {classCounts[cls]} Registered
              </div>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="bg-white p-3.5 rounded-2xl border border-sky-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Student Name, NIN, LIN, Parents Contact, or District..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-sky-200 text-sm focus:border-orange-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Student Cards Grid */}
      {visibleStudents.length === 0 ? (
        <div className="rounded-2xl bg-white border border-sky-200 p-10 text-center text-slate-500">
          No registered students in{' '}
          <span className="font-bold text-slate-800">
            {showAllClasses ? 'any class' : selectedClass}
          </span>{' '}
          for {activeYear} ({activeTerm === 'ALL' ? 'All Terms' : activeTerm}).
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleStudents.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden flex flex-col justify-between hover:border-orange-400 transition"
            >
              <div className="p-4 flex gap-3.5">
                <div className="w-20 h-20 rounded-2xl bg-sky-100 border-2 border-sky-300 overflow-hidden shrink-0 flex items-center justify-center">
                  {s.photo ? (
                    <img
                      src={s.photo}
                      alt={s.studentName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-extrabold text-sky-700">
                      {s.studentName
                        .split(' ')
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-slate-950 text-sky-300 text-[11px] font-bold">
                      {s.className}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-800 text-[11px] font-bold">
                      {s.sponsorship}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 truncate mt-1">
                    {s.studentName}
                  </h3>
                  <p className="text-xs text-slate-600">
                    DOB: <span className="font-semibold">{formatDateParts(s.dob)}</span>
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    NIN: <span className="font-semibold">{s.nin || '—'}</span> • LIN:{' '}
                    <span className="font-semibold">{s.lin || '—'}</span>
                  </p>
                </div>
              </div>

              <div className="px-4 pb-3 space-y-1 text-xs text-slate-700 border-t border-sky-100 pt-2.5 bg-sky-50/40">
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">
                    Parents: <span className="font-semibold">{s.fatherName || s.motherName || s.guardianName || '—'}</span> ({s.parentsContact || 'No contact'})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">
                    {[s.village, s.subcounty, s.district, s.nationality].filter(Boolean).join(', ') || '—'}
                  </span>
                </div>
              </div>

              <div className="px-4 py-2.5 bg-slate-950 text-white flex items-center justify-between text-xs">
                <span>
                  {s.term} • {s.year}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setViewStudent(s)}
                    className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500 hover:text-white font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(s)}
                    className="px-2.5 py-1 rounded-lg bg-orange-500/20 text-orange-300 hover:bg-orange-500 hover:text-white font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Remove registration for ${s.studentName}?`)) {
                        onDelete(s.id);
                      }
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

      {/* Registration Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border-2 border-slate-900">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-sky-400">
              <h3 className="text-lg font-extrabold">
                {editingId ? 'Edit Student Registration' : 'New Student Registration'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {/* Photo + Class/Term/Year */}
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <div className="w-28 h-28 rounded-2xl bg-sky-50 border-2 border-dashed border-sky-400 overflow-hidden flex items-center justify-center">
                    {photo ? (
                      <img src={photo} alt="Student" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-sky-400" />
                    )}
                  </div>
                  <label className="px-3 py-1.5 rounded-xl bg-slate-950 text-white text-xs font-bold cursor-pointer hover:bg-orange-600 transition">
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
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

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Class *
                    </label>
                    <select
                      value={formClass}
                      onChange={(e) => setFormClass(e.target.value as SchoolClass)}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold"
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

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Student Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g. Namukasa Grace"
                      className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* NIN, LIN, Sponsorship */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    NIN (National ID No.)
                  </label>
                  <input
                    type="text"
                    value={nin}
                    onChange={(e) => setNin(e.target.value)}
                    placeholder="e.g. CF09012345678A"
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    LIN (Learner ID No.)
                  </label>
                  <input
                    type="text"
                    value={lin}
                    onChange={(e) => setLin(e.target.value)}
                    placeholder="e.g. LIN-2026-0011"
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Type of Sponsorship *
                  </label>
                  <select
                    value={sponsorship}
                    onChange={(e) => setSponsorship(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-semibold"
                  >
                    {SPONSORSHIP_OPTIONS.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <DatePartsInput
                label="Date of Birth"
                value={dob}
                onChange={setDob}
                required
              />

              {/* Parents / Guardian */}
              <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-sky-900">
                  Parents / Guardian Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Father&apos;s Name
                    </label>
                    <input
                      type="text"
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="Father's full name"
                      className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mother&apos;s Name
                    </label>
                    <input
                      type="text"
                      value={motherName}
                      onChange={(e) => setMotherName(e.target.value)}
                      placeholder="Mother's full name"
                      className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Guardian Name (if any)
                    </label>
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Guardian's full name"
                      className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Parents / Guardian Contact *
                  </label>
                  <input
                    type="text"
                    required
                    value={parentsContact}
                    onChange={(e) => setParentsContact(e.target.value)}
                    placeholder="e.g. 0772-450112 / 0701-123456"
                    className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm font-semibold"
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
                    placeholder="e.g. Busukuma"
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
                    placeholder="e.g. Kiwenda"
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
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white shadow cursor-pointer"
                >
                  {editingId ? 'Update Student' : 'Register Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Profile Modal */}
      {viewStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border-2 border-slate-900 overflow-hidden">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-emerald-500">
              <h3 className="font-extrabold">Student Profile</h3>
              <button type="button" onClick={() => setViewStudent(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-2xl bg-sky-100 border-2 border-sky-300 overflow-hidden flex items-center justify-center shrink-0">
                  {viewStudent.photo ? (
                    <img
                      src={viewStudent.photo}
                      alt={viewStudent.studentName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-extrabold text-sky-700">
                      {viewStudent.studentName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-slate-900">
                    {viewStudent.studentName}
                  </h4>
                  <p className="text-xs font-bold text-orange-600">
                    {viewStudent.className} • {viewStudent.term} • {viewStudent.year}
                  </p>
                  <p className="text-xs font-semibold text-emerald-700 mt-1">
                    Sponsorship: {viewStudent.sponsorship}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-sky-50 p-4 rounded-2xl border border-sky-200 text-xs">
                <div>
                  <span className="text-slate-500 block">NIN</span>
                  <span className="font-bold">{viewStudent.nin || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">LIN</span>
                  <span className="font-bold">{viewStudent.lin || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Date of Birth (M/D/Y)</span>
                  <span className="font-bold">
                    {formatDateParts(viewStudent.dob)} ({formatDateNumeric(viewStudent.dob)})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Parents Contact</span>
                  <span className="font-bold">{viewStudent.parentsContact || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Father&apos;s Name</span>
                  <span className="font-bold">{viewStudent.fatherName || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Mother&apos;s Name</span>
                  <span className="font-bold">{viewStudent.motherName || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Guardian Name</span>
                  <span className="font-bold">{viewStudent.guardianName || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Nationality</span>
                  <span className="font-bold">{viewStudent.nationality || '—'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block">Home Address</span>
                  <span className="font-bold">
                    District: {viewStudent.district || '—'} | Subcounty:{' '}
                    {viewStudent.subcounty || '—'} | Village: {viewStudent.village || '—'}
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
