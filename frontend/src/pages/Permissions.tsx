import { Shield, Mail, CreditCard, Calendar, Globe, Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const iconMap: Record<string, any> = {
  read_email: Mail,
  send_email: Mail,
  spend_money: CreditCard,
  calendar: Calendar,
  web_browse: Globe,
};

const fallbackPermissions = [
  { id: 'read_email', label: 'Read Emails', description: 'Scan inbox for actionable items', enabled: true },
  { id: 'send_email', label: 'Send Emails', description: 'Draft and send replies on your behalf', enabled: false },
  { id: 'spend_money', label: 'Spend Money (< $50)', description: 'Auto-pay small bills and co-pays', enabled: true },
  { id: 'calendar', label: 'Manage Calendar', description: 'Book and reschedule appointments', enabled: true },
  { id: 'web_browse', label: 'Browse Web', description: 'Fill forms and navigate websites', enabled: false },
];

export default function Permissions() {
  const [perms, setPerms] = useState(fallbackPermissions);

  useEffect(() => {
    fetch(`${API_BASE}/api/permissions`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setPerms(data);
      })
      .catch(() => {
        // Keep fallback permissions
      });
  }, []);

  const toggle = async (id: string) => {
    const target = perms.find((p) => p.id === id);
    if (!target) return;
    const nextEnabled = !target.enabled;

    setPerms(perms.map((p) => (p.id === id ? { ...p, enabled: nextEnabled } : p)));

    try {
      const res = await fetch(`${API_BASE}/api/permissions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextEnabled }),
      });
      if (!res.ok) throw new Error();
      toast.success(`${target.label} ${nextEnabled ? 'enabled' : 'disabled'}`);
    } catch {
      toast.info(`${target.label} updated locally`);
    }
  };

  return (
    <div className="flex-1 bg-[#F8F9FA] text-[#171717] min-h-screen p-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[#2563EB]">
            <Shield size={20} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#171717]">
              Trust & Guardrails
            </h1>
            <p className="text-xs text-[#737373] mt-0.5">
              Changes immediately govern how Chief extracts and drafts upcoming actions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {perms.map((p) => {
            const Icon = iconMap[p.id] || Shield;
            return (
              <div
                key={p.id}
                className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`p-2.5 rounded-lg border ${
                      p.enabled
                        ? 'bg-[#2563EB]/8 border-[#2563EB]/20 text-[#2563EB]'
                        : 'bg-[#F8F9FA] border-[#E5E7EB] text-[#737373]'
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#171717] flex items-center gap-2">
                      {p.label}
                      {p.enabled && <Lock size={12} className="text-[#2563EB]" />}
                    </h2>
                    <p className="text-xs text-[#737373] mt-0.5">{p.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggle(p.id)}
                  aria-label={`Toggle ${p.label}`}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    p.enabled ? 'bg-[#2563EB]' : 'bg-[#E5E7EB]'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      p.enabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}