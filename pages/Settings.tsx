
import React, { useRef } from 'react';
import { 
  Download, 
  Upload, 
  Trash2, 
  ShieldCheck, 
  Database,
  Info,
  AlertTriangle
} from 'lucide-react';
import { Loan } from '../types';

interface Props {
  loans: Loan[];
  onUpdate: (newList: Loan[]) => void;
}

const Settings: React.FC<Props> = ({ loans, onUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const dataStr = JSON.stringify(loans, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `loanpro_backup_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = event.target.files?.[0];
    
    if (file) {
      fileReader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const importedData = JSON.parse(content) as Loan[];
          
          if (Array.isArray(importedData)) {
            if (confirm(`Are you sure you want to import ${importedData.length} loans? This will replace your current data.`)) {
              onUpdate(importedData);
              alert('Data imported successfully!');
            }
          } else {
            alert('Invalid file format. Please upload a valid backup JSON.');
          }
        } catch (error) {
          alert('Error parsing file. Ensure it is a valid JSON backup.');
        }
      };
      fileReader.readAsText(file);
    }
  };

  const handleClear = () => {
    if (confirm('DANGER: This will permanently delete all your loans and payment history. Are you absolutely sure?')) {
      onUpdate([]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your local data and application preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Data Management Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Database className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold text-lg">Data & Backups</h3>
          </div>
          
          <p className="text-sm text-slate-500 leading-relaxed">
            Your data is stored <b>locally</b> in your browser. It is not synced to any cloud. 
            We recommend exporting your data regularly to avoid loss if you clear your browser cache.
          </p>

          <div className="space-y-3">
            <button 
              onClick={handleExport}
              className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-blue-300 dark:hover:border-blue-700 transition-all group"
            >
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-blue-600" />
                <div className="text-left">
                  <p className="text-sm font-bold">Export Backup</p>
                  <p className="text-[10px] text-slate-400 uppercase font-medium">Download JSON file</p>
                </div>
              </div>
              <span className="text-blue-600 font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity">Export Now</span>
            </button>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-emerald-300 dark:hover:border-emerald-700 transition-all group"
            >
              <div className="flex items-center gap-3">
                <Upload className="w-5 h-5 text-emerald-600" />
                <div className="text-left">
                  <p className="text-sm font-bold">Import Backup</p>
                  <p className="text-[10px] text-slate-400 uppercase font-medium">Restore from JSON file</p>
                </div>
              </div>
              <span className="text-emerald-600 font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity">Select File</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".json" 
              onChange={handleImport} 
            />
          </div>
        </div>

        {/* Security & Info Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <h3 className="font-bold text-lg">Privacy & Info</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-500">
                  LoanPro is a <b>100% standalone</b> client-side application. No financial data ever leaves your device.
                </p>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Offline Mode Active</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
            <h4 className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Danger Zone
            </h4>
            <button 
              onClick={handleClear}
              className="w-full flex items-center justify-center gap-2 p-3 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 text-rose-600 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/20 transition-all text-sm font-bold"
            >
              <Trash2 className="w-4 h-4" />
              Clear All Data Permanently
            </button>
          </div>
        </div>
      </div>

      <div className="text-center py-10 opacity-50">
        <p className="text-sm font-medium">LoanPro Standalone v1.0.0</p>
        <p className="text-xs mt-1 italic">Building wealth, one payment at a time.</p>
      </div>
    </div>
  );
};

export default Settings;
