import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { PaymentStatus } from '../types';
import {
  Search, Filter, ChevronDown, DollarSign, ArrowUpRight,
  ArrowDownRight, Clock, CheckCircle2, AlertCircle, Shield,
  XCircle, ArrowRight, X, Lock, Unlock, RefreshCw, FileText
} from 'lucide-react';

export default function Payments() {
  const { state, dispatch } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState<string | null>(null);

  // Deposit form
  const [depositForm, setDepositForm] = useState({
    contractId: '', amount: '', note: '',
  });

  const filteredPayments = state.payments.filter(p => {
    const matchSearch = p.contractTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.escrowId?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchType = typeFilter === 'all' || p.type === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const totalHeld = state.payments.filter(p => p.status === 'Held').reduce((s, p) => s + p.amount, 0);
  const totalReleased = state.payments.filter(p => p.status === 'Released').reduce((s, p) => s + p.amount, 0);
  const totalPending = state.payments.filter(p => p.status === 'Pending').reduce((s, p) => s + p.amount, 0);
  const totalDisputed = state.payments.filter(p => p.status === 'Disputed').reduce((s, p) => s + p.amount, 0);

  const summaryCards = [
    { label: 'In Escrow', value: totalHeld, icon: Lock, color: 'from-blue-500 to-indigo-500', bgLight: 'bg-blue-50', textColor: 'text-blue-600' },
    { label: 'Released', value: totalReleased, icon: Unlock, color: 'from-emerald-500 to-teal-500', bgLight: 'bg-emerald-50', textColor: 'text-emerald-600' },
    { label: 'Pending', value: totalPending, icon: Clock, color: 'from-amber-500 to-orange-500', bgLight: 'bg-amber-50', textColor: 'text-amber-600' },
    { label: 'Disputed', value: totalDisputed, icon: AlertCircle, color: 'from-red-500 to-rose-500', bgLight: 'bg-red-50', textColor: 'text-red-600' },
  ];

  const statusColors: Record<string, string> = {
    Held: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    Released: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Disputed: 'bg-red-50 text-red-700 ring-red-600/20',
  };

  const statusIcons: Record<string, React.ReactNode> = {
    Held: <Lock className="w-3 h-3" />,
    Released: <CheckCircle2 className="w-3 h-3" />,
    Pending: <Clock className="w-3 h-3" />,
    Disputed: <XCircle className="w-3 h-3" />,
  };

  const typeIcons: Record<string, React.ReactNode> = {
    Deposit: <ArrowDownRight className="w-3.5 h-3.5 text-blue-500" />,
    Release: <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />,
    Refund: <RefreshCw className="w-3.5 h-3.5 text-amber-500" />,
  };

  const handleDeposit = () => {
    if (!depositForm.contractId || !depositForm.amount) return;
    const contract = state.contracts.find(c => c.id === depositForm.contractId);
    if (!contract) return;
    dispatch({
      type: 'ADD_PAYMENT',
      payload: {
        id: 'pay' + Date.now(),
        contractId: contract.id,
        contractTitle: contract.title,
        amount: parseFloat(depositForm.amount),
        recipient: contract.assignedPractitioner?.name || 'TBD',
        status: 'Held',
        type: 'Deposit',
        date: new Date().toISOString().split('T')[0],
        escrowId: 'ESC-' + String(state.payments.length + 1).padStart(3, '0'),
      },
    });
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        id: 'n' + Date.now(),
        type: 'payment',
        title: 'Escrow Deposit',
        message: `$${parseFloat(depositForm.amount).toLocaleString()} deposited into escrow for "${contract.title}"`,
        read: false,
        createdAt: new Date().toISOString(),
      },
    });
    setShowDepositModal(false);
    setDepositForm({ contractId: '', amount: '', note: '' });
  };

  const handleRelease = (paymentId: string) => {
    dispatch({ type: 'UPDATE_PAYMENT_STATUS', payload: { paymentId, status: 'Released' as PaymentStatus } });
    const payment = state.payments.find(p => p.id === paymentId);
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        id: 'n' + Date.now(),
        type: 'payment',
        title: 'Payment Released',
        message: `$${payment?.amount.toLocaleString()} released to ${payment?.recipient}`,
        read: false,
        createdAt: new Date().toISOString(),
      },
    });
    setShowReleaseModal(null);
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Financial Integrity</h1>
          <p className="text-slate-500 text-sm mt-1">Escrow management and transaction ledger</p>
        </div>
        <button
          onClick={() => setShowDepositModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md transition-all"
        >
          <DollarSign className="w-4 h-4" /> New Deposit
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${card.bgLight} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${card.textColor}`} />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-800">${(card.value / 1000).toFixed(1)}k</p>
                  <p className="text-xs text-slate-500">{card.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Escrow Info Banner */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-5 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold">Escrow Protection Active</p>
            <p className="text-sm text-blue-100">All deposits are held securely until contract milestones are met</p>
          </div>
        </div>
        <span className="text-sm bg-white/20 px-4 py-2 rounded-xl font-medium">
          {state.payments.filter(p => p.status === 'Held').length} payment(s) in escrow
        </span>
      </div>

      {/* Transaction Ledger */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-bold text-slate-800">Transaction Ledger</h3>
          <p className="text-xs text-slate-500 mt-0.5">Complete financial history</p>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by contract, recipient, or escrow ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <button
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600 hover:bg-slate-100 transition-all"
              >
                <Filter className="w-4 h-4" />
                {statusFilter === 'all' ? 'Status' : statusFilter}
                <ChevronDown className="w-3 h-3" />
              </button>
              {showFilterDropdown && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowFilterDropdown(false)} />
                  <div className="absolute right-0 top-12 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-20 w-36">
                    {['all', 'Held', 'Released', 'Pending', 'Disputed'].map(s => (
                      <button key={s} onClick={() => { setStatusFilter(s); setShowFilterDropdown(false); }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 ${statusFilter === s ? 'text-emerald-600 font-medium' : 'text-slate-600'}`}>
                        {s === 'all' ? 'All Status' : s}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 appearance-none cursor-pointer">
              <option value="all">All Types</option>
              <option value="Deposit">Deposits</option>
              <option value="Release">Releases</option>
              <option value="Refund">Refunds</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Transaction</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Type</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Recipient</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Date</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium">No transactions found</p>
                  </td>
                </tr>
              ) : (
                filteredPayments.map(payment => (
                  <tr key={payment.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{payment.contractTitle}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{payment.escrowId}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        {typeIcons[payment.type]}
                        {payment.type}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-sm font-bold ${payment.type === 'Refund' ? 'text-amber-600' : payment.type === 'Release' ? 'text-emerald-600' : 'text-slate-800'}`}>
                        ${payment.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="text-sm text-slate-600">{payment.recipient}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset ${statusColors[payment.status]}`}>
                        {statusIcons[payment.status]}
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="text-sm text-slate-500">
                        {new Date(payment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {payment.status === 'Held' && (
                        <button
                          onClick={() => setShowReleaseModal(payment.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          <Unlock className="w-3 h-3" /> Release
                        </button>
                      )}
                      {payment.status === 'Pending' && (
                        <button
                          onClick={() => dispatch({ type: 'UPDATE_PAYMENT_STATUS', payload: { paymentId: payment.id, status: 'Held' as PaymentStatus } })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          <Lock className="w-3 h-3" /> Hold
                        </button>
                      )}
                      {payment.status === 'Disputed' && (
                        <span className="text-xs text-red-500 font-medium">Under Review</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
          <span>Showing {filteredPayments.length} of {state.payments.length} transactions</span>
          <span className="font-medium">
            Total: ${filteredPayments.reduce((s, p) => s + p.amount, 0).toLocaleString()}
          </span>
        </div>
      </div>

      {/* ─── Deposit Modal ──────────────────────────────────────────────────── */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowDepositModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">New Escrow Deposit</h3>
                <p className="text-xs text-slate-500 mt-0.5">Securely deposit funds into escrow</p>
              </div>
              <button onClick={() => setShowDepositModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Contract *</label>
                <select value={depositForm.contractId} onChange={e => setDepositForm(p => ({ ...p, contractId: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 bg-white">
                  <option value="">Select contract</option>
                  {state.contracts.filter(c => c.status === 'Active' || c.status === 'Pending').map(c => (
                    <option key={c.id} value={c.id}>{c.title} ({c.status})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount ($) *</label>
                <div className="relative">
                  <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="number" value={depositForm.amount} onChange={e => setDepositForm(p => ({ ...p, amount: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    placeholder="e.g., 25000" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Note</label>
                <textarea value={depositForm.note} onChange={e => setDepositForm(p => ({ ...p, note: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 resize-none"
                  rows={2} placeholder="Optional note..." />
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                <p className="text-xs text-blue-700 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 flex-shrink-0" />
                  Funds will be held securely in escrow until you authorize release.
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setShowDepositModal(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100">
                Cancel
              </button>
              <button onClick={handleDeposit}
                disabled={!depositForm.contractId || !depositForm.amount}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                Deposit to Escrow <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Release Confirmation Modal ─────────────────────────────────────── */}
      {showReleaseModal && (() => {
        const payment = state.payments.find(p => p.id === showReleaseModal);
        if (!payment) return null;
        return (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowReleaseModal(null)}>
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                  <Unlock className="w-7 h-7 text-emerald-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Release Payment</h3>
                <p className="text-sm text-slate-500 mt-2">
                  Are you sure you want to release <span className="font-bold text-emerald-600">${payment.amount.toLocaleString()}</span> to <span className="font-bold text-slate-700">{payment.recipient}</span>?
                </p>
                <p className="text-xs text-slate-400 mt-1">{payment.contractTitle} • {payment.escrowId}</p>
              </div>
              <div className="p-4 border-t border-slate-100 flex gap-3">
                <button onClick={() => setShowReleaseModal(null)} className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 border border-slate-200">
                  Cancel
                </button>
                <button onClick={() => handleRelease(payment.id)} className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl">
                  Confirm Release
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
