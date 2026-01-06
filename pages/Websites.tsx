
import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, ExternalLink, Image as ImageIcon, 
  X, Loader2, CheckCircle2, Globe, Clock, Zap, Sparkles, Wand2, Filter, 
  ChevronDown, Camera, ImagePlus, Link as LinkIcon, UploadCloud, AlertCircle,
  CheckSquare, Square, MoreHorizontal, Trash
} from 'lucide-react';
import { Website, WebsiteStatus, WebsiteCategory } from '../types';
import { GoogleGenAI } from "@google/genai";

const Websites: React.FC = () => {
  const [websites, setWebsites] = useState<Website[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWebsite, setEditingWebsite] = useState<Website | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  
  // Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [imageUrlInput, setImageUrlInput] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    category: WebsiteCategory.SAAS,
    shortDescription: '',
    description: '',
    technology: '',
    features: '',
    deliveryTime: '48h Delivery',
    demoUrl: '',
    price: '',
    status: WebsiteStatus.AVAILABLE,
    images: [] as string[]
  });

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem('websites') || '[]');
    setWebsites(data);
  }, []);

  const saveToStorage = (newData: Website[]) => {
    localStorage.setItem('websites', JSON.stringify(newData));
    setWebsites(newData);
    // Clear selection after storage updates if relevant
  };

  const handleOpenModal = (site: Website | null = null) => {
    setImageUrlInput('');
    if (site) {
      setEditingWebsite(site);
      setFormData({ ...site });
    } else {
      setEditingWebsite(null);
      setFormData({
        title: '',
        category: WebsiteCategory.SAAS,
        shortDescription: '',
        description: '',
        technology: '',
        features: '',
        deliveryTime: '48h Delivery',
        demoUrl: '',
        price: '',
        status: WebsiteStatus.AVAILABLE,
        images: []
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Securely wipe this asset from the database? This action is irreversible.')) {
      const updated = websites.filter(w => w.id !== id);
      saveToStorage(updated);
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // Bulk Actions
  const toggleSelection = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const selectAll = () => {
    if (selectedIds.size === filteredWebsites.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredWebsites.map(w => w.id)));
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Wipe ${selectedIds.size} selected assets permanently?`)) {
      const updated = websites.filter(w => !selectedIds.has(w.id));
      saveToStorage(updated);
      setSelectedIds(new Set());
    }
  };

  const handleBulkStatusUpdate = (status: WebsiteStatus) => {
    const updated = websites.map(w => 
      selectedIds.has(w.id) ? { ...w, status } : w
    );
    saveToStorage(updated);
    setSelectedIds(new Set());
  };

  const addImageFromUrl = () => {
    if (imageUrlInput.trim()) {
      if (formData.images.length >= 5) {
        alert("Maximum limit of 5 screenshots reached.");
        return;
      }
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, imageUrlInput.trim()]
      }));
      setImageUrlInput('');
    }
  };

  const simulateUpload = () => {
    if (formData.images.length >= 5) {
      alert("Maximum limit of 5 screenshots reached.");
      return;
    }
    const placeholders = [
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
      'https://images.unsplash.com/photo-1551033406-611cf9a28f67?w=800',
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800',
      'https://images.unsplash.com/photo-1522542550221-31fd19705267?w=800'
    ];
    const unused = placeholders.filter(p => !formData.images.includes(p));
    const randomImg = unused.length > 0 ? unused[0] : placeholders[0];
    
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, randomImg]
    }));
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const generateContentWithAi = async () => {
    if (!formData.title) {
      alert("Asset title is required for synthesis.");
      return;
    }
    setIsAiGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Write high-ticket product copy for a marketplace.
        Product: ${formData.title}
        Stack: ${formData.technology}
        Category: ${formData.category}
        Return JSON format: { "short": "One liner", "long": "persuasive 300 words", "features": "comma list of 5 premium features" }`;
        
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      
      const resData = JSON.parse(response.text || '{}');
      setFormData(prev => ({
        ...prev,
        shortDescription: resData.short || prev.shortDescription,
        description: resData.long || prev.description,
        features: resData.features || prev.features
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      if (editingWebsite) {
        const updated = websites.map(w => w.id === editingWebsite.id ? { ...w, ...formData } : w);
        saveToStorage(updated);
      } else {
        const newSite: Website = {
          ...formData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString()
        };
        saveToStorage([...websites, newSite]);
      }
      setIsLoading(false);
      setIsModalOpen(false);
    }, 600);
  };

  const filteredWebsites = websites.filter(w => {
    const matchesSearch = w.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          w.technology.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || w.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Inventory</h1>
          <p className="text-slate-500 font-medium">Manage and list digital assets for sale.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all font-black shadow-xl shadow-indigo-200 active:scale-95 group"
        >
          <Plus size={22} className="group-hover:rotate-90 transition-transform" /> Add New Asset
        </button>
      </div>

      <div className="bg-white p-4 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search keywords, tech stack, or titles..."
            className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0 w-full lg:w-auto">
          {['All', ...Object.values(WebsiteCategory)].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest whitespace-nowrap border transition-all ${
                activeCategory === cat ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-white text-slate-400 border-slate-200 hover:border-indigo-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Select All Toggle */}
      {filteredWebsites.length > 0 && (
        <div className="flex items-center gap-4 px-4 py-2">
          <button 
            onClick={selectAll}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-indigo-600 transition-colors"
          >
            {selectedIds.size === filteredWebsites.length ? <CheckSquare size={18} className="text-indigo-600" /> : <Square size={18} />}
            {selectedIds.size === filteredWebsites.length ? 'Deselect All' : `Select All (${filteredWebsites.length})`}
          </button>
        </div>
      )}

      {filteredWebsites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
          {filteredWebsites.map((site, i) => {
            const isSelected = selectedIds.has(site.id);
            return (
              <div 
                key={site.id} 
                className={`bg-white rounded-[2rem] shadow-sm border overflow-hidden flex flex-col group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 animate-in fade-in slide-in-from-bottom-4 relative ${
                  isSelected ? 'border-indigo-600 ring-4 ring-indigo-500/5' : 'border-slate-100'
                }`} 
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {/* Selection Overlay Checkbox */}
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleSelection(site.id); }}
                  className={`absolute top-4 left-4 z-10 h-8 w-8 rounded-xl backdrop-blur-md flex items-center justify-center transition-all ${
                    isSelected ? 'bg-indigo-600 text-white' : 'bg-white/80 text-slate-300 opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
                </button>

                <div className="h-52 bg-slate-100 relative overflow-hidden">
                  <img src={site.images[0] || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                  <div className="absolute top-4 left-14">
                    <span className="px-3 py-1 rounded-lg bg-white/90 backdrop-blur-md text-[9px] font-black text-indigo-600 uppercase tracking-widest shadow-lg">
                      {site.category}
                    </span>
                  </div>
                  <div className="absolute top-4 right-4">
                     <div className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest shadow-lg ${
                       site.status === WebsiteStatus.AVAILABLE ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                     }`}>
                       {site.status}
                     </div>
                  </div>
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button onClick={() => handleOpenModal(site)} className="h-11 w-11 bg-white text-indigo-600 rounded-xl flex items-center justify-center hover:scale-110 transition-transform shadow-xl"><Edit size={20} /></button>
                    <button onClick={() => handleDelete(site.id)} className="h-11 w-11 bg-white text-rose-600 rounded-xl flex items-center justify-center hover:scale-110 transition-transform shadow-xl"><Trash2 size={20} /></button>
                  </div>
                  {site.images.length > 1 && (
                    <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/50 backdrop-blur-md text-white text-[9px] font-black rounded-lg">
                      {site.images.length} Shots
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-black text-slate-900 text-lg tracking-tight line-clamp-1 group-hover:text-indigo-600 transition-colors">{site.title}</h3>
                    <span className="text-indigo-600 font-black text-lg tracking-tighter whitespace-nowrap ml-4">{site.price}</span>
                  </div>
                  <p className="text-slate-500 text-xs font-medium mb-6 line-clamp-2 leading-relaxed">{site.shortDescription}</p>
                  <div className="flex flex-wrap gap-1.5 mt-auto border-t pt-4">
                    {site.technology.split(',').slice(0, 3).map((t, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-slate-50 text-slate-400 text-[8px] font-black rounded-md uppercase tracking-widest border border-slate-100">{t.trim()}</span>
                    ))}
                    {site.technology.split(',').length > 3 && (
                      <span className="px-2 py-1 text-[8px] font-black text-indigo-400">+{site.technology.split(',').length - 3}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-[3rem] p-20 border border-dashed border-slate-200 flex flex-col items-center text-center">
          <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200">
            <Globe size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-900">Inventory Empty</h3>
          <p className="text-slate-400 max-w-xs mx-auto mt-2">Start by adding your first premium website asset to the marketplace.</p>
        </div>
      )}

      {/* Floating Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-2xl bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-4 shadow-[0_24px_64px_rgba(0,0,0,0.3)] flex items-center justify-between gap-4 animate-in slide-in-from-bottom-8 duration-500">
          <div className="flex items-center gap-4 pl-4">
            <div className="h-10 w-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-sm">
              {selectedIds.size}
            </div>
            <div>
              <p className="text-white font-black text-sm">Assets Selected</p>
              <button onClick={() => setSelectedIds(new Set())} className="text-[10px] text-slate-400 font-bold uppercase tracking-widest hover:text-white transition-colors">Dismiss</button>
            </div>
          </div>
          
          <div className="flex items-center gap-2 pr-2">
            <div className="flex bg-white/5 rounded-2xl p-1 border border-white/10">
              <button 
                onClick={() => handleBulkStatusUpdate(WebsiteStatus.AVAILABLE)}
                className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-emerald-400 hover:bg-white/5 rounded-xl transition-all"
              >
                Mark Available
              </button>
              <button 
                onClick={() => handleBulkStatusUpdate(WebsiteStatus.SOLD)}
                className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-rose-400 hover:bg-white/5 rounded-xl transition-all"
              >
                Mark Sold
              </button>
            </div>
            
            <button 
              onClick={handleBulkDelete}
              className="h-12 w-12 bg-rose-600 text-white rounded-2xl flex items-center justify-center hover:bg-rose-700 transition-all shadow-lg active:scale-95"
              title="Bulk Delete"
            >
              <Trash size={20} />
            </button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => !isLoading && setIsModalOpen(false)}></div>
          <div className="relative bg-white w-full h-[95vh] sm:h-auto sm:max-h-[90vh] sm:max-w-5xl sm:rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-bottom-12 duration-500">
            <div className="px-8 py-6 border-b flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-2xl font-black tracking-tighter">{editingWebsite ? 'Edit Digital Asset' : 'Manifest New Asset'}</h2>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-0.5">Asset Registration Terminal</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="h-12 w-12 flex items-center justify-center rounded-2xl hover:bg-slate-100 transition-colors"><X size={28} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-8 py-8 space-y-12 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Website Identity</label>
                  <input required className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 outline-none font-bold transition-all" placeholder="e.g. Modern SaaS Platform" value={formData.title} onChange={e=>setFormData({...formData, title:e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Sector / Category</label>
                  <select className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold appearance-none cursor-pointer focus:border-indigo-500 outline-none transition-all" value={formData.category} onChange={e=>setFormData({...formData, category:e.target.value as WebsiteCategory})}>
                    {Object.values(WebsiteCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="md:col-span-2 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="text-indigo-600" size={18} />
                      <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Screenshot Portfolio (Max 5)</h4>
                    </div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{formData.images.length} / 5 Captured</span>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                      <LinkIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-xs font-bold focus:border-indigo-500 transition-all" 
                        placeholder="Paste Image URL" 
                        value={imageUrlInput} 
                        onChange={e=>setImageUrlInput(e.target.value)} 
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addImageFromUrl())}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={addImageFromUrl} className="px-6 py-3.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-colors">Attach Link</button>
                      <button type="button" onClick={simulateUpload} className="px-6 py-3.5 bg-indigo-50 text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-indigo-100 hover:bg-indigo-100 transition-all flex items-center gap-2">
                        <UploadCloud size={16} /> Fast Upload
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <div key={idx} className={`relative aspect-[4/3] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all overflow-hidden group ${
                        formData.images[idx] ? 'border-indigo-100' : 'border-slate-200 bg-slate-50'
                      }`}>
                        {formData.images[idx] ? (
                          <>
                            <img src={formData.images[idx]} className="h-full w-full object-cover" alt="" />
                            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button type="button" onClick={()=>removeImage(idx)} className="h-9 w-9 bg-rose-500 text-white rounded-xl flex items-center justify-center hover:scale-110 transition-transform"><Trash2 size={16} /></button>
                            </div>
                            <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-white/90 rounded-md text-[7px] font-black text-indigo-600 uppercase">Slot {idx + 1}</div>
                            {idx === 0 && <div className="absolute top-0 right-0 px-2 py-1 bg-indigo-600 text-[7px] font-black text-white rounded-bl-xl">COVER</div>}
                          </>
                        ) : (
                          <div className="text-slate-300 flex flex-col items-center gap-1">
                            <ImageIcon size={24} />
                            <span className="text-[8px] font-black uppercase tracking-widest">Slot {idx + 1}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2 bg-indigo-50/40 p-8 rounded-[2rem] border border-indigo-100 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Sparkles className="text-indigo-600" size={22} />
                      <h4 className="font-black text-indigo-950 text-sm tracking-tight">AI Semantic Content Synthesis</h4>
                    </div>
                    <button type="button" onClick={generateContentWithAi} disabled={isAiGenerating} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50">
                      {isAiGenerating ? <Loader2 className="animate-spin" size={14} /> : <Wand2 size={14} />}
                      Manifest Optimized Copy
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.2em] ml-2">Market Punchline</label>
                      <input className="w-full px-5 py-4 bg-white border border-indigo-100 rounded-2xl outline-none text-xs font-bold text-indigo-900 placeholder:text-indigo-200" placeholder="A single sentence that sells..." value={formData.shortDescription} onChange={e=>setFormData({...formData, shortDescription:e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.2em] ml-2">Full Persuasive Narrative</label>
                      <textarea rows={5} className="w-full px-5 py-4 bg-white border border-indigo-100 rounded-2xl outline-none text-xs font-medium text-slate-700 leading-relaxed custom-scrollbar placeholder:text-indigo-200" placeholder="Detailed product history, target audience, and growth potential..." value={formData.description} onChange={e=>setFormData({...formData, description:e.target.value})} />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Tech Stack (CSV)</label>
                  <input className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none font-bold text-xs" placeholder="React, Node, MongoDB, Tailwind" value={formData.technology} onChange={e=>setFormData({...formData, technology:e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Valuation / Price</label>
                  <input className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none font-bold text-xs" placeholder="$4,999 or Contact for Price" value={formData.price} onChange={e=>setFormData({...formData, price:e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Live Demonstration URL</label>
                  <input className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none font-bold text-xs" placeholder="https://demo.io" value={formData.demoUrl} onChange={e=>setFormData({...formData, demoUrl:e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Inventory Status</label>
                  <select className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold appearance-none cursor-pointer focus:border-indigo-500 outline-none text-xs" value={formData.status} onChange={e=>setFormData({...formData, status:e.target.value as WebsiteStatus})}>
                    {Object.values(WebsiteStatus).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-4 sticky bottom-0 bg-white py-6 border-t border-slate-100 z-10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 font-black text-slate-400 hover:text-slate-600 uppercase tracking-widest text-[11px] transition-colors">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-12 py-4 font-black text-white bg-indigo-600 rounded-[1.5rem] hover:bg-indigo-700 shadow-xl shadow-indigo-200 flex items-center gap-3 transition-all active:scale-95 disabled:opacity-70">
                  {isLoading ? <Loader2 className="animate-spin" size={22} /> : <CheckCircle2 size={22} />}
                  {editingWebsite ? 'Update Identity' : 'Publish Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Websites;
