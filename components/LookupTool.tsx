
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { MEDICINE_DATA } from '../constants';
import { Medicine } from '../types';

const LookupTool: React.FC = () => {
  const [searchType, setSearchType] = useState<'drug' | 'disease'>('drug');
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return MEDICINE_DATA.filter(med => {
      if (searchType === 'drug') {
        return med.name.toLowerCase().includes(q) || med.brands.some(b => b.toLowerCase().includes(q));
      } else {
        return med.indication.toLowerCase().includes(q) || med.category.toLowerCase().includes(q);
      }
    });
  }, [query, searchType]);

  const suggestions = useMemo(() => {
    if (query.length < 2) return [];
    const q = query.toLowerCase();
    if (searchType === 'drug') {
      const names = MEDICINE_DATA.map(m => m.name);
      const brands = MEDICINE_DATA.flatMap(m => m.brands);
      return Array.from(new Set([...names, ...brands]))
        .filter(s => s.toLowerCase().startsWith(q))
        .slice(0, 5);
    } else {
      const indications = MEDICINE_DATA.map(m => m.indication.split(',')[0].trim());
      return Array.from(new Set(indications))
        .filter(s => s.toLowerCase().includes(q))
        .slice(0, 5);
    }
  }, [query, searchType]);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden" ref={wrapperRef}>
      <div className="bg-indigo-900 p-6 text-white">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-300" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
          Smart Lookup Engine
        </h3>
        <div className="flex gap-2 p-1 bg-indigo-950/50 rounded-xl mb-4">
          <button 
            onClick={() => { setSearchType('drug'); setQuery(''); }}
            className={`flex-1 py-2 text-xs font-black rounded-lg transition-all ${searchType === 'drug' ? 'bg-indigo-500 text-white shadow-lg' : 'text-indigo-300 hover:text-white'}`}
          >
            By Drug
          </button>
          <button 
            onClick={() => { setSearchType('disease'); setQuery(''); }}
            className={`flex-1 py-2 text-xs font-black rounded-md transition-all ${searchType === 'disease' ? 'bg-indigo-500 text-white shadow-lg' : 'text-indigo-300 hover:text-white'}`}
          >
            By Disease
          </button>
        </div>
        
        <div className="relative">
          <input 
            type="text"
            inputMode="search"
            value={query}
            onFocus={() => setShowSuggestions(true)}
            onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }}
            placeholder={searchType === 'drug' ? "Ex: Paracetamol..." : "Ex: Bukhaar, Gas..."}
            className="w-full bg-indigo-950 border-none rounded-xl px-4 py-3 text-base focus:ring-2 focus:ring-indigo-400 outline-none placeholder-indigo-700 font-bold text-white transition-all"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden ring-1 ring-slate-200">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => { setQuery(s); setShowSuggestions(false); }}
                  className="w-full text-left px-5 py-3 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 font-bold border-b border-slate-50 last:border-none transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 h-[400px] overflow-y-auto bg-slate-50">
        {results.length > 0 ? (
          <div className="space-y-3">
            {results.map(med => (
              <div key={med.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-indigo-700 text-lg">{med.name}</h4>
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded uppercase tracking-widest border border-indigo-100">
                    {med.category}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                  <div className="p-2 rounded-lg bg-slate-50/50">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">Main Use (उपयोग)</p>
                    <p className="text-sm font-semibold text-slate-700">{med.indication}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50/50">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">Market Names (Brand)</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {med.brands.map(brand => (
                        <span key={brand} className="text-[10px] px-2 py-0.5 bg-white text-slate-600 rounded border border-slate-200 font-bold">
                          {brand}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-10 text-center">
            <p className="text-sm font-bold uppercase tracking-widest opacity-40">Enter search term</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LookupTool;
