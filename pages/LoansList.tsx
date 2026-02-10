
import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  ArrowUpDown, 
  MoreVertical, 
  Trash2, 
  Edit, 
  Eye,
  Plus,
  Filter
} from 'lucide-react';
import { Loan, LoanStatus } from '../types';
import { getOutstandingAmount, getNextEMIDate } from '../utils/loanCalculations';

interface Props {
  loans: Loan[];
  onDelete: (id: string) => void;
}

const LoansList: React.FC<Props> = ({ loans, onDelete }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<'emi' | 'outstanding'>('emi');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredAndSortedLoans = useMemo(() => {
    return loans
      .filter(l => l.name.toLowerCase().includes(searchTerm.toLowerCase()) || l.bankName.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        const valA = sortKey === 'emi' ? a.emiAmount : getOutstandingAmount(a);
        const valB = sortKey === 'emi' ? b.emiAmount : getOutstandingAmount(b);
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      });
  }, [loans, searchTerm, sortKey, sortOrder]);

  const toggleSort = (key: 'emi' | 'outstanding') => {
    if (sortKey === key) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">All Loans</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and monitor all your credit accounts</p>
        </div>
        <Link to="/add" className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-medium transition-all shadow-lg shadow-blue-600/10">
          <Plus className="w-5 h-5" />
          Add New Loan
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by loan name or bank..."
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => toggleSort('emi')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all text-sm font-medium ${sortKey === 'emi' ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'}`}
          >
            <ArrowUpDown className="w-4 h-4" />
            Sort by EMI
          </button>
          <button 
            onClick={() => toggleSort('outstanding')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all text-sm font-medium ${sortKey === 'outstanding' ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'}`}
          >
            <ArrowUpDown className="w-4 h-4" />
            Sort by Bal.
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Loan Details</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Amount & ROI</th>
                <th className="px-6 py-4">Monthly EMI</th>
                <th className="px-6 py-4">Outstanding</th>
                <th className="px-6 py-4">Next EMI</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAndSortedLoans.map((loan) => (
                <tr 
                  key={loan.id} 
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/loan/${loan.id}`)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="font-bold text-slate-900 dark:text-white">{loan.name}</p>
                    <p className="text-xs text-slate-500">{loan.bankName}</p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-medium">
                      {loan.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm font-medium">₹{loan.principalAmount.toLocaleString()}</p>
                    <p className="text-xs text-blue-600 font-bold">{loan.interestRate}% PA</p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">₹{loan.emiAmount.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm font-bold text-rose-500">₹{Math.round(getOutstandingAmount(loan)).toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {loan.status === LoanStatus.ACTIVE ? getNextEMIDate(loan) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      loan.status === LoanStatus.ACTIVE 
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                    }`}>
                      {loan.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => navigate(`/edit/${loan.id}`)}
                        className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-400 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this loan?')) onDelete(loan.id);
                        }}
                        className="p-2 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-lg text-rose-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredAndSortedLoans.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No loans found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LoansList;
