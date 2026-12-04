import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  TrendingUp,
  Clock,
  DollarSign,
  Mic,
  MicOff,
  Send,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import ActionCard from '../components/ActionCard';
import ActionModal from '../components/ActionModal';
import type { Task } from '../types/task';

interface DashboardProps {
  categoryFilter?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const PRESET_MESSAGES = [
  {
    label: 'Clinic Co-pay ($45)',
    text: "Hey, this is Dr. Smith's office. We need to reschedule your root canal. We have an opening next Wednesday at 4 PM or Friday at 9 AM. Also, your insurance co-pay is due, it's $45. Let us know what works.",
  },
  {
    label: 'High Bill Alert ($120)',
    text: 'Your annual cloud storage subscription auto-renews tomorrow for $120.00 unless you downgrade to the basic tier before midnight.',
  },
  {
    label: 'Boss Email Reply',
    text: 'From boss@company.com: Can you confirm if the Q4 architecture deck will be ready before tomorrow morning standup? Please reply ASAP.',
  },
];

const FALLBACK_TASKS: Task[] = [
  {
    id: '1',
    category: 'Finance',
    title: 'Comcast Internet Bill Increased by $12/mo',
    summary:
      'Your recurring monthly statement jumped from $68.00 to $80.00. A retention loyalty discount request is drafted.',
    actionLabel: 'Send Retention Negotiation Email',
    reasoning: 'Detected a 17.6% recurring rate hike compared to your 6-month billing average.',
    estimatedAmount: 12,
    riskLevel: 'low',
    status: 'pending',
    timeAgo: '4m ago',
  },
  {
    id: '2',
    category: 'Finance',
    title: 'Annual Cloud Storage Auto-Renewal ($120.00)',
    summary:
      'Your 2TB cloud storage plan renews tomorrow for $120.00. Chief recommends downgrading to save $96.00.',
    actionLabel: 'Approve $120 Renewal',
    reasoning: 'Amount ($120.00) exceeds your $50.00 Spend Money guardrail—locked for manual override.',
    estimatedAmount: 120,
    riskLevel: 'high',
    status: 'pending',
    timeAgo: '18m ago',
  },
  {
    id: '3',
    category: 'Travel',
    title: 'Flight UA492 Delayed 3h 15m — Claim $50 Voucher',
    summary:
      'United Airlines delayed flight UA492 by over 3 hours. Your ticket qualifies for a $50 meal & travel credit.',
    actionLabel: 'File Carrier Compensation Claim',
    reasoning: 'Delay exceeds 180 minutes; booking #UA492 auto-attached.',
    estimatedAmount: 50,
    riskLevel: 'medium',
    status: 'pending',
    timeAgo: '42m ago',
  },
  {
    id: '4',
    category: 'Travel',
    title: 'Hotel Check-in Window & Airport Transfer',
    summary:
      'Your Hilton downtown reservation allows mobile key check-in starting at 3:00 PM tomorrow. Late arrival protection is active.',
    actionLabel: 'Confirm Mobile Key Check-in',
    reasoning: 'Matched flight arrival timestamp with hotel front-desk policy to prevent room release.',
    estimatedAmount: 0,
    riskLevel: 'low',
    status: 'pending',
    timeAgo: '55m ago',
  },
  {
    id: '5',
    category: 'Email',
    title: 'Urgent Reply: Q4 Architecture Deck (boss@company.com)',
    summary:
      'Your manager asked if the Q4 architecture slides will be ready before tomorrow morning standup.',
    actionLabel: 'Send Priority Status Reply',
    reasoning: 'Triggered AI Memory rule: "Always reply to emails from boss@company.com within 1 hour."',
    estimatedAmount: 0,
    riskLevel: 'high',
    status: 'pending',
    timeAgo: '1h ago',
  },
  {
    id: '6',
    category: 'Email',
    title: 'Unsubscribe from 4 Unused SaaS Newsletters',
    summary:
      'Chief identified 4 promotional digests unopened for 60+ days cluttering your primary inbox.',
    actionLabel: 'Batch Unsubscribe & Archive',
    reasoning: 'Zero opens across 18 consecutive deliveries; low-risk inbox hygiene.',
    estimatedAmount: 0,
    riskLevel: 'low',
    status: 'pending',
    timeAgo: '1h ago',
  },
  {
    id: '7',
    category: 'Calendar',
    title: 'Reschedule Dental Root Canal to Thursday 3:30 PM',
    summary:
      "Dr. Smith's clinic offered Wednesday 4 PM or Thursday 3:30 PM ($45 co-pay). Chief selected Thursday.",
    actionLabel: 'Confirm Thursday 3:30 PM & $45 Co-pay',
    reasoning: 'Applied AI Memory preference ("Thursday afternoons") and $50 spend limit.',
    estimatedAmount: 45,
    riskLevel: 'low',
    status: 'pending',
    timeAgo: '2h ago',
  },
  {
    id: '8',
    category: 'Calendar',
    title: 'Resolve Overlap: Design Review vs. Investor Sync',
    summary:
      'Two 30-minute meetings overlap on Friday at 2:00 PM. Chief drafted a polite 30-minute shift to 2:30 PM for the internal Design Review.',
    actionLabel: 'Propose 2:30 PM Slot',
    reasoning: 'External investor meeting prioritized over internal recurring sync.',
    estimatedAmount: 0,
    riskLevel: 'low',
    status: 'pending',
    timeAgo: '3h ago',
  },
];

export default function Dashboard({
  categoryFilter,
  pageTitle = 'Action Inbox',
  pageSubtitle = 'Proactive tasks prepared by Chief awaiting your sign-off',
}: DashboardProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [permissionsMap, setPermissionsMap] = useState<Record<string, boolean>>({
    send_email: false,
    spend_money: true,
  });
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [listening, setListening] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'completed'>('pending');

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modalMode, setModalMode] = useState<'approve' | 'edit'>('approve');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/permissions`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data)) {
          const map: Record<string, boolean> = {};
          data.forEach((p: any) => {
            map[p.id] = Boolean(p.enabled);
          });
          setPermissionsMap(map);
        }
      })
      .catch(() => {
        // Keep defaults
      });
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ status: activeFilter });
    if (categoryFilter) params.set('category', categoryFilter);

    fetch(`${API_BASE}/api/tasks?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error('Backend unavailable');
        return res.json();
      })
      .then((data) => {
        setTasks(data);
        setLoading(false);
      })
      .catch(() => {
        setTasks(
          FALLBACK_TASKS.filter((t) => {
            const statusOk =
              activeFilter === 'all' ? true : (t.status || 'pending') === activeFilter;
            const catOk = categoryFilter
              ? t.category.toLowerCase() === categoryFilter.toLowerCase()
              : true;
            return statusOk && catOk;
          })
        );
        setLoading(false);
      });
  }, [activeFilter, categoryFilter]);

  const processRawText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    setProcessing(true);
    const toastId = toast.loading('Chief is analyzing message & guardrails...');

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3000);

    try {
      const res = await fetch(`${API_BASE}/api/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: trimmed }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error('Backend processing failed');
      const newTask = await res.json();
      setTasks((prev) => [newTask, ...prev]);
      setCustomInput('');
      toast.dismiss(toastId);
      toast.success('Action item extracted and queued');
    } catch {
      const isHighSpend = trimmed.includes('120');
      const mockTask: Task = {
        id: Date.now().toString(),
        category: categoryFilter || (isHighSpend ? 'Finance' : 'Health'),
        title: isHighSpend
          ? 'Cloud Subscription Auto-Renewal ($120)'
          : 'Root Canal Reschedule & $45 Co-pay',
        summary: trimmed,
        actionLabel: isHighSpend
          ? 'Downgrade Plan Before Renewal'
          : 'Confirm Friday 9 AM & Pay $45',
        reasoning: isHighSpend
          ? 'Amount ($120) exceeds your $50 autonomous spend guardrail; locked for manual override.'
          : 'Matched your $50 medical co-pay limit and avoided Wednesday conflict.',
        estimatedAmount: isHighSpend ? 120 : 45,
        riskLevel: isHighSpend ? 'high' : 'low',
        status: 'pending',
        timeAgo: 'Just now',
      };
      setTasks((prev) => [mockTask, ...prev]);
      setCustomInput('');
      toast.dismiss(toastId);
      toast.success('Action item extracted (Demo Fallback)');
    } finally {
      window.clearTimeout(timeoutId);
      setProcessing(false);
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.info('Browser speech API unavailable — running sample voice command');
      processRawText('Book a dentist appointment for Friday morning and pay the $45 co-pay.');
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
      toast.info('Listening for voice command...');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setListening(false);
      toast.success(`Captured: "${transcript}"`);
      processRawText(transcript);
    };

    recognition.onerror = () => {
      setListening(false);
      toast.error('Microphone error — check browser permissions');
    };

    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleTaskAction = async (task: Task, action: 'approve' | 'dismiss') => {
    const nextStatus = action === 'approve' ? 'completed' : 'dismissed';
    const previousStatus = task.status || 'pending';

    setTasks((prev) =>
      activeFilter === 'all'
        ? prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
        : prev.filter((t) => t.id !== task.id)
    );

    try {
      await fetch(`${API_BASE}/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // Optimistic state kept
    }

    toast(action === 'approve' ? 'Action approved and executed' : 'Task dismissed', {
      action: {
        label: 'Undo',
        onClick: async () => {
          setTasks((prev) =>
            activeFilter === 'all'
              ? prev.map((t) => (t.id === task.id ? { ...t, status: previousStatus } : t))
              : [task, ...prev]
          );
          try {
            await fetch(`${API_BASE}/api/tasks/${task.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: previousStatus }),
            });
          } catch {
            // Reverted locally
          }
          toast.success('Action reverted to Action Inbox');
        },
      },
    });
  };

  const handleSaveEdit = async (updated: {
    title: string;
    summary: string;
    actionLabel: string;
  }) => {
    if (!selectedTask) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === selectedTask.id ? { ...t, ...updated } : t))
    );

    try {
      await fetch(`${API_BASE}/api/tasks/${selectedTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
    } catch {
      // Optimistic state kept
    }

    toast.success('Action updated');
    setIsModalOpen(false);
    setSelectedTask(null);
  };

  const getGuardrailReasons = (task: Task | null): string[] => {
    if (!task) return [];
    const reasons: string[] = [];
    const amount = task.estimatedAmount || 0;

    if (amount >= 50) {
      reasons.push(
        `Estimated spend ($${amount.toFixed(2)}) exceeds your $50.00 autonomous payment guardrail.`
      );
    } else if (amount > 0 && permissionsMap.spend_money === false) {
      reasons.push('Autonomous spending is currently disabled in Permissions.');
    }

    if (
      permissionsMap.send_email === false &&
      (task.actionLabel.toLowerCase().includes('email') ||
        task.actionLabel.toLowerCase().includes('reply'))
    ) {
      reasons.push('"Send Emails" permission is currently disabled in Trust & Guardrails.');
    }

    return reasons;
  };

  const filteredTasks = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="flex-1 bg-[#F8F9FA] text-[#171717] min-h-screen overflow-y-auto pt-14 md:pt-0">
      <Toaster theme="light" position="bottom-right" />

      {/* Swiss Header */}
      <header className="sticky top-0 z-10 bg-white border-b border-[#E5E7EB] px-6 md:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#171717]">{pageTitle}</h1>
          <p className="text-xs text-[#737373]">{pageSubtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]"
              size={15}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter actions..."
              className="bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg pl-9 pr-3.5 py-2 text-sm text-[#171717] placeholder:text-[#737373] focus:outline-none focus:bg-white focus:border-[#2563EB] w-52 md:w-64 transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={toggleVoiceInput}
            title="Voice Command"
            className={`p-2 rounded-lg border transition-colors ${
              listening
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-white border-[#E5E7EB] text-[#737373] hover:text-[#171717]'
            }`}
          >
            {listening ? <MicOff size={17} /> : <Mic size={17} />}
          </button>

          <div className="w-8 h-8 rounded-lg bg-[#171717] text-white flex items-center justify-center font-medium text-xs">
            AY
          </div>
        </div>
      </header>

      <main className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        {/* Bento Grid Overview */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3 bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-medium text-[#737373]">
              <span>Money Saved</span>
              <DollarSign size={15} className="text-[#2563EB]" />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-semibold tracking-tight text-[#171717] tabular-nums">
                $142.50
              </div>
              <p className="text-xs text-[#737373] mt-1">Across bills & travel claims</p>
            </div>
          </div>

          <div className="md:col-span-3 bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-medium text-[#737373]">
              <span>Time Reclaimed</span>
              <Clock size={15} className="text-[#2563EB]" />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-semibold tracking-tight text-[#171717] tabular-nums">
                12.5 hrs
              </div>
              <p className="text-xs text-[#737373] mt-1">Admin overhead eliminated</p>
            </div>
          </div>

          <div className="md:col-span-2 bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-medium text-[#737373]">
              <span>Automated</span>
              <TrendingUp size={15} className="text-[#2563EB]" />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-semibold tracking-tight text-[#171717] tabular-nums">
                {24 + completedCount}
              </div>
              <p className="text-xs text-[#737373] mt-1">Total executed</p>
            </div>
          </div>

          {/* Bento Live Ingestion Card with Custom Text + Presets */}
          <div className="md:col-span-4 bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#171717]">Ingest Message or Bill</span>
              <Sparkles size={14} className="text-[#2563EB]" />
            </div>

            <div className="flex gap-1.5">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && processRawText(customInput)}
                placeholder="Paste raw email, bill, or task..."
                className="flex-1 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-xs text-[#171717] placeholder:text-[#737373] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              />
              <button
                type="button"
                disabled={processing || !customInput.trim()}
                onClick={() => processRawText(customInput)}
                className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors disabled:opacity-40"
              >
                <Send size={12} /> Run
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESET_MESSAGES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={processing}
                  onClick={() => processRawText(preset.text)}
                  className="px-2 py-1 rounded bg-[#F8F9FA] hover:bg-[#E5E7EB]/60 border border-[#E5E7EB] text-[11px] font-medium text-[#737373] hover:text-[#171717] transition-colors disabled:opacity-50"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
          <div className="flex items-center gap-1.5">
            {(['pending', 'all', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  activeFilter === tab
                    ? 'bg-[#171717] text-white'
                    : 'bg-white border border-[#E5E7EB] text-[#737373] hover:text-[#171717]'
                }`}
              >
                {tab === 'all' ? 'All Tasks' : tab}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#737373] tabular-nums">
            Showing {filteredTasks.length} {filteredTasks.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Action Queue */}
        {loading ? (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-12 text-center text-sm text-[#737373]">
            Loading Action Inbox...
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filteredTasks.map((task) => (
                <ActionCard
                  key={task.id}
                  {...task}
                  timeAgo={
                    task.timeAgo ||
                    (task.created_at
                      ? new Date(task.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Just now')
                  }
                  onApprove={() => {
                    setSelectedTask(task);
                    setModalMode('approve');
                    setIsModalOpen(true);
                  }}
                  onEdit={() => {
                    setSelectedTask(task);
                    setModalMode('edit');
                    setIsModalOpen(true);
                  }}
                  onDismiss={() => handleTaskAction(task, 'dismiss')}
                />
              ))}
            </AnimatePresence>

            {filteredTasks.length === 0 && (
              <div className="bg-white border border-[#E5E7EB] rounded-xl py-16 px-6 text-center">
                <p className="text-sm font-medium text-[#171717]">Inbox zero achieved</p>
                <p className="text-xs text-[#737373] mt-1">
                  No tasks match the current filter. Chief continues monitoring connected accounts.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      <ActionModal
        task={selectedTask}
        mode={modalMode}
        guardrailReasons={getGuardrailReasons(selectedTask)}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={(updated) => {
          if (modalMode === 'edit' && updated) {
            handleSaveEdit(updated);
          } else if (selectedTask) {
            handleTaskAction(selectedTask, 'approve');
            setIsModalOpen(false);
            setSelectedTask(null);
          }
        }}
      />
    </div>
  );
}