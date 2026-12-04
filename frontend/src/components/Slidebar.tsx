import { LayoutDashboard, Mail, Wallet, Plane, Calendar, Brain, Settings, Activity } from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', active: true },
  { icon: Mail, label: 'Inbox Monitor' },
  { icon: Wallet, label: 'Finances' },
  { icon: Plane, label: 'Travel' },
  { icon: Calendar, label: 'Calendar' },
  { icon: Brain, label: 'AI Memory' },
  { icon: Settings, label: 'Permissions' },
    { icon: Activity, label: 'Activity Log', path: '/activity' }, // Add this right after Dashboard
];

export default function Sidebar() {
  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800">
      <div className="p-6">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Brain className="text-indigo-400" /> AI Chief of Staff
        </h1>
      </div>
      
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              item.active 
                ? 'bg-indigo-600/10 text-indigo-400' 
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Activity size={14} className="text-emerald-400" />
          <span>AI Status: <span className="text-emerald-400 font-semibold">Active</span></span>
        </div>
        <div className="mt-2 text-xs text-slate-500">Tasks handled today: 4</div>
      </div>
    </div>
  );
}