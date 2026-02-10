
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Calculator } from 'lucide-react';
import { Loan, LoanType, LoanStatus } from '../types';
import { calculateEMI } from '../utils/loanCalculations';

interface Props {
  loans?: Loan[];
  onSave: (loan: Loan) => void;
}

const LoanForm: React.FC<Props> = ({ loans = [], onSave }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState<Omit<Loan, 'id' | 'status' | 'partPayments'>>({
    name: '',
    type: LoanType.PERSONAL,
    principalAmount: 0,
    interestRate: 0,
    tenure: 0,
    emiAmount: 0,
    startDate: new Date().toISOString().split('T')[0],
    bankName: '',
  });

  useEffect(() => {
    if (isEditing) {
      const loan = loans.find(l => l.id === id);
      if (loan) {
        const { id: _, status: __, partPayments: ___, ...rest } = loan;
        setFormData(rest);
      }
    }
  }, [id, isEditing, loans]);

  const handleAutoCalculateEMI = () => {
    if (formData.principalAmount > 0 && formData.interestRate > 0 && formData.tenure > 0) {
      const emi = calculateEMI(formData.principalAmount, formData.interestRate, formData.tenure);
      setFormData(prev => ({ ...prev, emiAmount: emi }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const loan: Loan = {
      ...formData,
      id: isEditing ? id : Math.random().toString(36).substr(2, 9),
      status: isEditing ? (loans.find(l => l.id === id)?.status || LoanStatus.ACTIVE) : LoanStatus.ACTIVE,
      partPayments: isEditing ? (loans.find(l => l.id === id)?.partPayments || []) : [],
    };
    onSave(loan);
    navigate('/loans');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-3xl font-bold">{isEditing ? 'Edit Loan' : 'Add New Loan'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Loan Name</label>
            <input 
              required
              type="text" 
              placeholder="e.g. HDFC Home Loan"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
              value={formData.name}
              onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Loan Type</label>
            <select 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
              value={formData.type}
              onChange={e => setFormData(prev => ({ ...prev, type: e.target.value as LoanType }))}
            >
              {Object.values(LoanType).map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Principal Amount (₹)</label>
            <input 
              required
              type="number" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
              value={formData.principalAmount || ''}
              onChange={e => setFormData(prev => ({ ...prev, principalAmount: Number(e.target.value) }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Interest Rate (% Annual)</label>
            <input 
              required
              step="0.01"
              type="number" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
              value={formData.interestRate || ''}
              onChange={e => setFormData(prev => ({ ...prev, interestRate: Number(e.target.value) }))}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tenure (Months)</label>
            <input 
              required
              type="number" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
              value={formData.tenure || ''}
              onChange={e => setFormData(prev => ({ ...prev, tenure: Number(e.target.value) }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex justify-between">
              EMI Amount (₹)
              <button 
                type="button" 
                onClick={handleAutoCalculateEMI}
                className="text-xs text-blue-600 font-bold flex items-center gap-1 hover:underline"
              >
                <Calculator className="w-3 h-3" /> Auto Calculate
              </button>
            </label>
            <input 
              required
              type="number" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
              value={formData.emiAmount || ''}
              onChange={e => setFormData(prev => ({ ...prev, emiAmount: Number(e.target.value) }))}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">EMI Start Date</label>
            <input 
              required
              type="date" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
              value={formData.startDate}
              onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Bank / Lender Name</label>
            <input 
              required
              type="text" 
              placeholder="e.g. SBI, ICICI"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent outline-none focus:ring-2 focus:ring-blue-500/20"
              value={formData.bankName}
              onChange={e => setFormData(prev => ({ ...prev, bankName: e.target.value }))}
            />
          </div>
        </div>

        <div className="pt-4 flex gap-3">
          <button 
            type="submit"
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20"
          >
            <Save className="w-5 h-5" />
            {isEditing ? 'Update Loan Details' : 'Create Loan Profile'}
          </button>
          <button 
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-4 rounded-xl border border-slate-200 dark:border-slate-800 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default LoanForm;
