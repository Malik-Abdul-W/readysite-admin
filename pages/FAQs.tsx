
import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, HelpCircle, X, Save, ChevronUp, ChevronDown } from 'lucide-react';
import { FAQ } from '../types';

const FAQs: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [formData, setFormData] = useState({ question: '', answer: '' });

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('faqs') || '[]');
    if (saved.length === 0) {
      const defaults: FAQ[] = [
        { id: '1', question: 'What exactly is a "ready-made" website?', answer: 'A ready-made website is a complete, pre-built web application including frontend, backend, and database that is ready for deployment.', order: 0 },
        { id: '2', question: 'How does the handover process work?', answer: 'After purchase, you receive a download link with all source code and documentation. Our team can also help you migrate it.', order: 1 }
      ];
      setFaqs(defaults);
      localStorage.setItem('faqs', JSON.stringify(defaults));
    } else {
      setFaqs(saved);
    }
  }, []);

  const saveToStorage = (data: FAQ[]) => {
    localStorage.setItem('faqs', JSON.stringify(data));
    setFaqs(data);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingFaq) {
      const updated = faqs.map(f => f.id === editingFaq.id ? { ...f, ...formData } : f);
      saveToStorage(updated);
    } else {
      const newItem: FAQ = {
        id: Date.now().toString(),
        ...formData,
        order: faqs.length
      };
      saveToStorage([...faqs, newItem]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">FAQ Manager</h1>
          <p className="text-slate-500 font-medium">Curate the knowledge base for your customers.</p>
        </div>
        <button 
          onClick={() => { setEditingFaq(null); setFormData({question:'', answer:''}); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-bold shadow-lg"
        >
          <Plus size={18} /> New FAQ
        </button>
      </div>

      <div className="space-y-4">
        {faqs.sort((a,b) => a.order - b.order).map((faq) => (
          <div key={faq.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm group hover:border-indigo-200 transition-all">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 shrink-0 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
                <HelpCircle size={20} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 mb-1">{faq.question}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{faq.answer}</p>
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => { setEditingFaq(faq); setFormData({question:faq.question, answer:faq.answer}); setIsModalOpen(true); }} className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"><Edit size={16}/></button>
                <button onClick={() => saveToStorage(faqs.filter(f=>f.id!==faq.id))} className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={16}/></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white rounded-[2rem] w-full max-w-lg shadow-2xl p-10 animate-in zoom-in">
            <h2 className="text-xl font-black text-slate-900 mb-8">Edit Question Item</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Question Text</label>
                <input required className="w-full px-5 py-3 bg-slate-50 border rounded-xl focus:border-indigo-500 outline-none font-bold" value={formData.question} onChange={e=>setFormData({...formData, question:e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Detailed Answer</label>
                <textarea required rows={4} className="w-full px-5 py-3 bg-slate-50 border rounded-xl focus:border-indigo-500 outline-none font-medium" value={formData.answer} onChange={e=>setFormData({...formData, answer:e.target.value})} />
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2"><Save size={18}/> Publish Item</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FAQs;
