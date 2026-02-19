
import React from 'react';
import { Medicine } from '../types';

interface MedicineCardProps {
  medicine: Medicine;
  onSelect: (m: Medicine) => void;
}

const MedicineCard: React.FC<MedicineCardProps> = ({ medicine, onSelect }) => {
  return (
    <div 
      onClick={() => onSelect(medicine)}
      className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-xl hover:border-blue-500 transition-all cursor-pointer group flex flex-col h-full shadow-sm"
    >
      <div className="mb-4 aspect-video w-full rounded-xl overflow-hidden bg-slate-50 border border-slate-100 relative">
        {medicine.imageUrl ? (
          <img src={medicine.imageUrl} alt={medicine.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center opacity-30">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.673.337a2 2 0 01-1.783 0l-.673-.337a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547l-.311.466V19a2 2 0 002 2h14a2 2 0 002-2v-3.106l-.311-.466z" /></svg>
             <span className="text-[10px] font-bold uppercase">No Image</span>
          </div>
        )}
      </div>

      <div className="flex-1">
        <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded mb-2 inline-block">
          {medicine.category}
        </span>
        <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
          {medicine.name}
        </h3>
        <p className="text-xs font-bold text-slate-400 uppercase mb-2">উপযোগ (Uses)</p>
        <p className="text-sm font-medium text-slate-600 line-clamp-2">
          {medicine.indication}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
        <div className="flex -space-x-1">
           {medicine.brands.slice(0, 3).map((b, i) => (
             <div key={i} className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-bold text-slate-500 shadow-sm">
               {b[0]}
             </div>
           ))}
        </div>
        <div className="text-[10px] font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
          DETAILS
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
        </div>
      </div>
    </div>
  );
};

export default MedicineCard;
