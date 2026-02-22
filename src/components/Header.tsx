import React from 'react';
import { Sparkles, LayoutDashboard, History, Settings, LogOut } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange }) => {
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onTabChange('dashboard')}>
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-zinc-900">PhotoRestore <span className="text-emerald-600">Admin</span></span>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink 
            icon={<LayoutDashboard className="w-4 h-4" />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => onTabChange('dashboard')}
          />
          <NavLink 
            icon={<History className="w-4 h-4" />} 
            label="History" 
            active={activeTab === 'history'} 
            onClick={() => onTabChange('history')}
          />
          <NavLink 
            icon={<Settings className="w-4 h-4" />} 
            label="Settings" 
            active={activeTab === 'settings'} 
            onClick={() => onTabChange('settings')}
          />
        </nav>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-100 rounded-full">
            <div className="w-6 h-6 bg-zinc-300 rounded-full" />
            <span className="text-sm font-medium text-zinc-700">Admin</span>
          </div>
          <button className="p-2 text-zinc-400 hover:text-zinc-600 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

const NavLink: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
      active
        ? "bg-emerald-50 text-emerald-700"
        : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
    }`}
  >
    {icon}
    {label}
  </button>
);
