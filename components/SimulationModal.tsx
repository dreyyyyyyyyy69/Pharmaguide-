
import React, { useState, useEffect } from 'react';
import { Medicine } from '../types';

interface SimulationModalProps {
  medicine: Medicine;
  type: '3d' | 'mechanism';
  onClose: () => void;
}

const SimulationModal: React.FC<SimulationModalProps> = ({ medicine, type, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(0);

  const simulationNarrative = [
    { label: "Absorption Phase", text: "Medicine is dissolving and entering the portal circulation system." },
    { label: "Target Detection", text: `The ${medicine.category} molecules are identifying the cell receptors.` },
    { label: "Molecular Interaction", text: `Binding complete. Effect: ${medicine.mechanism}` },
    { label: "Cellular Response", text: "Inflammation or pain signals are being systematically neutralized." },
    { label: "System Recovery", text: "Homeostasis is being restored across the affected organ systems." }
  ];

  useEffect(() => {
    if (type === 'mechanism') {
      const interval = setInterval(() => {
        setActiveStep(s => (s + 1) % simulationNarrative.length);
      }, 4500);
      return () => clearInterval(interval);
    }
  }, [type]);

  const getHighlightOrgan = () => {
    const ind = medicine.indication.toLowerCase();
    const cat = medicine.category.toLowerCase();
    if (ind.includes('fever') || ind.includes('headache') || cat.includes('nsaid')) return 'BRAIN';
    if (ind.includes('cough') || ind.includes('asthma')) return 'LUNGS';
    if (ind.includes('bp') || ind.includes('heart') || cat.includes('beta blocker')) return 'HEART';
    if (ind.includes('gas') || ind.includes('acidity')) return 'STOMACH';
    if (ind.includes('diabetes') || ind.includes('sugar')) return 'LIVER';
    return 'SYSTEMIC';
  };

  const highlightedOrgan = getHighlightOrgan();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/95 backdrop-blur-3xl animate-reveal">
      <div className="relative w-full max-w-7xl bg-[#020617] rounded-[4rem] border border-white/10 shadow-[0_0_100px_rgba(59,130,246,0.15)] overflow-hidden flex flex-col h-[90vh]">
        <div className="p-8 border-b border-white/5 bg-white/5 flex justify-between items-center px-12">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-2xl">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
            <div>
              <p className="text-blue-500 text-[10px] font-black uppercase tracking-[0.5em] mb-1">Interactive Diagnostic Lab</p>
              <h2 className="text-5xl font-black text-white tracking-tighter uppercase font-pro">{medicine.name}</h2>
            </div>
          </div>
          <button onClick={onClose} className="px-8 py-5 bg-white/5 hover:bg-white/10 text-white rounded-2xl transition-all border border-white/10 font-black text-xs uppercase tracking-widest flex items-center gap-3">TERMINATE LAB</button>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row">
          {type === '3d' ? (
            <div className="flex-1 relative bg-black/40">
               <iframe src={`https://pubchem.ncbi.nlm.nih.gov/compound/${medicine.name.toLowerCase()}#section=3D-Conformer&embed=true`} className="w-full h-full border-none grayscale-[0.3] contrast-[1.1]" onLoad={() => setLoading(false)} />
            </div>
          ) : (
            <>
              <div className="flex-1 p-12 flex items-center justify-center relative bg-black">
                {medicine.videoUrl ? (
                  <video src={medicine.videoUrl} autoPlay loop muted className="w-full h-full object-cover opacity-80 rounded-[3rem]" />
                ) : (
                  <div className="relative w-[400px] h-[600px] flex items-center justify-center">
                    <svg viewBox="0 0 200 500" className="w-full h-full text-slate-700">
                      <circle cx="100" cy="50" r="30" fill="currentColor" className={highlightedOrgan === 'BRAIN' ? 'text-blue-500 organ-pulse' : ''} />
                      <rect x="70" y="90" width="60" height="150" rx="20" fill="currentColor" />
                      <circle cx="90" cy="130" r="12" fill={highlightedOrgan === 'HEART' ? '#3b82f6' : 'rgba(255,255,255,0.1)'} className={highlightedOrgan === 'HEART' ? 'organ-pulse' : ''} />
                      <ellipse cx="100" cy="180" rx="25" ry="15" fill={highlightedOrgan === 'STOMACH' ? '#3b82f6' : 'rgba(255,255,255,0.1)'} className={highlightedOrgan === 'STOMACH' ? 'organ-pulse' : ''} />
                      <rect x="75" y="110" width="15" height="40" rx="5" fill={highlightedOrgan === 'LUNGS' ? '#3b82f6' : 'rgba(255,255,255,0.1)'} className={highlightedOrgan === 'LUNGS' ? 'organ-pulse' : ''} />
                      <rect x="110" y="110" width="15" height="40" rx="5" fill={highlightedOrgan === 'LUNGS' ? '#3b82f6' : 'rgba(255,255,255,0.1)'} className={highlightedOrgan === 'LUNGS' ? 'organ-pulse' : ''} />
                    </svg>
                  </div>
                )}
              </div>
              {/* ... Logic Narrative Panel same as before ... */}
            </>
          )}
        </div>
        {/* ... System Credits same as before ... */}
      </div>
    </div>
  );
};

export default SimulationModal;
