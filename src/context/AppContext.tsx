import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import type {
  User, Hospital, Contract, Payment, Notification,
  DashboardMetrics, Credential, ApplicantStatus,
  PaymentStatus, ContractStatus
} from '../types';

// ─── Mock Data ──────────────────────────────────────────────────────────────────
const mockPractitioners = [
  { id: 'p1', name: 'Dr. Sarah Chen', specialty: 'Cardiology', licenseNumber: 'MD-2024-8891', licenseStatus: 'Active' as const, experience: 12, avatar: '👩‍⚕️', verified: true },
  { id: 'p2', name: 'Dr. James Rivera', specialty: 'Emergency Medicine', licenseNumber: 'MD-2023-4472', licenseStatus: 'Active' as const, experience: 8, avatar: '👨‍⚕️', verified: true },
  { id: 'p3', name: 'Dr. Aisha Patel', specialty: 'Neurology', licenseNumber: 'MD-2022-1156', licenseStatus: 'Active' as const, experience: 15, avatar: '👩‍⚕️', verified: true },
  { id: 'p4', name: 'Dr. Michael Okonkwo', specialty: 'Orthopedics', licenseNumber: 'MD-2024-3347', licenseStatus: 'Expired' as const, experience: 6, avatar: '👨‍⚕️', verified: false },
  { id: 'p5', name: 'Dr. Emily Watson', specialty: 'Pediatrics', licenseNumber: 'MD-2023-7789', licenseStatus: 'Active' as const, experience: 10, avatar: '👩‍⚕️', verified: true },
  { id: 'p6', name: 'Dr. Raj Malhotra', specialty: 'Cardiology', licenseNumber: 'MD-2021-5523', licenseStatus: 'Active' as const, experience: 18, avatar: '👨‍⚕️', verified: true },
];

const mockContracts: Contract[] = [
  {
    id: 'c1', title: 'Cardiac Surgeon - ICU', department: 'Cardiology', duration: '6 months',
    startDate: '2025-01-15', endDate: '2025-07-15', payRate: 185, specialty: 'Cardiology',
    status: 'Active', createdAt: '2025-01-10',
    assignedPractitioner: mockPractitioners[0],
    applicants: [
      { id: 'a1', practitioner: mockPractitioners[0], contractId: 'c1', status: 'Approved', appliedAt: '2025-01-11' },
      { id: 'a2', practitioner: mockPractitioners[5], contractId: 'c1', status: 'Rejected', appliedAt: '2025-01-12', note: 'Position filled' },
    ]
  },
  {
    id: 'c2', title: 'ER Physician - Night Shift', department: 'Emergency', duration: '3 months',
    startDate: '2025-02-01', endDate: '2025-05-01', payRate: 165, specialty: 'Emergency Medicine',
    status: 'Active', createdAt: '2025-01-20',
    assignedPractitioner: mockPractitioners[1],
    applicants: [
      { id: 'a3', practitioner: mockPractitioners[1], contractId: 'c2', status: 'Approved', appliedAt: '2025-01-22' },
    ]
  },
  {
    id: 'c3', title: 'Neurologist - Outpatient', department: 'Neurology', duration: '12 months',
    startDate: '2025-03-01', endDate: '2026-03-01', payRate: 200, specialty: 'Neurology',
    status: 'Pending', createdAt: '2025-02-15',
    applicants: [
      { id: 'a4', practitioner: mockPractitioners[2], contractId: 'c3', status: 'Pending', appliedAt: '2025-02-18' },
      { id: 'a5', practitioner: mockPractitioners[4], contractId: 'c3', status: 'Pending', appliedAt: '2025-02-20' },
    ]
  },
  {
    id: 'c4', title: 'Pediatric Specialist', department: 'Pediatrics', duration: '6 months',
    startDate: '2025-04-01', endDate: '2025-10-01', payRate: 155, specialty: 'Pediatrics',
    status: 'Pending', createdAt: '2025-03-10',
    applicants: [
      { id: 'a6', practitioner: mockPractitioners[4], contractId: 'c4', status: 'Pending', appliedAt: '2025-03-12' },
    ]
  },
  {
    id: 'c5', title: 'Orthopedic Surgeon', department: 'Orthopedics', duration: '9 months',
    startDate: '2024-06-01', endDate: '2025-03-01', payRate: 190, specialty: 'Orthopedics',
    status: 'Completed', createdAt: '2024-05-20',
    assignedPractitioner: mockPractitioners[3],
    applicants: [
      { id: 'a7', practitioner: mockPractitioners[3], contractId: 'c5', status: 'Approved', appliedAt: '2024-05-22' },
    ]
  },
  {
    id: 'c6', title: 'Cardiologist - Rehab', department: 'Cardiology', duration: '4 months',
    startDate: '2024-09-01', endDate: '2025-01-01', payRate: 170, specialty: 'Cardiology',
    status: 'Terminated', createdAt: '2024-08-15',
    applicants: []
  },
];

