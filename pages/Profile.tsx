
import React, { useState } from 'react';
import { 
  User, 
  Lock, 
  ShieldCheck, 
  Save, 
  Mail, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { AdminUser } from '../types';

interface ProfileProps {
  user: AdminUser;
  onUpdateUser: (updatedUser: AdminUser) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdateUser }) => {
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showProfileSuccess, setShowProfileSuccess] = useState(false);
  const [showPasswordSuccess, setShowPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setTimeout(() => {
      onUpdateUser({ ...user, email });
      setIsUpdatingProfile(false);
      setShowProfileSuccess(true);
      setTimeout(() => setShowProfileSuccess(false), 3000);
    }, 1000);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }

    setIsUpdatingPassword(true);
    setTimeout(() => {
      // In a real app, verify current password and update in DB
      setIsUpdatingPassword(false);
      setShowPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setShowPasswordSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Admin Profile</h1>
        <p className="text-slate-500 font-medium">Securely manage your administrative account credentials.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Account Info Side */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center text-center">
            <div className="h-24 w-24 bg-indigo-100 rounded-[2rem] flex items-center justify-center text-indigo-600 mb-6 shadow-inner border-2 border-white">
              <User size={48} strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-black text-slate-900 mb-1">Master Admin</h2>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-6">Verified Security Principal</p>
            
            <div className="w-full space-y-3 pt-6 border-t border-slate-50">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-tighter">
                <span className="text-slate-400">Account Type</span>
                <span className="text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">Superuser</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-tighter">
                <span className="text-slate-400">Status</span>
                <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Active Session</span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <ShieldCheck size={120} />
            </div>
            <h3 className="text-lg font-black mb-2 relative z-10">Security Tip</h3>
            <p className="text-indigo-100 text-sm leading-relaxed relative z-10">
              Ensure you change your password every 90 days and never share your administrative credentials with unauthorized personnel.
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-2 space-y-8">
          {/* General Settings */}
          <section className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Mail size={20} />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Account Settings</h3>
              </div>
              {showProfileSuccess && (
                <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm animate-in zoom-in">
                  <CheckCircle2 size={16} /> Updated
                </div>
              )}
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    required
                    type="email" 
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex justify-end">
                <button 
                  type="submit" 
                  disabled={isUpdatingProfile}
                  className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-70 active:scale-[0.98]"
                >
                  {isUpdatingProfile ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  Save Profile Changes
                </button>
              </div>
            </form>
          </section>

          {/* Password Settings */}
          <section className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                  <Lock size={20} />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Security Credentials</h3>
              </div>
              {showPasswordSuccess && (
                <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm animate-in zoom-in">
                  <CheckCircle2 size={16} /> Password Changed
                </div>
              )}
            </div>

            {passwordError && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-sm font-bold animate-in slide-in-from-top-2">
                <AlertTriangle size={18} />
                {passwordError}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Current Password</label>
                <input 
                  required
                  type="password" 
                  placeholder="••••••••"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                  <input 
                    required
                    type="password" 
                    placeholder="••••••••"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Confirm New Password</label>
                  <input 
                    required
                    type="password" 
                    placeholder="••••••••"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button 
                  type="submit" 
                  disabled={isUpdatingPassword}
                  className="flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all shadow-lg shadow-slate-100 disabled:opacity-70 active:scale-[0.98]"
                >
                  {isUpdatingPassword ? <Loader2 className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                  Update Access Credentials
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Profile;
