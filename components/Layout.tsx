
import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Globe, 
  MessageSquare, 
  Settings as SettingsIcon, 
  LogOut, 
  Menu, 
  X,
  ChevronRight,
  HelpCircle,
  User as UserIcon,
  Zap
} from 'lucide-react';
import { AdminUser, SiteSettings } from '../types';

interface LayoutProps {
  user: AdminUser;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ user, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const loadSettings = () => {
      const saved = localStorage.getItem('site_settings');
      if (saved) setSettings(JSON.parse(saved));
    };
    loadSettings();
    // Listen for storage changes in other tabs or same tab updates
    window.addEventListener('storage', loadSettings);
    return () => window.removeEventListener('storage', loadSettings);
  }, [location.pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Inventory', path: '/websites', icon: <Globe size={20} /> },
    { name: 'Leads', path: '/inquiries', icon: <MessageSquare size={20} /> },
    { name: 'Knowledge', path: '/faqs', icon: <HelpCircle size={20} /> },
    { name: 'Profile', path: '/profile', icon: <UserIcon size={20} /> },
    { name: 'Settings', path: '/settings', icon: <SettingsIcon size={20} /> },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#020617]">
      <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          {settings?.logoUrl ? (
            <img src={settings.logoUrl} className="h-10 w-10 object-contain rounded-xl" alt="Logo" />
          ) : (
            <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20">R</div>
          )}
          {(sidebarOpen || mobileMenuOpen) && (
            <span className="text-xl font-black text-white tracking-tighter animate-in fade-in duration-500 truncate max-w-[160px]">
              {settings?.siteName ? (
                <>
                  {settings.siteName.split(' ')[0]}
                  <span className="text-indigo-500">{settings.siteName.split(' ').slice(1).join(' ')}</span>
                </>
              ) : (
                <>Ready<span className="text-indigo-500">Site</span></>
              )}
            </span>
          )}
        </div>
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:block p-1.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-500"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={20} />}
        </button>
      </div>

      <nav className="flex-1 mt-6 px-3 space-y-2 overflow-y-auto no-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center px-4 py-3.5 rounded-2xl transition-all duration-300 group
              ${isActive 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30' 
                : 'hover:bg-white/5 hover:text-white text-slate-400'}
            `}
          >
            <div className={`min-w-[24px]`}>{item.icon}</div>
            {(sidebarOpen || mobileMenuOpen) && (
              <span className="ml-3 font-bold text-sm tracking-tight animate-in slide-in-from-left-2 duration-300">{item.name}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center px-4 py-3.5 rounded-2xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all group"
        >
          <div className="min-w-[24px]"><LogOut size={20} /></div>
          {(sidebarOpen || mobileMenuOpen) && <span className="ml-3 font-bold text-sm">Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Inter']">
      <aside 
        className={`hidden lg:flex flex-col transition-all duration-500 z-30 shadow-2xl ${
          sidebarOpen ? 'w-72' : 'w-24'
        }`}
      >
        <SidebarContent />
      </aside>

      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100] transition-opacity duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      
      <aside className={`
        lg:hidden fixed top-0 bottom-0 left-0 z-[101] w-72 transition-transform duration-500 ease-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <SidebarContent />
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 lg:px-10 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2.5 bg-slate-100 rounded-xl text-slate-600 active:scale-95 transition-transform"
            >
              <Menu size={24} />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <span>System</span>
              <ChevronRight size={14} />
              <span className="text-slate-900">{location.pathname === '/' ? 'Overview' : location.pathname.slice(1).replace('/', ' > ')}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 lg:gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-black text-slate-900 leading-none">Global Admin</span>
              <span className="text-[10px] font-bold text-emerald-500 uppercase mt-1 tracking-tighter flex items-center gap-1">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                Active Node
              </span>
            </div>
            <Link to="/profile" className="h-11 w-11 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black border-4 border-white shadow-xl hover:scale-105 transition-transform">
              {user.email.charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 lg:p-10">
          <div className="max-w-[1400px] mx-auto pb-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
