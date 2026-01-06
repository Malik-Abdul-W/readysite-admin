
import React, { useState, useEffect } from 'react';
import { 
  Mail, Phone, ExternalLink, Trash2, Calendar, Search, 
  MessageSquare, Sparkles, Wand2, Loader2, Send, 
  Globe, ChevronLeft, ChevronRight, CheckSquare, Square, Trash
} from 'lucide-react';
import { Inquiry } from '../types';
import { GoogleGenAI } from "@google/genai";

const Inquiries: React.FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [aiReply, setAiReply] = useState<string>('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isMobileDetail, setIsMobileDetail] = useState(false);

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadInquiries = () => {
      const existing = JSON.parse(localStorage.getItem('inquiries') || '[]');
      setInquiries(existing);
    };
    loadInquiries();
  }, []);

  const saveToStorage = (updated: Inquiry[]) => {
    localStorage.setItem('inquiries', JSON.stringify(updated));
    setInquiries(updated);
  };

  const handleDelete = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (window.confirm('Wipe this lead from CRM?')) {
      const updated = inquiries.filter(i => i.id !== id);
      saveToStorage(updated);
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(null);
        setIsMobileDetail(false);
      }
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Wipe ${selectedIds.size} leads permanently?`)) {
      const updated = inquiries.filter(i => !selectedIds.has(i.id));
      saveToStorage(updated);
      setSelectedIds(new Set());
      if (selectedInquiry && selectedIds.has(selectedInquiry.id)) {
        setSelectedInquiry(null);
        setIsMobileDetail(false);
      }
    }
  };

  const toggleSelection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const selectAll = () => {
    if (selectedIds.size === filteredInquiries.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredInquiries.map(i => i.id)));
    }
  };

  const generateSmartReply = async () => {
    if (!selectedInquiry) return;
    setIsAiGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Act as a high-end marketplace broker.
        Buyer: ${selectedInquiry.name}
        Interest: ${selectedInquiry.websiteTitle || 'General'}
        Message: "${selectedInquiry.message}"
        Draft a professional, 100-word negotiation reply.`;
        
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiReply(response.text || '');
    } catch (e) {
      console.error(e);
      setAiReply("Error generating response. Please try manually drafting.");
    } finally {
      setIsAiGenerating(false);
    }
  };

  const filteredInquiries = inquiries.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (i.websiteTitle || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-180px)] lg:h-full flex flex-col gap-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Deal Flow</h1>
          <p className="text-slate-500 font-medium">Coordinate high-value sales leads.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search leads..."
            className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 flex gap-6 min-h-0 relative">
        {/* Lead Sidebar */}
        <div className={`
          flex-1 lg:w-[400px] lg:flex-none bg-white rounded-[2.5rem] border border-slate-100 flex flex-col overflow-hidden shadow-sm transition-all duration-500
          ${isMobileDetail ? 'hidden lg:flex' : 'flex'}
        `}>
          <div className="px-6 py-4 border-b bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={selectAll}
                className="text-slate-400 hover:text-indigo-600 transition-colors"
              >
                {selectedIds.size > 0 && selectedIds.size === filteredInquiries.length ? <CheckSquare size={18} /> : <Square size={18} />}
              </button>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Leads Inbox</span>
            </div>
            <div className="flex items-center gap-2">
               {selectedIds.size > 0 && (
                 <button onClick={handleBulkDelete} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                   <Trash2 size={16} />
                 </button>
               )}
               <span className="bg-indigo-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full">{filteredInquiries.length}</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {filteredInquiries.length > 0 ? filteredInquiries.map((inquiry) => (
              <div 
                key={inquiry.id}
                onClick={() => { setSelectedInquiry(inquiry); setAiReply(''); setIsMobileDetail(true); }}
                className={`w-full group relative p-6 border-b transition-all flex flex-col gap-2 cursor-pointer ${
                  selectedInquiry?.id === inquiry.id ? 'bg-indigo-50/40 border-l-4 border-l-indigo-600' : 'hover:bg-slate-50 border-l-4 border-l-transparent'
                }`}
              >
                <button 
                  onClick={(e) => toggleSelection(inquiry.id, e)}
                  className={`absolute top-6 left-2 -translate-x-full group-hover:translate-x-0 transition-transform p-1 rounded-md ${
                    selectedIds.has(inquiry.id) ? 'text-indigo-600 opacity-100 translate-x-0' : 'text-slate-300 opacity-0'
                  }`}
                >
                  {selectedIds.has(inquiry.id) ? <CheckSquare size={16} /> : <Square size={16} />}
                </button>

                <div className="flex justify-between items-start">
                  <span className="font-black text-slate-900 text-base line-clamp-1">{inquiry.name}</span>
                  <span className="text-[8px] font-bold text-slate-400 uppercase">{new Date(inquiry.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] text-indigo-600 font-black uppercase tracking-widest">
                  <Globe size={12} strokeWidth={3} /> {inquiry.websiteTitle || 'General Interest'}
                </div>
                <p className="text-xs text-slate-500 line-clamp-1 font-medium">{inquiry.message}</p>
              </div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center p-10 text-center text-slate-300">
                <Mail size={40} className="mb-4 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">Zero leads found</p>
              </div>
            )}
          </div>
        </div>

        {/* Lead Context / Detail */}
        <div className={`
          flex-1 bg-white rounded-[2.5rem] border border-slate-100 flex flex-col overflow-hidden shadow-sm
          ${isMobileDetail ? 'flex' : 'hidden lg:flex'}
        `}>
          {selectedInquiry ? (
            <div className="h-full flex flex-col">
              <div className="p-6 lg:p-8 border-b flex items-center justify-between sticky top-0 bg-white z-10">
                <div className="flex items-center gap-4">
                  <button onClick={() => setIsMobileDetail(false)} className="lg:hidden p-2 text-slate-400 hover:bg-slate-50 rounded-xl transition-all"><ChevronLeft /></button>
                  <div className="h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-slate-200">
                    {selectedInquiry.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-xl tracking-tight leading-none">{selectedInquiry.name}</h3>
                    <p className="text-indigo-600 font-bold text-xs mt-1.5 flex items-center gap-1"><Mail size={12}/> {selectedInquiry.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleDelete(selectedInquiry.id)} className="h-11 w-11 flex items-center justify-center text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"><Trash2 size={20} /></button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-10 custom-scrollbar">
                <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 relative group">
                  <div className="absolute -top-3 left-6 px-3 py-1 bg-indigo-600 rounded-lg text-[8px] font-black text-white uppercase tracking-widest shadow-lg">Buyer Message</div>
                  <p className="text-slate-800 text-lg leading-relaxed font-medium">"{selectedInquiry.message}"</p>
                  <div className="mt-8 pt-6 border-t border-slate-200/50 flex flex-wrap gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200/50"><Calendar size={14}/> {new Date(selectedInquiry.createdAt).toLocaleString()}</div>
                    <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200/50"><Phone size={14}/> {selectedInquiry.whatsapp || 'No WhatsApp provided'}</div>
                  </div>
                </div>

                <div className="bg-[#020617] rounded-[2.5rem] p-8 lg:p-12 relative group shadow-2xl overflow-hidden">
                  <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 group-hover:scale-175 transition-transform duration-1000">
                    <Sparkles size={120} className="text-indigo-400" />
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-6 relative z-10">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xl shadow-indigo-600/20"><Sparkles size={28} /></div>
                      <div>
                        <h4 className="text-white font-black text-xl">AI Broker Assistant</h4>
                        <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">ReadySite Engine v2.0</p>
                      </div>
                    </div>
                    <button onClick={generateSmartReply} disabled={isAiGenerating} className="w-full sm:w-auto px-8 py-3.5 bg-white text-slate-900 rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-50 transition-all active:scale-95 disabled:opacity-50">
                      {isAiGenerating ? <Loader2 size={18} className="animate-spin" /> : <Wand2 size={18} />}
                      {aiReply ? 'Re-Synthesize' : 'Generate Negotiation'}
                    </button>
                  </div>
                  
                  {aiReply && (
                    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 relative z-10">
                      <div className="relative">
                        <textarea 
                          rows={8} 
                          className="w-full p-8 bg-white/5 border border-white/10 rounded-[2rem] outline-none text-slate-200 leading-relaxed text-sm focus:border-indigo-500/50 transition-all custom-scrollbar placeholder:text-slate-700" 
                          placeholder="Your AI response will appear here..."
                          value={aiReply} 
                          onChange={e=>setAiReply(e.target.value)} 
                        />
                        <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></div>
                      </div>
                      <div className="flex justify-end">
                        <button className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95">
                          Send Response <Send size={18}/>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 p-12 text-center">
              <div className="h-32 w-32 bg-slate-50 rounded-full flex items-center justify-center mb-8">
                <MessageSquare size={64} className="opacity-20" />
              </div>
              <h4 className="text-2xl font-black text-slate-900 tracking-tight">Lead Command Center</h4>
              <p className="text-slate-400 text-sm max-w-xs mt-3 font-medium leading-relaxed">Select a prospect from your inbox to initiate high-ticket negotiations and finalize acquisitions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inquiries;