const mockPayments: Payment[] = [
  { id: 'pay1', contractId: 'c1', contractTitle: 'Cardiac Surgeon - ICU', amount: 44400, recipient: 'Dr. Sarah Chen', status: 'Released', type: 'Deposit', date: '2025-01-15', escrowId: 'ESC-001' },
  { id: 'pay2', contractId: 'c2', contractTitle: 'ER Physician - Night Shift', amount: 26400, recipient: 'Dr. James Rivera', status: 'Held', type: 'Deposit', date: '2025-02-01', escrowId: 'ESC-002' },
  { id: 'pay3', contractId: 'c1', contractTitle: 'Cardiac Surgeon - ICU', amount: 22200, recipient: 'Dr. Sarah Chen', status: 'Released', type: 'Release', date: '2025-04-15', escrowId: 'ESC-001' },
  { id: 'pay4', contractId: 'c3', contractTitle: 'Neurologist - Outpatient', amount: 48000, recipient: 'TBD', status: 'Pending', type: 'Deposit', date: '2025-03-01', escrowId: 'ESC-003' },
  { id: 'pay5', contractId: 'c5', contractTitle: 'Orthopedic Surgeon', amount: 51300, recipient: 'Dr. Michael Okonkwo', status: 'Released', type: 'Release', date: '2025-03-01', escrowId: 'ESC-004' },
  { id: 'pay6', contractId: 'c6', contractTitle: 'Cardiologist - Rehab', amount: 20400, recipient: 'N/A', status: 'Disputed', type: 'Refund', date: '2025-01-05', escrowId: 'ESC-005' },
  { id: 'pay7', contractId: 'c2', contractTitle: 'ER Physician - Night Shift', amount: 13200, recipient: 'Dr. James Rivera', status: 'Pending', type: 'Release', date: '2025-03-15', escrowId: 'ESC-002' },
];

const mockNotifications: Notification[] = [
  { id: 'n1', type: 'applicant', title: 'New Applicant', message: 'Dr. Aisha Patel applied to Neurologist - Outpatient position', read: false, createdAt: '2025-02-18T10:30:00' },
  { id: 'n2', type: 'applicant', title: 'New Applicant', message: 'Dr. Emily Watson applied to Neurologist - Outpatient position', read: false, createdAt: '2025-02-20T14:15:00' },
  { id: 'n3', type: 'payment', title: 'Payment Released', message: 'Escrow payment of $22,200 released to Dr. Sarah Chen', read: false, createdAt: '2025-04-15T09:00:00' },
  { id: 'n4', type: 'contract', title: 'Contract Expiring', message: 'ER Physician - Night Shift contract expires in 30 days', read: true, createdAt: '2025-04-01T08:00:00' },
  { id: 'n5', type: 'payment', title: 'Payment Pending', message: 'Deposit of $48,000 pending for Neurologist - Outpatient', read: true, createdAt: '2025-03-01T11:00:00' },
  { id: 'n6', type: 'system', title: 'System Update', message: 'HealthLinka platform maintenance scheduled for Sunday 2am-4am EST', read: true, createdAt: '2025-02-28T16:00:00' },
  { id: 'n7', type: 'applicant', title: 'New Applicant', message: 'Dr. Emily Watson applied to Pediatric Specialist position', read: false, createdAt: '2025-03-12T11:45:00' },
  { id: 'n8', type: 'approval', title: 'Hospital Verified', message: 'Your hospital credentials have been verified by SuperAdmin', read: true, createdAt: '2025-01-05T10:00:00' },
];

