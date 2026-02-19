
import React, { useState, useMemo, useEffect } from 'react';
import { MEDICINE_DATA } from './constants';
import { Medicine } from './types';
import MedicineCard from './components/MedicineCard';
import ChatInterface from './components/ChatInterface';
import LookupTool from './components/LookupTool';
import SymptomChecker from './components/SymptomChecker';
import MedicineDossier from './components/MedicineDossier';
import AdminDashboard from './components/AdminDashboard';
import AuthScreen from './components/AuthScreen';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut, getAuth } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
// Fixed import path from geminology to gemini
import { askPharmacologyAssistant } from './services/gemini';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<'directory' | 'search' | 'lab'>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [medDetails, setMedDetails] = useState<string | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [dynamicMedicines, setDynamicMedicines] = useState<Medicine[]>([]);

  // REAL AUTH LISTENER - Absolute Source of Truth
  useEffect(() => {
    const authInstance = getAuth();
    const unsub = onAuthStateChanged(authInstance, (firebaseUser) => {
      console.log("Auth State Changed:", firebaseUser ? "User Logged In" : "User Logged Out");
      if (firebaseUser) {
        setUser(firebaseUser);
        // Admin check based on email or previous session flag
        const adminFlag = localStorage.getItem('nexus_admin_session');
        setIsAdmin(adminFlag === 'true' || firebaseUser.email === 'admin@medical.db' || firebaseUser.email === 'desklime@gmail.com');
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Real-time Database Sync
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, 'medicines'), (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Medicine));
      setDynamicMedicines(docs);
    });
    return () => unsub();
  }, [user]);

  // Fixed the truncated allMedicines useMemo hook and added missing logic
  const allMedicines = useMemo(() => {
    const merged = [...MEDICINE_DATA];
    dynamicMedicines.forEach(dm => {
      const existingIdx = merged.findIndex(m => m.name.toLowerCase() === dm.name.toLowerCase());
      if (existingIdx !== -1) merged[existingIdx] = dm;
      else merged.push(dm);
    });
    return merged;
  }, [dynamicMedicines]);

  // Filter medicines based on search query
  const filteredMedicines = useMemo(() => {
    return allMedicines.filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.indication.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [allMedicines, searchQuery]);

  // Handler for selecting a medicine and fetching clinical details from Gemini
  const handleSelectMedicine = async (med: Medicine) => {
    setSelectedMedicine(med);
    setIsLoadingDetails(true);
    const details = await askPharmacologyAssistant(`Give me a detailed clinical monograph for the drug ${med.name}. Focus on pharmacokinetics, side effects, and precautions. Format with ### sections.`);
    setMedDetails(details || "Clinical data unavailable.");
    setIsLoadingDetails(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('nexus_admin_session');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {showAdmin && isAdmin && <AdminDashboard onClose={() => setShowAdmin(false)} onLogout={handleLogout} />}
      
      {selectedMedicine && (
        <MedicineDossier 
          medicine={selectedMedicine} 
          details={medDetails} 
          isLoading={isLoadingDetails} 
          onClose={() => { setSelectedMedicine(null); setMedDetails(null); }}
          onSimulate={() => {}} 
        />
      )}

      {/* Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-200">N</div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tighter uppercase">Nexus Pharma</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Medical Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button 
                onClick={() => setActiveTab('directory')}
                className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'directory' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Directory
              </button>
              <button 
                onClick={() => setActiveTab('search')}
                className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'search' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Search
              </button>
              <button 
                onClick={() => setActiveTab('lab')}
                className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'lab' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Health Lab
              </button>
            </div>

            <div className="flex items-center gap-3">
              {isAdmin && (
                <button 
                  onClick={() => setShowAdmin(true)}
                  className="p-2 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl hover:bg-emerald-100 transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </button>
              )}
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        {activeTab === 'directory' && (
          <div className="space-y-10 animate-reveal">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Directory</h2>
                <p className="text-slate-500 font-medium">Browse verified pharmacological monographs.</p>
              </div>
              <div className="relative group w-full md:w-96">
                <input 
                  type="text"
                  placeholder="Filter by name, class or use..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-700"
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute right-6 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredMedicines.map(med => (
                <MedicineCard key={med.id} medicine={med} onSelect={handleSelectMedicine} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'search' && (
          <div className="max-w-2xl mx-auto animate-reveal">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mb-2">Smart Search</h2>
              <p className="text-slate-500 font-medium">Advanced lookup engine for drugs and diseases.</p>
            </div>
            <LookupTool />
          </div>
        )}

        {activeTab === 'lab' && (
          <div className="max-w-4xl mx-auto animate-reveal">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mb-2">Clinical Lab</h2>
              <p className="text-slate-500 font-medium">AI-driven symptom analysis and physiological mapping.</p>
            </div>
            <SymptomChecker />
          </div>
        )}
      </main>

      {/* Floating Chat Assistant */}
      <div className="fixed bottom-10 right-10 z-50 group">
        <div className="absolute bottom-full right-0 mb-6 w-96 scale-0 group-hover:scale-100 origin-bottom-right transition-all duration-300">
          <ChatInterface />
        </div>
        <button className="w-16 h-16 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-blue-400/40 hover:scale-110 active:scale-95 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </button>
      </div>
    </div>
  );
};

// Added missing default export to fix the index.tsx error
export default App;
