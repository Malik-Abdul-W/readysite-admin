
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Add missing icons: CheckCircle2, Zap
import { 
  Globe, 
  ShoppingCart, 
  MessageSquare, 
  Plus, 
  ArrowDownRight, 
  Sparkles, 
  Loader2, 
  TrendingUp, 
  DollarSign,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { Website, Inquiry, WebsiteStatus } from '../types';
import { GoogleGenAI } from "@google/genai";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalWebsites: 0,
    availableWebsites: 0,
    soldWebsites: 0,
    totalInquiries: 0,
    potentialRevenue: 0
  });
  const [aiInsight, setAiInsight] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    const loadData = () => {
      const websites: Website[] = JSON.parse(localStorage.getItem('websites') || '[]');
      const inquiries: Inquiry[] = JSON.parse(localStorage.getItem('inquiries') || '[]');

      // Calculate potential revenue from available sites
      const revenue = websites.reduce((acc, site) => {
        const price = parseFloat(site.price.replace(/[^0-9.]/g, '')) || 0;
        return acc + price;
      }, 0);

      setStats({
        totalWebsites: websites.length,
        availableWebsites: websites.filter(w => w.status === WebsiteStatus.AVAILABLE).length,
        soldWebsites: websites.filter(w => w.status === WebsiteStatus.SOLD).length,
        totalInquiries: inquiries.length,
        potentialRevenue: revenue
      });

      if (websites.length > 0 || inquiries.length > 0) {
        generateAiInsight(websites, inquiries);
      } else {
        setAiInsight('Welcome, Commander. Manifest your first asset to begin market analysis.');
      }
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const generateAiInsight = async (websites: Website[], inquiries: Inquiry[]) => {
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Act as a senior marketplace consultant.
        Inventory: ${websites.length} products (${websites.filter(w => w.status === WebsiteStatus.SOLD).length} sold).
        Leads: ${inquiries.length} inquiries.
        Provide one punchy, data-driven sentence about business health and one tactical next step.`;
        
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiInsight(response.text || 'Market performance is healthy. Scaling inventory recommended.');
    } catch (e) {
      setAiInsight('Analysis temporarily offline. Focus on high-intent buyer retention.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color, trend, prefix = "" }: any) => (
    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-2xl transition-all duration-500 group relative overflow-hidden flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-8">
        <div className={`h-14 w-14 rounded-2xl ${color} bg-opacity-10 text-${color.split('-')[1]}-600 flex items-center justify-center transition-all group-hover:scale-110 shadow-sm`}>
          {icon}
        </div>
        {trend !== undefined && (
          <span className={`text-[9px] font-black px-3 py-1.5 rounded-xl flex items-center gap-1 uppercase tracking-widest ${trend > 0 ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
            {trend > 0 ? <TrendingUp size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{title}</p>
        <p className="text-4xl font-black text-slate-900 tracking-tighter">
          {prefix}{typeof value === 'number' ? value.toLocaleString() : value}
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Command Dashboard</h1>
          <p className="text-slate-500 font-medium">Global operational overview for your marketplace.</p>
        </div>
        <button onClick={() => navigate('/websites')} className="flex items-center justify-center gap-3 px-10 py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all font-black shadow-xl shadow-indigo-600/20 active:scale-95 group">
          <Plus size={22} className="group-hover:rotate-90 transition-transform" /> Manifest Asset
        </button>
      </div>

      <div className="bg-[#020617] p-10 lg:p-14 rounded-[3rem] shadow-2xl relative overflow-hidden group border border-white/5">
        <div className="absolute top-0 right-0 p-16 opacity-5 group-hover:scale-110 transition-transform duration-1000 rotate-12">
          <Sparkles size={160} className="text-indigo-400" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="h-20 w-20 shrink-0 rounded-3xl bg-indigo-600 flex items-center justify-center text-white shadow-2xl shadow-indigo-500/30">
            <Sparkles size={40} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h4 className="text-indigo-400 text-[11px] font-black uppercase tracking-[0.3em] mb-3">Intelligent Market Insight</h4>
            <div className="text-white text-lg lg:text-2xl font-bold leading-relaxed tracking-tight">
              {isAiLoading ? (
                <div className="flex items-center gap-4 justify-center md:justify-start">
                  <Loader2 className="animate-spin text-indigo-400" size={28} />
                  <span className="text-indigo-400 animate-pulse">Synthesizing live performance data...</span>
                </div>
              ) : aiInsight}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        <StatCard title="Global Inventory" value={stats.totalWebsites} icon={<Globe size={28} />} color="bg-indigo-500" trend={12} />
        <StatCard title="Available Assets" value={stats.availableWebsites} icon={<ShoppingCart size={28} />} color="bg-emerald-500" trend={4} />
        <StatCard title="Sold Assets" value={stats.soldWebsites} icon={<CheckCircle2 size={28} />} color="bg-amber-500" trend={8} />
        <StatCard title="Deal Pipeline" value={stats.totalInquiries} icon={<MessageSquare size={28} />} color="bg-indigo-500" trend={28} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
        <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-100 p-10 lg:p-12 flex flex-col min-h-[450px] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-12">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Lead Trajectory</h3>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest">Real-time</span>
            </div>
          </div>
          <div className="flex-1 relative flex items-center justify-center">
             <svg viewBox="0 0 400 120" className="w-full h-full overflow-visible drop-shadow-2xl">
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0,100 Q50,40 100,80 T200,40 T300,70 T400,20 L400,120 L0,120 Z" fill="url(#gradient)" />
              <path d="M0,100 Q50,40 100,80 T200,40 T300,70 T400,20" fill="none" stroke="#4f46e5" strokeWidth="5" strokeLinecap="round" />
              {/* Data points */}
              {[100, 80, 40, 70, 20].map((y, i) => (
                <circle key={i} cx={i * 100} cy={y} r="5" fill="#4f46e5" stroke="white" strokeWidth="2" />
              ))}
            </svg>
          </div>
          <div className="flex justify-between mt-10 text-[10px] font-black text-slate-300 uppercase tracking-[0.25em] border-t pt-8">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <span key={day} className="hover:text-indigo-600 transition-colors cursor-default">{day}</span>)}
          </div>
        </div>

        <div className="bg-white rounded-[3rem] border border-slate-100 p-10 lg:p-12 shadow-sm">
          <h3 className="text-2xl font-black text-slate-900 mb-12 tracking-tight">System Health</h3>
          <div className="space-y-10">
            {[
              { label: 'Data Freshness', value: 94, color: 'stroke-emerald-500', icon: <Zap size={14}/> },
              { label: 'Sync Status', value: 100, color: 'stroke-indigo-600', icon: <CheckCircle2 size={14}/> },
              { label: 'Lead Sourcing', value: 72, color: 'stroke-rose-500', icon: <TrendingUp size={14}/> }
            ].map((item, i) => (
              <div key={item.label} className="flex items-center gap-6 group">
                <div className="relative h-20 w-20 shrink-0">
                  <svg className="h-full w-full rotate-[-90deg] drop-shadow-sm" viewBox="0 0 36 36">
                    <circle className="stroke-slate-100" strokeWidth="3" fill="none" cx="18" cy="18" r="16" />
                    <circle className={`${item.color} transition-all duration-1000 ease-out`} strokeWidth="4" strokeDasharray={`${item.value}, 100`} strokeLinecap="round" fill="none" cx="18" cy="18" r="16" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-slate-900">{item.value}%</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-indigo-600">{item.icon}</span>
                    <p className="text-base font-black text-slate-900 group-hover:translate-x-1 transition-transform">{item.label}</p>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Optimized Node</p>
                </div>
              </div>
            ))}
            <div className="mt-12 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Potential Value</p>
                <p className="text-xl font-black text-slate-900">${stats.potentialRevenue.toLocaleString()}</p>
              </div>
              <div className="h-10 w-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                <DollarSign size={20} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
