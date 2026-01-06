
import React, { useState, useEffect } from 'react';
// Add missing 'Layout' icon import
import { 
  Save, Phone, Mail, MapPin, Globe, CheckCircle2, Loader2,
  Facebook, Twitter, Instagram, Linkedin, MessageCircle, FileText, Info, AlertCircle, Layout
} from 'lucide-react';
import { SiteSettings } from '../types';

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<SiteSettings>({
    siteName: 'ReadySite Marketplace',
    whatsappNumber: '+1 (234) 567-890',
    whatsappMessageTemplate: 'Hello, I am interested in buying this website: {{website_name}}',
    contactEmail: 'hello@readysite.com',
    contactPhone: '+92 3432560985',
    contactLocation: 'Silicon Valley Tech Hub, California, USA',
    footerText: '© 2026 ReadySite Marketplace. All rights reserved.',
    logoUrl: 'https://cdn-icons-png.flaticon.com/512/8226/8226154.png',
    socialLinks: { 
      facebook: 'https://facebook.com/readysite', 
      twitter: 'https://twitter.com/readysite', 
      instagram: '', 
      linkedin: '' 
    }
  });

  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('site_settings');
    if (saved) {
      setSettings(JSON.parse(saved));
    } else {
      // Seed initial settings if none exist
      localStorage.setItem('site_settings', JSON.stringify(settings));
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      localStorage.setItem('site_settings', JSON.stringify(settings));
      // Dispatch a storage event so the Layout can update immediately if in same tab
      window.dispatchEvent(new Event('storage'));
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const InputGroup = ({ label, icon: Icon, children, description }: any) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2 ml-1">
        {Icon && <Icon size={14} className="text-indigo-500" />}
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">{label}</label>
      </div>
      {children}
      {description && (
        <div className="flex items-center gap-1.5 ml-1 mt-1 text-[9px] font-medium text-slate-400">
          <Info size={10} className="text-indigo-400" />
          <p className="italic">{description}</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500 pb-32">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">System Configuration</h1>
          <p className="text-slate-500 font-medium">Global parameters and brand controls.</p>
        </div>
        {showSuccess && (
          <div className="flex items-center gap-3 px-8 py-4 bg-emerald-50 text-emerald-600 rounded-[1.5rem] font-black text-xs border border-emerald-100 shadow-xl shadow-emerald-500/10 animate-in zoom-in">
            <CheckCircle2 size={18} /> Configuration Synced
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          {/* Brand & Identity */}
          <div className="bg-white p-10 lg:p-12 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
            <div className="flex items-center gap-4 border-b border-slate-50 pb-8">
              <div className="h-14 w-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-600/20"><Globe size={28}/></div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Platform Identity</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Core Branding</p>
              </div>
            </div>
            
            <div className="space-y-10">
              <InputGroup label="Marketplace Brand Name">
                <input type="text" className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 outline-none font-bold transition-all text-slate-900" value={settings.siteName} onChange={(e) => setSettings({...settings, siteName: e.target.value})} />
              </InputGroup>
              
              <InputGroup label="Global Logo URI" description="High-resolution transparent PNG recommended.">
                <div className="flex gap-6 items-center">
                  <div className="h-20 w-20 shrink-0 rounded-[1.5rem] border-2 border-dashed border-slate-200 p-3 bg-slate-50/50 flex items-center justify-center group overflow-hidden">
                    {settings.logoUrl ? (
                      <img src={settings.logoUrl} className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-500" alt="Logo Preview" />
                    ) : (
                      <Layout size={32} className="text-slate-200" />
                    )}
                  </div>
                  <input type="text" className="flex-1 px-6 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:border-indigo-500 outline-none font-bold transition-all text-xs" value={settings.logoUrl} onChange={(e) => setSettings({...settings, logoUrl: e.target.value})} />
                </div>
              </InputGroup>

              <InputGroup label="Platform Footer Narrative">
                <textarea rows={4} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:border-indigo-500 outline-none font-bold transition-all text-sm leading-relaxed text-slate-600 custom-scrollbar" value={settings.footerText} onChange={(e) => setSettings({...settings, footerText: e.target.value})} />
              </InputGroup>
            </div>
          </div>

          {/* Lead Handling & Communication */}
          <div className="bg-white p-10 lg:p-12 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
            <div className="flex items-center gap-4 border-b border-slate-50 pb-8">
              <div className="h-14 w-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-500/20"><MessageCircle size={28}/></div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Lead Automation</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Acquisition Nodes</p>
              </div>
            </div>

            <div className="space-y-10">
              <InputGroup label="Primary WhatsApp Node" icon={Phone} description="The destination for direct purchase inquiries.">
                <input type="text" className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:border-indigo-500 outline-none font-bold transition-all text-slate-900" value={settings.whatsappNumber} onChange={(e) => setSettings({...settings, whatsappNumber: e.target.value})} />
              </InputGroup>

              <InputGroup label="Dynamic Payload Template" icon={FileText} description="Auto-injects asset metadata into messages.">
                <div className="relative">
                  <textarea rows={6} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:border-indigo-500 outline-none font-bold transition-all text-sm leading-relaxed text-slate-600 custom-scrollbar" value={settings.whatsappMessageTemplate} onChange={(e) => setSettings({...settings, whatsappMessageTemplate: e.target.value})} />
                  {!settings.whatsappMessageTemplate.includes('{{website_name}}') && (
                    <div className="mt-3 p-3 bg-amber-50 rounded-xl flex items-center gap-3 text-[10px] font-black text-amber-600 border border-amber-100 animate-in fade-in">
                      <AlertCircle size={14} />
                      {/* Fix: Wrap the dynamic tag string to prevent shorthand property error */}
                      Missing Dynamic tag: {'{{website_name}}'}
                    </div>
                  )}
                </div>
              </InputGroup>
            </div>
          </div>

          {/* Public Infrastructure */}
          <div className="lg:col-span-2 bg-white p-10 lg:p-12 rounded-[3rem] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 border-b border-slate-50 pb-8 mb-12">
              <div className="h-14 w-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-200"><Info size={28}/></div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Public Connectivity Nodes</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Infrastructure Details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              <InputGroup label="Corporate Support Email" icon={Mail}>
                <input type="email" className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:border-indigo-500 outline-none font-bold transition-all text-slate-900" value={settings.contactEmail} onChange={(e) => setSettings({...settings, contactEmail: e.target.value})} />
              </InputGroup>
              
              <InputGroup label="HQ Voice Terminal" icon={Phone}>
                <input type="text" className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:border-indigo-500 outline-none font-bold transition-all text-slate-900" value={settings.contactPhone} onChange={(e) => setSettings({...settings, contactPhone: e.target.value})} />
              </InputGroup>

              <InputGroup label="Operational Geo-Location" icon={MapPin}>
                <input type="text" className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:border-indigo-500 outline-none font-bold transition-all text-slate-900" value={settings.contactLocation} onChange={(e) => setSettings({...settings, contactLocation: e.target.value})} />
              </InputGroup>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-16 border-t border-slate-50 pt-16">
              <InputGroup label="FB Node" icon={Facebook}>
                <input type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none font-bold text-xs" placeholder="URL" value={settings.socialLinks.facebook} onChange={(e) => setSettings({...settings, socialLinks: {...settings.socialLinks, facebook: e.target.value}})} />
              </InputGroup>
              <InputGroup label="X Protocol" icon={Twitter}>
                <input type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none font-bold text-xs" placeholder="URL" value={settings.socialLinks.twitter} onChange={(e) => setSettings({...settings, socialLinks: {...settings.socialLinks, twitter: e.target.value}})} />
              </InputGroup>
              <InputGroup label="Insta Feed" icon={Instagram}>
                <input type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none font-bold text-xs" placeholder="URL" value={settings.socialLinks.instagram} onChange={(e) => setSettings({...settings, socialLinks: {...settings.socialLinks, instagram: e.target.value}})} />
              </InputGroup>
              <InputGroup label="Linked Context" icon={Linkedin}>
                <input type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none font-bold text-xs" placeholder="URL" value={settings.socialLinks.linkedin} onChange={(e) => setSettings({...settings, socialLinks: {...settings.socialLinks, linkedin: e.target.value}})} />
              </InputGroup>
            </div>
          </div>
        </div>

        <div className="fixed bottom-10 right-10 z-[100] sm:relative sm:bottom-0 sm:right-0 sm:flex sm:justify-end">
          <button 
            type="submit" 
            disabled={isSaving} 
            className="flex items-center gap-4 px-14 py-6 bg-indigo-600 text-white rounded-[2.5rem] font-black shadow-[0_24px_48px_rgba(79,70,229,0.3)] hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 disabled:opacity-70 group"
          >
            {isSaving ? <Loader2 className="animate-spin" size={28} /> : <Save size={28} className="group-hover:rotate-12 transition-transform" />}
            {isSaving ? 'Broadcasting State...' : 'Commit Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
