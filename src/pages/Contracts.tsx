import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Contract, ApplicantStatus, ContractStatus } from '../types';
import {
  Plus, Search, Filter, Eye, Clock, CheckCircle2, XCircle,
  Activity, X, Users, Calendar, DollarSign, Briefcase,
  ChevronDown, AlertCircle, FileText, ArrowRight, RefreshCw
} from 'lucide-react';

type TabType = 'all' | 'applicants' | 'extensions' | 'terminations';

export default function Contracts() {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showApplicantsModal, setShowApplicantsModal] = useState<Contract | null>(null);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  // Create Contract Form
  const [newContract, setNewContract] = useState({
    title: '', department: '', duration: '3 months', payRate: '',
    specialty: '', startDate: '', endDate: '', description: '',
  });

  const tabs = [
    { id: 'all' as const, label: 'All Contracts', count: state.contracts.length },
    { id: 'applicants' as const, label: 'Applicants', count: state.contracts.reduce((s, c) => s + c.applicants.filter(a => a.status === 'Pending').length, 0) },
    { id: 'extensions' as const, label: 'Extensions', count: state.contracts.filter(c => c.status === 'Active').length },
    { id: 'terminations' as const, label: 'Terminations', count: state.contracts.filter(c => c.status === 'Terminated').length },
  ];

  const filteredContracts = state.contracts.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchTab = activeTab === 'all' ? true :
      activeTab === 'applicants' ? c.applicants.some(a => a.status === 'Pending') :
      activeTab === 'extensions' ? c.status === 'Active' :
      activeTab === 'terminations' ? c.status === 'Terminated' : true;
    return matchSearch && matchStatus && matchTab;
  });

  const handleCreateContract = () => {
    if (!newContract.title || !newContract.department || !newContract.payRate) return;
    const contract: Contract = {
      id: 'c' + Date.now(),
      title: newContract.title,
      department: newContract.department,
      duration: newContract.duration,
      startDate: newContract.startDate || new Date().toISOString().split('T')[0],
      endDate: newContract.endDate || '',
      payRate: parseFloat(newContract.payRate),
      specialty: newContract.specialty,
      status: 'Pending',
      applicants: [],
      createdAt: new Date().toISOString().split('T')[0],
    };
    dispatch({ type: 'ADD_CONTRACT', payload: contract });
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        id: 'n' + Date.now(),
        type: 'contract',
        title: 'Contract Created',
        message: `New contract "${contract.title}" has been created`,
        read: false,
        createdAt: new Date().toISOString(),
      },
    });
    setShowCreateModal(false);
    setNewContract({ title: '', department: '', duration: '3 months', payRate: '', specialty: '', startDate: '', endDate: '', description: '' });
  };

  const handleApplicantAction = (contractId: string, applicantId: string, status: ApplicantStatus) => {
    dispatch({ type: 'UPDATE_APPLICANT_STATUS', payload: { contractId, applicantId, status } });
    const contract = state.contracts.find(c => c.id === contractId);
    const applicant = contract?.applicants.find(a => a.id === applicantId);
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        id: 'n' + Date.now(),
        type: 'applicant',
        title: `Applicant ${status}`,
        message: `${applicant?.practitioner.name} has been ${status.toLowerCase()} for ${contract?.title}`,
        read: false,
        createdAt: new Date().toISOString(),
      },
    });
    // Refresh modal data
    if (showApplicantsModal) {
      const updated = state.contracts.find(c => c.id === showApplicantsModal.id);
      if (updated) setShowApplicantsModal({ ...updated });
    }
  };

  const statusColors: Record<string, string> = {
    Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Completed: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    Terminated: 'bg-red-50 text-red-700 ring-red-600/20',
  };

  const statusIcons: Record<string, React.ReactNode> = {
    Active: <Activity className="w-3 h-3" />,
    Pending: <Clock className="w-3 h-3" />,
    Completed: <CheckCircle2 className="w-3 h-3" />,
    Terminated: <XCircle className="w-3 h-3" />,
  };

  const applicantStatusColors: Record<string, string> = {
    Pending: 'bg-amber-50 text-amber-700',
    Approved: 'bg-emerald-50 text-emerald-700',
    Rejected: 'bg-red-50 text-red-700',
  };

  const licenseColors: Record<string, string> = {
    Active: 'text-emerald-600',
    Expired: 'text-red-600',
    Suspended: 'text-amber-600',
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Contract Management</h1>
          <p className="text-slate-500 text-sm mt-1">Manage contracts, applicants, and staffing lifecycle</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md transition-all"
        >
          <Plus className="w-4 h-4" /> Create Contract
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="border-b border-slate-100 px-2 overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                    activeTab === tab.id ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search contracts, departments, specialties..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all"
            />
          </div>
          <div className="relative">
            <button
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600 hover:bg-slate-100 transition-all"
            >
              <Filter className="w-4 h-4" />
              {statusFilter === 'all' ? 'All Status' : statusFilter}
              <ChevronDown className="w-3 h-3" />
            </button>
            {showFilterDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowFilterDropdown(false)} />
                <div className="absolute right-0 top-12 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-20 w-40">
                  {['all', 'Active', 'Pending', 'Completed', 'Terminated'].map(s => (
                    <button
                      key={s}
                      onClick={() => { setStatusFilter(s); setShowFilterDropdown(false); }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 ${statusFilter === s ? 'text-emerald-600 font-medium' : 'text-slate-600'}`}
                    >
                      {s === 'all' ? 'All Status' : s}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Contract List */}
        <div className="divide-y divide-slate-50">
          {filteredContracts.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No contracts found</p>
              <p className="text-sm text-slate-400 mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            filteredContracts.map(contract => (
              <div key={contract.id} className="p-4 sm:p-5 hover:bg-slate-50/50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${
                      contract.status === 'Active' ? 'from-emerald-400 to-teal-500' :
                      contract.status === 'Pending' ? 'from-amber-400 to-orange-500' :
                      contract.status === 'Completed' ? 'from-blue-400 to-indigo-500' :
                      'from-red-400 to-rose-500'
                    } flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
                      {contract.department.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{contract.title}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Briefcase className="w-3 h-3" /> {contract.department}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <DollarSign className="w-3 h-3" /> ${contract.payRate}/hr
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {contract.duration}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Users className="w-3 h-3" /> {contract.applicants.length} applicant(s)
                        </span>
                      </div>
                      {contract.assignedPractitioner && (
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <span className="text-sm">{contract.assignedPractitioner.avatar}</span>
                          <span className="text-xs font-medium text-slate-700">{contract.assignedPractitioner.name}</span>
                          <span className={`text-xs ${contract.assignedPractitioner.verified ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {contract.assignedPractitioner.verified ? '✓ Verified' : '⏳ Unverified'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset ${statusColors[contract.status]}`}>
                      {statusIcons[contract.status]}
                      {contract.status}
                    </span>
                    {contract.applicants.length > 0 && (
                      <button
                        onClick={() => setShowApplicantsModal(contract)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> Applicants
                      </button>
                    )}
                    {contract.status === 'Active' && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => dispatch({ type: 'UPDATE_CONTRACT_STATUS', payload: { contractId: contract.id, status: 'Completed' as ContractStatus } })}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 transition-colors"
                          title="Complete"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => dispatch({ type: 'UPDATE_CONTRACT_STATUS', payload: { contractId: contract.id, status: 'Terminated' as ContractStatus } })}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          title="Terminate"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    {contract.status === 'Terminated' && (
                      <button
                        onClick={() => dispatch({ type: 'UPDATE_CONTRACT_STATUS', payload: { contractId: contract.id, status: 'Active' as ContractStatus } })}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                        title="Reinstate"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ─── Create Contract Modal ─────────────────────────────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white rounded-t-2xl z-10">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Create Contract</h3>
                <p className="text-xs text-slate-500 mt-0.5">Define contract details and requirements</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Contract Title *</label>
                <input type="text" value={newContract.title} onChange={e => setNewContract(p => ({ ...p, title: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50"
                  placeholder="e.g., Cardiac Surgeon - ICU" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Department *</label>
                  <select value={newContract.department} onChange={e => setNewContract(p => ({ ...p, department: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 bg-white">
                    <option value="">Select</option>
                    <option>Cardiology</option>
                    <option>Emergency</option>
                    <option>Neurology</option>
                    <option>Pediatrics</option>
                    <option>Orthopedics</option>
                    <option>Radiology</option>
                    <option>Oncology</option>
                    <option>Surgery</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Specialty</label>
                  <input type="text" value={newContract.specialty} onChange={e => setNewContract(p => ({ ...p, specialty: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50"
                    placeholder="e.g., Interventional" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Duration *</label>
                  <select value={newContract.duration} onChange={e => setNewContract(p => ({ ...p, duration: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 bg-white">
                    <option>1 month</option>
                    <option>3 months</option>
                    <option>6 months</option>
                    <option>9 months</option>
                    <option>12 months</option>
                    <option>24 months</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Pay Rate ($/hr) *</label>
                  <input type="number" value={newContract.payRate} onChange={e => setNewContract(p => ({ ...p, payRate: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50"
                    placeholder="e.g., 175" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
                  <input type="date" value={newContract.startDate} onChange={e => setNewContract(p => ({ ...p, startDate: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">End Date</label>
                  <input type="date" value={newContract.endDate} onChange={e => setNewContract(p => ({ ...p, endDate: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Requirements / Notes</label>
                <textarea value={newContract.description} onChange={e => setNewContract(p => ({ ...p, description: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 resize-none"
                  rows={3} placeholder="Specific practitioner requirements..." />
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-xs text-amber-700 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  Contract will be created with "Pending" status until a practitioner is assigned.
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-3 sticky bottom-0 bg-white rounded-b-2xl">
              <button onClick={() => setShowCreateModal(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleCreateContract}
                disabled={!newContract.title || !newContract.department || !newContract.payRate}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Create Contract <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── View Applicants Modal ─────────────────────────────────────────── */}
      {showApplicantsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowApplicantsModal(null)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Applicants</h3>
                  <p className="text-sm text-slate-500 mt-0.5">{showApplicantsModal.title}</p>
                </div>
                <button onClick={() => setShowApplicantsModal(null)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {showApplicantsModal.department}</span>
                <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> ${showApplicantsModal.payRate}/hr</span>
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {showApplicantsModal.duration}</span>
              </div>
            </div>
            <div className="p-6">
              {showApplicantsModal.applicants.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">No applicants yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {showApplicantsModal.applicants.map(applicant => {
                    const p = applicant.practitioner;
                    return (
                      <div key={applicant.id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-2xl flex-shrink-0">
                              {p.avatar}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-slate-800">{p.name}</p>
                                {p.verified && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
                                    <CheckCircle2 className="w-3 h-3" /> Verified
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-slate-500 mt-0.5">{p.specialty}</p>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs">
                                <span className="text-slate-500">
                                  License: <span className={`font-medium ${licenseColors[p.licenseStatus]}`}>
                                    {p.licenseNumber} ({p.licenseStatus})
                                  </span>
                                </span>
                                <span className="text-slate-500">Experience: <span className="font-medium text-slate-700">{p.experience} years</span></span>
                                <span className="text-slate-500">Applied: <span className="font-medium text-slate-700">
                                  {new Date(applicant.appliedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span></span>
                              </div>
                              {applicant.note && (
                                <p className="text-xs text-slate-400 mt-1 italic">Note: {applicant.note}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2 flex-shrink-0">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${applicantStatusColors[applicant.status]}`}>
                              {applicant.status}
                            </span>
                            {applicant.status === 'Pending' && (
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => handleApplicantAction(showApplicantsModal.id, applicant.id, 'Approved')}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors"
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Approve
                                </button>
                                <button
                                  onClick={() => handleApplicantAction(showApplicantsModal.id, applicant.id, 'Rejected')}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors"
                                >
                                  <XCircle className="w-3 h-3" /> Reject
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        {/* License Warning */}
                        {p.licenseStatus !== 'Active' && (
                          <div className="mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200">
                            <p className="text-xs text-red-700 flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5" />
                              Practitioner license is {p.licenseStatus.toLowerCase()}. Only verified practitioners with active licenses should be approved.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
