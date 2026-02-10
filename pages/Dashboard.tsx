
import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  Legend
} from 'recharts';
import { 
  CreditCard, 
  TrendingDown, 
  Calendar, 
  AlertCircle,
  PiggyBank
} from 'lucide-react';
import { Loan, LoanStatus } from '../types';
import { getAmortizationSchedule, getOutstandingAmount, getNextEMIDate, getSavingsFromPrepayment } from '../utils/loanCalculations';

interface Props {
  loans: Loan[];
}

const StatCard = ({ title, value, icon: Icon, color }: any) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-white">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

const Dashboard: React.FC<Props> = ({ loans }) => {
  const activeLoans = useMemo(() => loans.filter(l => l.status === LoanStatus.ACTIVE), [loans]);

  const stats = useMemo(() => {
    let totalPrincipal = 0;
    let totalOutstanding = 0;
    let totalInterestPayable = 0;
    let totalMonthlyEMI = 0;

    activeLoans.forEach(loan => {
      const schedule = getAmortizationSchedule(loan);
      totalPrincipal += loan.principalAmount;
      totalOutstanding += getOutstandingAmount(loan);
      totalInterestPayable += schedule.reduce((sum, row) => sum + row.interest, 0);
      totalMonthlyEMI += loan.emiAmount;
    });

    return {
      totalPrincipal,
      totalOutstanding,
      totalInterestPayable,
      totalMonthlyEMI,
      loanCount: activeLoans.length
    };
  }, [activeLoans]);

  const chartData = useMemo(() => {
    return activeLoans.map(loan => {
      const schedule = getAmortizationSchedule(loan);
      const interestPaid = schedule.reduce((sum, row) => sum + row.interest, 0);
      return {
        name: loan.name,
        Principal: loan.principalAmount,
        Interest: Math.round(interestPaid),
        EMI: loan.emiAmount
      };
    });
  }, [activeLoans]);

  const upcomingEMIs = useMemo(() => {
    return activeLoans.map(loan => ({
      id: loan.id,
      name: loan.name,
      emi: loan.emiAmount,
      date: getNextEMIDate(loan),
      bank: loan.bankName
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);
  }, [activeLoans]);

  const intelligentSuggestion = useMemo(() => {
    if (activeLoans.length === 0) return null;
    
    // Sort logic: Highest Interest Rate usually saves most
    const sortedBySavings = [...activeLoans].sort((a, b) => {
      // Comparison logic: High rate first, then high outstanding
      if (b.interestRate !== a.interestRate) return b.interestRate - a.interestRate;
      return getOutstandingAmount(b) - getOutstandingAmount(a);
    });

    const bestLoan = sortedBySavings[0];
    const suggestionAmount = Math.min(bestLoan.emiAmount * 3, getOutstandingAmount(bestLoan));
    const estimatedSavings = getSavingsFromPrepayment(bestLoan, suggestionAmount, new Date().toISOString());

    return {
      loan: bestLoan,
      amount: suggestionAmount,
      savings: Math.round(estimatedSavings)
    };
  }, [activeLoans]);

  if (loans.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="bg-blue-100 dark:bg-blue-900/20 p-6 rounded-full mb-6">
          <CreditCard className="w-12 h-12 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">No Loans Tracked Yet</h2>
        <p className="text-slate-500 mb-6 max-w-sm">Add your first loan to start tracking your EMIs, interest savings and more.</p>
        <Link to="/add" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-blue-600/20">
          Add New Loan
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Financial Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Overview of your {stats.loanCount} active loans</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Principal" value={`₹${stats.totalPrincipal.toLocaleString()}`} icon={PiggyBank} color="bg-blue-600" />
        <StatCard title="Outstanding Bal." value={`₹${Math.round(stats.totalOutstanding).toLocaleString()}`} icon={TrendingDown} color="bg-rose-500" />
        <StatCard title="Total Interest" value={`₹${Math.round(stats.totalInterestPayable).toLocaleString()}`} icon={AlertCircle} color="bg-amber-500" />
        <StatCard title="Total EMI / Mo" value={`₹${Math.round(stats.totalMonthlyEMI).toLocaleString()}`} icon={Calendar} color="bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold mb-6">Principal vs Interest Exposure</h3>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} tickFormatter={(val) => `₹${val/1000}k`} />
                  <Tooltip 
                    cursor={{ fill: '#f1f5f9' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Legend />
                  <Bar dataKey="Principal" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Interest" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold mb-6">Monthly EMI Comparison</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                  <Bar dataKey="EMI" fill="#10b981" radius={[4, 4, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {intelligentSuggestion && (
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 rounded-2xl text-white shadow-lg shadow-blue-500/20">
              <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5" />
                Smart Suggestion
              </h3>
              <p className="text-blue-100 text-sm mb-4 leading-relaxed">
                Prepaying your <span className="font-bold text-white">{intelligentSuggestion.loan.name}</span> will save you the most interest due to its {intelligentSuggestion.loan.interestRate}% interest rate.
              </p>
              <div className="bg-white/10 rounded-xl p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-blue-200">Suggested Pay:</span>
                  <span className="font-bold">₹{intelligentSuggestion.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-blue-200">Est. Savings:</span>
                  <span className="font-bold text-emerald-300">₹{intelligentSuggestion.savings.toLocaleString()}</span>
                </div>
              </div>
              <Link to={`/loan/${intelligentSuggestion.loan.id}`} className="mt-6 block w-full bg-white text-blue-600 py-3 rounded-xl text-center font-bold text-sm hover:bg-blue-50 transition-colors">
                View Loan Details
              </Link>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold mb-4">Upcoming EMIs</h3>
            <div className="space-y-4">
              {upcomingEMIs.map(emi => (
                <div key={emi.id} className="flex items-center justify-between p-3 border border-slate-50 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">{emi.name}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" /> {new Date(emi.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 dark:text-white text-sm">₹{emi.emi.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{emi.bank}</p>
                  </div>
                </div>
              ))}
              {upcomingEMIs.length === 0 && (
                <p className="text-center text-slate-500 text-sm py-4">No upcoming EMIs</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
