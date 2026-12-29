export const SCHOOL_NAME = 'ST. PADRE PIO SECONDARY SCHOOL';
export const SCHOOL_MOTTO = 'BELIEVERS ACHIEVE AND SUCCEED';

export const SCHOOL_CLASSES = [
  'Senior One',
  'Senior Two',
  'Senior Three',
  'Senior Four',
  'Senior Five',
  'Senior Six',
] as const;

export type SchoolClass = (typeof SCHOOL_CLASSES)[number];

export const TERMS = ['Term 1', 'Term 2', 'Term 3'] as const;
export type TermName = (typeof TERMS)[number];

export const LOGIN_DUTIES = ['Headteacher', 'Bursar', 'Secretary'] as const;
export type LoginDuty = (typeof LOGIN_DUTIES)[number];

export const SPONSORSHIP_OPTIONS = [
  'Private',
  'Half Bursary',
  'Full Bursary',
  'Government / USE',
  'NGO / Church Sponsorship',
  'Staff Child',
  'Other',
] as const;

export const MONTHS = [
  { value: 1, label: 'January', short: 'Jan' },
  { value: 2, label: 'February', short: 'Feb' },
  { value: 3, label: 'March', short: 'Mar' },
  { value: 4, label: 'April', short: 'Apr' },
  { value: 5, label: 'May', short: 'May' },
  { value: 6, label: 'June', short: 'Jun' },
  { value: 7, label: 'July', short: 'Jul' },
  { value: 8, label: 'August', short: 'Aug' },
  { value: 9, label: 'September', short: 'Sep' },
  { value: 10, label: 'October', short: 'Oct' },
  { value: 11, label: 'November', short: 'Nov' },
  { value: 12, label: 'December', short: 'Dec' },
] as const;

export interface DateParts {
  month: number; // 1-12
  day: number; // 1-31
  year: number; // e.g., 2026
}

export interface UserAccount {
  id: string;
  username: string;
  duty: LoginDuty;
  fullName: string;
  passwordHash: string;
  createdAt: string;
}

export interface StudentRegistration {
  id: string;
  className: SchoolClass;
  term: TermName;
  year: number;
  studentName: string;
  nin: string;
  lin: string;
  dob: DateParts;
  fatherName: string;
  motherName: string;
  guardianName: string;
  parentsContact: string;
  sponsorship: string;
  nationality: string;
  district: string;
  subcounty: string;
  village: string;
  photo: string;
  createdAt: string;
}

export interface FeeInstallment {
  id: string;
  amount: number;
  date: DateParts;
  receiptNo: string;
  note?: string;
}

export interface StudentFeeRecord {
  id: string;
  className: SchoolClass;
  term: TermName;
  year: number;
  studentRegId?: string;
  studentName: string;
  sponsorship: string;
  totalFees: number;
  amountPaid: number;
  balance: number;
  paymentDate: DateParts;
  receiptNo: string;
  installments?: FeeInstallment[];
  recordedBy?: string;
  createdAt: string;
}

export interface StaffRegistration {
  id: string;
  name: string;
  duty: string;
  dob: DateParts;
  contact1: string;
  contact2: string;
  email: string;
  nationality: string;
  district: string;
  subcounty: string;
  village: string;
  photo: string;
  year: number;
  term: TermName;
  createdAt: string;
}

export interface AllowanceItem {
  id: string;
  type: string;
  amount: number;
}

export interface StaffPaymentRecord {
  id: string;
  staffRegId?: string;
  name: string;
  duty: string;
  year: number;
  term: TermName;
  daysAttended: number;
  amountPerDay: number;
  totalPaidMonthly: number;
  paymentDate: DateParts;
  allowances: AllowanceItem[];
  totalAllowances: number;
  salaryAdvance: number;
  salaryBalance: number;
  recordedBy?: string;
  createdAt: string;
}

export interface ExpenseRecord {
  id: string;
  name: string;
  amount: number;
  date: DateParts;
  year: number;
  term: TermName;
  category?: string;
  recordedBy?: string;
  createdAt: string;
}

export interface InvestmentRecord {
  id: string;
  year: number;
  term: TermName;
  month: number;
  amount: number;
  description: string;
  date: DateParts;
  recordedBy?: string;
  createdAt: string;
}

export interface SchoolDatabase {
  users: UserAccount[];
  studentRegistrations: StudentRegistration[];
  studentFees: StudentFeeRecord[];
  staffRegistrations: StaffRegistration[];
  staffPayments: StaffPaymentRecord[];
  expenses: ExpenseRecord[];
  investments: InvestmentRecord[];
  currency: string;
}

export type ActiveTab =
  | 'overview'
  | 'students'
  | 'student-registration'
  | 'staff-registration'
  | 'staff-payment'
  | 'expenses'
  | 'administration'
  | 'offline-users';
