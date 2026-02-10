
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CreditCard, 
  PlusCircle, 
  Settings as SettingsIcon, 
  Menu, 
  X,
  Wallet
} from 'lucide-react';

import { Loan } from './types';
import Dashboard from './pages/Dashboard';
import LoansList from './pages/LoansList';
import LoanForm from './pages/LoanForm';
import LoanDetails from './pages/LoanDetails';
import Settings from './pages/Settings';

const Sidebar = ({ isOpen, toggle }: { isOpen: boolean, toggle: () => void }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'All Loans', path: '/loans', icon: CreditCard },
    { name: 'Add Loan', path: '/add', icon: PlusCircle },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <>
      <div 
        className={`fixed inset-0 bg-slate-900/50 z-40 lg:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={toggle}
      />
      <aside className={`fixed lg:static top-0 left-0 bottom-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 transition-transform lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
            <Wallet className="w-8 h-8" />
            <span>LoanPro</span>
          </Link>
          <button onClick={toggle} className="lg:hidden text-slate-500">
            <X className="w-6 h-6" />
          </button>
        </div>
        <nav className="px-4 py-2 space-y-1">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => window.innerWidth < 1024 && toggle()}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                isActive(link.path) 
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' 
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <link.icon className="w-5 h-5" />
              {link.name}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-6 left-6 right-6">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Database Status</p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-1">Local Browser Store</p>
          </div>
        </div>
      </aside>
    </>
  );
};

const App: React.FC = () => {
  const [loans, setLoans] = useState<Loan[]>(() => {
    const saved = localStorage.getItem('loanpro_loans');
    return saved ? JSON.parse(saved) : [];
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('loanpro_loans', JSON.stringify(loans));
  }, [loans]);

  const addLoan = (loan: Loan) => setLoans(prev => [...prev, loan]);
  const updateLoan = (updated: Loan) => setLoans(prev => prev.map(l => l.id === updated.id ? updated : l));
  const deleteLoan = (id: string) => setLoans(prev => prev.filter(l => l.id !== id));
  const setAllLoans = (newList: Loan[]) => setLoans(newList);

  return (
    <HashRouter>
      <div className="flex min-h-screen">
        <Sidebar isOpen={isSidebarOpen} toggle={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 min-w-0 overflow-hidden flex flex-col">
          <header className="lg:hidden h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center px-4 shrink-0">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600">
              <Menu className="w-6 h-6" />
            </button>
            <div className="ml-4 font-bold text-lg flex items-center gap-2">
              <Wallet className="w-6 h-6 text-blue-600" />
              LoanPro
            </div>
          </header>

          <div className="p-4 lg:p-8 overflow-y-auto max-h-screen">
            <Routes>
              <Route path="/" element={<Dashboard loans={loans} />} />
              <Route path="/loans" element={<LoansList loans={loans} onDelete={deleteLoan} />} />
              <Route path="/add" element={<LoanForm onSave={addLoan} />} />
              <Route path="/edit/:id" element={<LoanForm loans={loans} onSave={updateLoan} />} />
              <Route path="/loan/:id" element={<LoanDetails loans={loans} onUpdate={updateLoan} />} />
              <Route path="/settings" element={<Settings loans={loans} onUpdate={setAllLoans} />} />
            </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;
