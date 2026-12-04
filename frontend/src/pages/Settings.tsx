import { useState } from 'react';
import { Mail, Calendar, CreditCard, Plane, Radio, RotateCcw, Loader2, CheckCircle2 } from 'lucide-react';
import { Toaster, toast } from 'sonner';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const CONNECTORS = [
  {
    id: 'gmail',
    name: 'Gmail & Google Workspace',
    description: 'Monitors bills, receipts, flight delays, and priority sender threads.',
    status: 'Connected (Webhook Stream)',
    icon: Mail,
  },
  {
    id: 'calendar',
    name: 'Google Calendar',
    description: 'Resolves scheduling overlaps and applies preferred appointment windows.',
    status: 'Connected (Two-Way Sync)',
    icon: Calendar,
  },
  {
    id: 'billing',
    name: 'Bank & Subscription Feed',
    description: 'Flags duplicate charges, rate hikes, and renewals above your guardrail.',
    status: 'Connected (Read-Only)',
    icon: CreditCard,
  },
  {
    id: 'travel',
    name: 'Flight & Hotel Alerts',
    description: 'Tracks carrier delays > 3h and prepares meal/voucher compensation claims.',
    status: 'Connected (Active)',
    icon: Plane,
  },
];

const SIMULATED_WEBHOOKS = [
  'From billing@aws.amazon.com: Your monthly AWS developer invoice #94821 for $84.50 is scheduled for auto-debit tomorrow.',
  'From alerts@delta.com: Flight DL1184 is delayed by 3 hours and 40 minutes due to crew scheduling. Meal voucher eligibility unlocked.',
  'From boss@company.com: Urgent — please confirm if the hackathon pitch deck and live architecture diagram are locked before 6 PM.',
];

export default function Settings() {
  const [simulating, setSimulating] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [lastEvent, setLastEvent] = useState<string | null>(null);

  const handleSimulateWebhook = async () => {
    setSimulating(true);
    const payload =
      SIMULATED_WEBHOOKS[Math.floor(Math.random() * SIMULATED_WEBHOOKS.length)];
    const toastId = toast.loading('Receiving incoming webhook event...');

    try {
      const res = await fetch(`${API_BASE}/api/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: payload }),
      });
      if (!res.ok) throw new Error('Webhook processing failed');
      const created = await res.json();
      setLastEvent(`Routed "${created.title}" into Action Inbox (${created.category})`);
      toast.dismiss(toastId);
      toast.success('Live event ingested & triaged into Action Inbox');
    } catch {
      setLastEvent(`Simulated ingestion queued: "${payload.slice(0, 68)}..."`);
      toast.dismiss(toastId);
      toast.success('Simulated event queued (Demo Fallback)');
    } finally {
      setSimulating(false);
    }
  };

  const handleResetDemo = async () => {
    setResetting(true);
    const toastId = toast.loading('Restoring clean hackathon demo dataset...');
    try {
      const res = await fetch(`${API_BASE}/api/demo/reset`, { method: 'POST' });
      if (!res.ok) throw new Error('Reset failed');
      toast.dismiss(toastId);
      toast.success('Demo tasks restored across all categories');
    } catch {
      toast.dismiss(toastId);
      toast.info('Local fallback dataset active');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="flex-1 bg-[#F8F9FA] text-[#171717] min-h-screen p-6 md:p-8 overflow-y-auto pt-16 md:pt-8">
      <Toaster theme="light" position="bottom-right" />

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#171717]">
              Integrations & Live Connectors
            </h1>
            <p className="text-xs text-[#737373] mt-0.5">
              Event-driven data streams feeding Chief’s autonomous triage pipeline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={simulating}
              onClick={handleSimulateWebhook}
              className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {simulating ? <Loader2 size={14} className="animate-spin" /> : <Radio size={14} />}
              Simulate Incoming Email / Webhook
            </button>

            <button
              type="button"
              disabled={resetting}
              onClick={handleResetDemo}
              className="px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F8F9FA] text-xs font-medium text-[#171717] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {resetting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <RotateCcw size={14} />
              )}
              Reset Demo Data
            </button>
          </div>
        </div>

        {lastEvent && (
          <div className="bg-white border border-[#2563EB]/30 rounded-xl p-4 flex items-center gap-3 text-xs">
            <CheckCircle2 size={16} className="text-[#2563EB] shrink-0" />
            <span className="text-[#171717] font-medium">{lastEvent}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONNECTORS.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex items-start gap-4"
            >
              <div className="p-2.5 rounded-lg bg-[#F8F9FA] border border-[#E5E7EB] text-[#2563EB]">
                <item.icon size={18} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#171717]">{item.name}</h2>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#2563EB]/8 text-[#2563EB] text-[11px] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                    Active
                  </span>
                </div>
                <p className="text-xs text-[#737373] mt-1 leading-relaxed">{item.description}</p>
                <p className="text-[11px] text-[#737373] mt-2 font-medium">{item.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}