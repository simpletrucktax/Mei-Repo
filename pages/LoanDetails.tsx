
import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Calendar, 
  Wallet, 
  Clock, 
  History, 
  Plus, 
  ChevronRight,
  TrendingDown,
  Info,
  BadgeInfo,
  CheckCircle,
  XCircle,
  BarChart3
} from 'lucide-react';
import { 
  Loan, 
  LoanStatus, 
  RecalculationType, 
  PartPayment, 
  AmortizationRow,
  MonthlySummary
} from '../types';
import { 
  getAmortizationSchedule, 
  getOutstandingAmount, 
  getNextEMIDate,
  getSavingsFromPrepayment
} from '../utils/loanCalculations';

interface Props {
  loans: Loan[];
  onUpdate: (loan: Loan) => void;
}

const LoanDetails: React.FC<Props> = ({ loans, onUpdate }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const loan = useMemo(() => loans.find(l => l.id === id), [loans, id]);
  const [activeTab, setActiveTab] = useState<'overview' | 'schedule' | 'payments' | 'summary'>('overview');
  const [showPartPaymentModal, setShowPartPaymentModal] = useState(false);

  // Form state for part payment
  const [ppAmount, setPpAmount] = useState(0);
  const [ppDate, setPpDate] = useState(new Date().toISOString().split('T')[0]);
  const [ppRecalc, setPpRecalc] = useState<RecalculationType>(RecalculationType.REDUCE_TENURE);

  const schedule = useMemo(() => loan ? getAmortizationSchedule(loan) : [], [loan]);
  const outstanding = useMemo(() => loan ? getOutstandingAmount(loan) : 0, [loan]);
  const nextEMI = useMemo(() => loan ? getNextEMIDate(loan) : '', [loan]);

  const monthlySummaries = useMemo((): MonthlySummary[] => {
    const months: Record<string, { emi: number, principal: number, interest: number }> = {};
    schedule.forEach(row => {
      const date = new Date(row.date);
      const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
      if (!months[key]) months[key] = { emi: 0, principal: 0, interest: 0 };
      months[key].emi += row.emi;
      months[key].principal += row.principal;
      months[key].interest += row.interest;
    });
    return Object.entries(months).map(([key, vals]) => {
      const [year, month] = key.split('-');
      const monthLabel = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      return { monthLabel, totalEMI: vals.emi, totalPrincipal: vals.principal, totalInterest: vals.interest };
    }).slice(0, 12); // Show first 12 months in the summary table for readability
  }, [schedule]);

  if (!loan) return <div className="p-8 text-center">Loan not found.</div>;

  const handleAddPartPayment = () => {
    if (ppAmount <= 0) return;
    const newPayment: PartPayment = {
      id: Math.random().toString(36).substr(2, 9),
      amount: ppAmount,
      date: ppDate,
      recalculationType: ppRecalc
    };
    const updatedLoan = { ...loan, partPayments: [...loan.partPayments, newPayment] };
    onUpdate(updatedLoan);
    setShowPartPaymentModal(false);
    setPpAmount(0);
  };

  const totalInterestPaid = schedule.reduce((sum, row) => sum + row.interest, 0);
  const totalAmountPayable = loan.principalAmount + totalInterestPaid;
  const progress = ((loan.principalAmount - outstanding) / loan.principalAmount) * 100;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/loans')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              {loan.name}
              <span className={`text-xs px-2 py-1 rounded-full ${loan.status === LoanStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {loan.status}
              </span>
            </h1>
            <p className="text-slate-500">{loan.bankName} • ROI: {loan.interestRate}% PA</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowPartPaymentModal(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Part Payment
          </button>
          <Link to={`/edit/${loan.id}`} className="flex-1 md:flex-none flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-800 px-5 py-2.5 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            Edit Details
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-slate-500 text-sm font-medium">Outstanding Balance</p>
            <h3 className="text-3xl font-bold mt-1">₹{Math.round(outstanding).toLocaleString()}</h3>
          </div>
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-500">Paid: {Math.round(progress)}%</span>
              <span className="text-slate-500">Total: ₹{loan.principalAmount.toLocaleString()}</span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Monthly EMI</p>
          <h3 className="text-3xl font-bold mt-1">₹{loan.emiAmount.toLocaleString()}</h3>
          <div className="mt-6 flex items-center gap-2 text-xs font-medium text-slate-500">
            <Calendar className="w-4 h-4" /> Next Payment: <span className="text-blue-600">{new Date(nextEMI).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Remaining Tenure</p>
          <h3 className="text-3xl font-bold mt-1">{schedule.length} Months</h3>
          <div className="mt-6 flex items-center gap-2 text-xs font-medium text-slate-500">
            <Clock className="w-4 h-4" /> Total Duration: {loan.tenure} Months
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 dark:border-slate-800 flex overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: 'Overview', icon: Wallet },
          { id: 'schedule', label: 'Payment Schedule', icon: Calendar },
          { id: 'payments', label: 'Part Payments', icon: History },
          { id: 'summary', label: 'Monthly Summary', icon: BarChart3 }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-bold mb-4">Loan Distribution</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                    <span className="text-slate-500">Principal Amount</span>
                    <span className="font-bold">₹{loan.principalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                    <span className="text-slate-500">Total Interest Payable</span>
                    <span className="font-bold text-amber-600">₹{Math.round(totalInterestPaid).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                    <span className="text-slate-500">Total Amount Payable</span>
                    <span className="font-bold">₹{Math.round(totalAmountPayable).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                    <span className="text-slate-500">EMI Start Date</span>
                    <span className="font-bold">{new Date(loan.startDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/30">
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
                <BadgeInfo className="w-5 h-5" /> Quick Insights
              </h3>
              <ul className="space-y-4 text-sm text-blue-800 dark:text-blue-300">
                <li className="flex gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                  <span>You have successfully cleared <b>{Math.round(progress)}%</b> of your principal.</span>
                </li>
                <li className="flex gap-3">
                  <TrendingDown className="w-5 h-5 text-blue-600 shrink-0" />
                  <span>Your monthly interest component is currently <b>₹{Math.round(schedule[0]?.interest || 0).toLocaleString()}</b>.</span>
                </li>
                {loan.partPayments.length > 0 && (
                  <li className="flex gap-3">
                    <BadgeInfo className="w-5 h-5 text-amber-500 shrink-0" />
                    <span>Your {loan.partPayments.length} part payments have already reduced your total interest burden.</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 z-10">
                  <tr className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4">Month</th>
                    <th className="px-6 py-4">EMI Date</th>
                    <th className="px-6 py-4">Beginning Bal.</th>
                    <th className="px-6 py-4">Principal</th>
                    <th className="px-6 py-4">Interest</th>
                    <th className="px-6 py-4">Part Payment</th>
                    <th className="px-6 py-4">Ending Bal.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {schedule.map(row => {
                    const isNextEMI = row.date === nextEMI;
                    return (
                      <tr key={row.month} className={`${isNextEMI ? 'bg-blue-50 dark:bg-blue-900/20' : ''} hover:bg-slate-50 dark:hover:bg-slate-800/50`}>
                        <td className="px-6 py-4 font-medium">{row.month}</td>
                        <td className="px-6 py-4">
                          {new Date(row.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                          {isNextEMI && <span className="ml-2 px-1.5 py-0.5 bg-blue-600 text-white text-[10px] rounded font-bold uppercase tracking-tight">Next</span>}
                        </td>
                        <td className="px-6 py-4">₹{Math.round(row.beginningBalance).toLocaleString()}</td>
                        <td className="px-6 py-4 text-emerald-600 font-medium">₹{Math.round(row.principal).toLocaleString()}</td>
                        <td className="px-6 py-4 text-rose-500">₹{Math.round(row.interest).toLocaleString()}</td>
                        <td className="px-6 py-4 text-emerald-600 font-bold">
                          {row.partPayment > 0 ? `₹${row.partPayment.toLocaleString()}` : '-'}
                        </td>
                        <td className="px-6 py-4 font-bold">₹{Math.round(row.endingBalance).toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Amount Paid</th>
                      <th className="px-6 py-4">Recalculation Method</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {loan.partPayments.map(pp => (
                      <tr key={pp.id}>
                        <td className="px-6 py-4">{new Date(pp.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                        <td className="px-6 py-4 font-bold text-emerald-600">₹{pp.amount.toLocaleString()}</td>
                        <td className="px-6 py-4">{pp.recalculationType}</td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => {
                              const updated = { ...loan, partPayments: loan.partPayments.filter(p => p.id !== pp.id) };
                              onUpdate(updated);
                            }}
                            className="text-rose-500 hover:text-rose-700 font-bold text-xs"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                    {loan.partPayments.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                          No part payments recorded for this loan yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4">Month</th>
                    <th className="px-6 py-4">Total EMI Paid</th>
                    <th className="px-6 py-4">Principal Component</th>
                    <th className="px-6 py-4">Interest Component</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {monthlySummaries.map((summary, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 font-bold">{summary.monthLabel}</td>
                      <td className="px-6 py-4">₹{Math.round(summary.totalEMI).toLocaleString()}</td>
                      <td className="px-6 py-4 text-emerald-600">₹{Math.round(summary.totalPrincipal).toLocaleString()}</td>
                      <td className="px-6 py-4 text-rose-500">₹{Math.round(summary.totalInterest).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 italic">
              * Summary showing first 12 monthly payments. Total interest impact of part payments is factored in the schedule.
            </div>
          </div>
        )}
      </div>

      {/* Part Payment Modal */}
      {showPartPaymentModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-bold">Record Part Payment</h3>
              <button onClick={() => setShowPartPaymentModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
                <XCircle className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-500">Amount to Prepay (₹)</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
                  value={ppAmount || ''}
                  onChange={e => setPpAmount(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-500">Payment Date</label>
                <input 
                  type="date"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
                  value={ppDate}
                  onChange={e => setPpDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-500">Impact Preference</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setPpRecalc(RecalculationType.REDUCE_TENURE)}
                    className={`p-3 rounded-xl border text-sm font-bold transition-all ${ppRecalc === RecalculationType.REDUCE_TENURE ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'}`}
                  >
                    Reduce Tenure
                  </button>
                  <button 
                    onClick={() => setPpRecalc(RecalculationType.REDUCE_EMI)}
                    className={`p-3 rounded-xl border text-sm font-bold transition-all ${ppRecalc === RecalculationType.REDUCE_EMI ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'}`}
                  >
                    Reduce EMI
                  </button>
                </div>
              </div>

              {ppAmount > 0 && (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl flex items-start gap-3">
                  <BadgeInfo className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-800 dark:text-emerald-300">
                    Estimated savings: <b className="text-emerald-600">₹{Math.round(getSavingsFromPrepayment(loan, ppAmount, ppDate)).toLocaleString()}</b> in interest.
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 pt-0">
              <button 
                onClick={handleAddPartPayment}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanDetails;
