
import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Medicine } from '../types';
import { MEDICINE_DATA } from '../constants';
import { generateMedicineImage, generateClinicalMetadata } from '../services/gemini';

interface AdminDashboardProps {
  onClose: () => void;
  onLogout: () => void;
}

// Helper to compress image to fit in Firestore (Max 1MB doc limit)
const compressBase64 = (base64: string, maxWidth = 600): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      // Convert to JPEG with 0.6 quality to drastically reduce size
      resolve(canvas.toDataURL('image/jpeg', 0.6)); 
    };
    img.onerror = () => {
      resolve(base64); // Fallback to original if fail
    };
  });
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose, onLogout }) => {
  const [dbMedicines, setDbMedicines] = useState<Medicine[]>([]);
  const [view, setView] = useState<'inventory' | 'forge'>('inventory');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Forge State
  const [formData, setFormData] = useState<Partial<Medicine>>({
    name: '',
    category: '',
    indication: '',
    mechanism: '',
    brands: [],
    imageUrl: '',
    videoUrl: ''
  });
  const [brandInput, setBrandInput] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'medicines'), (snap) => {
      setDbMedicines(snap.docs.map(d => ({ ...d.data(), id: d.id } as Medicine)));
    }, (err) => {
      console.error("Firestore Permission Error:", err);
    });
    return () => unsub();
  }, []);

  const allMedicines = useMemo(() => {
    const merged = [...MEDICINE_DATA];
    dbMedicines.forEach(dbMed => {
      const idx = merged.findIndex(m => m.name.toLowerCase() === dbMed.name.toLowerCase());
      if (idx !== -1) merged[idx] = dbMed;
      else merged.push(dbMed);
    });
    return merged.filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [dbMedicines, searchQuery]);

  const handleEdit = (med: Medicine) => {
    setEditingId(med.id);
    setFormData(med);
    setBrandInput(med.brands.join(', '));
    setView('forge');
  };

  const handleForgeAI = async () => {
    if (!formData.name) return alert("Enter Molecule Name (Drug Name) first.");
    setIsAiLoading(true);
    try {
      const metadata = await generateClinicalMetadata(formData.name);
      if (metadata) {
        setFormData(prev => ({ ...prev, ...metadata }));
        setBrandInput(metadata.brands.join(', '));
      }
    } catch(e) {
      console.error(e);
      alert("AI Metadata generation failed.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleForgeImage = async () => {
    if (!formData.name) return alert("Enter Molecule Name first.");
    setIsAiLoading(true);
    try {
      const rawImgUrl = await generateMedicineImage(formData.name);
      if (rawImgUrl) {
        // CRITICAL FIX: Compress image before saving state
        const compressedUrl = await compressBase64(rawImgUrl);
        setFormData(prev => ({ ...prev, imageUrl: compressedUrl }));
      }
    } catch(e) {
      console.error(e);
      alert("AI Image generation failed.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.category) return alert("Name and Category are required.");
    
    setIsAiLoading(true);
    try {
      const brands = brandInput.split(',').map(s => s.trim()).filter(s => s);
      const finalData = { ...formData, brands, id: editingId || `med_${Date.now()}` };
      
      // Calculate estimated size just for debugging
      const size = new Blob([JSON.stringify(finalData)]).size;
      if (size > 1000000) {
        throw new Error("Data too large for database (Image is too heavy).");
      }

      await setDoc(doc(db, 'medicines', finalData.id), finalData);
      
      setView('inventory');
      setEditingId(null);
      // Reset form
      setFormData({ name: '', category: '', indication: '', mechanism: '', brands: [], imageUrl: '', videoUrl: '' });
      setBrandInput('');
    } catch (err: any) {
      console.error("Save Error:", err);
      alert(`Save Failed: ${err.message || "Database Error"}`);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Purge record from Nexus Core?")) {
      await deleteDoc(doc(db, 'medicines', id));
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#020617] text-slate-200 flex flex-col font-pro animate-reveal overflow-hidden">
      {/* Nexus Command Bar */}
      <header className="h-24 bg-slate-900/80 border-b border-white/5 flex items-center justify-between px-12 backdrop-blur-3xl shrink-0">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.673.337a2 2 0 01-1.783 0l-.673-.337a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547l-.311.466V19a2 2 0 002 2h14a2 2 0 002-2v-3.106l-.311-.466z" />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter uppercase text-white">Nexus Command Station</h1>
            <p className="text-[10px] font-black text-emerald-500 tracking-[0.4em] uppercase">Core Database Administration</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
           <nav className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10">
              <button onClick={() => setView('inventory')} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'inventory' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}>Inventory</button>
              <button onClick={() => { setEditingId(null); setView('forge'); }} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'forge' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}>The Forge</button>
           </nav>
           <div className="w-[1px] h-10 bg-white/10"></div>
           <button onClick={onLogout} className="px-6 py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all">Sign Out</button>
           <button onClick={onClose} className="p-4 bg-white/5 border border-white/10 rounded-2xl text-slate-400 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
           </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Metrics */}
        <aside className="w-80 border-r border-white/5 p-10 flex flex-col gap-10 bg-slate-950/30 shrink-0">
           <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Monograph Count</p>
              <p className="text-5xl font-black text-white">{allMedicines.length}</p>
           </div>
           
           <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Simulation Sync</p>
              <div className="flex items-center gap-3">
                 <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                 <p className="text-sm font-black text-slate-400 uppercase tracking-tight">V5.1 Engine Online</p>
              </div>
           </div>

           <div className="mt-auto p-8 bg-blue-600/10 border border-blue-500/20 rounded-[2.5rem] space-y-4">
              <div className="flex items-center gap-3">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                 </svg>
                 <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">AI Intelligence</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">Forge uses Gemini Flash Image for ultra-detailed molecular photography and Gemini Pro for scientific monograph generation.</p>
           </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 overflow-y-auto no-scrollbar bg-black/50 p-12">
           {view === 'inventory' ? (
             <div className="max-w-7xl mx-auto space-y-12">
                <div className="flex justify-between items-end">
                   <div>
                      <h2 className="text-5xl font-black text-white tracking-tighter uppercase">Clinical Inventory</h2>
                      <p className="text-slate-500 text-lg mt-2">Manage, audit and override clinical monographs across the Nexus network.</p>
                   </div>
                   <div className="flex gap-4">
                      <input type="text" placeholder="Search Inventory..." className="bg-white/5 border border-white/10 rounded-2xl px-8 py-4 text-sm font-bold focus:border-blue-500 outline-none w-80" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                      <button onClick={() => { setEditingId(null); setView('forge'); }} className="bg-white text-black px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all shadow-2xl">Forge New Drug</button>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                   {allMedicines.map(med => (
                     <div key={med.id} className="group bg-slate-900/40 border border-white/5 p-8 rounded-[3rem] hover:border-blue-500/30 transition-all hover:bg-slate-900/60 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 flex gap-2 z-10">
                           <button onClick={() => handleEdit(med)} className="p-3 bg-blue-500/10 text-blue-500 rounded-xl hover:bg-blue-600 hover:text-white transition-all">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                           </button>
                           {dbMedicines.some(d => d.id === med.id) && (
                             <button onClick={() => handleDelete(med.id)} className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                             </button>
                           )}
                        </div>
                        <div className="w-20 h-20 bg-black/40 rounded-3xl overflow-hidden border border-white/10 mb-8 relative">
                           {med.imageUrl ? (
                             <img src={med.imageUrl} className="w-full h-full object-cover" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center text-slate-700">
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                             </div>
                           )}
                        </div>
                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-1">{med.category}</span>
                        <h3 className="text-3xl font-black text-white tracking-tighter mb-4">{med.name}</h3>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-2">{med.indication}</p>
                        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                           <div className="flex gap-1">
                              {med.brands.slice(0, 3).map(b => <span key={b} className="px-3 py-1 bg-white/5 rounded-lg text-[8px] font-black text-slate-500 border border-white/5">{b}</span>)}
                           </div>
                           {dbMedicines.some(d => d.name.toLowerCase() === med.name.toLowerCase()) && <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">Active Override</span>}
                        </div>
                     </div>
                   ))}
                </div>
             </div>
           ) : (
             <div className="max-w-4xl mx-auto space-y-12">
                <div className="flex justify-between items-start">
                   <div>
                      <h2 className="text-5xl font-black text-white tracking-tighter uppercase">{editingId ? 'Modify Record' : 'Nexus Forge'}</h2>
                      <p className="text-slate-500 text-lg mt-2">Create clinical assets with AI precision and open-source data sync.</p>
                   </div>
                   <button onClick={() => setView('inventory')} className="text-slate-500 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                      Back to Inventory
                   </button>
                </div>

                <div className="bg-slate-900/50 border border-white/5 p-12 rounded-[4rem] space-y-12 shadow-2xl">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-4">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Molecule Name</label>
                         <div className="flex gap-3">
                            <input className="flex-1 px-8 py-6 bg-black/40 border border-white/10 rounded-[2rem] text-white font-black focus:border-blue-500 outline-none transition-all" 
                              value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ex: Metformin" />
                            <button onClick={handleForgeAI} disabled={isAiLoading} className="px-8 bg-blue-600 rounded-[2rem] hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center group">
                               <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 text-white ${isAiLoading ? 'animate-spin' : 'group-hover:rotate-12'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            </button>
                         </div>
                      </div>
                      <div className="space-y-4">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Pharmacological Class</label>
                         <input className="w-full px-8 py-6 bg-black/40 border border-white/10 rounded-[2rem] text-white font-black focus:border-blue-500 outline-none" 
                           value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="Ex: Biguanide" />
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Clinical Indications (Uses)</label>
                      <input className="w-full px-8 py-6 bg-black/40 border border-white/10 rounded-[2rem] text-white font-bold focus:border-blue-500 outline-none" 
                        value={formData.indication} onChange={e => setFormData({...formData, indication: e.target.value})} placeholder="What conditions does it treat?" />
                   </div>

                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Molecular Mechanism of Action</label>
                      <textarea className="w-full px-8 py-8 bg-black/40 border border-white/10 rounded-[3rem] text-white font-medium focus:border-blue-500 outline-none h-40 resize-none leading-relaxed" 
                        value={formData.mechanism} onChange={e => setFormData({...formData, mechanism: e.target.value})} placeholder="Describe cellular pathway..." />
                   </div>

                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Global Trade Brands</label>
                      <input className="w-full px-8 py-6 bg-black/40 border border-white/10 rounded-[2rem] text-white font-bold focus:border-blue-500 outline-none" 
                        value={brandInput} onChange={e => setBrandInput(e.target.value)} placeholder="Comma separated list..." />
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-6">
                         <div className="flex justify-between items-center px-2">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Identity Asset (Image)</label>
                           <button onClick={handleForgeImage} disabled={isAiLoading} className="text-[9px] font-black text-blue-500 uppercase tracking-widest hover:text-white transition-all flex items-center gap-2">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                              AI Regenerate
                           </button>
                         </div>
                         <div className="aspect-square bg-black/60 rounded-[3.5rem] border-2 border-dashed border-white/5 flex items-center justify-center relative overflow-hidden group">
                            {formData.imageUrl ? <img src={formData.imageUrl} className="w-full h-full object-cover" /> : <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">No Visual Asset</p>}
                            <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center p-8 text-center space-y-4">
                               <p className="text-[10px] font-black text-white uppercase tracking-widest">Update Image URL</p>
                               <input type="text" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-xs text-white" value={formData.imageUrl || ''} onChange={e => setFormData({...formData, imageUrl: e.target.value})} placeholder="Paste Asset Link..." />
                            </div>
                         </div>
                      </div>
                      
                      <div className="space-y-6">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1 px-2">Knowledge Core Sync</label>
                         <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => window.open(`https://pubchem.ncbi.nlm.nih.gov/#query=${formData.name}`, '_blank')} className="p-8 bg-white/5 border border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center gap-3 hover:bg-white/10 transition-all group">
                               <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l4.879-4.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242z" /></svg>
                               </div>
                               <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest group-hover:text-white">PubChem</span>
                            </button>
                            <button onClick={() => window.open(`https://en.wikipedia.org/wiki/${formData.name}`, '_blank')} className="p-8 bg-white/5 border border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center gap-3 hover:bg-white/10 transition-all group">
                               <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">
                                  <span className="font-black text-lg">W</span>
                               </div>
                               <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest group-hover:text-white">Wikipedia</span>
                            </button>
                            <button onClick={() => window.open(`https://www.google.com/search?q=${formData.name}+mechanism+of+action`, '_blank')} className="col-span-2 p-6 bg-white/5 border border-white/5 rounded-[2rem] flex items-center justify-center gap-4 hover:bg-white/10 transition-all group">
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] group-hover:text-white">Deep Google Research</span>
                            </button>
                         </div>
                      </div>
                   </div>

                   <button onClick={handleSave} disabled={isAiLoading} className="w-full py-8 bg-blue-600 text-white rounded-[3rem] font-black text-xs uppercase tracking-[0.6em] shadow-[0_0_60px_rgba(37,99,235,0.4)] hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50">
                      {isAiLoading ? 'Syncing with Nexus Core...' : editingId ? 'Update Clinical Protocol' : 'Deploy Global Asset'}
                   </button>
                </div>
             </div>
           )}
        </main>
      </div>

      <footer className="h-14 bg-slate-950 border-t border-white/5 flex items-center justify-center shrink-0">
         <p className="text-[9px] text-slate-800 font-black font-mono tracking-[1em] uppercase">Security Level: Grade A Administrator Privileges Enabled</p>
      </footer>
    </div>
  );
};

export default AdminDashboard;
