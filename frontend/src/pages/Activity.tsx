import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import type { Task } from '../types/task';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const fallbackHistory: Task[] = [
  {
    id: '1',
    category: 'Finance',
    title: 'Negotiated Comcast Bill',
    summary: 'Saved $12/month on recurring internet plan.',
    actionLabel: 'Send Negotiation Email',
    status: 'completed',
    timeAgo: 'Yesterday, 2:00 PM',
  },
  {
    id: '2',
    category: 'Health',
    title: 'Booked Dentist Appointment',
    summary: 'Confirmed Thursday afternoon slot per AI Memory preference.',
    actionLabel: 'Confirm Slot',
    status: 'completed',
    timeAgo: 'Yesterday, 10:00 AM',
  },
  {
    id: '3',
    category: 'Travel',
    title: 'Flight Compensation Claim',
    summary: 'Dismissed by user.',
    actionLabel: 'File Claim',
    status: 'dismissed',
    timeAgo: '2 days ago',
  },
];

export default function Activity() {
  const [items, setItems] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/tasks?status=all`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: Task[]) => {
        const resolved = data.filter((t) => t.status === 'completed' || t.status === 'dismissed');
        setItems(resolved.length > 0 ? resolved : fallbackHistory);
        setLoading(false);
      })
      .catch(() => {
        setItems(fallbackHistory);
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex-1 bg-[#F8F9FA] text-[#171717] min-h-screen p-6 md:p-8 overflow-y-auto pt-16 md:pt-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-xl font-semibold tracking-tight text-[#171717]">Activity Log</h1>
          <p className="text-xs text-[#737373] mt-0.5">
            Audit trail of every approved and dismissed action across your workspace.
          </p>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-12 text-center text-sm text-[#737373]">
            Loading audit trail...
          </div>
        ) : (
          <div className="bg-white border border-[#E5E7EB] rounded-xl divide-y divide-[#E5E7EB]">
            {items.map((item) => (
              <div key={item.id} className="p-5 flex items-center gap-4">
                <div
                  className={`p-2 rounded-lg border ${
                    item.status === 'completed'
                      ? 'bg-[#2563EB]/8 border-[#2563EB]/20 text-[#2563EB]'
                      : 'bg-[#F8F9FA] border-[#E5E7EB] text-[#737373]'
                  }`}
                >
                  {item.status === 'completed' ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <XCircle size={18} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#171717]">{item.title}</h2>
                    <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#E5E7EB] text-[11px] text-[#737373]">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#737373] mt-0.5">{item.summary}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#737373] tabular-nums">
                  <Clock size={12} />{' '}
                  {item.timeAgo ||
                    (item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : 'Recent')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}