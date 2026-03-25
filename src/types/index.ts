export type HospitalStatus = 'Pending' | 'Approved' | 'Rejected';
export type ContractStatus = 'Active' | 'Pending' | 'Completed' | 'Terminated';
export type ApplicantStatus = 'Pending' | 'Approved' | 'Rejected';
export type PaymentStatus = 'Held' | 'Released' | 'Pending' | 'Disputed';

export interface Hospital {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: HospitalStatus;
  credentials: Credential[];
  createdAt: string;
}

export interface Credential {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
}

export interface Contract {
  id: string;
  title: string;
  department: string;
  duration: string;
  startDate: string;
  endDate: string;
  payRate: number;
  specialty: string;
  status: ContractStatus;
  applicants: Applicant[];
  assignedPractitioner?: Practitioner;
  createdAt: string;
}

export interface Practitioner {
  id: string;
  name: string;
  specialty: string;
  licenseNumber: string;
  licenseStatus: 'Active' | 'Expired' | 'Suspended';
  experience: number;
  avatar: string;
  verified: boolean;
}

export interface Applicant {
  id: string;
  practitioner: Practitioner;
  contractId: string;
  status: ApplicantStatus;
  appliedAt: string;
  note?: string;
}

export interface Payment {
  id: string;
  contractId: string;
  contractTitle: string;
  amount: number;
  recipient: string;
  status: PaymentStatus;
  type: 'Deposit' | 'Release' | 'Refund';
  date: string;
  escrowId?: string;
}

export interface Notification {
  id: string;
  type: 'applicant' | 'payment' | 'contract' | 'system' | 'approval';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface DashboardMetrics {
  activeContracts: number;
  assignedPractitioners: number;
  totalDepartments: number;
  pendingApplicants: number;
  totalPayments: number;
  escrowBalance: number;
}

export interface User {
  id: string;
  hospitalId: string;
  hospitalName: string;
  email: string;
  role: 'admin' | 'manager';
  token: string;
}