// ─── State & Actions ────────────────────────────────────────────────────────────
interface AppState {
  user: User | null;
  hospital: Hospital | null;
  contracts: Contract[];
  payments: Payment[];
  notifications: Notification[];
  isAuthenticated: boolean;
}

type Action =
  | { type: 'LOGIN'; payload: { user: User; hospital: Hospital } }
  | { type: 'LOGOUT' }
  | { type: 'REGISTER_HOSPITAL'; payload: Hospital }
  | { type: 'ADD_CREDENTIAL'; payload: Credential }
  | { type: 'UPDATE_APPLICANT_STATUS'; payload: { contractId: string; applicantId: string; status: ApplicantStatus } }
  | { type: 'ADD_CONTRACT'; payload: Contract }
  | { type: 'UPDATE_CONTRACT_STATUS'; payload: { contractId: string; status: ContractStatus } }
  | { type: 'UPDATE_PAYMENT_STATUS'; payload: { paymentId: string; status: PaymentStatus } }
  | { type: 'ADD_PAYMENT'; payload: Payment }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ' }
  | { type: 'ADD_NOTIFICATION'; payload: Notification };

const initialState: AppState = {
  user: null,
  hospital: null,
  contracts: [],
  payments: [],
  notifications: [],
  isAuthenticated: false,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        hospital: action.payload.hospital,
        contracts: mockContracts,
        payments: mockPayments,
        notifications: mockNotifications,
        isAuthenticated: true,
      };
    case 'LOGOUT':
      return initialState;
    case 'REGISTER_HOSPITAL':
      return { ...state, hospital: action.payload };
    case 'ADD_CREDENTIAL':
      return {
        ...state,
        hospital: state.hospital ? {
          ...state.hospital,
          credentials: [...state.hospital.credentials, action.payload],
        } : null,
      };
    case 'UPDATE_APPLICANT_STATUS': {
      const contracts = state.contracts.map(c => {
        if (c.id !== action.payload.contractId) return c;
        const applicants = c.applicants.map(a =>
          a.id === action.payload.applicantId ? { ...a, status: action.payload.status } : a
        );
        const approved = applicants.find(a => a.status === 'Approved');
        return {
          ...c,
          applicants,
          assignedPractitioner: approved?.practitioner || c.assignedPractitioner,
          status: (approved && c.status === 'Pending' ? 'Active' : c.status) as ContractStatus,
        };
      });
      return { ...state, contracts };
    }
    case 'ADD_CONTRACT':
      return { ...state, contracts: [action.payload, ...state.contracts] };
    case 'UPDATE_CONTRACT_STATUS':
      return {
        ...state,
        contracts: state.contracts.map(c =>
          c.id === action.payload.contractId ? { ...c, status: action.payload.status } : c
        ),
      };
    case 'UPDATE_PAYMENT_STATUS':
      return {
        ...state,
        payments: state.payments.map(p =>
          p.id === action.payload.paymentId ? { ...p, status: action.payload.status } : p
        ),
      };
    case 'ADD_PAYMENT':
      return { ...state, payments: [action.payload, ...state.payments] };
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };
    case 'MARK_ALL_NOTIFICATIONS_READ':
      return {
        ...state,
        notifications: state.notifications.map(n => ({ ...n, read: true })),
      };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications] };
    default:
      return state;
  }
}

// ─── Context ────────────────────────────────────────────────────────────────────
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  metrics: DashboardMetrics;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const metrics: DashboardMetrics = {
    activeContracts: state.contracts.filter(c => c.status === 'Active').length,
    assignedPractitioners: state.contracts.filter(c => c.assignedPractitioner).length,
    totalDepartments: new Set(state.contracts.map(c => c.department)).size,
    pendingApplicants: state.contracts.reduce((sum, c) => sum + c.applicants.filter(a => a.status === 'Pending').length, 0),
    totalPayments: state.payments.reduce((sum, p) => sum + p.amount, 0),
    escrowBalance: state.payments.filter(p => p.status === 'Held').reduce((sum, p) => sum + p.amount, 0),
  };

  return (
    <AppContext.Provider value={{ state, dispatch, metrics }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
