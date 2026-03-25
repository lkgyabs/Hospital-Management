import { useApp } from '../context/AppContext';
import {
  FileText, Users, Building, Clock, DollarSign, TrendingUp,
  ArrowUpRight, ArrowDownRight, Activity, AlertCircle, CheckCircle2,
  XCircle, Calendar
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { state, metrics } = useApp();

  const summaryCards = [
    {
      label: 'Active Contracts',
      value: metrics.activeContracts,
      change: '+2 this month',
      trend: 'up' as const,
      icon: FileText,
      color: 'from-blue-500 to-indigo-500',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: 'Assigned Practitioners',
      value: metrics.assignedPractitioners,
      change: '+1 this week',
      trend: 'up' as const,
      icon: Users,
      color: 'from-emerald-500 to-teal-500',
      bgLight: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
    {
      label: 'Departments',
      value: metrics.totalDepartments,
      change: 'All active',
      trend: 'up' as const,
      icon: Building,
      color: 'from-purple-500 to-violet-500',
      bgLight: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
    {
      label: 'Pending Applicants',
      value: metrics.pendingApplicants,
      change: 'Needs review',
      trend: 'down' as const,
      icon: Clock,
      color: 'from-amber-500 to-orange-500',
      bgLight: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
    {
      label: 'Total Payments',
      value: '$' + (metrics.totalPayments / 1000).toFixed(0) + 'k',
      change: '+$22k released',
      trend: 'up' as const,
      icon: DollarSign,
      color: 'from-green-500 to-emerald-500',
      bgLight: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      label: 'Escrow Balance',
      value: '$' + (metrics.escrowBalance / 1000).toFixed(0) + 'k',
      change: '1 held',
      trend: 'down' as const,
      icon: TrendingUp,
      color: 'from-cyan-500 to-blue-500',
      bgLight: 'bg-cyan-50',
      textColor: 'text-cyan-600',
    },
  ];

  const recentContracts = state.contracts.slice(0, 5);
  const recentNotifications = state.notifications.slice(0, 5);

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

  // Department breakdown
  const deptBreakdown = state.contracts.reduce((acc, c) => {
    if (!acc[c.department]) acc[c.department] = { total: 0, active: 0 };
    acc[c.department].total++;
    if (c.status === 'Active') acc[c.department].active++;
    return acc;
  }, {} as Record<string, { total: number; active: number }>);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800">
            Welcome back 👋
          </h1>
          <p className="text-slate-500 mt-1">Here's what's happening at {state.hospital?.name}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onNavigate('contracts')}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md transition-all"
          >
            + New Contract
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 group">
              <div className="flex items-start justify-between">
                <div className={`w-11 h-11 rounded-xl ${card.bgLight} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${card.textColor}`} />
                </div>
                <span className={`inline-flex items-center gap-1 text-xs font-medium ${card.trend === 'up' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {card.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {card.change}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold text-slate-800">{card.value}</p>
                <p className="text-sm text-slate-500 mt-1">{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Contracts */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800">Recent Contracts</h3>
              <p className="text-xs text-slate-500 mt-0.5">Latest contract activity</p>
            </div>
            <button onClick={() => onNavigate('contracts')} className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
              View All →
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {recentContracts.map(contract => (
              <div key={contract.id} className="p-4 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${
                      contract.status === 'Active' ? 'from-emerald-400 to-teal-500' :
                      contract.status === 'Pending' ? 'from-amber-400 to-orange-500' :
                      contract.status === 'Completed' ? 'from-blue-400 to-indigo-500' :
                      'from-red-400 to-rose-500'
                    } flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
                      {contract.department.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{contract.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-500">{contract.department}</span>
                        <span className="text-xs text-slate-300">•</span>
                        <span className="text-xs text-slate-500">${contract.payRate}/hr</span>
                        <span className="text-xs text-slate-300">•</span>
                        <span className="text-xs text-slate-500">{contract.duration}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {contract.assignedPractitioner && (
                      <span className="text-sm hidden sm:inline" title={contract.assignedPractitioner.name}>
                        {contract.assignedPractitioner.avatar}
                      </span>
                    )}
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset ${statusColors[contract.status]}`}>
                      {statusIcons[contract.status]}
                      {contract.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Notifications Panel */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">Real-Time Alerts</h3>
              <p className="text-xs text-slate-500 mt-0.5">Latest updates</p>
            </div>
            <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
              {recentNotifications.map(n => (
                <div key={n.id} className={`p-3.5 ${!n.read ? 'bg-emerald-50/30' : ''}`}>
                  <div className="flex gap-2.5">
                    <span className="text-base flex-shrink-0">
                      {n.type === 'applicant' ? '👤' : n.type === 'payment' ? '💰' : n.type === 'contract' ? '📄' : n.type === 'approval' ? '✅' : '🔔'}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{n.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    {!n.read && <span className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-1" />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Department Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">Department Metrics</h3>
              <p className="text-xs text-slate-500 mt-0.5">Contract distribution</p>
            </div>
            <div className="p-5 space-y-3">
              {Object.entries(deptBreakdown).map(([dept, data]) => (
                <div key={dept}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-700">{dept}</span>
                    <span className="text-slate-500 text-xs">{data.active}/{data.total} active</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
                      style={{ width: `${(data.active / data.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hospital Status */}
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-500/20">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5" />
              <h3 className="font-bold">Hospital Status</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-emerald-100">Verification</span>
                <span className="font-semibold">{state.hospital?.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100">Documents</span>
                <span className="font-semibold">{state.hospital?.credentials.length || 0} uploaded</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100">Member Since</span>
                <span className="font-semibold">
                  {state.hospital?.createdAt ? new Date(state.hospital.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
