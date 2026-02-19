
import React from 'react';
import { Medicine } from '../types';

interface MedicineDossierProps {
  medicine: Medicine;
  details: string | null;
  isLoading: boolean;
  onClose: () => void;
  onSimulate: () => void;
}

const MedicineDossier: React.FC<MedicineDossierProps> = ({ medicine, details, isLoading, onClose }) => {
  const renderFormattedDetails = (text: string) => {
    return text.split('###').map((section, idx) => {
      if (!section.trim()) return null;
      const lines = section.split('\n');
      const title = lines[0].trim();
      const content = lines.slice(1).join('\n').trim();

      return (
        <div key={idx} className="mb-8">
          <h4 className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-3 border-l-4 border-blue-600 pl-3">
            {title}
          </h4>
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 leading-relaxed text-slate-700 text-sm font-medium whitespace-pre-wrap">
            {content}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl flex flex-col h-[85vh] overflow-hidden animate-reveal">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{medicine.name}</h1>
            <p className="text-slate-500 text-xs font-bold uppercase">Class: {medicine.category}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {isLoading ? (
                <div className="space-y-4">
                  <div className="h-24 bg-slate-50 animate-pulse rounded-xl"></div>
                  <div className="h-40 bg-slate-50 animate-pulse rounded-xl"></div>
                </div>
              ) : (
                <div>
                  {details ? renderFormattedDetails(details) : (
                    <div className="py-10 text-center text-slate-400 italic">Clinical data analysis complete.</div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-3">Popular Brands</h3>
                <div className="flex flex-wrap gap-2">
                  {medicine.brands.map(b => (
                    <span key={b} className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-700 shadow-sm">{b}</span>
                  ))}
                </div>
              </div>

              <div className="bg-blue-600 rounded-2xl p-5 text-white shadow-lg">
                <h3 className="text-[10px] font-bold text-blue-100 uppercase mb-3">Action Mechanism</h3>
                <p className="text-sm font-medium leading-relaxed">{medicine.mechanism}</p>
              </div>

              <div className="p-5 border border-slate-100 rounded-2xl text-[10px] text-slate-400 font-medium leading-relaxed">
                 Disclaimer: Information shown here is for educational purposes. Consult a doctor before taking any medicine.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicineDossier;
