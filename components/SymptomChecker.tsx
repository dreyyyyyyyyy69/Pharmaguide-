
import React, { useState, useRef, useEffect } from 'react';
import { askPharmacologyAssistant } from '../services/gemini';
import { ChatMessage } from '../types';
import { Content } from '@google/genai';

interface UserProfile {
  name: string;
  age: string;
}

interface PersonalMessage extends ChatMessage {
  summary?: string;
  details?: string;
  isDetailedView?: boolean;
}

const SymptomChecker: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tempName, setTempName] = useState('');
  const [tempAge, setTempAge] = useState('');
  
  const [messages, setMessages] = useState<PersonalMessage[]>([
    { 
      role: 'assistant', 
      content: "Welcome to the Nexus Health Lab. To begin clinical diagnostics, please initialize your profile." 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim() && tempAge.trim()) {
      setProfile({ name: tempName, age: tempAge });
      setMessages(prev => [
        ...prev,
        { role: 'user', content: `Profile Initialized: ${tempName}, Age ${tempAge}.` },
        { role: 'assistant', content: `System ready, ${tempName}. Please describe your symptoms for real-time analysis.` }
      ]);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: PersonalMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const history: Content[] = messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    const prompt = `Analyze: ${input}. Profile: ${profile?.name}, ${profile?.age}. 
    Return a split response: Summary (Attractive) ---DETAILS--- Clinical Breakdown.`;

    const responseText = await askPharmacologyAssistant(prompt, history);
    
    if (responseText) {
      const parts = responseText.split('---DETAILS---');
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: responseText, 
        summary: parts[0]?.trim(), 
        details: parts[1]?.trim() || "Full data pending...",
        isDetailedView: false 
      }]);
    }
    setIsLoading(false);
  };

  if (!profile) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-3xl rounded-[3rem] border border-white/10 p-12 flex flex-col items-center text-center animate-reveal glow-border">
        <div className="w-24 h-24 bg-blue-600/10 rounded-[2rem] flex items-center justify-center mb-8 border border-blue-500/20 shadow-inner">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-4xl font-black text-white mb-4 tracking-tighter font-pro">Health Lab Access</h2>
        <p className="text-sm text-slate-500 mb-10 font-medium uppercase tracking-widest">Initialization Required</p>
        
        <form onSubmit={handleProfileSubmit} className="w-full max-w-sm space-y-6">
          <div className="text-left space-y-2">
            <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest ml-1">Subject Name</label>
            <input 
              type="text" required value={tempName}
              onChange={e => setTempName(e.target.value)}
              placeholder="Ex: Rajesh Kumar"
              className="w-full px-6 py-5 bg-black/40 border border-white/10 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-white placeholder:text-slate-700"
            />
          </div>
          <div className="text-left space-y-2">
            <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest ml-1">Subject Age</label>
            <input 
              type="number" required value={tempAge}
              onChange={e => setTempAge(e.target.value)}
              placeholder="Ex: 25"
              className="w-full px-6 py-5 bg-black/40 border border-white/10 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-white placeholder:text-slate-700"
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black shadow-2xl hover:bg-blue-700 transition-all uppercase tracking-widest text-xs">
            Begin Diagnostics
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/50 backdrop-blur-3xl rounded-[3rem] border border-white/10 overflow-hidden flex flex-col h-[750px] shadow-2xl glow-border">
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-8 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h3 className="font-black text-2xl tracking-tighter font-pro leading-none">AI Health Nexus</h3>
            <p className="text-[10px] text-blue-200 uppercase tracking-[0.4em] font-black mt-2">Active Clinical Session</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black opacity-60 uppercase tracking-widest">{profile.name}</p>
          <p className="text-sm font-black">{profile.age} YRS</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-10 space-y-10 bg-black/20 no-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-reveal`}>
            <div className={`max-w-[90%] p-8 rounded-[2.5rem] shadow-2xl ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none font-bold' 
                : 'bg-slate-900 border border-white/5 text-slate-300 rounded-tl-none'
            }`}>
              {m.role === 'assistant' && m.summary ? (
                <div className="space-y-6">
                  <div className="bg-white/5 border border-white/5 p-8 rounded-[2rem]">
                    <span className="text-[9px] bg-blue-600 text-white px-3 py-1 rounded-full font-black uppercase tracking-widest mb-6 inline-block">Analysis Result</span>
                    <div className="text-lg font-bold text-white leading-relaxed tracking-tight">
                      {m.isDetailedView ? <div className="text-sm font-medium leading-loose text-slate-300">{m.details}</div> : m.summary}
                    </div>
                  </div>
                  <button onClick={() => setMessages(prev => prev.map((msg, idx) => idx === i ? {...msg, isDetailedView: !msg.isDetailedView} : msg))}
                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest border border-white/10 transition-all">
                    {m.isDetailedView ? 'Hide Clinical Data' : 'View Full Clinical Data'}
                  </button>
                </div>
              ) : <div className="leading-loose text-sm font-medium">{m.content}</div>}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-900 border border-white/5 p-6 rounded-[2rem] flex gap-3 items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] ml-2">Mapping Biological Response...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-8 bg-slate-950 border-t border-white/5 shrink-0">
        <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="flex gap-4">
          <input 
            type="text" value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Input symptoms or physiological markers..."
            className="flex-1 px-8 py-6 bg-white/5 border border-white/5 rounded-3xl text-lg font-bold text-white focus:bg-white/10 outline-none transition-all placeholder:text-slate-700"
          />
          <button type="submit" disabled={isLoading} className="p-6 bg-blue-600 text-white rounded-3xl hover:bg-blue-700 shadow-2xl active:scale-90 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default SymptomChecker;
