import {
  LayoutDashboard,
  Mail,
  Wallet,
  Plane,
  Calendar,
  Brain,
  ShieldCheck,
  BarChart3,
  History,
  SlidersHorizontal,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  onLogout: () => void;
}

const primaryNav = [
  { icon: LayoutDashboard, label: 'Action Inbox', path: '/' },
  { icon: BarChart3, label: 'Impact & ROI', path: '/analytics' },
  { icon: History, label: 'Activity Log', path: '/activity' },
  { icon: Mail, label: 'Inbox Monitor', path: '/inbox' },
  { icon: Wallet, label: 'Finances', path: '/finances' },
  { icon: Plane, label: 'Travel', path: '/travel' },
  { icon: Calendar, label: 'Calendar', path: '/calendar' },
];

const governanceNav = [
  { icon: Brain, label: 'AI Memory', path: '/memory' },
  { icon: ShieldCheck, label: 'Permissions', path: '/permissions' },
  { icon: SlidersHorizontal, label: 'Integrations', path: '/settings' },
];

export default function Sidebar({ onLogout }: SidebarProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <>
      <div className="px-6 py-5 border-b border-[#E5E7EB] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#2563EB] text-white flex items-center justify-center font-semibold text-sm">
            C
          </div>
          <div>
            <span className="text-sm font-semibold tracking-tight text-[#171717] block leading-none">
              Chief
            </span>
            <span className="text-[11px] text-[#737373]">Personal Staff</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden p-1 text-[#737373] hover:text-[#171717]"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[11px] font-medium uppercase tracking-wider text-[#737373]">
            Workspace
          </p>
          <nav className="space-y-0.5">
            {primaryNav.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB]/8 text-[#2563EB]'
                      : 'text-[#737373] hover:bg-[#F8F9FA] hover:text-[#171717]'
                  }`}
                >
                  <item.icon size={16} strokeWidth={1.8} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-3 mb-2 text-[11px] font-medium uppercase tracking-wider text-[#737373]">
            Governance
          </p>
          <nav className="space-y-0.5">
            {governanceNav.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB]/8 text-[#2563EB]'
                      : 'text-[#737373] hover:bg-[#F8F9FA] hover:text-[#171717]'
                  }`}
                >
                  <item.icon size={16} strokeWidth={1.8} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-4 border-t border-[#E5E7EB] bg-[#F8F9FA]/60 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 text-[#171717] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            Agent Active
          </span>
          <span className="text-[#737373] tabular-nums">Guardrails On</span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F8F9FA] text-xs font-medium text-[#737373] hover:text-[#171717] transition-colors"
        >
          <LogOut size={13} /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Header Trigger */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-[#E5E7EB] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-[#2563EB] text-white flex items-center justify-center font-semibold text-xs">
            C
          </div>
          <span className="text-sm font-semibold text-[#171717]">Chief</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-1.5 rounded-lg border border-[#E5E7EB] text-[#171717]"
        >
          <Menu size={18} />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/30"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-64 bg-white h-full flex flex-col border-r border-[#E5E7EB]"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Rail */}
      <aside className="hidden md:flex w-64 bg-white text-[#171717] flex-col h-screen border-r border-[#E5E7EB] shrink-0">
        {navContent}
      </aside>
    </>
  );
}